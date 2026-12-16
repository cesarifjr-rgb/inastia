import { expect, test, type Page } from "@playwright/test";

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:4100");
test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  // Preview and public checks must never submit a form or load third-party tags.
  await page.route("**/*", route => {
    const req = route.request();
    const url = new URL(req.url());
    return req.method() === "GET" && !url.pathname.startsWith("/api/") && url.origin === base.origin
      ? route.continue() : route.abort();
  });
});

async function visit(page: Page, route: string) {
  await page.goto(route);
  const reject = page.locator("[data-ads-choice=reject]");
  if (await reject.isVisible()) await reject.click();
}

for (const prefix of ["", "/en"]) {
  const en = !!prefix;
  const lang = en ? "en" : "fr";
  const home = prefix + "/";
  const values = en ? ["€1,000", "− €170", "− €200", "€630"] : ["1 000 €", "− 170 €", "− 200 €", "630 €"];
  const before = en ? /before other costs/i : /avant (les )?autres charges/i;
  const example = /1[\s,]000.*17.*200.*630/;

  test(`${lang} • the book, transcript and FAQ explain the same fixed example`, async ({page}) => {
    await visit(page, home + "#histoire");
    const statement = page.locator(".statement");
    await expect(statement.locator("dd")).toHaveText(values);
    await expect(statement.locator("dt").last()).toHaveText(before);
    await expect(page.locator(".book-spine")).toContainText("55 s");
    await expect(page.locator("#cinema p").first()).toHaveText(example);
    const faq = page.locator("#faq details").first();
    await faq.locator("summary").click();
    await expect(faq.locator("p")).toContainText(/17.*170.*200.*630/);
    await expect(faq.locator("p")).toContainText(before);
    await expect(page.locator("#services h2")).toContainText(/20\s?%/);
    const copy = await page.locator("#services .management-art-copy").innerText();
    expect(copy).toMatch(/Airbnb, Booking.*Abritel/);
    expect(copy).toMatch(en ? /24\/7/ : /24\s?h\/24/);
    const house = page.locator('#services [data-management-copy="home"]');
    await expect(house).toContainText(en ? /approve.*repairs.*insurers/i : /validez.*réparations.*assureurs/i);
    await expect(page.locator('#services [data-management-copy="guests"]')).toContainText(
      en ? /guests pay.*cleaning.*linen.*20%.*photographic/i : /voyageur règle.*ménage.*linge.*20.*photos/i,
    );
    await expect(page.locator("#words-3")).toContainText(en ? /beds.*towels/ : /lits.*serviettes/);
    await page.locator("#page-3").check();
    await expect(page.locator("#words-3")).toContainText(en ? /Guests pay.*separately/ : /voyageur règle.*à part/);
    await page.locator("#page-4").check();
    await expect(page.locator("#words-4")).toContainText(en ? /24\/7/ : /24\s?h\/24/);
    await page.locator("#page-5").check();
    await expect(page.locator("#words-5")).toContainText(en ? /approval.*plumber.*electrician/ : /votre accord.*plombier.*électricien/);
    await expect(page.locator("#tarifs .pricing-tagline")).toContainText(en ? /straight to you/ : /loyers directement/);
  });

  test(`${lang} • a personal calculation survives a return to the example and stays out of the URL`, async ({ page }) => {
    await page.setViewportSize({width:375,height:812});
    await visit(page, home + "#histoire");
    const link = page.locator(".recalculate");
    await link.press("Enter");
    await expect(page).toHaveURL(base.origin + home + "#calcul");
    await expect(page.locator("#pricing-revenue")).toBeInViewport();
    await expect(page.locator("[data-pricing-balance]")).toHaveText(en ? "€630.00" : "630,00 €");
    await page.locator("#pricing-revenue").fill("2470");
    await page.locator("#pricing-platform-rate").fill("15");
    const balance = page.locator("[data-pricing-balance]");
    await expect(balance).toHaveText(en ? "€1,605.50" : "1 605,50 €");
    await expect(page.locator("#include-receipt")).not.toBeChecked();
    await page.goBack();
    await expect(page).toHaveURL(base.origin + home + "#histoire");
    await expect(page.locator(".statement dd")).toHaveText(values);
    await link.click();
    await expect(balance).toHaveText(en ? "€1,605.50" : "1 605,50 €");
    await page.locator("#include-receipt").check();
    await page.locator("#calcul a.button").click();
    await expect(page).toHaveURL(base.origin + home + "contact?intent=gestion");
    const draft = page.locator("#message");
    await expect(draft).toHaveValue(/2[\s,]470.*15.*494.*1[\s,]605[.,]50/);
    await expect(draft).toHaveValue(en ? /What other costs/ : /Quels frais supplémentaires/);
    await page.locator("#remove-receipt").click();
    await expect(draft).toHaveValue("");
  });

  test(`${lang} • a reader can move directly from a screening to the figures by keyboard`, async ({page}) => {
    await page.setViewportSize({width:320,height:680});
    await visit(page, home + "#histoire");
    const film = page.locator("#cinema video");
    await film.evaluate((el: HTMLVideoElement) => { el.muted = true; });
    await page.locator(".book-spine").press("Enter");
    const action = page.locator('#cinema > a[href="#calcul"]');
    await expect(action).toBeVisible();
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
    const source = await film.evaluate((v: HTMLVideoElement) => new URL(v.currentSrc).pathname);
    expect(source).toMatch(en ? /^\/films\/le-livre-en-mobile(-av1)?\.mp4$/ : /^\/films\/le-livre-mobile(-av1)?\.mp4$/);
    const summary = page.locator("#cinema summary");
    const [story, link] = await Promise.all([summary.boundingBox(), action.boundingBox()]);
    expect(story!.x + story!.width).toBeLessThan(link!.x);
    await summary.press("Enter");
    await expect(action).toBeHidden();
    await expect(film).toHaveJSProperty("paused",true);
    await summary.press("Enter");
    await action.press("Enter");
    await expect(page.locator("#cinema")).toBeHidden();
    await expect(page).toHaveURL(base.origin + home + "#calcul");
    await expect(film).toHaveJSProperty("paused",true);
    await expect(page.locator("#pricing-revenue")).toBeInViewport();
    await expect(page.locator("#calcul")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator("#pricing-revenue")).toBeFocused();
  });

  test(`${lang} • a damage report leads from the illustrated key to the right service`, async ({page}) => {
    await visit(page, home + "#la-cle");
    await page.locator(".moments label").last().click();
    await page.locator("#turn-key").press("Space");
    await expect(page.locator(".instant-2 .team")).toContainText(en ? /Compensation depends/ : /indemnisation dépend/);
    await page.locator(".instant-2 a").click();
    await expect(page.locator("#section-7")).toHaveAttribute("open","");
    await expect(page.locator("#section-7")).toContainText(en ? "lamp" : "lampe");
    await expect(page.locator("#section-7")).toContainText(en ? "insurers" : "assureurs");
  });

  test.describe(`${lang} • static reading`, () => {
    test.use({ javaScriptEnabled:false });
    test("the book and inline film still lead to an itemised receipt", async ({page}) => {
      await page.goto(home);
      await page.locator(".recalculate").click();
      await expect(page.locator("#calcul")).toBeInViewport();
      await expect(page.locator("[data-pricing-balance]")).toHaveText(values[3]!);
      await page.goto(home + "about#film");
      await page.locator("#film summary").press("Enter");
      await expect(page.locator("#recit")).toHaveText(example);
      await page.locator('#film a[href$="#calcul"]').click();
      await expect(page).toHaveURL(base.origin + home + "#calcul");
      await expect(page.locator("[data-pricing-balance]")).toHaveText(values[3]!);
    });
  });
}
