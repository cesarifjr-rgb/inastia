import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const track = (page: Page): Set<string> => {
  const seen = new Set<string>();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (/^\/films\/|\/images\/(cap-nuit|geste)/.test(path)) seen.add(path);
  });
  return seen;
};

const reveal = async (page: Page, section = "#la-cle") => {
  await page.locator(section).evaluate(block =>
    block.scrollIntoView({ behavior: "instant", block: "start" }));
};

for (const [locale, url] of [["fr", "/"], ["en", "/en/"]] as const) {
  test(`${locale} • a single day or night film plays, with the other paused`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const media = track(page);
    await page.goto(url);
    const day = page.locator(".rivage video");
    const night = page.locator(".moonlight video");
    await expect(day).toHaveClass(/has-frame/);
    expect([...media]).toHaveLength(1);
    expect([...media][0]).toMatch(/\/cap-jour-mobile/);
    const light = page.locator(".daylight input");
    await light.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(light.last()).toBeChecked();
    await expect(day).toHaveJSProperty("paused", true);
    await expect(night).toHaveClass(/has-frame/);
    await expect(night).toHaveJSProperty("duration", 20);
    await expect(night).toHaveJSProperty("muted", true);
    await expect(night).toHaveJSProperty("loop", true);
    await expect(page.locator(".moonlight")).toHaveCSS("opacity", "1");
    await expect(page.locator(".rivage")).toHaveCSS("opacity", "0");
    expect([...media].filter(url => url.includes("/films/"))).toHaveLength(2);
    expect([...media].some(url => url.includes("geste"))).toBe(false);
    await page.locator("#motion-toggle").click();
    await expect(night).toHaveJSProperty("paused", true);
    await page.locator("#motion-toggle").click();
    await expect(night).toHaveJSProperty("paused", false);
    await page.locator(".daylight label").first().click();
    await expect(day).toHaveJSProperty("paused", false);
    await expect(night).toHaveJSProperty("paused", true);
    await reveal(page);
    await expect(day).toHaveJSProperty("paused", true);
    await expect(page.locator(".key-object")).toHaveClass(/ready/);
    expect([...media].filter(url => url.includes("/geste"))).toEqual(["/images/geste-mobile.avif"]);
  });

  test(`${locale} • the key moves through intermediate poses and reverses by keyboard`, async ({ page }) => {
    await page.setViewportSize({ width: 1376, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(url + "#la-cle");
    await expect(page.locator(".key-object")).toHaveClass(/ready/);
    const control = page.locator("#turn-key");
    await control.focus();
    const sprite = page.locator(".key-motion");
    await expect(sprite).toHaveCSS("background-size", "600% 600%");
    await expect(sprite).toHaveCSS("background-position", "0% 0%");
    const poses = await page.evaluate(() => {
      const samples = new Set<string>();
      const element = document.querySelector(".key-motion")!;
      return new Promise<string[]>(resolve => {
        const start = performance.now();
        const tick = () => {
          samples.add(getComputedStyle(element).backgroundPosition);
          if (performance.now() - start < 1500) requestAnimationFrame(tick);
          else resolve([...samples]);
        };
        tick();
        document.querySelector<HTMLInputElement>("#turn-key")!.click();
      });
    });
    expect(poses.length).toBeGreaterThan(3);
    await expect(sprite).toHaveCSS("background-position", "100% 100%");
    await expect(page.locator(".instant-0 .team")).toBeVisible();
    await control.focus();
    await page.keyboard.press("Space");
    await expect(sprite).toHaveCSS("background-position", "0% 0%");
    await expect(page.locator(".instant-0 .guest")).toBeVisible();
    await page.locator(".moments input").first().focus();
    for (const moment of [1,2,0]) {
      await page.keyboard.press("ArrowRight");
      await expect(page.locator(`.instant-${moment} .guest`)).toBeVisible();
      await expect(page.locator(".instant:visible")).toHaveCount(1);
    }
    await page.locator(".key-object").click();
    await expect(control).toBeChecked();
    await expect(page.locator(".instant-0 .team")).toBeVisible();
  });

  for (const js of [false, true]) {
    test(`${locale} • reduced motion with JavaScript ${js ? "on" : "off"} keeps both views, examples and fee details`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, reducedMotion:"reduce", javaScriptEnabled:js, viewport:{width:390,height:844} });
      try {
        const page = await context.newPage();
        const media = track(page);
        await page.goto(url);
        const reject = page.locator("[data-ads-choice=reject]");
        if (await reject.isVisible()) await reject.click();
        await page.locator(".daylight label").last().click();
        await expect(page.locator(".moonlight")).toHaveCSS("opacity","1");
        await expect(page.locator(".moonlight")).not.toHaveCSS("background-image", "none");
        await reveal(page);
        await expect(page.locator(".mobile-contact")).toBeHidden();
        await page.locator(".turn-invitation").click();
        await expect(page.locator("#turn-key")).toBeChecked();
        await expect(page.locator(".key-object picture")).toBeVisible();
        await expect(page.locator(".key-object img")).not.toHaveCSS("transform", "none");
        await expect(page.locator(".key-motion")).toHaveCSS("background-image", "none");
        await page.locator(".moments label").nth(1).click();
        await expect(page.locator(".instant-1 .team")).toBeVisible();
        await page.locator(".turn-invitation").click();
        await expect(page.locator(".instant-1 .guest")).toBeVisible();
        await page.locator("#detail-tarif summary").click();
        await expect(page.locator(".pricing-card-agreed")).toBeVisible();
        expect([...media].filter(path => /\.mp4$|geste/.test(path))).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      } finally {
        await context.close();
      }
    });
  }

  test(`${locale} • painted interface remains accessible at 320px in both lighting modes`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const choices = await page.locator("#ads-consent").boundingBox();
    expect(choices).not.toBeNull();
    for(const element of await page.locator(".daylight label, #motion-toggle, .hero-reassurance").all()) {
      const bounds = await element.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(choices!.y);
    }
    await page.locator("[data-ads-choice=reject]").click();
    await page.locator(".daylight label").last().click();
    await page.locator(".turn-invitation").click();
    const a11y = await new AxeBuilder({page}).include(".home-hero").include("#la-cle").include("#zone").include("#temoignages").include(".contact-callout").analyze();
    expect(a11y.violations).toEqual([]);
  });
}


test("horizontal drag renders intermediate angles, settles once and preserves tap", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#la-cle");
  await page.locator("[data-ads-choice=reject]").click();
  const key = page.locator(".key-object");
  const toggle = page.locator("#turn-key");
  const sprite = page.locator(".key-motion");
  await expect(key).toHaveClass(/ready/);
  await reveal(page);
  const { x, y, width } = (await key.boundingBox())!;
  const cx = x + width * .5, cy = y + width * .5;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + width * .18, cy, { steps: 5 });
  await expect.poll(() => sprite.evaluate(element => Number(getComputedStyle(element).getPropertyValue("--pose"))))
    .toBeGreaterThan(9);
  await expect(toggle).not.toBeChecked();
  await page.mouse.up();
  await expect(toggle).not.toBeChecked();
  await expect(sprite).toHaveCSS("background-position","0% 0%");
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - width * .4, cy, { steps: 7 });
  await page.mouse.up();
  await expect(toggle).toBeChecked();
  await expect(sprite).toHaveCSS("background-position","100% 100%");
  await key.click();
  await expect(toggle).not.toBeChecked();
});

test("the coastal prints follow keyboard focus and preserve local destinations", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 810 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#zone");
  const links = page.locator(".zone-list a");
  const prints = page.locator(".coast-book > div");
  await expect(links).toHaveCount(5);
  const selected = (index: number) => expect(links.nth(index)).toHaveCSS("text-decoration-line","underline");
  await selected(2);
  await links.first().focus();
  await links.nth(3).hover();
  await selected(3);
  await expect(prints.first()).toHaveCSS("opacity","0");
  await expect(prints.nth(3)).toHaveCSS("opacity","1");
  await page.mouse.move(1, 1);
  for (let i = 0; i < 5; i++) {
    await links.nth(i).focus();
    await selected(i);
    await expect(prints.nth(i)).toHaveCSS("opacity", "1");
    await expect(prints.nth(i)).toContainText((await links.nth(i).locator("span").last().innerText()).trim());
  }
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/conciergerie-airbnb-porto-vecchio$/);
  await expect(page.locator("h1")).toContainText("Porto-Vecchio");
  await expect(page.locator(".postcard figcaption")).toContainText("Porto-Vecchio");
});


test("guestbook controls advance one quote at a time and wrap on a narrow screen", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/#temoignages");
  await page.locator("[data-ads-choice=reject]").click();
  const controls = page.locator(".review-controls button");
  const cards = page.locator("#review-pages blockquote");
  await expect(cards.nth(0)).toBeInViewport({ratio:.9});
  for (const index of [1,2,0]) {
    await controls.last().click();
    await expect(cards.nth(index)).toBeInViewport({ratio:.9});
  }
  await controls.first().click();
  await expect(cards.last()).toBeInViewport({ratio:.9});
  await expect(page.locator(".mobile-contact")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("with data saving enabled, the night cover and both key faces remain usable without motion assets", async ({ page }) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", {value:{ saveData:true, effectiveType:"4g" }}));
  const media = track(page);
  await page.goto("/");
  await page.locator(".daylight label").last().click();
  await expect(page.locator(".moonlight")).toHaveCSS("opacity","1");
  await reveal(page);
  await page.locator(".turn-invitation").click();
  await expect(page.locator(".instant-0 .team")).toBeVisible();
  await expect(page.locator(".key-object img")).not.toHaveCSS("transform", "none");
  expect([...media].filter(path=>/\.mp4$|geste/.test(path))).toEqual([]);
});

test("a missing exposure sheet falls back to the original two renders", async ({ page }) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  let failed = 0;
  await page.route(/\/images\/geste.*\.(avif|webp)$/, route => { failed++; return route.abort(); });
  await page.goto("/#la-cle");
  await expect.poll(()=>failed).toBeGreaterThan(0);
  await page.locator(".turn-invitation").click();
  await expect(page.locator(".key-object img")).toBeVisible();
  await expect(page.locator(".key-object img")).not.toHaveCSS("transform","none");
  await expect(page.locator(".instant-0 .team")).toBeVisible();
  await expect(page.locator(".key-object")).not.toHaveClass(/ready/);
});

test("a slow night plate leaves the landscape visible and keeps foreground and background in sync", async ({ page }) => {
  await page.setViewportSize({ width:1280,height:800 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/images\/cap-nuit-/, async route => {
    await ready;
    await route.continue();
  });
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  const labels = page.locator(".daylight label");
  const day = page.locator(".rivage");
  const night = page.locator(".moonlight");
  const assertInk = async (text: string, sky: string) => {
    await expect(page.locator(".hero-description")).toHaveCSS("color",text);
    await expect(page.locator(".home-hero")).toHaveCSS("background-color",sky);
    await expect(page.locator(".hero-actions .button")).toHaveCSS("background-color",text);
  };
  const requested = page.waitForRequest(/\/images\/cap-nuit-/);
  try {
    await labels.last().click();
    await requested;
    await assertInk("rgb(255, 243, 215)", "rgb(11, 24, 65)");
    await expect(day).toHaveCSS("opacity","1");
    await expect(night).toHaveCSS("opacity","0");
    await labels.first().click();
    await assertInk("rgb(16, 46, 128)", "rgb(198, 227, 249)");
  } finally { release(); }
  await expect(night).not.toHaveCSS("background-image","none");
  await expect(day).toHaveCSS("opacity","1");
  await expect(night).toHaveCSS("opacity","0");
  await labels.last().click();
  await expect(day).toHaveCSS("opacity","0");
  await expect(night).toHaveCSS("opacity","1");
});

test("the key and the last page keep their WebP animation without the AVIF pictures", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.route(url => url.pathname === "/", async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/<(?:source|link) [^>]*type="image\/avif"[^>]*>/g, "");
    await route.fulfill({ response, body });
  });
  const requested = new Set<string>();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (/^\/images\/(?:geste|reliure)/.test(path)) requested.add(path);
  });
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  for (const [selector, name] of [[".key-object","geste"],[".binding","reliure"]] as const) {
    const object = page.locator(selector);
    await object.evaluate(el => el.scrollIntoView({ block:"center", behavior:"instant" }));
    await expect(object).toHaveClass(/\bready\b/);
    await expect(object.locator("img:visible")).toHaveJSProperty("complete", true);
    const src = await object.locator("img:visible").evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(src).toMatch(/\.webp$/);
    await expect.poll(() => object.evaluate(el => getComputedStyle(el).getPropertyValue("--frames"))).toContain(name+"-mobile.webp");
  }
  await page.locator(".daylight label").last().click();
  await page.locator(".binding").scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator(".binding img:visible").evaluate((img: HTMLImageElement) =>
    img.complete && img.naturalWidth ? img.currentSrc : "")).toMatch(/dernier-soir-\d+\.webp$/);
  expect([...requested]).toEqual(["/images/geste-mobile.webp","/images/reliure-mobile.webp"]);
});

test("a passing view of the key does not compete with the last page", async ({ page }) => {
  await page.setViewportSize({ width: 1376, height: 900 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  const media = track(page);
  await page.goto("/");
  await page.locator("[data-ads-choice=reject]").click();
  await reveal(page,"#histoire");
  await expect(page.locator("#histoire")).not.toHaveAttribute("data-album");
  await page.evaluate(() => new Promise<void>(resolve => {
    const key = document.querySelector(".key-object")!;
    const watch = new IntersectionObserver(rows => {
      if (!rows.some(r => r.isIntersecting)) return;
      watch.disconnect();
      requestAnimationFrame(() => {
        document.querySelector(".binding")!.scrollIntoView({ block:"center", behavior:"instant" });
        resolve();
      });
    });
    watch.observe(key);
    key.scrollIntoView({ block:"center", behavior:"instant" });
  }));
  await expect(page.locator(".binding")).toHaveClass(/\bready\b/);
  expect([...media].some(path => path.includes("/geste"))).toBe(false);
  await reveal(page);
  await expect(page.locator(".key-object")).toHaveClass(/\bready\b/);
  expect([...media].filter(path => path.includes("/geste"))).toEqual(["/images/geste.avif"]);
});

test("turning the key keeps the controls in place and swaps paper and ink together", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 760 });
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/#la-cle");
  await expect(page.locator(".key-object")).toHaveClass(/\bready\b/);
  const states = await page.locator("#la-cle").evaluate(section => {
    const get = (selector:string) => section.querySelector<HTMLElement>(selector)!;
    const state = () => {
      const paper = getComputedStyle(section);
      const accent = getComputedStyle(get(".moments :checked + span"));
      const boxes = [".key-object",".turn-invitation",".instant-0 a"].map(selector => {
        const { x, y, width, height } = get(selector).getBoundingClientRect();
        return [x,y,width,height];
      });
      return { boxes, palette:[paper.backgroundColor, paper.color, accent.color] };
    };
    const before = state();
    get("#turn-key").click();
    const start = state();
    for (const movement of section.getAnimations({subtree:true})) movement.finish();
    const end = state();
    return { before, start, end };
  });
  expect(states.start.boxes).toEqual(states.before.boxes);
  expect(states.end.boxes).toEqual(states.before.boxes);
  expect(states.start.palette).toEqual(states.end.palette);
  expect(states.end.palette).not.toEqual(states.before.palette);
});
