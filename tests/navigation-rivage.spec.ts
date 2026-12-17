import { test, expect } from "@playwright/test";

for (const prefix of ["", "/en"]) {
  test(`Service menu supports keyboard use and deep links (${prefix || "fr"})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(prefix + "/");
    const menu = page.locator(".service-menu");
    const trigger = menu.locator("summary");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(menu.locator("a").first()).toBeFocused();
    const icons = menu.locator(".ornament img");
    await expect(icons).toHaveCount(6);
    await expect(menu.locator('a[href*="intendance"]')).toHaveCount(0);
    await expect.poll(() => icons.evaluateAll(images => images.every(image =>
      image instanceof HTMLImageElement && image.naturalWidth && image.getBoundingClientRect().width >= 36
    ))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(menu).not.toHaveAttribute("open");
    await trigger.click();
    await menu.locator('a[href$="#tarifs"]').click();
    await expect(page).toHaveURL(/#tarifs$/);
    await expect(menu).not.toHaveAttribute("open");
    await expect(page.locator("#pricing-title")).toBeInViewport();
  });

  test(`First visit keeps both choices and the fee link in view (${prefix || "fr"})`, async ({ page }) => {
    await page.goto(prefix + "/");
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [320, 568], [320, 640], [390, 568], [390, 844], [450, 568], [480, 868],
      [535, 526], [568, 320], [640, 820], [667, 375], [740, 980], [760, 526],
      [768, 1024], [844, 390], [900, 526], [1024, 768], [1280, 720], [1360, 590],
      [1440, 900], [2560, 1080],
    ] as const) {
      await page.setViewportSize({ width, height });
      const result = await page.evaluate(() => {
        const choices = document.querySelector("#ads-consent")!;
        const fees = document.querySelector(".hero-reassurance")!.getBoundingClientRect();
        return {
          cueOnPaper: getComputedStyle(document.querySelector(".scroll-cue")!).backgroundColor ===
            getComputedStyle(document.querySelector(".daylight")!).backgroundColor,
          clipped: choices.scrollWidth > choices.clientWidth,
          obscured: fees.bottom > choices.getBoundingClientRect().top ||
            document.querySelector(".hero-accent")!.getBoundingClientRect().top < document.querySelector(".site-header")!.getBoundingClientRect().bottom ||
            [".hero-actions .button", ".cape-controls", ".scroll-cue"].some(selector => {
              const rect = document.querySelector(selector)!.getBoundingClientRect();
              return rect.width < 1 || rect.top < 0 || rect.bottom > choices.getBoundingClientRect().top;
            }),
          overflow: document.documentElement.scrollWidth > innerWidth,
          controls: Array.from(choices.querySelectorAll(":scope > div > button"))
            .filter(button => button.getBoundingClientRect().height >= 44).length,
        };
      });
      expect(result, `${width}px`).toEqual({ cueOnPaper: true, clipped: false, obscured: false, overflow: false, controls: 2 });
    }
    await page.locator("[data-ads-choice=reject]").click();
    await expect(page.locator("#ads-consent")).toBeHidden();
    await page.locator("#ads-consent-settings").click();
    await expect(page.locator("#consent-analytics")).toBeVisible();
    await expect(page.locator("#consent-advertising")).toBeVisible();
  });
}
