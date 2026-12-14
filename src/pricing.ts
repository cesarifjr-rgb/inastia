import { forWeek } from "./week.ts";
import { printedHeader, printButton } from "./takeaway.ts";
import { bookplate } from "./brand.ts";
import type { Locale } from "./content/pages.ts";
import { arrow, contactPath, path, t } from "./lib.ts";

export function pricing(locale: Locale, detailed = true): string {
  const included = [
    t(locale, "Création, diffusion et mise à jour des annonces", "Creating, publishing and updating listings"),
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
    t(locale, "Préparation de la maison pour vos séjours personnels : coût précisé dans votre proposition", "Preparation for your own stays: the cost is specified in your proposal"),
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
  const opening = detailed
    ? '<div class="pricing-detail" id="detail-tarif">'
    : `<details class="pricing-fold" id="detail-tarif"><summary>${t(locale, "Ce que couvrent les honoraires et les frais à prévoir", "What the fee covers and which costs are separate")}<span aria-hidden="true"></span></summary>`;
  return `<section class="pricing-section printable" id="tarifs" aria-labelledby="pricing-title"><div class="container">
    ${printedHeader(locale)}
    <div class="pricing-top">
      <div class="pricing-copy">
        <h2 id="pricing-title" class="pricing-rate" aria-label="${t(locale, "Honoraires de gestion de 20 % TTC", "Management fees of 20% incl. VAT")}"><span>20</span><span class="pricing-rate-unit">%<small>${t(locale, "TTC", "incl. VAT")}</small></span></h2>
        <p class="pricing-tagline">${t(locale, "Toute la gestion,<br><em>une seule commission.</em>", "Complete management,<br><em>one commission.</em>")}</p>
        <p class="pricing-basis">${t(locale, "Du montant des nuitées, avant les frais des plateformes. Hors ménage, linge et taxe de séjour.", "Of the accommodation amount, before platform fees. Cleaning, linen and tourist tax are excluded from this calculation.")}</p>
        <p>${t(locale, "Vous encaissez les loyers directement. Le ménage, le linge et les consommables sont facturés à part au locataire. Les frais de réparation vous sont soumis pour accord.", "You receive the rent directly. Guests pay separately for cleaning, linen and supplies. We ask you to approve any repair costs.")}</p>
        <p class="personal-stay"><strong data-week-price>${detailed ? t(locale, "Et quand vous rentrez ?", "When you come home") : forWeek([t(locale, "Exemple du 8 août, déjà réservé", "August 8 example, already booked"), t(locale, "Exemple d’un retour le 15 août", "Example stay from August 15"), t(locale, "Exemple d’un retour le 22 août", "Example stay from August 22")])}</strong> ${t(locale, "Vos dates personnelles tiennent compte des réservations confirmées. Le coût de préparation de votre séjour est précisé dans votre proposition.", "We plan your own stays around confirmed bookings. Your proposal sets out the cost of getting the house ready for you.")}</p>
        ${detailed ? `<a class="text-link" href="#detail-tarif">${t(locale, "Voir ce qui est inclus et ce qui ne l’est pas", "See what is included and what is separate")}${arrow}</a>` : ""}
      </div>
      <div class="pricing-calculator" role="group" data-pricing-calculator data-locale="${locale}" aria-labelledby="pricing-example-title">
        <div class="pricing-calculator-body"><h3 id="pricing-example-title">${bookplate}${t(locale, "Calculer mes honoraires", "Calculate my fees")}</h3>
          <div class="pricing-input-row"><label for="pricing-revenue">${t(locale, "Montant des nuitées", "Accommodation amount")}</label><div class="pricing-input"><input id="pricing-revenue" data-step="${t(locale,"Le montant accepte deux décimales maximum.","Enter at most two decimal places for the amount.")}" data-limit="${t(locale,"Saisissez un montant de 0 à 1 000 000 €.","Enter an amount between €0 and €1,000,000.")}" type="number" min="0" max="1000000" step="0.01" value="5000" inputmode="decimal" aria-describedby="pricing-example-note pricing-error" disabled><span>€</span><b class="print-value"></b></div></div>
          <div class="pricing-input-row"><label for="pricing-platform-rate">${t(locale, "Frais de plateforme pour cet exemple", "Platform fee for this example")}</label><div class="pricing-input"><input id="pricing-platform-rate" data-step="${t(locale,"Le taux accepte deux décimales maximum.","Enter at most two decimal places for the rate.")}" data-limit="${t(locale,"Saisissez un taux de 0 à 100 %.","Enter a rate between 0 and 100%.")}" type="number" min="0" max="100" step="0.01" value="17" inputmode="decimal" aria-describedby="pricing-platform-note pricing-error" disabled><span>%</span><b class="print-value"></b></div></div>
          <p class="pricing-input-note" id="pricing-platform-note">${t(locale, "Le taux de 17 % sert d’exemple. Remplacez-le par celui de votre réservation.", "We’ve used 17% as an example. Enter the rate that applies to your booking.")}</p>
          <div class="pricing-results" aria-live="polite" aria-atomic="true"><dl>
            <div><dt>${t(locale, "Frais de plateforme", "Platform fees")}</dt><dd data-platform-fees>− 850 €</dd></div>
            <div><dt>${t(locale, "Commission Inastia · 20 % TTC", "Inastia commission · 20% incl. VAT")}</dt><dd data-management-fees>− 1 000 €</dd></div>
            <div class="pricing-balance"><dt>${t(locale, "Solde avant autres charges", "Balance before other costs")}</dt><dd data-pricing-balance>3 150 €</dd></div>
          </dl></div>
          <p class="pricing-error" id="pricing-error" data-pricing-error role="status" hidden></p>
          <p class="pricing-example-note" id="pricing-example-note">${t(locale, "Exemple arithmétique, sans estimation de revenus ni garantie de résultat. Ménage, linge, taxe de séjour, entretien, assurances et impôts restent à traiter séparément selon votre situation.", "An arithmetic example, not an income estimate or a guarantee. Cleaning, linen, tourist tax, maintenance, insurance and taxes must be considered separately for your circumstances.")}</p>
          <noscript><p class="pricing-example-note">${t(locale, "Le calcul ci-dessus reste consultable. Activez JavaScript pour modifier les montants.", "The example above remains available. Enable JavaScript to change the amounts.")}</p></noscript>
          <p hidden class="no-storage" role="status">${t(locale, "Votre navigateur ne conserve pas le calcul. Vous pouvez copier le résultat avant de poursuivre.", "Your browser can’t save this calculation. You can copy the result before continuing.")}</p>
          <label class="share-receipt" hidden><input type="checkbox" id="include-receipt" autocomplete="off"><span>${t(locale,"Reprendre ce calcul dans mon message","Include this calculation in my message")}<small>${t(locale,"Vous pourrez le modifier ou le retirer avant l’envoi.","You can edit or remove it before sending.")}</small></span></label>
          <a class="button button-cream" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
          ${printButton(locale,t(locale,"Imprimer mon calcul","Print my calculation"))}
        </div>
      </div>
    </div>
    <div class="print-caption">
      <h4>${t(locale,"Mes questions pour Inastia","My questions for Inastia")}</h4>
      <i></i><i></i><i></i><i></i><i></i><i></i>
      <p>${t(locale,"Préparez notre échange sur inastia.fr/contact","Plan your first conversation at inastia.fr/en/contact")}</p>
    </div>
    ${opening}<div class="pricing-detail-heading"><p class="eyebrow">${t(locale, "LE DÉTAIL DU TARIF", "THE FEE IN DETAIL")}</p><h3>${t(locale, "Que couvrent <em>les 20 % ?</em>", "What does <em>the 20% cover?</em>")}</h3><p>${t(locale, "La gestion à 100 % signifie que nous prenons en charge toutes les étapes de votre location. La commission rémunère cette gestion. Le ménage, le linge et les consommables sont facturés au locataire. Les réparations et autres dépenses du logement restent séparées, avec votre accord.", "Complete management means we take care of every stage of your rental. The commission pays for that management. Cleaning, linen and supplies are charged to the guest. Repairs and other property expenses are separate and require your approval.")}</p></div>
      <div class="pricing-columns"><article class="pricing-card pricing-card-included"><h4>${t(locale, "Honoraires de gestion", "Management fees")}</h4>${detailed ? list(included) : `<p>${t(locale, "La gestion de votre location présentée ci-dessus, de l’annonce au suivi de votre maison.", "The rental management described above, from your listing to the care of your home.")}</p><a class="text-link" href="${path(locale, "gestion-airbnb-corse-du-sud")}#section-1">${t(locale, "Consulter le périmètre complet", "Read the full service scope")}${arrow}</a>`}<p>${t(locale, "Couverts par la commission de 20 % TTC, facturée au propriétaire.", "Covered by the 20% commission including VAT, invoiced to the owner.")}</p></article><article class="pricing-card"><h4>${t(locale, "Prestations liées au séjour", "Services linked to stays")}</h4>${list(stay)}<p>${t(locale, "Le devis identifie le payeur et le montant de chaque prestation. Ces services concernent les locations en gestion complète. L’intendance des résidences secondaires dispose de ses propres forfaits et suppléments.", "The quote identifies who pays and how much each service costs. These services apply to fully managed rentals. Second-home care has its own plans and additional-service prices.")}</p></article><article class="pricing-card pricing-card-agreed"><h4>${t(locale, "Entretien du logement", "Property maintenance")}</h4>${list(maintenance)}<p>${t(locale, "Dépenses à votre charge, distinctes des honoraires de gestion. Les besoins et les coûts vous sont présentés pour décision.", "Costs borne by you, separate from management fees. We present the work needed and its cost so you can decide.")}</p></article><article class="pricing-card"><h4>${t(locale, "Obligations du propriétaire", "Owner’s responsibilities")}</h4>${list(ownerCosts)}<p>${t(locale, "Ces frais et obligations sont à traiter séparément selon votre logement et votre situation.", "These costs and responsibilities must be addressed separately according to your property and circumstances.")}</p></article></div>
    ${detailed ? "</div>" : `</details>
    <details class="pricing-fold terms"><summary>${t(locale, "Quelle est la durée de l’engagement et comment se termine la prestation ?", "How long is the agreement and how does management end?")}<span aria-hidden="true"></span></summary>
      <p>${t(locale, "La durée est précisée dans votre contrat. Les CGV prévoient une reconduction tacite et un préavis de deux mois avant l’échéance, par lettre recommandée avec accusé de réception. À la fin de la prestation, les réservations déjà confirmées sont honorées jusqu’à leur terme et les commissions correspondantes restent dues.", "The term is specified in your agreement. The terms provide for automatic renewal and two months’ notice before the end date, by registered letter with acknowledgement of receipt. Confirmed bookings are honoured through completion and the corresponding commissions remain payable.")}</p>
      <a class="text-link" href="/cgv" lang="fr">${t(locale, "Lire les conditions générales", "Read the terms (French)")}${arrow}</a>
    </details>`}
  </div></section>`;
}
