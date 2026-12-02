import { test, expect } from "@playwright/test";
import { injectAxe, getViolations } from "axe-playwright";

const pages = [
  { name: "Introduction", path: "/getting-started/" },
  { name: "Quick Start", path: "/getting-started/quick-start/" },
  { name: "Docker Install", path: "/installation/docker/" },
  { name: "Environment Variables", path: "/configuration/environment-variables/" },
  { name: "Backup", path: "/administration/backup/" },
  { name: "Architecture", path: "/development/architecture/" },
  { name: "Troubleshooting", path: "/reference/troubleshooting/" },
];

// Known Starlight framework issues that are not fixable in custom CSS.
// These are reported upstream and tracked separately.
const knownStarlightIssues = new Set([
  "label-content-name-mismatch", // Starlight search button label
  "landmark-unique", // Starlight duplicate navigation landmarks
  "scrollable-region-focusable", // Starlight code blocks / expressive-code overflow
]);

for (const { name, path } of pages) {
  test(`${name} page has no a11y violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("domcontentloaded");
    await injectAxe(page);

    const violations = await getViolations(page);
    const ownViolations = violations.filter((v: { id: string }) => !knownStarlightIssues.has(v.id));

    expect(
      ownViolations.length,
      `${name}: ${ownViolations.map((v: { id: string; description: string }) => `${v.id}: ${v.description}`).join("; ")}`,
    ).toBe(0);
  });
}
