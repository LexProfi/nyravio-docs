import { test, expect } from "@playwright/test";

test("llms.txt covers each canonical guide once and leads with deployment facts", async ({
  request,
}) => {
  const response = await request.get("/llms.txt");
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toMatch(/^text\/plain/i);
  const index = await response.text();
  expect(index.split("\n")[2]).toMatch(/Java 21.*Spring Boot.*PostgreSQL/);
  expect(index).toContain("## Monitoring, upgrades and recovery");
  expect(index).toContain("## Model connections");
  expect(Buffer.byteLength(index)).toBeLessThan(10240);
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  const canonical = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
  const links = Array.from(
    index.matchAll(/^- \[[^\]]+\]\((https:\/\/docs\.nyravio\.com\/[^)]+)\): \S.+$/gm),
    (m) => m[1],
  );
  expect(links.sort()).toEqual(canonical.sort());
  for (const url of links) {
    const page = await request.get(new URL(url).pathname, { maxRedirects: 0 });
    expect(page.status(), url).toBe(200);
  }
});
