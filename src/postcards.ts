import { vignette } from "./objects.ts";
import type { Locale, PageContent } from "./content/pages.ts";
import { horizon } from "./art.ts";
import { zones } from "./components.ts";
import { arrow, path, t } from "./lib.ts";

const drawings = {
  aigrette: ["Une aigrette dans les eaux calmes d’un étang", "An egret in the still water of a lagoon"],
  riviere: ["Une rivière de montagne entre les rochers de granit", "A mountain stream among granite boulders"],
  pin: ["Un pin parasol au bord de la baie", "An umbrella pine by the bay"],
  sable: ["Deux chaises longues sous un parasol rayé", "Two deckchairs beneath a striped parasol"],
  port: ["Un voilier devant les maisons du port", "A sailboat off the harbour quayside"],
  carnet: ["Un carnet ouvert sur un croquis de la côte", "A notebook open at a sketch of the coast"],
} as const;
type Print = keyof typeof drawings;
const coast = ["aigrette", "riviere", "pin", "sable", "port"] as const;

export function print(locale: Locale, name: Print, priority = false, decorative = false): string {
  const stamp = coast.some(place => place === name);
  const sizes = decorative ? "(max-width: 899px) 44vw, 31vw" : "(max-width: 760px) 94vw, (min-width: 1440px) 590px, 45vw";
  const base = `/images/corse-${name}-`;
  const alt = decorative ? "" : t(locale, "Illustration. ", "Illustration. ") + t(locale, drawings[name][0], drawings[name][1]);
  return `<picture class="coast-print"${decorative ? ' aria-hidden="true"' : ""}>
    <source type="image/avif" srcset="${base}448.avif 448w, ${base}828.avif 828w" sizes="${sizes}">
    <img src="${base}828.webp" srcset="${base}448.webp 448w, ${base}828.webp 828w" sizes="${sizes}" width="828" height="${stamp ? 897 : 933}" alt="${alt}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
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
  const sheet = coast[i];
  if (page.kind === "about") {
    const sizes = "(max-width:760px) 94vw, (min-width:1530px) 800px, 51vw";
    const source = (format: string) => [520,880,1360].map(w=>`/images/travo-${w}.${format} ${w}w`).join(", ");
    return `<figure class="phone-scene">
      <picture><source type="image/avif" srcset="${source("avif")}" sizes="${sizes}">
        <img src="/images/travo-880.webp" width="1360" height="1020" alt="${t(locale,"La concierge du livre prend des notes au téléphone, un café et la clé posés sur la table.","The concierge from the book takes notes during a call. A cup and the key are on the table.")}" srcset="${source("webp")}" sizes="${sizes}" fetchpriority="high">
      </picture>
    </figure>`;
  }
  if (!sheet) return vignette(locale, page.kind === "audit" ? "audit" : "cloche");
  const caption = zones[i]![0];
  return `<figure class="postcard stamp">
    ${print(locale, sheet, true)}${postmark()}
    <figcaption><i>${caption}</i></figcaption>
  </figure>`;
}

// Positions projected by the same orthographic camera as the paper relief.
// Village landmarks are indicative, never customer addresses.
const markers = [[71.97,58.21],[70.61,68.13],[68.52,76.95],[65.95,79.7],[60.35,82.42]] as const;

export function territory(locale: Locale): string {
  return `<section class="presence-section section" id="zone" aria-labelledby="map-title"><div class="container coast">
    <div class="presence-heading" data-reveal>
      <h2 id="map-title">${t(locale, "Où se trouve <em>votre maison&nbsp;?</em>", "Where is <em>your home?</em>")}</h2>
    </div>
    <div class="presence-copy map-copy" data-reveal><p>${t(locale, "Nous travaillons en famille sur la côte orientale de la Corse. Choisissez le secteur le plus proche de votre logement.", "Our family works along Corsica’s east coast. Choose the area closest to your property.")}</p>
      <a href="${path(locale, "about")}" class="text-link">${t(locale, "L’équipe de Travo", "Our team in Travo")}${arrow}</a>
    </div>
    <div class="relief" aria-hidden="true">
      <picture><source type="image/avif" srcset="/images/relief-corse-400.avif 400w, /images/relief-corse-800.avif 800w" sizes="(max-width:899px) 38vw, 27vw">
        <img loading="lazy" decoding="async" src="/images/relief-corse-400.webp" srcset="/images/relief-corse-400.webp 400w, /images/relief-corse-800.webp 800w" sizes="(max-width:899px) 38vw, 27vw" width="800" height="1200" alt=""></picture>
      <svg viewBox="0 0 400 600">${markers.map(([x,y])=>`<circle cx="${(x * 4).toFixed(1)}" cy="${(y * 6).toFixed(1)}" r="6"/>`).join("")}</svg>
    </div>
    <nav class="zone-list" aria-label="${t(locale,"Nos secteurs en Corse","Our areas in Corsica")}">
      ${zones.map(([name,slug],i) => `<a href="${path(locale, slug)}"><span aria-hidden="true" class="zone-index">0${i+1}</span><span>${name}</span>${arrow}</a>`).join("")}
    </nav>
    <div class="postcard stamp coast-book" aria-hidden="true">
      ${coast.map((name,i) => `<div class="${i === 2 ? "coast-art" : "coast-leaf"}">${print(locale, name, false, true)}<p><i>${zones[i]![0]}</i></p></div>`).join("")}
      ${postmark()}
    </div>
    <p class="coast-note">${t(locale,"Nous confirmons les prestations possibles à partir de votre adresse.", "We confirm available services based on your address.")}</p>
    <details class="credits"><summary>${t(locale,"Sources de la carte", "Map sources")}</summary>
      <p>${t(locale, "Le relief est accentué et le tracé indicatif. Carte réalisée à partir des données", "The relief is exaggerated and the line is illustrative. Map made from")} <a href="https://registry.opendata.aws/terrain-tiles/" lang="en">Terrain Tiles</a> (Mapzen, 13.12.2026). ${t(locale, "Relief européen dérivé des couches EU-DEM de Copernicus financées par l’Union européenne. Autres données", "European terrain derived from EU-DEM using EU-funded Copernicus data. Additional sources")} <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">USGS, NOAA</a>. ${t(locale, "Repères issus de la", "Local landmarks from")} <a href="https://cartes.gouv.fr/" lang="fr">Géoplateforme IGN</a>.</p>
    </details>
  </div></section>`;
}

export function landmark(locale: Locale, page: PageContent): string {
  const index = zones.findIndex(([,slug]) => slug === page.slug);
  const pin = markers[index];
  if (!pin) return "";
  const [x,y] = pin;
  return `<a href="${path(locale)}#zone" class="landmark">
    <span class="locator" aria-hidden="true">
      <picture><source type="image/avif" srcset="/images/relief-corse-400.avif">
      <img src="/images/relief-corse-400.webp" width="400" height="600" alt="" decoding="async" loading="lazy"></picture>
      <svg viewBox="0 0 400 600"><circle cx="${x*4}" cy="${y*6}" r="14" fill="#f3371c" stroke="white" stroke-width="6"/></svg>
    </span>
    <span>${t(locale,"Tous nos secteurs","All our locations")}${arrow}</span>
  </a>`;
}
