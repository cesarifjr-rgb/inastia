import type { Locale } from "./content/pages.ts";
import { path, t } from "./lib.ts";

export const filmTitle = (locale: Locale): string => t(locale, "Le livre des arrivées", "The book of arrivals");

function player(locale: Locale, poster = false): string {
  const captions = (language: Locale) => `<track kind="captions" src="/sous-titres/livre-${language}.vtt" srclang="${language}" label="${language === "fr" ? "Français" : "English"}">`;
  return `<video controls playsinline preload="none" width="1600" height="900" aria-label="${filmTitle(locale)}"${poster ? ' poster="/images/projection.webp"' : ""}>
    <source src="/films/le-livre-mobile.mp4" media="(max-width: 760px)" type="video/mp4">
    <source src="/films/le-livre.mp4" type="video/mp4">
    ${captions(locale)}${captions(locale === "fr" ? "en" : "fr")}
    ${t(locale, "La lecture de cette vidéo n’est pas disponible dans votre navigateur.", "Your browser cannot play this film.")}
  </video>`;
}

// Native media controls and a single visit to the inline player when scripting is off.
export function projection(locale: Locale): string {
  return `<dialog id="cinema" closedby="any" aria-labelledby="cinema-name">
    <form method="dialog"><strong id="cinema-name">${filmTitle(locale)}</strong>
      <button type="submit" autofocus aria-label="${t(locale, "Fermer le film", "Close film")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5" stroke="currentColor" stroke-width="1.7"/></svg></button>
    </form>
    ${player(locale)}
    <a href="${path(locale,"about")}#recit">${t(locale, "Lire la description du film", "Read the film description")}</a>
  </dialog>`;
}

export function filmSpread(locale: Locale): string {
  return `<section id="film" aria-labelledby="short-title"><div class="container">
    <div>
      <p class="eyebrow">${t(locale, "Le film · 30 s", "Short film · 30 s")}</p>
      <h2 id="short-title">${t(locale, "Le livre <em>des arrivées.</em>", "The book <em>of arrivals.</em>")}</h2>
      <p>${t(locale, "Une clé qu’on tourne, un appel auquel on répond, du linge frais dans la chambre. On a fait tenir une journée à la conciergerie entre les pages d’un livre.", "A turn of a key, a call answered, fresh linen in the bedroom. We tucked a day at Inastia between the pages of a book.")}</p>
      <details><summary>${t(locale, "Description du film", "Film description")}</summary>
        <p id="recit">${t(locale, "Sur quelques notes de cordes pincées, un livre bleu s’ouvre. Les murs d’une maison de papier se dressent. On entend les vagues. Un voilier glisse devant les façades du port.", "A blue book opens to the sound of plucked strings. The walls of a paper house rise up. Waves break as a sailboat passes the houses on the harbour.")}</p>
        <p>${t(locale, "Un cliquetis de métal. La clé dorée d’une boîte à musique entraîne le décor. La porte et les bagages laissent place à un comptoir. Le téléphone sonne. Des serviettes se posent l’une après l’autre. La chambre pivote, le lit est fait.", "Metal clicks. The golden key of a music box sets the scene turning. The door and suitcases give way to a reception desk. The phone rings. Folded towels land one after the other. The room turns and the bed is made.")}</p>
        <p>${t(locale, "La mer se fait entendre à nouveau. Sous la lune, la tour éclaire le port. Les murs de la maison se replient et la couverture se referme sur le nom d’Inastia. La dernière note s’éteint. Le film est sans paroles.", "The sound of the sea returns. By moonlight the tower lights the harbour. The house folds flat and the book closes to reveal the Inastia name. The last note fades. There is no dialogue.")}</p>
      </details>
    </div>
    ${player(locale,true)}
  </div></section>`;
}
