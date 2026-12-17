import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));

for (const prefix of ["", "/en"]) {
  test(`${prefix || "fr"}: an obsolete enquiry link cannot turn into a management lead`, async ({ page }) => {
    await page.goto(prefix + "/contact?intent=intendance&formule=serenite&utm_source=old#contact-form");
    await expect(page.locator("#contact-form")).toHaveAttribute("data-initialized", "true");
    await expect(page).toHaveURL(/contact\?utm_source=old#contact-form$/);
    await expect(page.locator(".form-note")).toContainText(prefix ? "no longer available" : "plus proposé");
    const intent = page.locator("#contact-intent");
    await expect(intent).toHaveValue("");
    expect(await intent.evaluate((el: HTMLSelectElement) => el.validity.valueMissing)).toBe(true);
    expect(await intent.locator("option").evaluateAll(items => items.map(i => (i as HTMLOptionElement).value))).toEqual(["", "audit", "gestion"]);
    await expect(page.locator("#surface, #intendancePlan, [data-intendance-fields]")).toHaveCount(0);
    const alternate = page.locator(".language-link");
    await expect(alternate).not.toHaveAttribute("href", /formule|intent=/);
    await intent.selectOption("audit");
    await expect(page.locator(".form-note span")).toBeHidden();
    await expect(alternate).toHaveAttribute("href", /contact\?intent=audit$/);
    await expect(page.locator("#phone")).toHaveAttribute("required", "");
    await intent.selectOption("gestion");
    await expect(alternate).toHaveAttribute("href", /contact\?intent=gestion$/);
    await expect(page.locator("#phone")).toBeHidden();
  });

  test(`${prefix || "fr"}: the offer has a permanent localised redirect with query parameters`, async ({ request }) => {
    const destination = prefix + "/gestion-airbnb-corse-du-sud";
    for (const suffix of ["", "/"]) {
      const source = prefix + "/intendance-residence-secondaire-corse" + suffix;
      // Vite normalises the trailing slash, while the deployed edge matches the exact path.
      expect(redirects).toContainEqual({ source, destination, permanent: true });
      const res = await request.get(source + "?utm_source=archive", { maxRedirects: 0 });
      expect(res.status()).toBe(308);
      const target = new URL(res.headers().location!, res.url());
      expect(target.pathname).toBe(destination);
      expect(target.searchParams.get("utm_source")).toBe("archive");
    }
  });

  test(`${prefix || "fr"}: partner referrals only promote active services`, async ({ page }) => {
    await page.goto(prefix + "/partenaires");
    await expect(page.locator(".partners-service")).toHaveCount(1);
    await expect(page.locator(".partners-service a")).toHaveAttribute("href", prefix + "/gestion-airbnb-corse-du-sud");
    for (const href of await page.locator('a[href^="mailto:"]').evaluateAll(links => links.map(link => (link as HTMLAnchorElement).href))) {
      expect(decodeURIComponent(href)).not.toMatch(/intendance|second.home care|home.care/i);
    }
  });
}

test("historical terms are explicitly closed to new subscriptions", async ({ page }) => {
  await page.goto("/cgv");
  await page.locator("[data-ads-choice=reject]").click();
  const terms = page.locator("details#intendance");
  await expect(terms).not.toHaveAttribute("open", "");
  await terms.locator("summary").click();
  await expect(terms).toContainText("Ce service n’est plus proposé");
  await expect(terms.locator("h3")).toHaveCount(5);
  await expect(terms.locator("a[href^='/']")).toHaveCount(0);
});
