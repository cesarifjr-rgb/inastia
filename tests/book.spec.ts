import { test, expect, type Page } from "@playwright/test";

async function show(page:Page,selector:string) {
  await page.locator(selector).evaluate(element =>
    element.scrollIntoView({ behavior:"instant", block:"center" }));
}

for (const [prefix, width, height] of [["",1440,900], ["/en",390,844]] as const) {
  test(`${prefix || "fr"}: the final spread can be unfolded and closed by keyboard`, async ({page}) => {
    const suffix = width < 760 ? "-mobile" : "";
    const frames = new Set<string>();
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith("/images/reliure")) frames.add(path);
    });
    await page.emulateMedia({ reducedMotion:"no-preference" });
    await page.setViewportSize({width,height});
    await page.goto(prefix + "/");
    await page.locator("[data-ads-choice=reject]").click();
    expect(frames.size).toEqual(0);
    await show(page,".binding");
    const control = page.locator("#unfold");
    await expect(page.locator(".binding")).toHaveClass(/\bready\b/);
    expect([...frames]).toEqual([`/images/reliure${suffix}.avif`]);
    await expect(control).toBeChecked();
    await expect(control).toHaveAccessibleName(prefix ? "Close the book" : "Fermer le livre");
    const leaves = page.locator(".binding .leaves");
    const pose = () => leaves.evaluate(e=>getComputedStyle(e).getPropertyValue("--folio").trim());
    expect(await pose()).toBe("47");
    await control.focus();
    await control.press("Space");
    await expect(control).not.toBeChecked();
    await expect.poll(pose).toBe("0");
    await expect(control).toHaveAccessibleName(prefix ? "Open the book" : "Ouvrir le livre");
    await control.press("Space");
    await expect(control).toBeChecked();
    await expect.poll(pose).toBe("47");
    await expect(page.locator(".volume picture:visible")).toHaveCSS("opacity","1");
    await page.locator(".daylight label").last().click();
    await show(page, ".binding");
    await expect.poll(() => page.locator(".volume img:visible").evaluate((image: HTMLImageElement) =>
      image.naturalWidth > 0 ? image.currentSrc : "")).toMatch(/dernier-soir-\d+\.avif$/);
    await expect.poll(pose).toBe("47");
    expect(frames.size).toEqual(1);
    await expect(page.locator("#contact .button")).toHaveAttribute("href",prefix+"/contact?intent=gestion");
  });

  test(`${prefix || "fr"}: each theatre requests the matching animation only on demand`, async ({page}) => {
    const suffix = width < 760 ? "-mobile" : "";
    const sequences = new Set<string>();
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith("/images/geste")) sequences.add(path);
    });
    await page.setViewportSize({width,height});
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.goto(prefix+"/");
    await page.locator("[data-ads-choice=reject]").click();
    await page.locator("#night").evaluate(el => (el as HTMLInputElement).click());
    expect(sequences.size).toBe(0);
    await show(page,".key-object");
    const stage=page.locator(".key-object");
    const src=(id:string)=>`/images/geste${id}${suffix}.avif`;
    for(const [moment, suffixName] of [[0,"-1"],[2,"-3"],[1,"-2"]] as const){
      if(moment)await page.locator(".moments label").nth(moment).click();
      await expect.poll(() => stage.evaluate(el=>getComputedStyle(el).getPropertyValue("--frames"))).toContain(src(suffixName));
      await expect(stage).toHaveClass(/\bready\b/);
    }
    expect([...sequences]).toEqual(["-1","-3","-2"].map(src));
    await page.locator(".daylight input").first().evaluate(el => (el as HTMLInputElement).click());
    await page.locator(".moments label").first().click();
    await expect.poll(() => stage.evaluate(el=>getComputedStyle(el).getPropertyValue("--frames"))).toContain(src(""));
  });

  test(`${prefix || "fr"}: the audit FAQ leads to a free review in the same language`, async ({page}) => {
    await page.goto(prefix + "/#faq-audit");
    await page.locator("[data-ads-choice=reject]").click();
    await page.locator("#faq-audit a").click();
    await expect(page.locator(".header-cta")).toHaveAttribute("href",prefix + "/contact?intent=audit");
    await page.locator(".header-cta").click();
    await expect(page.locator("#contact-intent")).toHaveValue("audit");
  });

  test(`${prefix || "fr"}: print the chosen calculation and checklist locally`, async ({page}) => {
    await page.addInitScript(() => {
      window.print = () => document.documentElement.setAttribute("data-print-request","yes");
    });
    await page.goto(prefix+"/");
    await page.locator("[data-ads-choice=reject]").click();
    const trigger=page.locator(".print-button");
    await page.locator("#pricing-revenue").fill("-1");
    await expect(trigger).toBeDisabled();
    await page.locator("#pricing-revenue").fill("854.87");
    await page.locator("#pricing-platform-rate").fill("12.5");
    await trigger.click();
    await expect(page.locator("html")).toHaveAttribute("data-print-request","yes");
    await page.emulateMedia({media:"print"});
    await expect(page.locator(".print-heading")).toBeVisible();
    await expect(page.locator(".print-value").first()).toHaveText(prefix ? "€854.87" : "854,87 €");
    await expect(page.locator(".print-value").last()).toHaveText(prefix ? "12.5%" : "12,5 %");
    await expect(page.locator(".home-hero")).toBeHidden();
    await page.evaluate(()=>window.dispatchEvent(new Event("afterprint")));
    await page.emulateMedia({media:"screen"});
    await expect(page.locator(".home-hero")).toBeVisible();
    await expect(page.locator(".print-heading")).toBeHidden();
    await page.goto(prefix+"/premiere-mise-en-location-corse");
    await page.locator(".first-check").first().click();
    await trigger.click();
    await page.emulateMedia({media:"print"});
    await expect(page.locator(".first-hero")).toBeHidden();
    await expect(page.locator(".first-check input:checked")).toHaveCount(1);
    await expect(page.locator(".first-checklist [role=status]")).toContainText("1 / 16");
    await expect(page.locator(".first-check")).toHaveCount(16);
    await expect(trigger).toBeHidden();
    await page.evaluate(()=>window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator("body")).not.toHaveClass(/\bprinting\b/);
  });
}

for(const js of [false,true]){
  test(`static book includes both poses without downloading a sheet (scripts ${js})`, async ({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled:js,reducedMotion:"reduce",viewport:{width:320,height:640}});
    try{
      const page=await ctx.newPage();
      const frames:string[]=[];
      page.on("request",request=>{ if(request.url().includes("/images/reliure"))frames.push(request.url()); });
      await page.goto("/#contact");
      if(js)await page.locator("[data-ads-choice=reject]").click();
      await show(page,".binding");
      const control=page.locator(".binding");
      const still=control.locator("img:visible");
      await expect(still).toHaveCount(1);
      if (js) await still.evaluate(img => (img as HTMLImageElement).decode());
      else {
        // A page-side decode promise can stay pending with scripting disabled
        // in Firefox. Check the loaded pixels from the test runner.
        await expect(still).toBeVisible();
        await expect.poll(() => still.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      }
      await expect(still).toHaveCSS("translate",/-50%/);
      await control.click();
      await expect(control.locator("input")).not.toBeChecked();
      await expect(still).toHaveCSS("translate","none");
      expect(frames).toEqual([]);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toEqual(320);
    }finally{await ctx.close();}
  });
}

test("the first frame of the fold retains the starting face in both directions", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 760 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/#contact");
  await expect(page.locator(".binding")).toHaveClass(/\bready\b/);
  const positions = await page.locator(".binding").evaluate(binding => {
    const volume = binding.querySelector(".volume")!;
    const still = volume.querySelector("img")!;
    const x = () => Math.round(still.getBoundingClientRect().x - volume.getBoundingClientRect().x);
    const turn = () => {
      const before = x();
      binding.querySelector("input")!.click();
      const movement = volume.getAnimations().find(a => (a as CSSTransition).transitionProperty === "--folio")!;
      movement.pause();
      movement.currentTime = 0;
      const first = x();
      movement.finish();
      return { before, first, after: x() };
    };
    return [turn(), turn()];
  });
  for (const turn of positions) {
    expect(turn.first).toBe(turn.before);
    expect(turn.after).not.toBe(turn.before);
  }
});
