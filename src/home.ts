import type { Locale } from "./content/pages.ts";
import { arrow, path, t } from "./lib.ts";
import { contactCallout, faq } from "./components.ts";
import { projection } from "./film.ts";
import { album } from "./album.ts";
import { cape } from "./cape.ts";
import { keyStories } from "./key.ts";
import { territory } from "./postcards.ts";
import { reviews } from "./reviews.ts";
import { forWeek } from "./week.ts";
import { serviceNotes } from "./management-art.ts";
import { pricing } from "./pricing.ts";
import { firstRentalSlug } from "./content/first-rental.ts";

export function home(locale: Locale): string {
  const questions = [
    {
      question: t(locale, "Que signifie une gestion complète à 100 % ?", "What does complete management mean?"),
      answer: t(locale, "Vous nous confiez toutes les étapes de la location : annonce, prix, réservations, voyageurs, arrivées et départs, ménage, linge, maintenance et suivi des cautions ou dommages. Inastia organise et suit l’ensemble pour vous. Vous choisissez vos séjours personnels, encaissez directement les loyers et validez les dépenses supplémentaires. Les honoraires de gestion, les frais de séjour et les dépenses du logement sont détaillés séparément.", "You hand over every stage of the rental: listing, pricing, bookings, guests, arrivals and departures, cleaning, linen, maintenance and deposit or damage follow-up. Inastia organises and manages the whole process for you. You choose your own stays, receive rental income directly and approve extra expenses. Management fees, stay-related costs and property expenses are itemised separately."),
    },
    {
      question: t(locale, "Pouvez-vous reprendre une location déjà en cours ?", "Can you take over an existing rental?"),
      answer: t(locale, "Oui. Avant la reprise, nous examinons l’annonce, les réservations déjà confirmées et les accès nécessaires aux comptes et au logement. Nous précisons ensuite la date de démarrage et l’organisation de la transition. Le transfert des comptes, des avis ou des réservations n’est pas automatique.", "Yes. Before taking over, we review your listing, confirmed bookings and the access needed to accounts and the property. We then agree the start date and transition arrangements. Accounts, reviews and bookings do not transfer automatically."),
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
      id: "processus",
      question: t(locale, "Comment se passe le premier rendez-vous ?", "What happens at the first meeting?"),
      answer: t(locale, "Indiquez-nous où se trouve la maison, les réservations à reprendre et vos dates de séjour. Nous vérifions ensemble les accès et vos priorités. Vous recevez le détail des prestations, de la commission et des frais éventuels. La gestion commence avec votre accord.", "Tell us where your home is, which bookings are already in place and when you plan to stay. We review access and your priorities together, then outline our services, commission and any extra costs. Management starts once you agree."),
    },
    {
      question: t(locale, "Comment serai-je informé de ce qui se passe dans ma maison ?", "How will I know what is happening in my home?"),
      answer: t(locale, "Vous échangez directement avec notre équipe. Nous vous signalons les anomalies et vous consultons avant d’engager une dépense supplémentaire. Une facture mensuelle détaille nos honoraires et les prestations facturées.", "You speak directly with our team. We flag issues and work that needs your decision. A monthly invoice details our fees and any services charged."),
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
    {
      question: t(locale, "Comment sont fixés vos tarifs ?", "How are your fees set?"),
      answer: t(locale, "La commission est de 20 % TTC des nuitées, avant déduction des frais de plateforme et hors ménage, linge et taxe de séjour. Pour 1 000 € de nuitées, elle représente 200 € TTC. Le ménage et le linge sont facturés séparément au locataire selon le devis. Vous encaissez directement les loyers. Les autres prestations et dépenses sont détaillées dans votre proposition.", "The commission is 20% including VAT of the accommodation amount before platform fees, excluding cleaning, linen and tourist tax. On €1,000 of accommodation, it is €200 including VAT. Cleaning and linen are charged separately to the guest as quoted. You receive rental income directly. Other services and expenses are itemised in your proposal."),
    },
  ];
  return `
  ${cape(locale)}
  ${album(locale)}
  <div class="services-section" id="services"><span id="formules" class="anchor-target" aria-hidden="true"></span><span id="comparaison" class="anchor-target" aria-hidden="true"></span>
    <div class="container house-notes">
      <div>
        <h2>${forWeek([
          t(locale, "Une semaine déjà louée.", "One week already booked."),
          t(locale, "Chez vous, <em>du 15 au 21 août.</em>", "Home again, <em>August 15 to 21.</em>"),
          t(locale, "Chez vous, <em>du 22 au 28 août.</em>", "Home again, <em>August 22 to 28.</em>"),
        ])}</h2>
        <p>${forWeek([
          t(locale, "Nous respectons la réservation du 8 au 14 août et cherchons avec vous une autre semaine.", "We honour the August 8 to 14 booking and help you choose another week."),
          t(locale, "Dans cet exemple, nous retirons ces sept nuits de l’annonce avant la mise en location.", "In this example, we keep these seven nights off the listing before it goes live."),
          t(locale, "Dans cet exemple, votre annonce laisse cette semaine libre pour votre famille.", "In this example, your listing keeps that week free for your family."),
        ])} ${t(locale,"En gestion complète, vous encaissez les loyers et décidez des dépenses supplémentaires.", "With full management, you receive the rent and approve extra costs.")}</p>
        <div class="faq-list"><details><summary>${t(locale, "Puis-je continuer à profiter de ma maison ?", "Can I still enjoy my own home?")}<span aria-hidden="true">+</span></summary>
          <div class="faq-answer"><p>${t(locale, "Oui. Vous choisissez vos périodes d’occupation et nous les bloquons dans le calendrier, en tenant compte des réservations déjà confirmées. Ces dates sont intégrées à l’organisation des séjours et de la préparation du logement.", "Yes. You choose your own stays and we block them in the calendar, taking confirmed bookings into account. These dates are included when planning guest stays and preparing the property.")}</p>
            <a class="text-link" data-choose-week href="#histoire">${t(locale,"Revoir le calendrier","Back to the calendar")}${arrow}</a>
          </div>
        </details></div>
        <a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}#section-1">${t(locale, "Les sept prestations en détail", "Explore all seven services")}${arrow}</a>
      </div>
      ${serviceNotes(locale)}
    </div>
  <nav class="container home-rental-paths" aria-label="${t(locale, "Votre projet de location", "Your rental plans")}">
    <a class="text-link" href="${path(locale, firstRentalSlug)}"><span><strong>${t(locale, "Première mise en location", "Your first holiday rental")}</strong><small>${t(locale, "Préparer votre première saison, étape par étape", "Prepare for your first season, step by step")}</small></span>${arrow}</a>
    <a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}#reprise-gestion"><span><strong>${t(locale, "Logement déjà en location", "Already renting out your property")}</strong><small>${t(locale, "Organiser la transition avec notre équipe", "See how we prepare the management handover")}</small></span>${arrow}</a>
  </nav>
  </div>
  ${pricing(locale, false)}
  ${keyStories(locale)}
  ${territory(locale)}
  <section class="guest-book section"><div class="container">${reviews(locale)}</div></section>
  ${faq(locale, questions)}${contactCallout(locale, "gestion", true)}${projection(locale)}`;
}
