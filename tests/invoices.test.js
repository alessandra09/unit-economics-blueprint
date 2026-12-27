const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../invoices.js');

const DAY = 86400000, day = (y, m, d) => Date.UTC(y, m - 1, d) / DAY, iso = d => new Date(d * DAY).toISOString().slice(0, 10);
const run = (text, opt = {}) => { const t = I.table(text), rec = I.records(t, I.guess(t), opt); return { rec, r: I.check(rec, opt) }; };
const names = a => a.map(x => x.customer).sort();

test('sample: every planted fault is found, nothing else', () => {
  const { r } = run(I.sample());
  assert.deepEqual(names(r.missed), ['Dovetail Studio', 'Granite Legal', 'Maple Insurance']);
  assert.deepEqual(names(r.dips), ['Juniper Cinemas']);
  assert.deepEqual(names(r.twice), ['Cobalt Bakeries', 'Harbour Textiles']);
  assert.deepEqual([...new Set(names(r.overdue))], ['Elmstead Schools', 'Pinecrest Realty']);
  assert.deepEqual(r.sums, { unbilled: 7020, twice: 4750, overdue: 8500, all: 20270 });
  assert.deepEqual(names(r.retention.stopped), ['Ivory Florists', 'Pinecrest Realty']);
  assert.equal(r.missing.length, 1);
});

test('numbers in local formats', () => {
  for (const [s, n] of [['$1,234.50', 1234.5], ['1.234,50 EUR', 1234.5], ['1 234,5', 1234.5], ['(200.00)', -200], ['-200', -200], ['200-', -200], ['1,234', 1234], ['1.234', 1234], ['1,234,567', 1234567], ['0.125', 0.125], ['12,5', 12.5], ["CHF 1'200.00", 1200], ['', null], ['n/a', null]])
    assert.equal(I.number(s), n, s);
});

test('dates in local formats', () => {
  const d = (s, first) => I.toDay(I.dateParts(s), first);
  for (const s of ['2026-03-04', '2026/3/4', '2026-03-04 10:22', '4 Mar 2026', '04-Mar-2026', 'March 4, 2026', '46085']) assert.equal(d(s), day(2026, 3, 4), s);
  assert.equal(d('04/03/2026', true), day(2026, 3, 4));
  assert.equal(d('03/04/26', false), day(2026, 3, 4));
  assert.equal(d('31/02/2026', true), null);
  assert.equal(d('hello'), null);
});

test('European export: semicolons, decimal comma, day first, credit note, void', () => {
  const { rec, r } = run('\uFEFFRechnungsliste 2026\nInvoice No;Client;Invoice Date;Due Date;Amount;Payment date;Status\n' + [
    '1;"Muster; GmbH";05.01.2026;04.02.2026;1.200,00;04.02.2026;paid', '2;"Muster; GmbH";05.02.2026;07.03.2026;1.200,00;07.03.2026;paid',
    '3;"Muster; GmbH";06.02.2026;08.03.2026;1.200,00;;open', '4;"Muster; GmbH";10.02.2026;10.02.2026;-1.200,00;;open',
    '5;"Muster; GmbH";05.03.2026;04.04.2026;1.200,00;04.04.2026;paid', '6;"Muster; GmbH";05.05.2026;04.06.2026;1.200,00;04.06.2026;paid',
    '7;"Muster; GmbH";05.06.2026;05.07.2026;1.200,00;05.07.2026;paid', '8;Other;01.01.2026;31.01.2026;9.999,00;;void'].join('\n'));
  assert.equal(rec.notes.voided, 1);
  assert.equal(rec.notes.dayFirst, true);
  assert.equal(r.twice.length, 0, 'a repeat with a credit note is settled');
  assert.equal(r.overdue.length, 0);
  assert.deepEqual(r.missed.map(x => x.amount), [1200]);
  assert.equal(r.total, 1200 * 5);
});

test('line items are added up, currencies are not mixed', () => {
  const { rec, r } = run('Number,Customer Name,Created (UTC),Total,Currency\nA-1,X,2026-01-01,100,usd\nA-1,X,2026-01-01,50,usd\nA-1,X,2026-01-01,25,usd\nA-2,Y,2026-01-02,80,usd\nA-3,Z,2026-01-03,999,eur');
  assert.equal(rec.notes.merged, 2);
  assert.equal(rec.notes.otherCurrency, 1);
  assert.equal(rec.currency, 'USD');
  assert.equal(r.total, 255);
});

test('an open invoice with a full credit note is not overdue', () => {
  const { r } = run('Number,Customer,Date,Due date,Total,Paid date\n1,X,2026-01-01,2026-01-31,500,\n2,X,2026-02-10,,-500,\n3,Y,2026-01-01,2026-01-31,70,\n4,Z,2026-06-01,2026-07-01,10,');
  assert.deepEqual(r.overdue.map(x => x.amount), [70]);
});

test('annual, weekly and one-off customers raise no false gaps or repeats', () => {
  const rows = ['Invoice,Customer,Date,Amount'];
  let n = 0;
  for (let y = 2021; y <= 2026; y++) rows.push(`${++n},Annual,${y}-03-10,12000`);
  for (let w = 0; w < 30; w++) rows.push(`${++n},Weekly,${iso(day(2026, 1, 5) + w * 7)},250`);
  for (const d of ['2026-01-03', '2026-02-20', '2026-06-11', '2026-06-30', '2026-11-02']) rows.push(`${++n},Project,${d},${1000 + n * 37}`);
  const { r } = run(rows.join('\n'));
  assert.equal(r.missed.length + r.twice.length + r.dips.length, 0);
  assert.equal(r.sums.all, 0);
  assert.equal(r.late, null, 'no claim about payment without paid dates');
});

test('200 random companies with planted faults', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  for (let k = 0; k < 200; k++) {
    const rows = [], want = { missed: 0, twice: 0, dips: 0, overdue: 0, stopped: 0 }, end = day(2026, 12, 28);
    let exposure = 0;
    for (let c = 0; c < int(3, 25); c++) {
      const fee = int(2, 400) * 25, dom = int(1, 27), from = int(0, 4), fault = int(0, 6), to = fault === 5 ? int(from + 5, 9) : 11, at = int(from + 2, to - 2);
      for (let m = from; m <= to; m++) {
        const d = day(2026, m + 1, dom), due = d + 30;
        let amount = fee;
        if (fault === 1 && m === at) { want.missed += fee; continue; }
        if (fault === 2 && m === at) { amount = Math.round(fee * 0.4); want.dips += fee - amount; }
        const unpaid = fault === 4 && m === at;
        if (unpaid && due < end) want.overdue += amount;
        const line = no => rows.push([no, 'Customer ' + c, iso(d), iso(due), amount, unpaid ? '' : iso(Math.min(due, end))]);
        line(rows.length + 1);
        if (fault === 3 && m === at) { line(rows.length + 1); want.twice += amount; }
      }
      if (fault === 5) want.stopped++;
    }
    rows.push([rows.length + 1, 'Marker', '2026-12-28', '2027-01-27', 1, '']);
    rows.sort(() => rnd() - 0.5); // order in the file must not matter
    const { r } = run('Invoice number,Customer,Invoice date,Due date,Total,Paid date\n' + rows.map(x => x.join(',')).join('\n'));
    const sum = a => a.reduce((t, x) => t + x.amount, 0);
    assert.equal(sum(r.missed), want.missed, 'missed ' + k);
    assert.equal(sum(r.twice), want.twice, 'twice ' + k);
    assert.equal(sum(r.dips), want.dips, 'dips ' + k);
    assert.equal(sum(r.overdue), want.overdue, 'overdue ' + k);
    assert.equal(r.retention.stopped.length, want.stopped, 'stopped ' + k);
  }
});

test('retention from two years of bills', () => {
  const rows = ['No,Customer,Date,Amount'];
  let n = 0;
  for (let m = 0; m < 24; m++) for (const [c, a, b, last] of [['Flat', 1000, 1000, 24], ['Up', 1000, 1500, 24], ['Down', 1000, 600, 24], ['Gone', 1000, 1000, 15]])
    if (m < last) rows.push(`${++n},${c},${iso(day(2025, 1 + m, 10))},${m < 14 ? a : b}`);
  const T = run(rows.join('\n')).r.retention;
  assert.ok(Math.abs(T.nrr - 3100 / 4000) < 1e-9);
  assert.ok(Math.abs(T.grr - 2600 / 4000) < 1e-9);
  assert.equal(T.stopped.length, 1);
  assert.ok(Math.abs(T.churn - 1 / (3 * 23 + 15)) < 0.001);
});

test('100,000 rows finish quickly', () => {
  const rows = ['Invoice number,Customer,Invoice date,Due date,Total,Paid date'];
  for (let i = 0; i < 100000; i++) rows.push(`${i},C${i % 4000},${iso(day(2025, 1, 1) + Math.floor(i / 4000) * 30)},,${100 + i % 900},`);
  const t0 = Date.now(); run(rows.join('\n'));
  assert.ok(Date.now() - t0 < 5000);
});
