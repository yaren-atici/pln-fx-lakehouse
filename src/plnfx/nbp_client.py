"""Functions for downloading data from the NBP API."""

import time
from datetime import timedelta

import requests

from plnfx import config


def split_dates(start, end, max_days):
    """Split a date range into smaller ranges of at most max_days days."""
    ranges = []
    current = start
    while current <= end:
        range_end = min(current + timedelta(days=max_days - 1), end)
        ranges.append((current, range_end))
        current = range_end + timedelta(days=1)
    return ranges


def get_json(url):
    """GET a URL and return the JSON. Returns [] when NBP has no data (404)."""
    for attempt in range(1, config.MAX_RETRIES + 1):
        try:
            response = requests.get(url, params={"format": "json"}, timeout=config.TIMEOUT_SECONDS)
        except requests.RequestException:
            if attempt == config.MAX_RETRIES:
                raise
            time.sleep(2 ** attempt)
            continue

        if response.status_code == 200:
            return response.json()
        if response.status_code == 404:
            # weekends, holidays or today's table not published yet
            return []
        if response.status_code in (429, 500, 502, 503, 504) and attempt < config.MAX_RETRIES:
            time.sleep(2 ** attempt)
            continue
        raise RuntimeError(f"NBP API error {response.status_code} for {url}")
    return []


def fetch_fx_rates(start, end):
    """Return a list of (start, end, tables) for exchange rate table A."""
    start = max(start, config.FX_START_DATE)
    results = []
    for range_start, range_end in split_dates(start, end, config.MAX_DAYS_PER_REQUEST):
        url = f"{config.NBP_URL}/exchangerates/tables/A/{range_start}/{range_end}/"
        results.append((range_start, range_end, get_json(url)))
    return results


def fetch_gold_prices(start, end):
    """Return a list of (start, end, prices) for gold prices."""
    start = max(start, config.GOLD_START_DATE)
    results = []
    for range_start, range_end in split_dates(start, end, config.MAX_DAYS_PER_REQUEST):
        url = f"{config.NBP_URL}/cenyzlota/{range_start}/{range_end}/"
        results.append((range_start, range_end, get_json(url)))
    return results
