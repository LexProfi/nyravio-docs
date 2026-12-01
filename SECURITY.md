# Security Policy

Nyravio Docs is a static documentation website. It does not process user data, store credentials, or run server-side application logic in production.

## Reporting a vulnerability

If you discover a security issue in the documentation portal (e.g., CSP bypass, XSS in rendered content, exposed secrets), please report it privately:

- [GitHub Private Vulnerability Reporting](https://github.com/LexProfi/nyravio-docs/security/advisories/new)
- Email: hello@evacortex.ai

For vulnerabilities in the Nyravio application itself, report to the [main repository](https://github.com/LexProfi/Nyravio/security/advisories/new).

## Scope

Security considerations for this project include:

- Content Security Policy and security headers
- Absence of secrets in source code and build artifacts
- Third-party dependency vulnerabilities
- Docker image security (non-root execution, read-only filesystem)
- Privacy (no tracking, no external requests)
