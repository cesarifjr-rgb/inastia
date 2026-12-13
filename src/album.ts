import type { Locale } from "./content/pages.ts";
import { arrow, contactPath, t } from "./lib.ts";

// The same fictional home passes through four scenes. None of this is a guest review.
export function album(locale: Locale): string {
  const text = (fr: string, en: string) => t(locale, fr, en);
  const pages = [
    {
      prop: "pen",
      tab: text("Rencontre", "Meeting"),
      title: text("Le 15 août, <em>c’est sacré.</em>", "August 15 <em>is family time.</em>"),
      story: text(
        "Chaque année, toute la famille se retrouve à cette table. Avant de signer le contrat, on prend un café avec vous. On note la semaine à garder libre.",
        "Every summer your family gathers around this table. Before you sign the agreement, we sit down over coffee and mark the week you want to keep.",
      ),
      alt: text("Sur la terrasse, un propriétaire, stylo en main, échange avec la concierge. Deux cafés et une clé au ruban rouge sont posés sur la table.", "Pen in hand, an owner sits talking with the concierge on the terrace. Two cups of coffee and a key on a red ribbon lie on the table."),
    },
    {
      prop: "coffee",
      tab: text("Annonce", "Listing"),
      title: text("Deux cafés <em>face à la mer.</em>", "Coffee for two <em>by the sea.</em>"),
      story: text(
        "C’est la photo qui ouvre votre annonce. Au clavier, on décrit les pièces et l’accès à la maison. Sur le calendrier, votre semaine d’août est déjà bloquée.",
        "That’s the photo we choose for the listing. We describe the rooms and explain how to get there. Your week in August is already blocked out.",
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
        "La concierge du premier café accueille la voyageuse et lui fait visiter la maison. Le 15 août, les deux tasses sur la terrasse seront pour vous.",
        "The concierge you met over coffee welcomes your guest and shows her around. On August 15, those two cups on the terrace will be yours.",
      ),
      alt: text("La concierge du premier rendez-vous accueille une voyageuse en chapeau de paille. Elle tient la clé dorée par son ruban rouge.", "The concierge from the first meeting welcomes a guest in a straw hat. She holds the gold key by its red ribbon."),
    },
  ];
  return `<section class="album" id="histoire" data-album="/src/album-client.ts" aria-labelledby="story-title">
    <fieldset><legend class="sr-only">${text("Choisir une page du récit illustré", "Choose a page of the illustrated story")}</legend>
      <h2 id="story-title">${text("De main <em>en main.</em>", "From hand <em>to hand.</em>")}</h2>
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
        <article class="spread" aria-labelledby="title-${n}">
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
            <div id="words-${n}"><h3 id="title-${n}">${title}</h3><p>${story}</p></div>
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
