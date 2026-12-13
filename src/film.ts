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
  return `<p${anchor ? ' id="recit"' : ""}>${t(locale, "Sur quelques notes de cordes pincées, un livre bleu s’ouvre. Une maison de papier se déplie entre les montagnes et la mer.", "A blue book opens to the sound of plucked strings. A paper house unfolds between the mountains and the sea.")}</p>
        <p>${t(locale, "Sur la terrasse, la concierge au foulard rouge montre au propriétaire où signer. On entend la pointe du stylo sur le contrat. Ils lèvent les yeux et se sourient. Une clé dorée repose entre deux cafés.", "On the terrace, the concierge in a red scarf shows the owner where to sign. The pen scratches across the contract. They look up and smile at each other. A golden key lies between two cups of coffee.")}</p>
        <p>${t(locale, "Au bureau, un homme tape l’annonce sur son clavier. À l’écran, il choisit la photo des deux cafés face à la mer. Dans la chambre, une femme en gants jaunes nettoie la vitre. Son visage apparaît à travers la mousse.", "In the office, a man types up the listing. He selects a picture of the two coffees overlooking the sea. In the bedroom, a woman in yellow gloves wipes the window. Her face comes into view as the suds clear.")}</p>
        <p>${t(locale, "Devant la porte bleue, la même concierge accueille une voyageuse. La clé tinte en passant d’une main à l’autre. Sur la dernière page, le propriétaire est revenu prendre le café en famille. La maison se replie et le livre se referme sur le nom d’Inastia. La dernière note s’éteint.", "At the blue door, the same concierge greets a guest. The key chimes as it passes from one hand to the other. On the last page, the owner is back home for coffee with family. The house folds flat and the book closes to reveal the Inastia name. The last note fades.")}</p>`;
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
      <p>${t(locale, "Du premier café avec le propriétaire au sourire de la voyageuse, suivez la clé au ruban rouge dans ce court métrage d’animation sans paroles.", "Follow the key on a red ribbon from the owner’s first cup of coffee to a guest’s smile in this animated short without dialogue.")}</p>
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
