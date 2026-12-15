import type { Locale } from "./content/pages.ts";
import { path, t } from "./lib.ts";
import { example } from "./example.ts";
import { leader } from "./leader.ts";

export const runningTime = "55 s";
export const filmTitle = (locale: Locale): string => t(locale, "Du contrat au séjour", "From contract to stay");

function player(locale: Locale, poster = false): string {
  const source = locale === "fr" ? "le-livre" : "le-livre-en";
  const captions = (language: Locale) => `<track kind="captions" src="/sous-titres/livre-${language}.vtt" srclang="${language}" label="${language === "fr" ? "Français" : "English"}">`;
  return `<video controls playsinline preload="none" width="1600" height="900" aria-label="${filmTitle(locale)}"${poster ? ' poster="/images/projection.webp"' : ""}>
    <source src="/films/${source}-mobile-av1.mp4" media="(max-width: 760px)" type='video/mp4; codecs="av01.0.05M.08, mp4a.40.2"'>
    <source src="/films/${source}-mobile.mp4" media="(max-width: 760px)" type="video/mp4">
    <source src="/films/${source}-av1.mp4" type='video/mp4; codecs="av01.0.09M.08, mp4a.40.2"'>
    <source src="/films/${source}.mp4" type="video/mp4">
    ${captions(locale)}${captions(locale === "fr" ? "en" : "fr")}
    ${t(locale, "La lecture de cette vidéo n’est pas disponible dans votre navigateur.", "Your browser cannot play this film.")}
  </video>`;
}

function description(locale: Locale, anchor = false): string {
  const bill = example(locale);
  const passage = (fr: string, en: string) => t(locale, fr, en);
  return `<p${anchor ? ' id="recit"' : ""}>${passage(
    `Sur la terrasse, le propriétaire signe le contrat de gestion avec la concierge au foulard rouge. Un voilier passe devant la côte corse. Les honoraires d’Inastia sont de 20\u202f% TTC des nuitées, avant les frais de plateforme. Pour ${bill.nights} de nuitées, la plateforme retient ici ${bill.platform} (${bill.rate} dans cet exemple) et Inastia facture ${bill.fee} TTC. Une plume entoure ce qui vous reste avant les autres charges, ${bill.balance}. Le calcul exclut le ménage, le linge et la taxe de séjour.`,
    `On the terrace, the owner signs the management agreement with the concierge in the red scarf. A sailboat passes the Corsican coast. Inastia charges 20% of the rent including VAT, before platform fees. On ${bill.nights} in rent, the platform takes ${bill.platform} (${bill.rate} in this example) and Inastia charges ${bill.fee} including VAT. A pen circles the ${bill.balance} left before other costs. The calculation excludes cleaning, linen and tourist tax.`,
  )}</p>
  <p>${passage(
    "Pendant la visite, trois lignes se cochent sur une feuille. Ce sont les clés, les accès et les consignes du propriétaire. La baie apparaît dans le viseur d’un appareil photo. Inastia organise les photos professionnelles. À l’écran, la terrasse illustre l’annonce. Un membre de l’équipe tape le texte, puis prend la souris et clique pour publier. L’annonce paraît sur Airbnb, Booking et Abritel. L’équipe ajuste les prix et gère les réservations. Une confirmation arrive.",
    "Three items are ticked off as we walk through the house with the owner. We check the keys, access and instructions. The bay fills the camera viewfinder. Inastia arranges professional photography. A photo of the terrace appears on screen. A team member types the listing, then reaches for the mouse and clicks to publish. The listing appears on Airbnb, Booking.com and Abritel. The team adjusts rates and handles bookings. A confirmation comes in.",
  )}</p>
  <p>${passage(
    "Une femme essuie la vitre de la chambre à grands gestes avec un chiffon rouge. Les lits sont faits et les serviettes pliées. Le voyageur règle le ménage et le linge à part. La concierge dépose la clé dans la main d’une voyageuse, qui referme les doigts sur le laiton. L’équipe reste joignable 24 h/24, 7 j/7.",
    "A woman wipes the bedroom window with long strokes of a red cloth. The beds are made and the towels folded. Guests pay for cleaning and linen separately. The concierge places the brass key in a guest’s open palm. The guest closes her fingers around it. The team is available to guests 24/7.",
  )}</p>
  <p>${passage(
    "« Le robinet fuit ! » Le message s’affiche sur un téléphone. Nous évaluons le problème et vous indiquons le coût. Avec votre accord, nous organisons au plus vite la venue d’un plombier ou, pour une panne électrique, d’un électricien. Le plombier resserre le raccord, retire sa clé à molette et surveille le robinet. Les gouttes cessent de tomber. Vous encaissez les loyers directement. Une facture mensuelle détaille les frais, puis le livre se referme sur la baie.",
    "“The tap is leaking!” A message pops up on a phone. We assess the issue and explain the likely cost. With your approval we arrange the earliest possible visit from a plumber, or an electrician for an electrical fault. The plumber tightens the fitting, pulls back his wrench and watches the tap. The dripping stops. You receive the rent directly. A monthly invoice lists the fees, then the book closes on a view of the bay.",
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
  return `<section id="film" aria-labelledby="short-title"><div class="container">
    <div>
      <p class="eyebrow">${t(locale, "Le film", "Short film")} · ${runningTime}</p>
      <h2 id="short-title">${t(locale, "Du contrat <em>au séjour.</em>", "From contract <em>to stay.</em>")}</h2>
      <p>${t(locale, "Vous nous confiez les clés. Suivez la préparation de votre annonce, la première réservation et l’accueil des voyageurs. Et si le robinet fuit, qui appelle le plombier ?", "You hand us the keys. Follow your listing from the photo shoot through the first booking and check-in. And if the tap leaks, who calls the plumber?")}</p>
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
