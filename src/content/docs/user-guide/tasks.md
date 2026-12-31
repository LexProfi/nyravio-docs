---
title: Tasks & Agent Mode
description: Request agent execution from a chat client and inspect progress, tool calls and cancellation.
---

## Start from a chat client

Agent execution starts with a chat completion request. **Task History** lists existing work. If you use an API client with an authenticated streaming request to `POST /api/chat/completions`, add the following field to your existing JSON body alongside the model and messages.

```json
{
  "auxiliary_fields": {
    "agent_mode": "true"
  }
}
```

Merge the flag with any existing auxiliary fields. Use a model you can access and a bounded request such as “Review these notes and list unresolved questions.” The server must have agent execution enabled. For work requiring external actions, check [tool capabilities and approvals](/user-guide/tools/) first.

## Execution limits

The default agent limits are 25 iterations, 50 tool calls and 300 seconds of elapsed time. The effective settings can differ by workspace. A single task can reach a limit before all requested work is complete.

**Settings → Admin → Background Tasks** controls separate work such as title generation. Changing its task model or sync timeout does not change the limits for an agent request.

## Inspect a task

Open `/tasks` on your Nyravio instance. Filter **Task History** by state and open the matching task. Compare the model, iteration count and tool call count with the request. Review the individual steps before treating the task as complete.

## Stop or retry

Choose **Cancel task** while the task is active. Check its final state and review completed steps. Cancellation cannot roll back external changes. If a task failed after submitting an action, check the destination before requesting another run.
