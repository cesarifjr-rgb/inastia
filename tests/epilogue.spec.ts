import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const origin = new URL(process.env.BASE_URL || "http://127.0.0.1:4100").origin;
const mobile = {width:390, height:844};
test.use({ reducedMotion:"reduce", viewport:mobile });

test.beforeEach(async ({ page }) => {
  // These checks can also be repeated against a preview. They only read pages
  // and local media and never submit an enquiry or send measurement hits.
  await page.route("**/*", route => {
    const req = route.request();
    const url = new URL(req.url());
    return req.method() === "GET" && !url.pathname.startsWith("/api/") && url.origin === origin
      ? route.continue() : route.abort();
  });
});

async function open(page: Page, route: string): Promise<void> {
  await page.goto(route);
  const reject = page.locator("[data-ads-choice=reject]");
  if (await reject.isVisible()) await reject.click();
  await page.evaluate(() => document.fonts.ready);
}

async function calculation(page: Page): Promise<void> {
  await page.locator("#pricing-revenue").fill("2400");
  await page.locator("#pricing-platform-rate").fill("15");
  await page.locator("#include-receipt").check();
  await expect(page.locator("[data-pricing-balance]")).toHaveText(/1\D560[,.]00/);
}

for (const prefix of ["", "/en"]) {
  const en = !!prefix;
  const lang = en ? "EN" : "FR";
  test(`${lang} • the quote precedes acceptance and both the result and the link fit the first screen`, async ({page}) => {
    await open(page, prefix+"/");
    await page.locator(".scroll-cue").click();
    const first = page.locator("#words-1");
    await expect(first).toHaveText(en ? /visit.*quote.*sign.*20%.*630/s : /visite.*devis.*signez.*20.*630/s);
    await expect(page.locator(".statement div").last()).toBeInViewport({ratio:1});
    await expect(page.locator(".recalculate")).toBeInViewport({ratio:1});
    await page.locator(".agreement summary").click();
    await expect(page.locator(".agreement p")).toContainText(en ? /platform fees.*start date.*keys/ : /frais de plateforme.*date.*clés/);
    await page.goto(prefix+"/#tarifs");
    for (const control of ["#pricing-title", "#pricing-revenue", "#pricing-platform-rate", ".pricing-balance"]) {
      await expect(page.locator(control)).toBeInViewport({ratio:.99});
    }
    await expect(page.locator("#pricing-revenue")).toBeEnabled();
    expect((await page.locator("#pricing-revenue").boundingBox())!.y).toBeLessThan(400);
    expect((await page.locator(".pricing-balance").boundingBox())!.y).toBeLessThan(620);
  });

  test(`${lang} • approvals are local, reversible, itemised in cents and excluded from the letter`, async ({page}) => {
    await open(page, prefix+"/#histoire");
    const chapter = async (n:number) => page.locator("#page-"+n).check();
    await chapter(2);
    await page.locator("#plan-transfer").check();
    await chapter(3);
    await page.locator("#guests-two").check();
    await expect(page.locator("#guests-answer")).toHaveText(en ? /one double bed/ : /un lit double/, {useInnerText:true});
    await chapter(4);
    await page.locator("#ferry-late").check();
    await expect(page.locator("#night")).toBeChecked();
    await expect(page.locator("#ferry-answer")).toHaveText(en ? /after dark/ : /de nuit/, {useInnerText:true});
    await chapter(5);
    const cost = page.locator("#try-cost");
    const authorise = page.locator(".estimate button");
    await cost.fill("75.345");
    await authorise.click();
    await expect(cost).toHaveAttribute("aria-invalid","true");
    await cost.fill("75.32");
    await authorise.click();
    await expect(page.locator("#cost-feedback")).toHaveText(/554[.,]68/);
    await chapter(6);
    const ledger = page.locator("#words-6 .ledger");
    await expect(ledger.locator("dd").nth(2)).toContainText("200");
    await expect(ledger.locator("[data-expense]")).toContainText(/75[,.]32/);
    await expect(ledger.locator("dd").last()).toContainText(/554[.,]68/);
    await page.locator("#see-report").click();
    const report = page.locator("#owner-report");
    await expect(report).toBeVisible();
    await expect(report).toContainText(en ? /Illustrative example/ : /Exemple fictif/);
    await expect(report.locator(".ledger")).toContainText(/554[.,]68/);
    await expect(report.locator("[data-log=plan]")).toContainText(en ? /confirmed/ : /confirmées/);
    await expect(report.locator("[data-log=guests]")).toContainText(en ? "2 guests" : "2 voyageurs");
    await expect(report.locator("[data-log=ferry]")).toContainText(en ? "Late" : "retard");
    await expect(report.locator("[data-log=repair]")).toContainText(en ? "approved" : "accepté");
    expect(await page.evaluate(() => JSON.stringify(sessionStorage)+location.href)).not.toMatch(/75[.,]32|554[.,]68/);
    await page.keyboard.press("Escape");
    await expect(report).not.toBeVisible();
    await expect(page.locator("#see-report")).toBeFocused();
    await chapter(5);
    await authorise.click();
    await chapter(6);
    await expect(ledger.locator("[data-expense]")).toBeHidden();
    await expect(ledger.locator("dd").last()).toContainText("630");
    await chapter(5);
    await cost.fill("700");
    await authorise.click();
    await chapter(6);
    await expect(ledger.locator("dd").last()).toHaveText(/[-−].*70/);
    await expect(page.locator("#pricing-revenue")).toHaveValue("1000");
    await expect(page.locator("[data-pricing-balance]")).toHaveText(/630[.,]00/);
    await page.locator("#words-6 + .turn-links a").click();
    await expect(page.locator("#message")).toHaveValue("");
  });

  test(`${lang} • error recovery, read-only handoff and restoration of free text`, async ({page}) => {
    await open(page,prefix+"/#tarifs");
    await calculation(page);
    const rate=page.locator("#pricing-platform-rate");
    await rate.fill("101");
    await expect(page.locator("#include-receipt")).toBeChecked();
    await expect(page.locator("#pricing-error")).toContainText(en ? /untick/ : /décochez/);
    await page.locator("#contact .button").click();
    await expect(rate).toBeFocused();
    await expect(page).toHaveURL(origin+prefix+"/#tarifs");
    await rate.fill("10");
    await expect(page.locator("#include-receipt")).toBeChecked();
    await page.locator("#contact .button").click();
    await expect(page).toHaveURL(origin+prefix+"/contact?intent=gestion");
    const message=page.locator("#message");
    const toggle=page.locator("#remove-receipt");
    await expect(message).toHaveValue(/2\D400.*10.*480.*1\D680/);
    const receipt=await message.inputValue();
    const own="A\nLes volets du salon\nB";
    await message.fill(own+"\n"+receipt);
    for (const value of ["intendance","audit"]) {
      await page.locator("#contact-intent").selectOption(value);
      await expect(message).toHaveValue(own);
      await expect(toggle).toBeHidden();
      await page.locator("#contact-intent").selectOption("gestion");
      await expect(toggle).toHaveAccessibleName(en ? "Add calculation back" : "Réinsérer le calcul");
      await toggle.click();
      await expect(message).toHaveValue(own+"\n"+receipt);
    }
    await toggle.click();
    await expect(message).toHaveValue(own);
    await message.fill("a".repeat(1999));
    await expect(toggle).toBeHidden();
    expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain("Les volets du salon");
    for (const select of await page.locator("select:visible").all()) {
      expect(await select.evaluate((el: HTMLSelectElement) => el.offsetHeight)).toBeGreaterThanOrEqual(48);
    }
  });
}

for (const [label, selector] of [
  ["envelope", ".header-cta"], ["footer", ".site-footer a[href='/contact']"],
  ["mobile menu", "#mobile-menu .button"], ["book", "#words-6 + .turn-links a"],
  ["floating action", ".mobile-contact a"], ["questions", "#faq a[href='/contact']"],
] as const) {
  test("the selected calculation follows the "+label, async ({page}) => {
    if (label === "envelope") await page.setViewportSize({width:1440,height:900});
    await open(page,"/#tarifs");
    await calculation(page);
    if (label === "mobile menu") await page.locator(".menu-toggle").click();
    if (label === "book") await page.locator("#page-6").check();
    if (label === "floating action") {
      await page.locator("#zone").evaluate(el => el.scrollIntoView({block:"center"}));
      await expect(page.locator(selector)).toBeVisible();
    }
    await page.locator(selector).first().click();
    await expect(page.locator("#message")).toHaveValue(/2\D400.*15.*480.*1\D560/);
    expect(page.url()).not.toMatch(/2400|1560/);
  });
}

test("direct question links open the right topic, with the visit sheet next to first contact", async ({page}) => {
  await open(page, "/#faq-intendance");
  await expect(page.locator("#faq-intendance")).toHaveAttribute("open","");
  await expect(page.locator("#faq-intendance a")).toHaveAttribute("href","/intendance-residence-secondaire-corse");
  await page.goto("/#faq-audit");
  await expect(page.locator("#faq-audit a")).toBeInViewport();
  await expect(page.locator("#faq-audit a")).toHaveAttribute("href","/audit-gratuit-potentiel-locatif");
  await expect(page.locator("#faq .more-faq")).toHaveCount(0);
  await page.goto("/#faq-visite");
  await expect(page.locator("#faq-visite a[download]")).toBeVisible();
});

test("the cookie choice is two tabs from the address bar, and users can skip it", async ({page,browserName}) => {
  await page.goto("/");
  const reject=page.locator("[data-ads-choice=reject]");
  if (!(await reject.isVisible())) {
    await expect(page.locator("#ads-consent-settings")).toBeHidden();
    return;
  }
  const tab = browserName==="webkit" && process.platform==="darwin" ? "Alt+Tab" : "Tab";
  await page.keyboard.press(tab);
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press(tab);
  await expect(reject).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(reject).toBeHidden();
  await page.keyboard.press(tab);
  await expect(page.locator(".site-header .wordmark")).toBeFocused();
});

test("the decorative coast leaves both the Travo link and the five destinations clickable", async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await open(page,"/#zone");
  const links=page.locator("#zone .map-copy a,#zone .zone-list a");
  await expect(links).toHaveCount(6);
  for (const link of await links.all()) {
    await link.scrollIntoViewIfNeeded();
    for (const f of [.05,.5,.95]) {
      expect(await link.evaluate((a, f) => {
        const {left,top,width,height}=a.getBoundingClientRect();
        return [.14,.5,.86].every(y=>document.elementFromPoint(left+width*f,top+height*y)?.closest("a")===a);
      },f)).toBe(true);
    }
  }
  const team = links.first();
  await team.click();
  await expect(page).toHaveURL(origin+"/about");
  await expect(page.locator(".phone-scene img")).toHaveAttribute("alt",/deux personnages/);
  await expect(page.locator(".team-signoff")).toHaveText(/équipe Inastia/);
  await page.goBack();
  await team.press("Enter");
  await expect(page).toHaveURL(origin+"/about");
});

test("review count follows manual scrolling, keyboard navigation and wrapping", async ({page}) => {
  await open(page,"/#temoignages");
  const rank = page.locator(".review-controls [role=status]");
  const book = page.locator("#review-pages");
  await expect(rank).toHaveText(/1\s*\/\s*3/);
  await page.locator(".review-controls button").first().click();
  await expect(rank).toHaveText(/3\s*\/\s*3/);
  await book.press("ArrowLeft");
  await expect(rank).toHaveText(/2\s*\/\s*3/);
  await book.evaluate(el => { el.scrollLeft=0; });
  await expect(rank).toHaveText(/1\s*\/\s*3/);
  await expect(page.locator(".review-card a")).toHaveCount(3);
});

test("the illustrated statement has a keyboard exit and stands alone in print", async ({page}) => {
  await open(page,"/#histoire");
  await page.locator("#page-6").check();
  const trigger = page.locator("#see-report");
  await expect(trigger).toBeVisible();
  await trigger.focus();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  const report = page.locator("#owner-report");
  await expect(report).toHaveRole("dialog");
  await expect(report).toHaveAccessibleName(/relevé/i);
  await expect(report.locator("[data-dismiss]")).toBeFocused();
  const axe = await new AxeBuilder({page}).include("#owner-report").analyze();
  expect(axe.violations).toEqual([]);
  await page.emulateMedia({media:"print"});
  await expect(report.locator("#report-title")).toBeVisible();
  await expect(report.locator("[data-log=repair]")).toContainText(/Aucune dépense/);
  await expect(page.locator("#tarifs")).toBeHidden();
  await expect(report.locator("button").last()).toBeHidden();
  await page.emulateMedia({media:"screen"});
  await report.locator("a").click();
  await expect(report).not.toBeVisible();
  await expect(page.locator("#pricing-revenue")).toBeInViewport();
});

test("the book and its night ending work without a player or scripts", async ({browser,baseURL}) => {
  const c=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:mobile});
  try {
    const page=await c.newPage();
    await page.goto("/#histoire");
    await page.locator("#page-3").check();
    await page.locator("#guests-two").check();
    await expect(page.locator("#guests-answer")).toHaveText(/un lit double/, {useInnerText:true});
    await page.locator("#page-4").check();
    await page.locator("#ferry-late").check();
    await expect(page.locator("#ferry-answer")).toHaveText(/de nuit/, {useInnerText:true});
    await page.locator("#page-5").check();
    await expect(page.locator(".estimate")).toBeHidden();
    await page.locator("#page-6").check();
    await expect(page.locator("#words-6 .ledger")).toContainText("630");
    await page.locator(".daylight label").last().click();
    await page.locator(".binding").scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator(".binding img:visible").evaluate((img:HTMLImageElement) =>
      img.complete && img.naturalWidth ? img.currentSrc : "")).toContain("/dernier-soir-");
  } finally { await c.close(); }
});

test("a direct book link can be translated after a change of spread without mixing the two calculations", async ({page}) => {
  await open(page,"/#page-6");
  await expect(page.locator("#page-6")).toBeChecked();
  await page.locator("#page-5").check();
  await page.locator("#try-cost").fill("123.01");
  await page.locator("#try-cost").press("Enter");
  await expect(page.locator("#cost-feedback")).toContainText(/506[,.]99/);
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(origin+"/en/#histoire");
  await expect(page.locator("#page-5")).toBeChecked();
  await expect(page.locator("#try-cost")).toHaveValue("123.01");
  await page.locator("#page-6").check();
  await expect(page.locator("#words-6 .ledger")).toContainText("506.99");
  await expect(page.locator("[data-pricing-balance]")).toHaveText("€630.00");
  expect(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("inastia-visit-v1") || "{}")?.values?.storyCopy)).toBeUndefined();
  await page.goto("/en/#faq-revenu");
  await page.locator("#faq-revenu a").click();
  await expect(page.locator("#see-report")).toBeInViewport();
  await expect(page.locator("#words-6 .ledger")).toContainText("506.99");
  await page.locator("#page-2").check();
  await page.locator("#faq-revenu a").click();
  await expect(page.locator("#page-6")).toBeChecked();
  await expect(page.locator("#see-report")).toBeInViewport();
  await page.reload();
  await expect(page.locator("#see-report")).toBeInViewport();
  await expect(page.locator("#words-6 .ledger [data-expense]")).toBeHidden();
});
