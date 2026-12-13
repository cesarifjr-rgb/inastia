import { test, expect } from "@playwright/test";

// Cold-page budgets include every same-origin script and stylesheet fetched by the browser.
// Exercise both preferences so animation dependencies cannot escape the page budgets.

const pages = [
  { slug: "", js: 21_000, css: 68_000 },
  { slug: "contact", js: 32_000, css: 50_000 },
  { slug: "gestion-airbnb-corse-du-sud", js: 21_000, css: 68_000 },
  { slug: "premiere-mise-en-location-corse", js: 18_000, css: 64_000 },
  { slug: "intendance-residence-secondaire-corse", js: 18_000, css: 63_000 },
  { slug: "partenaires", js: 18_000, css: 63_000 },
  { slug: "audit-gratuit-potentiel-locatif", js: 18_000, css: 50_000 },
];
const routes = [
  ...["", "/en"].flatMap(prefix => pages.map(page => ({ ...page, route: `${prefix}/${page.slug}` }))),
  { route: "/privacy", js: 18_000, css: 50_000 },
];

const animatedRoutes = ["/", "/en/", "/premiere-mise-en-location-corse", "/en/premiere-mise-en-location-corse",
  "/intendance-residence-secondaire-corse", "/en/intendance-residence-secondaire-corse",
  "/audit-gratuit-potentiel-locatif", "/en/audit-gratuit-potentiel-locatif"];
const cases = [
  ...routes.map(route => ({ ...route, reducedMotion: "reduce" as const })),
  ...routes.filter(({ route }) => animatedRoutes.includes(route)).map(route => ({ ...route, reducedMotion: "no-preference" as const })),
];

for (const { route, js, css, reducedMotion } of cases) {
  test(`${route} (${reducedMotion}): only necessary page resources fit the cold-load budget`, async ({ page, baseURL }) => {
    await page.emulateMedia({ reducedMotion });
    const assets = new Map<string, number>();
    const pending: Promise<void>[] = [];
    page.on("response", response => {
      const url = new URL(response.url());
      if (url.origin !== new URL(baseURL!).origin || !/\.(js|css)$/.test(url.pathname)) return;
      pending.push((async () => {
        expect(response.ok(), url.pathname).toBe(true);
        assets.set(url.pathname, (await response.body()).length);
      })());
    });
    await page.goto(route);
    await expect(page.locator("h1")).toBeVisible();
    await page.waitForLoadState("networkidle");
    await Promise.all(pending);

    for (const [extension, budget] of [[".js", js], [".css", css]] as const) {
      const resources = [...assets].filter(([path]) => path.endsWith(extension));
      expect(resources.length).toBeGreaterThan(0);
      const inline = extension === ".css" ? await page.locator("head style").evaluateAll(tags =>
        tags.reduce((total, tag) => total + new TextEncoder().encode(tag.textContent ?? "").length, 0)) : 0;
      const bytes = resources.reduce((sum, [, size]) => sum + size, inline);
      expect(bytes, JSON.stringify(resources)).toBeLessThanOrEqual(budget);
    }
  });
}
test("the coastal print is ready before external styles and scripts arrive", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Simulate the first paint in a browser with scripting enabled, without
  // depending on a transition actually playing in a background CI window.
  await page.route(/\/assets\/.*\.(css|js)$/, route => route.fulfill({
    contentType: route.request().url().endsWith(".css") ? "text/css" : "application/javascript",
    body: "",
  }));
  await page.goto("/");
  await page.locator(".zone-list a").first().focus();
  await expect(page.locator(".coast-book")).toHaveCSS("view-transition-name", "coast-print");
  await page.goto("/en/conciergerie-airbnb-porto-vecchio");
  const print = page.locator(".page-hero .postcard");
  await expect(print).toHaveCSS("view-transition-name", "coast-print");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(print).toHaveCSS("view-transition-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(print).toHaveCSS("view-transition-name", "none");
});
