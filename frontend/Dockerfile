# =============================================================================
# Stage 1: builder
# Installs all Node dependencies and compiles the production Vite bundle.
# The entire node_modules (500MB+) is discarded after this stage.
# =============================================================================
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy lock file and manifest first — cached until package.json changes.
# npm ci: deterministic install using lockfile, no package-lock.json creation.
COPY package.json package-lock.json* ./
RUN npm ci --frozen-lockfile

# Copy all source after dependencies are installed.
# Separate COPY ensures source changes don't bust the npm ci cache layer.
COPY . .

# VITE_API_URL is baked into the JS bundle at build time.
# Default: /api — works with the nginx proxy_pass in development.
# Override in CI: --build-arg VITE_API_URL=https://ioms-backend.onrender.com/api
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

# Vite production build:
# - Tree-shakes dead code
# - Content-hashes filenames for immutable caching
# - Outputs to /app/dist
RUN npm run build


# =============================================================================
# Stage 2: runtime
# nginx:1.25-alpine — ~8MB base image.
# Only the compiled /dist directory is copied — no Node.js, no source code.
# =============================================================================
FROM nginx:1.25-alpine AS runtime

# Remove the default nginx configuration
RUN rm /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy production nginx configuration
# Handles: SPA fallback, gzip, security headers, asset caching
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Docker-native health check — curl is pre-installed on nginx:alpine
HEALTHCHECK \
    --interval=30s \
    --timeout=5s \
    --start-period=10s \
    --retries=3 \
    CMD curl -sf http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
