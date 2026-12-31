---
title: Knowledge & Collections
description: Upload a document, check ingestion and verify the excerpts used in a conversation.
---

## Create a searchable collection

Start with a short document containing a distinctive fact you can verify, such as a meeting date. Use information you are allowed to send to the selected model.

1. Open **Collections → New Collection**. Give it a name that describes the material and save it.
2. Open the enabled collection. Drop the file into the upload area or use the file picker. A read-only collection has no upload control.
3. Wait for ingestion to finish. If it fails, check [document processing](/configuration/document-processing/) and use **Retry ingestion** after correcting the cause.
4. Expand the file details and check **Parse status** and **Ingest status**. When indexing finishes, enter your query in the collection search box and press Enter. Compare the result with the original document.

If the interface reports **Some search results may be missing**, only part of the search succeeded. **Search is temporarily unavailable** means the search could not complete. Neither message establishes that the document contains no matching text.

## Use the collection in chat

Open a conversation in the intended workspace. Expand the knowledge sources list and check the collection name and scope. Ask a specific question about the document. Open any returned citations and compare the excerpt with the source before acting on the answer.

If search works in the collection but chat lacks access, check the active project and [collection permissions](/user-guide/projects/#share-a-collection). If neither works, check ingestion status and embedding availability.

## Choose who can use the data

Keep personal files in a personal collection. For shared material, create a dedicated collection so that future uploads have the intended audience. Administrators manage organization collections under **Settings → Admin → Knowledge Base**. Review [sharing](/user-guide/sharing/) separately before publishing text derived from a document.
