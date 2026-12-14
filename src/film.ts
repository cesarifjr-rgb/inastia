import type { Locale } from "./content/pages.ts";
import { path, t } from "./lib.ts";
import { example } from "./example.ts";
import { leader } from "./leader.ts";

export const runningTime = "40 s";
export const filmTitle = (locale: Locale): string => t(locale, "Derrière les 20 %", "Inside the 20% fee");

function player(locale: Locale, poster = false): string {
  const source = locale === "fr" ? "le-livre" : "le-livre-en";
  const captions = (language: Locale) => `<track kind="captions" src="/sous-titres/livre-${language}.vtt" srclang="${language}" label="${language === "fr" ? "Français" : "English"}">`;
  return `<video controls playsinline preload="none" width="1600" height="900" aria-label="${filmTitle(locale)}"${poster ? ' poster="/images/projection.webp"' : ""}>
    <source src="/films/${source}-mobile-av1.mp4" media="(max-width: 760px)" type='video/mp4; codecs="av01.0.04M.08, mp4a.40.2"'>
    <source src="/films/${source}-mobile.mp4" media="(max-width: 760px)" type="video/mp4">
    <source src="/films/${source}-av1.mp4" type='video/mp4; codecs="av01.0.08M.08, mp4a.40.2"'>
    <source src="/films/${source}.mp4" type="video/mp4">
    ${captions(locale)}${captions(locale === "fr" ? "en" : "fr")}
    ${t(locale, "La lecture de cette vidéo n’est pas disponible dans votre navigateur.", "Your browser cannot play this film.")}
  </video>`;
}

function description(locale: Locale, anchor = false): string {
  const bill = example(locale);
  const passage = (fr: string, en: string) => t(locale, fr, en);
  return `<p${anchor ? ' id="recit"' : ""}>${passage(
    `Un voilier glisse devant la côte corse. Sur quelques notes de piano, une feuille se déroule. Pour ${bill.nights} de nuitées, la plateforme retient ici ${bill.platform} (${bill.rate} dans cet exemple). Les honoraires d’Inastia s’élèvent à ${bill.fee} TTC, soit 20\u202f% des nuitées avant les frais de plateforme. Une plume entoure ce qui vous reste avant les autres charges, ${bill.balance}. Le calcul exclut le ménage, le linge et la taxe de séjour.`,
    `A sailboat glides past the Corsican coast. As the piano plays, a sheet of paper unfolds. On ${bill.nights} in rent, the platform takes ${bill.platform} (${bill.rate} in this example). Inastia charges ${bill.fee} including VAT, or 20% of the rent before platform fees. A pen circles the ${bill.balance} you keep before other costs. The calculation excludes cleaning, linen and tourist tax.`,
  )}</p>
  <p>${passage(
    `Que couvrent ces ${bill.fee}\u202f? Le livre s’ouvre sur la baie. Sur la terrasse, le propriétaire et la concierge au foulard rouge choisissent les dates à garder pour sa famille. La plume trace un 15. Le cercle rouge devient une soucoupe de café. Du 15 au 21 août, la maison reste hors location.`,
    `What does ${bill.fee} cover? The book opens on a view of the bay. On the terrace, the owner and the concierge in the red scarf set aside a week for his family. The pen writes a 15. The red circle becomes a coffee saucer. August 15 to 21 stays off the rental calendar.`,
  )}</p>
  <p>${passage(
    "Le clavier crépite. Les deux cafés apparaissent sur la photo de l’annonce. Inastia la publie sur Airbnb, Booking et Abritel, ajuste les prix selon la demande et gère les réservations. Dans la chambre, une femme efface une trace sur la vitre. Inastia organise le ménage et le linge. Le voyageur les paie à part.",
    "Keys tap. The two coffees appear in the listing photo. Inastia publishes the listing on Airbnb, Booking.com and Abritel, adjusts rates to local demand and manages bookings. In the bedroom, a woman wipes a mark off the window. Inastia arranges cleaning and linen. Guests pay for them separately.",
  )}</p>
  <p>${passage(
    "La concierge tend la clé au ruban rouge à une voyageuse. Inastia gère les clés et répond aux voyageurs 24 h/24, 7 j/7. La clé tinte, puis les tasses. Le propriétaire, qui encaisse les loyers directement, prend un café en famille face au soleil couchant. Le livre se referme sur ces mots. « Parlons de votre logement. »",
    "The concierge hands a guest the key on a red ribbon. Inastia handles check-in and answers guests’ calls 24/7. The key chimes, then the cups clink. The owner receives the rent directly. He shares coffee with his family at sunset. The book closes with the words “Let’s talk about your home.”",
  )}</p>`;
}

// Native media controls and a single visit to the inline player when scripting is off.
export function projection(locale: Locale): string {
  return `<dialog id="cinema" closedby="any" aria-labelledby="cinema-name">
    <form method="dialog"><strong id="cinema-name">${filmTitle(locale)}</strong>
      <button type="submit" autofocus aria-label="${t(locale, "Fermer le film", "Close film")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5" stroke="currentColor" stroke-width="1.7"/></svg></button>
    </form>
    <div class="projector">${player(locale)}${leader(locale)}</div>
    <details>
      <summary><span>${t(locale,"Lire le récit","Read the story")}</span><span>${t(locale,"Reprendre le film","Resume film")}</span></summary>
      <div tabindex="0" role="region" aria-label="${t(locale,"Description du film","Film description")}">
        ${description(locale)}
        <a href="${path(locale,"about")}#recit">${t(locale,"Ouvrir la page du film","Open film page")} ↗</a>
      </div>
    </details>
    <a href="#calcul">${t(locale,"Faire mon calcul","Use my figures")} ↘</a>
  </dialog>`;
}

export function filmSpread(locale: Locale): string {
  const bill = example(locale);
  return `<section id="film" aria-labelledby="short-title"><div class="container">
    <div>
      <p class="eyebrow">${t(locale, "Le film", "Short film")} · ${runningTime}</p>
      <h2 id="short-title">${t(locale, "Derrière <em>les 20 %.</em>", "Inside <em>the 20% fee.</em>")}</h2>
      <p>${t(locale, `Sur ${bill.nights} de nuitées, que vous reste-t-il\u202f? Suivez une réservation, du prix de la nuit à la remise des clés, pour voir ce que couvrent les ${bill.fee} TTC d’honoraires.`, `Of ${bill.nights} in rent, how much do you keep? Follow a booking from setting the nightly rate to handing over the keys and see what the ${bill.fee} fee covers.`)}</p>
      <a class="text-link" href="${path(locale)}#calcul">${t(locale,"Calculer avec mes chiffres","Use my own figures")} ↗</a>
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
