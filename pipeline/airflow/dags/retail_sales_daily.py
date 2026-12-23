"""Optional Airflow schedule for the daily retail sales load.

The Airflow worker must have this repository checked out and the
DATABASE_URL environment variable configured.
"""
from datetime import datetime, timedelta

from airflow import DAG
from airflow.operators.bash import BashOperator

with DAG(
    dag_id="retail_sales_daily",
    description="Validate and load the daily retail sales CSV into PostgreSQL",
    start_date=datetime(2026, 12, 1),
    schedule="0 6 * * *",
    catchup=False,
    default_args={
        "owner": "data-engineering",
        "retries": 2,
        "retry_delay": timedelta(minutes=5),
    },
    tags=["retail", "sales", "batch"],
) as dag:
    load_sales = BashOperator(
        task_id="load_sales_csv",
        bash_command="cd $RETAIL_PIPELINE_HOME && PYTHONPATH=pipeline/src python pipeline/src/run_pipeline.py",
        env={"DATABASE_URL": "{{ var.value.retail_database_url }}"},
    )
