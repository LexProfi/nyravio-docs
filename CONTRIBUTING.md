# Contributing to Nyravio Docs

We welcome contributions to improve the Nyravio documentation.

## Ways to contribute

- Fix typos, broken links, and formatting issues
- Improve clarity and accuracy of existing guides
- Add missing documentation for existing features
- Improve accessibility and navigation
- Report inaccuracies by opening an issue

## Getting started

```bash
git clone https://github.com/LexProfi/nyravio-docs.git
cd nyravio-docs
npm install
npm run dev
```

The development server starts at `http://localhost:4321`.

## Documentation guidelines

- All content is in English.
- Write clearly and concisely. Avoid marketing language.
- Document only what is actually implemented — do not describe planned features as existing.
- Verify commands and configuration against the current Nyravio source code.
- One instruction should have one canonical source. Use links instead of duplicating content.
- Maintain stable URLs. Changing a page path requires updating all references.

## Content structure

Documentation pages live in `src/content/docs/` as Markdown (`.md`) or MDX (`.mdx`) files.

Each page requires frontmatter:

```yaml
---
title: Page Title
description: Brief description for SEO and search.
---
```

## Adding a new page

1. Create a `.md` file in the appropriate section under `src/content/docs/`
2. Add the page to the sidebar in `astro.config.ts`
3. Verify internal links
4. Run `npm run verify` before committing

## Quality pipeline

Run all checks before submitting:

```bash
npm run verify
```

This runs formatting, linting, type checking, build, link validation, accessibility tests, and security scans.

## Pull requests

- Describe what you changed and why
- Ensure `npm run verify` passes
- Preview your changes locally before submitting

## Contributor License Agreement

Contributions are submitted under [Apache License 2.0](LICENSE), together with the rights granted under the [CLA](CLA.md).

## Code of Conduct

All participants are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
