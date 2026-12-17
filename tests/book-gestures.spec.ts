import { expect, test, type Locator } from "@playwright/test";

// Match the same painted detail in two wide shots, using luminance so
// the check also works with chroma subsampling on phone video.
function displacement(first: number[], last: number[], x: number, y: number) {
  let best = Infinity;
  let move = { x:0, y:0 };
  for (let dy = -10; dy <= 10; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      let sum = 0;
      for (let j = y - 8; j <= y + 8; j++) {
        for (let i = x - 8; i <= x + 8; i++) {
          const offset = 128 * j + i;
          sum += Math.abs(first[offset]! - last[offset + 128 * dy + dx]!);
        }
      }
      if (sum < best) {
        best = sum;
        move = { x:dx, y:dy };
      }
    }
  }
  return move;
}

// Read frames decoded by the actual scene player. Each pair uses a locked
// camera, so the change has to take place inside the illustration.
async function sample(player: Locator, chapter: number, frame: number) {
  return player.evaluate(async (video: HTMLVideoElement, { chapter, frame }) => {
    // Observe normal playback. A seek on a paused WebKit player may leave
    // the old texture on the canvas even after the seeked event.
    await new Promise<void>(resolve => {
      const shown: VideoFrameRequestCallback = (_, metadata) => {
        if (Math.round(metadata.mediaTime * 60) >= frame) resolve();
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
    ] : chapter === 6 ? [
      area(148,135,199,191,hand),
      area(175,88,264,200,(r,g,b) => r > 209 && g > 173 && b > 111 && r - b > 26), // paper
    ] : [
      area(55,36,217,222,hand),
      area(218,107,246,184,(r,g,b) => r > 62 && Math.max(r,g,b) - Math.min(r,g,b) < 37), // steel
    ];
    // In the matching wide shots follow the exposed skin below the cuff.
    // A stationary elbow with a stretching forearm still passes the insert.
    const elbow = chapter === 6 ? area(86,212,198,238,hand) : chapter === 3 ? area(210,82,251,156,hand)
      : chapter === 4 ? area(38,154,116,205,hand) : area(0,154,65,190,hand);
    const cursor = area(263,67,289,77,(r,g,b) => r > 137 && g > 131 && b > 125).count;
    const accepted = area(246,67,290,74,(r,g,b) => g > b - 3 && g > r * 1.2).count;
    const profile: number[] = [];
    if (chapter >= 5) {
      for (let y = 0; y < 115; y++) {
        for (let x = 0; x < 128; x++) {
          const i = 4 * (y * canvas.width + x);
          profile.push((77 * data[i]! + 150 * data[i + 1]! + 29 * data[i + 2]!) >> 8);
        }
      }
    }
    // In the handover close-up the guest looks down. The white of her
    // eye stays visible beside the iris, with no second lash on the nose.
    const eye = chapter === 4 ? {
      white: area(320,16,328,26,(_,g,b) => g > 162 && b > 95).count,
      bridge: area(299,21,306,29,r => r < 100).count,
    } : null;
    return { skin, object, elbow, cursor, accepted, profile, eye };
  }, { chapter, frame });
}

for (const [chapter, subject, start, end] of [
  [2,"the hand takes the mouse before the click",185,228],
  [3,"the elbow leads the cloth down the pane",98,175],
  [4,"the host lowers the key and draws her arm back",113,210],
  [5,"the plumber repositions the wrench before withdrawing his arm",100,138],
  [6,"the owner lowers the statement, looks up and keeps his other arm resting on the table",126,309],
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
    const before = await sample(film,chapter,60);
    const a = await sample(film,chapter,start);
    const b = await sample(film,chapter,end);
    if (chapter === 2) {
      expect(a.cursor).toBeLessThan(3);
      expect(b.skin.x - a.skin.x).toBeGreaterThan(15);
      expect(b.object.x - a.object.x).toBeGreaterThan(12);
      expect(b.cursor).toBeGreaterThan(5);
      expect(b.accepted).toBeLessThan(12);
      expect((await sample(film,chapter,265)).accepted).toBeGreaterThan(160);
      return;
    }
    if (chapter === 6) {
      expect(a.object.count).toBeGreaterThan(1800);
      expect(b.object.count).toBeGreaterThan(1800);
      expect(b.object.y - a.object.y).toBeGreaterThan(18);
      expect(b.skin.y - a.skin.y).toBeGreaterThan(7);
      expect(Math.abs(b.elbow.y - a.elbow.y)).toBeLessThan(1);
      expect(Math.abs(b.elbow.x - a.elbow.x)).toBeLessThan(1);
      const glasses = displacement(a.profile, b.profile, 110, 81);
      expect(glasses.y).toBeLessThan(-3);
      return;
    }
    // Compare the same full framing on either side of the close-up.
    const after = await sample(film,chapter,chapter === 4 ? 333 : 265);
    expect(before.elbow.count).toBeGreaterThan(420);
    expect(after.elbow.count).toBeGreaterThan(650);
    if (chapter === 3) {
      expect(a.skin.x - b.skin.x).toBeGreaterThan(28);
      expect(a.object.x - b.object.x).toBeGreaterThan(55);
      expect(after.elbow.y - before.elbow.y).toBeGreaterThan(26);
    } else if (chapter === 4) {
      for (const shot of [a, b]) {
        expect(shot.eye!.white).toBeGreaterThan(10);
        expect(shot.eye!.bridge).toBeLessThan(2);
      }
      // The ribbon descends and pivots to the left as the key lies flat.
      expect(b.skin.y - a.skin.y).toBeGreaterThan(54);
      expect(b.object.y - a.object.y).toBeGreaterThan(70);
      expect(a.object.x - b.object.x).toBeGreaterThan(26);
      expect(before.elbow.x - after.elbow.x).toBeGreaterThan(8);
    } else {
      expect(b.skin.y - a.skin.y).toBeGreaterThan(43);
      expect(b.object.y - a.object.y).toBeGreaterThan(6);
      expect(before.elbow.x - after.elbow.x).toBeGreaterThan(9);

      // When he pulls back, the collar must move with his head. The ear
      // can rise as he looks up while their separation stays nearly fixed.
      const collar = displacement(before.profile, after.profile, 54, 60);
      const ear = displacement(before.profile, after.profile, 99, 52);
      expect(collar.x).toBeLessThan(-1);
      expect(ear.y).toBeLessThan(-1);
      const length = Math.hypot(45 + ear.x - collar.x, -8 + ear.y - collar.y);
      expect(Math.abs(length - Math.hypot(45, -8))).toBeLessThan(3);

      // Keep the paper's shadow off the video compositing path.
      await expect(scene).toHaveCSS("filter","none");
    }
  });
}

test("the plumber only moves once the turning page has landed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  const book = page.locator("#histoire");
  await book.evaluate(el => el.scrollIntoView({ block:"start", behavior:"instant" }));
  await expect(book.locator(".encounter .print button")).toBeVisible();
  const leaf = book.locator(".leaf");
  const film = book.locator("fieldset > .spread video").nth(4);
  // Hold the actual page fold beyond its nominal duration, as on a slow display.
  await book.evaluate(node => {
    node.querySelector<HTMLInputElement>("#page-5")!.click();
    for (const a of node.querySelector(".leaf")!.getAnimations({subtree:true})) a.pause();
  });
  await expect(leaf).toHaveCount(1);
  await expect(film).toBeInViewport({ ratio:.23 });
  await page.waitForTimeout(950);
  expect(await film.evaluate((v: HTMLVideoElement) => [v.paused, v.currentTime])).toEqual([true, 0]);
  await leaf.evaluate(node => node.getAnimations({subtree:true}).forEach(a => a.play()));
  await expect(leaf).toHaveCount(0);
  await expect(film).toHaveJSProperty("paused",false);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.16);
});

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
