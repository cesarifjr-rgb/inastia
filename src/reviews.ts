import type { Locale } from "./content/pages.ts";
import { arrow, escape, external, t } from "./lib.ts";

export const googleProfileUrl = "https://maps.app.goo.gl/cHyBApDad724MUJj6";

// Original excerpts checked on Google on 2026-09-05. Dates refer to visits.
export const googleReviews = [
  {
    author: "lassalas fanny",
    language: "fr",
    visit: { fr: "Octobre 2025", en: "October 2025" },
    quote: "Ce sont des personnes professionnelles, disponibles et consciencieuses. Un grand merci à eux !!",
    url: "https://maps.app.goo.gl/NWxqbPY6JiDXPoW27",
  },
  {
    author: "Virginie BASOGE",
    language: "fr",
    visit: { fr: "Août 2025", en: "August 2025" },
    quote: "excellente communication des les échanges préalables à la réception de la maison, puis en cours de séjour et pour finir au check-out.",
    url: "https://maps.app.goo.gl/zeLuHcYWgf43p4Zj7",
  },
  {
    author: "Josephine Gowans-Eglinton",
    language: "en",
    visit: { fr: "Juin 2025", en: "June 2025" },
    quote: "Communication was excellent during our holiday to Corsica, we really appreciated the prompt and helpful responses and friendly check in.",
    url: "https://maps.app.goo.gl/ekebimLuFs4GkAUe8",
  },
] as const;

const stars = `<svg viewBox="0 0 100 20" aria-hidden="true" fill="currentColor">${[0,20,40,60,80].map(x => `<path transform="translate(${x})" d="m10 1 2.7 5.7 6.2.8-4.5 4.4 1 6.2-5.4-3-5.4 3 1-6.2-4.5-4.4 6.2-.8z"/>`).join("")}</svg>`;

export function reviews(locale: Locale): string {
  return `<div class="google-reviews" id="temoignages">
    <div class="reviews-heading"><div><h2>${t(locale, "Des mots laissés <em>au départ.</em>", "In our <em>guests’ words.</em>")}</h2></div><div class="rating-summary"><strong>${t(locale, "5,0", "5.0")}<span> / 5</span></strong><span class="review-stars" aria-hidden="true">${stars}</span><a href="${googleProfileUrl}" target="_blank" rel="noopener noreferrer">${t(locale, "29 avis sur Google", "29 reviews on Google")} ${external}<span class="sr-only">${t(locale, "(nouvel onglet)", "(new tab)")}</span></a></div></div>
    <div class="review-controls" hidden>
      <button type="button" aria-label="${t(locale, "Avis précédent", "Previous review")}" aria-controls="review-pages">${arrow}</button>
      <span role="status" aria-atomic="true"><span class="sr-only">${t(locale, "Avis", "Review")} </span><span data-review-position>1</span> / ${googleReviews.length}</span>
      <button type="button" aria-label="${t(locale, "Avis suivant", "Next review")}" aria-controls="review-pages">${arrow}</button>
    </div>
    <div class="reviews-grid" id="review-pages" role="region" aria-label="${t(locale, "Trois extraits d’avis", "Three review excerpts")}" tabindex="0">${googleReviews.map((review) => `<blockquote data-reveal class="review-card" cite="${review.url}"><span class="review-stars" role="img" aria-label="${t(locale, "5 étoiles sur 5", "5 out of 5 stars")}">${stars}</span><p class="review-quote" lang="${review.language}">«\u202f${escape(review.quote)}\u202f»</p><footer><strong>${escape(review.author)}</strong><span>${review.visit[locale]}</span><a href="${review.url}" target="_blank" rel="noopener noreferrer">${t(locale, "Lire cet avis sur Google", "Read this review on Google")} ${external}<span class="sr-only">${t(locale, "(nouvel onglet)", "(new tab)")}</span></a></footer></blockquote>`).join("")}</div>
    <p class="reviews-note">${t(locale, "Extraits d’avis de voyageurs, dans leur langue d’origine. Note globale de la fiche Google relevée le 5 septembre 2026.", "Excerpts from guest reviews, in their original language. Overall Google profile rating checked on 5 September 2026.")}</p>
  </div>`;
}
