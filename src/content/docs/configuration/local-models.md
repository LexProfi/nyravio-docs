---
title: Local Models
description: Run AI models locally with Ollama and connect them to Nyravio.
---

Use a reachable Ollama server for local inference. Check any separately configured tools, embedding providers and web search services before sending sensitive material.

## Prerequisites

- [Ollama](https://ollama.com) installed on your host machine or a reachable server
- Sufficient hardware for your chosen models (varies by model size)
- Network connectivity between Nyravio and the Ollama server

## Installing Ollama

Follow the [official Ollama installation guide](https://ollama.com/download) for your platform.

After installation, pull a model:

```bash
# Example: pull a small, capable model
ollama pull llama3.2

# List available models
ollama list
```

## Connecting from Docker

Use the server root in the [provider form](/configuration/model-providers/). For an Ollama service on the same private Docker network, use its service name, for example `http://ollama:11434`. For a host service reachable from Docker, try `http://host.docker.internal:11434`. On Linux you may need this entry under the application service.

```yaml
services:
  nyravio:
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

Check that Ollama listens on an interface reachable from the container. Restrict access to trusted clients. Test the connection from Nyravio after recreating the container.

### From localhost

If Nyravio and Ollama run on the same machine without Docker:

- Base URL: `http://localhost:11434`

## Register an installed model

In **Model Management → Add model**, choose your Local connection. For native Ollama, select **Ollama native API** and **Browse models**. For an OpenAI-compatible gateway leave the native option clear. Browsing lists installed models without downloading them. Enter the full tagged ID manually if needed.

The native browser lists installed models through `/api/tags`. The Local adapter sends chat requests to `/v1/chat/completions`. A server or proxy that exposes only the discovery endpoint can list models successfully and still fail on the first message.

Compare the detected context window with the running context. **Use running context** copies the reported value into the draft. Review limits again if the model or connection changes. Finish [registering the model](/configuration/model-providers/#register-a-chat-model).

A running context of 4,096 tokens can be smaller than the model’s advertised capacity. With a 512-token output reserve, 3,584 tokens remain for instructions, messages and tools. Recheck the registration after changing the server’s context configuration.

## Troubleshooting

### Connection refused

Verify Ollama is running:

```bash
curl http://localhost:11434/api/tags
```

### Models not appearing

After connecting the provider, verify that models are pulled and available:

```bash
ollama list
```

### Slow responses

- Check if the model is using GPU acceleration: `ollama ps`
- Consider a smaller model for faster responses
- Ensure sufficient RAM to avoid swapping

## Next steps

- [Model Providers](/configuration/model-providers/) — cloud provider configuration
- [System Requirements](/getting-started/system-requirements/) — hardware recommendations
