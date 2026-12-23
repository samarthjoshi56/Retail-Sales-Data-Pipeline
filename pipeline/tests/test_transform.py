import pandas as pd
import pytest

from transform import transform_sales


def test_transform_calculates_revenue_and_removes_duplicate_orders():
    source = pd.DataFrame([
        {"order_id":"A1", "order_date":"2026-12-20", "store_id":"S1", "product_id":"P1", "quantity":2, "unit_price":10},
        {"order_id":"A1", "order_date":"2026-12-20", "store_id":"S1", "product_id":"P1", "quantity":2, "unit_price":10},
    ])
    clean, rejected = transform_sales(source)
    assert len(clean) == 1
    assert clean.iloc[0]["revenue"] == 20
    assert rejected.empty


def test_transform_rejects_invalid_quantity():
    source = pd.DataFrame([
        {"order_id":"A1", "order_date":"2026-12-20", "store_id":"S1", "product_id":"P1", "quantity":0, "unit_price":10},
    ])
    clean, rejected = transform_sales(source)
    assert clean.empty
    assert len(rejected) == 1


def test_transform_requires_columns():
    with pytest.raises(ValueError, match="Missing required columns"):
        transform_sales(pd.DataFrame({"order_id": ["A1"]}))
