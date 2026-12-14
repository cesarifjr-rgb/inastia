import { printedHeader, printButton } from "./takeaway.ts";
import { vignette } from "./objects.ts";
import type { Locale } from "./content/pages.ts";
import { firstRentalChecklist, firstRentalFaq, firstRentalSteps } from "./content/first-rental.ts";
import { arrow, contactPath, escape, path, t } from "./lib.ts";
import { faq, visitSheet } from "./components.ts";
import { print } from "./postcards.ts";

const sun = `<svg class="first-sun" viewBox="0 0 100 100" fill="none" aria-hidden="true"><circle cx="50" cy="50" r="20"/><circle cx="50" cy="50" r="7"/><path d="M50 4v14m0 64v14M4 50h14m64 0h14M17.5 17.5l10 10m45 45 10 10M17.5 82.5l10-10m45-45 10-10M32.4 7.5l5.4 13m24.4 59 5.4 13M7.5 32.4l13 5.4m59 24.4 13 5.4M7.5 67.6l13-5.4m59-24.4 13-5.4M32.4 92.5l5.4-13m24.4-59 5.4-13"/></svg>`;

export function firstRental(locale: Locale): string {
  const checklist = firstRentalChecklist[locale];
  const checklistCount = checklist.reduce((count, group) => count + group.items.length, 0);
  const chapters = [
    ["le-parcours", t(locale, "Les étapes", "The journey")],
    ["les-reperes", t(locale, "Votre checklist", "Your checklist")],
    ["le-cadre", t(locale, "L’accompagnement", "Our support")],
    ["faq", t(locale, "Vos questions", "Your questions")],
  ];
  return `<div class="first-rental-page">
    <section class="first-hero opening" aria-labelledby="first-title">
      <div class="first-hero-copy">
        <nav class="breadcrumb" aria-label="${t(locale, "Fil d’Ariane", "Breadcrumb")}"><a href="${path(locale)}">${t(locale, "Accueil", "Home")}</a><span aria-hidden="true">/</span><span>${t(locale, "Première mise en location", "Your first rental")}</span></nav>
        <p class="eyebrow first-edition"><span aria-hidden="true"></span>${t(locale, "LE CARNET DE VOTRE PREMIÈRE LOCATION", "YOUR FIRST RENTAL NOTEBOOK")}</p>
        <h1 id="first-title">${t(locale, "Votre maison.<br> <em>Sa première saison.</em>", "Your home.<br> <em>Its first season.</em>")}</h1>
        <p class="first-hero-lead">${t(locale, "Vous imaginez accueillir vos premiers voyageurs en Corse ? De la préparation de l’annonce à la remise des clés, voici les décisions à prendre.", "Thinking of welcoming your first guests in Corsica? Let’s turn the idea into a well-prepared plan, at your own pace.")}</p>
        <a class="button first-primary" href="${contactPath(locale, "audit")}">${t(locale, "Demander mon audit gratuit", "Request my free review")}${arrow}</a>
        <a class="first-discover" href="#le-parcours">${t(locale, "Découvrir les étapes", "Explore the journey")}<span aria-hidden="true">↓</span></a>
        <p class="first-location">${t(locale, "UNE ÉQUIPE FAMILIALE, EN CORSE", "A FAMILY TEAM, IN CORSICA")}<span>Ghisonaccia — Porto-Vecchio</span></p>
      </div>
      ${vignette(locale, "saison")}
    </section>

    <nav class="first-chapters container" aria-label="${t(locale, "Dans ce carnet", "Inside this notebook")}">${chapters.map(([id, label], i) => `<a href="#${id}"><span>0${i + 1}</span>${label}${arrow}</a>`).join("")}</nav>

    <section class="first-intro container" aria-labelledby="first-intro-title"><p class="eyebrow">${t(locale, "LOUER POUR LA PREMIÈRE FOIS", "RENTING OUT FOR THE FIRST TIME")}</p><h2 id="first-intro-title">${t(locale, "Vous n’avez pas à tout savoir.<br> <em>On commence par votre maison.</em>", "You don’t need every answer.<br> <em>We start with your home.</em>")}</h2><p>${t(locale, "Les équipements, les photos, les annonces, les clés… Une première location soulève beaucoup de questions. Nous les reprenons avec vous, dans le bon ordre, pour préparer l’accueil et vous permettre de décider sereinement.", "Equipment, photographs, listings, keys… Your first rental raises plenty of questions. We work through them with you, in the right order, to prepare for guests and help you decide with confidence.")}</p></section>

    <section class="first-journey container" id="le-parcours" aria-labelledby="first-journey-title">
      <div class="first-section-heading"><div><p class="eyebrow">${t(locale, "01 / LE PARCOURS", "01 / THE JOURNEY")}</p><h2 id="first-journey-title">${t(locale, "De l’idée<br> <em>aux premières clés.</em>", "From an idea<br> <em>to the first handover.</em>")}</h2></div><p>${t(locale, "Préparez votre première visite avec notre équipe.", "Get ready for your first visit with our team.")}<br>${visitSheet(locale)}</p></div>
      <ol class="first-steps">${firstRentalSteps[locale].map((step, i) => `<li class="first-step" data-reveal><span class="first-step-number" aria-hidden="true">0${i + 1}</span><div class="first-step-story"><h3>${escape(step.title)}</h3><p>${escape(step.text)}</p></div><dl class="first-step-roles"><div><dt>${t(locale, "VOUS", "YOU")}</dt><dd>${escape(step.owner)}</dd></div><div><dt>INASTIA</dt><dd>${escape(step.team)}</dd></div></dl></li>`).join("")}</ol>
    </section>

    <section class="first-notebook" id="les-reperes" aria-labelledby="first-notebook-title"><div class="container first-notebook-grid">
      <div class="first-notebook-intro"><p class="eyebrow">${t(locale, "02 / VOTRE CHECKLIST AVANT DE LOUER", "02 / YOUR CHECKLIST BEFORE RENTING")}</p><h2 id="first-notebook-title">${t(locale, "Préparer sa première<br> <em>location en Corse.</em>", "Prepare your first<br> <em>rental in Corsica.</em>")}</h2><p>${t(locale, "Du premier projet à l’arrivée des voyageurs, cochez les points préparés pour votre maison. Pour garder vos réponses, imprimez la liste ou enregistrez-la en PDF.", "From the first idea to your guests’ arrival, tick the points you have prepared for your home. Print the checklist or save it as a PDF to keep a copy of your answers.")}</p></div>
      <figure class="first-notebook-photo">${print(locale, "carnet")}</figure>
      <div class="first-checklist printable" data-first-checklist>
        ${printedHeader(locale)}
        <div class="first-checklist-heading"><span>${checklistCount} ${t(locale, "POINTS POUR PRÉPARER MA LOCATION", "POINTS TO PREPARE MY RENTAL")}</span>${sun}</div>
        <div class="first-checklist-groups">${checklist.map((group, groupIndex) => `<fieldset><legend><span aria-hidden="true">0${groupIndex + 1}</span>${escape(group.title)} <small data-done></small></legend>${group.items.map((item, itemIndex) => `<label class="first-check"><input type="checkbox" name="first-rental-${groupIndex + 1}-${itemIndex + 1}"><span class="first-check-box" aria-hidden="true"></span><span><strong>${escape(item.title)}</strong><span>${escape(item.detail)}</span></span></label>`).join("")}</fieldset>`).join("")}</div>
        <div class="first-checklist-progress" hidden><progress max="${checklistCount}" value="0" aria-label="${t(locale, "Points préparés", "Points prepared")}"></progress><p role="status" aria-live="polite" aria-atomic="true" data-count-label="${t(locale, "points préparés", "points prepared")}"></p><button class="text-link" type="button" data-remaining>${t(locale,"Aller au premier point restant","Go to first unfinished item")}${arrow}</button></div>
        ${printButton(locale,t(locale,"Imprimer ma liste","Print my checklist"))}
        <p class="first-checklist-note">${t(locale, "Un point encore en suspens ? C’est aussi le bon moment pour en parler.", "Something still undecided? That is a good time to talk, too.")}</p>
      </div>
    </div></section>

    <aside class="first-formalities container" aria-labelledby="first-formalities-title"><span class="first-small-number" aria-hidden="true">i</span><div><h2 id="first-formalities-title">${t(locale, "Avant d’ouvrir le calendrier", "Before opening the calendar")}</h2><p>${t(locale, "Les démarches dépendent de votre logement et de sa commune. Vérifiez les formalités applicables auprès de votre mairie, ainsi que votre assurance et les règles de copropriété éventuelles. Ces points se préparent avant la mise en location.", "The formalities depend on your property and its municipality. Check the applicable requirements with your town hall, along with your insurance and any co-ownership rules, before offering the home for rent.")}</p><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/N19104" class="text-link" lang="fr">${t(locale, "Consulter les démarches sur Service Public", "Read the official guidance (French)")}${arrow}</a></div></aside>

    <section class="first-framework" id="le-cadre" aria-labelledby="first-framework-title"><div class="container first-framework-grid"><div><p class="eyebrow">${t(locale, "03 / UN CADRE CLAIR", "03 / CLEAR ARRANGEMENTS")}</p><h2 id="first-framework-title">${t(locale, "Votre première saison.<br> <em>Notre gestion complète.</em>", "Your first season.<br> <em>Our full management.</em>")}</h2><p>${t(locale, "La préparation de votre location s’inscrit dans notre accompagnement de A à Z. Le périmètre, les frais et les conditions sont précisés dans votre proposition, avant de commencer.", "Preparing your rental is part of our service from start to finish. The scope, costs and terms are set out in your proposal before work begins.")}</p><a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}">${t(locale, "Explorer la gestion complète", "Explore full management")}${arrow}</a></div><div class="first-fee"><p class="first-fee-label">${t(locale, "HONORAIRES DE GESTION", "MANAGEMENT FEE")}</p><p class="first-fee-amount">20<span>%</span><small>${t(locale, "TTC", "incl. VAT")}</small></p><p>${t(locale, "Des nuitées, avant frais de plateforme.<br> Hors ménage, linge et taxe de séjour.", "Of accommodation charges, before platform fees.<br> Excluding cleaning, linen and tourist tax.")}</p><a href="${path(locale, "gestion-airbnb-corse-du-sud")}#tarifs">${t(locale, "Comprendre chaque coût", "Understand each cost")}${arrow}</a></div></div></section>

    ${faq(locale, firstRentalFaq[locale], "audit")}

    <section class="first-final" aria-labelledby="first-final-title"><div class="container first-final-inner"><div class="first-final-mark">${sun}<span>INASTIA · CORSE</span></div><p class="eyebrow">${t(locale, "LA SUITE S’ÉCRIT ENSEMBLE", "LET’S WRITE THE NEXT CHAPTER")}</p><h2 id="first-final-title">${t(locale, "Et si tout commençait<br> <em>par votre maison ?</em>", "What if it all started<br> <em>with your home?</em>")}</h2><p>${t(locale, "Présentez-nous votre projet, même s’il n’en est qu’à ses débuts. L’audit gratuit permet de faire le point sur les premières étapes, sans prévision de revenus.", "Tell us about your plans, even if they are only just taking shape. The free review helps identify the first steps, without an income forecast.")}</p><a class="button button-cream" href="${contactPath(locale, "audit")}">${t(locale, "Demander mon audit gratuit", "Request my free review")}${arrow}</a><p class="first-final-help">${t(locale, "Un rappel sous 24 h, selon vos disponibilités, pour ce premier échange.", "A callback within 24 hours, at a time that suits you, for our first conversation.")}</p><a class="first-final-phone" href="tel:+33613812550">+33 6 13 81 25 50</a></div></section>
  </div>`;
}
