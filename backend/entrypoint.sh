#!/usr/bin/env bash
set -euo pipefail

# Run database migrations before starting the server.
echo "Running Alembic migrations..."
alembic upgrade head

echo "Starting Gunicorn..."
exec gunicorn app.main:app -c gunicorn_conf.py
