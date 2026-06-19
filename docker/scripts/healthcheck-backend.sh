#!/usr/bin/env sh
# =============================================================================
# docker/scripts/healthcheck-backend.sh
#
# Health probe for the backend container.
# Used by Docker health check, monitoring scripts, and CI smoke tests.
#
# Exit codes:
#   0 — healthy (HTTP 200 from /api/v1/health)
#   1 — unhealthy (non-200 response or connection refused)
#
# Usage:
#   docker compose exec backend /bin/sh /app/docker/scripts/healthcheck-backend.sh
#   OR called by Docker HEALTHCHECK via Dockerfile
# =============================================================================
set -e

HEALTH_URL="${HEALTH_URL:-http://localhost:8000/api/v1/health}"
TIMEOUT="${HEALTH_TIMEOUT:-8}"

# Use wget (available on alpine/slim) with a timeout.
# Prefer wget over curl — more universally available on minimal images.
# Exit 1 if the HTTP response is non-2xx.
response=$(wget \
    --quiet \
    --tries=1 \
    --timeout="${TIMEOUT}" \
    --server-response \
    --output-document=/dev/null \
    "${HEALTH_URL}" 2>&1) || {
    echo "healthcheck FAIL: backend unreachable at ${HEALTH_URL}"
    exit 1
}

# Extract HTTP status code from wget --server-response output
http_status=$(echo "${response}" | grep "HTTP/" | tail -1 | awk '{print $2}')

if [ "${http_status}" = "200" ]; then
    echo "healthcheck OK: backend healthy (HTTP ${http_status})"
    exit 0
else
    echo "healthcheck FAIL: backend returned HTTP ${http_status}"
    exit 1
fi
