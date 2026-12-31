---
title: Enterprise Evaluation
description: Evaluate Nyravio on existing Java and PostgreSQL infrastructure with a pilot covering sign-in, data flows, operations and recovery.
---

Before inviting employees, run a pilot with an approved model, two test accounts and a synthetic document. Record the tested image identity, environment, responsible operators and acceptance criteria. Check the [release notes](https://github.com/LexProfi/Nyravio/releases) for the exact build under review.

## Check deployment fit

1. Compare [runtime dependencies](/installation/deployment-architecture/) with your approved Java, PostgreSQL and container environments. Confirm who maintains the database extension, document extractor, uploaded files and application image.
2. Choose a [source build or published application image](/installation/docker/). Confirm the target architecture, registry access and availability of the supporting images. Record the image digest and review available checksums and software bills of materials (SBOMs).
3. Decide whether the team can use the bundled database or needs [existing PostgreSQL](/configuration/database/). Agree on migration privileges, maintenance windows and recovery targets.
4. Confirm that the [deployment mode](/installation/production-deployment/#deployment-mode) meets your isolation requirements. Treat separate organizations, high availability and horizontal scaling as independent acceptance questions. A working pilot on one host cannot establish them.

## Run the pilot

| Test | Evidence to collect |
|---|---|
| [Sign in through the identity provider](/administration/authentication/#configure-federation) | The test account reaches the correct workspace over HTTPS and receives the intended permissions. |
| [Restrict a model](/configuration/model-providers/#register-a-chat-model) to a pilot group | A member receives a complete streamed reply. A user outside the group cannot select the restricted model. |
| [Link a personal collection](/user-guide/projects/#share-a-collection) | A second participant can retrieve a unique sample phrase only after the owner grants project use. Verify withdrawal with a fresh query. |
| Review [outgoing requests](/installation/deployment-architecture/#network-boundaries) | Approved destinations account for chat, embedding and tool traffic. Check egress records without collecting prompt contents. |
| [Monitor the application](/administration/monitoring/) | Operators can distinguish a failed readiness check from an unavailable model. |
| [Restore a backup](/administration/recovery/) in an isolated environment | A known chat and uploaded file are available. Record elapsed recovery time and the newest recovered data. |

## Decide whether to expand

Compare the results with your access policy, recovery targets and service requirements. Record each unmet requirement with an owner. Keep the pilot limited if you cannot verify isolation, control outbound data or recover both database records and files. For the next environment, review [Production Deployment](/installation/production-deployment/) and the [update procedure](/administration/updates/).
