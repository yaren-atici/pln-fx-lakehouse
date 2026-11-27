FROM python:3.12-slim

WORKDIR /app
ENV PLNFX_DATA_DIR=/app/data

COPY pyproject.toml README.md ./
COPY src ./src
RUN pip install --no-cache-dir ".[dashboard]"

COPY dbt ./dbt
COPY dashboard ./dashboard

CMD ["plnfx", "run"]
