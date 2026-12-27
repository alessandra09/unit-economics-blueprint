/* The Invoices view: reads a file in the browser, runs invoices.js and draws the result. */
(function () {
  'use strict';
  const I = window.InvoiceCheck, $ = id => document.getElementById(id), DAY = 86400000;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ROLES = [['customer', 'Customer', 1], ['date', 'Invoice date', 1], ['amount', 'Amount', 1], ['number', 'Invoice number'], ['due', 'Due date'], ['paid', 'Paid date'], ['balance', 'Still owed'], ['status', 'Status'], ['currency', 'Currency']];
  const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const date = d => { const t = new Date(d * DAY); return `${t.getUTCDate()} ${SHORT[t.getUTCMonth()]} ${t.getUTCFullYear()}`; };
  const iso = d => new Date(d * DAY).toISOString().slice(0, 10);
  const plural = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many || one + 's'}`;
  const pct = n => (n * 100).toFixed(1) + '%';

  let state = null, open = {};
  const sign = () => ({ '': '', $: '$', USD: '$', EUR: '\u20ac', GBP: '\u00a3', UAH: '\u20b4' }[state.rec.currency]);
  const cash = n => {
    const s = sign(), t = Math.round(Math.abs(n)).toLocaleString('en-US');
    return (n < 0 ? '-' : '') + (s === undefined ? t + ' ' + esc(state.rec.currency) : s + t);
  };

  /* ---------- loading ---------- */
  function load(text, name) {
    const table = I.table(text);
    if (!table.rows.length || table.header.length < 3) return fail('This does not look like an invoice list. It needs a header row and columns for customer, date and amount.');
    open = {};
    state = { table, name, map: I.guess(table), dayFirst: null, asOf: null, sample: name === null };
    run();
  }
  function fail(message) { $('inv-error').textContent = message; $('inv-error').hidden = !message; }
  function run() {
    try { work(); } catch (e) { $('inv-out').hidden = true; fail('Something in this file could not be read. Try the columns below, or export it again as CSV.'); }
  }
  function work() {
    const { table, map } = state, need = ROLES.filter(r => r[2] && map[r[0]] < 0).map(r => r[1].toLowerCase());
    columns();
    if (need.length) {
      $('inv-out').hidden = true; $('inv-columns').open = true;
      return fail(`Choose the column for ${need.join(' and ')} below.`);
    }
    state.rec = I.records(table, map, { dayFirst: state.dayFirst });
    state.result = I.check(state.rec, { asOf: state.asOf, today: state.sample ? null : Math.floor(Date.now() / DAY) });
    if (!state.result || !state.result.invoices) {
      $('inv-out').hidden = true; $('inv-columns').open = true;
      return fail('No invoices could be read with these columns. Check the choices below.');
    }
    fail('');
    $('inv-out').hidden = false;
    show();
  }
  function columns() {
    $('inv-roles').innerHTML = ROLES.map(([key, label, must]) => `<label>${label}<select data-role="${key}"><option value="-1">${must ? 'Choose' : 'Not in the file'}</option>${state.table.header.map((h, i) => `<option value="${i}"${state.map[key] === i ? ' selected' : ''}>${esc(h || 'Column ' + (i + 1))}</option>`).join('')}</select></label>`).join('');
  }

  /* ---------- the result ---------- */
  function findings(r) {
    return [
      { key: 'missed', title: 'Maybe never billed', none: 'No gaps in regular billing.', amount: r.sums.unbilled,
        ask: 'Was there a pause or a free month? If not, send the invoice.',
        items: r.missed.map(x => [x.customer, `No invoice around ${date(x.day)}`, x.amount, ''])
          .concat(r.dips.map(x => [x.customer, `Billed ${cash(x.billed)} on ${date(x.bill.day)}, usually ${cash(x.usual)}`, x.amount, x.bill.number])).sort((a, b) => b[2] - a[2]) },
      { key: 'twice', title: 'Maybe billed twice', none: 'No repeated invoices.', amount: r.sums.twice,
        ask: 'If it is a repeat, send a credit note before the customer finds it.',
        items: r.twice.map(x => [x.customer, x.sameNumber ? `Same number and amount on ${date(x.first.day)} and ${date(x.second.day)}` : `Same amount on ${date(x.first.day)} and ${date(x.second.day)}`, x.amount, [x.first.number, x.second.number].filter(Boolean).join(', ')]) },
      { key: 'overdue', title: 'Overdue', none: state.rec.hasPaid ? 'Nothing is overdue.' : 'Needs a paid date or status column.', amount: r.sums.overdue,
        ask: 'Start with the largest amount, not the oldest one.',
        items: r.overdue.map(x => [x.customer, `${plural(x.days, 'day')} late, due ${date(x.bill.due === null ? x.bill.day + I.RULE.terms : x.bill.due)}`, x.amount, x.bill.number]) }
    ];
  }
  function show() {
    const r = state.result, f = findings(r), n = state.rec.notes, all = r.sums.all, L = r.late, T = r.retention;
    $('inv-source').innerHTML = state.sample ? 'Made-up sample, invented customers. Load your own file to replace it.' : `<b>${esc(state.name)}</b>. Stays on this device.`;
    $('inv-total').innerHTML = all > 0 ? `${cash(all)} to check` : 'Nothing to chase';
    $('inv-lead').textContent = `${plural(r.invoices, 'invoice')}, ${plural(r.customers, 'customer')}, ${date(r.first)} to ${date(r.asOf)}.`;
    $('inv-sums').innerHTML = f.map(x => `<a href="#inv-${x.key}" data-jump="inv-${x.key}"><span>${x.title}</span><strong>${x.key === 'overdue' && !state.rec.hasPaid ? 'No data' : cash(x.amount)}</strong><small>${x.items.length ? plural(x.items.length, x.key === 'missed' ? 'case' : 'invoice') : x.none}</small></a>`).join('');
    $('inv-lists').innerHTML = f.filter(x => x.items.length).map(x => {
      const some = open[x.key] ? x.items.slice(0, 500) : x.items.slice(0, 5);
      return `<section class="found" id="inv-${x.key}"><h3>${x.title}</h3><p>${x.ask}</p><ul>${some.map(([who, what, amount, no]) => `<li><b>${esc(who)}</b><span>${what}${no ? `<i>${esc(no)}</i>` : ''}</span><strong>${cash(amount)}</strong></li>`).join('')}</ul>${x.items.length > 5 && !open[x.key] ? `<button type="button" data-more="${x.key}">Show all ${x.items.length}</button>` : ''}</section>`;
    }).join('') || '<p>None of the three checks found anything in this file.</p>';

    const facts = [];
    if (r.topShare !== null) facts.push([pct(r.topShare), `of the last 12 months came from ${esc(r.revenue[0].customer)}. The top five make ${pct(r.topFive)}.`]);
    if (L && L.averageDays !== null) facts.push([L.averageDays > 0.5 ? plural(Math.round(L.averageDays), 'day') + ' late' : 'On time', `is how customers pay on average, weighted by amount. ${cash(L.stuck)} was stuck in late invoices on a typical day.`]);
    if (T.churn !== null && T.steady >= 5) facts.push([pct(T.churn) + ' a month', `is the real rate of customers lost: ${T.stopped.length} of ${T.steady} with a regular schedule stopped.${T.stopped.length ? ' Last to stop: ' + esc(T.stopped.slice().sort((a, b) => b.day - a.day)[0].customer) + '.' : ''}`]);
    if (T.nrr !== null) facts.push([pct(T.nrr), `net revenue retention over 12 months. Without price rises and upgrades: ${pct(T.grr)}.`]);
    if (r.missing.length) facts.push([plural(r.missing.length, 'number') + ' missing', `in the invoice sequence: ${esc(r.missing.slice(0, 5).join(', '))}${r.missing.length > 5 ? ' and more' : ''}. An auditor will ask why.`]);
    $('inv-facts').innerHTML = facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

    const says = [];
    if (n.unread) says.push(`${plural(n.unread, 'row')} without a readable customer, date or amount left out`);
    if (n.voided) says.push(`${plural(n.voided, 'void or draft row')} left out`);
    if (n.repeated) says.push(`${plural(n.repeated, 'extra line')} that repeat the invoice total counted once`);
    if (n.otherCurrency) says.push(`${plural(n.otherCurrency, 'row')} in another currency left out`);
    if (n.merged) says.push(`${plural(n.merged, 'extra line')} added to the invoice with the same number`);
    if (state.rec.hasPaid && !state.rec.hasDue) says.push(`no due date column, so ${I.RULE.terms} days are assumed`);
    if (state.rec.currency && !/^(USD|\$)$/.test(state.rec.currency)) says.push('the calculator shows every amount with a dollar sign');
    if (n.unsure) says.push(`dates read as ${n.dayFirst ? 'day, month' : 'month, day'}`);
    $('inv-notes').textContent = says.length ? 'About the file: ' + says.join('; ') + '.' : '';
    $('inv-swap').hidden = !n.unsure && state.dayFirst === null;
    if (document.activeElement !== $('inv-asof')) $('inv-asof').value = iso(r.asOf);
    const usable = T.active >= 1 && T.monthly > 0;
    $('inv-use').hidden = !usable;
    map(r);
  }

  /* One line per customer, one mark per month. */
  function map(r) {
    const end = new Date(r.asOf * DAY), cols = [];
    for (let i = 11; i >= 0; i--) { const t = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - i, 1)); cols.push([t.getUTCFullYear(), t.getUTCMonth()]); }
    const at = d => { const t = new Date(d * DAY); return cols.findIndex(c => c[0] === t.getUTCFullYear() && c[1] === t.getUTCMonth()); };
    const rank = Object.fromEntries(r.revenue.map((x, i) => [x.key, i]));
    const flagged = new Set([...r.missed, ...r.dips, ...r.twice].map(x => x.customer));
    const plans = r.plans.filter(p => p.key in rank).sort((a, b) => flagged.has(b.customer) - flagged.has(a.customer) || rank[a.key] - rank[b.key]).slice(0, 18);
    const twice = new Set(r.twice.map(x => x.second.row)), overdue = new Set(r.overdue.map(x => x.bill.row)), dips = new Set(r.dips.map(x => x.bill.row));
    const again = r.twice.map(x => [x.customer, at(x.second.day)]);
    $('inv-map').innerHTML = `<thead><tr><th scope="col">Customer</th>${cols.map(c => `<th scope="col">${SHORT[c[1]]}</th>`).join('')}</tr></thead><tbody>` + plans.map(p => {
      const cells = cols.map(() => []);
      for (const s of p.slots) for (const b of s.bills) { const c = at(b.day); if (c >= 0) cells[c].push(overdue.has(b.row) ? ['late', 'overdue'] : dips.has(b.row) ? ['dip', 'billed less than usual'] : ['ok', 'billed']); }
      for (const h of p.holes) { const c = at(h.day); if (c >= 0) cells[c].push(['gap', 'no invoice']); }
      for (const [who, c] of again) if (who === p.customer && c >= 0) cells[c].push(['twice', 'billed twice']);
      return `<tr><th scope="row">${esc(p.customer)}</th>${cells.map(c => {
        const x = ['gap', 'twice', 'dip', 'late', 'ok'].map(k => c.find(y => y[0] === k)).find(Boolean);
        return `<td>${x ? `<i class="m-${x[0]}" title="${x[1]}"></i><span class="sr">${x[1]}</span>` : ''}</td>`;
      }).join('')}</tr>`;
    }).join('') + '</tbody>';
    $('inv-map-note').textContent = r.plans.length > plans.length ? `The ${plans.length} most relevant of ${r.plans.length} customers.` : '';
  }

  /* ---------- controls ---------- */
  function read(file) {
    if (!file) return;
    if (/\.(xlsx?|numbers|pdf|ods)$/i.test(file.name)) return fail('Save the sheet as CSV first, or copy the cells and use Paste rows.');
    if (file.size > 3e7) return fail('This file is over 30 MB. Export a shorter period.');
    const reader = new FileReader();
    reader.onload = () => {
      const b = new Uint8Array(reader.result, 0, Math.min(2, reader.result.byteLength));
      const wide = b[0] === 0xFF && b[1] === 0xFE ? 'utf-16le' : b[0] === 0xFE && b[1] === 0xFF ? 'utf-16be' : '';
      let text = new TextDecoder(wide || 'utf-8').decode(reader.result);
      if (!wide && text.includes('\uFFFD')) text = new TextDecoder('windows-1252').decode(reader.result);
      load(text, file.name);
    };
    reader.onerror = () => fail('The browser could not read this file.');
    reader.readAsArrayBuffer(file);
  }
  $('inv-file').addEventListener('change', e => { read(e.target.files[0]); e.target.value = ''; });
  const zone = $('inv-drop');
  for (const t of ['dragover', 'dragleave', 'drop']) zone.addEventListener(t, e => {
    e.preventDefault(); zone.classList.toggle('over', t === 'dragover');
    if (t === 'drop') read(e.dataTransfer.files[0]);
  });
  // A file dropped beside the box would replace the page.
  for (const t of ['dragover', 'drop']) addEventListener(t, e => { if (!e.target.closest || !e.target.closest('textarea')) e.preventDefault(); });
  $('inv-sample').addEventListener('click', () => load(I.sample(), null));
  $('inv-paste').addEventListener('click', () => { const b = $('inv-text'); b.hidden = !b.hidden; $('inv-paste').setAttribute('aria-expanded', !b.hidden); if (!b.hidden) b.focus(); });
  $('inv-text').addEventListener('input', e => { if (e.target.value.trim().split('\n').length > 1) load(e.target.value, 'Pasted cells'); });
  $('inv-roles').addEventListener('change', e => { state.map[e.target.dataset.role] = +e.target.value; state.sample = state.name === null; run(); });
  $('inv-swap').addEventListener('click', () => { state.dayFirst = !state.rec.notes.dayFirst; state.asOf = null; run(); });
  $('inv-asof').addEventListener('change', e => { const d = Date.parse(e.target.value); state.asOf = isNaN(d) ? null : d / DAY; run(); });
  $('inv-out').addEventListener('click', e => {
    const more = e.target.closest('[data-more]'), jump = e.target.closest('[data-jump]');
    if (more) { open[more.dataset.more] = true; show(); }
    if (jump) { e.preventDefault(); const to = $(jump.dataset.jump); if (to) to.scrollIntoView({ block: 'start' }); }
  });
  $('inv-csv').addEventListener('click', () => {
    // A cell that starts like a formula is made plain text, so a spreadsheet will not run it.
    const cell = v => { let s = String(v); if (typeof v !== 'number' && /^[=+\-@\t]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const rows = [['Check', 'Customer', 'What was found', 'Amount', 'Invoice', 'Status', 'Note']];
    for (const f of findings(state.result)) for (const [who, what, amount, no] of f.items) rows.push([f.title, who, what, amount, no, '', '']);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = 'invoice-check.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('inv-print').addEventListener('click', () => print());
  $('inv-use').addEventListener('click', () => {
    const T = state.result.retention;
    dispatchEvent(new CustomEvent('invoice-numbers', { detail: { acv: T.monthly / T.active * 12, customers: T.active, churn: T.churn > 0 ? T.churn : null } }));
  });
  load(I.sample(), null);
})();
