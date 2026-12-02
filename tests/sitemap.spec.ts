import { test, expect } from "@playwright/test";

test.describe("Sitemap", () => {
  test("sitemap-index.xml is accessible", async ({ request }) => {
    const response = await request.get("/sitemap-index.xml");
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain("sitemap-0.xml");
  });

  test("sitemap-0.xml contains URLs with lastmod", async ({ request }) => {
    const response = await request.get("/sitemap-0.xml");
    expect(response.status()).toBe(200);
    const body = await response.text();

    // All URLs must be absolute
    const locs = body.match(/<loc>([^<]+)<\/loc>/g) || [];
    expect(locs.length).toBeGreaterThanOrEqual(20);

    for (const loc of locs) {
      const url = loc.replace(/<\/?loc>/g, "");
      expect(url).toMatch(/^https:\/\/docs\.nyravio\.com\//);
      expect(url).toMatch(/\/$/);
    }

    // Every URL block has lastmod
    const urlBlocks = body.match(/<url>[\s\S]*?<\/url>/g) || [];
    for (const block of urlBlocks) {
      expect(block).toContain("<lastmod>");
    }
  });

  test("sitemap does not include 404 page", async ({ request }) => {
    const response = await request.get("/sitemap-0.xml");
    const body = await response.text();
    expect(body).not.toContain("/404");
  });

  test("sitemap URLs match actual pages", async ({ request }) => {
    const response = await request.get("/sitemap-0.xml");
    const body = await response.text();
    const locs = (body.match(/<loc>([^<]+)<\/loc>/g) || []).map((m: string) =>
      m.replace(/<\/?loc>/g, "").replace("https://docs.nyravio.com", ""),
    );

    // Spot-check key pages exist in sitemap
    expect(locs).toContain("/getting-started/");
    expect(locs).toContain("/installation/docker/");
    expect(locs).toContain("/configuration/environment-variables/");
    expect(locs).toContain("/reference/troubleshooting/");
  });
});
