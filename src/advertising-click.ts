import { CLICK_KEY } from "./measurement-keys.ts";
const CLICK_LIFETIME = 90 * 24 * 60 * 60 * 1000;
let consentExpiresAt = 0;
let click: { gclid: string; at: number } | undefined;

// Capture the permitted landing synchronously, including a fast second navigation.
export function updateClick(allowed: boolean, expiry: number): void {
  consentExpiresAt = allowed ? expiry : 0;
  if (!allowed) {
    click = undefined;
    try { localStorage.removeItem(CLICK_KEY); } catch { /* Optional storage. */ }
    return;
  }
  try {
    click = JSON.parse(window.localStorage.getItem(CLICK_KEY) ?? "null") ?? undefined;
  } catch { /* Keep the current page's accepted click when storage is unavailable. */ }
  const gclid = new URL(window.location.href).searchParams.get("gclid");
  if (gclid && /^[A-Za-z0-9_-]{10,300}$/.test(gclid) && click?.gclid !== gclid) {
    click = { gclid, at: Date.now() };
    try { window.localStorage.setItem(CLICK_KEY, JSON.stringify(click)); } catch { /* Memory only. */ }
  }
  if (click && (typeof click.gclid !== "string" || !Number.isFinite(click.at) || click.at > Date.now()
    || Date.now() - click.at >= CLICK_LIFETIME)) {
    click = undefined;
    try { window.localStorage.removeItem(CLICK_KEY); } catch { /* Storage may be unavailable. */ }
  }
}

export function enquiryAttribution(): Record<string, string | boolean> {
  if (Date.now() >= consentExpiresAt) return {};
  if (!click || typeof click.gclid !== "string" || !/^[A-Za-z0-9_-]{10,300}$/.test(click.gclid) || !Number.isFinite(click.at)
    || click.at > Date.now() || Date.now() - click.at >= CLICK_LIFETIME) return {};
  return { googleAdsGclid: click.gclid, googleAdsClickAt: new Date(click.at).toISOString(),
    googleAdsConsent: true, googleAdsConsentVersion: "ads-2026-09-09-v2" };
}
