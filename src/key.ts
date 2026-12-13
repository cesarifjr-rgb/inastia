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
      guest: light(fr("La famille vient de débarquer. Peut-elle déjà poser ses valises ou faut-il attendre la fin du ménage ?", "The family has just landed. Can they drop off their bags now, or is the house still being cleaned?"),
        fr("Le ferry accoste enfin. Sur le quai, les voyageurs se demandent comment récupérer les clés à cette heure.", "The ferry has finally docked. On the quay, the family wonder how to collect the keys this late.")),
      team: light(fr("Nous vérifions où en est le ménage et confirmons à la famille quand et où récupérer ses clés.", "We check how the cleaning is going and tell the family when and where they can pick up their keys."),
        fr("Nous adaptons la remise des clés et guidons la famille du port jusqu’à la maison.", "We adapt the key handover to the ferry’s arrival and send directions for the last stretch of the drive.")),
    },
    {
      when: fr("Le séjour", "The stay"), section: 6, link: fr("L’assistance et les réparations", "Guest support and repairs"),
      title: fr("La douche est <em>froide.</em>", "The shower runs <em>cold.</em>"),
      guest: fr("Dimanche, retour de plage. L’eau reste froide. Les voyageurs peuvent nous appeler, de jour comme de nuit.", "It’s Sunday. After a day at the beach, there’s no hot water. Guests can call us at any hour."),
      team: fr("Nous vérifions la panne. Vous validez les frais avant que nous organisions le passage d’un professionnel disponible.", "We assess the problem with the guests. You approve the cost before we arrange a visit with an available contractor."),
    },
    {
      when: fr("Le départ", "Departure"), section: 3, link: fr("Le ménage et le linge", "Cleaning and linen"),
      title: fr("Une dernière <em>baignade.</em>", "One last <em>swim.</em>"),
      guest: fr("Les valises sont bouclées. Les draps sont encore sur le lit et le prochain séjour commence cet après-midi.", "The bags are packed. The sheets are still on the bed and the next guests are due this afternoon."),
      team: fr("Nous coordonnons le ménage et le linge, contrôlons la maison et vous signalons toute anomalie.", "We coordinate the key return, cleaning and linen change. We check the house and report any issues to you."),
    },
  ];
  return `<section id="la-cle" class="key-story" aria-labelledby="key-title">
    <span id="portfolio" class="anchor-target" aria-hidden="true"></span><span id="resultats" class="anchor-target" aria-hidden="true"></span>
    <div class="container key-composition">
      <h2 id="key-title">${fr("Les coulisses d’un séjour", "Behind the scenes of a stay")}</h2>
      <fieldset class="moments">
        <legend class="sr-only">${fr("Choisir une scène", "Choose a scene")}</legend>
        ${moments.map(({when}, i) => `<label><input type="radio" class="sr-only" name="moment" value="${i}"${i === 0 ? " checked" : ""}><span><small aria-hidden="true">0${i+1}</small>${when}</span></label>`).join("")}
      </fieldset>
      <label class="key-control">
        <input type="checkbox" class="sr-only" id="turn-key" aria-label="${fr("Tourner la clé pour voir le travail d’Inastia", "Turn the key to see what Inastia does")}" aria-controls="story-sides">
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
