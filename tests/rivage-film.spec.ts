import { expect, test, type Locator, type Page } from "@playwright/test";
import { statSync } from "node:fs";
import { connection } from "./helpers/connection.ts";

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

// "seeked" can fire while drawImage still sees the previous frame.
// Both films are 30 fps. Wait for the requested frame to reach the compositor.
async function seekFrame(film: Locator, time: number): Promise<void> {
  await film.evaluate(async (video: HTMLVideoElement, target) => {
    video.pause();
    if (video.currentTime === target && video.readyState >= video.HAVE_CURRENT_DATA) return;
    await new Promise<void>(resolve => {
      const shown: VideoFrameRequestCallback = (_, { mediaTime }) => {
        if (Math.abs(mediaTime - target) < 1 / 30) resolve();
        else video.requestVideoFrameCallback(shown);
      };
      video.requestVideoFrameCallback(shown);
      video.currentTime = target;
    });
  }, time);
}

const paintings = [
  { route: "/", width: 390, height: 844, filmHeight: .25, top: .486, waterline: .63 },
  { route: "/", width: 768, height: 1024, filmHeight: .3125, top: .46, waterline: .64 },
  { route: "/en/", width: 1440, height: 900, filmHeight: .732421875, top: .308125, waterline: .73 },
];

for (const { route, width, height, filmHeight, top, waterline } of paintings) {
  test(`silent hero film is responsive, defers to the still and pauses in place at ${width}px`, async ({ page }) => {
    await connection(page, "4g", 10);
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
        // Each painting has its own waterline.
        pixels: v.videoHeight / v.videoWidth,
        height: v.getBoundingClientRect().height / still.getBoundingClientRect().height,
        offset: (v.getBoundingClientRect().top - still.getBoundingClientRect().top) / still.getBoundingClientRect().height,
        poster: still.currentSrc,
      };
    });
    expect(info).toMatchObject({ silent: true, duration: 40, still: true, framing: true });
    expect(info.pixels).toBeCloseTo(5/16, 3);
    expect(info.height).toBeCloseTo(filmHeight, 3);
    expect(info.offset).toBeCloseTo(top, 3);
    expect(info.offset + info.height * 288 / 500).toBeCloseTo(waterline, 3);
    expect(info.active.includes("-mobile")).toBe(width <= 760);
    expect([...requests]).toEqual([info.active]);
    // Playback can start before the film is fully downloaded and appears
    // in Resource Timing. Compare the actual requests on the same clock.
    const resources = await page.requests();
    const poster = resources.find(r => r.url() === info.poster)!.timing();
    const movie = resources.find(r => new URL(r.url()).pathname === info.active)!.timing();
    expect(poster.responseEnd).toBeGreaterThanOrEqual(0);
    expect(movie.startTime).toBeGreaterThanOrEqual(poster.startTime + poster.responseEnd);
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

// Independent landmarks on the three paintings, in units of 1/1000 of
// the width. At this point in each pass, the hull is behind the outer rock.
for (const { width, height, time, x, shore, rock } of [
  { width: 1440, height: 900, time: 22, x: 195, shore: 69, rock: 76 },
  { width: 768, height: 1024, time: 27, x: 274, shore: 112, rock: 124 },
  { width: 390, height: 844, time: 29, x: 308, shore: 126, rock: 152 },
]) {
  test(`the boat clears the headland and the rock stays in front at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await playing(page);
    await page.locator("#motion-toggle").click();
    const player = page.locator(".rivage video");
    await seekFrame(player, time);
    const pass = await player.evaluate((v: HTMLVideoElement, spot) => {
      const print = document.querySelector(".rivage img")!.getBoundingClientRect();
      const film = v.getBoundingClientRect();
      const unit = print.width / 1000;
      const mid = print.top + print.height / 2;
      const col = print.left + unit * spot.x;

      // Sample the hull before masking, so a cut-off boat cannot pass.
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = v.videoHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(v, -Math.round((col - film.left) / film.width * v.videoWidth), 0);
      const { data } = ctx.getImageData(0, 0, 1, canvas.height);
      let keel = -1;
      for (let row = 0; row < canvas.height; row++) {
        if (data[row * 4]! > 170 && data[row * 4 + 1]! > 170) keel = row;
      }

      if (keel < 0) throw new Error("Hull missing at the tip of the headland");

      // A clipped point is excluded from browser hit testing.
      const layer = document.querySelector<HTMLElement>(".sea")!;
      layer.style.pointerEvents = "auto";
      const exposed = (y: number) => document.elementsFromPoint(col, mid + y * unit).includes(layer);
      return {
        hull: (film.top + keel * film.height / canvas.height - mid) / unit,
        waterVisible: exposed(spot.rock - 4),
        filmOnRock: exposed(spot.rock + 4),
      };
    }, { x, rock });
    expect(pass.waterVisible).toBe(true);
    expect(pass.filmOnRock).toBe(false);
    expect(pass.hull).toBeGreaterThan(shore);
    expect(pass.hull).toBeLessThan(rock - 1);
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

// The sail (or masthead light at night) is the only bright object above
// the reflections in the film. Sample the actual decoded frames before
// the light pass is composited over the painting.
async function trackBoat(page: Page, layer: string, seconds: number[]): Promise<number[]> {
  const film = page.locator(layer);
  const positions: number[] = [];
  for (const time of seconds) {
    await seekFrame(film, time);
    const position = await film.evaluate((video: HTMLVideoElement, time) => {
      const canvas = document.createElement("canvas");
      const width = canvas.width = video.videoWidth;
      canvas.height = Math.floor(video.videoHeight * .46);
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(video, 0, 0);
      const { data } = ctx.getImageData(0, 0, width, canvas.height);
      let sum = 0;
      let pixels = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i]! > 120 && data[i + 1]! > 120) {
          sum += (i / 4) % width;
          pixels++;
        }
      }
      if (!pixels) throw new Error(`Missing rig at ${time}s`);
      return sum / pixels / width;
    }, time);
    positions.push(position);
  }
  return positions;
}

for (const [route, width, height] of [["/", 1440, 900], ["/en/", 390, 844]] as const) {
  test(`the sail makes headway through the loop and stays moored at night at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(route);
    await playing(page);
    const day = await trackBoat(page, ".rivage video", [18, 23, 28, 33, 38, 39.9, 0, 3, 8, 13, 17]);
    expect(day[0]).toBeLessThan(.16);
    expect(day.at(-1)).toBeGreaterThan(.94);
    for (let i = 1; i < day.length; i++) {
      expect(day[i]!, JSON.stringify(day)).toBeGreaterThan(day[i - 1]!);
    }
    expect(day[6]! - day[5]!).toBeLessThan(.01);

    await page.locator(".daylight label").last().click();
    await expect(page.locator(".moonlight video")).toHaveClass(/has-frame/);
    const night = await trackBoat(page, ".moonlight video", [0, 4, 8, 12, 16, 19.9]);
    expect(Math.max(...night) - Math.min(...night)).toBeLessThan(.015);
  });

  test(`each gull glides between wingbeats and only resets out of sight at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(route);
    const flock = page.locator(".flyway i");
    await expect(flock).toHaveCount(3);
    await expect(flock.first()).toHaveCSS("animation-play-state", /running/);
    await page.locator("#motion-toggle").click();
    await expect(flock.first()).toHaveCSS("animation-play-state", /^paused/);
    const flights = await flock.evaluateAll(birds => birds.map(bird => {
      const animations = bird.getAnimations() as CSSAnimation[];
      const flight = animations.find(a => a.animationName === "glide")!;
      const wings = animations.find(a => a.animationName === "wings")!;
      const interval = (a: Animation) => Number(a.effect!.getTiming().duration);
      const sample = (a: Animation, progress: number) => {
        // Sample a complete cycle after every staggered start. Browsers
        // treat negative currentTime as being before the animation.
        a.currentTime = (a.effect!.getTiming().delay ?? 0) + interval(a) * (1 + progress);
        const style = getComputedStyle(bird);
        return { x: bird.getBoundingClientRect().x, alpha: Number(style.opacity), pose: style.backgroundPositionX };
      };
      const path = Array.from({ length: 21 }, (_, i) => sample(flight, i / 20));
      const poses = [.1, .45, .75, .88].map(t => sample(wings, t).pose);
      return { path, poses, beat: interval(wings) };
    }));
    expect(new Set(flights.map(f => f.beat)).size).toBe(3);
    for (const { path, poses } of flights) {
      expect(path[0]!.alpha).toBe(0);
      expect(path.at(-1)!.alpha).toBe(0);
      expect(path[10]!.alpha).toBe(1);
      const visible = path.filter(p => p.alpha > 0);
      expect(visible.length).toBeGreaterThan(10);
      for (let i = 1; i < visible.length; i++) expect(visible[i]!.x).toBeLessThan(visible[i - 1]!.x);
      expect(poses[0]).toBe(poses[1]);
      expect(poses[2]).not.toBe(poses[3]);
    }
  });
}
