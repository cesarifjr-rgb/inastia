import { expect, test, type Page } from "@playwright/test";
import { connection } from "./helpers/connection.ts";

function media(page: Page) {
  const requests = new Set<string>();
  page.on("request", r => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith("/films/")) requests.add(path);
  });
  return requests;
}

const spread = (page: Page, n: number) => page.locator("#histoire fieldset > article.spread").nth(n - 1);

async function manual(page: Page, width: number, home = "/") {
  await page.setViewportSize({ width, height: 850 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(home);
  await page.locator("[data-ads-choice=reject]").click();
  await page.locator("#histoire").scrollIntoViewIfNeeded();
  await spread(page, 1).locator(".print button").waitFor();
}

for (const [rate, width] of [[.35,448],[.8,576]] as const) {
  for (const codec of ["av1", "h264"]) {
    test(`the signature grows from a blank page to a full stroke at ${width}px in ${codec}`, async ({ page }) => {
      await connection(page, "3g", rate);
      await manual(page, 390);
      const first = spread(page, 1);
      const film = first.locator("video");
      if (codec === "h264") {
        await film.evaluate(v => v.querySelectorAll('source[type*="av01"]').forEach(s => s.remove()));
      }
      await first.locator(".print button").click();
      await expect(film).toHaveJSProperty("videoWidth", width);
      const levels = await film.evaluate(async (v: HTMLVideoElement) => {
        // Resampling blends narrow strokes with the paper. Measure total blue
        // contrast in the signature strip instead of counting only dark pixels.
        const canvas = document.createElement("canvas");
        canvas.width = 150;
        canvas.height = 38;
        const g = canvas.getContext("2d", { willReadFrequently:true })!;
        const scores: number[] = [];
        for (const time of [.9, 2.57, 4.8]) {
          await new Promise<void>(resolve => {
            const frame: VideoFrameRequestCallback = (_, info) => {
              if (info.mediaTime >= time) resolve();
              else v.requestVideoFrameCallback(frame);
            };
            v.requestVideoFrameCallback(frame);
          });
          g.drawImage(v, -350, -340, 704, 528);
          const {data} = g.getImageData(0, 0, canvas.width, canvas.height);
          let blue = 0;
          for (let i=0; i<data.length; i+=4) blue += Math.max(0, data[i+2]! - Math.max(data[i]!, data[i+1]!));
          scores.push(blue);
        }
        return {scores, av1:v.currentSrc.endsWith("-av1.mp4")};
      });
      expect(levels.av1).toBe(codec === "av1");
      const [blank, loop, signed] = levels.scores;
      expect(blank).toBeLessThan(400);
      expect(loop).toBeGreaterThan(1000);
      expect(loop).toBeLessThan(16_000);
      expect(signed).toBeGreaterThan(19_000);
    });
  }
}

for (const action of ["continue", "pause", "leave", "already small"] as const) {
  test(`a delayed first frame only triggers an eligible retry (${action})`, async ({ page }) => {
    await connection(page, "4g", action === "already small" ? .35 : 10);
    const requests = media(page);
    const path = /\/films\/histoire-02[^/]*\.mp4$/;
    let release!: () => void;
    const hold = new Promise<void>(resolve => { release = resolve; });
    await page.route(path, async route => {
      await hold;
      await route.continue();
    }, { times: 1 });
    await manual(page, 1440);
    await page.locator("#page-2").check();
    const scene = spread(page, 2);
    const clip = scene.locator("video");
    const toggle = scene.locator(".print button");
    const first = page.waitForRequest(path);
    try {
      await toggle.click();
      const url = new URL((await first).url()).pathname;
      expect(url.includes("-mini")).toBe(action === "already small");
      await expect(clip).toHaveJSProperty("readyState", 0);
      await expect(clip).not.toHaveClass(/exposed/);
      if (action === "continue") {
        await expect(clip).toHaveJSProperty("videoWidth", 384);
        await expect(clip).toHaveClass(/exposed/);
        await expect(clip).toHaveJSProperty("paused", false);
        expect(requests.size).toBe(2);
        expect([...requests].at(-1)).toMatch(/histoire-02-mini(-av1)?\.mp4$/);
        await toggle.click();
        await toggle.click();
        await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.15);
        expect(requests.size).toBe(2);
      } else {
        if (action === "pause") await toggle.click();
        if (action === "leave") await page.locator("#page-3").check();
        // Keep the initial transfer pending past the 2.4 s fallback threshold.
        await page.waitForTimeout(2700);
        expect(requests.size).toBe(1);
        await expect(clip).toHaveJSProperty("paused", action !== "already small");
        await expect(clip).not.toHaveClass(/exposed/);
      }
    } finally { release(); }
  });
}

for (const width of [390, 1440]) {
  test(`constrained connection at ${width}px plays a single small chapter and keeps it on resume`, async ({page}) => {
    await connection(page, "4g", .8);
    const requests = media(page);
    await manual(page, width, width < 760 ? "/" : "/en/");
    await page.locator("#page-4").check();
    const film = spread(page, 4).locator("video");
    const button = spread(page, 4).locator(".print button");
    expect(requests.size).toBe(0);
    await button.click();
    await expect(film).toHaveJSProperty("videoWidth", 576);
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.15);
    await button.click();
    const paused = await film.evaluate((v: HTMLVideoElement) => v.currentTime);
    await page.evaluate(() => Object.assign(Reflect.get(navigator, "connection"), { downlink: 12 }));
    await button.click();
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(paused);
    expect([...requests]).toEqual([expect.stringMatching(/^\/films\/histoire-04-eco(-av1)?\.mp4$/)]);
    await page.locator("#page-5").check();
    await spread(page, 5).locator(".print button").click();
    await expect(spread(page, 5).locator("video")).toHaveJSProperty("videoWidth", width < 761 ? 704 : 1152);
    expect(requests.size).toBe(2);
  });
}

test("Save-Data keeps animations offline until a requested chapter and supports the H.264 fallback", async ({page}) => {
  await connection(page, "4g", 10, true);
  const requests = media(page);
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  await page.locator(".scroll-cue").click();
  const scene = spread(page, 1);
  await scene.locator(".print button").waitFor();
  await scene.locator("video").evaluate((v: HTMLVideoElement) => {
    v.querySelectorAll('source[type*="av01"]').forEach(s => s.remove());
  });
  expect(requests.size).toBe(0);
  await scene.locator(".agreement summary").click();
  await scene.locator("#sign-example").click();
  await expect(scene.locator("video")).toHaveJSProperty("videoWidth",576);
  await expect(scene.locator("video")).toHaveJSProperty("paused",false);
  expect([...requests]).toEqual(["/films/histoire-01-eco.mp4"]);
});

test("3G picks the smaller coast and does not load the hidden night scene", async ({page}) => {
  await connection(page);
  const requests = media(page);
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  await expect(page.locator(".rivage video")).toHaveJSProperty("videoWidth", 768);
  expect([...requests]).toEqual([expect.stringMatching(/^\/films\/cap-jour-mobile(-av1)?\.mp4$/)]);
});

for (const inline of [true,false]) {
  test(`the ${inline ? "inline" : "modal"} screening uses a lighter file on slow desktop connections and preserves captions`, async ({page}) => {
    await connection(page);
    const requests = media(page);
    await page.setViewportSize({width:1440,height:900});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto(inline ? "/en/about#film" : "/");
    await page.locator("[data-ads-choice=reject]").click();
    const movie = page.locator(inline ? "#film video" : "#cinema video");
    await movie.evaluate((v: HTMLVideoElement) => { v.muted = true; });
    expect(requests.size).toBe(0);
    await page.locator(inline ? ".screening button" : ".book-spine").click();
    await expect(movie).toHaveJSProperty("videoWidth",960);
    await expect(movie).toHaveJSProperty("duration",55);
    await expect.poll(() => movie.evaluate((v:HTMLVideoElement) => v.textTracks[0]?.cues?.length)).toBe(18);
    expect([...requests]).toEqual([expect.stringMatching(inline ? /le-livre-en-mobile(-av1)?\.mp4$/ : /le-livre-mobile(-av1)?\.mp4$/)]);
  });
}

// The fallback reads completed same-origin transfers, even without the Network Information API.
for (const [speed, expected] of [[.35,448],[.7,576],[1.35,576],[1.7,704],[2.9,704],[8,1152]] as const) {
  test(`a measured ${speed} Mbps connection uses the ${expected}px rendition without a probe`, async ({ page }) => {
    await page.addInitScript(speed => {
      Object.defineProperty(navigator, "connection", { value:undefined });
      const original = performance.getEntriesByType.bind(performance);
      performance.getEntriesByType = name => {
        if (name !== "resource") return original(name);
        const end = performance.now();
        const transfer = { name: location.origin + "/films/cap-jour.mp4", encodedBodySize: 100000,
          responseStart: end - 800 / speed, responseEnd: end, transferSize: 100300 };
        return [
          transfer,
          { ...transfer, name: "https://other.invalid/films/cap.mp4", responseStart: end - 5 },
          { ...transfer, transferSize: 0, responseStart: end - 1 },
          { ...transfer, responseEnd: end - 60000, responseStart: end - 60001 },
        ] as unknown as PerformanceEntry[];
      };
    },speed);
    const requests = media(page);
    await manual(page, 1440);
    const scene = spread(page, 1);
    await scene.locator(".print button").click();
    await expect(scene.locator("video")).toHaveJSProperty("videoWidth",expected);
    expect(requests.size).toBe(1);
  });
}

test("a very slow link keeps extra detail on the handover, then recovers on the next chapter", async ({ page }) => {
  await connection(page, "3g", .35);
  const requests = media(page);
  await manual(page, 390);
  await page.locator("#page-4").check();
  const handover = spread(page, 4);
  const clip = handover.locator("video");
  await clip.evaluate(v => v.querySelectorAll('source[type*="av01"]').forEach(s => s.remove()));
  expect(requests.size).toBe(0);
  await handover.locator(".print button").click();
  await expect(clip).toHaveJSProperty("videoWidth", 512);
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.15);
  await page.evaluate(() => Object.assign(Reflect.get(navigator, "connection"), { downlink: 10, effectiveType: "4g" }));
  expect([...requests]).toEqual(["/films/histoire-04-mini.mp4"]);
  await page.locator("#page-5").check();
  await spread(page, 5).locator(".print button").click();
  await expect(spread(page, 5).locator("video")).toHaveJSProperty("videoWidth", 704);
  expect(requests.size).toBe(2);
});

test("an optimistic network hint never overrides a slow transfer after an underflow", async ({ page }) => {
  await connection(page, "4g", 10);
  const requests = media(page);
  await manual(page, 1440, "/en/");
  const start = spread(page, 1);
  await start.locator(".print button").click();
  const clip = start.locator("video");
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.15);
  await clip.evaluate(v => {
    const resources = performance.getEntriesByType.bind(performance);
    performance.getEntriesByType = name => {
      if (name !== "resource") return resources(name);
      const end = performance.now();
      return [{ name: (v as HTMLVideoElement).currentSrc, encodedBodySize: 250000,
        responseStart: end - 4000, responseEnd: end, transferSize: 250300 }] as unknown as PerformanceEntry[];
    };
    Object.defineProperties(v, {
      networkState: { configurable: true, value: HTMLMediaElement.NETWORK_LOADING },
      readyState: { configurable: true, value: HTMLMediaElement.HAVE_CURRENT_DATA },
    });
    v.dispatchEvent(new Event("waiting"));
    Reflect.deleteProperty(v, "networkState");
    Reflect.deleteProperty(v, "readyState");
  });
  await page.locator("#page-2").check();
  await spread(page, 2).locator(".print button").click();
  await expect(spread(page, 2).locator("video")).toHaveJSProperty("videoWidth", 384);
  expect(requests.size).toBe(2);
});

for (const buffering of [false, true]) {
  test(`only a genuine underflow changes the next chapter (loading=${buffering})`, async ({page}) => {
    await connection(page, "4g", 10);
    await manual(page, 1440);
    const first = spread(page, 1);
    await first.locator(".print button").click();
    const film = first.locator("video");
    await expect(film).toHaveJSProperty("videoWidth",1152);
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.2);
    await film.evaluate((v: HTMLVideoElement, loading) => {
      // Model the two native waiting events observed in Chrome, including a spurious one on a fully cached video.
      Object.defineProperties(v, {
        networkState: {configurable:true, value:loading ? v.NETWORK_LOADING : v.NETWORK_IDLE},
        readyState: {configurable:true, value:loading ? v.HAVE_CURRENT_DATA : v.HAVE_ENOUGH_DATA},
      });
      v.dispatchEvent(new Event("waiting"));
      Reflect.deleteProperty(v, "networkState");
      Reflect.deleteProperty(v, "readyState");
    },buffering);
    await expect(film).toHaveJSProperty("videoWidth",1152);
    await page.locator("#page-2").check();
    await spread(page, 2).locator(".print button").click();
    await expect(spread(page, 2).locator("video")).toHaveJSProperty("videoWidth",buffering ? 576 : 1152);
  });
}
