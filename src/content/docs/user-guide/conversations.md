---
title: Conversations
description: Choose a model, check the context behind a reply and handle interrupted answers.
---

## Start a conversation

Choose your personal workspace or a [project](/user-guide/projects/) before starting a new conversation. The workspace determines which project instructions and sources can be used.

1. Start a conversation from the sidebar. Open the model picker and search by display name or base model ID.
2. Select a model. If the list is empty, ask an administrator to [register a model](/configuration/model-providers/#register-a-chat-model) and check its visibility.
3. Send a short request such as “Give me three agenda items for a project kickoff.” Wait for generation to finish before reviewing the answer.
4. Return to the conversation from the sidebar to continue. To choose a personal default, use **Set as default model** in the model picker. Under **Settings → Chat → Model selection**, turn off **Auto-routing** to see the current personal default. Choose **Clear** to return to the workspace default.

## Attach a file or search earlier chats

Wait until your attachment is ready before sending it. You can send a ready file on its own. When asking about a specific section, attach just that section if possible. A successful upload can still exceed the [chat extraction limits](/configuration/document-processing/#chat-attachments).

For questions about earlier chats, review **Settings → Tools → Allow conversation search**. This opt-in is off by default. When available, the model can search your other non-archived conversations in the same project. Outside a project, only your other unassigned conversations qualify. Your provider can receive matching excerpts. Turning the setting off blocks future tool access but cannot recall text already transmitted.

## Check what informed an answer

Expand the details under a reply. The available sections depend on what happened during generation.

| Section | What to check |
|---|---|
| **Sources** | Select a citation and compare the excerpt with the [source document](/user-guide/knowledge/). Document ranges refer to extracted text. A web result may have been found without being cited. |
| **Context** | Check which documents and earlier messages reached the last request. Some material was used only in earlier calls. A permission change can make a reference unavailable. |
| **Activity** | Review individual tool outcomes. Actions can overlap, and an [approval](/user-guide/tools/#review-an-action) alone does not confirm execution. |

Open the context usage indicator to inspect **Context window** for the last call. **Reported across calls** can include the same history several times. **At least** marks a lower bound. A missing measurement is unknown.

## Handle an interruption

Copy useful text before reloading. **Stop** requests cancellation. If the answer finished before cancellation, check the saved history before retrying.

- **Keep partial** saves eligible text as an incomplete reply after the server checks it. If saving fails, check the active branch. If you already drafted the next message, send it separately when ready.
- **Discard** removes the local fragment. Neither choice reverses an external action or publishes an unfinished Canvas artifact.
- In **Activity**, an outcome marked **After saved text** arrived after the retained fragment. If the outcome is unknown, check the destination before repeating the action.

Review the active branch before [sharing a snapshot](/user-guide/sharing/). Partial answers can be included.
