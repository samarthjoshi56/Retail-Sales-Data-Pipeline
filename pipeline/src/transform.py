"""Clean and validate retail sales records before loading them."""
from __future__ import annotations

import pandas as pd

REQUIRED_COLUMNS = {
    "order_id", "order_date", "store_id", "product_id", "quantity", "unit_price"
}


def transform_sales(frame: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    missing = REQUIRED_COLUMNS - set(frame.columns)
    if missing:
        raise ValueError(f"Missing required columns: {', '.join(sorted(missing))}")

    data = frame.copy()
    data["order_id"] = data["order_id"].astype("string").str.strip()
    data["store_id"] = data["store_id"].astype("string").str.strip()
    data["product_id"] = data["product_id"].astype("string").str.strip()
    data["order_date"] = pd.to_datetime(data["order_date"], errors="coerce")
    data["quantity"] = pd.to_numeric(data["quantity"], errors="coerce")
    data["unit_price"] = pd.to_numeric(data["unit_price"], errors="coerce")

    invalid = (
        data[list(REQUIRED_COLUMNS)].isna().any(axis=1)
        | data["order_id"].eq("")
        | data["quantity"].le(0)
        | data["unit_price"].lt(0)
    )
    rejected = data.loc[invalid].copy()
    clean = data.loc[~invalid].drop_duplicates(subset=["order_id"], keep="last").copy()
    clean["revenue"] = (clean["quantity"] * clean["unit_price"]).round(2)
    clean["order_date"] = clean["order_date"].dt.date
    return clean, rejected
