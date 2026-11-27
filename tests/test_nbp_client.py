from datetime import date

import pytest
import responses

from plnfx import config, nbp_client


def test_split_dates_respects_93_day_limit():
    ranges = nbp_client.split_dates(date(2024, 1, 1), date(2024, 12, 31), 93)

    assert ranges[0][0] == date(2024, 1, 1)
    assert ranges[-1][1] == date(2024, 12, 31)
    for start, end in ranges:
        assert (end - start).days + 1 <= 93


def test_split_dates_single_day():
    assert nbp_client.split_dates(date(2024, 5, 1), date(2024, 5, 1), 93) == [(date(2024, 5, 1), date(2024, 5, 1))]


@responses.activate
def test_fetch_fx_rates(fx_payload):
    responses.get(f"{config.NBP_URL}/exchangerates/tables/A/2026-11-02/2026-11-02/", json=fx_payload)

    results = nbp_client.fetch_fx_rates(date(2026, 11, 2), date(2026, 11, 2))
    start, end, tables = results[0]

    assert tables[0]["effectiveDate"] == "2026-11-02"
    assert tables[0]["rates"][1]["code"] == "USD"


@responses.activate
def test_404_returns_empty_list():
    responses.get(f"{config.NBP_URL}/cenyzlota/2026-11-07/2026-11-08/", status=404)

    results = nbp_client.fetch_gold_prices(date(2026, 11, 7), date(2026, 11, 8))

    assert results[0][2] == []


@responses.activate
def test_retry_after_server_error(monkeypatch, gold_payload):
    monkeypatch.setattr(nbp_client.time, "sleep", lambda seconds: None)
    url = f"{config.NBP_URL}/cenyzlota/2026-11-02/2026-11-06/"
    responses.get(url, status=503)
    responses.get(url, json=gold_payload)

    results = nbp_client.fetch_gold_prices(date(2026, 11, 2), date(2026, 11, 6))

    assert len(results[0][2]) == 5
    assert len(responses.calls) == 2


@responses.activate
def test_bad_request_raises_error():
    responses.get(f"{config.NBP_URL}/cenyzlota/2026-11-02/2026-11-06/", status=400)

    with pytest.raises(RuntimeError):
        nbp_client.fetch_gold_prices(date(2026, 11, 2), date(2026, 11, 6))
