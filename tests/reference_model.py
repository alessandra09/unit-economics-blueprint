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
    return out


def main():
    rng = random.Random(7)
    ranges = [(120, 200000, 0), (0, 80, 3), (1000, 900000, 0), (1, 300, 0), (1, 200, 3), (0, 900, 0),
              (0, 900, 0), (0, 900, 0), (0, 200, 3), (0, 5000, 0), (0, 900000, 0), (0, 9000000, 0)]
    cases = [{k: F(rng.randint(a, b), 10 ** d) for k, (a, b, d) in zip(KEYS, ranges)} for _ in range(300)]
    script = """
      const M = require('./model.js'), cases = JSON.parse(require('fs').readFileSync(0));
      console.log(JSON.stringify(cases.map(i => { const u = M.unit(i), c = M.company(i);
        return { cac: u.cac, gp: u.gp, margin: u.margin, ltv: u.ltv, ltvCac: u.ltvCac, ltvCapped: u.ltvCapped,
          grr: u.grr, nrr: u.nrr, curve36: M.customerCurve(i, 36)[36], endCash: c.endCash, lowCash: c.low.cash,
          endArr: c.endArr, magic: c.magic, cashOut: c.cashOut }; })));"""
    raw = subprocess.run(["node", "-e", script], input=json.dumps([{k: float(v) for k, v in c.items()} for c in cases]),
                         capture_output=True, text=True, check=True, cwd=ROOT).stdout
    checked = 0
    for case, got in zip(cases, json.loads(raw)):
        for name, want in reference(case).items():
            have = got[name]
            if name == "cashOut":
                assert have == want, (name, have, want, case)
            else:
                assert abs(have - float(want)) <= 1e-6 * max(1, abs(float(want))), (name, have, float(want), case)
            checked += 1
    print(f"{checked} values match across {len(cases)} random companies")


if __name__ == "__main__":
    main()
