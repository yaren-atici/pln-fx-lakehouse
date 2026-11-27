import os
from datetime import date
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_DIR = Path(os.getenv("PLNFX_DATA_DIR", PROJECT_ROOT / "data"))
BRONZE_DIR = DATA_DIR / "bronze"
SILVER_DIR = DATA_DIR / "silver"
WAREHOUSE_PATH = DATA_DIR / "warehouse.duckdb"

NBP_URL = "https://api.nbp.pl/api"

# NBP returns an error if one request covers more than 93 days
MAX_DAYS_PER_REQUEST = 93
MAX_RETRIES = 4
TIMEOUT_SECONDS = 20

# first dates NBP has data for
FX_START_DATE = date(2002, 1, 2)
GOLD_START_DATE = date(2013, 1, 2)

# currencies shown first in the dashboard
MAIN_CURRENCIES = ["EUR", "USD", "GBP", "CHF", "TRY"]
