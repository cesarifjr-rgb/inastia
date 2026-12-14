import type { Locale } from "./content/pages.ts";
import { week, forWeek, listingWeek } from "./week.ts";
import { example } from "./example.ts";
import { filmTitle, runningTime } from "./film.ts";
import { arrow, contactPath, path, t } from "./lib.ts";

// The same fictional home passes through four scenes. None of this is a guest review.
export function album(locale: Locale): string {
  const text = (fr: string, en: string) => t(locale, fr, en);
  const bill = example(locale);
  const statement = `<dl class="statement">
    <div><dt>${text("Nuitées · exemple", "Rent · example")}</dt><dd>${bill.nights}</dd></div>
    <div><dt>${text("Plateforme · ici", "Platform · e.g.")} ${bill.rate}</dt><dd>− ${bill.platform}</dd></div>
    <div><dt>Inastia · ${text("20 % TTC", "20% incl. VAT")}</dt><dd>− ${bill.fee}</dd></div>
    <div><dt>${text("Avant autres charges", "Before other costs")}</dt><dd>${bill.balance}</dd></div>
  </dl>`;
  const pages = [
    {
      prop: "pen",
      tab: text("Le calcul", "The fees"),
      title: text("Que vous <em>reste-t-il ?</em>", "How much <em>do you keep?</em>"),
      story: statement,
      extra: `<a class="recalculate" href="#calcul">${text("Calculer avec mes chiffres", "Use my own figures")}</a>${week(locale)}`,
      turn: text(`Que couvrent ces ${bill.fee}\u202f?`, `What does ${bill.fee} cover?`),
      alt: text("Sur la terrasse, un propriétaire, stylo en main, échange avec la concierge. Deux cafés et une clé au ruban rouge sont posés sur la table.", "Pen in hand, an owner sits talking with the concierge on the terrace. Two cups of coffee and a key on a red ribbon lie on the table."),
    },
    {
      prop: "coffee",
      tab: text("Annonce", "Listing"),
      title: text("Juin et août <em>au même prix ?</em>", "One price <em>all summer?</em>"),
      story: `<p>${text(
        "Il reste une semaine libre en juin. Nous regardons les prix du secteur et la demande avant d’ajuster le tarif. Sur Airbnb, Booking et Abritel, la photo de votre terrasse invite à réserver. Nous répondons aux voyageurs et gérons les réservations.",
        "One week in June is still free. We check local rates and demand before adjusting the price. Your terrace takes centre stage on Airbnb, Booking.com and Abritel. We answer enquiries and handle bookings.",
      )}</p><p><strong>${forWeek([
        text("La réservation du 8 au 14 août est maintenue.", "We honour the August 8 to 14 booking."),
        text("Du 15 au 21 août, la maison est à vous.", "August 15 to 21 is yours."),
        text("Du 22 au 28 août, la maison est à vous.", "August 22 to 28 is yours."),
      ])}</strong></p>`,
      extra: listingWeek(),
      turn: text("Entre deux séjours", "Between stays"),
      alt: text("Un homme rédige l’annonce. Sur son écran, la terrasse aux deux cafés.", "A man prepares the listing on his computer. The terrace and two cups of coffee fill his screen."),
    },
    {
      prop: "lemon",
      tab: text("Ménage", "Cleaning"),
      title: text("Départ à 10 h. <em>Arrivée à 16 h.</em>", "Check-out at 10. <em>Check-in at 4.</em>"),
      story: `<p>${text(
        "Six heures entre deux familles. Nous organisons le ménage et le changement du linge. Une fois les lits refaits, nous contrôlons chaque pièce, photos à l’appui.",
        "Six hours between families. We arrange cleaning and fresh linen. Once the beds are made, we check each room and take photos.",
      )}</p><p>${text(
        "<strong>Qui paie ?</strong> Les 20 % couvrent l’organisation et les contrôles. Le voyageur règle le ménage, le linge et les consommables à part, selon le devis.",
        "<strong>Who pays?</strong> The 20% fee covers coordination and checks. Guests pay for cleaning, linen and supplies separately, as quoted.",
      )}</p>`,
      turn: text("L’arrivée des voyageurs", "Welcoming guests"),
      alt: text("Une femme passe un chiffon rouge sur la fenêtre de la chambre. Un brin de lavande repose sur le linge plié.", "A woman wipes the bedroom window with a red cloth. A sprig of lavender rests on the folded towels."),
    },
    {
      prop: "ring",
      tab: text("Accueil", "Welcome"),
      title: text("Le ferry <em>a du retard.</em>", "The ferry <em>is running late.</em>"),
      story: `<p>${text(
        "« On arrive à 22 h, où trouver les clés ? » Notre équipe à Travo répond à la famille, adapte la remise des clés et reste joignable 24 h/24, 7 j/7 pendant le séjour.",
        "“We’ll be there at 10 pm. How do we get the keys?” Our team in Travo speaks to the family, rearranges the handover and stays available to guests 24/7 throughout their stay.",
      )}</p><p>${text(
        "Vous encaissez les loyers directement. Nous vous adressons chaque mois une facture détaillée.",
        "The rent goes straight to you. We send you an itemised invoice each month.",
      )} <strong>${forWeek([
        text("À vous de choisir une autre semaine pour rentrer.", "We’ll find another week for your own stay."),
        text("Le 15 août, à vous la terrasse.", "On August 15, the terrace is yours."),
        text("Le 22 août, à vous la terrasse.", "On August 22, the terrace is yours."),
      ])}</strong></p>`,
      alt: text("La concierge du premier rendez-vous accueille une voyageuse en chapeau de paille. Elle tient la clé dorée par son ruban rouge.", "The concierge from the first meeting welcomes a guest in a straw hat. She holds the gold key by its red ribbon."),
    },
  ];
  return `<section class="album" id="histoire" data-album="/src/album-client.ts" aria-labelledby="story-title">
    <fieldset><legend class="sr-only">${text("Choisir une page du récit illustré", "Choose a page of the illustrated story")}</legend>
      <div class="story-heading"><h2 id="story-title">${text("Derrière les 20 %.", "Inside the 20% fee.")}</h2>
      <a class="book-spine" href="${path(locale, "about")}#film">
        <b class="sr-only">${filmTitle(locale)}</b>
        <svg aria-hidden="true" class="motion-icon" viewBox="0 0 40 40"><path d="M16 12v16l13-8z" fill="currentColor"/></svg>
        ${t(locale, "Le film", "Film")} <small>${runningTime}</small>
      </a>
      </div>
      ${pages.map(({ tab, title, story, extra, alt, prop, turn }, index) => {
        const n = index + 1;
        const name = `histoire-0${n}`;
        const srcset = (format: string) => `/images/${name}-720.${format} 720w, /images/${name}-1280.${format} 1280w`;
        const size = "(max-width: 760px) 92vw, (max-width: 1520px) 42vw, 650px";
        const next = pages[n];
        return `<span class="chapter">
          <input name="chapter" type="radio" id="page-${n}" aria-labelledby="tab-${n}" aria-describedby="words-${n}"${index ? "" : " checked"}>
          <span id="tab-${n}">${tab}</span>
        </span>
        <article class="spread${n === 1 ? " encounter" : ""}" aria-labelledby="title-${n}">
          <div class="print">
            <figure>
              <picture>
                <source type="image/avif" sizes="${size}" srcset="${srcset("avif")}">
                <img loading="lazy" decoding="async" fetchpriority="low" width="1280" height="960" src="/images/${name}-720.webp" srcset="${srcset("webp")}" sizes="${size}" alt="${alt}">
              </picture>
              <video aria-hidden="true" width="1280" height="960" muted playsinline preload="none" tabindex="-1" disablepictureinpicture disableremoteplayback>
                <source media="(max-width: 760px)" src="/films/${name}-mobile-av1.mp4" type='video/mp4; codecs="av01.0.04M.08"'>
                <source media="(max-width: 760px)" src="/films/${name}-mobile.mp4" type="video/mp4">
                <source src="/films/${name}-av1.mp4" type='video/mp4; codecs="av01.0.05M.08"'>
                <source src="/films/${name}.mp4" type="video/mp4">
              </video>
            </figure>
            <div>${text("Exemple de séjour", "Example stay")} · ${n} / 4
              <button type="button" hidden data-start="${text("Lire la scène", "Play scene")}" data-stop="${text("Pause", "Pause")}" data-again="${text("Revoir", "Replay")}"></button>
            </div>
          </div>
          <div class="prose">
            <div id="words-${n}"><h3 id="title-${n}">${title}</h3>${story}</div>
            ${extra ?? ""}
            ${next
              ? `<label class="text-link" for="page-${n+1}" aria-hidden="true">${turn}${arrow}</label>`
              : `<a class="text-link" href="${contactPath(locale, "gestion")}">${text("Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>`}
          </div>
          <span class="prop ${prop}" aria-hidden="true"></span>
        </article>`;
      }).join("")}
    </fieldset>
  </section>`;
}
