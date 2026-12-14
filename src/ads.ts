import { ANALYTICS_ID, initAnalyticsInteractions, measurementPageContext, updateAnalyticsConsent } from "./analytics.ts";

export const TAG_ID = "AW-18439914063";
const denied = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
};

declare global {
  interface Window {
    dataLayer?: IArguments[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

let allowed = false;
let analyticsAllowed = false;
let loaded = false;
let adsConfigured = false;
let consentExpiresAt = 0;

function consentState() {
  return { ...denied, ad_storage: allowed ? "granted" : "denied", ad_user_data: allowed ? "granted" : "denied",
    analytics_storage: analyticsAllowed ? "granted" : "denied" };
}

function loadTag(): void {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    // Google consumes Arguments records in its command queue.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", denied);
  window.gtag("consent", "update", consentState());
  window.gtag("set", "ads_data_redaction", true);
  window.gtag("set", "url_passthrough", false);
  window.gtag("js", new Date());
  const script = document.createElement("script");
  script.src = `https://www.googletagmanager.com/gtag/js?id=${allowed ? TAG_ID : ANALYTICS_ID}`;
  script.async = true;
  document.head.append(script);
}

let listening = false;
export function setPermissions(ads: boolean, analytics: boolean, expiry: number): void {
  consentExpiresAt = expiry;
  allowed = ads && Date.now() < expiry;
  analyticsAllowed = analytics && Date.now() < expiry;
  if (!listening && (allowed || analyticsAllowed)) {
    initAnalyticsInteractions();
    listening = true;
  }
  applyConsent();
}
function applyConsent(): void {
  // Disable automatic GA events before notifying a loaded Google tag of a withdrawal.
  window[`ga-disable-${ANALYTICS_ID}`] = !analyticsAllowed;
  if (loaded) window.gtag?.("consent", "update", consentState());
  else if (allowed || analyticsAllowed) loadTag();
  // Ads config sends its first page signal immediately, including when Analytics is refused.
  // Set the sanitized URL/referrer before configuring either destination.
  if (allowed || analyticsAllowed) window.gtag?.("set", measurementPageContext(allowed));
  if (allowed) {
    if (!adsConfigured) {
      adsConfigured = true;
      window.gtag?.("config", TAG_ID, { allow_ad_personalization_signals: false, allow_enhanced_conversions: false });
    }
  }
  updateAnalyticsConsent(analyticsAllowed, allowed, consentExpiresAt);
}

export function enquiryConsent(): { ads: boolean } | undefined {
  if ((!allowed && !analyticsAllowed) || !loaded) return;
  // Re-check expiration, including a tab left open for a long time.
  if (Date.now() >= consentExpiresAt) {
    allowed = analyticsAllowed = false;
    applyConsent();
    return;
  }
  return { ads: allowed };
}
