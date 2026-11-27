import os
from pathlib import Path

import duckdb
import plotly.express as px
import streamlit as st

DATA_DIR = Path(os.getenv("PLNFX_DATA_DIR", Path(__file__).parent.parent / "data"))
WAREHOUSE = DATA_DIR / "warehouse.duckdb"

COLORS = {
    "EUR": "#2563eb",
    "USD": "#16a34a",
    "GBP": "#9333ea",
    "CHF": "#dc2626",
    "TRY": "#ea580c",
}

st.set_page_config(page_title="PLN FX Lakehouse", layout="wide")


@st.cache_data(ttl=600)
def run_query(sql, params=None):
    con = duckdb.connect(str(WAREHOUSE), read_only=True)
    df = con.execute(sql, params or []).df()
    con.close()
    return df


if not WAREHOUSE.exists():
    st.error("No data yet. Run `plnfx run` first.")
    st.stop()

st.title("PLN FX Lakehouse")
st.caption("Exchange rates and gold prices from the National Bank of Poland")

# latest rates
snapshot = run_query("select * from marts.mart_fx_snapshot order by is_main_currency desc, currency_code")
main = snapshot[snapshot["is_main_currency"]]

st.subheader(f"Latest rates ({main['rate_date'].max():%d %b %Y})")
columns = st.columns(len(main))
for column, (_, row) in zip(columns, main.iterrows()):
    column.metric(
        label=f"{row['currency_code']}/PLN",
        value=f"{row['mid_rate_pln']:.4f}",
        delta=f"{row['change_1d'] * 100:+.2f}% today",
        delta_color="off",
    )
st.caption("A falling rate means the PLN got stronger.")

# rate history
st.subheader("History")
left, right = st.columns([3, 1])
with right:
    currencies = st.multiselect("Currencies", snapshot["currency_code"].tolist(), default=["EUR", "USD", "CHF"])
    days = st.selectbox("Period (days)", [30, 90, 180, 365, 730, 1095], index=3)
    show_index = st.checkbox("Start all lines at 100", value=True)

if currencies:
    history = run_query(
        """
        select rate_date, currency_code, mid_rate_pln, volatility_30d
        from marts.fct_fx_rates_daily
        where list_contains(?, currency_code)
          and rate_date >= current_date - to_days(?)
        order by rate_date
        """,
        [currencies, days],
    )

    y_column = "mid_rate_pln"
    if show_index:
        first_rate = history.groupby("currency_code")["mid_rate_pln"].transform("first")
        history["index"] = history["mid_rate_pln"] / first_rate * 100
        y_column = "index"

    with left:
        chart = px.line(history, x="rate_date", y=y_column, color="currency_code", color_discrete_map=COLORS,
                        labels={"rate_date": "", "currency_code": "Currency", y_column: ""})
        st.plotly_chart(chart, width="stretch")

    vol_chart = px.line(history, x="rate_date", y="volatility_30d", color="currency_code",
                        color_discrete_map=COLORS, title="30-day volatility (yearly)",
                        labels={"rate_date": "", "currency_code": "Currency", "volatility_30d": ""})
    vol_chart.update_yaxes(tickformat=".0%")
    st.plotly_chart(vol_chart, width="stretch")

# all currencies table
st.subheader("All currencies")
table = snapshot[["currency_code", "currency_name", "mid_rate_pln", "change_1d", "change_7d",
                  "change_30d", "change_1y", "ytd_change", "volatility_30d"]]
st.dataframe(table, hide_index=True, width="stretch")

# cross rates and gold
left, right = st.columns(2)
with left:
    pairs = run_query("select distinct pair from marts.mart_cross_rates order by pair")["pair"].tolist()
    pair = st.selectbox("Cross rate", pairs, index=pairs.index("EUR/TRY") if "EUR/TRY" in pairs else 0)
    cross = run_query("select rate_date, cross_rate from marts.mart_cross_rates where pair = ? order by rate_date",
                      [pair])
    st.plotly_chart(px.line(cross, x="rate_date", y="cross_rate", title=pair, labels={"rate_date": ""}),
                    width="stretch")
with right:
    gold = run_query("select price_date, gold_price_pln_per_g from marts.fct_gold_daily order by price_date")
    st.plotly_chart(px.line(gold, x="price_date", y="gold_price_pln_per_g", title="Gold (PLN per gram)",
                            labels={"price_date": "", "gold_price_pln_per_g": ""}), width="stretch")

st.caption("Source: NBP Web API")
