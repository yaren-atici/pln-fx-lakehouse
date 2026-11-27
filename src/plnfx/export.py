"""Export the gold tables for the website (JSON) and for Power BI (Parquet)."""

import json

import duckdb

from plnfx import config

WEB_DATA_DIR = config.PROJECT_ROOT / "web" / "data"


def query(con, sql):
    result = con.execute(sql)
    columns = [c[0] for c in result.description]
    rows = []
    for row in result.fetchall():
        item = {}
        for name, value in zip(columns, row):
            if hasattr(value, "isoformat"):
                value = value.isoformat()
            elif isinstance(value, float):
                value = round(value, 6)
            item[name] = value
        rows.append(item)
    return rows


def save(name, data):
    WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)
    with open(WEB_DATA_DIR / f"{name}.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)


def export_for_website():
    con = duckdb.connect(str(config.WAREHOUSE_PATH), read_only=True)

    latest = query(con, """
        select currency_code, currency_name, rate_date, mid_rate_pln,
               change_1d, change_7d, change_30d, change_1y, ytd_change, volatility_30d, is_main_currency
        from marts.mart_fx_snapshot
        order by is_main_currency desc, currency_code
    """)

    history = query(con, """
        select rate_date, currency_code, mid_rate_pln
        from marts.fct_fx_rates_daily
        where currency_code in ('EUR', 'USD', 'GBP', 'CHF', 'TRY')
        order by rate_date
    """)

    monthly = query(con, """
        select m.currency_code, m.month, m.open_rate, m.high_rate, m.low_rate, m.close_rate,
               m.close_rate / m.open_rate - 1 as month_change,
               avg(f.volatility_30d) as avg_volatility
        from marts.mart_fx_monthly as m
        inner join marts.fct_fx_rates_daily as f
            on f.currency_code = m.currency_code
            and date_trunc('month', f.rate_date) = m.month
        where m.currency_code in ('EUR', 'USD', 'GBP', 'CHF', 'TRY')
        group by all
        order by m.month, m.currency_code
    """)

    gold = query(con, """
        select price_date, gold_price_pln_per_g, gold_price_usd_per_oz
        from marts.fct_gold_daily
        order by price_date
    """)

    con.close()

    save("latest", latest)
    save("history", history)
    save("monthly", monthly)
    save("gold", gold)
    return WEB_DATA_DIR


POWERBI_DATA_DIR = config.PROJECT_ROOT / "powerbi" / "data"

# Parquet keeps the column types, so Power BI reads decimals and dates correctly
# no matter which language Windows is set to
POWERBI_TABLES = ["dim_currency", "dim_date", "fct_fx_rates_daily", "fct_gold_daily", "mart_fx_monthly"]


def export_for_powerbi():
    POWERBI_DATA_DIR.mkdir(parents=True, exist_ok=True)
    con = duckdb.connect(str(config.WAREHOUSE_PATH), read_only=True)
    for table in POWERBI_TABLES:
        path = (POWERBI_DATA_DIR / f"{table}.parquet").as_posix()
        con.execute(f"copy (select * from marts.{table}) to '{path}' (format parquet)")
    con.close()
    return POWERBI_DATA_DIR
