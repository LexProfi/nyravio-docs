/**
 * Nyravio Docs — Unified quality pipeline.
 * Runs all checks sequentially. Exit code 0 = all passed.
 *
 * Usage: node scripts/verify.js
 */

import { execSync } from "node:child_process";

const steps = [
  { name: "Format check", cmd: "npm run format:check" },
  { name: "Lint", cmd: "npm run lint" },
  { name: "Type check", cmd: "npm run typecheck" },
  { name: "Sitemap data", cmd: "npm run build:sitemap-data" },
  { name: "Build", cmd: "npm run build" },
  { name: "Link check", cmd: "npm run check:links" },
  { name: "Secret scan", cmd: "npm run check:secrets" },
  { name: "External request check", cmd: "npm run check:no-external" },
  { name: "SEO check", cmd: "npm run check:seo" },
  { name: "Dependency audit", cmd: "npm run check:deps" },
  { name: "E2E tests", cmd: "npm run test:e2e" },
];

let failed = 0;
const results = [];

for (const step of steps) {
  process.stdout.write(`\n── ${step.name} ──\n`);
  try {
    execSync(step.cmd, { stdio: "inherit", timeout: 300_000 });
    results.push({ name: step.name, status: "PASS" });
  } catch {
    results.push({ name: step.name, status: "FAIL" });
    failed++;
  }
}

console.log("\n── Summary ──");
for (const r of results) {
  console.log(`  ${r.status === "PASS" ? "✓" : "✗"} ${r.name}`);
}

if (failed > 0) {
  console.log(`\n${failed} check(s) failed.`);
  process.exit(1);
} else {
  console.log("\nAll checks passed.");
}
