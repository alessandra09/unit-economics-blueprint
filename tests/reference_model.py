"""Independent reference for model.js, written from the definitions with exact fractions.

It shares no code with the JavaScript. It simulates customer cohorts one by one
instead of rolling a single balance forward, so a mistake in either approach shows.
Usage: python3 tests/reference_model.py  (needs node on the PATH)
"""
import json
import random
import subprocess
from fractions import Fraction as F
from pathlib import Path

KEYS = ["acv", "expansion", "spend", "newCustomers", "churn", "hosting", "support",
        "success", "fees", "customers", "fixed", "cash"]
ROOT = Path(__file__).resolve().parent.parent


def reference(i):
    price = i["acv"] / 12
    serve = i["hosting"] + i["support"] + i["success"]
    gross = price - serve - price * i["fees"]
    cac = i["spend"] / i["newCustomers"]
    keep, grow = 1 - i["churn"], 1 + i["expansion"]
    out = {
        "cac": cac, "gp": gross, "margin": gross / price,
        "ltv": gross / i["churn"], "ltvCac": gross / i["churn"] / cac,
        "ltvCapped": sum(gross * keep ** m for m in range(60)),
        "grr": keep ** 12, "nrr": (keep * grow) ** 12,
        "curve36": -cac + sum(keep ** m * (price * grow ** m * (1 - i["fees"]) - serve) for m in range(36)),
    }
    # Company: every monthly cohort is tracked separately from the month it signs.
    cohorts = [(0, i["customers"])] + [(m, i["newCustomers"]) for m in range(1, 37)]
    cash, balances, mrrs = i["cash"], [i["cash"]], [i["customers"] * price]
    for m in range(1, 37):
        heads = mrr = F(0)
        for start, size in cohorts:
            if start <= m:
                alive = size * keep ** (m - start)
                heads += alive
                mrr += alive * price * grow ** (m - start)
        cash += mrr - heads * serve - mrr * i["fees"] - i["spend"] - i["fixed"]
        balances.append(cash)
        mrrs.append(mrr)
    out["endCash"], out["lowCash"] = balances[-1], min(balances)
    out["endArr"] = mrrs[-1] * 12
    out["magic"] = (mrrs[3] - mrrs[0]) * 12 / (3 * i["spend"])
    out["cashOut"] = next((m for m, b in enumerate(balances) if b < 0), None)
    out.update(stressed(i, price, serve, cac))
    churn, expansion = i["churn"], i["expansion"]
    out["s_model"] = gross / churn / cac
    out["s_capped"] = out["ltvCapped"] / cac
    out["s_minusCac"] = (gross / churn - cac) / cac
    out["s_yearlyChurn"] = 12 * gross / (1 - keep ** 12) / cac
    out["s_hostingOnly"] = (price * (1 - i["fees"]) - i["hosting"]) / churn / cac
    out["s_revenue"] = price / churn / cac
    out["s_expansion"] = gross / (churn - expansion) / cac if churn > expansion else None
    out["s_mixedPeriods"] = 12 * gross / churn / cac
    return out


def stressed(i, price, serve, cac):
    """Receipts are dated invoice by invoice instead of blending monthly totals."""
    e = i["effects"]
    keep, grow = 1 - i["churn"], 1 + i["expansion"]
    first = 1 - min(F(95, 100), i["churn"] * e["earlyChurn"])

    def survive(age):
        return first ** min(age, 3) * keep ** max(age - 3, 0)

    invoices, spend = {}, {}
    for m in range(1, 37):
        gone = m >= 6 and e["bigExit"] > 0
        heads = i["customers"] * keep ** m - (min(F(1), i["customers"]) * keep ** m if gone else 0)
        mrr = i["customers"] * price * (keep * grow) ** m * (1 - (e["bigExit"] if gone else 0))
        for signed in range(1, m + 1):
            heads += i["newCustomers"] * survive(m - signed)
            mrr += i["newCustomers"] * survive(m - signed) * price * grow ** (m - signed)
        invoices[m] = mrr * (1 - e["leakage"])
        spend[m] = heads * serve + invoices[m] * i["fees"] + mrr * e["aiCost"] + i["spend"] + i["fixed"]
    received = {m: F(0) for m in range(0, 45)}
    for m, amount in invoices.items():
        whole, part = divmod(F(e["lateDays"], 30), 1)
        received[m + int(whole)] += amount * (1 - part)
        received[m + int(whole) + 1] += amount * part
    cash, balances = i["cash"], [i["cash"]]
    for m in range(1, 37):
        cash += received[m] - spend[m]
        balances.append(cash)
    gross = price * (1 - e["leakage"]) * (1 - i["fees"]) - serve - price * e["aiCost"]
    months = sum(survive(a) for a in range(3)) + survive(3) / i["churn"]
    return {"x_end": balances[-1], "x_low": min(balances), "x_ratio": gross * months / cac,
            "x_out": next((m for m, b in enumerate(balances) if b < 0), None)}


def main():
    rng = random.Random(7)
    ranges = [(120, 200000, 0), (0, 80, 3), (1000, 900000, 0), (1, 300, 0), (1, 200, 3), (0, 900, 0),
              (0, 900, 0), (0, 900, 0), (0, 200, 3), (0, 5000, 0), (0, 900000, 0), (0, 9000000, 0)]
    cases = [{k: F(rng.randint(a, b), 10 ** d) for k, (a, b, d) in zip(KEYS, ranges)} for _ in range(300)]
    for case in cases:
        case["effects"] = {"lateDays": F(rng.randint(0, 24) * 5), "leakage": F(rng.randint(0, 15), 100), "aiCost": F(rng.randint(0, 30), 100),
                           "earlyChurn": F(rng.randint(2, 12), 2), "bigExit": F(rng.randint(0, 50), 100)}
    script = """
      const M = require('./model.js'), cases = JSON.parse(require('fs').readFileSync(0));
      console.log(JSON.stringify(cases.map(i => { const u = M.unit(i), c = M.company(i), x = M.stress(i, i.effects), s = Object.fromEntries(M.shortcuts(i).map(q => ['s_' + q.key, q.value]));
        return { ...s, x_end: x.endCash, x_low: x.low.cash, x_ratio: x.ltvCac, x_out: x.cashOut, cac: u.cac, gp: u.gp, margin: u.margin, ltv: u.ltv, ltvCac: u.ltvCac, ltvCapped: u.ltvCapped,
          grr: u.grr, nrr: u.nrr, curve36: M.customerCurve(i, 36)[36], endCash: c.endCash, lowCash: c.low.cash,
          endArr: c.endArr, magic: c.magic, cashOut: c.cashOut }; })));"""
    raw = subprocess.run(["node", "-e", script], input=json.dumps(cases, default=float),
                         capture_output=True, text=True, check=True, cwd=ROOT).stdout
    checked = 0
    for case, got in zip(cases, json.loads(raw)):
        for name, want in reference(case).items():
            have = got[name]
            if want is None or name in ("cashOut", "x_out"):
                assert have == want, (name, have, want, case)
            else:
                assert abs(have - float(want)) <= 1e-6 * max(1, abs(float(want))), (name, have, float(want), case)
            checked += 1
    print(f"{checked} values match across {len(cases)} random companies")


if __name__ == "__main__":
    main()
