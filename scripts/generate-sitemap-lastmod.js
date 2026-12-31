import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { posix } from "node:path";

const root = "src/content/docs";
const output = "src/content/_sitemap-lastmod.json";
rmSync(output, { force: true });

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

if (git("rev-parse", "--is-shallow-repository") !== "false") {
  throw new Error("Sitemap requires full history. Run git fetch --unshallow first.");
}

function timestamp(file, ...filters) {
  const value = git("log", "-1", "--format=%ct", ...filters, "HEAD", "--", file);
  if (!value && filters.length) return 0;
  const time = Number(value) * 1000;
  if (!time || time > Date.now()) throw new Error("Missing or future Git date for " + file);
  return time;
}

// Include changes to the body of a JSON-LD block, even when its opening
// tag is unchanged. Exclude the consent and analytics scripts.
function structuredDataDate(file) {
  let newer;
  for (const line of git("log", "--format=%H %ct", "HEAD", "--", file).split("\n")) {
    if (!line) return 0;
    const [rev, time] = line.split(" ");
    const data =
      git("show", rev + ":" + file)
        .match(/<script\b[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi)
        ?.join("") ?? "";
    if (newer && newer.data !== data) return newer.time;
    newer = { data, time: Number(time) * 1000 };
  }
  return newer?.data ? newer.time : 0;
}

// Only global search metadata counts here. Navigation, analytics, styles and
// the sitemap integration itself must not reset dates across the site.
const metadata = Math.max(
  timestamp(
    "astro.config.ts",
    "-G",
    "^(const site =| +title:| +property:| +content:)|application/ld\\+json",
  ),
  timestamp("src/components/Head.astro", "-G", "<(meta|title)|canonical|application/ld\\+json"),
  structuredDataDate("src/components/Head.astro"),
  timestamp("public/og-default.png"),
);

// A shared component can affect a subset of pages. Explicitly scope material
// changes outside the Markdown files with a commit trailer (see deploy/README).
const impact = new Map();
for (const line of git(
  "log",
  "--format=%ct %(trailers:key=Sitemap-Impact,valueonly,separator=%x20)",
  "--grep=^Sitemap-Impact:",
  "HEAD",
).split("\n")) {
  const [epoch, ...paths] = line.trim().split(/\s+/);
  for (const path of paths) {
    if (path !== "*" && !/^\/[a-z0-9/-]+\/$/.test(path))
      throw new Error("Invalid Sitemap-Impact path: " + path);
    impact.set(path, Math.max(impact.get(path) ?? 0, Number(epoch) * 1000));
  }
}

const dates = {};
for (const name of readdirSync(root, { recursive: true }).sort()) {
  if (!/\.mdx?$/.test(name)) continue;
  const file = posix.join(root, name.replaceAll("\\", "/"));
  const slug = "/" + name.replaceAll("\\", "/").replace(/(\/index)?\.mdx?$/, "") + "/";
  if (dates[slug]) throw new Error("Duplicate sitemap route " + slug);
  const sources = new Set([file]);
  // Follow local content imports in MDX, including nested shared components.
  for (const source of sources) {
    if (git("rev-parse", "HEAD:" + source) !== git("hash-object", source)) {
      throw new Error("Commit changes before building the sitemap: " + source);
    }
    if (!/\.(mdx|astro|[jt]sx?)$/.test(source)) continue;
    const content = readFileSync(source, "utf8").replace(/^```[^]*?^```/gm, "");
    for (const [, path] of content.matchAll(/^import\s+.+?\s+from\s+['"](\.[^'"]+)['"]/gm)) {
      if (!/\.css$/.test(path)) sources.add(posix.join(posix.dirname(source), path));
    }
  }
  const last = Math.max(
    metadata,
    impact.get("*") ?? 0,
    impact.get(slug) ?? 0,
    ...Array.from(sources, (source) => timestamp(source)),
  );
  if (last > Date.now()) throw new Error("Future sitemap date for " + slug);
  dates[slug] = new Date(last).toISOString();
}
if (!Object.keys(dates).length) throw new Error("No documentation sources found");
writeFileSync(output, JSON.stringify(dates, null, 2) + "\n");
console.log("Sitemap dates from Git:", Object.keys(dates).length);
