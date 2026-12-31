import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sax from "sax";

const site = "https://docs.nyravio.com";
const origin = process.argv[2];
if (origin) {
  // HTTP checks run against an independently built image or the published site.
  // Derive the expected dates from this checkout, never from the server.
  assert.equal(new URL(origin).origin, origin, "Supply an origin without a trailing slash");
  await import("./generate-sitemap-lastmod.js");
}
const dates = JSON.parse(readFileSync("src/content/_sitemap-lastmod.json", "utf8"));
const expected = new Map(Object.entries(dates).map(([path, date]) => [site + path, date]));
assert(expected.size > 0, "Empty sitemap manifest");
if (!origin) {
  const htmlPages = readdirSync("dist", { recursive: true })
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => name.endsWith("/index.html") && name !== "404/index.html")
    .map((name) => site + "/" + name.slice(0, -"index.html".length));
  assert.deepEqual(
    new Set(htmlPages),
    new Set(expected.keys()),
    "Built pages differ from sitemap manifest",
  );
}

async function read(path) {
  if (!origin)
    return readFileSync(join("dist", path, path.endsWith("/") ? "index.html" : ""), "utf8");
  const response = await fetch(origin + path, {
    redirect: "manual",
    signal: globalThis.AbortSignal.timeout(15000),
  });
  assert.equal(response.status, 200, path + " must return 200 without redirects");
  return response.text();
}

// Parse only the sitemap elements we publish. Reject malformed XML, duplicate
// fields and missing values instead of treating partial matches as success.
function entries(xml, root, tag) {
  const rows = [];
  const parser = sax.parser(true);
  const stack = [];
  let row;
  parser.ondoctype = () => assert.fail("Unexpected DOCTYPE");
  parser.onopentag = ({ name, attributes }) => {
    if (!stack.length) {
      assert.equal(name, root);
      assert.equal(attributes.xmlns, "http://www.sitemaps.org/schemas/sitemap/0.9");
    } else if (stack.length === 1) {
      assert.equal(name, tag);
      row = {};
      rows.push(row);
    } else {
      assert(
        stack.length === 2 && ["loc", "lastmod"].includes(name),
        "Unexpected XML element " + name,
      );
      assert(!(name in row), "Duplicate " + name);
      row[name] = "";
    }
    stack.push(name);
  };
  parser.ontext = parser.oncdata = (text) => {
    if (stack.length === 3) row[stack.at(-1)] += text;
    else assert(!text.trim(), "Unexpected XML text");
  };
  parser.onclosetag = () => stack.pop();
  parser.write(xml).close();
  assert(rows.length, "Empty " + root);
  return rows;
}

const robots = await read("/robots.txt");
assert.deepEqual(
  Array.from(robots.matchAll(/^Sitemap:[ \t]*(\S+)/gim), (m) => m[1]),
  [site + "/sitemap-index.xml"],
);
const maps = entries(await read("/sitemap-index.xml"), "sitemapindex", "sitemap");
const seen = new Set();
for (const [i, map] of maps.entries()) {
  const path = "/sitemap-" + i + ".xml";
  assert.equal(map.loc, site + path);
  const pages = entries(await read(path), "urlset", "url");
  let newest = "";
  for (const { loc, lastmod } of pages) {
    assert(expected.has(loc), "Unexpected sitemap URL " + loc);
    assert(!seen.has(loc), "Duplicate URL " + loc);
    seen.add(loc);
    // The generator emits the UTC subset of W3C Datetime. Round-trip to
    // reject invalid calendar dates that Date.parse would silently normalize.
    assert(lastmod && Number.isFinite(Date.parse(lastmod)), "Missing or invalid lastmod " + loc);
    assert.equal(new Date(lastmod).toISOString(), lastmod, loc);
    assert(Date.parse(lastmod) <= Date.now(), "Future lastmod " + loc);
    assert.equal(lastmod, expected.get(loc), "Git date mismatch " + loc);
    if (lastmod > newest) newest = lastmod;
  }
  assert.equal(map.lastmod, newest, "Wrong sitemap index timestamp for " + path);
}
assert.deepEqual(seen, new Set(expected.keys()), "Missing documentation URLs");

for (const loc of seen) {
  const html = await read(new URL(loc).pathname);
  const links = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
  assert.equal(links.length, 1, "Expected one canonical " + loc);
  assert.equal(links[0][0].match(/\bhref=["']([^"']+)["']/i)?.[1], loc);
  assert(
    !/<meta\b[^>]*(?:http-equiv=["']refresh|name=["']robots["'][^>]*noindex)/i.test(html),
    "Redirect or noindex " + loc,
  );
}
console.log(
  "Sitemap OK:",
  seen.size,
  "canonical URLs with exact Git dates,",
  maps.length,
  "child sitemap(s)",
);
