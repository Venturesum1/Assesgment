import multiprocessing
import os

# Bind
bind = f"0.0.0.0:{os.getenv('PORT', '8000')}"

# Workers: use uvicorn workers for ASGI. Render/most PaaS prefer 2-4 workers.
workers = int(os.getenv("WEB_CONCURRENCY", min(multiprocessing.cpu_count(), 4)))
worker_class = "uvicorn.workers.UvicornWorker"

# Timeouts
timeout = 60
graceful_timeout = 30
keepalive = 5

# Logging to stdout/stderr (12-factor)
accesslog = "-"
errorlog = "-"
loglevel = os.getenv("LOG_LEVEL", "info").lower()
