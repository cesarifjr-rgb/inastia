import type { Locale } from "./content/pages.ts";
import { t } from "./lib.ts";

// Painted vignettes are fictional. No property portfolio or staff likenesses.
const objects = {
  cloche: ["Une sonnette en laiton et une clé au ruban rouge sur le comptoir de la conciergerie.", "A brass bell and a key on a red ribbon on the concierge’s desk."],
  table: ["Sous la tonnelle, deux fauteuils, deux cafés et un carnet ouvert face à la mer.", "Two chairs, coffee for two and an open notebook overlooking the sea under a vine-covered pergola."],
  audit: ["Une loupe sur le plan d’une maison, à côté d’un rameau d’olivier.", "A magnifying glass on a floor plan beside an olive branch."],
  volets: ["Le rideau se soulève entre les volets bleus ouverts sur la baie.", "A curtain stirs between the blue shutters overlooking the bay."],
  metiers: ["Une bicyclette rouge devant les boutiques du village.", "A red bicycle outside the village shops."],
  voyage: ["Une valise bleue, un chapeau de paille et un panier d’oranges sur le port.", "A blue suitcase, a straw hat and a basket of oranges on the quayside."],
  saison: ["Un appareil photo et un agenda devant une maison aux volets bleus.", "A camera and a diary in front of a house with blue shutters."],
  lettre: ["Une lettre cachetée au soleil d’Inastia.", "A letter sealed with Inastia’s sun."],
  avion: ["Un avion en papier.", "A paper plane."],
} as const;
export type Subject = keyof typeof objects;
export function vignette(locale: Locale, name: Subject): string {
  const base = `/images/maison-${name}-`;
  const sizes = name === "lettre" ? "(max-width: 760px) 26vw, 275px" : "(max-width: 760px) 67vw, (min-width:1440px) 620px, 45vw";
  return `<figure class="vignette piece-${name}">
    <picture>
      <source type="image/avif" srcset="${base}480.avif 480w, ${base}960.avif 960w" sizes="${sizes}">
      <img width="960" height="960" src="${base}480.webp" srcset="${base}480.webp 480w, ${base}960.webp 960w" sizes="${sizes}" alt="${t(locale, objects[name][0], objects[name][1])}" decoding="async" fetchpriority="high">
    </picture>
  </figure>`;
}

// Printed alongside an existing heading. The heading carries the meaning.
export const serviceObjects = ["photo","courrier","linge","reveil","cle","appel","dossier"] as const;
export const guestObjects = [
  "chef","marche","ourson","landau","spa","voile",
  "auto","linge","bouquet","diner","boussole","fete",
] as const;
export type Ornament = typeof serviceObjects[number] | typeof guestObjects[number];

export function ornament(name: Ornament, sizes = "96px"): string {
  const base = `/images/objet-${name}-`;
  return `<picture class="ornament" aria-hidden="true">
    <source type="image/avif" srcset="${base}192.avif 192w, ${base}480.avif 480w" sizes="${sizes}">
    <img src="${base}192.webp" srcset="${base}192.webp 192w, ${base}480.webp 480w" sizes="${sizes}" alt="" width="192" height="192" loading="lazy" decoding="async">
  </picture>`;
}
