---
title: Reverse Proxy & HTTPS
description: Configure HTTPS access to Nyravio using a reverse proxy.
---

Nyravio's application server handles HTTP on port 8080. For production deployments, place a reverse proxy in front to provide HTTPS termination, compression, and security headers.

## General requirements

Any reverse proxy that supports HTTP upstream, TLS termination, and SSE passthrough will work. Nyravio uses Server-Sent Events (SSE) for streaming — your proxy must support long-lived HTTP connections.

Key proxy configuration requirements:

- **TLS termination** with valid certificates
- **HTTP/1.1 upstream** to `http://nyravio:8080`
- **SSE support** — do not buffer responses for SSE endpoints
- **Timeouts** — set read timeout ≥ 300s for streaming endpoints
- **Headers** — forward `Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`

## Configure the application

Keep the browser UI and API on one HTTPS origin. When a trusted proxy terminates TLS and sends HTTP upstream, merge this setting into the existing service in `compose.yaml`. Setting it only in `.env` does not pass it through the default Compose file.

```yaml
services:
  nyravio:
    environment:
      SERVER_FORWARD_HEADERS_STRATEGY: native
```

Recreate the application container. Restrict the [upstream port](/installation/production-deployment/#port-binding) to the proxy, overwrite client-supplied forwarding headers and preserve the public host. Ensure Tomcat trusts the proxy address. Origin validation compares the browser origin with the scheme, hostname and port seen by the servlet.

## Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name nyravio.example.com;

    ssl_certificate     /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-Port $server_port;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;

        # SSE support — disable buffering
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
    }
}
```

## Caddy

```text
nyravio.example.com {
    reverse_proxy 127.0.0.1:8080
}
```

Caddy automatically provisions TLS certificates via Let's Encrypt.

## Traefik

Using Docker labels with Traefik v2/v3:

```yaml
services:
  nyravio:
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.nyravio.rule=Host(`nyravio.example.com`)"
      - "traefik.http.routers.nyravio.entrypoints=websecure"
      - "traefik.http.routers.nyravio.tls.certresolver=letsencrypt"
      - "traefik.http.services.nyravio.loadbalancer.server.port=8080"
    networks:
      - default
      - traefik

networks:
  traefik:
    external: true
```

Adjust `entrypoints`, `certresolver`, and network name to match your Traefik configuration.

## Shared content

Disable proxy caching for shared pages and API responses. Keep sensitive headers and response bodies out of request logs. Review [public sharing](/user-guide/sharing/) before enabling external access.

## Verifying HTTPS

After configuring your reverse proxy:

```bash
# Check TLS
curl -fsS https://nyravio.example.com/health/ready
```

Sign in through the public address, send a short message and check that the reply streams. For a 403 with `Origin validation failed`, compare the public scheme, host and port with the values passed to the application. Check that the running container received the setting above.

## Common issues

### SSE streaming not working

Ensure your proxy does not buffer responses. For Nginx, set `proxy_buffering off` on the relevant location block. For cloud load balancers, check if response buffering can be disabled.

### Timeouts on long conversations

Increase the proxy read timeout. AI model responses can take 30 seconds or more. Set the proxy read timeout to at least 300 seconds.

### Mixed content warnings

Ensure `X-Forwarded-Proto: https` is forwarded to the application. The application uses this header to generate correct URLs.
