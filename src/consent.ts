import { find } from "./dom.ts";
import { updateAcquisitionConsent } from "./acquisition.ts";
import { updateClick } from "./advertising-click.ts";
import { ANALYTICS_ID, JOURNEY_KEY } from "./measurement-keys.ts";
const CONSENT_KEY = "inastia-measurement-consent-v1";
const LEGACY_CONSENT_KEY = "inastia-ads-consent-v2";
const CONSENT_LIFETIME = 180 * 24 * 60 * 60 * 1000;

type Consent = { ads: boolean; analytics: boolean; at: number; legacy?: boolean };

function readConsent(): Consent | undefined {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CONSENT_KEY) ?? "null");
    if (saved && typeof saved.ads === "boolean" && typeof saved.analytics === "boolean" && typeof saved.at === "number" &&
      saved.at <= Date.now() && Date.now() - saved.at < CONSENT_LIFETIME) {
      return saved;
    }
    const legacy = JSON.parse(window.localStorage.getItem(LEGACY_CONSENT_KEY) ?? "null");
    if (legacy && typeof legacy.accepted === "boolean" && typeof legacy.at === "number" &&
      legacy.at <= Date.now() && Date.now() - legacy.at < CONSENT_LIFETIME) {
      // An earlier advertising choice never authorizes the new Analytics purpose.
      return { ads: legacy.accepted, analytics: false, at: legacy.at, legacy: true };
    }
  } catch { /* Storage can be unavailable; consent then lasts for this page only. */ }
  return undefined;
}

function clearCookies(prefix: string): void {
  for (const item of document.cookie.split(";")) {
    const name = item.trim().split("=")[0];
    if (!name?.startsWith(prefix)) continue;
    for (const domain of ["", `; domain=${window.location.hostname}`, "; domain=.inastia.fr"]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}; SameSite=Lax`;
    }
  }
}

export let events: typeof import("./form-events.ts") | undefined;
export function initAdsConsent(): void {
  const banner = find<HTMLElement>("#ads-consent");
  const settings = find<HTMLButtonElement>("#ads-consent-settings");
  if (!banner || !settings || banner.dataset.initialized) return;
  // Preview deployments must not contribute to the production account.
  if (!["inastia.fr", "www.inastia.fr", "localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) return;
  banner.dataset.initialized = "true";
  settings.hidden = false;
  let allowed = false;
  let analyticsAllowed = false;
  let consentExpiresAt = 0;
  let expiryTimer: number | undefined;
  let loading = false;
  // A fast first edit can precede the optional module. Retain just the fact
  // that editing began under consent, never the event, target or field data.
  let started = false;
  const form = find<HTMLFormElement>("#contact-form");
  if (form) form.oninput = ({target}) => {
    if (!analyticsAllowed || started || !(target instanceof Element) ||
        !target.matches("input:not([type=hidden],[type=checkbox]),select,textarea")) return;
    started = true;
    events?.startForm();
  };
  // Consent decisions are immediate. Fetch the measurement code only when
  // needed and recheck the user's latest choice when that request completes.
  function applyConsent(): void {
    updateClick(allowed, consentExpiresAt);
    updateAcquisitionConsent(analyticsAllowed, consentExpiresAt);
    if (!allowed) clearCookies("_gcl_");
    if (!analyticsAllowed) {
      if (!events) started = false;
      try {
        sessionStorage.removeItem(JOURNEY_KEY);
      } catch { /* Optional storage. */ }
      clearCookies("_ga");
    }
    window[`ga-disable-${ANALYTICS_ID}`] = !analyticsAllowed;
    if (events) events.setPermissions(allowed, analyticsAllowed, consentExpiresAt);
    else if (!loading && (allowed || analyticsAllowed)) {
      loading = true;
      import(/* @vite-ignore */ banner!.dataset.measurement!).then((module: typeof import("./form-events.ts")) => {
        events = module;
        module.setPermissions(allowed, analyticsAllowed, consentExpiresAt);
        if (started && analyticsAllowed) module.startForm();
      }).catch(() => { loading = false; });
    }
  }
  const adsChoice = find<HTMLInputElement>("#consent-advertising", banner);
  const analyticsChoice = find<HTMLInputElement>("#consent-analytics", banner);
  const preferences = find<HTMLDetailsElement>("details", banner);
  const reflectChoices = () => {
    if (adsChoice) adsChoice.checked = allowed;
    if (analyticsChoice) analyticsChoice.checked = analyticsAllowed;
  };
  function scheduleExpiry(): void {
    window.clearTimeout(expiryTimer);
    if (!consentExpiresAt) return;
    const remaining = consentExpiresAt - Date.now();
    if (remaining <= 0) {
      allowed = analyticsAllowed = false;
      consentExpiresAt = 0;
      applyConsent();
      reflectChoices();
      banner!.hidden = false;
      return;
    }
    expiryTimer = window.setTimeout(scheduleExpiry, Math.min(remaining, 2147483647));
  }
  function restoreConsent(): void {
    const saved = readConsent();
    allowed = saved?.ads === true;
    analyticsAllowed = saved?.analytics === true;
    consentExpiresAt = saved ? saved.at + CONSENT_LIFETIME : 0;
    banner!.hidden = saved !== undefined && !saved.legacy;
    reflectChoices();
    applyConsent();
    scheduleExpiry();
  }
  restoreConsent();
  let returnFocus = false;
  settings.addEventListener("click", () => {
    returnFocus = true;
    reflectChoices();
    if (preferences) preferences.open = true;
    banner.hidden = false;
    banner.focus();
  });
  for (const button of banner.querySelectorAll<HTMLButtonElement>("[data-ads-choice]")) {
    button.addEventListener("click", () => {
      const choice = button.dataset.adsChoice;
      allowed = choice === "accept" || (choice === "save" && adsChoice?.checked === true);
      analyticsAllowed = choice === "accept" || (choice === "save" && analyticsChoice?.checked === true);
      consentExpiresAt = Date.now() + CONSENT_LIFETIME;
      try {
        window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ ads: allowed, analytics: analyticsAllowed, at: Date.now() }));
        window.localStorage.removeItem(LEGACY_CONSENT_KEY);
      } catch { /* Respect the current choice even when it cannot be persisted. */ }
      applyConsent();
      scheduleExpiry();
      banner.hidden = true;
      if (returnFocus) settings.focus();
    });
  }
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === CONSENT_KEY || event.key === LEGACY_CONSENT_KEY) restoreConsent();
  });
}
