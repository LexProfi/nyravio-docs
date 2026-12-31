/**
 * Generates per-page lastmod dates from Git history for sitemap.
 *
 * For each Markdown file in src/content/docs/, extracts the committer date
 * of its last commit and writes a JSON map (URL path → ISO date) to
 * src/content/_sitemap-lastmod.json.
 *
 * The JSON is consumed by the sitemap serialize callback in astro.config.ts.
 *
 * When Git history is unavailable (e.g. inside Docker where .git is excluded),
 * the script exits silently with code 0 — the build proceeds without lastmod.
 */

import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve, relative, basename, dirname } from "node:path";
import { readdirSync, statSync } from "node:fs";

const docsDir = resolve("src/content/docs");
const outFile = resolve("src/content/_sitemap-lastmod.json");

// Check if Git is available
try {
  execSync("git rev-parse --git-dir", { stdio: "ignore" });
} catch {
  console.log("Git history unavailable — skipping sitemap lastmod generation.");
  process.exit(0);
}

function findMarkdownFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...findMarkdownFiles(full));
    } else if (/\.(md|mdx)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

function fileToSlug(filePath) {
  const rel = relative(docsDir, filePath);
  // Remove extension
  const withoutExt = rel.replace(/\.(md|mdx)$/, "");
  // index files → directory slug
  if (basename(withoutExt) === "index") {
    return "/" + dirname(withoutExt).replace(/\\/g, "/") + "/";
  }
  return "/" + withoutExt.replace(/\\/g, "/") + "/";
}

const files = findMarkdownFiles(docsDir);
const lastmodMap = {};
let count = 0;

for (const file of files) {
  try {
    const date = execSync(`git log --follow -1 --format=%cI -- "${file}"`, {
      encoding: "utf-8",
    }).trim();
    // New pages have no commit date during local verification.
    lastmodMap[fileToSlug(file)] = date || statSync(file).mtime.toISOString();
    count++;
  } catch {
    // Skip files with no Git history
  }
}

writeFileSync(outFile, JSON.stringify(lastmodMap, null, 2) + "\n");
console.log(`Sitemap lastmod: ${count} pages → ${relative(process.cwd(), outFile)}`);
