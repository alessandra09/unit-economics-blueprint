# The Unit Economics Blueprint

A B2B SaaS unit economics model you can drag. It answers four questions a founder or finance lead actually has:

1. What does a customer cost, and when do they pay it back?
2. When does the company run out of cash, and how much is missing?
3. Which lever is worth the most in cash or ARR by month 36?
4. What would have to change to hit a 12, 18 or 24 month payback?

The start page holds only the calculator. Stress test, Reconcile, Levers and Method open as separate views from the menu, and each has its own address, such as `#stress`.

Two parts go beyond the usual calculator:

- **Stress test.** Five effects that averages hide: AI usage cost, unbilled revenue, late payment, early churn and losing the biggest customer. Each has a switch, a size and its own cost in cash.
- **Reconcile.** One company gives eight LTV / CAC ratios depending on the method. Enter the ratio you were given to see which method could explain it.

**Live:** https://alessandra09.github.io/unit-economics-blueprint/

![The calculator showing a company that passes the 3x LTV / CAC test but runs out of cash in month 11](og.png)

The example companies are illustrative, not real.

## How the numbers are checked

- `model.js` holds every calculation as a pure function, separate from the page.
- `tests/reference_model.py` is a second model that shares no code with the first. It tracks each monthly cohort separately with exact fractions and compares 26 outputs, including every stress test and ratio method, across 300 random companies.
- `tests/model.test.js` covers hand-checked values and accounting identities.

```
node --test tests/model.test.js
python3 tests/reference_model.py
```

## Definitions

| Metric | Formula |
|---|---|
| Gross margin | (revenue - hosting - support - customer success - fees) / revenue |
| CAC | sales and marketing spend / new customers |
| LTV | monthly gross profit / monthly churn, also shown with a 5 year cap |
| Simple payback | CAC / monthly gross profit |
| Payback after churn | first month the average customer's cumulative gross profit covers CAC, with churn and expansion |
| GRR, NRR | (1 - churn)^12 and ((1 - churn) x (1 + expansion))^12 |
| Magic number | net new ARR in a quarter / sales and marketing spend in a quarter |
| Burn multiple | year one net burn / year one net new ARR |

Benchmark medians come from the [2025 SaaS Performance Metrics Benchmarks](https://www.hibob.com/wp-content/uploads/2025-SaaS-Performance-Metrics-Benchmarks.pdf). The magic number threshold comes from [Scale Venture Partners](https://www.scalevp.com/blog/magic-number-math).

## What changed from version 1

- Payback and LTV now include support, hosting and success costs. Version 1 left them out there but counted them in the cohort chart.
- The magic number compares equal periods. Version 1 divided one month of new ARR by four months of spend.
- NRR is annual. Version 1 showed a monthly rate against an annual benchmark.
- "Fully-loaded CAC" is gone. It scaled CAC by sales cycle length, which has no accounting basis.
- New: stress test, ratio reconciliation, cash runway, lever ranking, payback targets, sensitivity table, comparison with a starting point, shareable links and CSV export.

## Run it

Open `index.html` in a browser. No build step and no dependencies. Fonts (IBM Plex, [SIL Open Font License](fonts/LICENSE.txt)) are served from this repository, so the page makes no requests to other sites.

The portrait on the start page is drawn by `portrait.js` from a grid of dot sizes. No photograph is stored here.

Built by Oleksandra Hordieieva, Financial and Revenue Operations Analyst. [LinkedIn](https://www.linkedin.com/in/oleksandra-hordieieva-41b143210/)
