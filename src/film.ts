import type { Locale } from "./content/pages.ts";
import { path, t } from "./lib.ts";
import { leader } from "./leader.ts";

export const filmTitle = (locale: Locale): string => t(locale, "Le livre des arrivées", "The book of arrivals");

function player(locale: Locale, poster = false): string {
  const captions = (language: Locale) => `<track kind="captions" src="/sous-titres/livre-${language}.vtt" srclang="${language}" label="${language === "fr" ? "Français" : "English"}">`;
  return `<video controls playsinline preload="none" width="1600" height="900" aria-label="${filmTitle(locale)}"${poster ? ' poster="/images/projection.webp"' : ""}>
    <source src="/films/le-livre-mobile-av1.mp4" media="(max-width: 760px)" type='video/mp4; codecs="av01.0.04M.08, mp4a.40.2"'>
    <source src="/films/le-livre-mobile.mp4" media="(max-width: 760px)" type="video/mp4">
    <source src="/films/le-livre-av1.mp4" type='video/mp4; codecs="av01.0.08M.08, mp4a.40.2"'>
    <source src="/films/le-livre.mp4" type="video/mp4">
    ${captions(locale)}${captions(locale === "fr" ? "en" : "fr")}
    ${t(locale, "La lecture de cette vidéo n’est pas disponible dans votre navigateur.", "Your browser cannot play this film.")}
  </video>`;
}

function description(locale: Locale, anchor = false): string {
  return `<p${anchor ? ' id="recit"' : ""}>${t(locale, "Au son des cordes pincées, le livre bleu d’Inastia s’ouvre. Sur la double page, une baie de Corse. Un voilier blanc se balance au large de la tour.", "A blue Inastia book opens to the sound of plucked strings. A Corsican bay fills the spread. A white sailboat rocks off the tower.")}</p>
        <p>${t(locale, "Sur la terrasse, le propriétaire et la concierge au foulard rouge prennent un café. La plume gratte le papier. Elle trace le nombre 15 sur un calendrier, puis la date s’entoure de rouge. Le cercle devient la soucoupe d’un café. Sur l’annonce, les jours du 15 au 21 sont réservés à la famille.", "On the terrace, the owner shares a coffee with the concierge in the red scarf. A pen scratches across the paper, writing the number 15 on a calendar. A red circle marks the date. The circle becomes a coffee saucer. On the listing, August 15 to 21 is kept for the family.")}</p>
        <p>${t(locale, "Le clavier crépite. Un homme prépare l’annonce et on retrouve les deux cafés sur son écran. Après deux clics, la baie occupe toute l’image. Une trace sur la vitre s’efface. Dans la chambre, une femme termine le ménage, un chiffon rouge à la main.", "Keys tap as a man prepares the listing. The same two cups of coffee appear on his screen. After two clicks, the bay fills the frame. A streak on the window disappears. A woman finishes cleaning the bedroom, a red cloth in her hand.")}</p>
        <p>${t(locale, "Devant la porte bleue, quelques pétales tombent. La concierge tend la clé au ruban rouge à une voyageuse en chapeau de paille. La clé tinte, puis les tasses. De retour sur sa terrasse, le propriétaire prend un café en famille face au soleil couchant. Le livre se referme sur la dernière note.", "Petals drift down by the blue door. The concierge offers a guest in a straw hat a key on a red ribbon. The key chimes, then the cups clink. Back on the terrace, the owner shares coffee with family as the sun sets. The book closes as the last note fades.")}</p>`;
}

// Native media controls and a single visit to the inline player when scripting is off.
export function projection(locale: Locale): string {
  return `<dialog id="cinema" closedby="any" aria-labelledby="cinema-name">
    <form method="dialog"><strong id="cinema-name">${filmTitle(locale)}</strong>
      <button type="submit" autofocus aria-label="${t(locale, "Fermer le film", "Close film")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5" stroke="currentColor" stroke-width="1.7"/></svg></button>
    </form>
    <div class="projector">${player(locale)}${leader(locale)}</div>
    <details>
      <summary><span>${t(locale,"Lire la description du film","Read the film description")}</span><span>${t(locale,"Reprendre le film","Resume film")}</span></summary>
      <div tabindex="0" role="region" aria-label="${t(locale,"Description du film","Film description")}">
        ${description(locale)}
        <a href="${path(locale,"about")}#recit">${t(locale,"Ouvrir la page du film","Open film page")} ↗</a>
      </div>
    </details>
  </dialog>`;
}

export function filmSpread(locale: Locale): string {
  return `<section id="film" aria-labelledby="short-title"><div class="container">
    <div>
      <p class="eyebrow">${t(locale, "Le film · 30 s", "Short film · 30 s")}</p>
      <h2 id="short-title">${t(locale, "Le livre <em>des arrivées.</em>", "The book <em>of arrivals.</em>")}</h2>
      <p>${t(locale, "Un propriétaire tient à sa semaine du 15 août. De l’annonce à son retour sur la terrasse, son histoire se raconte en illustrations et en musique.", "An owner wants to keep the week of August 15 for family. Illustrations and music tell his story, from the first listing to his return to the terrace.")}</p>
      <details><summary>${t(locale, "Description du film", "Film description")}</summary>
        ${description(locale, true)}
      </details>
    </div>
    <div class="screening">
      ${player(locale,true)}
      <button type="button" hidden>
        <svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"><path d="M19 14v20l15-10z"/></svg>
        ${t(locale, "Voir le film", "Play the film")}
      </button>
    </div>
  </div></section>`;
}
