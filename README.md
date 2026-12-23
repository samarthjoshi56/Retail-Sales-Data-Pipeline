# Retail Sales Data Pipeline

A local-first retail analytics project. Clone the repository and run the full stack with Docker Compose: PostgreSQL, a Python CSV ingestion pipeline, a FastAPI read API, and a React dashboard. No cloud account or API key is required.

## Requirements
- Git
- Docker Desktop or Docker Engine with Docker Compose
- Ports 5173, 5432, and 8000 available

## Quick start
```bash
git clone https://github.com/samarthjoshi56/Retail-Sales-Data-Pipeline.git
cd Retail-Sales-Data-Pipeline
docker compose up --build -d
docker compose --profile tools run --rm pipeline
```

Open:
- Dashboard: http://localhost:5173
- API health: http://localhost:8000/api/health
- Interactive API docs: http://localhost:8000/docs

The dashboard fetches live metrics, daily revenue, and sales records from PostgreSQL through FastAPI.

## Load your own CSV
Put the file in `pipeline/data/raw/`. Required columns:
```csv
order_id,order_date,store_id,product_id,quantity,unit_price
ORD-2001,2026-12-23,BLR-01,PRD-010,2,599.00
```
Run:
```bash
docker compose --profile tools run --rm pipeline python pipeline/src/run_pipeline.py --input /app/pipeline/data/raw/your-file.csv
```
The pipeline validates required values, rejects invalid rows, keeps the last duplicate order ID in a file, calculates revenue, and upserts by `order_id`. Re-running the same file does not create duplicate orders. Rejected rows are written to `pipeline/data/rejected/sales_rejected.csv`.

## Useful commands
```bash
docker compose ps
docker compose logs -f api
docker compose down
```
To stop services and permanently delete the local database volume:
```bash
docker compose down -v
```

## Architecture
- PostgreSQL 17 stores sales data.
- Python and pandas transform and load CSV files.
- FastAPI exposes read-only dashboard endpoints.
- React and Vite display live data.
- Docker Compose runs all services locally.

The database schema is initialized from `pipeline/sql/schema.sql` when the database volume is first created.

## Run without Docker (optional)
Start PostgreSQL 17 and create a database named `retail_sales`, then:
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r pipeline/requirements.txt -r backend/requirements.txt
cp .env.example .env
psql "$DATABASE_URL" -f pipeline/sql/schema.sql
python pipeline/src/run_pipeline.py
uvicorn backend.main:app --reload
```
In a second terminal:
```bash
npm install
npm run dev
```
Vite proxies `/api` to `http://127.0.0.1:8000`. Set `VITE_API_PROXY_TARGET` to change it.

## Security
This is a local development stack. Database and API ports bind to localhost. The API provides read-only dashboard endpoints. It has no public authentication and must not be exposed directly to the internet. Add authentication, secrets management, and a production deployment architecture before public hosting.

The Vercel deployment is a static frontend preview. Live database access is enabled when this project runs locally through Docker Compose.
