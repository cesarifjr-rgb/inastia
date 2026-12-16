import { test, expect, type Page } from "@playwright/test";

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:4100");
const home = (lang: string) => lang + "/";
const management = "/gestion-airbnb-corse-du-sud";
const first = "/premiere-mise-en-location-corse";
const mobile = { width:390, height:844 };
test.use({ viewport:mobile, reducedMotion:"reduce" });
test.beforeEach(async ({ page }) => {
  await page.route("**/*", route => {
    const req = route.request();
    const url = new URL(req.url());
    return req.method() === "GET" && !url.pathname.startsWith("/api/") && url.origin === base.origin
      ? route.continue() : route.abort();
  });
});

async function start(page: Page, path: string): Promise<void> {
  await page.goto(path);
  const reject = page.locator("[data-ads-choice=reject]");
  if (await reject.isVisible()) await reject.click();
}

for (const prefix of ["", "/en"]) {
  const title = prefix || "fr";
  const en = !!prefix;
  test(`${title} • the first visit, bookings and repair approval lead to an optional question`, async ({page}) => {
    await start(page, home(prefix));
    await page.locator(".scroll-cue").click();
    await expect(page.locator("#words-1")).toHaveText(en ? /sign.*20%.*VAT/s : /signez.*20\s?%.*TTC/s, { useInnerText:true });
    await page.locator("#page-2").check();
    const choice = page.locator("#plan-first");
    await expect(choice).toBeChecked();
    await expect(page.locator("#plan-answer")).toHaveText(en ? /professional photography/ : /photos professionnelles/, {useInnerText:true});
    await choice.press("ArrowRight");
    await expect(page.locator("#plan-transfer")).toBeChecked();
    await expect(page.locator("#plan-answer")).toHaveText(en ? /confirmed bookings/ : /réservations déjà confirmées/, {useInnerText:true});
    await page.locator("#page-3").check();
    await expect(page.locator("#words-3")).toContainText(en ? /beds.*towels/s : /lits.*serviettes/s);
    await page.locator("#page-4").check();
    await expect(page.locator("#words-4")).toContainText(en ? /keys.*24\/7/s : /clés.*24\s?h\/24/s);
    await page.locator("#page-5").check();
    await expect(page.locator("#words-5")).toContainText(en ? /cost.*approval.*plumber.*electrician/ : /coût.*accord.*plombier.*électricien/);
    await expect(page.locator("#unfold")).toBeChecked();
    await page.locator("#contact .button").click();
    await expect(page).toHaveURL(base.origin + prefix + "/contact?intent=gestion");
    await expect(page.locator("#message")).toBeVisible();
    await expect(page.locator("#message")).toHaveValue("");
    await page.locator("#suggest-plan").click();
    await expect(page.locator("#message")).toHaveValue(en ? /confirmed bookings/ : /réservations déjà confirmées/);
    await expect(page.locator(".offers")).not.toHaveAttribute("open", "");
    await expect(page.locator("#marketingEmail")).not.toBeChecked();
    await expect(page.locator("#marketingPhone")).not.toBeChecked();
    await page.locator("#message").fill("Private message 845");
    await page.locator("#firstName").fill("PrivatePerson");
    expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain("Private");
  });

  test(`${title} • a previous date choice cannot reappear in the new book, film or letter`,async ({page})=>{
    await page.addInitScript(() => {
      if (sessionStorage.getItem("inastia-visit-v1")) return;
      sessionStorage.setItem("inastia-visit-v1", JSON.stringify({
        at: Date.now(), values: { week:15, includeWeek:true },
      }));
    });
    await start(page, home(prefix));
    await expect(page.locator(".scroll-cue")).toHaveAccessibleName(en ? "How it works" : "Voir les étapes");
    await expect(page.locator("[data-choose-week], #suggest-week, input[name=week]")).toHaveCount(0);
    const legacy = /(?:15|22)\s+(?:août|August)|August\s+(?:15|22)|Garder ma semaine|Keep a week for me/i;
    await expect(page.locator("#histoire")).not.toContainText(legacy);
    await expect(page.locator("#cinema")).not.toContainText(legacy);
    await expect(page.locator("#page-1")).toBeChecked();
    await page.goto(prefix + "/contact?intent=gestion");
    await expect(page.locator("#message")).toHaveValue("");
    await expect(page.locator("#suggest-plan")).toBeHidden();
    await expect(page.locator("#contact-form")).not.toContainText(legacy);
    await page.goto(home(prefix)+"#histoire");
    await page.locator("#page-2").check();
    await page.locator("#plan-transfer").check();
    // Read near the bottom of the mobile spread, then use the chapter controls.
    await page.locator("#plan-transfer").evaluate(input => input.scrollIntoView({block:"center",behavior:"instant"}));
    await expect.poll(() => page.locator("#page-3").evaluate(input => {
      const r=input.getBoundingClientRect();
      return [.1,.5,.9].every(f=>document.elementFromPoint(r.left+r.width/2,r.top+f*r.height)===input);
    })).toBe(true);
    await page.locator("#page-3").check();
    await expect(page.locator("#story-title")).toBeInViewport();
    await expect(page.locator(".spread:visible figure")).toBeInViewport();
    await page.goto(prefix + "/contact?intent=gestion");
    await expect(page.locator("#message")).toHaveValue("");
    await expect(page.locator("#suggest-plan")).toBeVisible();
    await page.locator("#suggest-plan").click();
    await expect(page.locator("#message")).not.toHaveValue(legacy);
  });

  test(`${title} • first visit checklist is shared by the three owner routes and downloads locally`, async ({page})=>{
    const pdf = "/documents/inastia-" + (en ? "first-visit" : "premiere-visite") + ".pdf";
    for (const path of ["/",management,first]) {
      await start(page,prefix + path);
      if (path === "/") await page.locator("#faq-visite summary").click();
      const sheet = page.locator("main a[download]");
      await expect(sheet).toBeVisible();
      await expect(sheet).toHaveAttribute("href",pdf);
      await expect(sheet).toHaveAccessibleName(en ? "My visit checklist (PDF)" : "Ma fiche de visite (PDF)");
    }
    const response = await page.request.get(pdf,{maxRedirects:0});
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^application\/pdf/);
    const bytes=await response.body();
    expect(bytes.subarray(0,5).toString()).toBe("%PDF-");
    expect(bytes.length).toBeLessThan(550_000);
    expect(bytes.toString("latin1")).toContain("/AcroForm");
  });

  test(`${title} • a declared rental situation overrides the example, preserving any message already written`,async ({page})=>{
    await start(page,home(prefix)+"#histoire");
    await page.locator("#page-2").check();
    await page.locator("#plan-transfer").check();
    await page.locator("#contact .button").click();
    const question=page.locator("#suggest-plan");
    const situation=page.locator("#rentalSituation");
    await expect(question).toBeVisible();
    await page.locator("#contact-project summary").click();
    await situation.selectOption("premiere");
    await expect(question).toBeHidden();
    await situation.selectOption("existante");
    await question.click();
    const message = page.locator("#message");
    const chosen = await message.inputValue();
    expect(chosen).toMatch(en ? /confirmed bookings/ : /réservations déjà confirmées/);
    await situation.selectOption("premiere");
    await expect(message).toHaveValue(chosen);
    await question.click();
    await expect(message).toHaveValue("");
    await expect(question).toBeHidden();
  });

  for (const path of ["/", management]) {
    test(`${title} ${path} • browser restoration and paper receipt give the same total`, async ({ page }) => {
      await start(page,prefix + path);
      const amount = page.locator("#pricing-revenue");
      const rate = page.locator("#pricing-platform-rate");
      await amount.fill("8400");
      await rate.fill("12");
      const verify = async () => {
        await expect(amount).toHaveValue("8400");
        await expect(rate).toHaveValue("12");
        await expect(page.locator("[data-platform-fees]")).toHaveText(/1\D008[.,]00/);
        await expect(page.locator("[data-management-fees]")).toHaveText(/1\D680[.,]00/);
        await expect(page.locator("[data-pricing-balance]")).toHaveText(/5\D712[.,]00/);
        await expect(page.locator(".print-value").first()).toHaveText(/8\D400[.,]00/);
        await expect(page.locator(".print-value").last()).toHaveText(/12\s?%/);
      };
      await verify();
      await page.locator(".pricing-calculator a.button").click();
      await expect(page.locator("#message")).toHaveValue("");
      await page.goBack({waitUntil:"commit"});
      await verify();
      await page.evaluate(() => {
        document.querySelector("[data-pricing-balance]")!.textContent = "";
        window.dispatchEvent(new Event("beforeprint"));
      });
      await verify();
      await page.locator("#include-receipt").check();
      await page.locator(".pricing-calculator a.button").click();
      await expect(page).toHaveURL(base.origin + prefix + "/contact?intent=gestion");
      await expect(page.locator("#message")).toHaveValue(/8\D400.*12.*1\D680.*5\D712/);
      await page.locator("#remove-receipt").click();
      await expect(page.locator("#message")).toHaveValue("");
    });
  }

  test(`${title} • an owner’s sector and rental situation are suggestions, never locked`, async ({page}) => {
    await start(page,prefix + "/conciergerie-airbnb-porto-vecchio");
    await page.locator(".page-hero .button").click();
    await expect(page.locator("#location")).toHaveValue("");
    await page.locator("#suggest-town").click();
    await expect(page.locator("#location")).toHaveValue("Porto-Vecchio");
    await page.locator("#location").fill("Lecci");
    await expect(page.locator("#location")).toHaveValue("Lecci");
    await page.goto(prefix + first);
    await page.locator(".first-primary").click();
    await expect(page.locator("#contact-intent")).toHaveValue("audit");
    await expect(page.locator("#rentalSituation")).toHaveValue("premiere");
    await page.locator("#rentalSituation").selectOption("changement");
    await page.locator(".language-link").click();
    await expect(page.locator("#rentalSituation")).toHaveValue("changement");
    await page.goto(prefix + management + "#reprise-gestion");
    await page.locator(".management-handover-footer a").click();
    await expect(page.locator("#rentalSituation")).toBeVisible();
    await expect(page.locator("#rentalSituation")).toHaveValue("existante");
  });

  test(`${title} • control label follows the visible side, and the reply covers bags`, async ({page}) => {
    await start(page, home(prefix)+"#la-cle");
    const control = page.locator("#turn-key");
    await expect(control).toHaveAccessibleName(en ? "Turn the key" : "Tourner la clé");
    await control.press("Space");
    await expect(control).toHaveAccessibleName(en ? "Back to the guests" : "Revenir côté voyageurs");
    await expect(page.locator(".instant-0 .team")).toHaveText(en ? /bags/ : /valises/, { useInnerText:true });
    for (const el of await page.locator(".rating-summary a,.review-card a").all()) {
      expect((await el.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await page.goto(prefix + management + "#gestion-au-quotidien");
    await page.locator(".management-art-controls label").last().click();
    await expect(page.locator('[data-management-copy="home"]')).toBeInViewport({ratio: .98});
    await page.locator('[data-management-copy="home"] a').click();
    await expect(page.locator("#section-3")).toHaveAttribute("open","");
  });

  test(`${title} • prices, checklist and an open service survive the language switch`,async ({page})=>{
    const alt = en ? "" : "/en";
    await start(page, home(prefix)+"#tarifs");
    await page.locator("#pricing-revenue").fill("7293.42");
    await page.locator("#pricing-platform-rate").fill("12.17");
    await page.locator(".language-link").click();
    await expect(page).toHaveURL(base.origin + alt + "/#tarifs");
    await expect(page.locator("#pricing-revenue")).toHaveValue("7293.42");
    await expect(page.locator("#pricing-platform-rate")).toHaveValue("12.17");
    await page.goto(prefix+first+"#les-reperes");
    const boxes = page.locator(".first-check input");
    await boxes.first().check();
    await page.locator(".language-link").click();
    await expect(boxes.first()).toBeChecked();
    await expect(page.locator("[data-done]").first()).toHaveText("1 / 4");
    await page.locator("[data-remaining]").click();
    await expect(boxes.nth(1)).toBeFocused();
    await page.goto(prefix+management+"#section-6");
    await page.locator(".language-link").click();
    await expect(page.locator("#section-6")).toHaveAttribute("open","");
  });
}

test("changing language keeps a paused night, the current chapter and project choice",async ({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await start(page,"/");
  await page.locator(".daylight label").last().click();
  await page.locator("#motion-toggle").click();
  await page.locator(".scroll-cue").click();
  await page.locator("#page-2").check();
  await page.locator("#plan-transfer").check();
  await page.locator("#page-3").click();
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(base.origin + "/en/#histoire");
  await expect(page.locator("#night")).toBeChecked();
  await expect(page.locator("#motion-toggle")).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("#page-3")).toBeChecked();
  await expect(page.locator("#plan-transfer")).toBeChecked();
  await page.locator(".scroll-cue").click();
  await expect(page.locator("#page-1")).toBeChecked();
});

test("mobile numbers, local validation and recovery",async ({page})=>{
  await start(page,"/#tarifs");
  const amount=page.locator("#pricing-revenue");
  const rate=page.locator("#pricing-platform-rate");
  await rate.fill("12.17");
  await page.evaluate(()=>document.fonts.ready);
  for (const width of [320,375,380,390,430,600,761,960,1280]) {
    await page.setViewportSize({width,height:844});
    for (const value of ["12500.75","1000000","999999.99"]) {
      await amount.fill(value);
      await amount.blur();
      expect(await amount.evaluate((input:HTMLInputElement) => {
        const ctx = document.createElement("canvas").getContext("2d")!;
        const css = getComputedStyle(input);
        ctx.font = css.font;
        const space = input.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
        return space - ctx.measureText(input.value).width;
      }), String(width)+"px").toBeGreaterThan(10);
    }
  }
  await amount.fill("2400.003");
  await expect(page.locator("#pricing-error")).toHaveText(/montant.*décimales/i);
  await expect(rate).toHaveValue("12.17");
  await amount.fill("2400");
  await rate.fill("101");
  await expect(page.locator("#pricing-error")).toHaveText(/taux.*100/);
  await expect(amount).toHaveValue("2400");
  await rate.fill("3");
  await expect(page.locator("[data-pricing-balance]")).toHaveText(/1\D848,00/);
});

test("both onboarding examples remain available without scripts",async ({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:mobile});
  try {
    const page=await ctx.newPage();
    await page.goto("/#histoire");
    await page.locator("#page-2").check();
    await page.locator("#plan-transfer").check();
    await expect(page.locator("#plan-answer")).toHaveText(/réservations déjà confirmées/,{useInnerText:true});
    await page.locator("#plan-first").check();
    await expect(page.locator("#plan-answer")).toHaveText(/vérifions les équipements/,{useInnerText:true});
    await page.locator("#page-5").click();
    await expect(page.locator("#words-5")).toHaveText(/accord.*plombier/,{useInnerText:true});
    await expect(page.locator("#unfold")).toBeChecked();
    await expect(page).toHaveURL(base.origin+"/#histoire");
  } finally {await ctx.close();}
});

test("without browser storage, the calculation stays visible and the letter opens empty on the next tap", async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(window, "sessionStorage", {
    get() { throw new DOMException("Test", "SecurityError"); },
  }));
  await start(page, "/#tarifs");
  await page.locator("#pricing-revenue").fill("8400");
  await page.locator("#pricing-platform-rate").fill("12");
  await page.locator("#include-receipt").check();
  await page.locator(".pricing-calculator a.button").click();
  await expect(page.locator(".no-storage")).toBeVisible();
  await expect(page.locator("[data-pricing-balance]")).toHaveText(/5\D712[.,]00/);
  await page.locator(".pricing-calculator a.button").click();
  await expect(page.locator("#message")).toHaveValue("");
});

test("a stale fragment does not override the visible section when translating",async ({page}) => {
  await start(page, "/#histoire");
  await page.locator("#tarifs").evaluate(section => section.scrollIntoView({behavior:"instant"}));
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(base.origin + "/en/#tarifs");
  await expect(page.locator("#pricing-title")).toBeInViewport();
  await page.goto(management);
  await page.locator("#section-5 summary").click();
  await page.locator("#section-5").evaluate(section => section.scrollIntoView({behavior:"instant"}));
  await page.locator(".language-link").click();
  await expect(page.locator("#section-5")).toHaveAttribute("open", "");
});

test("the header button returns to the current letter without dropping edits",async ({page}) => {
  await page.setViewportSize({width:1440,height:910});
  await start(page, "/contact?intent=intendance");
  await page.locator("#message").fill("My private draft");
  await page.locator(".header-cta").click();
  await expect(page.locator("#contact-intent")).toHaveValue("intendance");
  await expect(page.locator("#message")).toHaveValue("My private draft");
  await expect(page.locator("#contact-form-title")).toBeInViewport();
});

test("choices expire within the tab and a fresh visit never inherits a receipt", async ({page}) => {
  await page.clock.install();
  await start(page,"/#histoire");
  await page.locator("#page-2").check();
  await page.locator("#plan-transfer").check();
  await page.locator("#pricing-revenue").fill("7777.07");
  await page.clock.fastForward("30:01");
  expect(await page.evaluate(() => sessionStorage.getItem("inastia-visit-v1"))).toBeNull();
  await page.goto("/contact?intent=gestion");
  await expect(page.locator("#suggest-plan")).toBeHidden();
  await expect(page.locator("#message")).toHaveValue("");
});

test("a page turn never changes the chosen radio and a rapid second stroke replaces the first", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await start(page, "/#histoire");
  await expect(page.locator(".encounter .print button")).toBeVisible();
  await page.locator("#page-2").check();
  await expect(page.locator(".leaf")).toHaveCount(0);
  const pen = page.locator("#projet .nib");
  await page.locator("#plan-first").click();
  await expect(pen).toBeVisible();
  await page.locator("#plan-transfer").click();
  await expect(page.locator("#plan-first ~ svg path")).not.toHaveAttribute("style");
  await page.locator("#page-3").click();
  await expect(page.locator(".leaf [name], .leaf [id]")).toHaveCount(0);
  await expect(page.locator("#plan-transfer")).toBeChecked();
  await expect(pen).toBeHidden();
  await page.locator("#page-2").click();
  await expect(page.locator("#plan-transfer")).toBeChecked();
  await expect(page.locator("#plan-transfer ~ svg")).toBeVisible();
});

test("the stamp and calculation are individually reversible across a translation", async ({page}) => {
  await start(page,"/#histoire");
  await page.locator("#page-2").check();
  await page.locator("#plan-transfer").check();
  await page.locator("#pricing-revenue").fill("8400");
  await page.locator("#pricing-platform-rate").fill("12");
  await page.locator("#include-receipt").check();
  await page.locator(".pricing-calculator a.button").click();
  const stamp = page.locator(".letter-seal");
  const suggestion = page.locator("#suggest-plan");
  const message = page.locator("#message");
  await expect(stamp).toHaveCSS("position","static");
  expect((await stamp.boundingBox())!.height).toBeGreaterThan(43);
  await expect(stamp).toContainText("CLÉS");
  await suggestion.click();
  await expect(message).toHaveValue(/5\D712.*\n.*réservations déjà confirmées/);
  await page.locator(".language-link").click();
  await expect(suggestion).toHaveAccessibleName("Remove suggestion");
  await expect(message).toHaveValue(/5\D712.*\n.*confirmed bookings/);
  await suggestion.click();
  await expect(message).not.toHaveValue(/confirmed bookings/);
  await expect(message).toHaveValue(/5\D712/);
  await message.fill("A personal introduction\n" + await message.inputValue());
  await page.locator("#remove-receipt").click();
  await expect(message).toHaveValue("A personal introduction");
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain("A personal introduction");
});

test("questions on the visit, fees and the first call are close to the corresponding actions",async ({page})=>{
  await start(page,"/#services");
  await page.locator("#page-3").click();
  await page.locator("#faq-visite summary").click();
  await expect(page.locator("#faq-visite a[download]")).toHaveAttribute("href","/documents/inastia-premiere-visite.pdf");
  await expect(page.locator("#faq-visite .faq-answer p")).toContainText("réservations en cours");
  await page.locator("#tarifs .terms summary").click();
  await expect(page.locator("#tarifs .terms p")).toContainText("deux mois");
  await expect(page.locator("#tarifs .terms a")).toHaveAttribute("href","/cgv");
  await expect(page.locator("#faq #processus summary")).toBeVisible();
  await expect(page.locator("main .faq-list details:not(.more-faq),main #tarifs .terms")).toHaveCount(12);
});
