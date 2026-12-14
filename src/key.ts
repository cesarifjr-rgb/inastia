import type { Locale } from "./content/pages.ts";
import { arrow, path, t } from "./lib.ts";

const turn = `<svg viewBox="0 0 32 24" fill="none" aria-hidden="true"><path d="M2 12c0-4 6-7 14-7s14 3 14 7-6 7-14 7H6m5-5-5 5 5 4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/></svg>`;

// These short situations illustrate the service. The actual guest feedback is in reviews.ts.
export function keyStories(locale: Locale): string {
  const fr = (a: string, b: string) => t(locale, a, b);
  const light = (day: string, night: string) => `<span class="early">${day}</span><span class="late">${night}</span>`;
  const moments = [
    {
      when: fr("L’arrivée", "Arrival"), section: 5, link: fr("L’accueil et les clés", "Arrivals and keys"),
      title: light(fr("Le ferry a de <em>l’avance.</em>", "The ferry is <em>early.</em>"),fr("Il est <em>22&nbsp;h&nbsp;10.</em>", "It’s <em>10:10 pm.</em>")),
      guest: light(fr("Peut-on déjà poser les valises ? La famille appelle Inastia avant de quitter le port. Le dépôt dépend de l’avancement du ménage.", "Can we drop our bags off? The family calls Inastia before leaving the port. It depends on how far the cleaning has progressed."),
        fr("Le ferry accoste enfin. Inastia indique à la famille comment récupérer ses clés malgré le retard.", "The ferry has finally docked. Inastia tells the family how to collect the keys despite the delay.")),
      team: light(fr("Le dépôt des valises doit être confirmé avec l’équipe de ménage. En attendant, nous précisons où et quand récupérer les clés.", "Housekeeping needs to confirm whether guests can leave their bags. In the meantime, we tell the family when and where to collect the keys."),
        fr("Nous adaptons la remise des clés et guidons la famille du port jusqu’à la maison.", "We adapt the key handover to the ferry’s arrival and send directions for the last stretch of the drive.")),
    },
    {
      when: fr("Le séjour", "The stay"), section: 6, link: fr("L’assistance et les réparations", "Guest support and repairs"),
      title: fr("La douche est froide.", "The shower runs cold."),
      guest: fr("Dimanche, retour de plage. L’eau reste froide. Les voyageurs peuvent nous appeler, de jour comme de nuit.", "It’s Sunday. After a day at the beach, there’s no hot water. Guests can call us at any hour."),
      team: fr("Nous recherchons la cause et vous indiquons le coût. Avec votre accord, nous organisons au plus vite le passage du plombier ou de l’électricien.", "We assess the fault and explain the cost. With your approval, we arrange the earliest available visit from a plumber or electrician."),
    },
    {
      when: fr("Le départ", "Departure"), section: 7, link: fr("Les cautions et les dommages", "Deposits and damage"),
      title: fr("La lampe <em>est cassée.</em>", "A broken <em>lamp.</em>"),
      guest: fr("En bouclant sa valise, un voyageur fait tomber la lampe de chevet. Il nous le signale en rendant les clés.", "While packing, a guest knocks over the bedside lamp. He tells us when he hands back the keys."),
      team: fr("Nous vous prévenons et réunissons photos et justificatifs pour la demande. L’indemnisation dépend de la caution ou de la couverture applicable.", "We tell you and gather photos and evidence for the claim. Compensation depends on the deposit terms or applicable cover."),
    },
  ];
  return `<section id="la-cle" class="key-story" aria-labelledby="key-title">
    <span id="portfolio" class="anchor-target" aria-hidden="true"></span><span id="resultats" class="anchor-target" aria-hidden="true"></span>
    <div class="container key-composition">
      <h2 id="key-title">${fr("Les imprévus du séjour", "When plans change")}</h2>
      <fieldset class="moments">
        <legend class="sr-only">${fr("Choisir une scène", "Choose a scene")}</legend>
        ${moments.map(({when}, i) => `<label><input type="radio" class="sr-only" name="moment" value="${i}"${i === 0 ? " checked" : ""}><span><small aria-hidden="true">0${i+1}</small>${when}</span></label>`).join("")}
      </fieldset>
      <label class="key-control">
        <input type="checkbox" class="sr-only" id="turn-key" aria-controls="story-sides">
        <span class="key-stage" aria-hidden="true">
          <span class="key-object">
            <picture>
              <source type="image/avif" media="(max-width:760px)" srcset="/images/cle-mobile.avif">
              <source media="(max-width:760px)" srcset="/images/cle-mobile.webp">
              <source type="image/avif" srcset="/images/cle.avif">
              <img width="1680" height="3360" src="/images/cle.webp" alt="" loading="lazy" decoding="async">
            </picture>
            <span class="key-motion"></span>
          </span>
        </span>
        <span class="turn-invitation">${turn}<span class="guest">${fr("Tourner la clé", "Turn the key")}</span><span class="team">${fr("Revenir côté voyageurs", "Back to the guests")}</span></span>
      </label>
      <div class="key-narrative" id="story-sides" aria-live="polite" aria-atomic="true">
        ${moments.map(({title, guest, team, section, link}, i) => `<div class="instant instant-${i}"><h3>${title}</h3><p class="guest"><strong class="perspective">${fr("Côté voyageurs", "The guests’ view")}</strong> · ${guest}</p><p class="team"><strong class="perspective">${fr("Côté Inastia", "Inastia’s work")}</strong> · ${team}</p>
          <a class="text-link" href="${path(locale,"gestion-airbnb-corse-du-sud")}#section-${section}">${link}${arrow}</a></div>`).join("")}
      </div>
    </div>
  </section>`;
}
