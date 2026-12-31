import { expect, test } from "@playwright/test";

const introduction = "/getting-started/";
const evaluation = "/getting-started/enterprise-evaluation/";
const requirements = "/getting-started/system-requirements/";
const production = "/installation/production-deployment/";
const menu = '#starlight__sidebar a[href^="/"]';

test("every guide is reachable and keeps the same sidebar, pagination and anchors", async ({
  page,
  request,
}) => {
  test.setTimeout(180_000);
  const xml = await (await request.get("/sitemap-0.xml")).text();
  const routes = Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    ([, url]) => new URL(url).pathname,
  );
  await page.goto(introduction);
  const sidebar = page.locator(menu);
  const order = await sidebar.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href") ?? ""),
  );
  expect([...order].sort()).toEqual(routes.sort());
  const targets = new Map<string, string[]>();
  const anchors: { source: string; path: string; hash: string }[] = [];

  // Leave the consent banner open. It must not cover the bottom of the menu.
  for (const [i, path] of order.entries()) {
    const link = sidebar.nth(i);
    const label = await link.innerText();
    if (i > 0) await link.click();
    await expect(page.locator("h1")).toHaveText(label);
    expect(new URL(page.url()).pathname).toBe(path);
    const current = await page.evaluate((selector) => {
      const hrefs = (query: string) =>
        Array.from(document.querySelectorAll(query), (a) => a.getAttribute("href"));
      return {
        links: hrefs(selector),
        active: hrefs(selector + '[aria-current="page"]'),
        prev: hrefs('a[rel="prev"]'),
        next: hrefs('a[rel="next"]'),
        ids: Array.from(document.querySelectorAll("[id]"), (node) => node.id),
        local: Array.from(document.links)
          .filter((a) => a.origin === location.origin || a.origin === "https://docs.nyravio.com")
          .map((a) => ({
            source: location.pathname,
            path: a.pathname,
            hash: decodeURIComponent(a.hash.slice(1)),
          })),
      };
    }, menu);
    expect(current.links, path).toEqual(order);
    expect(current.active).toEqual([path]);
    expect(current.prev).toEqual(i === 0 ? [] : [order[i - 1]]);
    expect(current.next).toEqual(order.slice(i + 1, i + 2));
    targets.set(path, current.ids);
    anchors.push(...current.local);
  }
  for (const { source, path, hash } of anchors) {
    const destination = targets.get(path);
    if (!destination || (hash && !destination.includes(hash))) {
      throw new Error("Broken link on " + source + " to " + path + "#" + hash);
    }
  }
});

test("mobile menu stays usable across evaluation, requirements and deployment", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(introduction);
  for (const path of [evaluation, requirements, production, evaluation, introduction]) {
    await page.locator('[popovertarget="starlight__sidebar"]').click();
    await page.locator('#starlight__sidebar a[href="' + path + '"]').click();
    await expect(page.locator('#starlight__sidebar [aria-current="page"]')).toHaveAttribute(
      "href",
      path,
    );
    await expect(page.locator("#starlight__sidebar")).toBeHidden();
  }
});
