---
title: Document Processing
description: Configure Apache Tika extraction and separate embedding endpoints for semantic search.
---

## Extraction service

Compose builds `nyravio-tika:local` from `deploy/tika` and connects the application to `http://tika:9998` over the internal network. Check `docker compose ps tika` for health and `docker compose logs --tail=50 tika` for extraction errors. Keep logs private.

## From upload to search

See [Knowledge & Collections](/user-guide/knowledge/) for the upload workflow. The application extracts text, splits it into chunks and can use embeddings for semantic retrieval. Tika support for a format alone does not guarantee the upload will be accepted.

## Embeddings

The backend uses a separate OpenAI-compatible embedding endpoint. Saving a chat connection alone does not configure document embeddings.

1. Set `nyravio.services.embedding-url` to the service root. The adapter appends `/v1/embeddings`. A URL that already ends in `/v1` would duplicate that segment.
2. Select `nyravio.embedding.model` and check `nyravio.embedding.dimensions`. The defaults are `text-embedding-3-small` and `1536`. The endpoint must accept the requested dimensions and return matching vectors. The adapter does not attach a chat provider’s API key.
3. Check for a tenant-specific encoder override if requests reach an unexpected service. In Compose, pass backend settings explicitly under `nyravio.environment`. The stock Compose file does not forward embedding settings from `.env`.
4. Recreate the application and test a [collection search](/user-guide/knowledge/#create-a-searchable-collection) with a distinctive phrase.

Existing pgvector columns must match the configured dimensions at startup. Before changing an existing installation, [inspect the stored dimensions](/configuration/database/#check-vector-dimensions) and plan how to re-embed older content.

## Resource limits

The application sets both multipart file and total request limits to `100MB`. Multipart overhead counts toward the request limit. Check the proxy limit as well. Split oversized documents before uploading. Raising Tika's default Compose memory limit of `1g` only helps when extraction runs out of memory after upload.

## Chat attachments

The chat upload interface allows up to 10 files of up to 100 MiB each, subject to the request limits above. The server applies stricter limits when preparing text for a model request.

| Limit for one message | Server behavior |
|---|---|
| 8 distinct attachments | Additional file IDs cause the request to fail. |
| 12,000,000 bytes per file | A larger attachment can upload successfully and still fail extraction for chat. |
| 16,000 characters per file | The server takes a prefix of the extracted text. |
| 48,000 characters in total | Files use the remaining allowance in order. If none remains for another file, the request fails. |

For example, three long attachments can exhaust the text allowance before a fourth is processed. Split the request or use [a collection](/user-guide/knowledge/) to search across larger documents. These limits apply to direct chat attachments.

## File storage

Uploaded files are stored in the `uploads` Docker volume at `/app/data/uploads` inside the container. Include this volume in your backup procedures (see [Backup](/administration/backup/)).

## Next steps

- [Model Providers](/configuration/model-providers/) — register a model for chat
- [Backup](/administration/backup/) — back up uploaded files
