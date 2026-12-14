import { expect, test, type Locator } from "@playwright/test";

// Read frames decoded by the actual scene player. Each pair uses a locked
// camera, so the change has to take place inside the illustration.
async function sample(player: Locator, chapter: number, frame: number) {
  return player.evaluate(async (video: HTMLVideoElement, { chapter, frame }) => {
    // Observe normal playback. A seek on a paused WebKit player may leave
    // the old texture on the canvas even after the seeked event.
    await new Promise<void>(resolve => {
      const shown: VideoFrameRequestCallback = (_, metadata) => {
        if (Math.round(metadata.mediaTime * 24) >= frame) resolve();
        else video.requestVideoFrameCallback(shown);
      };
      video.requestVideoFrameCallback(shown);
    });
    const canvas = document.createElement("canvas");
    canvas.width = 352;
    canvas.height = 264;
    const g = canvas.getContext("2d")!;
    g.drawImage(video, 0, 0, canvas.width, canvas.height);
    const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
    type Pigment = (r: number, g: number, b: number) => boolean;
    const hand: Pigment = (r, g, b) => r >= 130 && r > g * 1.35 && g > 71 && g < 166 && b < 104 && g - b >= 31;
    const red: Pigment = (r, g, b) => r > 122 && g < 71 && b < 82 && r - g > 85;
    function area(x0: number, y0: number, x1: number, y1: number, match: Pigment) {
      let count = 0, sumX = 0, sumY = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * canvas.width + x) * 4;
        if (match(data[i]!, data[i + 1]!, data[i + 2]!)) {
          sumX += x;
          sumY += y;
          count++;
        }
      }
      return { x: sumX / count, y: sumY / count, count };
    }
    const [skin, object] = chapter === 2 ? [
      area(108,150,265,215,hand),
      area(171,203,255,235,(r,g,b) => r > 180 && b > 178 && g > 165 && g - b < 13), // mouse shell
    ] : chapter === 3 ? [
      area(49,20,199,196,hand), area(49,18,205,196,red), // cloth
    ] : chapter === 4 ? [
      area(124,15,185,170,hand), area(62,55,220,254,red), // ribbon
    ] : [
      area(55,36,217,222,hand),
      area(218,107,246,184,(r,g,b) => r > 62 && Math.max(r,g,b) - Math.min(r,g,b) < 37), // steel
    ];
    const cursor = area(263,67,289,77,(r,g,b) => r > 137 && g > 131 && b > 125).count;
    const accepted = area(246,67,290,74,(r,g,b) => g > b - 3 && g > r * 1.2).count;
    return { skin, object, cursor, accepted };
  }, { chapter, frame });
}

for (const [chapter, subject, start, end] of [
  [2,"the hand takes the mouse before the click",74,91],
  [3,"the cloth follows the hand across the pane",40,71],
  [4,"the host lowers the key into the guest’s palm",44,84],
  [5,"the plumber resets the wrench in his grip",48,61],
] as const) {
  test(subject, async ({ page }) => {
    await page.setViewportSize({ width:390, height:844 });
    await page.emulateMedia({ reducedMotion:"reduce" });
    await page.goto("/");
    await page.locator("[data-ads-choice=reject]").click();
    await page.locator("#histoire").scrollIntoViewIfNeeded();
    await page.locator("#page-" + chapter).check();
    const scene = page.locator("#histoire .spread").nth(chapter - 1);
    const film = scene.locator("video");
    const play = scene.locator(".print button");
    await play.click();
    await expect(film).toHaveCSS("opacity","1");
    const a = await sample(film,chapter,start);
    const b = await sample(film,chapter,end);
    if (chapter === 2) {
      expect(a.cursor).toBeLessThan(3);
      expect(b.skin.x - a.skin.x).toBeGreaterThan(15);
      expect(b.object.x - a.object.x).toBeGreaterThan(12);
      expect(b.cursor).toBeGreaterThan(5);
      expect(b.accepted).toBeLessThan(12);
      expect((await sample(film,chapter,106)).accepted).toBeGreaterThan(160);
    } else if (chapter === 3) {
      expect(a.skin.x - b.skin.x).toBeGreaterThan(28);
      expect(a.object.x - b.object.x).toBeGreaterThan(55);
    } else if (chapter === 4) {
      expect(b.skin.y - a.skin.y).toBeGreaterThan(72);
      expect(b.object.y - a.object.y).toBeGreaterThan(89);
    } else {
      expect(b.skin.y - a.skin.y).toBeGreaterThan(39);
      expect(b.object.y - a.object.y).toBeGreaterThan(3);
    }
  });
}

test("a covered keyboard waits for the reader to scroll it into view", async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  const requests = new Set<string>();
  page.on("request", r => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith("/films/histoire-02")) requests.add(path);
  });
  await page.goto("/");
  const notice = page.locator("#ads-consent");
  await expect(notice).toBeVisible();
  await page.locator("#page-2").evaluate((radio: HTMLInputElement) => radio.click());
  const listing = page.locator("#histoire .spread").nth(1);
  const player = listing.locator("video");
  await listing.locator("figure").evaluate(el => {
    const b = el.getBoundingClientRect();
    const top = document.getElementById("ads-consent")!.getBoundingClientRect().top;
    scrollBy({ top:b.top + .68*b.height - top, behavior:"instant" });
  });
  await expect(listing.locator("button").first()).toBeVisible();
  await page.waitForTimeout(800);
  expect(requests.size).toBe(0);
  await expect(player).toHaveJSProperty("paused",true);
  await listing.locator("figure").evaluate(el => el.scrollIntoView({ block:"center", behavior:"instant" }));
  await expect(player).toHaveCSS("opacity","1");
  await expect(player).toHaveJSProperty("paused",false);
  expect(requests.size).toBe(1);
  await expect(notice).toBeVisible();
});
