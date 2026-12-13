import type { Locale } from "./content/pages.ts";
import { lettering } from "./brand.ts";
import { t } from "./lib.ts";

export function printedHeader(locale: Locale): string {
  return `<div class="print-heading">${lettering}
    <div>${t(locale,"Conciergerie familiale en Corse","Family-run property care in Corsica")}<br>
    inastia.fr · contact@inastia.fr · +33 6 13 81 25 50</div>
  </div>`;
}

export function printButton(locale: Locale, label:string): string {
  return `<button type="button" class="print-button" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 8V3h12v5M6 17H2V8h20v9h-4m-12-4h12v8H6zM17 10h2"/></svg>
    ${label}<span class="sr-only"> · ${t(locale,"ou enregistrer en PDF","or save as PDF")}</span>
  </button>`;
}
