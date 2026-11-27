"""Bronze layer: save the raw API responses as JSON files."""

import json
from datetime import datetime


def save_raw(folder, dataset, start, end, records, source="api.nbp.pl"):
    """Save one API response. The same date range always goes to the same file,
    so running the pipeline twice does not create duplicates."""
    dataset_folder = folder / dataset
    dataset_folder.mkdir(parents=True, exist_ok=True)

    data = {
        "source": source,
        "start": str(start),
        "end": str(end),
        "loaded_at": datetime.now().isoformat(timespec="seconds"),
        "records": records,
    }
    path = dataset_folder / f"{start}_{end}.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    return path


def load_raw(folder, dataset):
    """Read all saved files for one dataset."""
    dataset_folder = folder / dataset
    if not dataset_folder.exists():
        return []

    files = []
    for path in sorted(dataset_folder.glob("*.json")):
        with open(path, encoding="utf-8") as f:
            files.append(json.load(f))
    return files
