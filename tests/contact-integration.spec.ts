import { test, expect } from "@playwright/test";

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:4100");
test.skip(!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Integration submits only to a local intercepted route.");

for (const locale of ["fr", "en"]) {
for (const intent of ["audit", "gestion", "intendance"]) {
const care = intent === "intendance";
const audit = intent === "audit";
for (const lostResponse of [false, true]) {
const minimal = intent === "gestion" && !lostResponse;
  test(`${locale} ${intent}: ${lostResponse ? "contact client retries the real handler after ambiguous provider acceptance" : "contact client and real handler accept a verified enquiry"}`, async ({ page }) => {
    // Load the JavaScript handler through its module URL.
    const { default: handler } = await import(new URL("../api/contact.js", import.meta.url).href);
    const providerCalls: { url: string; body: string; key: string | null }[] = [];
    const clientPayloads: Record<string, string | boolean>[] = [];
    const replies: { status: number; body: unknown }[] = [];
    let emailAttempts = 0;
    let challengeGeneration = 0;
    const reliableNow = new Date();
    await page.clock.install({ time: new Date(reliableNow.getTime() + (lostResponse ? -48 : 1) * 60 * 60 * 1000) });

    await page.addInitScript(() => {
      let generation = 0;
      Object.assign(window, {
        turnstile: {
          render: (container: HTMLElement, options: { callback: (token: string) => void }) => {
            container.textContent = "Synthetic local verification";
            Object.assign(window, { __integrationSolve: () => options.callback("synthetic-challenge-" + generation) });
            return "synthetic-widget";
          },
          reset: () => { generation += 1; },
        },
      });
    });
    await page.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === base.origin && url.pathname === "/api/contact") {
        expect(request.method()).toBe("POST");
        const payload = request.postDataJSON();
        clientPayloads.push(payload);
        const originalFetch = globalThis.fetch;
        const previousSecret = process.env.TURNSTILE_SECRET_KEY;
        const previousKey = process.env.RESEND_API_KEY;
        // Synthetic process values only; no .env file or live configuration is loaded.
        process.env.TURNSTILE_SECRET_KEY = "synthetic-integration-secret";
        process.env.RESEND_API_KEY = "synthetic-integration-key";
        globalThis.fetch = async (input, options) => {
          const target = String(input);
          const body = String(options?.body || "");
          const headers = new Headers(options?.headers);
          providerCalls.push({ url: target, body, key: headers.get("Idempotency-Key") });
          if (target === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
            expect(JSON.parse(body).response).toBe("synthetic-challenge-" + challengeGeneration++);
            return Response.json({ success: true, hostname: "inastia.fr" });
          }
          if (target === "https://api.resend.com/emails") {
            emailAttempts += 1;
            if (lostResponse && emailAttempts === 1) throw new Error("Synthetic lost response after provider acceptance");
            return Response.json({ id: "fa64e6ef-875e-4e75-b9a1-593bdedb2629" });
          }
          throw new Error("Unexpected external request blocked");
        };
        let status = 200;
        let body: unknown;
        const response = {
          status(value: number) { status = value; return this; },
          json(value: unknown) { body = value; return this; },
        };
        try {
          await handler({ method: "POST", headers: { host: base.host, origin: base.origin }, body: payload }, response);
        } finally {
          globalThis.fetch = originalFetch;
          if (previousSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
          else process.env.TURNSTILE_SECRET_KEY = previousSecret;
          if (previousKey === undefined) delete process.env.RESEND_API_KEY;
          else process.env.RESEND_API_KEY = previousKey;
        }
        replies.push({ status, body });
        await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
        return;
      }
      if (url.origin === base.origin && ["GET", "HEAD"].includes(request.method())) {
        await route.continue();
      } else {
        await route.abort();
      }
    });

    await page.goto(`${locale === "fr" ? "" : "/en"}/contact?intent=${intent}${care ? "&formule=serenite" : ""}`);
    await page.locator("#propertyType").selectOption("Villa");
    await page.locator("#location").fill("Ville de test");
    await page.locator("#propertyArea").fill('Quartier <test> & voisinage');
    if (minimal) {
      await expect(page.locator("#contact-project")).not.toHaveAttribute("open", "");
      for (const name of ["decisionRole", "rentalSituation", "startTimeline"])
        await expect(page.locator("#" + name)).not.toHaveAttribute("required", "");
    } else {
      if (!(await page.locator("#contact-project").evaluate(element => (element as HTMLDetailsElement).open)))
        await page.locator("#contact-project-summary").click();
      await page.locator("#decisionRole").selectOption("mandataire");
    }
    if (care) await page.locator("#surface").fill("125");
    else if (!minimal) await page.locator("#rentalSituation").selectOption("changement");
    if (!minimal) await page.locator("#startTimeline").selectOption("prochainesaison");
    if (!care && !minimal) await page.locator("#listingUrl").fill("https://example.com/listing?a=1&b=2");
    await page.locator("#firstName").fill("Exemple");
    await expect(page.locator("#lastName")).toHaveAttribute("required", "");
    await page.locator("#lastName").fill("Test");
    await page.locator("#email").fill("integration@example.com");
    if (lostResponse || audit) {
      if (!audit) await page.locator("#contactPreference").selectOption("phone");
      await page.locator("#phone").fill("+33 6 00 00 00 00");
    }
    if (!minimal) await page.locator("#message").fill("Synthetic integration enquiry — never delivered.");
    if (lostResponse) {
      await page.locator(".offers summary").click();
      await page.locator("#marketingEmail").check();
      await page.locator("#marketingPhone").check();
    }
    const presentedEmail = await page.locator('label[for="marketingEmail"]').innerText();
    const presentedPhone = await page.locator('label[for="marketingPhone"]').innerText();
    const presentedHelp = await page.locator("#commercial-consent-help").innerText();
    expect(presentedHelp).not.toContain(";");
    await expect(page.locator("#contact-lead")).not.toContainText(";");
    await page.evaluate("window.__integrationSolve()");
    await page.locator("#submit-contact").click();

    if (lostResponse) {
      await expect(page.locator("#form-status")).toHaveAttribute("data-state", "error");
      await expect(page.locator("#form-status")).toContainText("confirmation");
      expect(replies[0]).toMatchObject({ status: 500, body: { success: false, uncertain: true } });
      await expect(page.locator("#email")).toHaveValue("integration@example.com");
      await page.evaluate("window.__integrationSolve()");
      await page.locator("#submit-contact").click();
    }
    await expect(page.locator("#form-status")).toHaveAttribute("data-state", "success");
    expect(replies.at(-1)).toMatchObject({ status: 200, body: { success: true, requestId: clientPayloads.at(-1)?.requestId } });
    const emails = providerCalls.filter((call) => call.url === "https://api.resend.com/emails");
    expect(emails).toHaveLength(lostResponse ? 2 : 1);
    expect(emails[0]?.key).toBe("contact/" + clientPayloads[0]?.requestId);
    expect(JSON.parse(emails[0]?.body || "{}")).toMatchObject({ reply_to: "integration@example.com", to: "contact@inastia.fr" });
    const mail = JSON.parse(emails[0]?.body || "{}");
    expect(clientPayloads[0]).toMatchObject({ propertyArea: 'Quartier <test> & voisinage', decisionRole: minimal ? "" : "mandataire", rentalSituation: care || minimal ? "" : "changement", startTimeline: minimal ? "" : "prochainesaison", listingUrl: care || minimal ? "" : "https://example.com/listing?a=1&b=2" });
    for (const value of ["Quartier &lt;test&gt; &amp; voisinage", ...(minimal ? [] : ["Mandataire autorisé", "Pour la prochaine saison"])]) expect(mail.html).toContain(value);
    if (care) {
      expect(clientPayloads[0]).toMatchObject({ intendancePlan: "serenite", surface: "125" });
      expect(mail.subject).toContain("demande d’intendance");
      expect(mail.html).toContain("Sérénité — 2 visites par mois");
      expect(mail.html).toContain("125");
    } else if (!minimal) {
      expect(mail.html).toContain("Changement de conciergerie");
      expect(mail.html).toContain("https://example.com/listing?a=1&amp;b=2");
    }
    expect(mail.html).not.toContain("<test>");
    if (minimal) {
      for (const text of ["Rôle du demandeur", "Situation locative", "Démarrage souhaité", "undefined"])
        expect(mail.html).not.toContain(text);
      expect(clientPayloads[0]?.message).toBe("");
    }
    expect(clientPayloads[0]).toMatchObject({ intent, contactPreference: lostResponse || audit ? "phone" : "email", lastName: "Test", phone: lostResponse || audit ? "+33 6 00 00 00 00" : "", marketingEmail: lostResponse, marketingPhone: lostResponse, consentVersion: "commercial-2026-12-12-v2", consentLocale: locale });
    if (audit) {
      expect(mail.subject).toContain("demande d’audit gratuit");
      expect(mail.html).toContain("Audit gratuit");
      await expect(page.locator("#form-status")).toContainText(locale === "fr" ? "demande d’audit gratuit" : "free review request");
      await expect(page.locator("#form-status")).toContainText(locale === "fr" ? "ne vous engagez pas" : "not committing");
      await expect(page.locator("#contact-intent")).toHaveValue("audit");
      await page.locator("#form-reset").click();
      await expect(page.locator("#contact-intent")).toHaveValue("audit");
      await expect(page.locator("#phone")).toHaveAttribute("required", "");
    }
    expect(mail.html).toContain(presentedEmail);
    expect(mail.html).toContain(presentedPhone);
    expect(mail.html).toContain(presentedHelp);
    expect(mail.html).toContain(clientPayloads[0]?.consentCollectedAt);
    expect(mail.html).toContain(`Email : <strong>${lostResponse ? "Oui" : "Non"}</strong>`);
    expect(mail.html).toContain(`Téléphone : <strong>${lostResponse ? "Oui, pendant un an au maximum" : "Non</strong>"}`);
    if (lostResponse) {
      expect(clientPayloads[1]?.requestId).toBe(clientPayloads[0]?.requestId);
      expect(clientPayloads[1]?.turnstileToken).not.toBe(clientPayloads[0]?.turnstileToken);
      expect(clientPayloads[1]?.consentCollectedAt).toBe(clientPayloads[0]?.consentCollectedAt);
      expect(emails[1]?.key).toBe(emails[0]?.key);
      expect(emails[1]?.body).toBe(emails[0]?.body);
    }
    expect(providerCalls).toHaveLength(lostResponse ? 4 : 2);
  });
}
}
}
