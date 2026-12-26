(function () {
  'use strict';
  const M = window.UnitModel;
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- inputs ---------- */
  // key, group, label, unit, min, max, slider curve (higher gives finer control near min), decimals
  const FIELDS = [
    ['acv', 'Pricing', 'New contract value, per year', '$', 120, 500000, 3, 0],
    ['expansion', 'Pricing', 'Expansion revenue, per month', '%', 0, 0.1, 2, 2],
    ['spend', 'Acquisition', 'Sales and marketing, per month', '$', 1000, 5000000, 3, 0],
    ['newCustomers', 'Acquisition', 'New customers per month', 'n', 1, 1000, 3, 0],
    ['churn', 'Acquisition', 'Customers lost, per month', '%', 0.001, 0.2, 2, 2],
    ['hosting', 'Cost to serve one customer, per month', 'Hosting', '$', 0, 10000, 3, 0],
    ['support', 'Cost to serve one customer, per month', 'Support', '$', 0, 10000, 3, 0],
    ['success', 'Cost to serve one customer, per month', 'Customer success', '$', 0, 10000, 3, 0],
    ['fees', 'Cost to serve one customer, per month', 'Payment and licence fees', '%', 0, 0.5, 2, 1],
    ['customers', 'The company today', 'Current customers', 'n', 0, 20000, 3, 0],
    ['fixed', 'The company today', 'Product and overhead, per month', '$', 0, 5000000, 3, 0],
    ['cash', 'The company today', 'Cash in bank', '$', 0, 50000000, 3, 0]
  ].map(([key, group, label, unit, min, max, pow, dec]) => ({ key, group, label, unit, min, max, pow, dec }));
  const FIELD = Object.fromEntries(FIELDS.map(f => [f.key, f]));
  const KEYS = FIELDS.map(f => f.key);

  const make = a => Object.fromEntries(KEYS.map((k, n) => [k, a[n]]));
  // Illustrative companies, not real ones. Order follows FIELDS.
  const PRESETS = {
    'Growing startup': make([12000, 0.01, 150000, 10, 0.015, 60, 70, 60, 0.03, 180, 110000, 800000]),
    'Small-business tool': make([2400, 0.005, 70000, 60, 0.03, 10, 14, 6, 0.04, 900, 95000, 400000]),
    'Enterprise sales': make([90000, 0.01, 420000, 3, 0.006, 500, 450, 700, 0.02, 60, 300000, 6000000]),
    'Leaky bucket': make([6000, 0.005, 110000, 25, 0.045, 30, 45, 25, 0.03, 300, 70000, 1000000])
  };
  const FIRST = 'Growing startup';

  /* ---------- formatting ---------- */
  const group = n => Math.round(n).toLocaleString('en-US');
  const money = n => (Math.round(n) < 0 ? '-$' : '$') + group(Math.abs(n));
  const short = n => {
    const a = Math.abs(n), s = n < 0 ? '-$' : '$';
    if (a >= 999500) return s + (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + 'M';
    if (a >= 10000) return s + Math.round(a / 1000) + 'k';
    return money(n);
  };
  const pct = (n, d) => (n * 100).toFixed(d === undefined ? 1 : d) + '%';
  const times = n => n.toFixed(1) + 'x';
  const months = n => (isFinite(n) ? n.toFixed(1) + ' mo' : 'Never');
  const show = (f, v) => f.unit === '$' ? money(v) : f.unit === '%' ? pct(v, f.dec) : group(v);

  /* ---------- state ---------- */
  let input = null, base = null, preset = FIRST;
  const ui = { measure: 'cash', step: 0.1, target: 12 };
  const clamp = (f, v) => Math.min(f.max, Math.max(f.min, v));
  function tidy(f, v) {
    if (f.unit === '%') return clamp(f, +v.toFixed(f.dec + 2));
    if (f.unit === 'n' || v < 100) return clamp(f, Math.round(v));
    const p = Math.pow(10, Math.floor(Math.log10(v)) - 2);
    return clamp(f, Math.round(v / p) * p);
  }
  const same = (a, b) => KEYS.every(k => a[k] === b[k]);

  function decode(text) {
    const parts = (text || '').split(',').map(Number);
    if (parts.length !== KEYS.length || !parts.every(isFinite)) return null;
    return Object.fromEntries(FIELDS.map((f, n) => [f.key, clamp(f, parts[n])]));
  }
  const encode = i => KEYS.map(k => +i[k].toPrecision(10)).join(',');
  function load() {
    const m = /^#m=([-\d.,e]+)$/.exec(location.hash);
    let saved = null;
    try { saved = localStorage.getItem('ueb2'); } catch (e) { /* storage blocked */ }
    return (m && decode(m[1])) || decode(saved);
  }

  /* ---------- build form ---------- */
  const groups = [...new Set(FIELDS.map(f => f.group))];
  $('fields').innerHTML = groups.map(g => `<fieldset><legend>${g}</legend>${FIELDS.filter(f => f.group === g).map(f => `
    <div class="field"><label for="n-${f.key}">${f.label}</label>
    <input type="text" inputmode="decimal" id="n-${f.key}">
    <input type="range" id="r-${f.key}" min="0" max="1000" step="1" aria-label="${f.label}"></div>`).join('')}</fieldset>`).join('');
  $('presets').innerHTML = Object.keys(PRESETS).map(p => `<button type="button" data-p="${p}">${p}</button>`).join('');

  const toSlider = (f, v) => 1000 * Math.pow((v - f.min) / (f.max - f.min), 1 / f.pow);
  const fromSlider = (f, p) => f.min + (f.max - f.min) * Math.pow(p / 1000, f.pow);
  function syncForm(skip) {
    for (const f of FIELDS) {
      const n = $('n-' + f.key), r = $('r-' + f.key), v = input[f.key];
      if (n !== skip) n.value = show(f, v);
      if (r !== skip) r.value = toSlider(f, v);
      r.style.setProperty('--p', toSlider(f, v) / 10 + '%');
      r.setAttribute('aria-valuetext', show(f, v));
    }
  }
  function parse(f, text) {
    const m = /^\s*\$?\s*([\d,\s]*\.?\d+)\s*([kmb%]?)\s*$/i.exec(text);
    if (!m) return null;
    const v = parseFloat(m[1].replace(/[,\s]/g, '')) * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2].toLowerCase()] || 1);
    if (!isFinite(v)) return null;
    return clamp(f, f.unit === '%' ? v / 100 : f.unit === 'n' ? Math.round(v) : v);
  }
  $('inputs').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  $('inputs').addEventListener('input', e => {
    const f = FIELD[e.target.id.slice(2)];
    const v = e.target.type === 'range' ? tidy(f, fromSlider(f, +e.target.value)) : parse(f, e.target.value);
    if (v === null) return;
    stop();
    // Edits replace a model opened from a shared link.
    if (location.hash.startsWith('#m=')) history.replaceState(null, '', location.pathname);
    input = Object.assign({}, input, { [f.key]: v });
    render(e.target);
  });
  $('inputs').addEventListener('change', () => syncForm());
  $('inputs').addEventListener('focusin', e => { if (e.target.type === 'text') e.target.select(); });

  /* ---------- moving between presets ---------- */
  let frame = 0;
  function stop() { if (frame) { cancelAnimationFrame(frame); frame = 0; } }
  function glide(to) {
    stop();
    if (reduced) { input = to; render(); return; }
    const from = input, t0 = performance.now();
    const tick = t => {
      const k = Math.min(1, (t - t0) / 550), e = 1 - Math.pow(1 - k, 3);
      input = k === 1 ? to : Object.fromEntries(KEYS.map(x => [x, from[x] + (to[x] - from[x]) * e]));
      frame = k === 1 ? 0 : requestAnimationFrame(tick);
      render();
    };
    frame = requestAnimationFrame(tick);
  }
  $('presets').addEventListener('click', e => {
    const p = e.target.dataset.p;
    if (!p) return;
    preset = p; base = PRESETS[p]; glide(PRESETS[p]);
  });
  $('reset').addEventListener('click', () => { base = PRESETS[preset]; glide(PRESETS[preset]); });
  $('pin').addEventListener('click', () => { base = input; render(); flash($('pin'), 'Starting point set'); });
  function flash(b, text) {
    const old = b.dataset.t || (b.dataset.t = b.textContent);
    b.textContent = text;
    clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = old; }, 1800);
  }
  $('share').addEventListener('click', () => {
    const url = location.href.split('#')[0] + '#m=' + encode(input);
    const fail = () => { history.replaceState(null, '', url); flash($('share'), 'Link is in the address bar'); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => flash($('share'), 'Link copied'), fail);
    else fail();
  });
  for (const [id, key] of [['lever-measure', 'measure'], ['lever-step', 'step'], ['target-months', 'target']]) {
    $(id).addEventListener('click', e => {
      const v = e.target.dataset.v;
      if (v) { ui[key] = key === 'measure' ? v : +v; render(); }
    });
  }

  /* ---------- drawing helpers ---------- */
  const line = (x1, y1, x2, y2, s) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${s}/>`;
  const path = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const THIN = 'stroke="var(--soft)" stroke-width="1"';
  const text = (x, y, t, anchor, cls, extra) => `<text x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" class="${cls || ''}" ${extra || ''}>${t}</text>`;
  const tickAt = (x, y) => line(x - 5, y + 5, x + 5, y - 5, 'stroke="var(--ink)" stroke-width="1.5"');
  function scale(svg, pad, lo, hi) {
    const W = svg.clientWidth, H = svg.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    return {
      W, H, pad, lo, hi,
      x: m => pad.l + (W - pad.l - pad.r) * m / 36,
      y: v => pad.t + (H - pad.t - pad.b) * (hi - v) / (hi - lo),
      v: y => hi - (y - pad.t) / (H - pad.t - pad.b) * (hi - lo),
      m: x => Math.max(0, Math.min(36, Math.round((x - pad.l) / (W - pad.l - pad.r) * 36)))
    };
  }
  function areas(id, s, pts, zero) {
    const right = pts[pts.length - 1][0], left = pts[0][0];
    const d = path(pts) + `L${right} ${zero}L${left} ${zero}Z`;
    return `<defs>
      <pattern id="${id}-h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="var(--red)" opacity=".2"/><path d="M0 0V8" stroke="var(--red)" stroke-width="2.4"/></pattern>
      <clipPath id="${id}-a"><rect width="${s.W}" height="${Math.max(0, zero)}"/></clipPath>
      <clipPath id="${id}-b"><rect y="${zero}" width="${s.W}" height="${Math.max(0, s.H - zero)}"/></clipPath></defs>
      <path d="${d}" fill="var(--blue)" opacity=".5" clip-path="url(#${id}-a)"/>
      <path d="${d}" fill="url(#${id}-h)" opacity=".75" clip-path="url(#${id}-b)"/>`;
  }
  const monthAxis = (s, y) => [0, 6, 12, 18, 24, 30, 36].map(m => text(s.x(m), y, m, m === 0 ? 'start' : m === 36 ? 'end' : 'middle')).join('');

  let drawn = false, drag = null;
  const live = {};

  function drawCustomer(r) {
    const svg = $('fig-customer'), c = r.curve, g = r.ghost && r.ghost.curve;
    const all = g ? c.concat(g) : c;
    const cac = -Math.min(...all);
    let hi = Math.max(...all, cac * 0.35), lo = -cac;
    if (drag) { lo = drag.lo; hi = drag.hi; }
    const s = scale(svg, { l: 42, r: 46, t: 30, b: 74 }, lo, hi);
    live.customer = { s, lo, hi };
    const zero = s.y(0), pts = c.map((v, m) => [s.x(m), s.y(v)]);
    const end = c[36], endY = s.y(end), bottom = s.y(c[0]);
    let o = areas('c', s, pts, zero);
    o += line(s.x(0) - 26, zero, s.x(36) + 30, zero, 'stroke="var(--ink)" stroke-width="1"');
    if (g) o += `<path d="${path(g.map((v, m) => [s.x(m), s.y(v)]))}" fill="none" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="5 5"/>`;

    // vertical dimension: acquisition cost
    const dx = s.x(0) - 18;
    const vdim = (x, y1, y2, label, cls) => {
      const mid = (y1 + y2) / 2, room = Math.abs(y2 - y1) > label.length * 8.6 + 14;
      return line(x, y1, x, y2, THIN) + tickAt(x, y1) + tickAt(x, y2) +
        (room ? text(x - 7, mid, label, 'middle', cls, `transform="rotate(-90 ${x - 7} ${mid})"`) : '');
    };
    o += line(dx - 8, bottom, s.x(0), bottom, THIN) + vdim(dx, zero, bottom, 'CAC ' + short(r.u.cac), 'strong');
    // right dimension: position at month 36
    const rx = s.x(36) + 22;
    if (Math.abs(endY - zero) > 12) {
      o += line(s.x(36), endY, rx + 8, endY, THIN) + line(rx, zero, rx, endY, THIN) + tickAt(rx, zero) + tickAt(rx, endY);
    }
    const word = end >= 0 ? short(end) + ' gained' : short(-end) + ' still owed';
    o += text(s.x(36) - 16, Math.max(18, endY - 16), word, 'end', 'strong' + (end < 0 ? ' bad' : ''));

    // horizontal dimension: payback
    const hy = s.H - 44;
    if (r.repaid !== null && r.repaid <= 36) {
      const bx = s.x(r.repaid), full = 'repaid in ' + r.repaid.toFixed(1) + ' months', label = bx - s.x(0) > full.length * 8.6 + 10 ? full : r.repaid.toFixed(1) + ' months';
      o += line(bx, zero, bx, hy + 8, THIN + ' stroke-dasharray="3 3"') + line(s.x(0), bottom, s.x(0), hy + 8, THIN);
      o += line(s.x(0), hy, bx, hy, THIN) + tickAt(s.x(0), hy) + tickAt(bx, hy);
      o += bx - s.x(0) > label.length * 8.6 + 10
        ? text((s.x(0) + bx) / 2, hy - 8, label, 'middle', 'strong')
        : bx < s.W / 2 ? text(bx + 10, hy + 4, label, 'start', 'strong') : text(bx - 10, hy - 8, label, 'end', 'strong');
      o += `<circle cx="${bx}" cy="${zero}" r="4.5" fill="var(--ink)"/>`;
    } else {
      o += text(s.x(18), hy, 'not repaid within 36 months', 'middle', 'strong bad');
    }
    o += monthAxis(s, s.H - 14);
    o += `<path class="${drawn ? '' : 'draw'}" pathLength="1" d="${path(pts)}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>`;
    const handle = (k, x, y) => `<g class="handle" data-h="${k}"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><circle class="ring" cx="${x}" cy="${y}" r="13" fill="none" stroke="var(--ink)"/><circle cx="${x}" cy="${y}" r="8" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/></g>`;
    o += handle('cac', s.x(0), bottom) + handle('end', s.x(36), endY);
    svg.innerHTML = o + '<g class="cross"></g>';
    $('fig-customer-text').textContent = `Chart: starts at minus ${money(r.u.cac)}, ${r.repaid !== null && r.repaid <= 36 ? 'repaid after ' + r.repaid.toFixed(1) + ' months' : 'not repaid within 36 months'}, ends month 36 at ${money(end)}.`;
  }

  function drawCash(r) {
    const svg = $('fig-cash'), v = r.co.rows.map(x => x.cash), g = r.ghost && r.ghost.co.rows.map(x => x.cash);
    const all = (g ? v.concat(g) : v).concat(0);
    const top = Math.max(...all), low = Math.min(...all), span = (top - low) || 1;
    const s = scale(svg, { l: 18, r: 18, t: 34, b: 38 }, low - span * 0.14, top);
    live.cash = { s };
    const zero = s.y(0), pts = v.map((n, m) => [s.x(m), s.y(n)]);
    let o = areas('k', s, pts, zero) + line(s.x(0), zero, s.x(36), zero, 'stroke="var(--ink)" stroke-width="1"');
    if (g) o += `<path d="${path(g.map((n, m) => [s.x(m), s.y(n)]))}" fill="none" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="5 5"/>`;
    o += `<path class="${drawn ? '' : 'draw'}" pathLength="1" d="${path(pts)}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>`;
    const L = r.co.low;
    if (L.month > 0) {
      const lx = s.x(L.month), ly = s.y(L.cash), a = L.month > 27 ? 'end' : L.month < 8 ? 'start' : 'middle';
      o += `<circle cx="${lx}" cy="${ly}" r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`;
      o += text(lx, Math.min(ly + 22, s.H - 32), `low point ${short(L.cash)}, month ${L.month}`, a, 'strong' + (L.cash < 0 ? ' bad' : ''));
    }
    o += text(s.x(0) + 2, Math.max(16, s.y(v[0]) - 12), short(v[0]), 'start', 'strong');
    o += text(s.x(36), Math.max(16, s.y(v[36]) - 12), short(v[36]), 'end', 'strong' + (v[36] < 0 ? ' bad' : ''));
    svg.innerHTML = o + monthAxis(s, s.H - 10) + '<g class="cross"></g>';
    $('fig-cash-text').textContent = `Chart: cash starts at ${money(v[0])}, lowest at ${money(L.cash)} in month ${L.month}, ends month 36 at ${money(v[36])}.`;
  }

  /* ---------- drag and hover ---------- */
  const fig = $('fig-customer');
  fig.addEventListener('pointerdown', e => {
    const h = e.target.closest('.handle');
    if (!h) return;
    e.preventDefault(); stop();
    drag = { k: h.dataset.h, id: e.pointerId, lo: live.customer.lo, hi: live.customer.hi };
    // The scale stays fixed for the whole drag so the handle tracks the pointer.
    fig.setPointerCapture(e.pointerId);
    hideTips(); render();
  });
  fig.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const target = live.customer.s.v(e.clientY - fig.getBoundingClientRect().top);
    if (drag.k === 'cac') {
      const f = FIELD.spend, cac = Math.max(1, -target);
      input = Object.assign({}, input, { spend: tidy(f, cac * input.newCustomers) });
    } else {
      // Find the churn rate whose curve ends at the pointer.
      let a = FIELD.churn.min, b = FIELD.churn.max;
      for (let n = 0; n < 30; n++) {
        const mid = (a + b) / 2;
        if (M.customerCurve(Object.assign({}, input, { churn: mid }), 36)[36] > target) a = mid; else b = mid;
      }
      input = Object.assign({}, input, { churn: tidy(FIELD.churn, a) });
    }
    render();
  });
  const drop = e => { if (drag && e.pointerId === drag.id) { drag = null; render(); } };
  fig.addEventListener('pointerup', drop);
  fig.addEventListener('pointercancel', drop);

  function hideTips() {
    document.querySelectorAll('.tip').forEach(t => { t.hidden = true; });
    document.querySelectorAll('.cross').forEach(t => { t.innerHTML = ''; });
  }
  function hover(svg, name, read) {
    const tip = svg.nextElementSibling;
    svg.addEventListener('pointermove', e => {
      if (drag || e.target.closest('.handle')) return hideTips();
      const s = live[name].s, box = svg.getBoundingClientRect(), m = s.m(e.clientX - box.left), [v, html] = read(m);
      svg.querySelector('.cross').innerHTML = line(s.x(m), s.pad.t, s.x(m), s.H - s.pad.b, THIN) + `<circle cx="${s.x(m)}" cy="${s.y(v)}" r="4" fill="var(--ink)"/>`;
      tip.innerHTML = html; tip.hidden = false;
      const x = s.x(m) + 12, w = tip.offsetWidth;
      tip.style.left = (x + w > s.W ? s.x(m) - 12 - w : x) + 'px';
    });
    svg.addEventListener('pointerleave', hideTips);
    svg.addEventListener('pointercancel', hideTips);
  }
  hover(fig, 'customer', m => [live.r.curve[m], `Month ${m}<br>${money(live.r.curve[m])}`]);
  hover($('fig-cash'), 'cash', m => {
    const x = live.r.co.rows[m];
    return [x.cash, `Month ${m}<br>Cash ${money(x.cash)}<br>ARR ${money(x.mrr * 12)}`];
  });

  /* ---------- words ---------- */
  const LEVER = {
    price: ['Raise price', 'new customers only'],
    efficiency: ['Win more deals', 'same sales and marketing spend'],
    churn: ['Lose fewer customers', ''],
    expansion: ['Expand existing accounts', ''],
    serve: ['Cut cost to serve', ''],
    fixed: ['Cut product and overhead', '']
  };
  const DOING = {
    price: 'raising price for new customers', efficiency: 'winning more deals from the same spend', churn: 'losing fewer customers',
    expansion: 'expanding existing accounts', serve: 'cutting cost to serve', fixed: 'cutting product and overhead'
  };
  const best = (list, k) => list.slice().sort((a, b) => b[k] - a[k]);

  function verdict(r) {
    const { u, co } = r;
    if (u.gp <= 0) return ['Every customer costs more to serve than they pay.', `Revenue is ${money(u.arpa)} a month per customer and cost to serve is ${money(u.cogs)}. More sales make this worse, so fix price or cost to serve first.`];
    const top = best(M.levers(input, 0.1), 'cash')[0];
    const tail = `The strongest 10% improvement is ${DOING[top.key]}, worth ${short(top.cash)} in cash by month 36.`;
    const passes = u.ltvCac >= 3;
    if (co.cashOut !== null) {
      const need = co.stillBurning ? `The company still burns cash in month 36, with ${short(co.gap)} missing by then.` : `It needs ${short(co.gap)} more to reach the month where it funds itself.`;
      return [passes ? `Customers look profitable. Cash still runs out in month ${co.cashOut}.` : `Cash runs out in month ${co.cashOut}, and customers return too little to justify more.`,
        `LTV / CAC is ${times(u.ltvCac)}, ${passes ? 'above' : 'below'} the usual 3x test. ${need} ${tail}`];
    }
    if (r.repaid === null) return ['Customers leave before they pay for themselves.', `Winning one costs ${money(u.cac)}, and churn of ${pct(input.churn)} a month ends the relationship too early. ${tail}`];
    if (!passes) return [`The cash lasts, but each customer returns only ${times(u.ltvCac)} their cost.`, `The usual test is 3x. At ${pct(input.churn)} monthly churn this company stops growing at about ${group(u.ceiling)} customers. ${tail}`];
    if (co.stillBurning) return ['Customers are profitable. The company is not there yet.', `Cash lasts through month 36 but is still falling, with ${short(co.endCash)} left. ${tail}`];
    const when = co.selfFunding === 1 ? 'already funds itself' : `funds itself from month ${co.selfFunding}`;
    return [`Each customer returns ${times(u.ltvCac)} their cost, and the company ${when}.`, `Cash never falls below ${short(co.low.cash)}. ${tail}`];
  }

  const was = (r, f) => { if (!r.ghost) return ''; const a = f(r), b = f(r.ghost); return a === b ? '' : `<span class="was">was ${b}</span>`; };
  const cell = (r, label, f) => `<div><dt>${label}</dt><dd>${f(r)}${was(r, f)}</dd></div>`;

  function specs(r) {
    const { u, co } = r, i = input, d = n => (n < 100 ? '$' + n.toFixed(2).replace(/\.00$/, '') : money(n));
    const first = co.rows[0], y1 = co.rows[12], q = co.rows[3];
    // name, value function, arithmetic, reference, meets reference (null when there is none)
    return [
      ['Customer acquisition cost', x => money(x.u.cac), `${money(i.spend)} spend / ${group(i.newCustomers)} new customers`, 'No universal target', null],
      ['Gross margin', x => pct(x.u.margin), `(${d(u.arpa)} revenue - ${d(u.cogs)} cost to serve) / ${d(u.arpa)}`, 'Median 77%', u.margin >= 0.77],
      ['Lifetime value', x => money(x.u.ltv), `${d(u.gp)} monthly gross profit / ${pct(i.churn, 2)} churn. Capped at 5 years: ${money(u.ltvCapped)}`, 'Judge it against CAC', null],
      ['LTV / CAC', x => times(x.u.ltvCac), `${money(u.ltv)} / ${money(u.cac)}. With the 5 year cap: ${times(u.ltvCapped / u.cac)}`, 'Rule of thumb 3x', u.ltvCac >= 3],
      ['Simple CAC payback', x => months(x.u.payback), `${money(u.cac)} / ${d(u.gp)} monthly gross profit, before churn`, 'Rule of thumb 12 months', u.payback <= 12],
      ['New CAC ratio', x => '$' + x.u.cacRatio.toFixed(2), `${money(u.cac)} spent / ${money(i.acv)} new ARR`, 'Median $2.00, lower is better', u.cacRatio <= 2],
      ['Gross revenue retention', x => pct(x.u.grr), `(1 - ${pct(i.churn, 2)}) over 12 months`, 'Median 88%', u.grr >= 0.88],
      ['Net revenue retention', x => pct(x.u.nrr), `(1 - ${pct(i.churn, 2)}) x (1 + ${pct(i.expansion, 2)}) over 12 months`, 'Median 101%', u.nrr >= 1.01],
      ['Magic number', x => x.co.magic.toFixed(2), `${short((q.mrr - first.mrr) * 12)} net new ARR in quarter one / ${short(3 * i.spend)} quarterly spend`, 'Above 1.0 is compelling, below 0.5 is not working', co.magic >= 1 ? true : co.magic < 0.5 ? false : null],
      ['Burn multiple, year one', x => x.co.burnMultiple === 0 ? 'No burn' : isFinite(x.co.burnMultiple) ? x.co.burnMultiple.toFixed(2) : 'No growth',
        co.burnY1 <= 0 ? `Cash rises by ${short(-co.burnY1)} in year one` : `${short(co.burnY1)} net burn / ${short((y1.mrr - first.mrr) * 12)} net new ARR`, 'Lower is better, under 1.0 is efficient', co.burnMultiple < 1],
      ['Customer ceiling', x => group(x.u.ceiling), `${group(i.newCustomers)} won per month / ${pct(i.churn, 2)} lost per month`, 'Growth in customer count stops here', null]
    ];
  }

  function needs(r) {
    const { u } = r, n = M.solve(input, ui.target), rows = [];
    const change = (now, to) => `${to < now ? 'Down' : 'Up'} ${Math.abs((to / now - 1) * 100).toFixed(0)}% from ${money(now)}`;
    if (u.gp <= 0) rows.push(['Price first', 'Not reachable by cutting CAC', 'Each customer loses money every month, so payback never starts.', 1]);
    if (u.payback <= ui.target) {
      rows.push(['Already there', months(u.payback), `You can spend up to ${money(n.cac)} per customer and still meet ${ui.target} months. That is ${money(n.cac - u.cac)} more than today.`]);
    } else {
      if (n.cac !== null) rows.push(['Cost to win a customer', money(n.cac), change(u.cac, n.cac)]);
      rows.push(['Or annual contract value', money(n.acv), change(input.acv, n.acv)]);
      rows.push(n.serve === null ? ['Or monthly cost to serve', 'Cannot reach it alone', 'Even at zero cost to serve, payback is longer than the target.', 1]
        : ['Or monthly cost to serve', money(n.serve), change(u.serveFixed, n.serve) + ', before fees']);
    }
    if (n.churn3x !== null) rows.push(['Highest churn that keeps LTV / CAC at 3x', pct(n.churn3x, 2), `Today it is ${pct(input.churn, 2)} a month`]);
    $('needs').innerHTML = rows.map(([a, b, c, t]) => `<div><dt>${a}</dt><dd class="${t ? 'txt' : ''}">${b}</dd><small>${c}</small></div>`).join('');
  }

  function grid(r) {
    const k = [0.6, 0.8, 1, 1.25, 1.5];
    $('grid').innerHTML = '<caption>Monthly churn across, CAC down</caption><thead><tr><th scope="col">CAC</th>' + k.map(c => `<th scope="col">${pct(input.churn * c, 2)}</th>`).join('') + '</tr></thead><tbody>' +
      k.map(a => `<tr><th scope="row">${short(r.u.cac * a)}</th>` + k.map(c => {
        const v = r.u.gp / (input.churn * c) / (r.u.cac * a);
        return `<td class="${v >= 3 ? 'g3' : v >= 1 ? 'g1' : 'g0'}${a === 1 && c === 1 ? ' now' : ''}">${times(v)}</td>`;
      }).join('') + '</tr>').join('') + '</tbody>';
  }

  function levers() {
    const list = best(M.levers(input, ui.step), ui.measure), k = ui.measure, max = Math.max(...list.map(l => Math.abs(l[k])), 1);
    $('lever-list').innerHTML = list.map(l => `<li><div><b>${LEVER[l.key][0]}</b><small>${LEVER[l.key][1]}</small></div><div class="track"><i style="width:${Math.max(0, l[k]) / max * 72}%"></i><span>${Math.round(l[k]) === 0 ? 'No effect' : (l[k] > 0 ? '+' : '') + short(l[k])}</span></div></li>`).join('');
    const p = list.find(l => l.key === 'price').dealsAtRisk;
    $('lever-note').textContent = p === null ? '' : `Price check: a ${Math.round(ui.step * 100)}% rise still pays off as long as you lose fewer than ${pct(p, 0)} of new deals because of it.`;
  }

  function ledger(r) {
    $('ledger').innerHTML = '<thead><tr>' + ['Month', 'Customers', 'MRR', 'Cost to serve', 'Gross profit', 'Net cash flow', 'Cash balance'].map(h => `<th scope="col">${h}</th>`).join('') + '</tr></thead><tbody>' +
      r.co.rows.map(x => `<tr class="${x.cash < 0 ? 'neg' : ''}"><th scope="row">${x.month}</th><td>${group(x.customers)}</td><td>${money(x.mrr)}</td>` + (x.month ? [x.cogs, x.gp, x.net] : [null, null, null]).map(v => `<td>${v === null ? '' : money(v)}</td>`).join('') + `<td>${money(x.cash)}</td></tr>`).join('') + '</tbody>';
  }
  $('csv').addEventListener('click', () => {
    const rows = [['Input', 'Value']].concat(FIELDS.map(f => [f.label.replace(/,/g, ''), +input[f.key].toPrecision(10)]), [[]],
      [['Month', 'Customers', 'MRR', 'Cost to serve', 'Gross profit', 'Net cash flow', 'Cash balance']],
      live.r.co.rows.map(x => [x.month, x.customers, x.mrr].concat(x.month ? [x.cogs, x.gp, x.net] : ['', '', ''], x.cash).map(v => typeof v === 'number' ? +v.toFixed(2) : v)));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map(x => x.join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = 'unit-economics.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  /* ---------- render ---------- */
  const results = i => ({ u: M.unit(i), co: M.company(i), curve: M.customerCurve(i, 36), repaid: M.crossing(M.customerCurve(i, M.LIFETIME_CAP)) });
  function render(skip) {
    const r = live.r = results(input);
    r.ghost = same(input, base) || frame ? null : results(base);
    syncForm(skip);
    const [h, p] = verdict(r);
    if ($('verdict').textContent !== h) $('verdict').textContent = h;
    $('verdict-sub').textContent = p;
    drawCustomer(r); drawCash(r);
    $('ghost-key').hidden = !r.ghost;
    const repaid = x => x.repaid === null ? 'Never' : x.repaid.toFixed(1) + ' mo';
    const out = x => x.co.cashOut === null ? 'Lasts' : 'Month ' + x.co.cashOut;
    $('block-customer').innerHTML = cell(r, 'Cost to win', x => money(x.u.cac)) + cell(r, 'Gross profit per month', x => money(x.u.gp)) + cell(r, 'Repaid, after churn', repaid) + cell(r, 'LTV / CAC', x => times(x.u.ltvCac));
    $('block-cash').innerHTML = cell(r, 'Cash runs out', out) + cell(r, 'Funds itself from', x => x.co.selfFunding === null ? 'After 36' : 'Month ' + x.co.selfFunding) +
      cell(r, 'Extra cash needed', x => x.co.gap ? short(x.co.gap) : 'None') + cell(r, 'ARR in month 36', x => short(x.co.endArr));
    $('readout').innerHTML = `<div>LTV / CAC<b>${times(r.u.ltvCac)}</b></div><div>Repaid<b>${repaid(r)}</b></div><div>Cash runs out<b>${out(r)}</b></div>`;
    levers(); needs(r); grid(r); ledger(r);
    $('spec-list').innerHTML = specs(r).map(([n, f, how, ref, ok]) => `<article><h3>${n}</h3><div class="v">${f(r)}${was(r, f)}</div><div class="f">${how}</div><div class="r ${ok === false ? 'miss' : ''}">${ok === null ? '' : `<b>${ok ? 'Passes.' : 'Falls short.'}</b>`}${ref}</div></article>`).join('');
    document.querySelectorAll('#presets button').forEach(b => b.setAttribute('aria-pressed', same(input, PRESETS[b.dataset.p])));
    for (const [id, key] of [['lever-measure', 'measure'], ['lever-step', 'step'], ['target-months', 'target']])
      document.querySelectorAll('#' + id + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(ui[key])));
    if (!frame && !drag) try { localStorage.setItem('ueb2', encode(input)); } catch (e) { /* storage blocked */ }
  }

  base = PRESETS[FIRST];
  input = load() || base;
  render();
  setTimeout(() => { drawn = true; }, 1400);
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; render(document.activeElement); } });
  addEventListener('hashchange', () => { const i = load(); if (i) { input = i; render(); } });
})();
