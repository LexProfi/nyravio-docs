import { test, expect } from "@playwright/test";
import { injectAxe, getViolations } from "axe-playwright";

const pages = [
  { name: "Connect Ollama", path: "/configuration/local-models/" },
  { name: "Cloud Models", path: "/configuration/cloud-models/" },
  { name: "Monitoring & Operations", path: "/administration/monitoring/" },
  { name: "Deployment Architecture", path: "/installation/deployment-architecture/" },
  { name: "Enterprise Evaluation", path: "/getting-started/enterprise-evaluation/" },
  { name: "Conversations", path: "/user-guide/conversations/" },
  { name: "Knowledge & Collections", path: "/user-guide/knowledge/" },
  { name: "Projects & Access", path: "/user-guide/projects/" },
  { name: "Memory", path: "/user-guide/memory/" },
  { name: "Canvas", path: "/user-guide/canvas/" },
  { name: "Sharing", path: "/user-guide/sharing/" },
  { name: "Tools & MCP", path: "/user-guide/tools/" },
  { name: "Tasks & Agent Mode", path: "/user-guide/tasks/" },
  { name: "Users, Groups & Permissions", path: "/administration/access/" },
  { name: "Authentication", path: "/administration/authentication/" },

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

test("dark mode distinguishes configuration names from surrounding prose", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/configuration/environment-variables/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  const variable = page.locator("main li").getByText("NYRAVIO_SIGNING_SECRET", { exact: true });
  const styles = await variable.evaluate((el) => ({
    code: getComputedStyle(el).color,
    prose: getComputedStyle(el.parentElement ?? el).color,
    background: getComputedStyle(el).backgroundColor,
    canvas: getComputedStyle(document.body).backgroundColor,
  }));
  expect(styles.code).not.toBe(styles.prose);
  expect(styles.background).not.toBe(styles.canvas);
  expect(styles.background).not.toBe("rgba(0, 0, 0, 0)");

  await injectAxe(page);
  expect(await getViolations(page, undefined, { runOnly: ["color-contrast"] })).toEqual([]);
});
