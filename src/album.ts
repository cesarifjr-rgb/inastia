import type { Locale } from "./content/pages.ts";
import { choose, plan } from "./start.ts";
import { breakdown, incident, report, lastChoice } from "./statement.ts";
import { filmTitle, runningTime } from "./film.ts";
import { arrow, contactPath, path, t } from "./lib.ts";

// The same fictional home passes through six scenes. None of this is a guest review.
export function album(locale: Locale): string {
  const text = (fr: string, en: string) => t(locale, fr, en);
  const pages = [
    {
      prop: "pen", layout: "encounter",
      tab: text("Devis", "Quote"),
      title: text("Du devis <em>aux clés.</em>", "From quote <em>to keys.</em>"),
      story: `<p>${text(
        "Après la visite, vous recevez un devis. S’il vous convient, vous signez le contrat.",
        "After our visit, you get a quote. You only sign if it suits you.",
      )}</p>${breakdown(locale)}`,
      extra: `<a class="recalculate" href="#calcul">${text("Faire mon calcul", "Use my figures")}</a>`,
      note: `<details class="agreement"><summary>${text("Les frais et la remise des clés", "Fees and key handover")}</summary>
        <p>${text(
          "Nos 20 % TTC se calculent sur les nuitées avant les frais de plateforme. Le contrat fixe nos missions, les frais et la date de début. Vous nous remettez les clés et vos consignes.",
          "Our 20% fee includes VAT and is based on rent before platform fees. The agreement sets out our tasks, costs and start date. You give us your keys and instructions.",
        )}</p><button class="print-ink" type="button" id="sign-example" hidden>${text("Rejouer la signature", "Replay the signing")}</button></details>`,
      turn: text("L’annonce", "The listing"),
      alt: text("Sur la terrasse, le propriétaire signe le contrat de gestion en compagnie de la concierge. Une clé au ruban rouge est posée entre les deux cafés.", "On the terrace, the owner signs the management agreement with the concierge. A key on a red ribbon lies between their coffees."),
    },
    {
      prop: "coffee",
      tab: text("Annonce", "Listing"),
      title: text("Votre annonce <em>prend vie.</em>", "Your listing <em>goes live.</em>"),
      story: plan(locale) + `<p>${text(
        "Nous diffusons votre annonce sur Airbnb, Booking et Abritel. Nous ajustons les prix à la demande, répondons aux voyageurs et gérons les réservations.",
        "We list your home on Airbnb, Booking.com and Abritel. We adjust rates to demand, answer enquiries and manage bookings.",
      )}</p>`,
      turn: text("Préparer la maison", "Getting the house ready"),
      alt: text("Devant la photo de la terrasse, un membre de l’équipe tape l’annonce au clavier, puis saisit la souris et clique pour la publier.", "With the terrace photo on screen, a team member types the listing, then reaches for the mouse and clicks to publish it."),
    },
    {
      prop: "lemon",
      tab: text("Linge", "Linen"),
      title: text("On prépare <em>combien de lits ?</em>", "How many <em>beds?</em>"),
      story: choose("guests", text("Voyageurs dans cet exemple", "Guests in this example"), [
        ["four", text("4 voyageurs", "4 guests")], ["two", text("2 voyageurs", "2 guests")],
      ]) + `<p id="guests-answer" role="status" aria-atomic="true">
        <span><strong data-entry="four">${text("4 voyageurs, 2 lits doubles et 4 jeux de serviettes.", "4 guests, two double beds and four sets of towels.")}</strong></span>
        <span><strong data-entry="two">${text("2 voyageurs, un lit double et 2 jeux de serviettes.", "2 guests, one double bed and two sets of towels.")}</strong></span>
      </p><p>${text(
        "Après le ménage, nous vérifions chaque pièce, photos à l’appui. Les 20 % couvrent l’organisation et les contrôles. Le voyageur règle le ménage, le linge et les consommables à part, selon le devis.",
        "After cleaning, we check and photograph each room. Our 20% fee covers scheduling and checks. Guests pay separately for cleaning, linen and supplies as quoted.",
      )}</p>`,
      turn: text("Accueillir les voyageurs", "Welcoming guests"),
      alt: text("Une femme passe un chiffon rouge sur la vitre de la chambre. Son autre main prend appui sur le rebord de la fenêtre.", "A woman wipes the bedroom window with a red cloth, resting her other hand on the sill."),
    },
    {
      prop: "ring", layout: "arrival-page",
      tab: text("Clés", "Keys"),
      title: text("Le ferry <em>accoste.</em>", "The ferry <em>docks.</em>"),
      story: choose("ferry", text("Heure d’arrivée du ferry", "Ferry arrival"), [
        ["early", text("En avance", "Early")], ["late", text("En retard", "Late")],
      ]) + `<p id="ferry-answer" role="status" aria-atomic="true">
        <span><strong data-entry="early">${text("Ferry en avance. Maison vérifiée avant la remise des clés.", "Early ferry. We check the house before handing over the keys.")}</strong>
          ${text("La famille aimerait déposer ses valises. Nous lui confirmons l’heure à laquelle la maison sera prête.", "The family would like to drop off their bags. We confirm when the house will be ready.")}</span>
        <span><strong data-entry="late">${text("Ferry en retard, 22 h 10. Remise des clés décalée.", "Late ferry, 10:10 pm. Key handover rescheduled.")}</strong>
          ${text("La famille accoste de nuit. Nous guidons les voyageurs du port à la maison et leur expliquons les accès.", "The family arrives after dark. We guide the guests from the port to the house and explain how to get in.")}</span>
      </p><p>${text(
        "Nous présentons les équipements. Notre équipe à Travo répond aux voyageurs <strong>24 h/24, 7 j/7.</strong>",
        "We show guests how everything works. Our team in Travo answers their calls <strong>24/7.</strong>",
      )}</p>`,
      turn: text("Et en cas de panne ?", "What if something breaks?"),
      alt: text("La concierge dépose la clé dans la paume de la voyageuse. Les doigts se referment sur la clé au ruban rouge.", "The concierge places the key in the guest’s palm. The guest closes her fingers around it, leaving the red ribbon hanging free."),
    },
    {
      prop: "tools", layout: "account-page repair-page",
      tab: text("Panne", "Leak"),
      title: text("Le robinet fuit. <em>Qui décide ?</em>", "A leaking tap. <em>Who decides?</em>"),
      story: `<p>${text("Nous vous indiquons le coût prévu. <strong>Vous décidez.</strong>", "We tell you the expected cost. <strong>You decide.</strong>")}</p>
        ${incident(locale)}
        <details class="intervention"><summary>${text("Après accord, qui appelle le plombier ?", "Once I approve, who calls the plumber?")}</summary>
          <p>${text(
            "Nous évaluons le coût de l’intervention. Avec votre accord, nous organisons au plus vite le passage du plombier ou, pour une panne électrique, d’un électricien. Le délai dépend des accès et des disponibilités. Nous suivons la réparation.",
            "We assess the fault and explain the cost of the repair. With your approval, we arrange the earliest possible visit from a plumber, or an electrician for an electrical fault. Timing depends on access and availability. We follow up on the repair.",
          )}</p>
        </details>`,
      turn: `<span data-balance-link>${text("Voir le bilan", "See the statement")}</span><span data-repair-link hidden>${text("Voir la réparation sur le bilan", "See the repair on the statement")}</span>`,
      alt: text("Un plombier resserre le raccord du robinet en laiton avec une clé à molette, puis vérifie que l’eau ne goutte plus.", "A plumber tightens the fitting on the brass tap with an adjustable wrench, then checks that the dripping has stopped."),
    },
    {
      prop: "ribbon", layout: "account-page",
      tab: text("Bilan", "Total"),
      title: text("Le mois <em>en clair.</em>", "Your month <em>in full.</em>"),
      story: `${lastChoice(locale)}<p>${text(
        "Nous reprenons les clés et vérifions la maison. La facture du mois distingue nos honoraires des frais convenus.",
        "We collect the keys and check the house. Our monthly invoice lists fees and agreed costs separately.",
      )}</p>${breakdown(locale, true)}`,
      extra: `<button type="button" class="print-ink" id="see-report" aria-haspopup="dialog" hidden>${text("Déplier le relevé", "Open statement")}</button>`,
      alt: text("De retour sur la terrasse, le propriétaire lit son relevé, abaisse la feuille puis regarde la baie au soleil couchant. La clé au ruban rouge est de nouveau chez lui.", "Back on the terrace, the owner reads his statement. He lowers the page and looks out over the bay at sunset. The key on its red ribbon is home again."),
    },
  ];
  return `<section class="album" id="histoire" data-album="/src/album-client.ts" aria-labelledby="story-title">
    <fieldset><legend class="sr-only">${text("Choisir une page du récit illustré", "Choose a page of the illustrated story")}</legend>
      <div class="story-heading"><h2 id="story-title">${text("Le livre des clés.", "The book of keys.")}</h2>
      <a class="book-spine" data-cinema="/src/cinema-client.ts" href="${path(locale, "about")}#film">
        <b class="sr-only">${filmTitle(locale)}</b>
        <svg aria-hidden="true" class="motion-icon" viewBox="0 0 40 40"><path d="M16 12v16l13-8z" fill="currentColor"/></svg>
        ${t(locale, "Le film", "Film")} <small>${runningTime}</small>
      </a>
      </div>
      ${pages.map(({ tab, title, story, extra, alt, prop, layout, turn, note }, index) => {
        const n = index + 1;
        const name = `histoire-0${n}`;
        const srcset = (format: string) => `/images/${name}-720.${format} 720w, /images/${name}-1280.${format} 1280w`;
        const size = "(max-width: 760px) 92vw, (max-width: 1520px) 42vw, 650px";
        const next = pages[n];
        return `<span class="chapter">
          <input name="chapter" type="radio" id="page-${n}" aria-labelledby="tab-${n}" aria-describedby="words-${n}"${index ? "" : " checked"}>
          <span id="tab-${n}">${tab}</span>
        </span>
        <article class="spread${layout ? " " + layout : ""}" aria-labelledby="title-${n}">
          <div class="print">
            <figure>
              <picture>
                <source type="image/avif" sizes="${size}" srcset="${srcset("avif")}">
                <img loading="lazy" decoding="async" fetchpriority="low" width="1280" height="960" src="/images/${name}-720.webp" srcset="${srcset("webp")}" sizes="${size}" alt="${alt}">
              </picture>
              <span class="${n === 1 ? "signature-line" : `action-line action-${n}`}" aria-hidden="true"></span>
              <video aria-hidden="true" width="1280" height="960" muted playsinline preload="none" tabindex="-1" disablepictureinpicture disableremoteplayback>
                <source data-low media="not all" src="/films/${name}-mini-av1.mp4" type='video/mp4; codecs="av01.0.${[2,3,5].includes(n) ? "01" : "04"}M.08"'>
                <source data-low media="not all" src="/films/${name}-mini.mp4" type="video/mp4">
                <source data-eco media="(prefers-reduced-data: reduce)" src="/films/${name}-eco-av1.mp4" type='video/mp4; codecs="av01.0.04M.08"'>
                <source data-eco media="(prefers-reduced-data: reduce)" src="/films/${name}-eco.mp4" type="video/mp4">
                <source media="(max-width: 760px)" src="/films/${name}-mobile-av1.mp4" type='video/mp4; codecs="av01.0.05M.08"'>
                <source media="(max-width: 760px)" src="/films/${name}-mobile.mp4" type="video/mp4">
                <source src="/films/${name}-av1.mp4" type='video/mp4; codecs="av01.0.${n === 6 ? "09" : "08"}M.08"'>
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
              : `<a class="text-link" href="${contactPath(locale, "gestion")}">${text("Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>`}</div>${note ?? ""}
          </div>
          <span class="prop ${prop}" aria-hidden="true"></span>
        </article>`;
      }).join("")}
    </fieldset>
    ${report(locale)}
  </section>`;
}
