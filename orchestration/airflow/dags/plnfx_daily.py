# Runs the pipeline every weekday at 13:00.
# NBP publishes table A around 12:00 Warsaw time.

from datetime import datetime, timedelta

from airflow import DAG
from airflow.operators.bash import BashOperator

with DAG(
    dag_id="plnfx_daily",
    schedule="0 13 * * 1-5",
    start_date=datetime(2026, 1, 1),
    catchup=False,
    default_args={"retries": 2, "retry_delay": timedelta(minutes=15)},
) as dag:
    ingest = BashOperator(task_id="ingest", bash_command="plnfx ingest")
    silver = BashOperator(task_id="silver_and_checks", bash_command="plnfx silver")
    dbt = BashOperator(task_id="dbt_build", bash_command="plnfx transform")

    ingest >> silver >> dbt
