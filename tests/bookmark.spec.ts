import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport:{ width:390, height:844 }, hasTouch:true, reducedMotion:"reduce" });

// Safe to replay on the deployed site. No enquiry, analytics request or third-party service.
test.beforeEach(async ({page, baseURL}) => {
  const origin = new URL(baseURL!).origin;
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.origin === origin && !url.pathname.startsWith("/api/") && route.request().method() === "GET"
      ? route.continue() : route.abort();
  });
});

async function start(page: Page, path: string): Promise<void> {
  await page.goto(path);
  const reject = page.locator("[data-ads-choice=reject]");
  if (await reject.isVisible()) await reject.click();
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".scroll-cue").tap();
  await expect(page.locator(".encounter .print button")).toBeVisible();
}

for (const prefix of ["", "/en"]) {
  const en = !!prefix;
  const lang = en ? "EN" : "FR";

  test(lang + " • a choice stays recognisable in the book, the statement and the return trip", async ({page}) => {
    await start(page, prefix + "/");
    const last = page.locator(".last-choice");
    const report = page.locator("#owner-report");
    const controls = [
      ["plan", "#plan-transfer", "2"],
      ["guests", "#guests-two", "3"],
      ["ferry", "#ferry-late", "4"],
    ] as const;
    for (const [key, option, chapter] of controls) {
      await page.locator("#page-" + chapter).check();
      await page.locator(option).check();
      const note = (await page.locator("#" + key + "-answer [data-entry]:visible").innerText()).trim();
      await page.locator("#page-6").check();
      await expect(last.locator("strong")).toHaveText(note);
      await last.press("Enter");
      await expect(page.locator(option)).toBeFocused();
      await expect(page.locator(option)).toBeInViewport({ratio:1});
      await page.locator("#page-6").check();
      await page.locator("#see-report").click();
      await expect(report.locator("[aria-current=true]")).toHaveAttribute("data-edit", key);
      const row = report.locator("[data-log=" + key + "]");
      await expect(row).toHaveText(note);
      // The value in the second column is part of the same tappable row.
      await row.scrollIntoViewIfNeeded();
      const box = (await row.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(report).not.toBeVisible();
      await expect(page.locator("#page-" + chapter)).toBeChecked();
      await expect(page.locator(option)).toBeFocused();
    }
    await expect(page.locator("#night")).toBeChecked();
    await expect(page.locator("#ferry-answer")).toHaveText(en ? /10:10 pm/ : /22\s?h\s?10/, {useInnerText:true});
    const scene = page.locator(".arrival-page figure");
    const light = () => scene.evaluate(el => getComputedStyle(el, "::after").opacity);
    expect(Number(await light())).toBeGreaterThan(.8);
    await page.locator("#ferry-late").press("ArrowLeft");
    await expect(page.locator("#night")).not.toBeChecked();
    expect(await light()).toBe("0");
  });

  test(lang + " • decimals, errors, approval, reversal and print tell the same story", async ({page}) => {
    await start(page, prefix + "/");
    await page.locator("#page-5").check();
    const cost = page.locator("#try-cost");
    const message = page.locator("#cost-feedback");
    const toggle = page.locator(".estimate button");
    const balance = page.locator(".example-total strong");
    for (const invalid of ["", "0", "-9", "1,20.5", "2e2", "75,345", "1000000.01"]) {
      await cost.fill(invalid);
      await toggle.click();
      await expect(cost).toHaveAttribute("aria-invalid","true");
      await expect(cost).toBeFocused();
      await expect(balance).toContainText("630");
      await expect(message).toContainText(en ? "nearest cent" : "au centime");
    }
    await cost.fill("0,01");
    await cost.press("Enter");
    await expect(balance).toHaveText(/629[.,]99/);
    // Replacing an approved number must not approve the new one.
    await cost.fill("90.5");
    await expect(balance).toContainText("630");
    await toggle.click();
    await expect(balance).toHaveText(/539[.,]50/);
    await expect(message).toContainText(en ? "unchanged" : "inchangés");
    await page.locator(".repair-page .turn-links").getByRole("button", { name:en ? /repair/ : /réparation/ }).click();
    await expect(page.locator("#words-6 .ledger dd").nth(2)).toContainText("200");
    await page.locator("#see-report").click();
    const report = page.locator("#owner-report");
    await expect(report.locator("[aria-current]")).toHaveAttribute("data-edit","repair");
    await expect(report.locator("[data-log=repair]")).toHaveText(/90[.,]50/);
    const axe = await new AxeBuilder({ page }).include("#owner-report").analyze();
    expect(axe.violations).toEqual([]);
    await page.emulateMedia({media:"print"});
    await expect(report.locator(".edit-hint")).toBeHidden();
    await expect(report.locator(".ledger")).toContainText(/539[.,]50/);
    await page.emulateMedia({media:"screen"});
    await report.locator("[data-edit=repair]").press("Enter");
    await expect(toggle).toBeFocused();
    await toggle.press("Space");
    await expect(balance).toContainText("630");
    await expect(message).toContainText(en ? "undone" : "annulé");
    await page.locator("#page-6").check();
    await expect(page.locator("#words-6 .ledger [data-expense]")).toBeHidden();
    await expect(page.locator(".last-choice")).toContainText(en ? "No cost" : "Aucune dépense");
    await page.locator(".last-choice").click();
    await expect(cost).toBeFocused();
    expect(await page.evaluate(() => location.href + JSON.stringify(sessionStorage))).not.toMatch(/90[.,]5|539[.,]50|9050/);
  });

  test(lang + " • the active rental path and key hint match the selected perspective", async ({page}) => {
    await start(page, prefix + "/");
    await page.locator("#page-2").check();
    const link = page.locator("#plan-answer a:visible");
    await expect(link).toHaveAttribute("href", prefix + "/premiere-mise-en-location-corse");
    await page.locator("#plan-transfer").check();
    await expect(link).toHaveAttribute("href", prefix + "/gestion-airbnb-corse-du-sud#reprise-gestion");
    const toggle = page.locator("#turn-key");
    await expect(toggle).toHaveAccessibleDescription(en ? "See what Inastia does for you" : "Voir ce qu’Inastia fait pour vous");
    await toggle.press("Space");
    await expect(toggle).toHaveAccessibleDescription(en ? "See the guests’ perspective" : "Retrouver le point de vue des voyageurs");
  });
}

test("changing language keeps the latest choice without carrying over an unapproved amount", async ({page}) => {
  await start(page, "/");
  await page.locator("#page-4").check();
  await page.locator("#ferry-late").check();
  await page.locator("#page-5").check();
  await page.locator("#try-cost").fill("123,47");
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(/\/en\/#histoire$/);
  await expect(page.locator("#try-cost")).toBeVisible();
  await expect(page.locator("#page-5")).toBeChecked();
  await expect(page.locator("#try-cost")).toHaveValue("");
  await page.locator("#page-6").check();
  await expect(page.locator(".last-choice")).toContainText("Late ferry");
  await expect(page.locator("#words-6 .ledger")).toContainText("630");
  await page.locator(".last-choice").click();
  await expect(page.locator("#ferry-late")).toBeFocused();
});

for (const [width, height] of [[320,568], [360,740], [375,667], [390,844], [430,932]] as const) {
  test("the whole decision fits after a delayed arrival at " + width + " × " + height, async ({page}) => {
    await page.setViewportSize({width, height});
    for (const root of ["/", "/en/"]) {
      await start(page, root);
      await page.locator("#page-4").tap();
      await page.locator("#ferry-late").tap();
      await page.locator("#page-5").tap();
      await page.locator("#try-cost").fill("90,50");
      await page.locator(".estimate button").tap();
      const feedback = page.locator("#cost-feedback");
      await expect(feedback).toHaveText(/539[.,]50/);
      await expect(feedback).toBeInViewport({ratio:1});
      const box = (await feedback.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      await expect(page.locator(".estimate button")).toBeInViewport({ratio:1});
      await page.locator("#page-6").tap();
      await expect(page.locator("#words-6 .ledger div").last()).toBeInViewport({ratio:1});
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const blank = await page.locator("#words-6 + .turn-links").evaluate(links =>
        links.closest("article")!.getBoundingClientRect().bottom - links.getBoundingClientRect().bottom);
      expect(blank).toBeLessThan(90);
    }
  });
}

test("native choices made while the book is downloading survive its first render", async ({page}) => {
  let release!: () => void;
  const downloading = new Promise<void>(resume => { release = resume; });
  await page.route("**/assets/album-client-*.js", async route => {
    await downloading;
    await route.fallback();
  });
  try {
    await page.goto("/");
    await page.locator("[data-ads-choice=reject]").click();
    await page.locator(".scroll-cue").tap();
    await page.locator("#page-3").tap();
    await page.locator("#guests-two").tap();
    await page.locator("#page-4").tap();
    await page.locator("#ferry-late").tap();
    await expect(page.locator("#histoire")).toHaveAttribute("data-album", /album-client/);
    await expect(page.locator("#night")).toBeChecked();
    await expect(page.locator("#ferry-answer")).toHaveText(/de nuit/, {useInnerText:true});
  } finally {
    release();
  }
  await expect(page.locator(".arrival-page .print button")).toBeVisible();
  await expect(page.locator("#ferry-late")).toBeChecked();
  await page.locator("#page-6").tap();
  await expect(page.locator(".last-choice")).toContainText("Remise des clés décalée");
  await page.locator("#see-report").tap();
  await expect(page.locator("[data-log=guests]")).toContainText("2 voyageurs");
  await expect(page.locator("[data-log=ferry]")).toContainText("Ferry en retard");
});
