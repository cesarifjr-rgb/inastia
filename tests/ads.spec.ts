import { test, expect, type Page } from "@playwright/test";
import { fillQualification } from "./helpers/qualification.ts";

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:4100");
test.skip(!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Synthetic conversions run only on the local intercepted site.");
const consentKey = "inastia-measurement-consent-v1";

async function queue(page: Page) {
  return page.evaluate(() => (window.dataLayer || []).map((item) => Array.from(item)));
}

test.beforeEach(async ({ page }) => {
  // No Google request or email leaves these tests.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === base.origin) return route.continue();
    return route.fulfill({ contentType: "application/javascript", body: "" });
  });
});

for (const locale of ["fr", "en"]) {
  test(`${locale}: no tag before consent or after a persisted refusal`, async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => { if (new URL(request.url()).hostname === "www.googletagmanager.com") requests.push(request.url()); });
    await page.goto(locale === "fr" ? "/" : "/en/");
    await expect(page.locator("#ads-consent")).toBeVisible();
    await expect(page.locator("script[src*='googletagmanager']")).toHaveCount(0);
    await page.locator('[data-ads-choice="reject"]').click();
    await page.goto(locale === "fr" ? "/contact" : "/en/contact");
    await expect(page.locator("#ads-consent")).toBeHidden();
    expect(await queue(page)).toEqual([]);
    expect(requests).toEqual([]);
    await page.locator("#ads-consent-settings").click();
    await expect(page.locator("#ads-consent")).toBeFocused();
    await page.locator('[data-ads-choice="accept"]').click();
    await expect.poll(() => requests.length).toBe(1);
    const commands = await queue(page);
    expect(commands[0]).toEqual(["consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" }]);
    expect(commands[1]).toEqual(["consent", "update", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "granted" }]);
    await page.context().addCookies([{ name: "_gcl_aw", value: "synthetic", url: base.origin }]);
    await page.locator("#ads-consent-settings").click();
    await page.locator('[data-ads-choice="reject"]').click();
    expect((await queue(page)).at(-1)?.slice(0, 2)).toEqual(["consent", "update"]);
    expect((await page.context().cookies()).some((item) => item.name === "_gcl_aw")).toBe(false);
    await page.reload();
    await expect(page.locator("script[src*='googletagmanager']")).toHaveCount(0);
    expect(requests).toHaveLength(1);
  });
}

test("expired consent and storage failure keep the site usable", async ({ page }) => {
  await page.addInitScript((key) => window.localStorage.setItem(key, JSON.stringify({ ads: true, analytics: false, at: Date.now() - 181 * 86400000 })), consentKey);
  await page.goto("/contact");
  await expect(page.locator("#ads-consent")).toBeVisible();
  expect(await queue(page)).toEqual([]);
  await page.evaluate(() => { Object.defineProperty(globalThis.Storage.prototype, "setItem", { value: () => { throw new Error("Synthetic storage failure"); } }); });
  await page.locator('[data-ads-choice="reject"]').click();
  await expect(page.locator("#contact-form")).toBeVisible();
  expect(await queue(page)).toEqual([]);
});

test("expired clicks are removed without renewing their attribution window", async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, JSON.stringify({ ads: true, analytics: false, at: Date.now() }));
    localStorage.setItem('inastia-ads-click-v1', JSON.stringify({ gclid: 'synthetic_click_12345', at: Date.now() - 91 * 86400000 }));
  }, consentKey);
  await page.goto('/contact?gclid=synthetic_click_12345');
  await expect(page.locator('#ads-consent')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('inastia-ads-click-v1'))).toBeNull();
});

for (const intent of ["audit", "gestion", "intendance"]) for (const consent of [false, true]) {
  test(`confirmed ${intent} enquiry only, consent=${consent}, with retry and duplicate protection`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.assign(window, { turnstile: {
        render: (_element: HTMLElement, options: { callback: (token: string) => void }) => {
          Object.assign(window, { __solve: () => options.callback("synthetic-token") });
          return "synthetic-widget";
        },
        reset: () => {},
      } });
    });
    const payloads: Record<string, unknown>[] = [];
    let succeed = false;
    await page.route("**/api/contact", (route) => {
      payloads.push(route.request().postDataJSON());
      return route.fulfill({ status: succeed ? 200 : 503, contentType: "application/json", body: JSON.stringify({ success: succeed }) });
    });
    await page.goto("/?gclid=synthetic_click_12345");
    await page.locator(`[data-ads-choice="${consent ? "accept" : "reject"}"]`).click();
    await page.goto(`/contact?intent=${intent}`);
    await fillQualification(page);
    if (intent === "audit") await page.locator("#phone").fill("+33600000000");
    await page.locator("#firstName").fill("Synthetic");
    await page.locator("#lastName").fill("Test");
    await page.locator("#email").fill("ads-test@example.invalid");
    await page.locator("#location").fill("Solenzara");
    await page.locator("#propertyArea").fill("Quartier privé synthétique");
    await page.locator("#decisionRole").selectOption("proprietaire");
    await page.locator("#propertyType").selectOption("Villa");
    await page.evaluate(() => (window as unknown as { __solve: () => void }).__solve());
    await page.locator("#submit-contact").click();
    await expect(page.locator("#form-status")).toHaveAttribute("data-state", "error");
    expect((await queue(page)).filter((item) => item[0] === "event" && item[1] === "conversion")).toEqual([]);
    succeed = true;
    await page.evaluate(() => (window as unknown as { __solve: () => void }).__solve());
    await page.locator("#submit-contact").click();
    await expect(page.locator("#form-status")).toHaveAttribute("data-state", "success");
    expect(payloads[1]?.requestId).toBe(payloads[0]?.requestId);
    expect(payloads[1]?.googleAdsGclid).toBe(consent ? 'synthetic_click_12345' : undefined);
    expect(payloads[1]?.googleAdsConsent).toBe(consent ? true : undefined);
    const conversions = (await queue(page)).filter((item) => item[0] === "event" && item[1] === "conversion");
    const sendTo = intent === "intendance" ? "AW-18439914063/nZIzCL6Ih_UcEM-E69hE" : "AW-18439914063/16GeCNTTh_IcEM-E69hE";
    expect(conversions).toEqual(consent && intent !== "audit" ? [["event", "conversion", { send_to: sendTo, transaction_id: payloads[0]?.requestId }]] : []);
    const leads = (await queue(page)).filter(item => item[0] === "event" && item[1] === "generate_lead");
    expect(leads).toHaveLength(consent ? 1 : 0);
    if (consent) expect(leads[0]?.[2]).toMatchObject({ service: intent });
    expect(JSON.stringify(await queue(page))).not.toContain("ads-test@example.invalid");
    expect(JSON.stringify(await queue(page))).not.toContain("Quartier privé synthétique");
    await page.locator("#contact-form").dispatchEvent("submit");
    expect(payloads).toHaveLength(2);
    expect((await queue(page)).filter((item) => item[0] === "event" && item[1] === "conversion")).toHaveLength(consent && intent !== "audit" ? 1 : 0);
    if (consent) {
      await page.locator("#ads-consent-settings").click();
      await page.locator('[data-ads-choice="reject"]').click();
      expect(await page.evaluate(() => localStorage.getItem('inastia-ads-click-v1'))).toBeNull();
      await page.locator("#form-reset").click();
      await fillQualification(page);
      if (intent === "audit") await page.locator("#phone").fill("+33600000000");
      await page.locator("#firstName").fill("Another");
      await page.locator("#lastName").fill("Test");
      await page.locator("#email").fill("another@example.invalid");
      await page.locator("#location").fill("Zonza");
      await page.locator("#propertyType").selectOption("Maison");
      await page.evaluate(() => (window as unknown as { __solve: () => void }).__solve());
      await page.locator("#submit-contact").click();
      await expect(page.locator("#form-status")).toHaveAttribute("data-state", "success");
      expect(payloads.at(-1)?.googleAdsGclid).toBeUndefined();
      expect((await queue(page)).filter((item) => item[0] === "event" && item[1] === "conversion")).toHaveLength(intent === "audit" ? 0 : 1);
    }
    await page.reload();
    expect((await queue(page)).filter((item) => item[0] === "event" && item[1] === "conversion")).toEqual([]);
  });
}

test("withdrawal while the optional module is loading prevents all measurement", async ({page}) => {
  const moduleUrl = /\/assets\/form-events-[\w-]+\.js$/;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let calls = 0;
  let thirdParty = 0;
  page.on("request", req => {
    if (new URL(req.url()).hostname === "www.googletagmanager.com") thirdParty++;
  });
  await page.route(moduleUrl, async route => {
    calls++;
    await gate;
    await route.continue();
  });
  await page.goto("/?gclid=synthetic-click-0123");
  expect(calls).toBe(0);
  try {
    await page.locator('[data-ads-choice="accept"]').click();
    await expect.poll(() => calls).toBe(1);
    await page.locator("#ads-consent-settings").click();
    await page.locator('[data-ads-choice="reject"]').click();
  } finally { release(); }
  await page.waitForLoadState("networkidle");
  expect(await queue(page)).toEqual([]);
  expect(thirdParty).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem("inastia-ads-click-v1"))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem("inastia-contact-journey-v1"))).toBeNull();
});
