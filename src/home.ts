import type { Locale } from "./content/pages.ts";
import { arrow, contactPath, path, picture, t } from "./lib.ts";
import { contactCallout, faq, zones } from "./components.ts";
import { hospitalityArt } from "./art.ts";
import { reviews } from "./reviews.ts";
import { managementArt } from "./management-art.ts";
import { pricing } from "./pricing.ts";
import { firstRentalSlug } from "./content/first-rental.ts";

export function home(locale: Locale): string {
  const questions = [
    {
      question: t(locale, "Que signifie une gestion complète à 100 % ?", "What does complete management mean?"),
      answer: t(locale, "Vous nous confiez toutes les étapes de la location : annonce, prix, réservations, voyageurs, arrivées et départs, ménage, linge, maintenance et suivi des cautions ou dommages. Inastia organise et suit l’ensemble pour vous. Vous choisissez vos séjours personnels, encaissez directement les loyers et validez les dépenses supplémentaires. Les honoraires de gestion, les frais de séjour et les dépenses du logement sont détaillés séparément.", "You hand over every stage of the rental: listing, pricing, bookings, guests, arrivals and departures, cleaning, linen, maintenance and deposit or damage follow-up. Inastia organises and manages the whole process for you. You choose your own stays, receive rental income directly and approve extra expenses. Management fees, stay-related costs and property expenses are itemised separately."),
    },
    {
      question: t(locale, "Comment serai-je informé de ce qui se passe dans ma maison ?", "How will I know what is happening in my home?"),
      answer: t(locale, "Vous échangez directement avec notre équipe. Nous vous signalons les anomalies et les interventions qui nécessitent votre décision. Une facture mensuelle détaille nos honoraires et les prestations facturées.", "You speak directly with our team. We flag issues and work that needs your decision. A monthly invoice details our fees and any services charged."),
    },
    {
      question: t(locale, "Que se passe-t-il en cas de problème pendant un séjour ?", "What happens if there is a problem during a stay?"),
      answer: t(locale, "Notre assistance voyageurs est disponible 24 h/24, 7 j/7. Nous répondons, évaluons le problème et organisons sa résolution avec les intervenants nécessaires. Le délai d’intervention sur place dépend de la situation et de la disponibilité des prestataires. Nous vous tenons informé et vous soumettons les achats ou réparations supplémentaires à votre charge.", "Our guest assistance is available 24/7. We respond, assess the issue and arrange its resolution with the people needed. The time for an on-site visit depends on the situation and contractor availability. We keep you informed and ask you to approve extra purchases or repairs at your expense."),
    },
    {
      question: t(locale, "Pouvez-vous reprendre une location déjà en cours ?", "Can you take over an existing rental?"),
      answer: t(locale, "Oui. Avant la reprise, nous examinons l’annonce, les réservations déjà confirmées et les accès nécessaires aux comptes et au logement. Nous précisons ensuite la date de démarrage et l’organisation de la transition. Le transfert des comptes, des avis ou des réservations n’est pas automatique.", "Yes. Before taking over, we review your listing, confirmed bookings and the access needed to accounts and the property. We then agree the start date and transition arrangements. Accounts, reviews and bookings do not transfer automatically."),
    },
    {
      question: t(locale, "Quelle est la durée de l’engagement et comment se termine la prestation ?", "How long is the agreement and how does management end?"),
      answer: t(locale, "La durée est précisée dans votre contrat. Les CGV prévoient une reconduction tacite et un préavis de deux mois avant l’échéance, par lettre recommandée avec accusé de réception. À la fin de la prestation, les réservations déjà confirmées sont honorées jusqu’à leur terme et les commissions correspondantes restent dues.", "The term is specified in your agreement. The terms provide for automatic renewal and two months’ notice before the end date, by registered letter with acknowledgement of receipt. Confirmed bookings are honoured through completion and the corresponding commissions remain payable."),
    },
    {
      question: t(locale, "Puis-je vous confier seulement le ménage ou l’annonce ?", "Can I book cleaning or listing management on its own?"),
      answer: t(locale, "Pour vos locations, l’annonce, les échanges voyageurs et les rotations font partie de la gestion complète. Pour une résidence secondaire à usage personnel, notre offre d’intendance prévoit des visites régulières et des prestations complémentaires sur devis. Nous ne proposons pas de ménage ou de gestion d’annonce isolés en dehors de ces offres.", "For rentals, listings, guest communication and changeovers are part of full management. For a second home used for your own stays, our home-care service provides regular visits and separately quoted extras. We do not provide standalone cleaning or listing management outside these services."),
    },
    {
      question: t(locale, "Pouvez-vous suivre ma maison si je ne la loue pas ?", "Can you care for my home if I don’t rent it out?"),
      answer: t(locale, "Oui. Notre offre d’intendance de résidence secondaire comprend une ou deux visites programmées par mois, un compte rendu photo, la garde des clés et le signalement des anomalies. Essentielle est à 89 € TTC par mois et Sérénité à 159 € TTC par mois, avec 120 € TTC de mise en place. Les conditions d’accès, les prestations et les suppléments sont détaillés sur notre page Intendance.", "Yes. Our second-home care service includes one or two scheduled visits a month, a photo report, key holding and reporting any issues found. Essential costs €89 a month and Serenity €159 a month, including VAT, with a €120 setup fee including VAT. Access conditions, services and extras are detailed on our Home care page."),
    },
    {
      question: t(locale, "Puis-je continuer à profiter de ma maison ?", "Can I still enjoy my own home?"),
      answer: t(locale, "Oui. Vous choisissez vos périodes d’occupation et nous les bloquons dans le calendrier, en tenant compte des réservations déjà confirmées. Ces dates sont intégrées à l’organisation des séjours et de la préparation du logement.", "Yes. You choose your own stays and we block them in the calendar, taking confirmed bookings into account. These dates are included when planning guest stays and preparing the property."),
    },
    {
      question: t(locale, "Comment sont fixés vos tarifs ?", "How are your fees set?"),
      answer: t(locale, "La commission est de 20 % TTC des nuitées, avant déduction des frais de plateforme et hors ménage, linge et taxe de séjour. Pour 1 000 € de nuitées, elle représente 200 € TTC. Le ménage et le linge sont facturés séparément au locataire selon le devis. Vous encaissez directement les loyers. Les autres prestations et dépenses sont détaillées dans votre proposition.", "The commission is 20% including VAT of the accommodation amount before platform fees, excluding cleaning, linen and tourist tax. On €1,000 of accommodation, it is €200 including VAT. Cleaning and linen are charged separately to the guest as quoted. You receive rental income directly. Other services and expenses are itemised in your proposal."),
    },
    {
      question: t(locale, "Quels logements pouvez-vous prendre en charge ?", "Which properties can you manage?"),
      answer: t(locale, "Nous intervenons sur la côte orientale de la Corse, de Ghisonaccia à Porto-Vecchio. Nous vérifions l’adresse, les accès, le type de logement et les prestations nécessaires avant de confirmer la prise en charge. Votre bien peut déjà être loué ou se préparer à une première saison.", "We work along Corsica’s east coast, from Ghisonaccia to Porto-Vecchio. We check the address, access, property type and services needed before confirming management. Your home may already be rented out or preparing for its first season."),
    },
    {
      question: t(locale, "Que comprend le premier audit gratuit ?", "What does the free review include?"),
      answer: t(locale, "Vous faites le point sur votre organisation, votre annonce si elle existe et les priorités à traiter avant de déléguer. L’audit sert à identifier les prochaines étapes et les informations nécessaires à une éventuelle prise en charge. Il est gratuit et qualitatif, sans prévision de revenus. Le rappel sous 24 h, selon vos disponibilités, lance l’échange : ce délai ne concerne pas la restitution complète de l’audit.", "You review your current arrangements, any existing listing and the priorities to address before handing over management. The review identifies next steps and the information needed to consider taking over. It is free and qualitative, without an income forecast. The callback within 24 hours, at a time that suits you, starts the conversation. That time frame does not cover completion of the review."),
    },
  ];
  const properties = [
    { image: "villa_amichi", sector: zones[2][1], name: "Villa d’Amichi", location: "Pinarello · Zonza", type: t(locale, "Villa", "Villa") },
    { image: "casa_verde", sector: zones[2][1], name: "Casa Verde", location: "Pinarello · Zonza", type: t(locale, "Maison", "House") },
    { image: "villa_lova", sector: zones[1][1], name: "Cala Lova", location: "Cala d’Oro · Solenzara", type: t(locale, "Maison de caractère", "Character home") },
  ];
  const steps = [
    [t(locale, "Présentez-nous votre maison.", "Tell us about your home."), t(locale, "Où se trouve votre logement ? Est-il déjà loué ? Quand souhaitez-vous déléguer sa gestion ? Quelques informations suffisent pour ouvrir la discussion.", "Where is your home? Is it already rented out? When would you like us to take over? A few details are enough to start the conversation.")],
    [t(locale, "Vérifions la prise en charge.", "Check whether we can manage it."), t(locale, "Nous étudions votre situation et les priorités de votre logement. Si vous demandez l’audit gratuit, nous vous rappelons sous 24 h, selon vos disponibilités, pour ce premier échange.", "We consider your situation and your home’s priorities. If you request a free review, we’ll call within 24 hours, at a time that suits you, for this first conversation.")],
    [t(locale, "Examinez votre proposition.", "Review your proposal."), t(locale, "Vous recevez une proposition précisant les prestations, la commission et les frais éventuels. Une fois le cadre convenu, nous organisons la prise en charge de votre location.", "You receive a proposal setting out services, commission and any additional costs. Once the terms are agreed, we arrange to take over management of your rental.")],
  ];
  return `
  <section class="home-hero hero hero--photo" data-enter aria-labelledby="home-title">
    <div class="rivage" aria-hidden="true">
      <picture>
        <source type="image/avif" srcset="/images/rivage-brise-960.avif 960w, /images/rivage-brise-1320.avif 1320w, /images/rivage-brise-1672.avif 1672w" sizes="(max-width: 760px) 150vw, 95vw">
        <img src="/images/rivage-brise-1320.webp" srcset="/images/rivage-brise-960.webp 960w, /images/rivage-brise-1320.webp 1320w, /images/rivage-brise-1672.webp 1672w" sizes="(max-width: 760px) 150vw, 95vw" fetchpriority="high" alt="" width="1672" height="941">
      </picture>
      <video muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback tabindex="-1">
        <source media="(max-width: 760px)" src="/films/brise-mobile-av1.mp4" type='video/mp4; codecs="av01.0.04M.08"'>
        <source media="(max-width: 760px)" src="/films/brise-mobile.mp4" type="video/mp4">
        <source src="/films/brise-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"'>
        <source src="/films/brise.mp4" type="video/mp4">
      </video>
    </div>
    <div class="hero-main container">
      <div class="hero-copy">
        <p class="hero-signature"><span class="hero-visual" data-hospitality-scene data-illustration-active="false" aria-hidden="true">${hospitalityArt(locale)}</span>${t(locale, "Conciergerie familiale", "Family-run property care")}</p>
        <h1 id="home-title">${t(locale, "Votre location", "Your home")} <span class="hero-accent">${t(locale, "en Corse.", "in Corsica.")}</span></h1>
        <p class="hero-description"><span class="territory-note">${t(locale, "De Ghisonaccia à Porto-Vecchio, nous gérons votre location de A à Z et veillons sur vos voyageurs 24&nbsp;h/24, 7&nbsp;j/7.", "From Ghisonaccia to Porto-Vecchio, we manage your holiday rental from start to finish and look after guests 24/7.")}</span></p>
        <div class="hero-actions">
          <a class="button" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
          <a class="hero-reassurance" href="#tarifs">${t(locale, "Honoraires de 20 % TTC", "Fees of 20% incl. VAT")}<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 7l6 6 6-6" stroke="currentColor" stroke-width="1.3"/></svg></a>
        </div>
      </div>
    </div>
    <div class="hero-bottom container">
      <a class="scroll-cue" href="#services"><span aria-hidden="true">${arrow}</span>${t(locale, "Découvrir nos services", "Explore our services")}</a>
      <button id="motion-toggle" type="button" aria-pressed="false" aria-label="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-pause="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-play="${t(locale, "Reprendre les animations", "Resume animations")}"><span class="motion-icon" aria-hidden="true">Ⅱ</span><span class="sr-only">${t(locale, "Animations", "Animations")}</span></button>
    </div>
  </section>
  <nav class="container home-rental-paths" aria-label="${t(locale, "Votre projet de location", "Your rental plans")}">
    <a href="${path(locale, firstRentalSlug)}"><span><strong>${t(locale, "Première mise en location", "Your first holiday rental")}</strong><span>${t(locale, "Préparer votre première saison, étape par étape", "Prepare for your first season, step by step")}</span></span>${arrow}</a>
    <a href="${path(locale, "gestion-airbnb-corse-du-sud")}#reprise-gestion"><span><strong>${t(locale, "Logement déjà en location", "Already renting out your property")}</strong><span>${t(locale, "Comprendre comment se prépare la reprise de gestion", "See how we prepare the management handover")}</span></span>${arrow}</a>
  </nav>
  <div class="services-section" id="services"><span id="formules" class="anchor-target" aria-hidden="true"></span><span id="comparaison" class="anchor-target" aria-hidden="true"></span>
    ${managementArt(locale)}
    <div class="container home-service-summary"><p>${t(locale, "Vous choisissez vos séjours personnels et validez les dépenses supplémentaires. Nous vous tenons informé du suivi de votre maison.", "You choose your own stays and approve extra expenses. We keep you informed about the care of your home.")}</p><a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}#section-1">${t(locale, "Voir les sept prestations en détail", "Explore all seven services")}${arrow}</a></div>
  </div>
  ${pricing(locale, false)}
  <section class="presence-section section" id="zone"><div class="container coast">
    <div class="presence-copy" data-reveal>
      <p class="eyebrow">${t(locale,"Une équipe familiale","Our family team")}</p>
      <h2>${t(locale,"Chez nous, sur la côte orientale.","At home on the east coast.")}</h2>
      <p>${t(locale,"Propriétaires nous-mêmes, nous suivons votre maison de près. Pour une arrivée tardive, une réparation ou vos propres vacances, vous échangez directement avec nous.", "We own homes here too. Whether you need to arrange a late arrival, a repair or your own holiday, you speak directly to the family looking after your home.")}</p>
      <a href="${path(locale, "about")}" class="text-link">${t(locale,"Rencontrer l’équipe","Meet the family")}${arrow}</a>
      <h3>${t(locale,"Nos secteurs en Corse","Where we work in Corsica")}</h3>
      <div class="zone-list">${zones.map(([name, slug]) => `<a href="${path(locale, slug)}"><span>${name}</span>${arrow}</a>`).join("")}</div>
      <p class="coast-note">${t(locale,"Votre adresse nous permet de confirmer les prestations possibles.", "We’ll confirm which services are available at your address.")}</p>
    </div>
    <picture class="coast-art" aria-hidden="true">
      <source type="image/avif" srcset="/images/baie-480.avif 480w, /images/baie-800.avif 800w, /images/baie-1122.avif 1122w" sizes="(max-width: 760px) 100vw, (min-width: 1440px) 600px, 45vw">
      <img width="1122" height="1402" alt="" loading="lazy" decoding="async" src="/images/baie-800.webp" srcset="/images/baie-480.webp 480w, /images/baie-800.webp 800w, /images/baie-1122.webp 1122w" sizes="(max-width: 760px) 100vw, (min-width: 1440px) 600px, 45vw">
    </picture>
  </div></section>
  <section class="section portfolio-section" id="portfolio"><span id="resultats" class="anchor-target" aria-hidden="true"></span><div class="container">
    <div class="section-heading" data-reveal><div><p class="eyebrow">${t(locale, "Nos maisons", "Our homes")}</p>
      <h2>${t(locale,"De Pinarello à Solenzara","From Pinarello to Solenzara")}</h2></div>
      <p>${t(locale, "Trois maisons que nous suivons sur la côte orientale. Choisissez une maison pour découvrir son secteur.", "Three homes we care for on the east coast. Choose a home to see our services in the area.")}</p>
    </div>
    <div class="property-list">${properties.map(property => `<figure class="property-row" data-reveal>
      <a href="${path(locale, property.sector)}" aria-label="${t(locale, "Voir les services à", "See services in")} ${property.location} — ${property.name}">
        ${picture(property.image, `${property.name} · ${property.location}`, "property-thumb")}
        <span aria-hidden="true">${arrow}</span>
      </a>
      <figcaption><span class="eyebrow">${property.type}</span><h3>${property.name}</h3><p>${property.location}</p></figcaption>
    </figure>`).join("")}</div>
    ${reviews(locale)}
  </div></section>
  <section class="section process-section" id="processus"><div class="container"><div class="section-heading" data-reveal><div><p class="eyebrow">${t(locale, "Les premières étapes", "First steps")}</p><h2>${t(locale, "Votre demande de gestion", "Your management enquiry")}</h2></div><a class="text-link" href="${path(locale, "audit-gratuit-potentiel-locatif")}">${t(locale, "Encore en réflexion ? Découvrez l’audit gratuit", "Still considering it? Explore the free review")}${arrow}</a></div><ol class="process-list">${steps.map(([title, text], index) => `<li data-reveal><span class="step-index">0${index + 1}</span><div><h3>${title}</h3><p>${text}</p></div></li>`).join("")}</ol><p class="process-note">${t(locale, "L’audit est une analyse qualitative, sans prévision de revenus. Le périmètre, le coût et les modalités de l’accompagnement sont précisés avant de commencer.", "The review is qualitative, not a rental income forecast. Scope, cost and arrangements are specified before work begins.")} <a href="/cgv" lang="fr">${t(locale, "Consulter les CGV", "Read the terms (French)")}</a>.</p></div></section>
  ${faq(locale, questions)}${contactCallout(locale)}`;
}
