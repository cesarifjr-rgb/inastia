import type { Locale, PageContent } from "./content/pages.ts";
import { horizon } from "./art.ts";
import { zones } from "./components.ts";
import { arrow, path, t } from "./lib.ts";

const drawings = {
  aigrette: ["Une aigrette dans les eaux calmes d’un étang", "An egret in the still water of a lagoon"],
  riviere: ["Une rivière de montagne entre les rochers de granit", "A mountain stream among granite boulders"],
  pin: ["Un pin parasol au bord de la baie", "An umbrella pine by the bay"],
  sable: ["Des parasols rayés sur le sable", "Striped parasols on the beach"],
  port: ["Une barque bleue au port", "A blue fishing boat in the harbour"],
  agrumes: ["Des agrumes et un rameau d’olivier sur la table", "Citrus fruit and an olive branch on the table"],
  volets: ["Un citronnier entre les volets ouverts sur la mer", "A lemon tree between open shutters overlooking the sea"],
  carnet: ["Un carnet ouvert sur un croquis de la côte", "A notebook open at a sketch of the coast"],
} as const;
type Print = keyof typeof drawings;
const coast = ["aigrette", "riviere", "pin", "sable", "port"] as const;

export function print(locale: Locale, name: Print, priority = false, decorative = false): string {
  const sizes = "(max-width: 760px) 94vw, (min-width: 1440px) 590px, 45vw";
  const base = `/images/corse-${name}-`;
  const alt = decorative ? "" : t(locale, "Illustration. ", "Illustration. ") + t(locale, drawings[name][0], drawings[name][1]);
  return `<picture class="coast-print"${decorative ? ' aria-hidden="true"' : ""}>
    <source type="image/avif" srcset="${base}448.avif 448w, ${base}828.avif 828w" sizes="${sizes}">
    <img src="${base}828.webp" srcset="${base}448.webp 448w, ${base}828.webp 828w" sizes="${sizes}" width="828" height="933" alt="${alt}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  </picture>`;
}

function postmark(): string {
  return `<span class="postmark" aria-hidden="true">${horizon}<svg viewBox="0 0 130 130" class="seal-type">
    <defs><path id="postmark-path" d="M65 65m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"/></defs>
    <text><textPath href="#postmark-path" textLength="293">INASTIA · CORSE · INASTIA · CORSE · </textPath></text>
    <circle cx="65" cy="65" r="62"/><circle cx="65" cy="65" r="40"/>
  </svg></span>`;
}

export function chapterArt(locale: Locale, page: PageContent): string {
  const i = zones.findIndex(([,slug]) => slug === page.slug);
  const sheet = coast[i] ?? (page.kind === "audit" ? "carnet" : page.kind === "about" ? "agrumes" : "volets");
  const caption = zones[i]?.[0] ?? (page.kind === "audit"
    ? t(locale, "Le carnet de bord", "The logbook")
    : page.kind === "about"
      ? t(locale, "À la table familiale", "At the family table")
      : t(locale, "L’art d’accueillir", "The art of hosting"));
  return `<figure class="postcard">
    ${print(locale, sheet, true)}${postmark()}
    <figcaption>${caption}<span aria-hidden="true">${i === -1 ? "INASTIA" : "0"+(i+1)+" / 05"}</span></figcaption>
  </figure>`;
}

export function territory(locale: Locale): string {
  return `<section class="presence-section section" id="zone"><div class="container coast">
    <div class="presence-copy" data-reveal>
      <p class="eyebrow">${t(locale, "Notre territoire", "Where we work")}</p>
      <h2>${t(locale, "Chez nous, <em>sur la côte est.</em>", "At home <em>on the east coast.</em>")}</h2>
      <p>${t(locale, "Propriétaires nous-mêmes, nous suivons votre maison de près. Vous échangez directement avec notre famille.", "We own homes here too. You speak directly to the family looking after your property.")}</p>
      <a href="${path(locale, "about")}" class="text-link">${t(locale, "Rencontrer l’équipe", "Meet the family")}${arrow}</a>
      <nav class="zone-list" aria-label="${t(locale,"Nos secteurs en Corse","Our areas in Corsica")}">
        ${zones.map(([name,slug],i) => `<a href="${path(locale, slug)}"><span aria-hidden="true" class="zone-index">0${i+1}</span><span>${name}</span>${arrow}</a>`).join("")}
      </nav>
      <p class="coast-note">${t(locale,"Votre adresse nous permet de confirmer les prestations possibles.", "We’ll confirm which services are available at your address.")}</p>
    </div>
    <div class="postcard coast-book" aria-hidden="true">
      ${coast.map((name,i) => `<div class="${i === 2 ? "coast-art" : "coast-leaf"}">${print(locale, name, false, true)}<p>${zones[i]![0]}<span>0${i+1} / 05</span></p></div>`).join("")}
      ${postmark()}
    </div>
  </div></section>`;
}
