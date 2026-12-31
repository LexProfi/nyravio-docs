---
title: Authentication
description: Test OIDC and SAML federation, enroll a second factor and plan account recovery.
---

For corporate sign-in, start with [federation](#configure-federation) and verify [group permissions](/administration/access/) separately. For accounts using a local password, plan enrollment and recovery before inviting users.

## Enable two-factor authentication

1. Open **Settings → Account → Two-factor authentication** and start enrollment.
2. Scan the QR code in an authenticator app or enter the secret key manually. Enter the six-digit code and choose **Verify and enable**.
3. Store the recovery codes securely and confirm you saved them. Test sign-in in another browser before closing the current session.

If your authenticator is unavailable, use a saved recovery code during sign-in. Regenerating codes invalidates the old set. Review **Trusted devices** and **Active sessions** when changing devices.

## Recover account access

Reset email requires SMTP notifications and Spring Mail configuration. SMTP notifications are disabled by default. If reset is unavailable, contact your administrator. For a forgotten local password, use the password reset option on the sign-in page and follow the reset instructions. For a locked account, ask an administrator to check [User Management](/administration/access/). For federated sign-in failures, check the identity provider first.

## Configure federation

Keep an authenticated administrator session open during the test. In **Settings → Admin → Federation Providers → Add provider**, enter a provider name and select the available protocol.

- For **OIDC**, use the registered issuer URL, client ID, client secret and scopes.
- When **SAML** is available, check the identity provider entity ID, SSO URL, signing certificates, service provider entity ID and email attribute.

Save the configuration. Use another browser to sign in with a test identity through the public HTTPS address. Verify the resulting account and permissions before restricting local access. For origin errors, check [Reverse Proxy & HTTPS](/installation/reverse-proxy/).
