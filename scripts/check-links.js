/**
 * Validates internal links in built HTML files.
 * Run after `npm run build`.
 */

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const distDir = resolve("dist");

if (!existsSync(distDir)) {
  console.error("Error: dist/ not found. Run `npm run build` first.");
  process.exit(1);
}

function findHtmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...findHtmlFiles(full));
    } else if (entry.endsWith(".html")) {
      files.push(full);
    }
  }
  return files;
}

const htmlFiles = findHtmlFiles(distDir);
const existingPaths = new Set();

// Build set of available paths
for (const file of htmlFiles) {
  const rel = file.slice(distDir.length);
  existingPaths.add(rel);
  // Also add the directory path for index.html files
  if (rel.endsWith("/index.html")) {
    existingPaths.add(rel.replace("/index.html", "/"));
    existingPaths.add(rel.replace("/index.html", ""));
  }
}

// Also add known static assets
for (const entry of readdirSync(distDir)) {
  const full = join(distDir, entry);
  if (!statSync(full).isDirectory()) {
    existingPaths.add("/" + entry);
  }
}

let broken = 0;
const hrefRegex = /href="([^"]*?)"/g;

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf-8");
  const relFile = file.slice(distDir.length);
  let match;

  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];

    // Skip external links, anchors, mailto, tel, javascript
    if (
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:") ||
      href.startsWith("data:")
    ) {
      continue;
    }

    // Resolve relative path
    let resolved = href.split("#")[0].split("?")[0];
    if (!resolved) continue;

    // Check if the target exists
    const targetHtml = join(distDir, resolved, "index.html");
    const targetDirect = join(distDir, resolved);

    if (!existsSync(targetHtml) && !existsSync(targetDirect) && !existingPaths.has(resolved)) {
      console.error(`  BROKEN: ${relFile} → ${href}`);
      broken++;
    }
  }
}

if (broken > 0) {
  console.error(`\n${broken} broken link(s) found.`);
  process.exit(1);
} else {
  console.log(`Link check passed. Checked ${htmlFiles.length} HTML files.`);
}
