import type { Locale } from "./content/pages.ts";

export const escape = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] ?? char,
  );
export const path = (locale: Locale, slug = ""): string =>
  `${locale === "en" ? "/en/" : "/"}${slug}`;
export type ContactIntent = "audit" | "gestion" | "intendance";
export const contactPath = (locale: Locale, intent?: ContactIntent): string =>
  `${path(locale, "contact")}${intent ? `?intent=${intent}` : ""}`;
export const t = (locale: Locale, fr: string, en: string): string =>
  locale === "fr" ? fr : en;
export const arrow =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" stroke="currentColor" stroke-width="1.5"/></svg>';

export const motionIcon = '<svg class="motion-icon" aria-hidden="true" viewBox="0 0 40 40" fill="currentColor"><path d="M14 12h4v16h-4zm8 0h4v16h-4z"/><path d="M15 11v18l14-9z"/></svg>';
export const external = '<svg class="inline-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M3 13 13 3M4 3h9v9" stroke="currentColor" stroke-width="1.6"/></svg>';
export const upwards = '<svg class="inline-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M8 15V2m-6 6 6-6 6 6" stroke="currentColor" stroke-width="1.6"/></svg>';
