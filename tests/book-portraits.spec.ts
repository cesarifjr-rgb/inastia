import { expect, test, type Locator } from "@playwright/test";
import { connection } from "./helpers/connection.ts";

// Pupil centres on a 704 × 528 canvas. Sample the exposed white towards
// the temple, away from the nose and the owner's glasses.
type Eye = { x: number; y: number; side: 1 | -1; white: number };

async function checkEye(source: Locator, eyes: Eye[], frame?: number) {
  const samples = await source.evaluate(async (element: HTMLImageElement | HTMLVideoElement, { eyes, frame }) => {
    if (element instanceof HTMLImageElement) await element.decode();
    else {
      // Observe the displayed frame while playing so the browser has
      // presented the new picture before we read its pixels.
      await new Promise<void>(resolve => {
        const shown: VideoFrameRequestCallback = (_, m) => {
          if (Math.round(m.mediaTime * 60) >= frame!) resolve();
          else element.requestVideoFrameCallback(shown);
        };
        element.requestVideoFrameCallback(shown);
      });
    }
    const canvas = document.createElement("canvas");
    canvas.width = 704;
    canvas.height = 528;
    const g = canvas.getContext("2d")!;
    g.drawImage(element, 0, 0, 704, 528);
    return eyes.map(({ x, y, side }) => {
      const { data } = g.getImageData(x - 7, y - 4, 15, 7);
      let iris = 0, white = 0;
      for (let row = 0; row < 7; row++) {
        for (let dx = -2; dx <= 7; dx++) {
          const i = (row * 15 + 7 + dx * side) * 4;
          if (dx <= 2 && row > 0 && data[i]! < 95 && data[i + 1]! < 94) iris++;
          if (dx >= 3 && data[i]! > 160 && data[i + 1]! > 150 && data[i + 2]! > 86) white++;
        }
      }
      return { iris, white };
    });
  }, { eyes, frame });
  for (const [i, sample] of samples.entries()) {
    expect(sample.iris).toBeGreaterThanOrEqual(7);
    expect(sample.white).toBeGreaterThanOrEqual(eyes[i]!.white);
  }
}

const terrace: Eye[] = [{ x:217, y:153, side:-1, white:3 }, { x:491, y:147, side:1, white:12 }];
const shots: { chapter: number; still: Eye[]; frame: number; moving: Eye[] }[] = [
  { chapter:1, still:terrace, frame:353, moving:terrace },
  { chapter:3, still:[{ x:531, y:100, side:1, white:10 }], frame:140, moving:[{ x:481, y:150, side:1, white:12 }] },
  { chapter:5, still:[{ x:258, y:129, side:-1, white:6 }], frame:64, moving:[{ x:267, y:140, side:-1, white:4 }] },
  { chapter:6, still:[{ x:222, y:165, side:-1, white:3 }], frame:310, moving:[{ x:219, y:151, side:-1, white:3 }] },
];

for (const mode of ["auto", "av1", "h264"]) {
  for (const { chapter, still, frame, moving } of shots) {
    test(`chapter ${chapter} keeps the eyes legible on the print and during playback (${mode})`, async ({ page }) => {
      await page.setViewportSize({ width:390, height:844 });
      await page.emulateMedia({ reducedMotion:"reduce" });
      if (mode !== "auto") await connection(page, "3g", .35);
      await page.goto("/");
      await page.locator("[data-ads-choice=reject]").click();
      await page.locator("#histoire").scrollIntoViewIfNeeded();
      if (chapter !== 1) await page.locator("#page-" + chapter).check();
      const scene = page.locator("#histoire .spread").nth(chapter - 1);
      const play = scene.locator(".print button");
      const video = scene.locator("video");
      await expect(play).toBeVisible();
      if (mode === "auto") await checkEye(scene.locator("figure img"), still);
      if (mode === "h264") {
        await video.evaluate(v => v.querySelectorAll('source[type*="av01"]').forEach(s => s.remove()));
      }
      await play.click();
      await checkEye(video, moving, frame);
      if (mode !== "auto") {
        const file = await video.evaluate((v: HTMLVideoElement) => new URL(v.currentSrc).pathname);
        expect(file).toBe(`/films/histoire-0${chapter}-mini${mode === "av1" ? "-av1" : ""}.mp4`);
      }
    });
  }
}
