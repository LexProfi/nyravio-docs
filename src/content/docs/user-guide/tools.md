---
title: Tools & MCP
description: Connect a tool server, inspect discovered tools and decide whether to authorize an action.
---

## Before connecting

Ask an administrator to verify **Function calling** on the selected [model registration](/configuration/model-providers/). For saved MCP credentials, the deployment needs [MCP master keys](/configuration/environment-variables/#mcp-model-context-protocol). Personal OAuth also requires client and redirect settings.

The default MCP policy requires an HTTPS endpoint that resolves to permitted addresses. Private network access for Tika does not grant access to private MCP servers. See [MCP network policy](/administration/security/#mcp-network-policy).

Administrators configure shared servers under **Settings → Admin → Tool Servers** and control personal connections under **Personal Tool Servers**.

## Connect a personal server

1. Open **Settings → Tools → Add server** when enabled. Choose **Structured (MCP)** for an MCP server. Enter the server name and endpoint supplied by its operator. The protocol is fixed after creation. Check the destination before sending credentials.
2. Select the required authentication method. Save the server and connect OAuth if applicable.
3. Use **Verify** and review the result. Discover the available tools and check their names and purposes. Keep **Ask every time** while testing.
4. Request a harmless read operation in chat. Check which server is called and whether a result comes back.

## Review an action

Expand **Details** and check the destination and arguments. Select **Permission duration**, then use the approval button to authorize the call. Opening the menu alone grants no access.

| Choice | Scope |
|---|---|
| **Allow once** | Only the displayed call. |
| **Allow for this conversation** | The same personal tool and connection for up to 24 hours in this conversation, including calls with different inputs. |
| **Always allow** | The same tool and connection across conversations, including different inputs, until revoked or the connection changes. |

Administrator policy can limit these choices or require a fresh decision. Review **Trust preferences** under **Settings → Tools** to revoke saved or temporary access.

## Decline or stop a sequence

**Decline** rejects the current action. Letting the decision expire also prevents execution. Dependent actions cannot proceed. Choose **Cancel all** to end the sequence, including queued calls. **Stop** interrupts generation. Check [Activity](/user-guide/conversations/#handle-an-interruption) before retrying because a call already sent can still have changed external data.
