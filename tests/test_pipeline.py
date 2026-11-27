import re
from datetime import date, timedelta

import pandas as pd
import responses

from plnfx import config, pipeline


def use_temp_folder(monkeypatch, tmp_path):
    monkeypatch.setattr(config, "DATA_DIR", tmp_path)
    monkeypatch.setattr(config, "BRONZE_DIR", tmp_path / "bronze")
    monkeypatch.setattr(config, "SILVER_DIR", tmp_path / "silver")


def test_first_run_loads_three_years(monkeypatch, tmp_path):
    use_temp_folder(monkeypatch, tmp_path)

    start, end = pipeline.get_date_range(end=date(2026, 11, 27))

    assert (end - start).days == pipeline.FIRST_RUN_DAYS


def test_next_run_starts_one_week_before_last_date(monkeypatch, tmp_path):
    use_temp_folder(monkeypatch, tmp_path)
    (tmp_path / "silver").mkdir()
    pd.DataFrame({"rate_date": [date(2026, 11, 20)]}).to_parquet(tmp_path / "silver" / "fx_rates.parquet")

    start, end = pipeline.get_date_range(end=date(2026, 11, 27))

    assert start == date(2026, 11, 20) - timedelta(days=pipeline.OVERLAP_DAYS)


@responses.activate
def test_ingest_saves_one_file_per_range(monkeypatch, tmp_path, fx_payload, gold_payload):
    use_temp_folder(monkeypatch, tmp_path)
    responses.get(re.compile(".*/exchangerates/.*"), json=fx_payload)
    responses.get(re.compile(".*/cenyzlota/.*"), json=gold_payload)

    pipeline.ingest(date(2026, 1, 1), date(2026, 6, 30))  # 181 days = 2 requests per dataset

    assert len(list((tmp_path / "bronze" / "fx_rates").glob("*.json"))) == 2
    assert len(list((tmp_path / "bronze" / "gold_prices").glob("*.json"))) == 2
