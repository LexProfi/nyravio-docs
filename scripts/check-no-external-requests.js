/**
 * Verifies that built HTML files do not reference external resources.
 * Exceptions: GitHub links, nyravio.com links (href only, not src/resource loads).
 */

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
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

// Resource-loading attributes (not href which is navigation)
const resourcePatterns = [
  /src="(https?:\/\/[^"]+)"/g,
  /srcset="([^"]*https?:\/\/[^"]+)"/g,
  /@import\s+url\(["']?(https?:\/\/[^"')]+)/g,
  /url\(["']?(https?:\/\/[^"')]+)/g,
];

let violations = 0;

for (const file of findHtmlFiles(distDir)) {
  const html = readFileSync(file, "utf-8");
  const relFile = file.slice(distDir.length);

  for (const pattern of resourcePatterns) {
    let match;
    pattern.lastIndex = 0;
    while ((match = pattern.exec(html)) !== null) {
      const url = match[1];
      console.error(`  EXTERNAL RESOURCE: ${relFile} loads ${url}`);
      violations++;
    }
  }
}

if (violations > 0) {
  console.error(
    `\n${violations} external resource(s) found. All resources must be served locally.`,
  );
  process.exit(1);
} else {
  console.log("External request check passed. No external resource loads detected.");
}
