from datetime import date, timedelta

import pandas as pd

from plnfx import quality, sample_data, silver
from plnfx.bronze import load_raw, save_raw

START = date(2026, 11, 2)
END = date(2026, 11, 6)


def test_saving_same_range_twice_gives_one_file(tmp_path, gold_payload):
    save_raw(tmp_path, "gold_prices", START, END, gold_payload)
    save_raw(tmp_path, "gold_prices", START, END, gold_payload)

    assert len(load_raw(tmp_path, "gold_prices")) == 1


def test_clean_fx_rates_removes_duplicates(tmp_path, fx_payload):
    save_raw(tmp_path, "fx_rates", START, END, fx_payload)
    save_raw(tmp_path, "fx_rates", START, START, fx_payload)  # overlapping file

    df = silver.clean_fx_rates(load_raw(tmp_path, "fx_rates"))

    assert len(df) == 6
    assert df.loc[df["currency_code"] == "USD", "mid_rate_pln"].iloc[0] == 3.9389


def test_build_silver_writes_parquet(tmp_path, fx_payload, gold_payload):
    save_raw(tmp_path / "bronze", "fx_rates", START, END, fx_payload)
    save_raw(tmp_path / "bronze", "gold_prices", START, END, gold_payload)

    silver.build_silver(tmp_path / "bronze", tmp_path / "silver")

    assert len(pd.read_parquet(tmp_path / "silver" / "fx_rates.parquet")) == 6
    assert len(pd.read_parquet(tmp_path / "silver" / "gold_prices.parquet")) == 5


def test_checks_pass_on_sample_data(tmp_path):
    today = date.today()
    sample_data.create_sample_data(tmp_path, today - timedelta(days=60), today)
    df = silver.clean_fx_rates(load_raw(tmp_path, "fx_rates"))

    assert quality.failed_errors(quality.check_fx_rates(df, today)) == []


def test_checks_find_bad_rows(tmp_path, fx_payload):
    save_raw(tmp_path, "fx_rates", START, END, fx_payload)
    df = silver.clean_fx_rates(load_raw(tmp_path, "fx_rates"))

    bad = pd.concat([df, df.head(1)])  # add a duplicate
    bad.iloc[1, bad.columns.get_loc("mid_rate_pln")] = -1.0  # add a negative rate
    failed = [r[0] for r in quality.failed_errors(quality.check_fx_rates(bad, date(2026, 11, 3)))]

    assert "fx_no_duplicates" in failed
    assert "fx_positive_rates" in failed


def test_empty_table_fails():
    assert quality.failed_errors(quality.check_fx_rates(pd.DataFrame()))
