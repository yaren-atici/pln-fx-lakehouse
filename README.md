# PLN FX Lakehouse

[![CI](https://github.com/yaren-atici/pln-fx-lakehouse/actions/workflows/ci.yml/badge.svg)](https://github.com/yaren-atici/pln-fx-lakehouse/actions/workflows/ci.yml)

**Live site:** https://yaren-atici.github.io/pln-fx-lakehouse/

A data pipeline that tracks the Polish zloty using official exchange rates and gold prices from the National Bank
of Poland (NBP). I built it to practise data engineering end to end: ingestion, layered storage, data quality,
dbt modelling, testing and a website on top.

![Website demo](docs/website.gif)

Full page screenshot: [docs/website.png](docs/website.png)

## What it does

- Pulls daily mid rates for around 30 currencies (NBP table A) and gold prices from the NBP Web API
- Backfills 3 years on the first run, then loads incrementally (re-reads the last 7 days in case NBP corrects a table)
- Splits requests into 93-day chunks (API limit), treats 404 as "no data", retries on 429/5xx
- Stores data in three layers:
  - **bronze**: raw JSON per date range, idempotent re-runs
  - **silver**: cleaned, typed and deduplicated Parquet
  - **gold**: dbt models in DuckDB (star schema + reporting marts)
- Runs a quality gate between silver and gold (duplicates, nulls, invalid codes, weekend rows, >15% daily jumps,
  freshness). The pipeline stops if a critical check fails
- Exports the gold tables as JSON and shows them on a static website (Next.js)
- Website: currency converter, rate cards with 60-day sparklines, interactive history chart, monthly volatility
  heatmap, month-by-month table, sortable list of all NBP currencies and a gold chart, with light and dark mode
- Also has a small Streamlit dashboard for quick checks and a weekly markdown summary

## Power BI report

The gold tables are also exported as Parquet (`plnfx export`) and loaded into a Power BI report
(`powerbi/pln_fx_report.pbix`) with a star schema, a marked date table and DAX measures
(latest rate, change in selected period, year-over-year change, average volatility).

| Overview | Volatility and gold |
|---|---|
| ![Power BI overview](docs/powerbi_overview.png) | ![Power BI volatility](docs/powerbi_volatility.png) |

## Data model

| Model | Grain | Contents |
|---|---|---|
| `fct_fx_rates_daily` | day x currency | mid rate, 1d / 7d / 30d / 90d / 1y / YTD change, 7 and 30-day averages, 30-day volatility |
| `fct_gold_daily` | day | gold price per gram and per troy ounce in PLN, USD and EUR |
| `mart_fx_snapshot` | currency | latest row for each currency |
| `mart_fx_monthly` | currency x month | open, high, low, close, average |
| `mart_cross_rates` | day x pair | cross rates between EUR, USD, GBP, CHF and TRY |
| `dim_currency`, `dim_date` | | dimensions |

## Tech stack

Python (requests, pandas), DuckDB, Parquet, dbt, Power BI (DAX), pytest, ruff, Next.js, TypeScript, Tailwind CSS, Recharts, Streamlit, GitHub Actions, Airflow, Docker

## Testing

- 15 pytest tests: API client (date splitting, retries, 404), bronze/silver logic, quality checks, incremental loading
- 25 dbt tests: unique, not null, relationships, plus SQL tests for duplicates, weekend rows, unrealistic jumps and cross rates
- CI runs lint, unit tests and the full pipeline on every push

## Project structure

```
src/plnfx/        ingestion, bronze, silver, quality checks, exports, CLI
web/              Next.js website (reads web/data/*.json)
powerbi/          Power BI report and theme
dbt/              staging and mart models, SQL tests
dashboard/        Streamlit dashboard
orchestration/    Airflow DAG (weekdays after NBP publishes)
tests/            pytest suite
```

## Next steps

- Add GUS data (inflation, wages) to compare FX moves with real purchasing power
- Move the silver and gold layers to Databricks (PySpark, Delta)

Data source: [NBP Web API](https://api.nbp.pl)
