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
