# Nyravio Docs

Official documentation portal for [Nyravio](https://nyravio.com) — an open-source, self-hosted AI workspace.

**[docs.nyravio.com](https://docs.nyravio.com)**

## About

This repository contains the source code for Nyravio's technical documentation. It is a standalone project, independent of the main [Nyravio application](https://github.com/LexProfi/Nyravio).

## Technology stack

| Component | Technology |
|---|---|
| Framework | [Astro](https://astro.build/) + [Starlight](https://starlight.astro.build/) |
| Language | TypeScript |
| Search | [Pagefind](https://pagefind.app/) (local full-text) |
| Production server | [Caddy](https://caddyserver.com/) Alpine |
| Deployment | Docker / Docker Compose |
| Reverse proxy | Traefik (existing infrastructure) |

## Quick start

```bash
git clone https://github.com/LexProfi/nyravio-docs.git
cd nyravio-docs
npm install
npm run dev
```

The development server starts at `http://localhost:4321`.

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build static site to `dist/` |
| `npm run preview` | Preview built site |
| `npm run verify` | Run full quality pipeline |
| `npm run format` | Auto-format code |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run typecheck` | TypeScript type checking |
| `npm run test:e2e` | Run Playwright tests |
| `npm run test:a11y` | Run accessibility tests |

## Project structure

```
src/
├── content/docs/          Documentation pages (Markdown/MDX)
│   ├── getting-started/   Introduction, requirements, quick start
│   ├── installation/      Docker, source build, production, reverse proxy
│   ├── configuration/     Env vars, providers, database, document processing
│   ├── administration/    Security, updates, backup, recovery
│   ├── development/       Architecture, local dev, contributing
│   └── reference/         Configuration reference, troubleshooting
├── styles/                Custom Starlight theme
├── components/            Custom component overrides
├── assets/                Logo and brand assets
└── content.config.ts      Content collection definitions

public/                    Static files (favicon, robots.txt)
src/pages/llms.txt.ts      Generated guide index. Add each new guide to one section.
deploy/                    Dockerfile, compose.yaml, Caddyfile
scripts/                   Quality check scripts
tests/                     Playwright e2e and a11y tests
.github/workflows/         CI/CD
```

## Content architecture

| Section | Description |
|---|---|
| **Getting Started** | Introduction, requirements, quick start, first-time setup |
| **Installation** | Docker, build from source, production deployment, reverse proxy |
| **Configuration** | Environment variables, model providers, local models, database, document processing |
| **Administration** | Security, updates, backup, recovery |
| **Development** | Architecture overview, local development, contributing |
| **Reference** | Configuration reference, troubleshooting |

## Adding a new page

1. Create a `.md` file in the appropriate section under `src/content/docs/`
2. Add frontmatter with `title` and `description`
3. Add the page to the sidebar in `astro.config.ts`
4. Run `npm run verify` to validate

## Updating documentation

- Verify all technical claims against the [Nyravio source code](https://github.com/LexProfi/Nyravio)
- Do not describe planned features as implemented
- Use links instead of duplicating instructions across pages
- Maintain stable URLs — changing paths requires updating all references

## Quality pipeline

`npm run verify` runs all checks:

1. Code formatting (Prettier)
2. Linting (ESLint)
3. Type checking (Astro + TypeScript)
4. Production build
5. Internal link validation
6. Secret scanning
7. External request verification
8. SEO validation
9. Dependency security audit
10. E2E tests (Playwright)

## Docker deployment

```bash
cd deploy
docker compose --env-file ../.env up -d --build --wait docs
```

To enable analytics in production, set `GA4_MEASUREMENT_ID` in your `.env` file.

Local access: `http://localhost:3002`

Production uses Traefik for HTTPS at `https://docs.nyravio.com`.

See [deploy/README.md](deploy/README.md) for complete deployment, update, and rollback instructions.

## Analytics

Google Analytics 4 with Basic Consent Mode:

- **Disabled by default.** Set `GA4_MEASUREMENT_ID` environment variable to enable.
- No analytics code is emitted when the measurement ID is empty.
- Cookie consent banner with equal accept/reject options.
- Analytics loads only after explicit user consent.
- Consent withdrawal via "Cookie Settings" in the footer.
- All advertising storage and personalization permanently denied.
- Third-party builds and local development should not set the measurement ID.

## Security and privacy

- No tracking without explicit consent
- No external fonts, scripts, or CDN resources (all self-hosted)
- Comprehensive Content Security Policy with inline script hashes
- Non-root Docker execution with read-only filesystem
- Secret scanning in CI pipeline
- Minimal container: only static files and Caddy in production image

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[Apache License 2.0](LICENSE)

See [NOTICE](NOTICE) for attribution information and [TRADEMARKS.md](TRADEMARKS.md) for trademark policy.
