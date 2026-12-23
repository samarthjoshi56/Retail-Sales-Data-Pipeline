"""Run the local CSV-to-PostgreSQL retail sales pipeline."""
from __future__ import annotations

import argparse
import logging
import os
from pathlib import Path

import pandas as pd
import psycopg
from dotenv import load_dotenv

from transform import transform_sales

REPO_ROOT = Path(__file__).resolve().parents[2]\nPIPELINE_ROOT = Path(__file__).resolve().parents[1]
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("retail_pipeline")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=str(PIPELINE_ROOT / "data" / "raw" / "sales.csv"))
    args = parser.parse_args()
    load_dotenv(REPO_ROOT / ".env")
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError("DATABASE_URL is not set. Copy .env.example to .env.")

    source = pd.read_csv(args.input, dtype={"order_id": "string", "store_id": "string", "product_id": "string"})
    clean, rejected = transform_sales(source)
    logger.info("Read %s rows; %s valid; %s rejected", len(source), len(clean), len(rejected))

    with psycopg.connect(database_url) as connection:
        with connection.cursor() as cursor:
            cursor.executemany(
                """INSERT INTO sales (order_id, order_date, store_id, product_id, quantity, unit_price, revenue)
                   VALUES (%s, %s, %s, %s, %s, %s, %s)
                   ON CONFLICT (order_id) DO UPDATE SET
                     order_date = EXCLUDED.order_date, store_id = EXCLUDED.store_id,
                     product_id = EXCLUDED.product_id, quantity = EXCLUDED.quantity,
                     unit_price = EXCLUDED.unit_price, revenue = EXCLUDED.revenue,
                     updated_at = CURRENT_TIMESTAMP""",
                [
                    (r.order_id, r.order_date, r.store_id, r.product_id,
                     int(r.quantity), float(r.unit_price), float(r.revenue))
                    for r in clean.itertuples(index=False)
                ],
            )
    logger.info("Load complete. %s rows upserted.", len(clean))
    if not rejected.empty:
        reject_path = PIPELINE_ROOT / "data" / "rejected" / "sales_rejected.csv"
        reject_path.parent.mkdir(parents=True, exist_ok=True)
        rejected.to_csv(reject_path, index=False)
        logger.warning("Saved %s rejected rows to %s", len(rejected), reject_path)


if __name__ == "__main__":
    main()
