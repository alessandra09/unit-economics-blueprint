# The Unit Economics Blueprint

A B2B SaaS unit economics model you can drag. It answers four questions a founder or finance lead actually has:

1. What does a customer cost, and when do they pay it back?
2. When does the company run out of cash, and how much is missing?
3. Which lever is worth the most in cash or ARR by month 36?
4. What would have to change to hit a 12, 18 or 24 month payback?

It also checks a real invoice file for money that was missed.

The start page holds only the calculator. Invoices, Stress test, Ratios, Levers and Method open as separate views from the menu, and each has its own address, such as `#stress`.

Three parts go beyond the usual calculator:

- **Invoices.** Load a CSV export or paste rows. The page lists bills that may never have been sent, bills sent twice and overdue bills, each with its amount. It also measures customer concentration, days late and real churn, and can pass the averages to the calculator. The file is read in the browser: a Content Security Policy in `index.html` blocks every outgoing request, and nothing from the file is stored except the averages you choose to pass on.
- **Stress test.** Five effects that averages hide: AI usage cost, unbilled revenue, late payment, early churn and losing the biggest customer. Each has a switch, a size and its own cost in cash.
- **Ratios.** One company gives eight LTV / CAC ratios depending on the method. Enter the ratio you were given to see which method could explain it.

**Live:** https://alessandra09.github.io/unit-economics-blueprint/

![Will your cash last? A cash balance that falls below zero in month 11, with a portrait of Oleksandra Hordieieva](og.png)

The example companies are illustrative, not real.

## How the numbers are checked

- `model.js` holds every calculation as a pure function, separate from the page.
- `tests/reference_model.py` is a second model that shares no code with the first. It tracks each monthly cohort separately with exact fractions and compares 26 outputs, including every stress test and ratio method, across 300 random companies.
- `tests/model.test.js` covers hand-checked values and accounting identities.
- `tests/invoices.test.js` plants known faults in 200 random companies and checks that `invoices.js` finds exactly those amounts. It also covers date, number and currency formats, line-item exports, balance columns and 3,000 deliberately broken files.

```
node --test tests/model.test.js tests/invoices.test.js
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
