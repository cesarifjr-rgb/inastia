import type { Locale } from "./content/pages.ts";
import { plan } from "./start.ts";
import { example } from "./example.ts";
import { filmTitle, runningTime } from "./film.ts";
import { arrow, contactPath, path, t } from "./lib.ts";

// The same fictional home passes through five scenes. None of this is a guest review.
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
      tab: text("Contrat", "Contract"),
      title: text("Vous signez <em>le contrat.</em>", "You sign <em>the agreement.</em>"),
      story: `<p>${text(
        "Après la visite, vous recevez un devis. Le contrat précise nos missions, les frais et la date de démarrage. Vous nous confiez les clés et vos consignes.",
        "We visit your home and send you a quote. The agreement sets out our tasks, the costs and the start date. You give us the keys and your instructions.",
      )}</p><p>${text(
        "Nos honoraires s’élèvent à <strong>20 % TTC des nuitées</strong>, avant les frais de plateforme.",
        "Our fee is <strong>20% of the rent, including VAT</strong>, calculated before platform fees.",
      )}</p>${statement}`,
      extra: `<a class="recalculate" href="#calcul">${text("Calculer avec mes chiffres", "Use my own figures")}</a>`,
      turn: text("Préparer l’annonce", "Preparing the listing"),
      alt: text("Sur la terrasse, le propriétaire signe le contrat de gestion en compagnie de la concierge. Une clé au ruban rouge est posée entre les deux cafés.", "On the terrace, the owner signs the management agreement with the concierge. A key on a red ribbon lies between their coffees."),
    },
    {
      prop: "coffee",
      tab: text("Annonce", "Listing"),
      title: text("De l’annonce <em>à la réservation.</em>", "Taking <em>bookings.</em>"),
      story: plan(locale) + `<p>${text(
        "Nous diffusons votre annonce sur Airbnb, Booking et Abritel. Nous ajustons les prix à la demande, répondons aux voyageurs et gérons les réservations.",
        "We list your home on Airbnb, Booking.com and Abritel. We adjust rates to demand, answer enquiries and manage bookings.",
      )}</p>`,
      turn: text("Préparer la maison", "Getting the house ready"),
      alt: text("Devant la photo de la terrasse, un membre de l’équipe tape l’annonce au clavier, puis saisit la souris et clique pour la publier.", "With the terrace photo on screen, a team member types the listing, then reaches for the mouse and clicks to publish it."),
    },
    {
      prop: "lemon",
      tab: text("Ménage", "Cleaning"),
      title: text("Quatre voyageurs, <em>deux lits doubles.</em>", "Four guests, <em>two double beds.</em>"),
      story: `<p>${text(
        "La réservation est confirmée. Nous organisons le ménage, faisons les lits et préparons quatre jeux de serviettes. Nous vérifions les consommables et contrôlons chaque pièce, photos à l’appui.",
        "The booking is confirmed. We arrange the clean, make up the beds and lay out four sets of towels. We check supplies and inspect each room, taking photos as we go.",
      )}</p><p>${text(
        "<strong>Qui paie ?</strong> Les 20 % couvrent l’organisation et les contrôles. Le voyageur règle le ménage, le linge et les consommables à part, selon le devis.",
        "<strong>Who pays?</strong> The 20% fee covers coordination and checks. Guests pay for cleaning, linen and supplies separately, as quoted.",
      )}</p>`,
      turn: text("Accueillir les voyageurs", "Welcoming guests"),
      alt: text("Une femme passe un chiffon rouge sur la vitre de la chambre. Son autre main prend appui sur le rebord de la fenêtre.", "A woman wipes the bedroom window with a red cloth, resting her other hand on the sill."),
    },
    {
      prop: "ring",
      tab: text("Accueil", "Check-in"),
      title: text("« On arrive tard, <em>et les clés ? »</em>", "“We’re running late. <em>What about the keys?”</em>"),
      story: `<p>${text(
        "Le ferry a du retard. Nous guidons la famille jusqu’à la maison, adaptons la remise des clés à son heure d’arrivée et lui expliquons le fonctionnement des équipements.",
        "The ferry is late. We give the family directions, rearrange the key handover around their arrival and show them how everything works.",
      )}</p><p>${text(
        "Pendant le séjour, les voyageurs appellent directement notre équipe à Travo. <strong>Nous leur répondons 24 h/24, 7 j/7.</strong>",
        "During their stay, guests call our team in Travo directly. <strong>We answer their calls 24/7.</strong>",
      )}</p>`,
      turn: text("Et en cas de panne ?", "What if something breaks?"),
      alt: text("La concierge dépose la clé dans la paume de la voyageuse. Les doigts se referment sur la clé au ruban rouge.", "The concierge places the key in the guest’s palm. The guest closes her fingers around it, leaving the red ribbon hanging free."),
    },
    {
      prop: "tools",
      tab: text("Panne", "Repairs"),
      title: text("Une fuite <em>dans la cuisine.</em>", "A leak <em>in the kitchen.</em>"),
      story: `<p>${text(
        "Les voyageurs nous signalent que le robinet fuit. Nous évaluons le problème et vous indiquons le coût prévu. <strong>Avec votre accord</strong>, nous faisons venir un plombier au plus vite. Nous procédons de même avec un électricien en cas de panne de courant.",
        "The guests call us about a leaking tap. We assess the problem and tell you the likely cost. <strong>With your approval</strong>, we arrange for a plumber to come as soon as possible. We follow the same steps with an electrician for a power failure.",
      )}</p><p>${text(
        "Nous organisons l’accès, suivons la réparation et vous tenons au courant. Au départ, nous récupérons les clés et vérifions la maison.",
        "We arrange access, follow up on the repair and keep you informed. At check-out, we collect the keys and inspect the house.",
      )}</p>`,
      alt: text("Un plombier resserre le raccord du robinet en laiton avec une clé à molette, puis vérifie que l’eau ne goutte plus.", "A plumber tightens the fitting on the brass tap with an adjustable wrench, then checks that the dripping has stopped."),
    },
  ];
  return `<section class="album" id="histoire" data-album="/src/album-client.ts" aria-labelledby="story-title">
    <fieldset><legend class="sr-only">${text("Choisir une page du récit illustré", "Choose a page of the illustrated story")}</legend>
      <div class="story-heading"><h2 id="story-title">${text("Du contrat au séjour.", "From contract to stay.")}</h2>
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
              <span class="${n === 1 ? "signature-line" : `action-line action-${n}`}" aria-hidden="true"></span>
              <video aria-hidden="true" width="1280" height="960" muted playsinline preload="none" tabindex="-1" disablepictureinpicture disableremoteplayback>
                <source media="(max-width: 760px)" src="/films/${name}-mobile-av1.mp4" type='video/mp4; codecs="av01.0.05M.08"'>
                <source media="(max-width: 760px)" src="/films/${name}-mobile.mp4" type="video/mp4">
                <source src="/films/${name}-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"'>
                <source src="/films/${name}.mp4" type="video/mp4">
              </video>
            </figure>
            <div>${text("Exemple de gestion", "How it works")} · ${n} / ${pages.length}
              <button type="button" hidden data-start="${text("Lire la scène", "Play scene")}" data-stop="${text("Pause", "Pause")}" data-again="${text("Revoir", "Replay")}"></button>
            </div>
          </div>
          <div class="prose">
            <div id="words-${n}"><h3 id="title-${n}">${title}</h3>${story}</div>
            <div class="turn-links">${extra ?? ""}
            ${next
              ? `<label class="text-link" for="page-${n+1}" aria-hidden="true">${turn}${arrow}</label>`
              : `<a class="text-link" href="${contactPath(locale, "gestion")}">${text("Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>`}</div>
          </div>
          <span class="prop ${prop}" aria-hidden="true"></span>
        </article>`;
      }).join("")}
    </fieldset>
  </section>`;
}
