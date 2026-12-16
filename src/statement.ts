import type { Locale } from "./content/pages.ts";
import { t } from "./lib.ts";
import { example } from "./example.ts";
import { lettering } from "./brand.ts";

// One fictional booking. Never read the separate owner's calculator here.
export function breakdown(locale: Locale, closing = false): string {
  const text = (fr: string, en: string) => t(locale, fr, en);
  const bill = example(locale);
  return `<dl class="${closing ? "ledger" : "statement"}">
    <div><dt>${text("Nuitées · exemple", "Rent · example")}</dt><dd>${bill.nights}</dd></div>
    <div><dt>${text("Plateforme · ici", "Platform · e.g.")} ${bill.rate}</dt><dd>− ${bill.platform}</dd></div>
    <div><dt>Inastia · ${text("20 % TTC", "20% incl. VAT")}</dt><dd>− ${bill.fee}</dd></div>
    ${closing ? `<div hidden data-expense><dt>${text("Réparation simulée", "Illustrative repair")}</dt><dd></dd></div>` : ""}
    <div><dt>${text("Avant autres charges", "Before other costs")}</dt><dd>${bill.balance}</dd></div>
  </dl>`;
}

// The same short note appears next to the decision, on the last page and in print.
export function lastChoice(locale: Locale): string {
  return `<button type="button" class="last-choice" hidden>
    <span>${t(locale, "Votre dernier choix", "Your last choice")} · <u>${t(locale, "Modifier", "Edit")}</u></span>
    <strong></strong>
  </button>`;
}

export function incident(locale: Locale): string {
  const say = (fr: string, en: string) => t(locale, fr, en);
  return `<div class="estimate" hidden>
    <label for="try-cost">${say("Réparation fictive (€)", "Example repair (€)")}</label>
    <div class="estimate-field"><input type="text" inputmode="decimal" id="try-cost" aria-describedby="cost-feedback" required autocomplete="off" placeholder="${say("Ex. 90,50", "e.g. 90.50")}">
    <button type="button" class="print-ink" data-approve="${say("Simuler mon accord", "Try approving")}" data-undo="${say("Annuler l’exemple", "Undo approval")}"></button></div>
    <div role="status" id="cost-feedback" class="cost-feedback" aria-atomic="true">
      <div class="example-total"><span>${say("Avant autres charges", "Before other costs")}</span><strong>${example(locale).balance}</strong></div>
      <span class="cost-note">${say("Simulation sans engagement.", "Example only. No commitment.")}</span>
    </div>
  </div>`;
}

export function report(locale: Locale): string {
  const say = (fr: string, en: string) => t(locale, fr, en);
  const close = say("Fermer le relevé", "Close statement");
  const entry = (name: string, label: string) =>
    `<div><dt><button type="button" data-edit="${name}" aria-describedby="log-${name}">${label}<span class="sr-only">${say(", modifier cet exemple", ", change this example")}</span></button></dt>
      <dd id="log-${name}" data-log="${name}"></dd></div>`;
  return `<dialog id="owner-report" class="dispatch" aria-labelledby="report-title">
    <header><div>${lettering}</div><button type="button" aria-label="${close}" data-dismiss>×</button></header>
    <div class="dispatch-body">
      <span class="eyebrow">${say("Exemple fictif · un séjour", "Illustrative example · one stay")}</span>
      <h2 id="report-title">${say("Le relevé <em>du mois.</em>", "Your <em>monthly statement.</em>")}</h2>
      <span class="report-stamp" aria-hidden="true"></span>
      ${breakdown(locale, true)}
      <p>${say("Vous percevez les loyers directement. Les 20 % TTC portent sur le montant des nuitées avant déduction des frais de plateforme. Ménage, linge, consommables et taxe de séjour sont hors de cette base.", "You receive rent directly. Our 20% fee includes VAT and is based on rent before platform fees. Cleaning, linen, supplies and tourist tax are excluded.")}</p>
      <h3>${say("Le carnet de la maison", "House log")}</h3>
      <p class="edit-hint">${say("Sélectionnez une ligne soulignée pour modifier votre exemple.", "Select an underlined item to change your example.")}</p>
      <dl class="report-log">
        ${entry("plan", say("Annonce", "Listing"))}
        ${entry("guests", say("Linge", "Linen"))}
        ${entry("ferry", say("Clés", "Keys"))}
        ${entry("repair", say("Panne", "Repair"))}
        <div><dt>${say("Départ", "Departure")}</dt><dd>${say("Clés récupérées et maison contrôlée.", "Keys collected and home checked.")}</dd></div>
      </dl>
      <div class="postscript">
        <picture aria-hidden="true"><source srcset="/images/histoire-06-720.avif" type="image/avif">
          <img src="/images/histoire-06-720.webp" loading="lazy" width="720" height="540" decoding="async" alt="">
        </picture>
        <div><p>${say("Scénario du livre. Ce document ne vaut ni devis, ni facture, ni prévision de revenus.", "From the illustrated story. This is neither a quote nor an invoice or an income forecast.")}</p>
        <p>Inastia · Travo, ${say("Corse","Corsica")}<br>+33 6 13 81 25 50<br>contact@inastia.fr</p></div>
      </div>
      <footer><button type="button" class="button" data-print-report>${say("Imprimer ou garder en PDF", "Print or save as PDF")}</button>
      <a href="#calcul">${say("Faire mon calcul", "Use my figures")}</a></footer>
    </div>
  </dialog>`;
}
