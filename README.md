# Retail Sales Data Pipeline

A small, production-style batch data pipeline with a Vercel dashboard.

## What it does

1. Reads daily retail sales CSV files.
2. Validates required fields and rejects invalid records.
3. Removes duplicate orders and calculates revenue.
4. Upserts clean records into PostgreSQL.
5. Exposes a daily sales summary view for reporting.
6. Includes a dashboard preview deployed separately on Vercel.

## Repository layout

- `src/`: Vite + React dashboard.
- `pipeline/src/`: Python ingestion and transformation code.
- `pipeline/sql/schema.sql`: PostgreSQL tables, indexes, and summary view.
- `pipeline/tests/`: transformation tests.
- `pipeline/data/raw/`: small sample input file.

## Run the dashboard

```bash
npm install
npm run dev
```

Build for Vercel:

```bash
npm run build
```

Vercel serves the static dashboard from `dist/`. The current dashboard uses labelled sample metrics. It does not claim to show live database values.

## Run the data pipeline

Requires Python 3.11+ and PostgreSQL.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r pipeline/requirements.txt
pip install pytest
cp .env.example .env
# Create the database, then apply the schema:
psql "$DATABASE_URL" -f pipeline/sql/schema.sql
PYTHONPATH=pipeline/src python pipeline/src/run_pipeline.py
PYTHONPATH=pipeline/src pytest pipeline/tests -q
```

Set a valid `DATABASE_URL` in `.env` before running the loader. Do not commit credentials.

## Data rules

- `order_id` is the idempotency key.
- The latest row for a duplicate order wins within one input file.
- Quantity must be greater than zero.
- Unit price cannot be negative.
- Invalid rows are written to `pipeline/data/rejected/` for review.
- Re-running the same input updates existing order records instead of inserting duplicates.

## Current scope

This is a first working foundation. The dashboard currently displays sample values. Next steps are to add a scheduled ingestion workflow, persist run metadata, and connect the dashboard to a read-only reporting API.
