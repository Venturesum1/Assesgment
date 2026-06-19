#!/usr/bin/env bash
# =============================================================================
# docker/scripts/backup-db.sh
#
# Creates a timestamped pg_dump backup of the IOMS PostgreSQL database.
# Runs pg_dump INSIDE the running postgres container via `docker compose exec`.
#
# Usage:
#   ./docker/scripts/backup-db.sh
#   ./docker/scripts/backup-db.sh [backup-directory]
#
# Output:
#   ./backups/ioms_YYYY-MM-DD_HH-MM-SS.sql.gz
#
# Requirements:
#   - Docker Compose stack must be running (`docker compose up -d`)
#   - Backup directory will be created if it does not exist
# =============================================================================
set -euo pipefail

BACKUP_DIR="${1:-./backups}"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="${BACKUP_DIR}/ioms_${TIMESTAMP}.sql.gz"

DB_USER="${POSTGRES_USER:-ioms}"
DB_NAME="${POSTGRES_DB:-ioms}"
CONTAINER="${POSTGRES_CONTAINER:-ioms-postgres}"

echo "============================================"
echo "IOMS Database Backup"
echo "============================================"
echo "Container : ${CONTAINER}"
echo "Database  : ${DB_NAME}"
echo "Output    : ${BACKUP_FILE}"
echo "Started   : $(date)"
echo "--------------------------------------------"

# Create backup directory if it does not exist
mkdir -p "${BACKUP_DIR}"

# Run pg_dump inside the postgres container and pipe through gzip.
# --format=plain: SQL text format — human readable, easily inspected.
# --no-owner: excludes ownership commands (avoids permission issues on restore).
# --no-acl: excludes GRANT/REVOKE commands.
docker compose exec -T "${CONTAINER}" \
    pg_dump \
        --username="${DB_USER}" \
        --dbname="${DB_NAME}" \
        --format=plain \
        --no-owner \
        --no-acl \
        --clean \
        --if-exists \
    | gzip > "${BACKUP_FILE}"

BACKUP_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)

echo "--------------------------------------------"
echo "Backup complete!"
echo "File: ${BACKUP_FILE}"
echo "Size: ${BACKUP_SIZE}"
echo "============================================"
