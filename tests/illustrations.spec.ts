import { test, expect } from "@playwright/test";
import sharp from "sharp";

test("the two inks align at the waterline across portrait, square and landscape paintings", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const lights = page.locator(".daylight label");
  const image = page.locator(".rivage img");
  await lights.last().click();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  for (const [width, height, ratio] of [
    [390,844,.8], [320,568,1], [1440,900,2.34375], [768,1024,1], [844,390,2.34375], [390,844,.8],
  ] as const) {
    await page.setViewportSize({ width, height });
    // The browser reports density-adjusted intrinsic dimensions in whole
    // CSS pixels. The encoded sizes are verified exactly in scripts/assets.
    await expect.poll(() => image.evaluate((img: HTMLImageElement, ratio) =>
      img.naturalWidth > 0 && Math.abs(img.naturalHeight - img.naturalWidth / ratio) <= 1.5, ratio
    )).toBe(true);
    const view = await image.evaluate((img: HTMLImageElement) => {
      const area = img.getBoundingClientRect();
      const bounds = Array.from(document.querySelectorAll(".mast .mark"), mark => {
        const {x,y,width,height} = mark.getBoundingClientRect();
        return [x,y,width,height];
      });
      return { bounds, url: new URL(img.currentSrc).pathname, ratio: area.width / area.height };
    });
    expect(view.ratio).toBeCloseTo(ratio, 3);
    expect(view.bounds).toHaveLength(2);
    expect(view.bounds[0]).toEqual(view.bounds[1]);
    await expect(page.locator(".moonlight")).toHaveCSS("background-image", new RegExp(view.url.replace("cap-jour-", "cap-nuit-")));
    await expect(page.getByRole("heading", { level:1 })).toHaveCount(1);
  }
  await expect(page.locator(".moonlight .mast")).toHaveCSS("color", "rgb(255, 243, 215)");
  await lights.first().click();
  await expect(page.locator(".rivage .mast")).toHaveCSS("color", "rgb(16, 46, 128)");
});

test("mobile navigation loads the painted icons only when opened", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("#mobile-menu");
  const icons = menu.locator(".ornament img");
  await expect(icons).toHaveCount(10);
  await expect(menu.locator('a[href*="intendance"]')).toHaveCount(0);
  await expect(menu).toBeHidden();
  expect(await page.evaluate(() => performance.getEntriesByType("resource").some(r =>
    r.name.includes("/images/objet-bouquet-")
  ))).toBe(false);
  await page.locator(".menu-toggle").click();
  await expect(menu).toBeVisible();
  for (const icon of await icons.all()) {
    await icon.scrollIntoViewIfNeeded();
    await expect.poll(() => icon.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(icon).toHaveAttribute("alt", "");
  }
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("painted coastal captions retain printed lettering after compositing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.setViewportSize({ width:1280, height:820 });
  for (const [route, selector] of [["/", ".coast-art p i"], ["/conciergerie-airbnb-porto-vecchio", "figcaption i"]] as const) {
    await page.goto(route);
    const caption = page.locator(selector).first();
    await caption.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await expect(caption).toHaveText(/\S+/);
    // A previous compositor issue made the text visually blank while the
    // accessible label and bounding rectangle remained intact.
    const pixels = await sharp(await caption.screenshot()).greyscale().raw().toBuffer();
    expect(pixels.filter(v => v < 90).length).toBeGreaterThan(50);
  }
});

test("replay controls keep a light paper background while the book texture is unavailable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.setViewportSize({ width:390, height:844 });
  await page.route(/\/images\/(?:feuillet|carnet)\.webp$/, route => route.abort());
  await page.goto("/");
  await page.locator('[data-ads-choice="reject"]').click();
  await page.locator("#histoire").scrollIntoViewIfNeeded();
  for (const width of [390,761]) {
    await page.setViewportSize({ width, height:844 });
    for (const chapter of [3,4,5]) {
      await page.locator(`#page-${chapter}`).check();
      const button = page.locator(".spread .print button").nth(chapter - 1);
      await expect(button).toBeVisible();
      // Measure the composited paper behind the ink, including both layers of the book.
      const pixels = await sharp(await button.screenshot({ animations:"disabled" })).greyscale().raw().toBuffer();
      expect(pixels.filter(v => v > 190).length).toBeGreaterThan(pixels.length * .75);
    }
  }
});

test.describe("phone at 1.75×", () => {
  test.use({ viewport: { width:412, height:823 }, deviceScaleFactor:1.75, reducedMotion:"reduce" });
  test("only the chosen size of each cover is requested, with night on demand", async ({ page }) => {
    const plates = new Set<string>();
    page.on("request", r => {
      const file = new URL(r.url()).pathname;
      if (file.startsWith("/images/cap-")) plates.add(file);
    });
    await page.goto("/");
    await page.locator(".rivage img").evaluate((i: HTMLImageElement) => i.decode());
    expect([...plates]).toEqual(["/images/cap-jour-832.avif"]);
    await page.locator(".daylight label").last().click();
    await expect(page.locator(".moonlight")).toHaveCSS("opacity", "1");
    expect([...plates]).toEqual(["/images/cap-jour-832.avif", "/images/cap-nuit-832.avif"]);
  });
});
