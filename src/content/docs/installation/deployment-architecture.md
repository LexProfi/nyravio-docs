---
title: Deployment Architecture
description: Plan the Java and Spring Boot runtime, PostgreSQL storage, Apache Tika and network connections for a self-hosted workspace.
---

The standard Docker Compose deployment runs three services. The Java application serves the web interface and API on one port. PostgreSQL handles relational data and vector search. Apache Tika extracts text from documents. Inference runs on a separately configured endpoint.

## What runs where

| Service | Runtime responsibility | Operator checks |
|---|---|---|
| `nyravio` | Java 21 and Spring Boot serve the compiled UI, API and streamed responses on `8080` | Route browser traffic through the same HTTPS origin and test streaming. |
| `db` | PostgreSQL 16 with pgvector stores application data and vector indexes on `5432` | Check database capacity, extension availability and Flyway migration permissions. |
| `tika` | Apache Tika receives documents for text extraction on `9998` | Verify extraction with a sample document and monitor resource use. |

Only the application publishes a host port by default. Compose waits for both supporting services to pass health checks before starting the application. Keep the database and extractor on a private network. See [Docker Installation](/installation/docker/) for image selection and [Reverse Proxy & HTTPS](/installation/reverse-proxy/) for ingress.

## Build and runtime dependencies

The [application Dockerfile](https://github.com/LexProfi/Nyravio/blob/main/Dockerfile) builds the Svelte interface with Node.js and the Spring Boot application with a JDK. It copies the compiled assets and application JAR into the Java runtime image. Developers editing the UI need [frontend tooling](/development/local-development/).

Operators can run the standard stack without a separate Node.js or Python application server, message broker or standalone vector database. A local model server, embedding service or connected tool can add its own runtime requirements. Size those services separately.

## State and recovery

The application uses a connection pool to reach PostgreSQL and runs Flyway migrations at startup. If your organization already operates PostgreSQL, check the [external database requirements](/configuration/database/#external-postgresql) before choosing storage.

Uploaded files live in the `uploads` volume. A database dump alone cannot restore the workspace. Protect uploads, the database and deployment secrets together. Assign an owner for [backup](/administration/backup/) and test [recovery](/administration/recovery/) before accepting business data.

## Network boundaries

| Destination | When traffic leaves the application |
|---|---|
| [Ollama](/configuration/local-models/) or a [cloud model](/configuration/cloud-models/) | A generation request can include history, instructions and excerpts. |
| [Embedding provider](/configuration/document-processing/) | Semantic indexing and search can send document passages and queries to a separate endpoint. |
| [Identity provider](/administration/authentication/) | Federated sign-in requires the configured identity service. |
| [Tool servers](/user-guide/tools/) | An approved operation sends its arguments to the selected service. |

For a restricted network, review build downloads and runtime destinations separately. Verify each required route from the application environment. Use [Enterprise Evaluation](/getting-started/enterprise-evaluation/) to plan the pilot and [Architecture Overview](/development/architecture/) to trace application behavior.
