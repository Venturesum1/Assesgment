#!/usr/bin/env bash
# =============================================================================
# docker/scripts/restore-db.sh
#
# Restores a pg_dump backup into the running PostgreSQL container.
# DESTRUCTIVE — drops and recreates all tables before restoring.
#
# Usage:
#   ./docker/scripts/restore-db.sh backups/ioms_2026-06-18_02-00-00.sql.gz
#
# Requirements:
#   - Docker Compose stack must be running (at minimum: postgres)
#   - Backup file must be a gzipped SQL dump (.sql.gz)
#   - Stop backend before restoring to prevent concurrent writes:
#       docker compose stop backend
# =============================================================================
set -euo pipefail

BACKUP_FILE="${1:-}"
DB_USER="${POSTGRES_USER:-ioms}"
DB_NAME="${POSTGRES_DB:-ioms}"
CONTAINER="${POSTGRES_CONTAINER:-ioms-postgres}"

if [ -z "${BACKUP_FILE}" ]; then
    echo "ERROR: No backup file specified."
    echo "Usage: $0 <backup-file.sql.gz>"
    exit 1
fi

if [ ! -f "${BACKUP_FILE}" ]; then
    echo "ERROR: Backup file not found: ${BACKUP_FILE}"
    exit 1
fi

echo "============================================"
echo "IOMS Database Restore"
echo "============================================"
echo "Container   : ${CONTAINER}"
echo "Database    : ${DB_NAME}"
echo "Backup file : ${BACKUP_FILE}"
echo ""
echo "WARNING: This will OVERWRITE all data in ${DB_NAME}."
echo "Make sure the backend is stopped: docker compose stop backend"
echo ""
read -rp "Type 'yes' to confirm: " confirm

if [ "${confirm}" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo "--------------------------------------------"
echo "Restoring... Started: $(date)"

# Decompress and pipe backup SQL into psql inside the postgres container.
# The backup was created with --clean --if-exists so it will DROP existing
# objects before recreating them.
gunzip --stdout "${BACKUP_FILE}" \
    | docker compose exec -T "${CONTAINER}" \
        psql \
            --username="${DB_USER}" \
            --dbname="${DB_NAME}" \
            --quiet

echo "--------------------------------------------"
echo "Restore complete! Finished: $(date)"
echo ""
echo "Next steps:"
echo "  1. Verify data: docker compose exec ${CONTAINER} psql -U ${DB_USER} -d ${DB_NAME} -c 'SELECT COUNT(*) FROM products;'"
echo "  2. Start backend: docker compose start backend"
echo "============================================"
