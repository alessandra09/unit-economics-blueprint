/*
 * Unit economics model. Pure functions, no DOM.
 * One margin definition is used everywhere: revenue minus ALL cost to serve.
 * Works in the browser (window.UnitModel) and in Node (require).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.UnitModel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const HORIZON = 36;       // months in the company projection
  const LIFETIME_CAP = 60;  // months, for the capped LTV

  /* Unit economics of one average new customer. */
  function unit(i) {
    const arpa = i.acv / 12;
    const serveFixed = i.hosting + i.support + i.success;
    const cogs = serveFixed + arpa * i.fees;
    const gp = arpa - cogs;
    const cac = i.spend / i.newCustomers;
    const ltv = gp / i.churn;
    const survive = 1 - i.churn;
    return {
      arpa, serveFixed, cogs, gp, cac, ltv,
      margin: gp / arpa,
      ltvCapped: gp * (1 - Math.pow(survive, LIFETIME_CAP)) / i.churn,
      ltvCac: ltv / cac,
      payback: gp > 0 ? cac / gp : Infinity,
      cacRatio: cac / i.acv,
      grr: Math.pow(survive, 12),
      nrr: Math.pow(survive * (1 + i.expansion), 12),
      ceiling: i.newCustomers / i.churn
    };
  }

  /*
   * Cumulative gross profit of one average customer, net of CAC.
   * Index 0 is the day of signing (-CAC). Month m counts only the share of
   * customers still active, with expansion on the revenue of those who stay.
   */
  function customerCurve(i, months) {
    const u = unit(i);
    const curve = [-u.cac];
    let alive = 1, price = u.arpa;
    for (let m = 1; m <= months; m++) {
      curve.push(curve[m - 1] + alive * (price * (1 - i.fees) - u.serveFixed));
      alive *= 1 - i.churn;
      price *= 1 + i.expansion;
    }
    return curve;
  }

  /* Month (with a fraction) in which a curve that starts below zero reaches zero. */
  function crossing(curve) {
    for (let m = 1; m < curve.length; m++) {
      if (curve[m] >= 0 && curve[m - 1] < 0) return m - 1 + -curve[m - 1] / (curve[m] - curve[m - 1]);
    }
    return null;
  }

  /*
   * Company projection, month by month. Spend and new customers stay constant.
   * newAcv lets a price test apply to new customers only.
   */
  function project(i, opts) {
    const o = opts || {};
    const months = o.months || HORIZON;
    const newMrr = i.newCustomers * (o.newAcv || i.acv) / 12;
    const serve = i.hosting + i.support + i.success;
    const rows = [{ month: 0, customers: i.customers, mrr: i.customers * i.acv / 12, cogs: 0, gp: 0, net: 0, cash: i.cash }];
    for (let m = 1; m <= months; m++) {
      const p = rows[m - 1];
      const customers = p.customers * (1 - i.churn) + i.newCustomers;
      const mrr = p.mrr * (1 - i.churn) * (1 + i.expansion) + newMrr;
      const cogs = customers * serve + mrr * i.fees;
      const gp = mrr - cogs;
      const net = gp - i.spend - i.fixed;
      rows.push({ month: m, customers, mrr, cogs, gp, net, cash: p.cash + net });
    }
    return rows;
  }

  function company(i, opts) {
    const rows = project(i, opts);
    const low = rows.reduce((a, r) => (r.cash < a.cash ? r : a), rows[0]);
    const out = rows.find(r => r.cash < 0);
    const selfFunding = rows.slice(1).find(r => r.net >= 0);
    const burnY1 = rows[0].cash - rows[12].cash;
    const newArrY1 = (rows[12].mrr - rows[0].mrr) * 12;
    return {
      rows, low,
      cashOut: out ? out.month : null,
      gap: Math.max(0, -low.cash),
      stillBurning: rows[rows.length - 1].net < 0,
      selfFunding: selfFunding ? selfFunding.month : null,
      burnY1, newArrY1,
      burnMultiple: burnY1 <= 0 ? 0 : newArrY1 > 0 ? burnY1 / newArrY1 : Infinity,
      magic: (rows[3].mrr - rows[0].mrr) * 12 / (3 * i.spend),
      endCash: rows[rows.length - 1].cash,
      endArr: rows[rows.length - 1].mrr * 12
    };
  }

  /* Improve one input at a time by the same relative step and measure the result. */
  function levers(i, step) {
    const base = company(i);
    const up = 1 + step, down = 1 - step;
    const u = unit(i);
    const priced = unit(Object.assign({}, i, { acv: i.acv * up }));
    const tests = [
      ['price', {}, { newAcv: i.acv * up }],
      ['efficiency', { newCustomers: i.newCustomers * up }],
      ['churn', { churn: i.churn * down }],
      ['expansion', { expansion: i.expansion * up }],
      ['serve', { hosting: i.hosting * down, support: i.support * down, success: i.success * down, fees: i.fees * down }],
      ['fixed', { fixed: i.fixed * down }]
    ];
    return tests.map(([key, change, opts]) => {
      const c = company(Object.assign({}, i, change), opts);
      return {
        key,
        cash: c.endCash - base.endCash,
        arr: c.endArr - base.endArr,
        // Share of new deals that can be lost before the price rise stops paying.
        dealsAtRisk: key === 'price' && u.gp > 0 ? 1 - u.gp / priced.gp : null
      };
    });
  }

  /* What each single input must become to hit a payback target, others unchanged. */
  function solve(i, target) {
    const u = unit(i);
    const needGp = u.cac / target;
    return {
      cac: u.gp > 0 ? u.gp * target : null,
      acv: 12 * (needGp + u.serveFixed) / (1 - i.fees),
      serve: u.arpa * (1 - i.fees) - needGp >= 0 ? u.arpa * (1 - i.fees) - needGp : null,
      churn3x: u.gp > 0 ? u.gp / (3 * u.cac) : null
    };
  }

  return { HORIZON, LIFETIME_CAP, unit, customerCurve, crossing, project, company, levers, solve };
});
