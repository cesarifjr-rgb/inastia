import { test, expect } from "@playwright/test";

for (const prefix of ["", "/en"]) {
  const lang = prefix ? "en" : "fr";
  const home = prefix + "/";
  const about = home + "about";
  test(`${lang}: the sound film is opt-in, captioned and dismissible by keyboard`, async ({ page }) => {
    await page.setViewportSize(prefix ? { width: 375, height: 667 } : { width: 1366, height: 768 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const requests = new Set<string>();
    page.on("request", request => {
      const url = new URL(request.url());
      if (url.pathname.startsWith("/films/le-livre")) requests.add(url.pathname);
    });
    await page.goto(home);
    const link = page.locator(".book-spine");
    const film = page.locator("#cinema video");
    const sea = page.locator(".rivage video");
    await expect(link).toHaveAttribute("href", about + "#film");
    await expect(film).toHaveAttribute("preload", "none");
    await expect(film).toHaveJSProperty("paused", true);
    await expect(sea).toHaveJSProperty("paused", false);
    expect(requests.size).toBe(0);

    // Exercise the normal user gesture without playing sound through a test machine.
    await film.evaluate((el: HTMLVideoElement) => { el.muted = true; });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect.poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
    await expect(film).toHaveJSProperty("duration", 30);
    await expect(sea).toHaveJSProperty("paused", true);
    expect([...requests]).toEqual([prefix ? "/films/le-livre-mobile.mp4" : "/films/le-livre.mp4"]);
    const languages = await film.evaluate((el: HTMLVideoElement) => {
      el.textTracks[0]!.mode = "showing";
      return Array.from(el.textTracks, track => track.language);
    });
    expect(languages).toEqual([lang, prefix ? "fr" : "en"]);
    await expect.poll(() => film.evaluate((el: HTMLVideoElement) => el.textTracks[0]!.cues?.length)).toBe(10);
    await page.setViewportSize({ width: 844, height: 390 });
    const dialog = page.locator("#cinema");
    await expect.poll(() => dialog.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(film).toHaveJSProperty("paused", true);
    await expect(link).toBeFocused();
    await expect(sea).toHaveJSProperty("paused", false);
  });
  test(`${lang}: requesting the film respects a paused landscape and offers a written alternative`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(home);
    await page.locator("#cinema video").evaluate((el: HTMLVideoElement) => { el.muted = true; });
    await page.locator(".book-spine").click();
    await page.locator("#cinema button").click();
    await expect(page.locator(".rivage video")).toHaveJSProperty("paused", true);
    await page.locator(".book-spine").click();
    await page.locator("#cinema a").click();
    await expect(page).toHaveURL(new RegExp(about + "#recit$"));
    await expect(page.locator("#recit")).toBeVisible();
    await expect(page.locator("#film video")).toHaveJSProperty("paused", true);
  });
  test(`${lang}: film poster hands off to the native player only on request`, async ({page}) => {
    await page.setViewportSize(prefix ? { width:390, height:844 } : { width:1440, height:900 });
    const requests = new Set<string>();
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith("/films/le-livre")) requests.add(path);
    });
    await page.goto(about + "#film");
    const start = page.locator(".screening button");
    const video = page.locator(".screening video");
    await expect(start).toBeVisible();
    await expect(video).toHaveJSProperty("paused",true);
    expect(requests.size).toBe(0);
    await video.evaluate((el: HTMLVideoElement) => { el.muted = true; });
    await start.press("Enter");
    await expect(start).toBeHidden();
    await expect(video).toBeFocused();
    await expect(video).toHaveJSProperty("controls",true);
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
    await expect(video).toHaveJSProperty("duration",30);
    expect(requests.size).toBe(1);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true})));
    await expect(video).toHaveJSProperty("paused",true);
  });
  test.describe(`${lang}: inline film`, () => {
    test.use({ javaScriptEnabled: false });
    test("can be found and controlled without scripts", async ({page}) => {
      await page.goto(home);
      await page.locator(".book-spine").click();
      await expect(page).toHaveURL(new RegExp(about + "#film$"));
      await expect(page.locator("#film video[controls]")).toBeInViewport();
      await page.locator("#film summary").press("Enter");
      await expect(page.locator("#recit")).toBeVisible();
    });
  });
}
