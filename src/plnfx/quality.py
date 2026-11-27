"""Data quality checks that run before dbt.

Each check returns (name, passed, level, message).
level "error" stops the pipeline, level "warning" only gets logged.
"""

from datetime import date


def check_fx_rates(df, today=None):
    if today is None:
        today = date.today()

    if df.empty:
        return [("fx_not_empty", False, "error", "fx_rates table is empty")]

    duplicates = df.duplicated(subset=["rate_date", "currency_code"]).sum()
    nulls = df[["rate_date", "currency_code", "mid_rate_pln"]].isna().sum().sum()
    negative = (df["mid_rate_pln"] <= 0).sum()
    bad_codes = df[~df["currency_code"].str.fullmatch("[A-Z]{3}")]["currency_code"].unique().tolist()
    weekend_rows = sum(1 for d in df["rate_date"] if d.weekday() >= 5)

    # a currency moving more than 15% in one day is almost always a data problem
    df = df.sort_values("rate_date")
    daily_change = df.groupby("currency_code")["mid_rate_pln"].pct_change().abs()
    big_jumps = (daily_change > 0.15).sum()

    latest = df["rate_date"].max()
    days_old = (today - latest).days

    return [
        ("fx_no_duplicates", duplicates == 0, "error", f"{duplicates} duplicate rows"),
        ("fx_no_nulls", nulls == 0, "error", f"{nulls} null values"),
        ("fx_positive_rates", negative == 0, "error", f"{negative} rates <= 0"),
        ("fx_valid_codes", len(bad_codes) == 0, "error", f"invalid codes: {bad_codes}"),
        ("fx_no_weekends", weekend_rows == 0, "warning", f"{weekend_rows} weekend rows"),
        ("fx_no_big_jumps", big_jumps == 0, "warning", f"{big_jumps} daily moves above 15%"),
        ("fx_fresh", days_old <= 5, "warning", f"latest date {latest}"),
    ]


def check_gold_prices(df):
    if df.empty:
        return [("gold_not_empty", False, "warning", "gold_prices table is empty")]

    duplicates = df.duplicated(subset=["price_date"]).sum()
    negative = (df["gold_price_pln_per_g"] <= 0).sum()
    return [
        ("gold_no_duplicates", duplicates == 0, "error", f"{duplicates} duplicate rows"),
        ("gold_positive_prices", negative == 0, "error", f"{negative} prices <= 0"),
    ]


def failed_errors(results):
    return [r for r in results if not r[1] and r[2] == "error"]
