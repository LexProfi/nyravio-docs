---
title: Build from Source
description: Build Nyravio from source for local development or customization.
---

Building from source is useful when you want to contribute to Nyravio, modify the code, or run the latest development state.

## Docker build

Follow [Quick Start](/getting-started/quick-start/) to clone and launch the project. The container build includes the JDK and Node.js. To rebuild only the local application image from the configured checkout, run `docker compose build nyravio`.

The multi-stage Dockerfile:

1. **Frontend build** — Node 22 Alpine, `npm ci`, `npm run build` (SvelteKit SPA via adapter-static)
2. **Backend build** — Eclipse Temurin JDK 21 Alpine, Gradle bootJar (backend only)
3. **Runtime** — Eclipse Temurin JRE 21 Alpine, copies artifacts from both build stages, non-root user, health checks

The two build stages run independently. The runtime stage merges the backend JAR and the pre-built SPA into a single container that serves both on port 8080.

## Local build and tests

Follow [Local Development](/development/local-development/) for the toolchain and test commands. The backend wrapper builds a runnable JAR with `./gradlew bootJar` from `backend/`. The frontend uses `npm run build` from `frontend/`. The Docker build packages both.

## Build configuration

The application Dockerfile defaults `NYRAVIO_VERSION` to `dev`. In that mode Gradle uses its project default. A release build passes the supplied value through the `releaseVersion` project property.

## Verification

After building and starting:

```bash
# Liveness probe
curl http://localhost:8080/health/live

# Readiness probe (includes database connectivity)
curl http://localhost:8080/health/ready
```

For a full automated verification suite (CI environments only):

```bash
bash scripts/ci/smoke-test.sh
```

:::caution
`smoke-test.sh` creates test accounts and data. Run it only against ephemeral environments, never against production or user-facing deployments.
:::

## Next steps

- [Local Development](/development/local-development/) — development workflow and tools
- [Contributing](/development/contributing/) — contribution guidelines
- [Architecture Overview](/development/architecture/) — system design
