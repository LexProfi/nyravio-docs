---
title: Security
description: Review API keys, credential protection, outbound requests and the operator’s responsibilities.
---

The operator controls HTTPS, network access, backups and deployment secrets. Workspace administrators configure sign-in, permissions and integrations. Review [where requests send data](/installation/deployment-architecture/#network-boundaries) with both teams before connecting internal documents.

## Authentication

### Local authentication

- **Bcrypt** password hashing (strength: 12 rounds)
- **Password history** — last 5 passwords cannot be reused
- **Account lockout** after 5 failed attempts (15–60 minute lockout period)
- **JWT tokens** with rotation:
  - Access token: 15 minutes
  - Refresh token: 7 days
- **Secure cookies** enabled by default
- Session limits can be configured per user. The default `max-sessions-per-user` is `-1`.

### Account protection

Use [Authentication](/administration/authentication/) to enroll a second factor, review active sessions and configure sign-in through an identity provider. Serve the UI and API on the same HTTPS origin. Follow the [proxy instructions](/installation/reverse-proxy/) for CSRF checks.

## Authorization

Manage [users, groups and grants](/administration/access/) separately from [project membership](/user-guide/projects/). Review [public sharing](/user-guide/sharing/) before allowing anonymous access.

## Credential protection

Nyravio derives the encryption key for new administrative secrets from `NYRAVIO_SIGNING_SECRET`. The dedicated `NYRAVIO_ADMIN_ENCRYPTION_KEY` can decrypt older records. MCP uses its own `NYRAVIO_MCP_MASTER_KEYS` keyring. Preserve all applicable secrets with your [backup](/administration/backup/). Replacing the signing secret can make stored credentials unreadable.

## API keys

Open **Settings → API Keys**, choose an **Expiration** and select **Generate API Key**. Complete the MFA challenge if prompted. Copy the key immediately and store it securely. You can only view the full value once.

Send the key in the `X-Api-Key` header over HTTPS on routes that accept API key authentication. It identifies your Nyravio account. Configure [model provider credentials](/configuration/model-providers/) separately.

**Regenerate** invalidates your previous key. Update every client that used it. Choose **Revoke** to disable the key without issuing a replacement.

## Network security

- **SSRF protection** — unknown or untrusted outbound URLs are validated against an SSRF policy
- Internal service communication uses private Docker networking
- `NYRAVIO_SERVICES_ALLOW_PRIVATE_NETWORKS` controls access to private network ranges

### MCP network policy

By default `nyravio.tool-server.allow-private-networks` is `false`. MCP requires HTTPS and checks the resolved addresses. Use the server authentication fields for credentials. The endpoint URL cannot contain embedded credentials or a fragment.

The bundled `NYRAVIO_SERVICES_ALLOW_PRIVATE_NETWORKS=true` lets internal services such as Tika use private addresses. It leaves the separate MCP policy unchanged. Before allowing a trusted LAN tool server, review which hosts the application can reach and restrict outbound access. See [Tools & MCP](/user-guide/tools/).

## Content security

- Model-generated HTML, citations, tool outputs, markdown links, and file references are treated as **untrusted content**
- Path traversal protection on file operations
- Provider reasoning metadata is displayed only to the extent an API actually exposes it

## Reporting vulnerabilities

Report security vulnerabilities privately through:

- [GitHub Private Vulnerability Reporting](https://github.com/LexProfi/Nyravio/security/advisories/new)
- Email: hello@evacortex.ai

See the full [Security Policy](https://github.com/LexProfi/Nyravio/blob/main/SECURITY.md) for details.

## Next steps

- [Environment Variables](/configuration/environment-variables/) — security-related configuration
- [Backup](/administration/backup/) — protecting encryption keys
- [Updates](/administration/updates/) — keeping your installation secure
