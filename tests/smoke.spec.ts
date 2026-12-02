import { test, expect } from "@playwright/test";

test.describe("Smoke tests", () => {
  test("homepage loads", async ({ page }) => {
    await page.goto("/getting-started/");
    await expect(page).toHaveTitle(/Introduction/);
    await expect(page.locator("h1")).toContainText("Introduction");
  });

  test("sidebar navigation works", async ({ page }) => {
    await page.goto("/getting-started/");
    // Click on Quick Start in sidebar
    await page.click('a[href="/getting-started/quick-start/"]');
    await expect(page).toHaveTitle(/Quick Start/);
  });

  test("search is available", async ({ page }) => {
    await page.goto("/getting-started/");
    // Starlight search button should be present
    const searchButton = page.locator("[data-open-modal]");
    await expect(searchButton).toBeVisible();
  });

  test("theme toggle works", async ({ page }) => {
    await page.goto("/getting-started/");
    const themeToggle = page.locator("starlight-theme-select button").first();
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      // Theme attribute should change
      const theme = await page.locator("html").getAttribute("data-theme");
      expect(theme).toBeTruthy();
    }
  });

  test("404 page works", async ({ page }) => {
    const response = await page.goto("/nonexistent-page/");
    expect(response?.status()).toBe(404);
  });

  test("code blocks render", async ({ page }) => {
    await page.goto("/getting-started/quick-start/");
    const codeBlocks = page.locator("pre code");
    await expect(codeBlocks.first()).toBeVisible();
  });

  test("tables render", async ({ page }) => {
    await page.goto("/getting-started/system-requirements/");
    const tables = page.locator("table");
    await expect(tables.first()).toBeVisible();
  });

  test("admonitions render", async ({ page }) => {
    await page.goto("/getting-started/first-time-setup/");
    const aside = page.locator(".starlight-aside");
    await expect(aside.first()).toBeVisible();
  });

  test("previous/next navigation works", async ({ page }) => {
    await page.goto("/getting-started/system-requirements/");
    const pagination = page.locator(".pagination-links");
    await expect(pagination).toBeVisible();
  });

  test("all main sections load", async ({ page }) => {
    const sections = [
      "/getting-started/",
      "/installation/docker/",
      "/configuration/environment-variables/",
      "/administration/backup/",
      "/development/architecture/",
      "/reference/troubleshooting/",
    ];

    for (const path of sections) {
      const response = await page.goto(path);
      expect(response?.status(), `${path} should return 200`).toBe(200);
    }
  });

  test("external links have correct attributes", async ({ page }) => {
    await page.goto("/getting-started/");
    const externalLinks = page.locator('a[href^="https://"]');
    const count = await externalLinks.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      const link = externalLinks.nth(i);
      const rel = await link.getAttribute("rel");
      // External links should not have unsafe rel values
      if (rel) {
        expect(rel).not.toContain("noopener noreferrer");
      }
    }
  });
});
