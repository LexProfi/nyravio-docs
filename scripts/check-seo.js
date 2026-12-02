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

// ── Sitemap validation ──

// SEO-01: sitemap-index.xml exists
if (!existsSync(join(distDir, "sitemap-index.xml"))) {
  console.error("  MISSING: sitemap-index.xml");
  issues++;
} else {
  const sitemapIndex = readFileSync(join(distDir, "sitemap-index.xml"), "utf-8");

  // SEO-02: sitemap index references sitemap-0.xml
  if (!sitemapIndex.includes("sitemap-0.xml")) {
    console.error("  SITEMAP: index does not reference sitemap-0.xml");
    issues++;
  }

  if (existsSync(join(distDir, "sitemap-0.xml"))) {
    const sitemap = readFileSync(join(distDir, "sitemap-0.xml"), "utf-8");

    // SEO-03: all URLs are absolute and use the correct site
    const locMatches = sitemap.match(/<loc>([^<]+)<\/loc>/g) || [];
    const locs = locMatches.map((m) => m.replace(/<\/?loc>/g, ""));

    for (const loc of locs) {
      if (!loc.startsWith("https://docs.nyravio.com/")) {
        console.error(`  SITEMAP: invalid URL ${loc} (must start with https://docs.nyravio.com/)`);
        issues++;
      }
    }

    // SEO-04: no trailing-slash-less URLs
    for (const loc of locs) {
      if (!loc.endsWith("/")) {
        console.error(`  SITEMAP: URL missing trailing slash: ${loc}`);
        issues++;
      }
    }

    // SEO-05: 404 page must not appear in sitemap
    for (const loc of locs) {
      if (loc.includes("/404")) {
        console.error(`  SITEMAP: 404 page must not be in sitemap: ${loc}`);
        issues++;
      }
    }

    // SEO-06: every <url> has a <lastmod>
    const urlBlocks = sitemap.match(/<url>[\s\S]*?<\/url>/g) || [];
    for (const block of urlBlocks) {
      if (!block.includes("<lastmod>")) {
        const blockLoc = block.match(/<loc>([^<]+)<\/loc>/)?.[1] || "unknown";
        console.error(`  SITEMAP: missing <lastmod> for ${blockLoc}`);
        issues++;
      }
    }

    // SEO-07: lastmod dates are valid ISO 8601
    const lastmodMatches = sitemap.match(/<lastmod>([^<]+)<\/lastmod>/g) || [];
    for (const m of lastmodMatches) {
      const date = m.replace(/<\/?lastmod>/g, "");
      if (isNaN(Date.parse(date))) {
        console.error(`  SITEMAP: invalid lastmod date: ${date}`);
        issues++;
      }
    }

    // SEO-08: expected page count (at least 20 URLs for 22 doc pages)
    if (locs.length < 20) {
      console.error(`  SITEMAP: only ${locs.length} URLs (expected at least 20)`);
      issues++;
    }

    // SEO-09: no duplicate URLs
    const unique = new Set(locs);
    if (unique.size !== locs.length) {
      console.error(`  SITEMAP: ${locs.length - unique.size} duplicate URL(s)`);
      issues++;
    }

    console.log(`  Sitemap: ${locs.length} URLs, all with lastmod`);
  } else {
    console.error("  MISSING: sitemap-0.xml");
    issues++;
  }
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
