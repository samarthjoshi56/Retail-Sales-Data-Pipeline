from __future__ import annotations

import os
from datetime import date
from typing import Any

import psycopg
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from psycopg.rows import dict_row

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/retail_sales")
app = FastAPI(title="Retail Sales API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


def fetch_all(query: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]]:
    try:
        with psycopg.connect(DATABASE_URL, row_factory=dict_row, connect_timeout=5) as conn:
            return list(conn.execute(query, params).fetchall())
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail="Database is not ready. Start PostgreSQL and load the sample data.") from exc


@app.get("/api/health")
def health() -> dict[str, str]:
    fetch_all("SELECT 1 AS ok")
    return {"status": "ok", "database": "connected"}


@app.get("/api/dashboard")
def dashboard(days: int = Query(default=7, ge=1, le=365)) -> dict[str, Any]:
    metrics = fetch_all(
        """SELECT COUNT(*)::int AS total_orders,
                  COALESCE(SUM(revenue), 0)::float AS gross_sales,
                  COALESCE(SUM(quantity), 0)::int AS units_sold,
                  COUNT(DISTINCT store_id)::int AS active_stores,
                  MIN(order_date)::text AS first_order_date,
                  MAX(order_date)::text AS last_order_date
           FROM sales
           WHERE order_date >= CURRENT_DATE - (%s * INTERVAL '1 day')""",
        (days,),
    )[0]
    daily = fetch_all(
        """SELECT order_date::text AS date, SUM(revenue)::float AS revenue,
                  COUNT(*)::int AS orders
           FROM sales
           WHERE order_date >= CURRENT_DATE - (%s * INTERVAL '1 day')
           GROUP BY order_date ORDER BY order_date""",
        (days,),
    )
    records = fetch_all(
        """SELECT order_id, order_date::text AS date, store_id AS store,
                  product_id AS product, quantity AS units, revenue::float AS revenue
           FROM sales ORDER BY order_date DESC, order_id DESC LIMIT 100"""
    )
    return {"metrics": metrics, "daily": daily, "sales": records, "period_days": days}
