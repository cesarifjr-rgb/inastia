// This file is only bundled with the contact form. Consent, expiry and click
// attribution remain in the shared modules and are checked for every event.
import { journeyAttribution, journeyPage, type Journey } from "../lib/journey.js";
import { JOURNEY_KEY, clearJourney, analyticsActive, trackAnalytics } from "./analytics.ts";
import { TAG_ID, enquiryConsent } from "./ads.ts";
import { find } from "./dom.ts";

const CONVERSION = `${TAG_ID}/16GeCNTTh_IcEM-E69hE`;
const INTENDANCE_CONVERSION = `${TAG_ID}/nZIzCL6Ih_UcEM-E69hE`;
const recorded = new Set<string>();

export function enquiryJourney(): { journey?: Journey } {
  if (!analyticsActive()) { clearJourney(); return {}; }
  try {
    const journey = journeyAttribution(JSON.parse(sessionStorage.getItem(JOURNEY_KEY) || "null"));
    const referrer = new URL(document.referrer);
    // Keep only the CTA that led here, including a contact-page language change or reload.
    if (journey && referrer.origin === location.origin && journeyPage(location.pathname) === "contact"
      && (journeyPage(referrer.pathname) === "contact" || (journeyPage(referrer.pathname) === journey.page
        && (referrer.pathname.startsWith("/en/") ? "en" : "fr") === journey.locale))) return { journey };
  } catch { /* No referrer, unavailable storage or malformed data means no attributed CTA. */ }
  clearJourney();
  return {};
}

function originParameters(journey?: Journey): Record<string, string> {
  return {
    origin_page: journey?.page ?? journeyPage(location.pathname) ?? "other",
    origin_locale: journey?.locale ?? (location.pathname.startsWith("/en/") ? "en" : "fr"),
    contact_placement: journey?.placement ?? "direct",
  };
}

function formAnalyticsParameters(service?: string): Record<string, string> {
  const selected = service ?? find<HTMLSelectElement>("#contact-intent")?.value;
  return { form_id: "contact-form", service: selected === "audit" || selected === "intendance" ? selected : "gestion",
    ...originParameters(enquiryJourney().journey) };
}

export type FormErrorCategory = "validation" | "spam_unavailable" | "spam_expired" | "spam_required" | "timeout" | "unconfirmed" | "server" | "retry_expired";

export function trackFormError(category: FormErrorCategory): void {
  // Measurement must never prevent validation or display of a useful error.
  try { trackAnalytics("form_error", { ...formAnalyticsParameters(), error_category: category }); } catch { /* Optional measurement. */ }
}

export function initFormEvents(form: HTMLFormElement): void {
  let formStarted = false;
  form.addEventListener("input", (event) => {
    if (formStarted || !analyticsActive() || !(event.target instanceof Element)
      || !event.target.matches("input:not([type=hidden]):not([type=checkbox]), select, textarea")) return;
    formStarted = true;
    trackAnalytics("form_start", formAnalyticsParameters());
  });
}

export function trackEnquiry(requestId: string, intent: "audit" | "gestion" | "intendance" = "gestion"): void {
  // Tracking must never affect delivery or the success message of the enquiry.
  try {
    if (recorded.has(requestId)) return;
    const consent = enquiryConsent();
    if (!consent) return;
    recorded.add(requestId);
    // An exploratory audit must not count as a full-management Ads request.
    if (consent.ads && intent !== "audit") window.gtag?.("event", "conversion", { send_to: intent === "intendance" ? INTENDANCE_CONVERSION : CONVERSION, transaction_id: requestId });
    trackAnalytics("generate_lead", formAnalyticsParameters(intent));
  } catch { /* Ad blockers or a tag failure must not break the contact form. */ }
}
