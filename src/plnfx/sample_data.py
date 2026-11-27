"""Fake data in the same format as the NBP API.

Used for tests and for running the pipeline without internet (for example in CI).
Rows are marked with source="sample" so they are easy to spot.
"""

import random
from datetime import timedelta

from plnfx.bronze import save_raw
from plnfx.nbp_client import split_dates

# code, Polish name, starting rate in PLN
CURRENCIES = [
    ("EUR", "euro", 4.30),
    ("USD", "dolar amerykański", 4.00),
    ("GBP", "funt szterling", 5.05),
    ("CHF", "frank szwajcarski", 4.55),
    ("TRY", "lira turecka (Turcja)", 0.125),
    ("JPY", "jen (Japonia)", 0.0265),
]


def create_sample_data(bronze_dir, start, end, seed=42):
    random.seed(seed)
    rates = {code: rate for code, _, rate in CURRENCIES}
    gold = 300.0
    days = 0

    for range_start, range_end in split_dates(start, end, 93):
        tables = []
        gold_prices = []
        day = range_start
        while day <= range_end:
            if day.weekday() < 5:  # NBP only publishes on weekdays
                days += 1
                for code in rates:
                    rates[code] = rates[code] * (1 + random.gauss(0, 0.004))
                gold = gold * (1 + random.gauss(0.0005, 0.008))

                tables.append({
                    "table": "A",
                    "no": f"{days:03d}/A/NBP/{day.year}",
                    "effectiveDate": str(day),
                    "rates": [
                        {"currency": name, "code": code, "mid": round(rates[code], 4)}
                        for code, name, _ in CURRENCIES
                    ],
                })
                gold_prices.append({"data": str(day), "cena": round(gold, 2)})
            day += timedelta(days=1)

        save_raw(bronze_dir, "fx_rates", range_start, range_end, tables, source="sample")
        save_raw(bronze_dir, "gold_prices", range_start, range_end, gold_prices, source="sample")

    return days
