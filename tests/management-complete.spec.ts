import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const historicalOffers = ["pack-lancement-airbnb", "menage-airbnb-corse-du-sud", "intendance-residence-secondaire-corse"];

test("historical standalone offers have permanent redirects to full management", () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8"));
  for (const prefix of ["", "/en"]) {
    for (const slug of historicalOffers) {
      expect(config.redirects).toContainEqual({
        source: `${prefix}/${slug}`,
        destination: `${prefix}/gestion-airbnb-corse-du-sud`,
        permanent: true,
      });
    }
  }
});

for (const locale of ["fr", "en"] as const) {
  const prefix = locale === "en" ? "/en" : "";

  test(`historical offer navigation reaches the single management page (${locale})`, async ({ page }) => {
    for (const slug of historicalOffers) {
      await page.goto(`${prefix}/${slug}`);
      await expect(page).toHaveURL(new RegExp(`${prefix}/gestion-airbnb-corse-du-sud$`));
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://inastia.fr${prefix}/gestion-airbnb-corse-du-sud`);
      await expect(page.locator(".page-hero-copy .button")).toHaveAttribute("href", `${prefix}/contact?intent=gestion`);
    }
  });

  test(`one service overview leads straight to fees and the full management details (${locale})`, async ({ page }) => {
    await page.goto(`${prefix}/`);
    const services = page.locator("#services");
    await expect(services).toContainText(locale === "fr" ? /gestion complète/i : /full management/i);
    const components = services.locator("[data-management-copy]");
    await expect(components).toHaveCount(3);
    for (const component of await components.all()) {
      await component.scrollIntoViewIfNeeded();
      await expect(component.locator("h3")).toBeVisible();
    }
    await expect(services.locator("[data-management-art]")).toHaveCount(0);
    await expect(page.locator("#histoire .chapter input")).toHaveCount(6);
    await expect(page.locator("#projet input")).toHaveCount(2);
    await expect(page.locator("#semaine, [name=week]")).toHaveCount(0);
    await expect(page.locator(".service-grid, .full-service-list, .care-proof")).toHaveCount(0);
    expect(await services.evaluate(element => element.nextElementSibling?.id)).toBe("tarifs");
    await expect(page.locator("#tarifs")).toHaveCount(1);
    await expect(page.locator(".hero-reassurance")).toContainText(/20\s?%/);
    const feesLink = page.locator('.hero-actions a[href="#tarifs"]');
    await feesLink.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#tarifs$/);
    const copy = await services.innerText();
    expect(copy).toMatch(locale === "fr" ? /annonce|réservation/i : /listing|booking/i);
    expect(copy).toMatch(locale === "fr" ? /voyageur|accueil/i : /guest|welcome/i);
    expect(copy).toMatch(locale === "fr" ? /ménage|linge|maison/i : /cleaning|linen|home/i);
    await expect(services.locator(`a[href^="${prefix}/gestion-airbnb-corse-du-sud#section-"]`).first()).toBeVisible();
    await expect(services.locator('a[href*="pack-lancement"], a[href*="menage-airbnb"], a[href*="intent=annonce"], a[href*="intent=rotation"]')).toHaveCount(0);
    expect(copy).not.toMatch(/trois offres|three offers|prestations convenues séparément|unless separate services are agreed/i);
    await services.locator(`a[href="${prefix}/gestion-airbnb-corse-du-sud#section-1"]`).click();
    for (let section = 1; section <= 7; section++) {
      const summary = page.locator(`#section-${section} > summary`);
      await expect(summary).toBeVisible();
      await expect(summary.locator(".management-service-title")).toContainText(/\S+/);
    }
    await expect(page.locator(".pricing-card-included li")).toHaveCount(9);
  });

  test(`illustrated hero, two-sided key and contact facts without a property portfolio (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${prefix}/`);
    await expect(page.locator(".home-hero")).toBeVisible();
    await expect(page.locator(".hero-main")).toHaveCSS("display", "grid");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".hero-copy h1")).toHaveCSS("font-family", /Fraunces/);
    await expect(page.locator(".rivage img")).toBeVisible();
    // naturalWidth is density corrected by sizes. Check the actual resource and its use.
    const cover = await page.locator(".rivage img").evaluate((image: HTMLImageElement) => ({
      url: new URL(image.currentSrc).pathname, displayed: image.getBoundingClientRect().width,
    }));
    const sourceWidth = Number(cover.url.match(/cap-jour-(\d+)\./)?.[1]);
    expect(sourceWidth).toBeGreaterThanOrEqual(1320);
    expect(sourceWidth).toBeGreaterThanOrEqual(cover.displayed);
    await expect(page.locator(".hero-accent")).toHaveCSS("color", "rgb(16, 46, 128)");
    await expect(page.locator(".home-hero")).toHaveCSS("background-color", "rgb(198, 227, 249)");
    await expect(page.locator("[data-hospitality-scene] svg.hospitality-illustration")).toBeVisible();
    await expect(page.locator(".hero-actions .button")).toHaveAttribute("href", `${prefix}/contact?intent=gestion`);
    await expect(page.locator(".territory-note")).toContainText(/Ghisonaccia.*Porto-Vecchio/);
    await expect(page.locator(".property-row, .property-list, .page-property")).toHaveCount(0);
    await expect(page.locator(".desktop-nav a[href$='#la-cle']")).toBeVisible();
    await expect(page.locator("#la-cle #turn-key")).toHaveCount(1);
    await expect(page.locator("#la-cle [name=moment]")).toHaveCount(3);
    for (const id of ["portfolio", "resultats"]) {
      await expect(page.locator(`#la-cle #${id}`)).toHaveCount(1);
    }
    expect(await page.content()).not.toMatch(/villa_amichi|villa_lova|casa_verde|Villa d.Amichi|Casa Verde|Cala Lova/i);
    await expect(page.locator('.site-footer a[href="tel:+33613812550"]')).toBeVisible();
    await expect(page.locator('.site-footer a[href="mailto:contact@inastia.fr"]')).toBeVisible();
  });
}
