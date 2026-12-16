import { booking, example } from "./example.ts";
import { printedHeader, printButton } from "./takeaway.ts";
import { envelope } from "./mail.ts";
import { bookplate } from "./brand.ts";
import type { Locale } from "./content/pages.ts";
import { arrow, contactPath, path, t } from "./lib.ts";

export function pricing(locale: Locale, detailed = true): string {
  const bill = example(locale);
  const included = [
    t(locale, "Organisation des photos professionnelles, création et diffusion des annonces", "Arranging professional photography, creating and publishing listings"),
    t(locale, "Tarification dynamique, réservations et calendrier", "Dynamic pricing, bookings and availability"),
    t(locale, "Examen des demandes et échanges avec les voyageurs", "Reviewing booking enquiries and handling guest messages"),
    t(locale, "Organisation des arrivées, des départs et des clés", "Arranging arrivals, departures and key access"),
    t(locale, "Assistance voyageurs 24 h/24, 7 j/7", "24/7 guest assistance"),
    t(locale, "Organisation du ménage, du linge et des réassorts", "Arranging cleaning, linen and restocking"),
    t(locale, "Contrôles du logement et organisation de la maintenance", "Property checks and maintenance arrangements"),
    t(locale, "Suivi des cautions et démarches en cas de dommages", "Deposit follow-up and handling damage claims"),
    t(locale, "Suivi de votre bien et échanges avec notre équipe", "Property updates and direct contact with our team"),
  ];
  const stay = [
    t(locale, "Ménage, linge et consommables facturés séparément au locataire, selon le devis", "Cleaning, linen and supplies charged separately to the guest, as quoted"),
    t(locale, "Coût de préparation de vos séjours personnels précisé dans votre proposition", "Your proposal specifies the cost of preparing the home for your own stays"),
  ];
  const maintenance = [
    t(locale, "Maintenance, réparations et remplacement d’équipements", "Maintenance, repairs and replacement equipment"),
    t(locale, "Travaux et gros entretien du logement", "Building work and major property maintenance"),
    t(locale, "Interventions et achats supplémentaires soumis à votre accord", "Extra work and purchases subject to your approval"),
  ];
  const ownerCosts = [
    t(locale, "Frais des plateformes Airbnb, Booking et autres canaux", "Fees charged by Airbnb, Booking and other platforms"),
    t(locale, "Assurance propriétaire et charges de copropriété", "Owner’s insurance and co-ownership charges"),
    t(locale, "Taxe de séjour et fiscalité du propriétaire", "Tourist tax and the owner’s taxes"),
    t(locale, "Conformité, sécurité et documents nécessaires à la location", "Property compliance, safety and documents needed for letting"),
  ];
  const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  return `<section class="pricing-section printable" id="tarifs" aria-labelledby="pricing-title"><div class="container">
    ${printedHeader(locale)}
    <div class="pricing-top">
      ${detailed ? `<div class="pricing-copy">
        <h2 id="pricing-title" class="pricing-rate" aria-label="${t(locale, "Honoraires de gestion de 20 % TTC", "Management fees of 20% incl. VAT")}"><span>20</span><span class="pricing-rate-unit">%<small>${t(locale, "TTC", "incl. VAT")}</small></span></h2>
        <p class="pricing-tagline">${t(locale, "Vous encaissez<br><em>les loyers directement.</em>", "The rent goes<br><em>straight to you.</em>")}</p>
        <p class="pricing-basis">${t(locale, "Nous calculons nos 20 % TTC sur les nuitées avant les frais des plateformes. Le ménage, le linge et la taxe de séjour sont exclus du calcul.", "We charge 20% including VAT on accommodation before platform fees. We exclude cleaning, linen and tourist tax.")}</p>
        <p>${t(locale, "La facture mensuelle détaille vos loyers, nos honoraires et les frais convenus. Le voyageur paie le ménage, le linge et les consommables à part. Vous validez les achats et réparations à votre charge.", "Our monthly invoice shows your rent, our commission and any agreed costs. Guests pay separately for cleaning, linen and supplies. You approve any purchases and repairs at your expense.")}</p>
        <p class="start-fees"><strong>${t(locale,"Avant de signer","Before you sign")}</strong> ${t(locale,"Nous détaillons dans le devis les prestations prévues pour votre logement et les éventuels frais de démarrage, notamment pour les photos et les clés.", "Your quote sets out the services for your home and any setup costs, including those for photography and keys.")}</p>
        <a class="text-link" href="#detail-tarif">${t(locale, "Voir le détail des frais", "See the breakdown")}${arrow}</a>
      </div>` : `<div class="pricing-copy">
        <h2 class="keep" id="pricing-title">${t(locale, "Combien <em>me reste-t-il ?</em>", "How much <em>do I keep?</em>")}</h2>
        <p class="pricing-basis"><span class="pricing-tagline">${t(locale,"Vous encaissez les loyers directement.", "Rent goes straight to you.")}</span> ${t(locale,"Nos honoraires de <strong>20 % TTC</strong> se calculent sur les nuitées avant les frais des plateformes.", "Our <strong>20% fee includes VAT</strong> and is calculated on the rent before platform fees.")}</p>
      </div>`}
      <div id="calcul" class="pricing-calculator" tabindex="-1" role="group" data-pricing-calculator data-locale="${locale}" aria-labelledby="pricing-example-title">
        <div class="pricing-calculator-body"><h3 id="pricing-example-title">${bookplate}${t(locale, "Calculer ce qu’il me reste", "See how much I keep")}</h3>
          <div class="pricing-input-row"><label for="pricing-revenue">${t(locale,"Montant des nuitées","Accommodation amount")}</label><div class="pricing-input"><input id="pricing-revenue" data-step="${t(locale,"Le montant accepte deux décimales maximum.","Enter at most two decimal places for the amount.")}" data-limit="${t(locale,"Saisissez un montant de 0 à 1 000 000 €.","Enter an amount between €0 and €1,000,000.")}" type="number" min="0" max="1000000" step="0.01" value="${booking.nights}" inputmode="decimal" aria-describedby="pricing-example-note pricing-error" disabled><span>€</span><b class="print-value"></b></div></div>
          <div class="pricing-input-row"><label for="pricing-platform-rate">${t(locale, "Taux de la plateforme", "Platform fee rate")}</label><div class="pricing-input"><input id="pricing-platform-rate" data-step="${t(locale,"Le taux accepte deux décimales maximum.","Enter at most two decimal places for the rate.")}" data-limit="${t(locale,"Saisissez un taux de 0 à 100 %.","Enter a rate between 0 and 100%.")}" type="number" min="0" max="100" step="0.01" value="${booking.rate}" inputmode="decimal" aria-describedby="pricing-platform-note pricing-error" disabled><span>%</span><b class="print-value"></b></div></div>
          <div class="pricing-results" aria-live="polite" aria-atomic="true"><dl>
            <div><dt>${t(locale, "Frais de plateforme", "Platform fees")}</dt><dd data-platform-fees>− ${bill.platform}</dd></div>
            <div><dt>${t(locale, "Inastia · 20 % TTC", "Inastia · 20% incl. VAT")}</dt><dd data-management-fees>− ${bill.fee}</dd></div>
            <div class="pricing-balance"><dt>${t(locale, "Avant autres charges", "Before other costs")}</dt><dd data-pricing-balance>${bill.balance}</dd></div>
          </dl></div>
          <p class="pricing-input-note" id="pricing-platform-note">${t(locale, "Remplacez les 17 % par votre taux. Il porte ici sur les nuitées seules. Certaines plateformes le prélèvent aussi sur les suppléments.", "Replace the example 17% with your rate. It applies to rent only here. Some platforms charge for extras too.")}</p>
          <p class="pricing-error" id="pricing-error" data-pricing-error role="status" hidden></p>
          <p class="pricing-example-note" id="pricing-example-note">${t(locale, "Hors ménage, linge, consommables, taxe de séjour, entretien, assurances et impôts. Ce calcul ne prédit pas vos revenus.", "Excludes cleaning, linen, supplies, tourist tax, maintenance, insurance and taxes. This is not an income forecast.")}</p>
          <noscript><p class="pricing-example-note">${t(locale, "Le calcul ci-dessus reste consultable. Activez JavaScript pour modifier les montants.", "The example above remains available. Enable JavaScript to change the amounts.")}</p></noscript>
          <p hidden tabindex="-1" class="no-storage" role="status">${t(locale, "Votre navigateur ne conserve pas le calcul. Vous pouvez copier le résultat avant de poursuivre.", "Your browser can’t save this calculation. You can copy the result before continuing.")}</p>
          <label class="share-receipt" hidden><input type="checkbox" id="include-receipt" autocomplete="off"><span>${t(locale,"Joindre ce calcul à mon message","Include this calculation in my message")}<small>${t(locale,"Vous pouvez le modifier ou le retirer.","Edit or remove it before sending.")}</small></span>${envelope}</label>
          <a class="button button-cream" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
          ${printButton(locale,t(locale,"Imprimer mon calcul","Print my calculation"))}
        </div>
      </div>
    </div>
    <div class="print-caption">
      <h4>${t(locale,"Mes questions pour Inastia","My questions for Inastia")}</h4>
      <p>${t(locale,"Quels frais prévoir pour les photos, les clés et la mise en location ?","What costs should I allow for photos, keys and getting started?")}</p><i></i>
      <p>${t(locale,"Comment valider une réparation et suivre son coût ?","How do I approve a repair and keep track of the cost?")}</p><i></i>
      <p>${t(locale,"Quelle durée d’engagement et quel préavis pour mon contrat ?","How long does my contract run and what notice is required?")}</p><i></i>
      <p>${t(locale,"Préparez notre échange sur inastia.fr/contact","Plan your first conversation at inastia.fr/en/contact")}</p>
    </div>
    ${detailed ? `<div class="pricing-detail" id="detail-tarif"><div class="pricing-detail-heading"><p class="eyebrow">${t(locale, "LE DÉTAIL DU TARIF", "THE FEE IN DETAIL")}</p><h3>${t(locale, "Que couvrent <em>les 20 % ?</em>", "What does <em>the 20% cover?</em>")}</h3><p>${t(locale, "Les 20 % TTC rémunèrent notre travail de gestion, de la publication de l’annonce au contrôle après le départ. Organiser le ménage fait partie de nos honoraires. Le voyageur en paie la prestation selon le devis.", "Our 20% fee including VAT covers our work from publishing your listing to checking your home after guests leave. We organise cleaning as part of our fee. Guests pay for the clean as quoted.")}</p></div>
      <div class="pricing-columns"><article class="pricing-card pricing-card-included"><h4>${t(locale, "Honoraires de gestion", "Management fees")}</h4>${list(included)}<p>${t(locale, "Couverts par la commission de 20 % TTC, facturée au propriétaire.", "Covered by the 20% commission including VAT, invoiced to the owner.")}</p></article><article class="pricing-card"><h4>${t(locale, "Prestations liées au séjour", "Services linked to stays")}</h4>${list(stay)}<p>${t(locale, "Votre devis précise chaque montant et qui le règle. L’intendance des résidences secondaires a ses propres forfaits.", "Your quote specifies each cost and who pays it. Second-home care has its own plans.")}</p></article><article class="pricing-card pricing-card-agreed"><h4>${t(locale, "Entretien du logement", "Property maintenance")}</h4>${list(maintenance)}<p>${t(locale, "Dépenses à votre charge, distinctes des honoraires de gestion. Les besoins et les coûts vous sont présentés pour décision.", "Costs borne by you, separate from management fees. We present the work needed and its cost so you can decide.")}</p></article><article class="pricing-card"><h4>${t(locale, "Obligations du propriétaire", "Owner’s responsibilities")}</h4>${list(ownerCosts)}<p>${t(locale, "Ces frais et obligations sont à traiter séparément selon votre logement et votre situation.", "These costs and responsibilities must be addressed separately according to your property and circumstances.")}</p></article></div></div>` : `<details class="pricing-fold" id="detail-tarif">
      <summary>${t(locale, "Qui paie quoi ?", "Who pays for what?")}<span aria-hidden="true"></span></summary>
      <p>${t(locale, "La facture mensuelle distingue les honoraires de gestion des frais convenus. Les 20 % couvrent le suivi des réservations et des voyageurs, l’organisation du ménage et le contrôle au départ.", "The monthly invoice separates management fees and agreed costs. The 20% covers managing bookings and guest support, coordinating preparation and checking the home after departure.")}</p>
      <p>${t(locale, "<strong>Le voyageur</strong> règle à part le ménage, le linge et les consommables. Le ménage, le linge et la taxe de séjour sont exclus du calcul des honoraires.", "<strong>Guests</strong> pay separately for cleaning, linen and supplies. Cleaning, linen and tourist tax are excluded from the fee calculation.")}</p>
      <p class="pricing-card-agreed">${t(locale, "<strong>Vous validez</strong> les dépenses supplémentaires, comme les achats ou les réparations. Le devis précise les éventuels frais de démarrage, notamment pour les photos et les clés, et la préparation de vos propres séjours.", "<strong>You</strong> approve extras such as purchases or repairs. The quote sets out any setup costs for photography and keys, plus the cost of preparing for your own stays.")}</p>
      <a class="text-link" href="${path(locale,"gestion-airbnb-corse-du-sud")}#detail-tarif">${t(locale,"Détail des frais et obligations","See all costs and responsibilities")}${arrow}</a>
    </details>
    <details class="pricing-fold terms"><summary>${t(locale, "Quelle durée et quel préavis ?", "What term and notice period apply?")}<span aria-hidden="true"></span></summary>
      <p>${t(locale, "La durée est précisée dans votre contrat. Les CGV prévoient une reconduction tacite et un préavis de deux mois avant l’échéance, par lettre recommandée avec accusé de réception. À la fin de la prestation, les réservations déjà confirmées sont honorées jusqu’à leur terme et les commissions correspondantes restent dues.", "The term is specified in your agreement. The terms provide for automatic renewal and two months’ notice before the end date, by registered letter with acknowledgement of receipt. Confirmed bookings are honoured through completion and the corresponding commissions remain payable.")}</p>
      <a class="text-link" href="/cgv" lang="fr">${t(locale, "Lire les conditions générales", "Read the terms (French)")}${arrow}</a>
    </details>`}
  </div></section>`;
}
