import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

test("Git history determines lastmod across builds and scoped edits", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "docs-dates-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd });
  const put = (path, content) => writeFileSync(join(cwd, path), content);
  const map = join(cwd, "src/content/_sitemap-lastmod.json");
  const build = (dir = cwd) => {
    execFileSync(process.execPath, [resolve("scripts/generate-sitemap-lastmod.js")], {
      cwd: dir,
      stdio: "pipe",
    });
    return JSON.parse(readFileSync(map, "utf8"));
  };
  const date = (day) => "2025-01-0" + day + "T12:00:00.000Z";
  function commit(day, message) {
    git("add", "src/content/docs", "src/components", "public", "astro.config.ts");
    execFileSync(
      "git",
      [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.com",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "-qm",
        message,
      ],
      {
        cwd,
        env: { ...process.env, GIT_AUTHOR_DATE: date(day), GIT_COMMITTER_DATE: date(day) },
      },
    );
  }

  git("init", "-q");
  for (const dir of ["src/content/docs", "src/components", "public"])
    mkdirSync(join(cwd, dir), { recursive: true });
  const a = "src/content/docs/a.md";
  const b = "src/content/docs/b.mdx";
  const partial = "src/components/Note.astro";
  put("public/og-default.png", "fixture");
  put("astro.config.ts", "const site = 'https://docs.nyravio.com';");
  put(partial, "Note");
  put(a, "First");
  put(b, "import Note from '../../components/Note.astro';\n<Note />");
  commit(1, "Pages");
  const first = build();
  assert.deepEqual(build(), first);
  put(a, "---\ndescription: New description\n---\nFirst");
  commit(2, "Metadata");
  assert.deepEqual(build(), { "/a/": date(2), "/b/": date(1) });
  put(a, "First [related](/b/)");
  commit(3, "Change contextual link");
  put(partial, "Shared content changed");
  commit(4, "Component used only on B");
  put("src/components/Theme.astro", "<style>p{color:red}</style>");
  commit(5, "CSS");
  assert.deepEqual(build(), { "/a/": date(3), "/b/": date(4) });
  put("src/components/Schema.astro", "Structured data for A");
  commit(6, "Shared layout change\n\nSitemap-Impact: /a/");
  assert.deepEqual(build(), { "/a/": date(6), "/b/": date(4) });
  const head = "src/components/Head.astro";
  const schema = '<script type="application/ld+json">\n{"name":"old"}\n</script>';
  put(head, schema);
  commit(7, "Global structured data");
  put(head, schema.replace("old", "new"));
  commit(8, "Change only JSON-LD body");
  assert.deepEqual(build(), { "/a/": date(8), "/b/": date(8) });
  put(a, "Uncommitted change");
  assert.throws(() => build(), /Commit changes/);
  assert(!existsSync(map));
  git("clone", "-q", "--depth=1", "file://" + cwd, "shallow");
  assert.throws(() => build(join(cwd, "shallow")), /full history/);
});

test("reject incomplete, stale, duplicate and invalid sitemap output", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "docs-xml-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const dir of ["dist/guide", "src/content"]) mkdirSync(join(cwd, dir), { recursive: true });
  const site = "https://docs.nyravio.com";
  const date = "2025-02-01T10:00:00.000Z";
  const put = (path, text) => writeFileSync(join(cwd, path), text);
  const check = () =>
    execFileSync(process.execPath, [resolve("scripts/check-sitemap.js")], { cwd, stdio: "pipe" });
  const ns = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  const url = `<url><loc>${site}/guide/</loc><lastmod>${date}</lastmod></url>`;
  const xml = `<urlset ${ns}>${url}</urlset>`;
  const map = "dist/sitemap-0.xml";
  put("src/content/_sitemap-lastmod.json", JSON.stringify({ "/guide/": date }));
  put("dist/robots.txt", "Sitemap: " + site + "/sitemap-index.xml");
  put(
    "dist/sitemap-index.xml",
    `<sitemapindex ${ns}><sitemap><loc>${site}/sitemap-0.xml</loc><lastmod>${date}</lastmod></sitemap></sitemapindex>`,
  );
  put("dist/guide/index.html", `<link rel="canonical" href="${site}/guide/">`);
  put(map, xml);
  check();
  for (const invalid of [
    "",
    url + url,
    url.replace(date, ""),
    url.replace(date, "2025-02-30T10:00:00.000Z"),
    url.replace(date, "2999-02-01T10:00:00.000Z"),
    url.replace(date, "2024-01-01T00:00:00.000Z"),
  ]) {
    put(map, xml.replace(url, invalid));
    assert.throws(check);
  }
  put(map, xml);
  put("dist/guide/index.html", `<link rel="canonical" href="${site}/other/">`);
  assert.throws(check, /Expected values/);
});
