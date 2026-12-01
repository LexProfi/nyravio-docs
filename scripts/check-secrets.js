/**
 * Scans source files for accidental secrets.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const patterns = [
  { name: "Private key", regex: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/i },
  { name: "AWS access key", regex: /AKIA[0-9A-Z]{16}/i },
  {
    name: "Generic secret assignment",
    regex: /(?:password|secret|token|api_key|apikey)\s*[:=]\s*["'][^"']{8,}["']/i,
  },
  { name: "Bearer token", regex: /Bearer\s+[A-Za-z0-9._~+/-]{20,}/i },
  {
    name: "Base64 secret (long)",
    regex: /(?:secret|key|password|token)\s*[:=]\s*[A-Za-z0-9+/]{40,}={0,2}/i,
  },
];

const ignoreExts = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".ico",
  ".svg",
  ".woff",
  ".woff2",
  ".ttf",
  ".eot",
  ".lock",
  ".map",
]);

const ignoreDirs = new Set([
  "node_modules",
  "dist",
  ".astro",
  ".git",
  "deploy",
  "artifacts",
  "test-results",
  "playwright-report",
]);

function scanDir(dir) {
  let found = 0;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (!ignoreDirs.has(entry)) {
        found += scanDir(full);
      }
    } else {
      if (ignoreExts.has(extname(entry))) continue;
      if (entry === "package-lock.json") continue;

      try {
        const content = readFileSync(full, "utf-8");
        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
          for (const pattern of patterns) {
            if (pattern.regex.test(lines[i])) {
              // Skip lines that are clearly documentation examples
              if (
                lines[i].includes("openssl rand") ||
                lines[i].includes("your-secure-password") ||
                lines[i].includes("DIGEST") ||
                lines[i].includes("VERSION") ||
                lines[i].includes("PREVIOUS_VERSION") ||
                lines[i].includes("NEW_VERSION") ||
                lines[i].includes("example") ||
                lines[i].includes("placeholder") ||
                lines[i].includes(".env.example")
              ) {
                continue;
              }
              console.error(`  ${pattern.name}: ${full}:${i + 1}`);
              found++;
            }
          }
        }
      } catch {
        // Skip binary files that can't be read as UTF-8
      }
    }
  }
  return found;
}

const found = scanDir(".");
if (found > 0) {
  console.error(`\n${found} potential secret(s) found.`);
  process.exit(1);
} else {
  console.log("Secret scan passed. No secrets detected.");
}
