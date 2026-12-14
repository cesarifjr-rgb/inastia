import type { Locale } from "./content/pages.ts";
import { week, forWeek, listingWeek } from "./week.ts";
import { filmTitle } from "./film.ts";
import { arrow, contactPath, path, t } from "./lib.ts";

// The same fictional home passes through four scenes. None of this is a guest review.
export function album(locale: Locale): string {
  const text = (fr: string, en: string) => t(locale, fr, en);
  const pages = [
    {
      prop: "pen",
      tab: text("Rencontre", "Meeting"),
      title: forWeek([
        text("Le 8 août, <em>c’est loué.</em>", "August 8 <em>is booked.</em>"),
        text("Le 15 août, <em>c’est sacré.</em>", "August 15 <em>is family time.</em>"),
        text("Le 22 août, <em>chez vous.</em>", "Home again <em>on August 22.</em>"),
      ]),
      story: text(
        "Avant de signer, on prend un café. Quand aimeriez-vous retrouver votre maison ?",
        "We meet over coffee before you sign. When would you like the house to yourself?",
      ),
      alt: text("Sur la terrasse, un propriétaire, stylo en main, échange avec la concierge. Deux cafés et une clé au ruban rouge sont posés sur la table.", "Pen in hand, an owner sits talking with the concierge on the terrace. Two cups of coffee and a key on a red ribbon lie on the table."),
    },
    {
      prop: "coffee",
      tab: text("Annonce", "Listing"),
      title: text("Deux cafés <em>face à la mer.</em>", "Coffee for two <em>by the sea.</em>"),
      story: text(
        "C’est la photo qui ouvre votre annonce. Au clavier, on décrit les pièces et l’accès à la maison.",
        "That’s the photo we choose for the listing. We describe the rooms and explain how to get there.",
      ),
      alt: text("Un homme rédige l’annonce. Sur son écran, la terrasse aux deux cafés.", "A man prepares the listing on his computer. The terrace and two cups of coffee fill his screen."),
    },
    {
      prop: "lemon",
      tab: text("Ménage", "Cleaning"),
      title: text("Une trace de sel <em>sur la vitre.</em>", "A little sea salt <em>on the glass.</em>"),
      story: text(
        "On ne la voit qu’à contre-jour. Le lit est fait, les serviettes sont pliées. Un dernier coup de chiffon et les voyageurs verront la mer comme sur la photo.",
        "It only shows when the light hits the window. The bed is made, the towels folded. One last wipe and your guests will see the sea just as it looked in the photo.",
      ),
      alt: text("Une femme passe un chiffon rouge sur la fenêtre de la chambre. Un brin de lavande repose sur le linge plié.", "A woman wipes the bedroom window with a red cloth. A sprig of lavender rests on the folded towels."),
    },
    {
      prop: "ring",
      tab: text("Accueil", "Welcome"),
      title: text("La clé <em>change de main.</em>", "The key <em>changes hands.</em>"),
      story: text(
        "La concierge du premier café accueille la voyageuse et lui fait visiter la maison.",
        "The concierge you met over coffee welcomes your guest and shows her around.",
      ),
      alt: text("La concierge du premier rendez-vous accueille une voyageuse en chapeau de paille. Elle tient la clé dorée par son ruban rouge.", "The concierge from the first meeting welcomes a guest in a straw hat. She holds the gold key by its red ribbon."),
    },
  ];
  return `<section class="album" id="histoire" data-album="/src/album-client.ts" aria-labelledby="story-title">
    <fieldset><legend class="sr-only">${text("Choisir une page du récit illustré", "Choose a page of the illustrated story")}</legend>
      <div class="story-heading"><h2 id="story-title">${text("De main en main.", "From hand to hand.")}</h2>
      <a class="book-spine" href="${path(locale, "about")}#film">
        <b class="sr-only">${filmTitle(locale)}</b>
        <svg aria-hidden="true" class="motion-icon" viewBox="0 0 40 40"><path d="M16 12v16l13-8z" fill="currentColor"/></svg>
        ${t(locale, "Le film", "Film")} <small>30 s</small>
      </a>
      </div>
      ${pages.map(({ tab, title, story, alt, prop }, index) => {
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
            <div>${text("Récit illustré", "Illustrated story")} · ${n} / 4
              <button type="button" hidden data-start="${text("Lire la scène", "Play scene")}" data-stop="${text("Pause", "Pause")}" data-again="${text("Revoir", "Replay")}"></button>
            </div>
          </div>
          <div class="prose">
            <div id="words-${n}"><h3 id="title-${n}">${title}</h3><p>${story.trim()}${n === 2 ? " " + forWeek([
              text("La semaine du 8 août est déjà louée.", "The week of August 8 is already booked."),
              text("Du 15 au 21 août, le calendrier est bloqué pour vous.", "We keep August 15 to 21 off the rental calendar for you."),
              text("Du 22 au 28 août, le calendrier est bloqué pour vous.", "We keep August 22 to 28 off the rental calendar for you."),
            ]) : n === 4 ? " " + forWeek([
              text("Les voyageurs du 8 août gardent leur réservation.", "The guests arriving on August 8 keep their booking."),
              text("Le 15 août, les deux tasses vous attendront.", "On August 15, the two cups will be waiting for you."),
              text("Le 22 août, ce sera votre tour de prendre le café ici.", "On August 22, it will be your turn for coffee here."),
            ]) : ""}</p></div>
            ${n === 1 ? week(locale) : n === 2 ? listingWeek() : ""}
            ${next
              ? `<label class="text-link" for="page-${n+1}" aria-hidden="true">${text("Tourner la page", "Turn the page")}${arrow}</label>`
              : `<a class="text-link" href="${contactPath(locale, "gestion")}">${text("Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>`}
          </div>
          <span class="prop ${prop}" aria-hidden="true"></span>
        </article>`;
      }).join("")}
    </fieldset>
  </section>`;
}
