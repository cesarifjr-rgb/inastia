import type { Locale } from "./content/pages.ts";
import { arrow, path, t } from "./lib.ts";
import { contactCallout, faq } from "./components.ts";
import { projection } from "./film.ts";
import { album } from "./album.ts";
import { cape } from "./cape.ts";
import { keyStories } from "./key.ts";
import { territory } from "./postcards.ts";
import { reviews } from "./reviews.ts";
import { example } from "./example.ts";
import { forWeek } from "./week.ts";
import { serviceNotes } from "./management-art.ts";
import { pricing } from "./pricing.ts";
import { firstRentalSlug } from "./content/first-rental.ts";

export function home(locale: Locale): string {
  const bill = example(locale);
  const questions = [
    {
      question: t(locale, "Sur 1 000 € de nuitées, combien me reste-t-il ?", "How much of €1,000 in rent do I keep?"),
      answer: t(locale,
        `Vous encaissez les loyers directement. Si la plateforme prend ${bill.rate} dans cet exemple, ses frais s’élèvent à ${bill.platform}. Inastia vous facture ${bill.fee} TTC, soit 20\u202f% des ${bill.nights} de nuitées avant les frais de plateforme. Il vous reste ${bill.balance} avant les autres charges. Votre facture mensuelle détaille les loyers, les honoraires et les éventuels frais convenus.`,
        `The rent goes straight to you. At an example rate of ${bill.rate}, the platform fee is ${bill.platform}. Inastia bills you ${bill.fee} including VAT, or 20% of the ${bill.nights} in rent before platform fees. You keep ${bill.balance} before other costs. Your monthly invoice lists the rent, our fee and any agreed extras.`,
      ),
    },
    {
      question: t(locale, "Qui paie le ménage et le linge ?", "Who pays for cleaning and linen?"),
      answer: t(locale, "Les 20 % TTC couvrent l’organisation des passages et le contrôle de la maison. Le voyageur paie le ménage, le linge et les consommables à part, selon le devis. Le ménage, le linge et la taxe de séjour sont exclus du calcul de nos honoraires. Pour vos séjours personnels, le devis précise le coût de la préparation du logement.", "Our 20% fee including VAT covers scheduling and checking the home. Guests pay for cleaning, linen and supplies separately, as quoted. We exclude cleaning, linen and tourist tax when calculating our fee. Your quote sets out the cost of preparing your home for your own visits."),
    },
    {
      question: t(locale, "Et si un voyageur abîme ma maison ?", "What if a guest damages my home?"),
      answer: t(locale, "Nous vous signalons le dommage, réunissons les photos et justificatifs, puis suivons le dossier auprès de la plateforme et des assureurs concernés. Nous vous tenons au courant à chaque étape. L’indemnisation dépend des conditions de la caution ou de la couverture applicable. Vous validez les dépenses à votre charge.", "We tell you what happened, gather photos and evidence, then follow up with the platform and any insurers involved. We keep you informed throughout. Compensation depends on the deposit terms or applicable cover. You approve any costs you need to pay."),
    },
    {
      question: t(locale, "Pouvez-vous reprendre une location déjà en cours ?", "Can you take over an existing rental?"),
      answer: t(locale, "Oui. Avant la reprise, nous examinons l’annonce, les réservations déjà confirmées et les accès nécessaires aux comptes et au logement. Nous précisons ensuite la date de démarrage et l’organisation de la transition. Le transfert des comptes, des avis ou des réservations n’est pas automatique.", "Yes. Before taking over, we review your listing, confirmed bookings and the access needed to accounts and the property. We then agree the start date and transition arrangements. Accounts, reviews and bookings do not transfer automatically."),
    },
    {
      id: "processus",
      question: t(locale, "Comment se passe le premier rendez-vous ?", "What happens at the first meeting?"),
      answer: t(locale, "Indiquez-nous où se trouve la maison, les réservations à reprendre et vos dates de séjour. Nous vérifions ensemble les accès et vos priorités. Vous recevez le détail des prestations, de la commission et des frais éventuels. La gestion commence avec votre accord.", "Tell us where your home is, which bookings are already in place and when you plan to stay. We review access and your priorities together, then outline our services, commission and any extra costs. Management starts once you agree."),
    },
    {
      question: t(locale, "Quels logements pouvez-vous prendre en charge ?", "Which properties can you manage?"),
      answer: t(locale, "Nous intervenons sur la côte orientale de la Corse, de Ghisonaccia à Porto-Vecchio. Nous vérifions l’adresse, les accès, le type de logement et les prestations nécessaires avant de confirmer la prise en charge. Votre bien peut déjà être loué ou se préparer à une première saison.", "We work along Corsica’s east coast, from Ghisonaccia to Porto-Vecchio. We check the address, access, property type and services needed before confirming management. Your home may already be rented out or preparing for its first season."),
    },
    {
      question: t(locale, "Que comprend le premier audit gratuit ?", "What does the free review include?"),
      answer: t(locale, "Vous faites le point sur votre organisation, votre annonce si elle existe et les priorités à traiter avant de déléguer. L’audit sert à identifier les prochaines étapes et les informations nécessaires à une éventuelle prise en charge. Il est gratuit et qualitatif, sans prévision de revenus. Nous vous rappelons sous 24 h, selon vos disponibilités, pour ce premier échange. Ce délai concerne le rappel uniquement.", "You review your current arrangements, any existing listing and the priorities to address before handing over management. The review identifies next steps and the information needed to consider taking over. It is free and qualitative, without an income forecast. The callback within 24 hours, at a time that suits you, starts the conversation. That time frame does not cover completion of the review."),
    },
    {
      question: t(locale, "Que se passe-t-il en cas de problème pendant un séjour ?", "What happens if there is a problem during a stay?"),
      answer: t(locale, "Notre assistance voyageurs est disponible 24 h/24, 7 j/7. Nous répondons, évaluons le problème et organisons sa résolution avec les intervenants nécessaires. Le délai d’intervention sur place dépend de la situation et de la disponibilité des prestataires. Nous vous tenons informé et vous soumettons les achats ou réparations supplémentaires à votre charge.", "Our guest assistance is available 24/7. We respond, assess the issue and arrange its resolution with the people needed. The time for an on-site visit depends on the situation and contractor availability. We keep you informed and ask you to approve extra purchases or repairs at your expense."),
    },
    {
      question: t(locale, "Pouvez-vous suivre ma maison si je ne la loue pas ?", "Can you care for my home if I don’t rent it out?"),
      answer: t(locale, "Oui. Notre offre d’intendance de résidence secondaire comprend une ou deux visites programmées par mois, un compte rendu photo, la garde des clés et le signalement des anomalies. Essentielle est à 89 € TTC par mois et Sérénité à 159 € TTC par mois, avec 120 € TTC de mise en place. Les conditions d’accès, les prestations et les suppléments sont détaillés sur notre page Intendance.", "Yes. Our second-home care service includes one or two scheduled visits a month, a photo report, key holding and reporting any issues found. Essential costs €89 a month and Serenity €159 a month, including VAT, with a €120 setup fee including VAT. Access conditions, services and extras are detailed on our Home care page."),
    },
    {
      question: t(locale, "Puis-je vous confier seulement le ménage ou l’annonce ?", "Can I book cleaning or listing management on its own?"),
      answer: t(locale, "Pour vos locations, l’annonce, les échanges voyageurs et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, notre offre d’intendance prévoit des visites régulières et des prestations complémentaires sur devis. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres.", "For rentals, listings, guest communication and changeovers are part of full management. For a second home used for your own stays, our home-care service provides regular visits and separately quoted extras. We do not provide standalone cleaning or listing management outside these services."),
    },
  ];
  return `
  ${cape(locale)}
  ${album(locale)}
  <div class="services-section" id="services"><span id="formules" class="anchor-target" aria-hidden="true"></span><span id="comparaison" class="anchor-target" aria-hidden="true"></span>
    <div class="container house-notes">
      <div>
        <h2>${t(locale,"Que couvrent <em>les 20 % ?</em>", "What does <em>the 20% cover?</em>")}</h2>
        <p>${t(locale, "Vous confiez la gestion complète à notre équipe de Travo. Vous encaissez les loyers, choisissez vos dates et validez les dépenses supplémentaires.", "Our team in Travo handles full management. You receive the rent, choose your dates and approve any extra costs.")}</p>
        <p data-week-service>${forWeek([
          t(locale, "Dans le livre, la semaine du 8 au 14 août est déjà louée. Nous respectons cette réservation et cherchons une autre date avec vous.", "In the book, August 8 to 14 is already booked. We honour the booking and help you choose another week."),
          t(locale, "Dans le livre, vous avez gardé la semaine du 15 au 21 août. Ces sept nuits restent hors location.", "In the book, you’ve kept August 15 to 21 for yourself. Those seven nights stay off the rental calendar."),
          t(locale, "Dans le livre, vous avez gardé la semaine du 22 au 28 août. Ces sept nuits restent hors location.", "In the book, you’ve kept August 22 to 28 for yourself. Those seven nights stay off the rental calendar."),
        ])}</p>
        <div class="faq-list"><details><summary>${t(locale, "Puis-je continuer à profiter de ma maison ?", "Can I still enjoy my own home?")}<span aria-hidden="true">+</span></summary>
          <div class="faq-answer"><p>${t(locale, "Oui. Donnez-nous vos dates avant la mise en ligne ou choisissez une période encore libre. Nous la bloquons sur les plateformes et convenons avec vous de la préparation de la maison. Votre devis en précise le coût.", "Yes. Give us your dates before the listing goes live or choose a week that’s still free. We block it on the platforms and agree how to prepare the house for your return. Your quote sets out the cost.")}</p>
            <a class="text-link" data-choose-week href="#histoire">${t(locale,"Revoir le calendrier","Back to the calendar")}${arrow}</a>
          </div>
        </details></div>
        <a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}#section-1">${t(locale, "Voir les sept prestations", "Explore all seven services")}${arrow}</a>
      </div>
      ${serviceNotes(locale)}
    </div>
  <nav class="container home-rental-paths" aria-label="${t(locale, "Votre projet de location", "Your rental plans")}">
    <a class="text-link" href="${path(locale, firstRentalSlug)}"><span><strong>${t(locale, "Première mise en location", "Your first holiday rental")}</strong><small>${t(locale, "La liste à cocher avant de publier votre annonce", "Your checklist before publishing your listing")}</small></span>${arrow}</a>
    <a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}#reprise-gestion"><span><strong>${t(locale, "Logement déjà en location", "Already renting out your property")}</strong><small>${t(locale, "Reprendre vos annonces, vos réservations et vos clés", "How we take over your listings, bookings and keys")}</small></span>${arrow}</a>
  </nav>
  </div>
  ${pricing(locale, false)}
  ${keyStories(locale)}
  ${territory(locale)}
  <section class="guest-book section"><div class="container">${reviews(locale)}</div></section>
  ${faq(locale, questions)}${contactCallout(locale, "gestion", true)}${projection(locale)}`;
}
