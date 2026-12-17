import { test, expect } from "@playwright/test";
import { connection } from "./helpers/connection.ts";

for (const prefix of ["", "/en"]) {
  const lang = prefix ? "en" : "fr";
  const home = prefix + "/";
  const about = home + "about";
  test(`${lang}: the sound film is opt-in, captioned and dismissible by keyboard`, async ({ page }) => {
    await connection(page, "4g", 10);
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
    await expect(film).toHaveJSProperty("duration", 55);
    await expect(sea).toHaveJSProperty("paused", true);
    const variant = prefix ? "le-livre-en-mobile" : "le-livre";
    const av1 = await film.evaluate((v: HTMLVideoElement) => {
      const preferred = [...v.querySelectorAll("source")].find(source => !source.media || matchMedia(source.media).matches)!;
      return Boolean(v.canPlayType(preferred.type));
    });
    expect([...requests]).toEqual([`/films/${variant}${av1 ? "-av1" : ""}.mp4`]);
    const languages = await film.evaluate((el: HTMLVideoElement) => {
      el.textTracks[0]!.mode = "showing";
      return Array.from(el.textTracks, track => track.language);
    });
    expect(languages).toEqual([lang, prefix ? "fr" : "en"]);
    await expect.poll(() => film.evaluate((el: HTMLVideoElement) => el.textTracks[0]!.cues?.length)).toBe(18);
    await page.setViewportSize({ width: 844, height: 390 });
    const dialog = page.locator("#cinema");
    await expect.poll(() => dialog.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(film).toHaveJSProperty("paused", true);
    await expect(link).toBeFocused();
    // Closing returns to the book. Only a visible landscape restarts.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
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
    const synopsis = page.locator("#cinema details");
    const summary = synopsis.locator("summary");
    await summary.click();
    await expect(synopsis.locator("p")).toHaveCount(4);
    await expect(synopsis.locator("p").first()).toBeVisible();
    await expect(page.locator("#cinema video")).toHaveJSProperty("paused",true);
    await expect.poll(() => page.locator("#cinema video").evaluate((v: HTMLVideoElement) =>
      v.querySelectorAll("source").length === (v.readyState ? 4 : 0))).toBe(true);
    await expect(page).toHaveURL(new RegExp(home+"$"));
    const paragraphs = await synopsis.locator("p").allTextContents();
    await expect(synopsis.locator("a")).toHaveAttribute("href",about+"#recit");
    await synopsis.locator("a").click();
    await expect(page).toHaveURL(new RegExp(about + "#recit$"));
    await expect(page.locator("#recit")).toBeVisible();
    expect(await page.locator("#film details p").allTextContents()).toEqual(paragraphs);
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
    await expect(video).toHaveJSProperty("duration", 55);
    expect(requests.size).toBe(1);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true})));
    await expect(video).toHaveJSProperty("paused",true);
  });
  test(`${lang}: the play label leaves the pen and the signature visible`, async ({page}) => {
    await page.goto(about + "#film");
    const start = page.locator(".screening button");
    await expect(start).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320,375,390,479,480,860,1440]) {
      await page.setViewportSize({width,height:844});
      const end = await start.evaluate(button => {
        const label = [...button.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
        if (!label) throw new Error("Missing play label");
        const range = document.createRange();
        range.selectNodeContents(label);
        const box = button.getBoundingClientRect();
        const right = Math.max(range.getBoundingClientRect().right, button.querySelector("svg")!.getBoundingClientRect().right);
        return (right - box.left) / box.width;
      });
      // The pen starts 42% of the way across the poster.
      expect(end, `${width}px`).toBeLessThan(.42);
    }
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

test("the two captions are ready before play, closing stops transfers and reopening preserves the time", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height:844 });
  const links = new Set<string>();
  page.on("request", r => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith("/films/le-livre")) links.add(path);
  });
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  const video = page.locator("#cinema video");
  const link = page.locator(".book-spine");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) =>
    [...v.textTracks].map(track => track.cues?.length))).toEqual([18,18]);
  expect(links.size).toBe(0);
  await video.evaluate((v: HTMLVideoElement) => { v.muted = true; });
  await link.click();
  await expect(video).toHaveJSProperty("duration", 55);
  await video.evaluate((v: HTMLVideoElement) => { v.pause(); v.currentTime = 4.25; });
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(4.25,1);
  await page.keyboard.press("Escape");
  await expect(video).toHaveJSProperty("paused",true);
  await expect(link).toBeFocused();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.networkState)).toBeLessThan(2);
  // An idle decoder can keep its buffer. A disconnected player keeps only the time.
  if (await video.evaluate((v: HTMLVideoElement) => v.networkState === v.NETWORK_IDLE)) {
    await expect(video.locator("source")).toHaveCount(4);
    expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(4.25, 1);
  } else {
    await expect(video).toHaveJSProperty("readyState", 0);
    await expect(video.locator("source")).toHaveCount(0);
  }
  await link.click();
  await expect(video).toHaveJSProperty("duration", 55);
  await expect(video).toHaveJSProperty("paused",false);
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 2000 }).toBeGreaterThanOrEqual(4.24);
  await page.locator("#cinema button").click();
  await expect(link).toBeFocused();
  expect(links.size).toBe(1);
});

test("the printed title and the full transcript are available before the first frame", async ({ page, browserName }) => {
  await connection(page);
  await page.setViewportSize({ width:375, height:667 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const cover = page.waitForRequest(/\/films\/cap-jour.*\.mp4$/);
  await page.route(/\/films\/(cap-jour|le-livre).*\.mp4$/, async route => {
    await pending;
    await route.continue();
  });
  const screen = page.locator("#cinema");
  const reel = screen.locator("video");
  const print = screen.locator(".leader svg");
  const day = page.locator(".rivage video");
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  await reel.evaluate((video: HTMLVideoElement) => { video.muted = true; });
  try {
    await cover;
    await page.locator(".book-spine").click();
    await expect(print).toBeVisible();
    await expect(reel).toHaveJSProperty("readyState",0);
    await expect(day).toHaveJSProperty("paused",true);
    if (browserName === "chromium") {
      await expect(day.locator("source")).toHaveCount(0);
      await expect(day).toHaveJSProperty("networkState",0);
    }
    await screen.locator("summary").press("Enter");
    await expect(screen.getByRole("region")).toBeVisible();
    await expect(screen.locator("p").first()).toContainText("signe le contrat");
    await expect(screen.locator("p").last()).toContainText(/accord.*plombier.*électricien.*facture mensuelle/);
    await expect(reel.locator("source")).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);
    await screen.locator("summary").press("Space");
    await expect(print).toBeVisible();
    await expect(reel.locator("source")).toHaveCount(4);
  } finally { release(); }
  await expect.poll(() => reel.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await expect(print).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(day.locator("source")).toHaveCount(4);
  await expect(page.locator(".book-spine")).toBeFocused();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(day).toHaveCSS("opacity","1");
});

test("reading the transcript and closing the screening preserve the chosen moment", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.setViewportSize({width: 360,height:740});
  await page.goto("/en/");
  await page.locator("[data-ads-choice=reject]").click();
  const screen = page.locator("#cinema");
  const reel = screen.locator("video");
  const synopsis = screen.locator("summary");
  await reel.evaluate((v: HTMLVideoElement) => { v.muted=true; });
  for (const close of [false,true]) {
    await page.locator(".book-spine").click();
    await expect(reel).toHaveJSProperty("duration", 55);
    await reel.evaluate((v: HTMLVideoElement) => { v.pause(); v.currentTime=4.6; });
    await expect.poll(() => reel.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(4.6,1);
    await synopsis.click();
    await expect(screen.getByRole("region")).toBeVisible();
    await expect(reel).toHaveJSProperty("paused", true);
    await expect(reel.locator("source")).toHaveCount(4);
    await expect.poll(() => reel.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(4.6, 1);
    await expect(screen.getByRole("region")).toContainText("red scarf");
    if (close) {
      await page.keyboard.press("Escape");
      await expect(screen).toBeHidden();
      await page.locator(".book-spine").click();
    } else await synopsis.click();
    await expect(screen.getByRole("region")).toHaveCount(0);
    await expect(reel).toBeVisible();
    await expect(reel).toHaveJSProperty("paused",false);
    await expect.poll(() => reel.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(4.59);
    await expect(screen.locator(".leader")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(screen).toBeHidden();
    await expect(page.locator(".rivage video")).toHaveJSProperty("paused",true);
  }
});

test("an open transcript keeps a complete film playable at the right frame even offline", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  let transfers = 0;
  page.on("request", request => {
    if (/\/films\/le-livre.*\.mp4$/.test(request.url())) transfers++;
  });
  await page.goto("/en/");
  await page.locator("[data-ads-choice=reject]").click();
  const movie = page.locator("#cinema video");
  const open = page.locator(".book-spine");
  const summary = page.locator("#cinema summary");
  const time = () => movie.evaluate((v: HTMLVideoElement) => v.currentTime);
  await movie.evaluate((v: HTMLVideoElement) => { v.muted = true; });
  await open.click();
  await expect.poll(() => movie.evaluate((v: HTMLVideoElement) =>
    v.networkState === v.NETWORK_IDLE && v.buffered.length === 1 &&
    v.buffered.start(0) < 0.05 && v.buffered.end(0) > 39.95 && v.currentTime > 0.5
  ), { timeout: 15000 }).toBe(true);
  const count = transfers;
  expect(count).toBeGreaterThan(0);
  await summary.click();
  await expect(movie).toHaveJSProperty("paused", true);
  await expect(movie.locator("source")).toHaveCount(4);
  const at = await time();
  await page.context().setOffline(true);
  try {
    // Give WebKit time to discard a hidden decoder and its last frame.
    await page.waitForTimeout(5250);
    expect(await time()).toBeCloseTo(at, 2);
    await summary.click();
    await expect(movie).toHaveJSProperty("paused", false);
    await expect(page.locator("#cinema .leader")).toBeHidden();
    await expect.poll(time, { timeout: 900 }).toBeGreaterThan(at + 0.1);
    expect(await time()).toBeLessThan(at + 1);
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await expect(movie).toHaveJSProperty("paused", true);
    await expect(movie).toHaveJSProperty("networkState", 1);
    await expect(movie.locator("source")).toHaveCount(4);
    const saved = await time();
    await open.click();
    await expect.poll(time, { timeout: 900 }).toBeGreaterThan(saved + 0.1);
    expect(await time()).toBeLessThan(saved + 1);
    expect(transfers).toBe(count);
  } finally {
    await page.context().setOffline(false);
  }
});

test("closing a screening while its first bytes are still in flight disconnects it", async ({ page }) => {
  await connection(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const film = /\/films\/le-livre.*\.mp4$/;
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route(film, async route => {
    await pending;
    await route.abort();
  });
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  const video = page.locator("#cinema video");
  const open = page.locator(".book-spine");
  await video.evaluate((v: HTMLVideoElement) => { v.muted = true; });
  try {
    const [request] = await Promise.all([page.waitForRequest(film), open.click()]);
    expect(new URL(request.url()).pathname).toMatch(/-mobile(-av1)?\.mp4$/);
    // WebKit reports NETWORK_IDLE even while its initial byte range is pending.
    await expect(video).toHaveJSProperty("readyState", 0);
    await expect(video.locator("source")).toHaveCount(4);
    await expect(page.locator("#cinema .leader")).toBeVisible();
    await page.locator("#cinema button").click();
    await expect(open).toBeFocused();
    await expect(video).toHaveJSProperty("paused", true);
    await expect(video).toHaveJSProperty("networkState", 0);
    await expect(video).not.toHaveAttribute("src");
    await expect(video).toHaveJSProperty("readyState", 0);
    await expect(video.locator("source")).toHaveCount(0);
  } finally { release(); }
});
