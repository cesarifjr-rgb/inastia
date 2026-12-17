import { expect, test, type Locator, type Page } from "@playwright/test";
import { connection } from "./helpers/connection.ts";

function clips(page: Page): Set<string> {
  const requests = new Set<string>();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/films/histoire-")) requests.add(path);
  });
  return requests;
}

const pages = (page: Page) => page.locator("#histoire fieldset > article");

async function show(page: Page, selector = "#histoire"): Promise<void> {
  await page.locator(selector).evaluate(element => element.scrollIntoView({ block: "start", behavior: "instant" }));
}

async function arrive(page: Page, route = "/"): Promise<void> {
  await page.goto(route);
  await page.locator("[data-ads-choice=reject]").click();
  await show(page);
  await expect(pages(page).first().locator(".print button")).toBeVisible();
}

async function scene(film: Locator, duration: number): Promise<void> {
  await expect(film).toHaveCSS("opacity", "1");
  // Gecko may round the reported duration by a fraction of a millisecond on replay.
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.duration)).toBeCloseTo(duration,3);
  await expect(film).toHaveJSProperty("paused", false);
  expect(await film.evaluate((v: HTMLVideoElement) =>
    v.muted && v.hasAttribute("playsinline") && v.playsInline !== false && !v.loop && v.videoWidth * 3 === v.videoHeight * 4)).toBe(true);
}

for (const [route, width, height] of [["/", 390, 844], ["/en/", 1440, 900]] as const) {
  const mobile = width < 761;
  const lang = route === "/" ? "fr" : "en";
  const contact = route + "contact?intent=gestion";
  test.describe(lang + " illustrated owner story", () => {
    test.use({ viewport: { width, height }, reducedMotion: "no-preference" });

    test("each page has one silent film, a local pause and an accessible path to management", async ({ page, browserName }) => {
      await connection(page, "4g", 10);
      const requests = clips(page);
      await page.goto(route);
      await page.locator("[data-ads-choice=reject]").click();
      await expect(page.locator(".rivage video")).toHaveCSS("opacity", "1");
      expect(requests.size).toBe(0);
      await expect(page.locator(".scroll-cue")).toHaveAttribute("href", "#histoire");
      await page.locator(".scroll-cue").click();
      const stories = pages(page);
      const first = stories.first().locator("video");
      for (let i = 0; i < 6; i++) {
        const story = stories.nth(i);
        const film = story.locator("video");
        const button = story.locator(".print button");
        const choice = page.locator("#page-" + (i+1));
        await expect(choice).toBeChecked();
        await expect(choice).toHaveAccessibleDescription(/.{70,}/);
        await scene(film, i === 0 || i === 3 || i === 5 ? 6.25 : 5);
        await expect(button).toHaveAccessibleName("Pause");
        await expect(page.locator("#histoire .leaf")).toHaveCount(0);
        expect(await stories.locator("video").evaluateAll(all => all.filter(v => !(v as HTMLVideoElement).paused).length)).toBe(1);
        expect(requests.size).toBe(i+1);
        // The closing report was mastered at a slightly higher resolution.
        const expectedWidth = mobile ? (i === 5 ? 720 : 704) : (i === 5 ? 1280 : 1152);
        await expect(film).toHaveJSProperty("videoWidth", expectedWidth);
        const name = "/films/histoire-0" + (i+1) + (mobile ? "-mobile" : "");
        expect([...requests].some(x => x === name+".mp4" || x === name+"-av1.mp4")).toBe(true);
        if (i === 0) {
          await button.click();
          await expect(first).toHaveJSProperty("paused", true);
          const time = await first.evaluate((v: HTMLVideoElement) => v.currentTime);
          await show(page, "#tarifs");
          await expect(first).not.toBeInViewport();
          await show(page);
          await expect(first).toBeInViewport();
          await expect(button).toHaveAccessibleName(lang === "fr" ? "Lire la scène" : "Play scene");
          if (browserName === "webkit") {
            await expect.poll(() => first.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(time,2);
          } else expect(await first.evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(time);
        }
        if (i < 5) {
          const names = lang === "fr"
            ? ["L’annonce", "Préparer la maison", "Accueillir les voyageurs", "Et en cas de panne", "Voir le bilan"]
            : ["The listing", "Getting the house ready", "Welcoming guests", "What if something breaks?", "See the statement"];
          await story.getByRole("button", { name: names[i]! }).click();
          await expect(page.locator("#page-" + (i+2))).toBeFocused();
          await expect(film).toHaveJSProperty("paused", true);
        }
      }
      await expect(page.locator(".home-hero video").first()).toHaveJSProperty("paused",true);
      await expect(stories.last().getByRole("link")).toHaveAttribute("href", contact);
      await stories.last().getByRole("link").click();
      await expect(page.locator("#contact-intent")).toHaveValue("gestion");
    });

    test("reduced motion keeps all stills, keyboard choices and manual replay", async ({ page, browserName }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const requests = clips(page);
      await arrive(page,route);
      await page.locator("#page-1").focus();
      for (let i = 0; i < 6; i++) {
        if (i) await page.keyboard.press("ArrowRight");
        await expect(page.locator("#page-" + (i+1))).toBeChecked();
        const paper = pages(page).nth(i);
        await expect(paper).toBeVisible();
        await expect(paper.locator("img")).toHaveJSProperty("complete",true);
        await expect.poll(() => paper.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
        await expect(page.locator(".leaf")).toHaveCount(0);
      }
      expect(requests.size).toBe(0);
      // On macOS, Option-Tab includes buttons in WebKit’s keyboard order.
      await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
      const button = pages(page).last().locator(".print button");
      const video = pages(page).last().locator("video");
      await expect(button).toBeFocused();
      await button.press("Enter");
      await scene(video,6.25);
      await video.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - .04; });
      await expect(button).toHaveAccessibleName(lang === "fr" ? "Revoir" : "Replay");
      await button.press("Space");
      await scene(video,6.25);
      expect(requests.size).toBe(1);
      await expect(page.locator("html")).toHaveAttribute("data-motion","paused");
    });

    test.describe("without scripts", () => {
      test.use({ javaScriptEnabled: false });
      test("can turn every page and reach the intended contact link without video", async ({ page }) => {
        const requests = clips(page);
        await page.goto(route);
        await show(page);
        for (let i = 0; i < 6; i++) {
          const paper = pages(page).nth(i);
          await expect(paper).toBeVisible();
          await expect(paper.locator(".print button")).toBeHidden();
          await expect.poll(() => paper.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
          if (i < 5) await paper.locator(".text-link").click();
        }
        await expect(pages(page).last().getByRole("link")).toHaveAttribute("href",contact);
        expect(requests.size).toBe(0);
      });
    });
  });
}

test("a paused page restores its exact position after an older frame resurfaces", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await arrive(page);
  const film = pages(page).first().locator("video");
  await scene(film,6.25);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(.38);
  await pages(page).first().locator(".print button").click();
  await expect(film).toHaveJSProperty("paused",true);
  const position = await film.evaluate((v: HTMLVideoElement) => v.currentTime);
  // An off-screen decoder can restore a nonzero, stale timestamp on WebKit.
  for (const stale of [.24, 0]) {
    await film.evaluate((v: HTMLVideoElement, t) => { v.currentTime = t; }, stale);
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(position,2);
    await expect(film).toHaveJSProperty("paused",true);
  }
  await pages(page).first().locator(".print button").click();
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(position);
});

test("quick turns keep focus, discard old leaves and never start an intermediate film", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"no-preference" });
  const requests = clips(page);
  await arrive(page);
  await scene(pages(page).first().locator("video"),6.25);
  await page.locator("#page-1").focus();
  for (const key of ["ArrowRight","ArrowRight","ArrowLeft","ArrowRight","ArrowRight","ArrowRight"]) {
    await page.keyboard.press(key);
  }
  await expect(page.locator("#page-5")).toBeFocused();
  await expect(page.locator(".leaf video,.leaf [id]")).toHaveCount(0);
  await expect(page.locator(".leaf")).toHaveCount(0);
  const active = pages(page).nth(4).locator("video");
  await scene(active,5);
  expect([...requests].some(url=>/histoire-0[234]/.test(url))).toBe(false);
  await show(page, "#tarifs");
  await expect(active).toHaveJSProperty("paused",true);
  await show(page);
  await expect(active).toHaveJSProperty("paused",false);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true})));
  await expect(active).toHaveJSProperty("paused",true);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true})));
  await expect(active).toHaveJSProperty("paused",false);
  await page.locator("#motion-toggle").evaluate((el: HTMLButtonElement) => el.click());
  await expect(active).toHaveJSProperty("paused",true);
});

test("one horizontal swipe turns a single page and a vertical gesture stays with the browser", async ({ page }) => {
  await page.setViewportSize({width:375,height:710});
  await page.emulateMedia({ reducedMotion:"reduce" });
  await arrive(page);
  async function drag(x: number, y: number) {
    const box = (await page.locator("article.spread:visible figure").boundingBox())!;
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;
    await page.mouse.move(startX,startY);
    await page.mouse.down();
    await page.mouse.move(startX+x,startY+y,{steps:5});
    await page.mouse.up();
  }
  await drag(-112,16);
  await expect(page.locator("#page-2")).toBeChecked();
  await drag(-44,95);
  await expect(page.locator("#page-2")).toBeChecked();
  await drag(92,-6);
  await expect(page.locator("#page-1")).toBeChecked();
});

test("the signature waits until the cookie notice leaves the pen in view", async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  const requests = clips(page);
  await page.goto("/");
  const notice = page.locator("#ads-consent");
  const preferences = notice.locator("summary");
  await expect(notice).toBeVisible();
  const line = page.locator(".signature-line");
  const covered = () => line.evaluate(el => {
    const b = el.getBoundingClientRect();
    return !!document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest("#ads-consent");
  });
  const place = (gap: number) => line.evaluate((el, gap) => {
    window.scrollBy({top:el.getBoundingClientRect().bottom + gap - innerHeight, behavior:"instant"});
  }, gap);
  // A first visit can stop with the pen behind the short notice.
  await place(24);
  await expect(page.locator(".encounter .print button")).toBeVisible();
  await expect.poll(covered).toBe(true);
  await page.waitForTimeout(720);
  expect(requests.size).toBe(0);
  // Make the panel taller, then scroll to where the folded notice would
  // have left the line clear. Folding it reveals the pen without opting in.
  await preferences.click();
  await place(224);
  await expect.poll(covered).toBe(true);
  await page.waitForTimeout(720);
  expect(requests.size).toBe(0);
  await preferences.click();
  await expect.poll(covered).toBe(false);
  await expect(notice).toBeVisible();
  await scene(page.locator(".encounter video"), 6.25);
  expect(requests.size).toBe(1);
});

test("the owner writes the signature only after the foot of the contract is visible", async ({ page }) => {
  // The original dark-blue pixel counts below are calibrated to the 704 px film.
  await connection(page, "4g", 10);
  await page.setViewportSize({ width:390, height:844 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  const requests = clips(page);
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  const figure = page.locator(".encounter figure");
  const button = page.locator(".encounter .print button");
  const film = figure.locator("video");

  // Stop halfway down the print, long enough for an eager player to start.
  await figure.evaluate(el => {
    const box = el.getBoundingClientRect();
    window.scrollBy({top:box.top + box.height * .5 - innerHeight, behavior:"instant"});
  });
  await expect(button).toBeVisible();
  await expect(figure.locator(".signature-line")).not.toHaveCSS("background-image","none");
  await page.waitForTimeout(650);
  expect(requests.size).toBe(0);
  await expect(film).toHaveJSProperty("paused",true);

  // Observe real playback. Read only the lower right page of the insert,
  // in the coordinates of the 704 × 528 mobile film. The pen must move
  // with the hand and leave fresh blue ink behind when it lifts.
  await film.evaluate((video: HTMLVideoElement) => {
    const c = document.createElement("canvas");
    c.width = 150;
    c.height = 126;
    const g = c.getContext("2d", {willReadFrequently:true})!;
    const seen = new Set<string>();
    const frame: VideoFrameRequestCallback = (_, {mediaTime:t}) => {
      if (t >= .8 && t < 5.04) {
        g.drawImage(video,-350,-252,704,528);
        const {data} = g.getImageData(0,0,c.width,c.height);
        let ink = 0, hand = 0;
        for (let i=0; i<data.length; i+=4) {
          const y = Math.floor(i/4/c.width);
          const r = data[i]!, green = data[i+1]!, blue = data[i+2]!;
          if (y >= 88 && blue-r > 35 && blue-green > 22 && r < 115) ink++;
          if (y < 85 && r > 147 && green < 145 && blue < 85) hand = Math.max(hand, (i/4) % c.width);
        }
        if (t < 1.08 && ink < 20) seen.add("paper");
        if (t > 1.8 && t < 2.7 && ink > 60 && ink < 400) seen.add("loop");
        if (t > 3.6 && t < 4.4 && hand > 83) seen.add("reach");
        if (t > 4.62 && hand < 45 && ink > 520) seen.add("signed");
        video.dataset.strokes = [...seen].join(" ");
      }
      if (t < 5.04) video.requestVideoFrameCallback(frame);
    };
    video.requestVideoFrameCallback(frame);
  });
  await show(page);
  await expect(film).toHaveAttribute("data-strokes","paper loop reach signed",{ timeout:12000 });
  await expect(film).toHaveJSProperty("videoWidth", 704);
  await expect(button).toHaveAccessibleName("Revoir");
  await button.click();
  await scene(film,6.25);
  expect(requests.size).toBe(1);
});

for (const mode of ["saved data", "autoplay denied"]) {
  test(`the signed print replaces the opening pose with ${mode}`, async ({page}) => {
    await page.emulateMedia({reducedMotion:"no-preference"});
    if (mode === "autoplay denied") await connection(page, "3g", .35);
    await page.addInitScript(reason => {
      if (reason === "saved data") Object.defineProperty(navigator,"connection",{value:{saveData:true}});
      else HTMLMediaElement.prototype.play = async function () {
        throw new DOMException("Playback blocked", "NotAllowedError");
      };
    }, mode);
    const requests = clips(page);
    const pictures = new Set<string>();
    page.on("request", r => {
      const file = new URL(r.url()).pathname;
      if (file.startsWith("/images/histoire-01-")) pictures.add(file);
    });
    await arrive(page, "/en/");
    const image = page.locator(".encounter img");
    await expect.poll(() => image.evaluate((i:HTMLImageElement) => i.naturalWidth && i.currentSrc))
      .toMatch(/histoire-01-(720|1280)\.(avif|webp)$/);
    await expect(page.locator(".signature-line")).toHaveCSS("background-image","none");
    expect(pictures.size).toBe(1);
    expect(requests.size).toBe(0);
  });
}
