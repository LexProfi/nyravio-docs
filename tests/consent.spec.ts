import { test, expect } from "@playwright/test";

test.describe("Consent banner", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/getting-started/");
    await page.evaluate(() => localStorage.removeItem("nyravio-consent"));
    await page.reload();
  });

  test("banner appears on first visit", async ({ page }) => {
    const banner = page.locator("[data-consent]");
    await expect(banner).toBeVisible();
    // Verify equal accept/reject options
    await expect(page.locator("[data-consent-accept]")).toBeVisible();
    await expect(page.locator("[data-consent-reject]")).toBeVisible();
  });

  test("accept hides banner and persists across reload", async ({ page }) => {
    const banner = page.locator("[data-consent]");
    await expect(banner).toBeVisible();
    await page.locator("[data-consent-accept]").click();
    await expect(banner).toBeHidden();
    const stored = await page.evaluate(() => localStorage.getItem("nyravio-consent"));
    expect(stored).toBe("accepted");
    // Persists across reload
    await page.reload();
    await expect(banner).toBeHidden();
  });

  test("reject hides banner and persists across reload", async ({ page }) => {
    const banner = page.locator("[data-consent]");
    await expect(banner).toBeVisible();
    await page.locator("[data-consent-reject]").click();
    await expect(banner).toBeHidden();
    const stored = await page.evaluate(() => localStorage.getItem("nyravio-consent"));
    expect(stored).toBe("rejected");
    // Persists across reload
    await page.reload();
    await expect(banner).toBeHidden();
  });

  test("banner stays hidden after navigating to another page", async ({ page }) => {
    await page.locator("[data-consent-accept]").click();
    await page.goto("/installation/docker/");
    const banner = page.locator("[data-consent]");
    await expect(banner).toBeHidden();
  });

  test("cookie settings re-shows banner and clears consent", async ({ page }) => {
    const banner = page.locator("[data-consent]");
    await page.locator("[data-consent-accept]").click();
    await expect(banner).toBeHidden();
    // Click Cookie Settings in footer
    await page.locator("[data-consent-manage]").click();
    await expect(banner).toBeVisible();
    const stored = await page.evaluate(() => localStorage.getItem("nyravio-consent"));
    expect(stored).toBeNull();
  });

  test("no external requests when analytics disabled", async ({ page }) => {
    const externalRequests: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if ((url.startsWith("http://") || url.startsWith("https://")) && !url.includes("localhost")) {
        externalRequests.push(url);
      }
    });
    // Reject analytics
    await page.locator("[data-consent-reject]").click();
    await page.waitForLoadState("networkidle");
    expect(externalRequests).toHaveLength(0);
  });

  test("no external requests on initial load (before consent)", async ({ page }) => {
    const externalRequests: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if ((url.startsWith("http://") || url.startsWith("https://")) && !url.includes("localhost")) {
        externalRequests.push(url);
      }
    });
    await page.goto("/getting-started/");
    await page.waitForLoadState("networkidle");
    // No GA loaded before consent decision
    expect(externalRequests).toHaveLength(0);
  });

  test("banner has privacy policy link", async ({ page }) => {
    const link = page.locator("[data-consent] a[href='https://nyravio.com/privacy/#analytics']");
    await expect(link).toBeVisible();
  });

  test("footer has legal links", async ({ page }) => {
    await expect(page.locator("a[href='https://nyravio.com/privacy/']")).toBeVisible();
    await expect(page.locator("[data-consent-manage]")).toBeVisible();
  });
});
