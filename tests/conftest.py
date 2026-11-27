import json
from pathlib import Path

import pytest

FIXTURES = Path(__file__).parent / "fixtures"


@pytest.fixture
def fx_payload() -> list[dict]:
    return json.loads((FIXTURES / "fx_tables_sample.json").read_text(encoding="utf-8"))


@pytest.fixture
def gold_payload() -> list[dict]:
    return json.loads((FIXTURES / "gold_sample.json").read_text(encoding="utf-8"))
