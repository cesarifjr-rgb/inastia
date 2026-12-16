import { arrivalNote, teamNote } from "./notebook.ts";
import { filmSpread } from "./film.ts";
import { ornament, vignette, serviceObjects } from "./objects.ts";
import { readFileSync } from "node:fs";
import type { Locale, PageContent } from "./content/pages.ts";
import { managementHandoverContent } from "./content/pages.ts";
import { header, footer, contactCallout, faq, zones, visitSheet } from "./components.ts";
import { arrow, contactPath, escape, path, t } from "./lib.ts";
import { capePreload } from "./cape.ts";
import { chapterArt, landmark } from "./postcards.ts";
import { managementArt } from "./management-art.ts";
import { pricing } from "./pricing.ts";
import { intendancePlans } from "./content/intendance.ts";

// The receiving page needs to opt in before its first paint, even when its
// stylesheet or module is still in transit. Only coastal routes include this.
const passage = `<style>${readFileSync("src/passage.css", "utf8")}</style>`;

export interface DocumentOptions {
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  content: string;
  noindex?: boolean;
  translated?: boolean;
}

export function document(options: DocumentOptions): string {
  const {
    locale,
    slug,
    title,
    description,
    content,
    noindex = false,
    translated = true,
  } = options;
  const url = `https://inastia.fr${path(locale, slug)}`;
  const share = `https://inastia.fr/images/inastia-share${locale === "en" ? "-en" : ""}.png?v=estampe`;
  const pageStyles: Record<string, string[]> = {
    about: ["article", "film"],
    "": ["guestbook", "home", "album", "start", "key", "pricing", "takeaway"],
    "gestion-airbnb-corse-du-sud": ["article", "management", "management-art", "pricing", "pricing-detail", "takeaway"],
    "intendance-residence-secondaire-corse": ["intendance"],
    partenaires: ["partners"],
    contact: ["form"],
    "premiere-mise-en-location-corse": ["first-rental","takeaway"],
    "conciergerie-privee-corse": ["private-concierge"],
  };
  const coastalPage = slug === "" || zones.some(([,area]) => area === slug);
  const hasClosing = coastalPage || ["about","audit-gratuit-potentiel-locatif","gestion-airbnb-corse-du-sud"].includes(slug);
  const styles = ["common", ...(hasClosing ? ["closing"] : []), ...(pageStyles[slug] ?? ["article"]), ...(slug && !["cgv","privacy","mentions-legales"].includes(slug) ? ["opening"] : [])]
    .map((name) => `<link rel="stylesheet" href="/src/${name}.css">`).join("");
  // Static module entries let Vite preload each page's dependencies without a runtime import waterfall.
  const pageScripts: Record<string, string> = {
    "": "entries/home",
    "gestion-airbnb-corse-du-sud": "entries/management",
    contact: "entries/contact",
    about: "entries/about",
    "intendance-residence-secondaire-corse": "entries/owners",
    partenaires: "entries/partners",
    "premiere-mise-en-location-corse": "entries/first-rental",
  };
  const defaultScript = hasClosing ? "entries/owners" : "client";
  const script = `/src/${pageScripts[slug] ?? defaultScript}.ts`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Inastia",
    url: "https://inastia.fr",
    telephone: "+33613812550",
    email: "contact@inastia.fr",
    logo: "https://inastia.fr/logo-brand.png",
    areaServed: zones.map(([name]) => name),
    description:
      "Conciergerie familiale : gestion de locations saisonnières et intendance de résidences secondaires sur la côte orientale de la Corse, de Ghisonaccia à Porto-Vecchio.",
  };
  return `<!doctype html><html lang="${locale}" data-type="service" data-page="${slug || "home"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${coastalPage ? passage : ""}<meta name="page-type" content="service"><meta name="site-kind" content="other"><meta name="theme-color" content="${slug ? "#fcf8ef" : "#c6e3f9"}"><meta name="google-site-verification" content="4E9Qh_lOcgiqFY61I8s-oKAleTuYG3o4sMJiYvTf8v4"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="robots" content="${noindex ? "noindex, follow" : "index, follow"}"><link rel="canonical" href="${url}">${translated && !noindex ? `<link rel="alternate" hreflang="fr" href="https://inastia.fr/${slug}"><link rel="alternate" hreflang="en" href="https://inastia.fr/en/${slug}"><link rel="alternate" hreflang="x-default" href="https://inastia.fr/${slug}">` : ""}<meta property="og:type" content="website"><meta property="og:site_name" content="Inastia"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}"><meta property="og:locale" content="${locale === "fr" ? "fr_FR" : "en_GB"}"><meta property="og:image" content="${share}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${t(locale, "Inastia, conciergerie en Corse", "Inastia, property care in Corsica")}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${share}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">${slug ? "" : capePreload}<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/instrument.woff2" as="font" type="font/woff2" crossorigin><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>${styles}<script type="module" src="${script}"></script></head><body>${header(locale, slug)}<main id="main" tabindex="-1">${content}</main>${footer(locale)}</body></html>`;
}

export function secondary(locale: Locale, page: PageContent): string {
  const intent = page.kind === "audit" ? "audit" : "gestion";
  const handover = page.kind === "service" ? managementHandoverContent[locale] : null;
  const handoverSection = handover ? `<section class="section management-handover" id="reprise-gestion" aria-labelledby="handover-title" tabindex="-1"><div class="container">
    <p class="eyebrow">${escape(handover.eyebrow)}</p>
    <h2 id="handover-title">${escape(handover.title)}</h2>
    <p class="management-handover-intro">${escape(handover.intro)}</p>
    <ol class="management-handover-steps" role="list">${handover.steps.map((step, index) => `<li><span class="management-handover-number" aria-hidden="true">0${index + 1}</span><h3>${escape(step.title)}</h3><p>${escape(step.text)}</p></li>`).join("")}</ol>
    <div class="management-handover-footer"><p>${escape(handover.note)}</p><a class="button" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a></div>
  </div></section>` : "";
  const ownerLanding = page.kind === "location";
  const feeNote = ownerLanding || page.kind === "service" ? `<p class="summary-note${page.kind === "service" ? " management-fee-note" : ""}">${t(locale, "Gestion complète : 20 % TTC des nuitées avant frais de plateforme, hors ménage, linge et taxe de séjour.", "Full management: 20% including VAT of accommodation charges before platform fees, excluding cleaning, linen and tourist tax.")} <a href="${path(locale, "gestion-airbnb-corse-du-sud")}#tarifs">${t(locale, "Voir le détail du tarif", "See pricing details")}</a></p>` : "";
  const localJourneyLinks = `<a href="${path(locale, "gestion-airbnb-corse-du-sud")}">${t(locale, "Les prestations de gestion complète", "Full management services")}</a><a href="${path(locale, "premiere-mise-en-location-corse")}">${t(locale, "Préparer ma première location", "Preparing my first rental")}</a><a href="${path(locale, "gestion-airbnb-corse-du-sud")}#reprise-gestion">${t(locale, "Changer de conciergerie ou déléguer une location existante", "Changing managers or handing over an existing rental")}</a>`;
  const summaryTitle = page.kind === "audit"
    ? t(locale, "Un rappel sous 24 h, selon votre convenance.", "A callback within 24 hours, at a time that suits you.")
    : t(locale, "La gestion complète.", "Full rental management.");
  const summaryItems = page.kind === "audit"
    ? [t(locale, "Une première analyse qualitative", "An initial qualitative review"), t(locale, "Les améliorations à prioriser", "The improvements to prioritise"), t(locale, "Les conditions d’une prise en charge possible", "Conditions for possible management")]
    : [t(locale, "Annonces, prix et réservations", "Listings, pricing and bookings"), t(locale, "Voyageurs et assistance 24 h/24, 7 j/7", "Guests and 24/7 assistance"), t(locale, "Ménage, linge et suivi de votre maison", "Cleaning, linen and care for your home")];
  const summaryNote = page.kind === "audit"
    ? t(locale, "Gratuit, même sans annonce existante. Cette analyse ne constitue pas une prévision de revenus.", "Free, even without an existing listing. This review is not a rental income forecast.")
    : t(locale, "Le périmètre, la durée et les frais sont précisés avant le démarrage.", "Scope, duration and costs are specified before work begins.");
  const sectionIntro = page.kind === "service"
    ? `<div class="management-services-intro"><p class="eyebrow">${t(locale, "Les sept prestations", "Our seven services")}</p><h2>${t(locale, "Derrière les<br><em>20 % TTC.</em>", "Inside the<br><em>20% fee.</em>")}</h2><p>${t(locale, "La visite sert à relever les accès, les équipements et les consignes. Nous vous remettons un devis. Le contrat précise nos missions, les frais et la date à laquelle nous prenons le relais.", "At the visit we check access, equipment and your instructions. We give you a quote. The agreement sets out our tasks, the costs and when we take over.")}</p><a class="text-link" href="#tarifs">${t(locale, "Voir les honoraires", "See management fees")}${arrow}</a><div>${visitSheet(locale)}</div></div>`
    : `<nav class="page-aside" aria-label="${t(locale, "Dans cette page", "On this page")}"><p class="eyebrow">${t(locale, "L’essentiel", "At a glance")}</p>${page.sections.map((section, index) => `<a href="#section-${index + 1}"><span aria-hidden="true">0${index+1}</span>${escape(section.title)}</a>`).join("")}${ownerLanding ? landmark(locale,page) : ornament(page.kind === "audit" ? "dossier" : "appel","(max-width:899px) 72px, 190px")}</nav>`;
  const sections = page.sections.map((section, index) => {
    const body = `<p>${escape(section.text)}</p>${section.items?.length ? `<ul>${section.items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>` : ""}`;
    return page.kind === "service"
      ? `<details class="management-service" id="section-${index + 1}"><summary><span class="management-service-number" aria-hidden="true">${ornament(serviceObjects[index]!)}<span>0${index + 1}</span></span><span class="management-service-copy"><span class="management-service-title">${escape(section.title)}</span><span class="management-service-summary">${escape(section.summary ?? "")}</span></span><span class="management-service-toggle" aria-hidden="true"></span></summary><div class="management-service-content">${body}</div></details>`
      : `<section class="editorial-section" data-reveal id="section-${index + 1}"><h2><span aria-hidden="true">0${index+1}</span>${escape(section.title)}</h2>${body}</section>`;
  }).join("");
  return `<section class="page-hero opening"><div class="page-hero-copy"><nav class="breadcrumb" aria-label="${t(locale, "Fil d’Ariane", "Breadcrumb")}"><a href="${path(locale)}">${t(locale, "Accueil", "Home")}</a><span aria-hidden="true">/</span><span>${escape(page.eyebrow)}</span></nav><p class="eyebrow">${escape(page.eyebrow)}</p><h1>${escape(page.heading)} <em>${escape(page.accent)}</em></h1><p class="lead">${escape(page.intro)}</p><a class="button" href="${contactPath(locale, intent)}">${intent === "audit" ? t(locale, "Demander mon audit gratuit", "Request my free review") : t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>${feeNote}${handover ? `<p class="management-handover-jump"><a class="text-link" href="#reprise-gestion">${escape(handover.title)}${arrow}</a></p>` : ""}</div>${chapterArt(locale, page)}</section>
    ${page.kind === "about" ? teamNote(locale) + filmSpread(locale) : ""}
    ${ownerLanding ? arrivalNote(locale,page.slug) : page.kind === "about" ? "" : `<aside class="page-summary container"><h2>${summaryTitle}</h2><ul class="summary-list">${summaryItems.map((item) => `<li>${escape(item)}</li>`).join("")}</ul><p class="summary-note">${summaryNote}</p></aside>`}
  ${page.kind === "service" ? managementArt(locale) : ""}<section class="section"><div class="container page-sections${page.kind === "service" ? " management-services" : ""}">${sectionIntro}<div>${sections}<nav class="related-links" aria-label="${t(locale, "À découvrir aussi", "Explore more")}">${page.kind === "location" ? localJourneyLinks : zones.map(([name, slug]) => `<a href="${path(locale, slug)}">${name}</a>`).join("")}</nav></div></div></section>${handoverSection}${page.kind === "service" ? pricing(locale) : ""}${faq(locale, page.faq, intent)}${contactCallout(locale, intent)}`;
}

export function legal(slug: string): string {
  const title =
    {
      "mentions-legales": "Mentions légales",
      privacy: "Politique de confidentialité",
      cgv: "Conditions générales de vente",
    }[slug] ?? "Informations légales";
  const content = readFileSync(`src/content/legal/${slug}.html`, "utf8");
  return `<div class="container"><article class="legal-layout"><nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><span>Informations légales</span></nav><p class="eyebrow">INASTIA — INFORMATIONS LÉGALES</p><h1>${title}</h1><div class="legal-content">${content}</div></article></div>`;
}

export function contact(locale: Locale): string {
  const field = (
    name: string,
    label: string,
    type = "text",
    required = false,
    autocomplete = "",
    full = false,
    maxlength = 100,
  ): string =>
    `<div class="field ${full ? "field-full" : ""}" ${name === "listingUrl" ? "data-rental-field" : ""}><label for="${name}">${label}${required ? " *" : ""}</label><input id="${name}" name="${name}" type="${type}" ${required ? "required" : ""} ${autocomplete ? `autocomplete="${autocomplete}"` : ""} maxlength="${maxlength}"></div>`;
  const postmark = `<svg class="letter-seal" aria-hidden="true" focusable="false" viewBox="0 0 162 106" fill="none" stroke="currentColor">
    <g stroke-width="2.2" stroke-linecap="round">
      <path d="M1 30 Q18 18 42 30 T89 30 M1 42 Q18 30 42 42 T83 42 M1 54 Q18 42 42 54 T80 54 M1 66 Q18 54 42 66 T82 66 M1 78 Q18 66 42 78 T87 78"/>
      <circle cx="109" cy="53" r="48" stroke-width="3"/><circle cx="109" cy="53" r="43" stroke-dasharray="3 4"/>
      <path d="M76 37H142 M76 67H142"/>
    </g>
    <g font-size="15" font-weight="680" text-anchor="middle" stroke="none" fill="currentColor">
      <text x="109" y="32">TRAVO</text>
      <text x="109" y="60" font-size="20">${t(locale,"CLÉS","KEYS")}</text>
      <text x="109" y="84">${t(locale,"CORSE","CORSICA")}</text>
    </g>
  </svg>`;
  return `<div class="container contact-layout"><div class="contact-intro"><nav class="breadcrumb" aria-label="${t(locale, "Fil d’Ariane", "Breadcrumb")}"><a href="${path(locale)}">${t(locale, "Accueil", "Home")}</a><span aria-hidden="true">/</span><span>Contact</span></nav><h1 id="contact-title">${t(locale, "Parlons de votre maison en Corse", "Let’s talk about your home in Corsica")}</h1><p id="contact-lead" class="lead">${t(locale, "Indiquez la commune et le quartier. Nous vous dirons si nous pouvons prendre soin de votre maison.", "Tell us the town and neighbourhood. We’ll let you know if we can look after your home.")}</p>${vignette(locale,"lettre")}<div class="contact-direct"><a href="tel:+33613812550">+33 6 13 81 25 50</a><a href="mailto:contact@inastia.fr">contact@inastia.fr</a><p>${t(locale, "De Ghisonaccia à Porto-Vecchio.", "From Ghisonaccia to Porto-Vecchio.")}</p></div></div>
  <form id="contact-form" class="contact-form" data-locale="${locale}" data-consent-version="commercial-2026-12-12-v2" method="post" action="/api/contact"><h2 id="contact-form-title">${t(locale, "Présentez-nous votre logement", "Tell us about your property")}</h2><p class="form-note">${t(locale, "Les champs marqués d’un * sont obligatoires.", "Fields marked * are required.")}</p><div class="form-grid">
  <div class="field field-full contact-service-selector"><label for="contact-intent">${t(locale, "Votre besoin", "Your service")} *</label><select id="contact-intent" name="intent" required><option value="">${t(locale, "Choisir votre besoin", "Choose your enquiry")}</option><option value="audit">${t(locale, "Audit gratuit", "Free property review")}</option><option value="gestion">${t(locale, "Gestion locative complète", "Full rental management")}</option><option value="intendance">${t(locale, "Intendance de résidence secondaire", "Second-home care")}</option></select></div></div>
    <div class="field letter"><label for="message">${t(locale, "Votre message (facultatif)", "Your message (optional)")}</label><textarea id="message" name="message" rows="3" maxlength="2000" aria-describedby="message-help"></textarea><p id="message-help" class="field-help">${t(locale, "Une question sur la mise en location, les frais ou une réservation à reprendre ?", "Any questions about getting started, costs or an existing booking?")}</p><div class="letter-tools"><button type="button" id="suggest-plan" hidden><span></span>${postmark}</button><button type="button" id="remove-receipt" hidden>${t(locale,"Retirer le calcul","Remove calculation")}</button></div></div>
  <fieldset class="contact-section"><legend>${t(locale, "Votre logement", "Your property")}</legend><div class="form-grid">
  <div class="intendance-form-fields" data-intendance-fields hidden><div class="field"><label for="intendancePlan">${t(locale, "Formule envisagée (facultatif)", "Preferred plan (optional)")}</label><select id="intendancePlan" name="intendancePlan" disabled><option value="">${t(locale, "À définir ensemble", "To discuss together")}</option>${intendancePlans.map(plan => `<option value="${plan.id}">${plan.name[locale]} — ${plan.monthly} € ${t(locale, "TTC/mois", "incl. VAT/month")}</option>`).join("")}<option value="surmesure">${t(locale, "Sur mesure", "Tailored care")}</option></select></div><div class="field"><label for="surface">${t(locale, "Surface en m² (facultatif)", "Floor area in m² (optional)")}</label><input id="surface" name="surface" type="number" min="1" max="10000" step="0.1" inputmode="decimal" disabled></div><p class="field-full intendance-form-note">${t(locale, "Le premier échange et le devis sont gratuits. La mise en place de 120 € TTC intervient après votre accord. Précisez les dépendances et les accès dans votre message.", "The first conversation and quote are free. The €120 setup fee including VAT applies after your approval. Tell us about outbuildings and access in your message.")}</p></div>
  <div class="field"><label for="propertyType">${t(locale, "Type de logement", "Property type")} *</label><select id="propertyType" name="propertyType" required><option value="">${t(locale, "Choisir", "Select")}</option><option value="Villa">Villa</option><option value="Appartement">${t(locale, "Appartement", "Apartment")}</option><option value="Maison">${t(locale, "Maison", "House")}</option><option value="Autre">${t(locale, "Autre", "Other")}</option></select></div>
  <div class="field"><label for="location">${t(locale,"Commune du logement","Property town")} *</label><input id="location" name="location" list="service-towns" required maxlength="100"><button type="button" id="suggest-town" hidden></button>
  <datalist id="service-towns">${zones.map(([place, page]) => `<option data-page="${page}" value="${place === "Solenzara" ? "Sari-Solenzara" : place.split(" · ")[0]}"></option>`).join("")}</datalist></div>
  <div class="field field-full"><label for="propertyArea">${t(locale, "Quartier, lieu-dit ou adresse du logement", "Property area, neighbourhood or address")} *</label><input id="propertyArea" name="propertyArea" required maxlength="100" aria-describedby="property-area-help"><p id="property-area-help" class="field-help">${t(locale, "Le quartier suffit pour situer la maison.", "The neighbourhood is enough to locate your home.")}</p></div></div></fieldset>
  <details id="contact-project" class="contact-project" open><summary id="contact-project-summary"><span id="contact-project-label">${t(locale, "Votre projet (facultatif)", "Your plans (optional)")}</span><span class="contact-project-toggle" aria-hidden="true">+</span><span id="contact-project-help" class="field-help">${t(locale, "Vous pouvez aussi nous en parler de vive voix.", "We can also discuss this when we speak.")}</span></summary><div class="form-grid">
  <div class="field"><label for="decisionRole">${t(locale, "Votre rôle dans le projet (facultatif)", "Your role in the project (optional)")}</label><select id="decisionRole" name="decisionRole"><option value="">${t(locale, "Choisir", "Select")}</option><option value="proprietaire">${t(locale, "Propriétaire", "Owner")}</option><option value="coproprietaire">${t(locale, "Copropriétaire", "Co-owner")}</option><option value="acquereur">${t(locale, "Acquéreur potentiel", "Prospective buyer")}</option><option value="mandataire">${t(locale, "Mandataire autorisé", "Authorised representative")}</option><option value="autre">${t(locale, "Autre", "Other")}</option></select></div>
  <div class="field" data-rental-field><label for="rentalSituation">${t(locale, "Situation locative (facultatif)", "Rental situation (optional)")}</label><select id="rentalSituation" name="rentalSituation"><option value="">${t(locale, "Choisir", "Select")}</option><option value="reflexion">${t(locale, "Projet encore en réflexion", "Still exploring the project")}</option><option value="premiere">${t(locale, "Première mise en location", "First rental season")}</option><option value="existante">${t(locale, "Location déjà en activité", "Already renting")}</option><option value="changement">${t(locale, "Changement de conciergerie", "Changing management company")}</option></select></div>
  <div class="field"><label for="startTimeline">${t(locale, "Échéance envisagée (facultatif)", "Expected timing (optional)")}</label><select id="startTimeline" name="startTimeline"><option value="">${t(locale, "Choisir", "Select")}</option><option value="desquepossible">${t(locale, "Dès que possible", "As soon as possible")}</option><option value="troismois">${t(locale, "Dans les trois mois", "Within three months")}</option><option value="prochainesaison">${t(locale, "Pour la prochaine saison", "For next season")}</option><option value="adefinir">${t(locale, "À définir ensemble", "To discuss together")}</option></select></div>
  ${field("listingUrl", t(locale, "Lien de l’annonce (facultatif)", "Listing link (optional)"), "url", false, "", true, 500)}
  </div></details>
  <fieldset class="contact-section"><legend>${t(locale, "Vos coordonnées", "Your contact details")}</legend><div class="form-grid contact-identity">
  ${field("firstName", t(locale, "Prénom", "First name"), "text", true, "given-name")}
  ${field("lastName", t(locale, "Nom", "Last name"), "text", true, "family-name")}
  ${field("email", t(locale, "Email", "Email"), "email", true, "email", true, 254)}
  <div id="contact-preference-field" class="field field-full"><label for="contactPreference">${t(locale, "Comment souhaitez-vous être recontacté ?", "How would you like us to reply?")}</label><select id="contactPreference" name="contactPreference" aria-describedby="contact-preference-help"><option value="email">${t(locale, "Par email", "By email")}</option><option value="phone">${t(locale, "Par téléphone", "By phone")}</option></select><p id="contact-preference-help" class="field-help">${t(locale, "Ce choix concerne la réponse à votre demande.", "This choice applies to the reply to your enquiry.")}</p></div>
  ${field("phone", t(locale, "Téléphone (facultatif)", "Phone (optional)"), "tel", false, "tel", true, 30)}</div></fieldset>
  <details class="offers"><summary>${t(locale,"Offres commerciales (facultatif)","Marketing offers (optional)")}<span>${t(locale,"E-mail","Email")}</span><span>${t(locale,"Téléphone","Phone")}</span></summary>
  <fieldset class="contact-consents" aria-describedby="commercial-consent-help"><legend class="sr-only">${t(locale, "Choix commerciaux (facultatifs)", "Marketing preferences (optional)")}</legend><label class="contact-consent" for="marketingEmail"><input type="checkbox" id="marketingEmail" name="marketingEmail"><span>${t(locale, "J’accepte de recevoir par email les offres et relances commerciales d’Inastia concernant la gestion complète de locations.", "I agree to receive Inastia’s offers and marketing follow-ups about full holiday rental management by email.")}</span></label><label class="contact-consent" for="marketingPhone"><input type="checkbox" id="marketingPhone" name="marketingPhone"><span>${t(locale, "J’accepte qu’Inastia m’appelle pendant un an pour me présenter ses offres de gestion complète de locations.", "I agree to receive calls from Inastia for one year about its full holiday rental management offers.")}</span></label><p id="commercial-consent-help" class="field-help">${t(locale, "Ces choix sont facultatifs et indépendants de votre demande. Vous pouvez retirer votre accord à tout moment en écrivant à", "These choices are optional and separate from your enquiry. You can withdraw your consent at any time by emailing")} <a href="mailto:contact@inastia.fr">contact@inastia.fr</a>${t(locale, ". Pour les appels commerciaux, vous pouvez aussi nous le dire pendant l’appel. Le refus de ces offres n’empêche pas le traitement de votre demande ni le rappel d’audit demandé.", ". For marketing calls, you can also tell us during the call. Declining these offers does not prevent us from handling your enquiry or making the audit callback you requested.")}</p></fieldset>
  </details>
  <p class="form-privacy">${t(locale, "Vos informations servent à répondre à votre demande et, uniquement selon vos choix ci-dessus, à vous adresser des offres et relances commerciales.", "We use your details to respond to your enquiry and, only according to your choices above, to send you offers and marketing follow-ups.")} <a href="/privacy" lang="fr">${t(locale, "Politique de confidentialité", "Privacy policy (French)")}</a>.</p><div class="contact-verification"><div id="turnstile-container"></div><div id="form-status" role="status" aria-live="polite" tabindex="-1"></div></div><button class="button" id="submit-contact" type="submit"><span id="submit-contact-label">${t(locale, "Envoyer ma demande", "Send my enquiry")}</span>${arrow}</button><button id="form-reset" type="button" hidden>${t(locale, "Envoyer une autre demande", "Send another enquiry")}</button><noscript><p>${t(locale, "L’envoi sécurisé nécessite JavaScript. Vous pouvez nous écrire à", "Secure submission needs JavaScript. You can email us at")} <a href="mailto:contact@inastia.fr">contact@inastia.fr</a> ${t(locale, "ou nous appeler.", "or call us.")}</p></noscript></form><section class="contact-next-steps" aria-labelledby="contact-next-title"><h2 id="contact-next-title">${t(locale, "Après votre demande", "After your enquiry")}</h2><ol><li>${t(locale, "Notre équipe examine votre commune et vos besoins.", "Our team reviews your town and your needs.")}</li><li>${t(locale, "Nous échangeons sur votre besoin : audit gratuit, gestion complète ou intendance.", "We discuss your enquiry: a free review, full management or home care.")}</li><li>${t(locale, "Nous définissons ensemble les prestations et le devis adaptés à votre logement.", "Together, we define the services and quote suited to your property.")}</li></ol></section></div>`;
}
