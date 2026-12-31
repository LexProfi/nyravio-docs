# ── Nyravio Docs — Multi-stage production build ──
# Stage 1: Build static site with Node.js
# Stage 2: Serve with Caddy Alpine (no Node.js in production)

# ── Build stage ──
FROM node:22.23-bookworm-slim AS build

WORKDIR /build

# Install dependencies first (layer caching)
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Git is only needed by the builder. Mount the filtered history for this
# command alone, keeping the checkout out of image layers.
RUN apt-get update && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*
COPY scripts/generate-sitemap-lastmod.js scripts/check-sitemap.js scripts/

# Copy source and build
COPY astro.config.ts tsconfig.json ./
COPY src/ src/
COPY public/ public/

ARG GA4_MEASUREMENT_ID=""
RUN --mount=type=bind,source=.git,target=/build/.git,readonly \
    GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=safe.directory GIT_CONFIG_VALUE_0=/build \
    GA4_MEASUREMENT_ID=$GA4_MEASUREMENT_ID npm run build

# Inject inline script CSP hashes into Caddyfile
COPY deploy/Caddyfile deploy/Caddyfile
COPY scripts/inject-csp-hashes.js scripts/inject-csp-hashes.js
RUN node scripts/inject-csp-hashes.js

# ── Production stage ──
FROM caddy:2.11-alpine

LABEL org.opencontainers.image.title="Nyravio Docs" \
      org.opencontainers.image.description="Official documentation portal for Nyravio" \
      org.opencontainers.image.url="https://docs.nyravio.com" \
      org.opencontainers.image.source="https://github.com/LexProfi/nyravio-docs" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.vendor="EvaCortex Lab"

# Create non-root user
RUN addgroup -g 1001 -S nyravio && \
    adduser -u 1001 -S nyravio -G nyravio

# Copy built site
COPY --from=build /build/dist /srv

# Copy Caddy configuration (with CSP hashes injected in build stage)
COPY --from=build /build/deploy/Caddyfile /etc/caddy/Caddyfile

# Health check
HEALTHCHECK --interval=30s --timeout=5s --retries=3 --start-period=5s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/getting-started/ || exit 1

# Switch to non-root user
USER nyravio

EXPOSE 3000

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]
