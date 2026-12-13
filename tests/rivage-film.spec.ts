import { expect, test, type Page } from "@playwright/test";
import { statSync } from "node:fs";

function filmRequests(page: Page): Set<string> {
  const requests = new Set<string>();
  page.on("request", request => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/films/")) requests.add(pathname);
  });
  return requests;
}

async function playing(page: Page): Promise<void> {
  const film = page.locator(".rivage video");
  await expect(film).toHaveCSS("opacity", "1");
  const start = await film.evaluate((v: HTMLVideoElement) => v.currentTime);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).not.toBe(start);
}

async function frozen(page: Page, observationMs = 240): Promise<void> {
  const film = page.locator(".rivage video");
  await expect(film).toHaveJSProperty("paused", true);
  const start = await film.evaluate((v: HTMLVideoElement) => v.currentTime);
  await page.waitForTimeout(observationMs);
  expect(await film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(start);
}

for (const [route, width, height] of [["/", 390, 844], ["/en/", 1440, 900]] as const) {
  test(`silent hero film is responsive, defers to the still and pauses in place at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const requests = filmRequests(page);
    await page.goto(route);
    await playing(page);
    const film = page.locator(".rivage video");
    const info = await film.evaluate((v: HTMLVideoElement) => {
      const still = document.querySelector<HTMLImageElement>(".rivage img")!;
      return {
        silent: v.muted && v.loop && v.playsInline && !v.controls,
        duration: v.duration,
        active: new URL(v.currentSrc).pathname,
        still: still.complete && still.naturalWidth > 0,
        framing: getComputedStyle(still).objectPosition === getComputedStyle(v).objectPosition,
        // Both art directions align the luminous layer with their own painted waterline.
        pixels: v.videoHeight / v.videoWidth,
        height: v.getBoundingClientRect().height / still.getBoundingClientRect().height,
        offset: (v.getBoundingClientRect().top - still.getBoundingClientRect().top) / still.getBoundingClientRect().height,
        start: performance.getEntriesByName(v.currentSrc)[0]?.startTime,
        poster: (performance.getEntriesByName(still.currentSrc)[0] as PerformanceResourceTiming)?.responseEnd,
      };
    });
    expect(info).toMatchObject({ silent: true, duration: 20, still: true, framing: true });
    expect(info.pixels).toBeCloseTo(5/16, 3);
    expect(info.height).toBeCloseTo(width <= 760 ? .2025 : .4775, 3);
    expect(info.offset).toBeCloseTo(width <= 760 ? .530 : .455, 3);
    const waterline = info.offset + info.height * 288 / 500;
    expect(waterline).toBeCloseTo(width <= 760 ? .647 : .730, 3);
    expect(info.active.includes("-mobile")).toBe(width <= 760);
    expect([...requests]).toEqual([info.active]);
    expect(info.start).toBeGreaterThanOrEqual(info.poster);
    for (const src of await film.locator("source").evaluateAll(nodes =>
      nodes.map(node => new URL((node as HTMLSourceElement).src).pathname))) {
      expect(statSync(`public${src}`).size).toBeLessThan(src.includes("-mobile") ? 650_000 : 1_400_000);
    }
    const toggle = page.locator("#motion-toggle");
    await expect(toggle).toBeInViewport();
    await toggle.focus();
    await page.keyboard.press("Enter");
    await frozen(page);
    await page.keyboard.press("Space");
    await playing(page);
    await page.locator(".site-footer").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await frozen(page);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await playing(page);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await frozen(page);
    await page.evaluate(() => {
      Reflect.deleteProperty(document, "hidden");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await playing(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await frozen(page);
    await page.locator('[data-ads-choice="reject"]').click();
    await expect(page.locator(".scroll-cue")).toBeVisible();
  });
}

test("reduced motion avoids the film request until explicit play", async ({ page }) => {
  const requests = filmRequests(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await frozen(page, 800);
  await expect(page.locator(".rivage img")).toBeVisible();
  expect(requests.size).toBe(0);
  await page.locator("#motion-toggle").click();
  await playing(page);
  expect(requests.size).toBe(1);
});

test("a visitor who immediately scrolls to the coast skips the film transfer", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const requests = filmRequests(page);
  await page.goto("/");
  const film = page.locator(".rivage video");
  await expect(film).toBeInViewport();
  await page.locator(".coast-art img").evaluate(image =>
    image.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(film).not.toBeInViewport();
  // Wait beyond the initial playback delay, including the cancelled callback.
  await frozen(page, 800);
  expect(requests.size).toBe(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await playing(page);
  expect(requests.size).toBe(1);
});

for (const network of [{ saveData: true, effectiveType: "4g" }, { saveData: false, effectiveType: "2g" }]) {
  test(`the film stays offline on ${network.saveData ? "Save-Data" : "2G"}`, async ({ page }) => {
    await page.addInitScript(value => Object.defineProperty(navigator, "connection", { value }), network);
    const requests = filmRequests(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en/");
    await frozen(page, 800);
    await expect(page.locator(".rivage video")).toHaveCSS("opacity", "0");
    await expect(page.locator(".rivage img")).toBeVisible();
    expect(requests.size).toBe(0);
  });
}

test("autoplay denial leaves the static hero and its actions intact", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = async function () {
      this.dataset.denied = "true";
      throw new DOMException("Autoplay denied", "NotAllowedError");
    };
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".rivage video")).toHaveAttribute("data-denied", "true");
  await expect(page.locator(".rivage video")).toHaveCSS("opacity", "0");
  await expect(page.locator(".rivage img")).toBeVisible();
  await expect(page.locator(".hero-actions .button")).toHaveAttribute("href", "/contact?intent=gestion");
  expect(errors).toEqual([]);
});
