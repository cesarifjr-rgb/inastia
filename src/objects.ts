import type { Locale } from "./content/pages.ts";
import { t } from "./lib.ts";

// Small physical scenes. No image represents a client's home.
const objects = {
  cloche: ["Une maison miniature sur la sonnette de la conciergerie", "A miniature house perched on a reception bell"],
  table: ["Deux cafés, une cruche bleue et des clémentines", "Two coffees, a blue jug and clementines"],
  audit: ["Une maison de papier examinée à la loupe", "A small paper house under a magnifying glass"],
  volets: ["Des persiennes ouvertes sur la mer et un citronnier", "Open shutters, a lemon tree and the sea"],
  metiers: ["Deux commerces voisins et une bicyclette sur un livre", "Two neighbouring shops and a bicycle on a book"],
  voyage: ["Une valise, un chapeau de paille et un panier de clémentines", "A suitcase, a straw hat and a basket of clementines"],
  saison: ["Un calendrier à sa première page et une maison miniature", "A calendar open at day one and a miniature house"],
  lettre: ["Une lettre cachetée au soleil d’Inastia", "A letter sealed with Inastia’s sun"],
  avion: ["Un avion en papier", "A paper plane"],
} as const;
export type Subject = keyof typeof objects;
export function sculpture(locale: Locale, name: Subject): string {
  const base = `/images/maison-${name}-`;
  const sizes = name === "lettre" ? "(max-width: 760px) 26vw, 275px" : "(max-width: 760px) 67vw, (min-width:1440px) 620px, 45vw";
  return `<figure class="sculpture piece-${name}">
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
