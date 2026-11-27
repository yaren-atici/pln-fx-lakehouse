"""Silver layer: turn the raw JSON files into clean tables (Parquet)."""

import pandas as pd

from plnfx.bronze import load_raw


def clean_fx_rates(raw_files):
    rows = []
    for file in raw_files:
        for table in file["records"]:
            for rate in table["rates"]:
                rows.append({
                    "rate_date": table["effectiveDate"],
                    "currency_code": rate["code"],
                    "currency_name": rate["currency"],
                    "mid_rate_pln": rate["mid"],
                    "nbp_table_no": table["no"],
                    "source": file["source"],
                    "loaded_at": file["loaded_at"],
                })

    df = pd.DataFrame(rows, columns=[
        "rate_date", "currency_code", "currency_name", "mid_rate_pln", "nbp_table_no", "source", "loaded_at",
    ])
    if df.empty:
        return df

    df["rate_date"] = pd.to_datetime(df["rate_date"]).dt.date
    df["currency_code"] = df["currency_code"].str.strip().str.upper()
    df["mid_rate_pln"] = df["mid_rate_pln"].astype(float)

    # if the same day was loaded twice, keep the newest version
    df = df.sort_values("loaded_at")
    df = df.drop_duplicates(subset=["rate_date", "currency_code"], keep="last")
    return df.sort_values(["rate_date", "currency_code"]).reset_index(drop=True)


def clean_gold_prices(raw_files):
    rows = []
    for file in raw_files:
        for record in file["records"]:
            rows.append({
                "price_date": record["data"],
                "gold_price_pln_per_g": record["cena"],
                "source": file["source"],
                "loaded_at": file["loaded_at"],
            })

    df = pd.DataFrame(rows, columns=["price_date", "gold_price_pln_per_g", "source", "loaded_at"])
    if df.empty:
        return df

    df["price_date"] = pd.to_datetime(df["price_date"]).dt.date
    df["gold_price_pln_per_g"] = df["gold_price_pln_per_g"].astype(float)

    df = df.sort_values("loaded_at")
    df = df.drop_duplicates(subset=["price_date"], keep="last")
    return df.sort_values("price_date").reset_index(drop=True)


def build_silver(bronze_dir, silver_dir):
    silver_dir.mkdir(parents=True, exist_ok=True)

    fx = clean_fx_rates(load_raw(bronze_dir, "fx_rates"))
    gold = clean_gold_prices(load_raw(bronze_dir, "gold_prices"))

    fx.to_parquet(silver_dir / "fx_rates.parquet", index=False)
    gold.to_parquet(silver_dir / "gold_prices.parquet", index=False)
    return fx, gold
