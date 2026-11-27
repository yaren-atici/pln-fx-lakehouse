"""Command line tool.

    plnfx run       download new data, build silver, run checks, run dbt
    plnfx ingest    only download data (use --start and --end for a backfill)
    plnfx silver    rebuild silver tables and run checks
    plnfx transform run dbt
    plnfx report    write the weekly summary
    plnfx export    write data files for the website and Power BI
    plnfx demo      run everything on sample data (no internet needed)
"""

import argparse
import logging
import os
import subprocess
from datetime import date, timedelta

import pandas as pd

from plnfx import config, nbp_client, quality, sample_data, silver
from plnfx.bronze import save_raw

log = logging.getLogger("plnfx")

FIRST_RUN_DAYS = 3 * 365
# NBP sometimes corrects old tables, so every run downloads the last 7 days again
OVERLAP_DAYS = 7


def last_loaded_date():
    path = config.SILVER_DIR / "fx_rates.parquet"
    if not path.exists():
        return None
    df = pd.read_parquet(path, columns=["rate_date"])
    if df.empty:
        return None
    return df["rate_date"].max()


def get_date_range(start=None, end=None):
    if end is None:
        end = date.today()
    if start is None:
        last_date = last_loaded_date()
        if last_date is None:
            start = end - timedelta(days=FIRST_RUN_DAYS)
        else:
            start = last_date - timedelta(days=OVERLAP_DAYS)
    return start, end


def ingest(start, end):
    log.info("downloading %s to %s", start, end)

    for range_start, range_end, tables in nbp_client.fetch_fx_rates(start, end):
        save_raw(config.BRONZE_DIR, "fx_rates", range_start, range_end, tables)
        log.info("fx %s to %s: %s days", range_start, range_end, len(tables))

    for range_start, range_end, prices in nbp_client.fetch_gold_prices(start, end):
        save_raw(config.BRONZE_DIR, "gold_prices", range_start, range_end, prices)
        log.info("gold %s to %s: %s days", range_start, range_end, len(prices))


def build_silver_and_check():
    fx, gold = silver.build_silver(config.BRONZE_DIR, config.SILVER_DIR)
    log.info("silver: %s fx rows, %s gold rows", len(fx), len(gold))

    results = quality.check_fx_rates(fx) + quality.check_gold_prices(gold)
    for name, passed, level, message in results:
        status = "PASS" if passed else level.upper()
        log.info("[%s] %s - %s", status, name, message)

    errors = quality.failed_errors(results)
    if errors:
        raise SystemExit(f"quality checks failed: {[e[0] for e in errors]}")


def run_dbt():
    dbt_dir = str(config.PROJECT_ROOT / "dbt")
    env = os.environ.copy()
    env["PLNFX_DATA_DIR"] = str(config.DATA_DIR)
    subprocess.run(["dbt", "build", "--project-dir", dbt_dir, "--profiles-dir", dbt_dir], check=True, env=env)


def main():
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

    parser = argparse.ArgumentParser(prog="plnfx")
    parser.add_argument("command", choices=["run", "ingest", "silver", "transform", "report", "export", "demo"])
    parser.add_argument("--start", type=date.fromisoformat)
    parser.add_argument("--end", type=date.fromisoformat)
    parser.add_argument("--days", type=int, default=730, help="days of sample data for demo")
    args = parser.parse_args()

    config.DATA_DIR.mkdir(parents=True, exist_ok=True)

    if args.command == "run":
        ingest(*get_date_range(args.start, args.end))
        build_silver_and_check()
        run_dbt()
        from plnfx.export import export_for_powerbi, export_for_website
        export_for_website()
        export_for_powerbi()
    elif args.command == "ingest":
        ingest(*get_date_range(args.start, args.end))
    elif args.command == "silver":
        build_silver_and_check()
    elif args.command == "transform":
        run_dbt()
    elif args.command == "report":
        from plnfx.report import write_report
        log.info("report saved to %s", write_report())
    elif args.command == "export":
        from plnfx.export import export_for_powerbi, export_for_website
        log.info("website data saved to %s", export_for_website())
        log.info("power bi data saved to %s", export_for_powerbi())
    elif args.command == "demo":
        end = date.today()
        days = sample_data.create_sample_data(config.BRONZE_DIR, end - timedelta(days=args.days), end)
        log.info("created %s days of sample data", days)
        build_silver_and_check()
        run_dbt()


if __name__ == "__main__":
    main()
