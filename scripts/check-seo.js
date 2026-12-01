/**
 * Validates basic SEO requirements in built HTML.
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

let issues = 0;

for (const file of findHtmlFiles(distDir)) {
  const html = readFileSync(file, "utf-8");
  const relFile = file.slice(distDir.length);
  // Skip root redirect page — it only has a meta refresh
  if (relFile === "/index.html") continue;

  const is404 = relFile === "/404.html" || relFile.endsWith("/404/index.html");

  // 404 page: must have noindex
  if (is404) {
    if (!/name="robots"\s+content="[^"]*noindex/i.test(html)) {
      console.error(`  MISSING NOINDEX: ${relFile} (404 page must not be indexed)`);
      issues++;
    }
    continue;
  }

  // Check <title>
  if (!/<title>[^<]+<\/title>/.test(html)) {
    console.error(`  MISSING TITLE: ${relFile}`);
    issues++;
  }

  // Check meta description
  if (
    !/<meta\s+name="description"\s+content="[^"]+"/i.test(html) &&
    !/<meta\s+content="[^"]+"\s+name="description"/i.test(html)
  ) {
    console.error(`  MISSING META DESCRIPTION: ${relFile}`);
    issues++;
  }

  // Check canonical
  if (!/<link\s+[^>]*rel="canonical"/i.test(html)) {
    console.error(`  MISSING CANONICAL: ${relFile}`);
    issues++;
  }

  // Check lang attribute
  if (!/<html[^>]*lang="/i.test(html)) {
    console.error(`  MISSING LANG: ${relFile}`);
    issues++;
  }

  // Check h1 (should have exactly one)
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count === 0) {
    console.error(`  MISSING H1: ${relFile}`);
    issues++;
  }

  // Check og:image
  if (!/property="og:image"\s+content="[^"]+"/i.test(html)) {
    console.error(`  MISSING OG:IMAGE: ${relFile}`);
    issues++;
  }
}

// Check sitemap exists
if (!existsSync(join(distDir, "sitemap-index.xml"))) {
  console.error("  MISSING: sitemap-index.xml");
  issues++;
}

// Check robots.txt
if (!existsSync(join(distDir, "robots.txt"))) {
  // Starlight may not generate robots.txt by default — just warn
  console.warn("  WARNING: robots.txt not found (consider adding to public/)");
}

if (issues > 0) {
  console.error(`\n${issues} SEO issue(s) found.`);
  process.exit(1);
} else {
  console.log("SEO check passed.");
}
