/**
 * Injects SHA-256 hashes of inline scripts into deploy/Caddyfile's CSP header.
 *
 * Astro inlines small scripts as <script> in the HTML output.
 * CSP `script-src 'self'` blocks inline scripts — hashes allow them without
 * resorting to 'unsafe-inline'.
 *
 * Run after `npm run build` (called automatically in Dockerfile).
 */

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";

const distDir = resolve(import.meta.dirname, "../dist");
const caddyfile = resolve(import.meta.dirname, "../deploy/Caddyfile");

const hashes = new Set();

function extractInlineScripts(html) {
  const regex = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1];
    const content = match[2]; // No trim — CSP hash must match exact content
    if (content && !attrs.includes("ld+json")) {
      const hash = createHash("sha256").update(content).digest("base64");
      hashes.add(`'sha256-${hash}'`);
    }
  }
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) {
      extractInlineScripts(readFileSync(full, "utf-8"));
    }
  }
}

walk(distDir);

if (hashes.size === 0) {
  console.log("No inline scripts found — CSP unchanged");
  process.exit(0);
}

const hashStr = [...hashes].sort().join(" ");
let content = readFileSync(caddyfile, "utf-8");

if (!content.includes("script-src 'self'")) {
  console.error("Could not find script-src 'self' in Caddyfile");
  process.exit(1);
}

content = content.replace("script-src 'self'", `script-src 'self' ${hashStr}`);

writeFileSync(caddyfile, content);
console.log(`CSP updated with ${hashes.size} inline script hash(es)`);
