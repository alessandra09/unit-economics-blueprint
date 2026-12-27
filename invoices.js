/* Invoice check. Pure functions, no page access and no network.
   text -> table() -> guess() -> records() -> check() */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.InvoiceCheck = make();
})(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const DAY = 86400000, MONTH = 365.25 / 12;
  const median = a => {
    const s = a.slice().sort((x, y) => x - y), h = s.length >> 1;
    return s.length ? (s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2) : NaN;
  };
  const sum = a => a.reduce((t, x) => t + x, 0);
  const cents = n => Math.round(n * 100) / 100;

  /* ---------- reading the file ---------- */
  function split(text, sep, plain) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (c === '"' && !plain && cell.trim() === '') { quoted = true; cell = ''; }
      else if (c === sep) { row.push(cell.trim()); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell.trim()); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    // A quote that never closes would swallow every row after it, so read quotes as plain text.
    if (quoted) return split(text, sep, true);
    row.push(cell.trim()); rows.push(row);
    return rows.filter(r => r.some(x => x !== ''));
  }
  function table(text) {
    text = String(text).replace(/^\uFEFF/, '').replace(/^sep=.\r?\n/i, '');
    const head = text.split(/\r?\n/).slice(0, 30).join('\n');
    // The right separator gives the most columns that repeat from line to line.
    const score = sep => {
      const n = split(head, sep).map(r => r.length), m = median(n);
      return m < 2 ? 0 : m * n.filter(x => x === m).length / n.length;
    };
    const sep = [',', ';', '\t', '|'].map(s => [score(s), s]).sort((a, b) => b[0] - a[0])[0][1];
    const all = split(text, sep), width = median(all.slice(0, 30).map(r => r.length));
    // Skip title lines above the header.
    let at = all.findIndex(r => r.filter(x => x !== '').length >= Math.max(2, width * 0.6));
    if (at < 0) at = 0;
    return { header: all[at] || [], rows: all.slice(at + 1) };
  }

  const NAMES = {
    customer: [/^(customer|client|company|account|debtor|contact|bill(ed)? ?to)( ?name)?$/, /(customer|client|company|account|debtor|contact).*name/, /customer|client|bill ?to/, /company|account|debtor|contact|^name$/],
    date: [/^(invoice|issue|issued|billing|document) ?(date|on)$/, /(invoice|issue|billing).*date/, /^date/, /created|issued/],
    amount: [/^(total|invoice total|invoice amount|amount|gross|gross amount)( ?\(.*\))?$/, /total|gross/, /amount|value|^sum$/],
    number: [/^(invoice|inv|document|doc) ?(no|nr|num|number|id|#)\.?$/, /invoice.*(no|nr|num|id|#)|^(number|no|nr|ref|reference)\.?$/, /^invoice$|^id$/],
    due: [/due.*date|date.*due/, /^due/, /payable by/],
    paid: [/\b(date|day)\b.*\b(paid|payment)\b|\b(paid|payment)\b.*\b(date|at|on)\b/, /^paid$/],
    balance: [/^(open|outstanding|remaining) (balance|amount)$|^(balance|amount|total) (remaining|outstanding|open)$/, /^balance( due)?$|^(invoice ?)?amount ?due$|^(outstanding|open|unpaid)$/],
    currency: [/^currency/, /currency|^ccy$/],
    status: [/^(invoice |payment )?status$/, /\bstatus$/]
  };
  const NOT = { amount: /tax|vat|paid|due|balance|discount|refund|remaining|fee|subtotal/, customer: /\bid\b|number|email|phone|address|country|vat/, date: /due|paid|payment|period/ };
  const YES = /^(yes|true|paid|y)$/i, SETTLED = /^((fully |paid in )?(paid|full|settled|closed|completed?|succeeded|refunded|credited)|paid in full|yes|true|y|uncollectible|written[ -]?off)$/;
  const STATE = /paid|refund|credit|succeed|yes|no|true|false|open|due|draft|void|sent|settled|closed|outstanding|cancel|authori[sz]ed|complete|pending|uncollectible|written|issued|approved|late/i;
  function guess(t) {
    const names = t.header.map(h => h.toLowerCase().replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim()), map = {}, used = new Set();
    const sample = t.rows.slice(0, 200);
    const fits = (key, c) => {
      const v = sample.map(r => r[c] || '').filter(Boolean);
      if (!v.length) return key === 'due' || key === 'paid' || key === 'status';
      const right = { amount: x => number(x) !== null, balance: x => number(x) !== null, date: dateParts, due: dateParts, paid: x => dateParts(x) || /^(yes|no|true|false|y|n|paid|unpaid)$/i.test(x), status: x => STATE.test(x) }[key];
      return !right || v.filter(right).length / v.length > 0.7;
    };
    for (const key of ['balance', 'due', 'paid', 'date', 'amount', 'customer', 'number', 'currency', 'status']) {
      map[key] = -1;
      search: for (const strict of [true, false]) for (const re of NAMES[key]) for (let c = 0; c < names.length; c++) {
        if (used.has(c) || !re.test(names[c]) || (strict && NOT[key] && NOT[key].test(names[c])) || !fits(key, c)) continue;
        map[key] = c; used.add(c); break search;
      }
    }
    return map;
  }

  /* ---------- numbers and dates in local formats ---------- */
  function number(text, comma) {
    let s = String(text).trim().replace(/[\u2212\u2010-\u2015]/g, '-');
    const minus = /^\D*\(.*\)\D*$/.test(s) || /^[^\d]*-/.test(s) || /-\D*$/.test(s) || /\d\s*cr\.?$/i.test(s);
    s = s.replace(/[^\d.,]/g, '');
    if (!/\d/.test(s) || /[a-z]{4,}/i.test(String(text).replace(/euros?|dollars?|pounds?/i, ''))) return null;
    const dot = s.lastIndexOf('.'), com = s.lastIndexOf(',');
    let dec = '';
    if (dot >= 0 && com >= 0) dec = dot > com ? '.' : ',';
    else {
      const c = dot >= 0 ? '.' : com >= 0 ? ',' : '', tail = c ? s.length - s.lastIndexOf(c) - 1 : 0;
      const many = c && s.split(c).length > 2;
      // Three digits after a single mark mean thousands, unless the column says otherwise.
      if (c && !many && (tail !== 3 || /^0?[.,]/.test(s) || (comma !== undefined && (c === ',') === comma))) dec = c;
    }
    const n = parseFloat(dec ? s.slice(0, s.lastIndexOf(dec)).replace(/[.,]/g, '') + '.' + s.slice(s.lastIndexOf(dec) + 1) : s.replace(/[.,]/g, ''));
    return isFinite(n) ? (minus ? -n : n) : null;
  }
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function dateParts(text) {
    let s = String(text).trim();
    let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?=\D|$)/.exec(s);
    if (m) return { y: +m[1], m: +m[2], d: +m[3] };
    m = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d{2})(?=\D|$)/.exec(s);
    if (m) return { a: +m[1], b: +m[3], y: +m[4] < 100 ? 2000 + +m[4] : +m[4], dot: m[2] === '.' };
    m = /^(\d{4})(\d{2})(\d{2})$/.exec(s);
    if (m && +m[2] <= 12) return { y: +m[1], m: +m[2], d: +m[3] };
    s = s.replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+/i, '');
    m = /^(\d{1,2})(?:st|nd|rd|th)?[\s\-/]+([a-z]{3})[a-z]*\.?,?[\s\-/]+(\d{4}|\d{2})(?=\D|$)/i.exec(s);
    if (m && MONTHS.includes(m[2].toLowerCase())) return { y: +m[3] < 100 ? 2000 + +m[3] : +m[3], m: MONTHS.indexOf(m[2].toLowerCase()) + 1, d: +m[1] };
    m = /^([a-z]{3})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i.exec(s);
    if (m && MONTHS.includes(m[1].toLowerCase())) return { y: +m[3], m: MONTHS.indexOf(m[1].toLowerCase()) + 1, d: +m[2] };
    if (/^\d{5}(\.\d+)?$/.test(s) && +s > 36000 && +s < 65000) { // spreadsheet day number
      const t = new Date((Math.floor(+s) - 25569) * DAY);
      return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
    }
    return null;
  }
  function toDay(p, dayFirst) {
    if (!p) return null;
    const m = p.a === undefined ? p.m : dayFirst ? p.b : p.a, d = p.a === undefined ? p.d : dayFirst ? p.a : p.b;
    const t = Date.UTC(p.y, m - 1, d), back = new Date(t);
    return back.getUTCMonth() === m - 1 && back.getUTCDate() === d && p.y > 1990 && p.y < 2100 ? t / DAY : null;
  }

  const SIGNS = { '\u20ac': 'EUR', '\u00a3': 'GBP', '\u20b4': 'UAH', '\u20b9': 'INR', '\u00a5': 'JPY', 'z\u0142': 'PLN', '$': '$' };
  // The currency written next to an amount or in the column name, or '' if there is none.
  function coin(text) {
    const code = /\b(USD|EUR|GBP|UAH|PLN|CHF|SEK|NOK|DKK|CZK|RON|HUF|BGN|CAD|AUD|NZD|JPY|INR|TRY|ILS|SGD|AED)\b/i.exec(text);
    if (code) return code[1].toUpperCase();
    for (const s in SIGNS) if (text.includes(s)) return SIGNS[s];
    return '';
  }

  /* ---------- rows to invoices ---------- */
  function records(t, map, opt) {
    opt = opt || {};
    const at = (r, k) => map[k] >= 0 ? (r[map[k]] || '') : '';
    let dayFirst = opt.dayFirst, unsure = false;
    if (dayFirst === undefined || dayFirst === null) {
      let first = 0, second = 0, dots = 0, any = 0;
      for (const r of t.rows) for (const k of ['date', 'due', 'paid']) {
        const p = dateParts(at(r, k));
        if (!p || p.a === undefined) continue;
        any++; if (p.a > 12) first++; if (p.b > 12) second++; if (p.dot) dots++;
      }
      dayFirst = first !== second ? first > second : dots > 0;
      unsure = any > 0 && !dots && !first && !second;
    }
    let comma = 0;
    for (const r of t.rows) { const s = at(r, 'amount'); if (/,\d{1,2}\D*$/.test(s)) comma++; if (/\.\d{1,2}\D*$/.test(s)) comma--; }
    comma = comma === 0 ? undefined : comma > 0;
    const day = s => toDay(dateParts(s), dayFirst), list = [], notes = { unread: 0, repeated: 0, voided: 0, otherCurrency: 0, merged: 0, noDue: 0, unsure, dayFirst };
    const named = coin(t.header[map.amount] || '');
    for (let i = 0; i < t.rows.length; i++) {
      const r = t.rows[i], customer = at(r, 'customer').replace(/\s+/g, ' ').trim(), d = day(at(r, 'date')), amount = number(at(r, 'amount'), comma);
      const status = at(r, 'status').toLowerCase();
      if (/void|draft|cancel|deleted/.test(status)) { notes.voided++; continue; }
      if (!customer || d === null || amount === null) { notes.unread++; continue; }
      if (amount === 0) continue;
      const paidText = at(r, 'paid');
      const paid = day(paidText);
      list.push({
        row: i, customer, key: customer.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || customer, number: at(r, 'number'), day: d, amount, due: day(at(r, 'due')), paid,
        settled: paid !== null || SETTLED.test(status.trim()) || YES.test(paidText),
        balance: number(at(r, 'balance'), comma),
        currency: coin(at(r, 'currency')) || at(r, 'currency').toUpperCase() || coin(at(r, 'amount')) || named
      });
    }
    // One currency at a time: adding different ones would give a meaningless total.
    const count = {};
    for (const x of list) count[x.currency] = (count[x.currency] || 0) + 1;
    const currency = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || '';
    let kept = list.filter(x => x.currency === currency);
    notes.otherCurrency = list.length - kept.length;
    // Several rows can share one invoice number. Three layouts do this:
    // line items with their own amounts, line items that each repeat the invoice total, and real repeats.
    const groups = new Map();
    for (const x of kept) if (x.number) { const k = x.key + '|' + x.number + '|' + x.day; (groups.get(k) || groups.set(k, []).get(k)).push(x); }
    const many = [...groups.values()].filter(g => g.length > 1), equal = g => g.every(x => x.amount === g[0].amount);
    const oneSign = many.filter(g => g.every(x => x.amount > 0)), alike = oneSign.filter(equal);
    const lines = alike.length < oneSign.length / 2;
    const totals = !lines && (alike.some(g => g.length > 2) || alike.length >= Math.max(3, groups.size * 0.2));
    const drop = new Set();
    for (const g of many) {
      const same = equal(g);
      if (same && !lines && !totals) continue; // a real repeat, left for the checks
      if (!same || lines) {
        g[0].amount = cents(sum(g.map(x => x.amount)));
        if (g[0].balance !== null && !g.every(x => x.balance === g[0].balance)) g[0].balance = cents(sum(g.map(x => x.balance || 0)));
        notes.merged += g.length - 1;
      } else notes.repeated += g.length - 1;
      g.slice(1).forEach(x => drop.add(x));
    }
    kept = kept.filter(x => !drop.has(x) && x.amount !== 0);
    // A balance column tells what is still owed, but only if it differs from the amount somewhere.
    const useBalance = map.balance >= 0 && kept.some(x => x.balance !== null && x.balance !== x.amount);
    for (const x of kept) {
      if (!useBalance || x.balance === null || x.amount < 0) x.balance = null;
      else if (x.balance <= 0) x.settled = true;
    }
    return { list: kept, notes, currency, hasPaid: map.paid >= 0 || map.status >= 0 || useBalance, hasDue: map.due >= 0 };
  }

  /* ---------- the checks ---------- */
  const RULE = { sameWithin: 7, creditWithin: 60, late: 1.6, terms: 30 };
  function check(rec, opt) {
    opt = opt || {};
    const all = rec.list.slice().sort((a, b) => a.day - b.day || a.row - b.row);
    if (!all.length) return null;
    const terms = opt.terms === undefined ? RULE.terms : opt.terms;
    const last = Math.max(...[Math.max(...chunk(all, x => x.day)), Math.max(...chunk(all, x => x.paid === null ? -1 : x.paid))]);
    // A mistyped year must not push the date of the check into the future.
    const today = opt.today === undefined || opt.today === null || opt.today < all[0].day ? Infinity : opt.today;
    const asOf = opt.asOf === undefined || opt.asOf === null ? Math.min(last, today) : opt.asOf;
    const list = all.filter(x => x.day <= asOf), first = list.length ? list[0].day : asOf;
    const isPaid = x => x.settled && (x.paid === null || x.paid <= asOf);
    const byCustomer = new Map();
    for (const x of list) (byCustomer.get(x.key) || byCustomer.set(x.key, []).get(x.key)).push(x);

    const twice = [], missed = [], dips = [], plans = [];
    const extra = new Set(), reversed = new Set(), credited = new Set();
    for (const rows of byCustomer.values()) {
      const bills = rows.filter(x => x.amount > 0), credits = rows.filter(x => x.amount < 0).map(x => ({ x, used: false }));
      // 1. Billed twice: same number and amount, or same amount within a week under another number.
      const days = [...new Set(bills.map(x => x.day))], usual = median(days.slice(1).map((d, i) => d - days[i]));
      const often = days.length >= 4 && usual <= 10;
      // Look back only at bills of the same amount, so one customer with a huge history stays fast.
      const bySum = new Map(), byNumber = new Map(), pairs = [];
      for (const b of bills) {
        const id = b.number + '|' + b.amount, earlier = bySum.get(b.amount), before = earlier && earlier[earlier.length - 1];
        let a = b.number ? byNumber.get(id) : undefined;
        if (!a && before && !often && b.day - before.day <= RULE.sameWithin) a = before;
        if (a) { pairs.push([a, b]); continue; }
        if (earlier) earlier.push(b); else bySum.set(b.amount, [b]);
        if (b.number) byNumber.set(id, b);
      }
      // The same pair of bills month after month is how this customer is billed, for example two sites.
      const usualPairs = pairs.filter(([a, b]) => !(a.number && a.number === b.number)), pattern = usualPairs.length >= 3 && usualPairs.length >= days.length * 0.5;
      const refunds = new Map();
      for (const c of credits) (refunds.get(-c.x.amount) || refunds.set(-c.x.amount, []).get(-c.x.amount)).push(c);
      for (const [a, b] of pairs) {
        const sameNo = !!a.number && a.number === b.number;
        if (pattern && !sameNo) continue;
        const back = (refunds.get(b.amount) || []).find(c => !c.used && c.x.day >= b.day && c.x.day - b.day <= RULE.creditWithin);
        extra.add(b);
        if (back) { back.used = true; reversed.add(back.x); } // already corrected with a credit note
        else twice.push({ customer: b.customer, first: a, second: b, amount: b.amount, sameNumber: sameNo });
      }
      // An open invoice cancelled in full by a later credit note is not owed.
      const unpaid = new Map();
      if (credits.length) for (const x of bills) if (!extra.has(x) && !isPaid(x)) (unpaid.get(x.amount) || unpaid.set(x.amount, []).get(x.amount)).push(x);
      for (const c of credits) {
        if (c.used) continue;
        const open = (unpaid.get(-c.x.amount) || []).find(x => !credited.has(x) && x.day <= c.x.day);
        if (open) { credited.add(open); c.used = true; }
      }
      // 2. A schedule: at least four billing days, most of them evenly spaced.
      const slots = [];
      for (const x of bills) {
        if (extra.has(x)) continue;
        const s = slots[slots.length - 1];
        if (s && x.day - s.day <= 3) { s.amount = cents(s.amount + x.amount); s.bills.push(x); } else slots.push({ day: x.day, amount: x.amount, bills: [x] });
      }
      const gaps = slots.slice(1).map((s, i) => s.day - slots[i].day), step = median(gaps);
      const regular = slots.length >= 4 && step >= 25 && gaps.filter(g => Math.abs(g - step) <= step * 0.2).length >= gaps.length * 0.6;
      const plan = { customer: rows[0].customer, key: rows[0].key, slots, step, regular, holes: [], stopped: false };
      plans.push(plan);
      if (!regular) continue;
      gaps.forEach((g, i) => {
        const n = Math.round(g / step) - 1;
        if (n < 1 || g < step * RULE.late) return;
        const a = slots[i], b = slots[i + 1], low = Math.min(a.amount, b.amount);
        if (b.amount >= a.amount * (n + 0.7)) return; // the next bill caught up
        for (let k = 1; k <= n; k++) {
          const hole = { customer: plan.customer, day: Math.round(a.day + g * k / (n + 1)), amount: low, before: a, after: b };
          plan.holes.push(hole); missed.push(hole);
        }
      });
      // 3. One bill far below an otherwise steady amount.
      for (let i = 2; i < slots.length - 1; i++) {
        const [p2, p, x, n] = [slots[i - 2].amount, slots[i - 1].amount, slots[i].amount, slots[i + 1].amount];
        const steady = Math.abs(p - p2) <= p * 0.05 && n >= p * 0.95;
        if (steady && x < p * 0.75) dips.push({ customer: plan.customer, bill: slots[i].bills[0], amount: cents(p - x), usual: p, billed: x });
      }
      plan.stopped = asOf - slots[slots.length - 1].day > step * RULE.late;
    }

    // 4. Late money.
    const bills = list.filter(x => x.amount > 0 && !extra.has(x) && !credited.has(x)), dueOf = x => x.due === null ? x.day + terms : x.due;
    const owed = x => x.balance === null ? x.amount : Math.min(x.balance, x.amount);
    const overdue = rec.hasPaid ? bills.filter(x => !isPaid(x) && dueOf(x) < asOf).map(x => ({ customer: x.customer, bill: x, amount: owed(x), days: asOf - dueOf(x) })).sort((a, b) => b.amount - a.amount) : [];
    const paidBills = rec.hasPaid ? bills.filter(x => x.paid !== null && x.paid <= asOf) : [];
    const span = Math.max(1, asOf - first);
    const lateDays = x => Math.max(0, Math.min(asOf, x.paid !== null && x.paid <= asOf ? x.paid : isPaid(x) ? dueOf(x) : asOf) - dueOf(x));
    const late = rec.hasPaid ? {
      paidCount: paidBills.length, paidLate: paidBills.filter(x => x.paid > dueOf(x)).length,
      averageDays: paidBills.length ? sum(paidBills.map(x => x.amount * (x.paid - dueOf(x)))) / sum(paidBills.map(x => x.amount)) : null,
      stuck: sum(bills.map(x => (isPaid(x) ? x.amount : owed(x)) * lateDays(x))) / span,
      buckets: [[1, 30], [31, 60], [61, 90], [91, Infinity]].map(([a, b]) => sum(overdue.filter(o => o.days >= a && o.days <= b).map(o => o.amount)))
    } : null;

    // 5. Dependence on the biggest customers, last twelve months.
    const from = asOf - 365, revenue = [...byCustomer.values()].map(rows => ({ customer: rows[0].customer, key: rows[0].key, amount: cents(sum(rows.filter(x => x.day > from && !extra.has(x) && !reversed.has(x)).map(x => x.amount))) }))
      .filter(x => x.amount > 0).sort((a, b) => b.amount - a.amount);
    const total = sum(revenue.map(x => x.amount));

    // 6. Customers lost, from billing schedules only.
    const steady = plans.filter(p => p.regular), stopped = steady.filter(p => p.stopped);
    const end = p => p.stopped ? p.slots[p.slots.length - 1].day + p.step : asOf;
    const exposure = sum(steady.map(p => Math.max(0, end(p) - p.slots[0].day))) / MONTH;
    const rate = (p, day) => {
      if (day < p.slots[0].day) return 0;
      const s = p.slots.filter(x => x.day <= day).pop();
      const next = p.slots.find(x => x.day > day);
      return next || day - s.day <= p.step * RULE.late ? s.amount / p.step * MONTH : 0;
    };
    const active = steady.filter(p => !p.stopped), then = steady.map(p => [rate(p, asOf - 365), rate(p, asOf)]).filter(x => x[0] > 0);
    const base = sum(then.map(x => x[0]));
    const retention = {
      steady: steady.length, customers: byCustomer.size, stopped: stopped.map(p => ({ customer: p.customer, day: p.slots[p.slots.length - 1].day, amount: p.slots[p.slots.length - 1].amount })),
      churn: exposure > 0 ? stopped.length / exposure : null, exposure, active: active.length, monthly: sum(active.map(p => rate(p, asOf))),
      nrr: then.length >= 3 ? sum(then.map(x => x[1])) / base : null, grr: then.length >= 3 ? sum(then.map(x => Math.min(x[0], x[1]))) / base : null
    };

    // 7. Holes in the numbering.
    const series = new Map();
    for (const x of list) {
      const m = /^(.*?)(\d+)$/.exec(x.number);
      if (m && m[2].length < 12) (series.get(m[1]) || series.set(m[1], { width: m[2].length, set: new Set() }).get(m[1])).set.add(+m[2]);
    }
    const missing = [];
    for (const [prefix, s] of series) {
      const n = [...s.set].sort((a, b) => a - b), range = n[n.length - 1] - n[0] + 1;
      if (n.length < 10 || n.length / range < 0.8) continue;
      for (let v = n[0]; v < n[n.length - 1]; v++) if (!s.set.has(v)) missing.push(prefix + String(v).padStart(s.width, '0'));
    }
    const total$ = a => cents(sum(a.map(x => x.amount)));
    const order = (a, b) => b.amount - a.amount;
    return {
      asOf, first, invoices: list.length, customers: byCustomer.size, plans, missed: missed.sort(order), dips: dips.sort(order), twice: twice.sort(order), overdue, late, missing, retention,
      revenue, topShare: total ? revenue[0].amount / total : null, topFive: total ? sum(revenue.slice(0, 5).map(x => x.amount)) / total : null, total: cents(total),
      sums: { unbilled: cents(total$(missed) + total$(dips)), twice: total$(twice), overdue: total$(overdue), all: cents(total$(missed) + total$(dips) + total$(twice) + total$(overdue)) }
    };
  }
  // Math.max takes a limited number of arguments, so work through long files in parts.
  function chunk(a, f) {
    const out = [];
    for (let i = 0; i < a.length; i += 5000) out.push(Math.max(...a.slice(i, i + 5000).map(f)));
    return out;
  }

  /* ---------- made-up sample with known faults ---------- */
  function sample() {
    const iso = d => new Date(d * DAY).toISOString().slice(0, 10), start = m => Date.UTC(2026, m, 1) / DAY;
    // name, monthly amount, first month, last month, billing day, usual days late, amount after a price change in month 7
    const who = [['Alder Clinics', 6200, 0, 11, 2, 4], ['Brightwater Foods', 3400, 0, 11, 3, 21, 3750], ['Cobalt Bakeries', 2900, 0, 11, 1, -3], ['Dovetail Studio', 1200, 0, 11, 5, 9], ['Elmstead Schools', 2450, 0, 11, 4, 34],
      ['Fernhill Dental', 980, 0, 11, 2, 0], ['Granite Legal', 2100, 0, 11, 6, 12, 2300], ['Harbour Textiles', 1850, 0, 11, 3, 18], ['Ivory Florists', 760, 0, 7, 2, 2], ['Juniper Cinemas', 1640, 0, 11, 1, 6],
      ['Kestrel Travel', 890, 0, 11, 5, 15], ['Larkspur Media', 1320, 1, 11, 2, 3], ['Maple Insurance', 2700, 1, 11, 4, 8], ['Northend Gyms', 540, 2, 11, 3, 1], ['Oakridge Farms Shop', 1990, 3, 11, 1, 11],
      ['Pinecrest Realty', 1150, 3, 9, 2, 25], ['Quarry Tools', 1480, 4, 11, 6, 5], ['Rivermead Farms', 670, 5, 11, 5, 7]];
    const out = [];
    let no = 1040;
    for (let m = 0; m < 12; m++) for (const [name, fee, a, b, dom, late, raised] of who) {
      if (m < a || m > b) continue;
      if ((name === 'Maple Insurance' && m === 6) || (name === 'Granite Legal' && m === 9) || (name === 'Dovetail Studio' && m === 4)) continue; // never billed
      const day = start(m) + dom - 1, due = day + 30, amount = name === 'Juniper Cinemas' && m === 8 ? 820 : raised && m >= 7 ? raised : fee;
      let paid = due + late + ((m * 7 + name.length) % 5) - 2;
      if (name === 'Elmstead Schools' && m >= 8) paid = null;
      if (name === 'Pinecrest Realty' && m === 9) paid = null;
      const put = d => out.push([`INV-${++no}`, name, iso(d), iso(d + 30), amount.toFixed(2), paid !== null && paid <= start(11) + 30 ? iso(paid) : '']);
      put(day);
      if ((name === 'Cobalt Bakeries' && m === 5) || (name === 'Harbour Textiles' && m === 10)) put(day + 2); // billed twice
      if (m === 7 && name === 'Kestrel Travel') no++; // a number that was never used
    }
    return 'Invoice number,Customer,Invoice date,Due date,Total (USD),Paid date\n' + out.map(r => r.join(',')).join('\n');
  }
  return { table, guess, records, check, sample, number, dateParts, toDay, RULE, MONTH };
});
