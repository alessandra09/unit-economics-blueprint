const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../model.js');

const base = { acv: 12000, expansion: 0.01, spend: 150000, newCustomers: 10, churn: 0.015, hosting: 60, support: 70, success: 60, fees: 0.03, customers: 180, fixed: 110000, cash: 800000 };
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} is not ${b}`);

test('hand-checked unit economics', () => {
  const u = M.unit(base);
  near(u.cac, 15000); near(u.gp, 780); near(u.margin, 0.78);
  near(u.ltv, 52000); near(u.payback, 15000 / 780);
});

test('cost to serve reaches payback and the customer curve alike', () => {
  const flat = { ...base, churn: 1e-12, expansion: 0 };
  near(M.crossing(M.customerCurve(flat, 60)), M.unit(flat).payback);
});

test('solved targets hit the payback they were solved for', () => {
  const n = M.solve(base, 18);
  near(M.unit({ ...base, acv: n.acv }).payback, 18);
  near(M.unit({ ...base, spend: n.cac * base.newCustomers }).payback, 18);
  near(M.unit({ ...base, hosting: n.serve, support: 0, success: 0 }).payback, 18);
  near(M.unit({ ...base, churn: n.churn3x }).ltvCac, 3);
});

test('customer count settles at the ceiling', () => {
  const rows = M.project(base, { months: 1200 });
  near(rows[1200].customers, M.unit(base).ceiling, 1e-4);
});

test('losing exactly the break-even share of deals cancels a price rise', () => {
  const share = M.levers(base, 0.1).find(l => l.key === 'price').dealsAtRisk;
  const raised = M.unit({ ...base, acv: base.acv * 1.1 });
  near(raised.gp * (1 - share), M.unit(base).gp);
});

test('a customer who costs more than they pay is never repaid', () => {
  const bad = { ...base, support: 2000 };
  assert.equal(M.unit(bad).payback, Infinity);
  assert.equal(M.crossing(M.customerCurve(bad, 60)), null);
});

test('a stress test with nothing switched on equals the plan', () => {
  const plan = M.company(base), calm = M.stress(base, {});
  calm.rows.forEach((r, m) => near(r.cash, plan.rows[m].cash));
  near(calm.ltvCac, M.unit(base).ltvCac);
});

test('late payment delays cash without changing what is billed', () => {
  const calm = M.stress(base, {}), late = M.stress(base, { lateDays: 30 });
  near(calm.endCash - late.endCash, calm.rows[36].mrr);
});

test('every stress effect lowers cash', () => {
  const calm = M.stress(base, {});
  for (const e of [{ aiCost: 0.06 }, { leakage: 0.03 }, { lateDays: 45 }, { earlyChurn: 3 }, { bigExit: 0.1 }])
    M.stress(base, e).rows.slice(6).forEach((r, n) => assert.ok(r.cash < calm.rows[n + 6].cash));
});
