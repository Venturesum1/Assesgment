# =============================================================================
# Stage 1: builder
# Compiles Python wheels using build-essential.
# This entire stage is discarded — no compilers reach the final image.
# =============================================================================
FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build

# C build tools only in the builder stage.
# apt cache purged in the same RUN layer — never reaches any image layer.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency manifest BEFORE source code.
# This layer is cached until pyproject.toml changes — source edits
# do NOT invalidate the expensive dependency compile layer.
COPY pyproject.toml ./

# Pre-compile all dependencies into binary wheels at /wheels.
# asyncpg, pydantic-core etc. contain C extensions compiled here.
# Stage 2 installs pre-built wheels with no compiler present.
RUN pip install --upgrade pip \
    && pip wheel --no-deps --wheel-dir /wheels .


# =============================================================================
# Stage 2: runtime
# Minimal production image — zero build tools, zero source leakage.
# =============================================================================
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONFAULTHANDLER=1

# Dedicated non-root system user (UID 1001).
# --system: no login shell, no password.
# --create-home: gunicorn uses home dir for pid/tmp files.
RUN groupadd --gid 1001 --system app \
    && useradd --uid 1001 --system --gid app --create-home app

WORKDIR /app

# Install pre-compiled wheels from Stage 1.
# No compilers required — dramatically reduces attack surface.
COPY --from=builder /wheels /wheels
RUN pip install --no-cache-dir --no-index --find-links /wheels /wheels/* \
    && rm -rf /wheels

# Application source is the most frequently changed layer — copied last
# so earlier layers (expensive deps) stay cached on code changes.
COPY --chown=app:app app ./app
COPY --chown=app:app alembic ./alembic
COPY --chown=app:app alembic.ini gunicorn_conf.py entrypoint.sh ./

RUN chmod +x entrypoint.sh

# All subsequent RUN/CMD/ENTRYPOINT execute as non-root app user.
USER app

EXPOSE 8000

# Docker-native health check.
# Uses stdlib urllib — no curl needed in the image.
# start-period: gives alembic migrations + app startup time to complete.
HEALTHCHECK \
    --interval=30s \
    --timeout=10s \
    --start-period=40s \
    --retries=3 \
    CMD python -c \
        "import urllib.request, sys; \
        res = urllib.request.urlopen('http://localhost:8000/api/v1/health', timeout=8); \
        sys.exit(0 if res.status == 200 else 1)"

ENTRYPOINT ["./entrypoint.sh"]
