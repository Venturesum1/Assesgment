#!/usr/bin/env sh
# =============================================================================
# docker/scripts/healthcheck-db.sh
#
# Health probe for the PostgreSQL container.
# Uses pg_isready — shipped with postgres:alpine — to verify the database
# is accepting connections, not just that the process is running.
#
# Exit codes:
#   0 — healthy
#   1 — unhealthy
#
# Usage (from host):
#   docker compose exec postgres /bin/sh /docker-entrypoint-initdb.d/../healthcheck-db.sh
# Usage (in docker-compose health check):
#   test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
# =============================================================================
set -e

DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${POSTGRES_USER:-ioms}"
DB_NAME="${POSTGRES_DB:-ioms}"

pg_isready \
    --host="${DB_HOST}" \
    --port="${DB_PORT}" \
    --username="${DB_USER}" \
    --dbname="${DB_NAME}" \
    --timeout=5 \
    --quiet

exit_code=$?

if [ "${exit_code}" -eq 0 ]; then
    echo "healthcheck OK: PostgreSQL accepting connections on ${DB_HOST}:${DB_PORT}/${DB_NAME}"
else
    echo "healthcheck FAIL: PostgreSQL not ready on ${DB_HOST}:${DB_PORT} (exit ${exit_code})"
fi

exit "${exit_code}"
