---
title: Sharing
description: Review a public snapshot, control its lifetime and replace or revoke a shared link.
---

## Publish a snapshot

Anyone with the link can read the snapshot without signing in. Finish generation and any running tasks first. As the conversation owner, open the conversation menu and choose **Share**.

1. Review the active branch, title, reactions, code and partial replies. Omit confidential material. Private citation targets can remain restricted even when an answer quotes them.
2. Decide whether to include Canvas. This publishes associated source as plain text. Leave the lifetime blank for the workspace default or enter whole hours.
3. Choose **Review publication** and read the proposed public content. **Cancel** leaves it unpublished. Choose **Confirm publication** and then **Copy** to distribute the link.
4. Open the link in a signed-out browser and check what the recipient can read.

## Manage an existing link

Later edits and messages stay private until you publish an update. Reopen **Share** to manage the one snapshot for this conversation.

| Action | Result |
|---|---|
| **Update snapshot** | Review the changes, then choose **Confirm update**. The address and expiry stay the same. |
| **Extend link** | Adds time without changing the content. |
| **Replace link** | Invalidates the old address immediately and preserves the current deadline. |
| **Revoke link** | Ends future access. Copies already delivered cannot be recalled. |

If the review is stale, review again. A failed update leaves the previous snapshot in place. To withdraw sensitive material immediately, revoke the link and verify it no longer opens.

## If publication fails

For an answer with recorded document dependencies, the server checks current access and ownership of the collection and uploaded file. Permission to search another member’s collection alone does not authorize publishing the result. A withdrawn document version can also make an existing snapshot unavailable.

A snapshot can contain up to 500 active user and assistant messages and 32 Canvas items. The combined limit is 5,500 rows including reactions and 2 MiB of serialized public data. If you exceed a limit, try omitting Canvas or publish a shorter conversation after reviewing it. The server rejects an oversized snapshot in full.

## Workspace policy

Administrators can open **Settings → Admin → Public sharing** to set the default lifetime or disable sharing. The initial default is 168 hours. Use 1 to 8,760 whole hours. An extension cannot push the remaining lifetime beyond 8,760 hours. Disabling ends existing publications. Owners must publish again after re-enabling. See [Recovery](/administration/recovery/) before restoring a backup that may contain withdrawn links.
