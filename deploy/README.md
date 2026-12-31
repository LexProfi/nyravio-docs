# Nyravio Docs — Deployment

Production deployment of the Nyravio documentation portal using Docker, Caddy, and Traefik.

## Prerequisites

- Docker Engine ≥ 24.0 with BuildKit and Docker Compose V2
- A normal Git clone with full history and a local `.git/` directory
- Existing Traefik reverse proxy with Let's Encrypt (for production)
- DNS record `docs.nyravio.com` → server IP (for production)

## Files

| File | Description |
|---|---|
| `Dockerfile` | Multi-stage build: Node.js build → Caddy Alpine production |
| `compose.yaml` | Docker Compose with security hardening and Traefik labels |
| `Caddyfile` | Static file serving, compression, caching, security headers |

## Local deployment

```bash
cd deploy
docker compose up -d --build --wait docs
```

Access at `http://localhost:3002` (configurable via `NYRAVIO_DOCS_PORT`).

## Production deployment

### DNS

Create an A record: `docs.nyravio.com` → your server IP.

### Traefik integration

The `compose.yaml` includes Traefik Docker provider labels:

- Router: `nyravio-docs`
- Host rule: `docs.nyravio.com`
- Entrypoint: `websecure`
- TLS: Let's Encrypt via `letsencrypt` resolver
- Service port: 3000

The container joins the external `traefik` Docker network. Adjust the network name, entrypoint, and certificate resolver to match your Traefik configuration.

### Start

```bash
cd deploy
docker compose up -d --build --wait docs
```

### Verify

```bash
# Health check
curl -sf http://localhost:3002/ && echo "OK"

# Security headers (via Traefik)
curl -sI https://docs.nyravio.com | grep -iE '(strict|x-content|x-frame|referrer|permissions|content-security)'

# Compression
curl -sI -H 'Accept-Encoding: gzip' https://docs.nyravio.com | grep -i content-encoding
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `NYRAVIO_DOCS_PORT` | `3002` | Local diagnostic port (loopback only) |
| `GA4_MEASUREMENT_ID` | _(empty)_ | Google Analytics 4 measurement ID. Leave empty to disable analytics entirely. |

Create a `.env` file in the project root if you need to override defaults:

```bash
NYRAVIO_DOCS_PORT=3002
# GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

## Update

```bash
cd /path/to/nyravio-docs/deploy
git -C .. pull --ff-only
docker compose up -d --build --wait docs
```

If the installation uses a root environment file, keep the existing `--env-file ../.env` option immediately after `docker compose`. The service can stay up while the new image builds.

### Sitemap dates

Both `npm run build` and the Docker build derive UTC dates from Git committer timestamps. BuildKit mounts Git objects and revision metadata in the builder. Caddy receives only the compiled site and server configuration. A stale host JSON file is ignored. For shallow clones, run `git fetch --unshallow` once. Use `npm run dev` for uncommitted page edits. Production builds require committed documentation sources.

Changes to page text, frontmatter, inline structured data and links are tracked with the source file. Local MDX content imports with explicit relative paths are followed. Global SEO settings and the default social image affect every page. Navigation, styling, analytics and builds alone should leave dates unchanged.

For a material change in a shared layout or generated structured data that the source imports cannot identify, include a Git trailer in the final commit on the deployment branch. Keep it when squashing. Specify just the affected paths, separated by spaces, or `*` for a genuine site-wide content change.

```text
Sitemap-Impact: /installation/docker/ /getting-started/
```

### Verify after update

From a checkout of the same revision with Node.js 22 and dependencies installed, run the full HTTP check. This can run on a workstation without installing Node.js on the VPS.

```bash
npm run check:sitemap -- https://docs.nyravio.com
```

```bash
# Health
curl -sf http://localhost:3002/ && echo "OK"

# Check search works
curl -sf http://localhost:3002/pagefind/pagefind.js | head -c 100 && echo "...OK"

# Check pages load
curl -sf -o /dev/null -w "%{http_code}" http://localhost:3002/getting-started/
```

## Rollback

```bash
cd /path/to/nyravio-docs
git log --oneline -5    # Find the previous commit
git checkout <commit>
cd deploy
docker compose up -d --build --wait docs
```

## Stop

```bash
cd deploy
docker compose down
```

## Logs

```bash
docker compose logs docs
docker compose logs -f docs  # Follow
```

## Troubleshooting

### Container won't start

```bash
docker compose logs docs
docker compose ps -a
```

### Port conflict

Change `NYRAVIO_DOCS_PORT` in `.env` or use a different port:

```bash
NYRAVIO_DOCS_PORT=3003 docker compose up -d --build --wait docs
```

### Traefik not routing

1. Verify the container is on the `traefik` network: `docker network inspect traefik`
2. Check Traefik dashboard for the `nyravio-docs` router
3. Verify DNS resolves correctly: `dig docs.nyravio.com`

### Search not working

Pagefind search index is built during the Docker image build. If search doesn't work:

1. Rebuild the image: `docker compose up -d --build --wait docs`
2. Check that `/pagefind/pagefind.js` returns 200
3. Verify CSP includes script hashes (injected by `scripts/inject-csp-hashes.js` during build)

## Security

The production image:

- Runs as non-root user (uid 1001)
- Uses read-only filesystem
- Drops all Linux capabilities
- Sets `no-new-privileges`
- Includes comprehensive security headers (HSTS, CSP, X-Frame-Options, etc.)
- CSP uses inline script SHA-256 hashes (injected at build time, no `'unsafe-inline'`)
- Contains no Node.js, npm, source code, or development dependencies
- Limits memory to 128 MB
- GA4 measurement ID is a build argument, not persisted in image environment
