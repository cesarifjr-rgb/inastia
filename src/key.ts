import type { Locale } from "./content/pages.ts";
import { t } from "./lib.ts";

const turn = `<svg viewBox="0 0 32 24" fill="none" aria-hidden="true"><path d="M2 12c0-4 6-7 14-7s14 3 14 7-6 7-14 7H6m5-5-5 5 5 4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/></svg>`;

// The examples are deliberately in the third person. The sourced guest reviews
// live separately in reviews.ts. Radio/checkbox state works without a script.
export function keyStories(locale: Locale): string {
  const moments = [
    {
      when: t(locale, "L’arrivée", "Arrival"),
      title: t(locale, "Le ferry a du retard.", "The ferry is running late."),
      guest: t(locale, "Une famille arrive après la tombée de la nuit. Avant de quitter le port, elle sait déjà où trouver les clés.", "A family arrives after dark. Before they leave the port, they already know where to pick up the keys."),
      team: t(locale, "Nous convenons d’un nouvel horaire, adaptons la remise des clés et envoyons les indications pour le dernier kilomètre.", "We check the family’s new arrival time, adjust the key handover and send directions for the last stretch of the drive."),
    },
    {
      when: t(locale, "Le séjour", "The stay"),
      title: t(locale, "L’eau chaude se fait attendre.", "The hot water runs cold."),
      guest: t(locale, "Au retour de la plage, la douche est froide. Même un dimanche soir, les voyageurs peuvent joindre notre équipe.", "Back from the beach, the shower is cold. Even on a Sunday evening, guests can reach our team."),
      team: t(locale, "Nous évaluons la panne. Après votre accord sur les frais, nous organisons le passage d’un professionnel selon ses disponibilités.", "We check what’s wrong. Once you approve the cost, we arrange a visit when a contractor is available."),
    },
    {
      when: t(locale, "Le départ", "Departure"),
      title: t(locale, "Deux séjours se croisent.", "One stay ends, another begins."),
      guest: t(locale, "Les premiers voyageurs rendent leurs clés le matin. Le soir, les suivants découvrent une maison prête à les accueillir.", "One family returns the keys in the morning. By evening, the home is ready for the next guests."),
      team: t(locale, "Nous coordonnons le départ, le ménage et le linge propre. Nous vérifions la maison et vous signalons les anomalies.", "We coordinate check-out, cleaning and fresh linen. Before the next arrival, we check the home and let you know about any issues."),
    },
  ];
  return `<section id="la-cle" class="key-story" aria-labelledby="key-title">
    <span id="portfolio" class="anchor-target" aria-hidden="true"></span><span id="resultats" class="anchor-target" aria-hidden="true"></span>
    <div class="container key-composition">
      <div class="key-title" data-reveal>
        <p class="eyebrow">${t(locale, "Les coulisses d’Inastia", "Behind the scenes at Inastia")}</p>
        <h2 id="key-title">${t(locale, "Les deux côtés <em>de la clé.</em>", "Two sides <em>of the key.</em>")}</h2>
      </div>
      <fieldset class="moments">
        <legend class="sr-only">${t(locale, "Choisir un exemple", "Choose an example")}</legend>
        ${moments.map(({when},i) => `<label><input type="radio" class="sr-only" name="moment" value="${i}"${i === 0 ? " checked" : ""}><span>${when}</span></label>`).join("")}
      </fieldset>
      <label class="key-control">
        <input type="checkbox" class="sr-only" id="turn-key" aria-label="${t(locale, "Retourner la clé pour voir le travail d’Inastia", "Turn the key over to see what Inastia does")}">
        <span class="key-stage" aria-hidden="true">
          <svg class="key-orbit" viewBox="0 0 500 500" fill="none" stroke="currentColor">
            <circle cx="250" cy="250" r="218" stroke-dasharray="1 6.133" stroke-width="6"/>
            <circle cx="250" cy="250" r="234" stroke-width=".7"/>
            <path d="M70 250h360M250 70v360" opacity=".2"/>
            <path d="m250 2 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z M250 470l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="currentColor" stroke="none"/>
          </svg>
          <span class="key-object">
            <picture><source media="(max-width: 760px)" srcset="/images/cle-mobile.webp">
              <img width="1680" height="840" src="/images/cle.webp" alt="" loading="lazy" decoding="async">
            </picture>
            <span class="key-motion"></span>
          </span>
        </span>
        <span class="turn-invitation">${turn}${t(locale, "Retourner la clé", "Turn the key over")}</span>
      </label>
      <div class="key-narrative" aria-live="polite" aria-atomic="true">
        <p class="perspective"><span class="guest">${t(locale, "Côté voyageurs", "The guests’ view")}</span><span class="team">${t(locale, "Côté Inastia", "Inastia’s work")}</span></p>
        ${moments.map(({title,guest,team},i) => `<div class="instant instant-${i}"><h3>${title}</h3><p class="guest">${guest}</p><p class="team">${team}</p></div>`).join("")}
      </div>
    </div>
  </section>`;
}
