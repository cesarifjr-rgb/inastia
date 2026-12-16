import { ornament } from "./objects.ts";
import { bookplate, lettering } from "./brand.ts";
import type { Locale } from "./content/pages.ts";
import { arrow, contactPath, escape, external, motionIcon, path, t, upwards } from "./lib.ts";
import { googleProfileUrl } from "./reviews.ts";
import { intendanceSlug } from "./content/intendance.ts";
import { partnerMail, partnersSlug } from "./content/partners.ts";
import { firstRentalSlug } from "./content/first-rental.ts";
import { privateConciergeSlug } from "./content/private-concierge.ts";

export const zones = [
  ["Ghisonaccia", "conciergerie-ghisonaccia"],
  ["Solenzara", "conciergerie-location-saisonniere-solenzara"],
  ["Zonza · Pinarello", "conciergerie-airbnb-zonza-pinarello"],
  ["Lecci · Saint-Cyprien", "conciergerie-airbnb-lecci-saint-cyprien"],
  ["Porto-Vecchio", "conciergerie-airbnb-porto-vecchio"],
] as const;

export function header(locale: Locale, slug: string): string {
  const care = slug === intendanceSlug;
  const privateConcierge = slug === privateConciergeSlug;
  const partnership = slug === partnersSlug;
  const audit = slug === "audit-gratuit-potentiel-locatif";
  const cta = slug === "contact" ? t(locale, "Ma demande", "My enquiry") : privateConcierge ? t(locale, "Préparer mon séjour", "Plan my stay") : audit ? t(locale, "Demander mon audit gratuit", "Request my free review") : partnership ? t(locale, "Parlons partenariat", "Let’s work together") : care ? t(locale, "Confier l’intendance de ma maison", "Arrange care for my home") : t(locale, "Parlons de votre logement", "Let’s talk about your property");
  const ctaHref = slug === "contact" ? "#contact-form" : privateConcierge ? "#votre-projet" : partnership ? partnerMail(locale) : contactPath(locale, audit ? "audit" : care ? "intendance" : "gestion");
  const alternate = path(
    locale === "fr" ? "en" : "fr",
    ["privacy", "cgv", "mentions-legales", "404"].includes(slug) ? "" : slug,
  );
  const motionButton =
    slug &&
    !["contact", "privacy", "cgv", "mentions-legales", "404", partnersSlug].includes(slug)
      ? `<button id="motion-toggle" class="header-motion" type="button" aria-pressed="false" aria-label="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-pause="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-play="${t(locale, "Reprendre les animations", "Resume animations")}">${motionIcon}<span class="motion-label">${t(locale, "Animations", "Motion")}</span></button>`
      : "";
  return `<a class="skip-link" href="#main">${t(locale, "Aller au contenu", "Skip to content")}</a>
  ${measurementConsent(locale)}
  <header class="site-header"><div class="header-inner">
    <a class="wordmark" href="${path(locale)}" aria-label="${slug ? "Inastia" : t(locale, "Inastia · Conciergerie familiale en Corse", "Inastia · Family-run property care in Corsica")}">${bookplate}<span>${slug ? lettering : t(locale, "Conciergerie familiale en Corse", "Family-run property care in Corsica")}</span></a>
    <nav class="desktop-nav" aria-label="${t(locale, "Navigation principale", "Main navigation")}">
      <details class="service-menu">
        <summary>${t(locale, "Nos services", "Services")}<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.4"/></svg></summary>
        <div>
          <a href="${path(locale)}#services">${ornament("cle","38px")}${t(locale, "Gestion complète", "Full management")}</a>
          <a href="${path(locale)}#tarifs">${ornament("courrier","38px")}${t(locale, "Honoraires", "Fees")}</a>
          <a href="${path(locale, firstRentalSlug)}">${ornament("reveil","38px")}${t(locale, "Première mise en location", "Your first rental")}</a>
          <a href="${path(locale, intendanceSlug)}" ${care ? 'aria-current="page"' : ""}>${ornament("linge","38px")}${t(locale, "Intendance", "Home care")}</a>
          <a href="${path(locale, "audit-gratuit-potentiel-locatif")}" ${audit ? 'aria-current="page"' : ""}>${ornament("dossier","38px")}${t(locale, "Audit gratuit", "Free property review")}</a>
          <a href="${path(locale)}#histoire">${ornament("photo","38px")}${t(locale, "Le livre et le film", "Story and film")}</a>
          <a href="${path(locale, privateConciergeSlug)}" ${privateConcierge ? 'aria-current="page"' : ""}>${ornament("chef","38px")}${t(locale, "Conciergerie privée", "Private concierge")}</a>
        </div>
      </details>
      <a href="${path(locale)}#la-cle">${t(locale, "Les coulisses", "Behind the scenes")}</a>
      <a href="${path(locale)}#zone">${t(locale, "Le territoire", "Our region")}</a>
      <a href="${path(locale, "about")}" ${slug === "about" ? 'aria-current="page"' : ""}>${t(locale, "L’esprit Inastia", "About Inastia")}</a>
      <a href="${path(locale, partnersSlug)}" ${partnership ? 'aria-current="page"' : ""}>${t(locale, "Partenaires", "Partners")}</a>
    </nav>
    <div class="header-actions">${motionButton}<a class="language-link" href="${alternate}" lang="${locale === "fr" ? "en" : "fr"}" aria-label="${locale === "fr" ? (["privacy", "cgv", "mentions-legales", "404"].includes(slug) ? "EN — Go to the English website" : "EN — View this page in English") : "FR — Voir cette page en français"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.6" ry="9.5"/><path d="M3 12h18"/></svg>${locale === "fr" ? "EN" : "FR"}</a>
      <a class="button button-small header-cta" href="${ctaHref}" aria-label="${cta}">${slug ? cta + arrow : '<span class="sr-only">' + cta + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>'}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${t(locale, "Ouvrir le menu", "Open menu")}" data-open-label="${t(locale, "Ouvrir le menu", "Open menu")}" data-close-label="${t(locale, "Fermer le menu", "Close menu")}"><span></span><span></span></button>
    </div>
  </div>
  <nav id="mobile-menu" class="mobile-menu" aria-label="${t(locale, "Navigation mobile", "Mobile navigation")}" hidden>
    <span class="eyebrow">${t(locale,"Propriétaires","Owners")}</span>
    <a href="${path(locale)}#services">${ornament("cle","38px")}${t(locale, "Gestion complète", "Full management")}</a>
    <a href="${path(locale)}#tarifs">${ornament("courrier","38px")}${t(locale, "Honoraires", "Fees")}</a>
    <a class="button" href="${ctaHref}">${cta}${arrow}</a>
    <a href="${path(locale, firstRentalSlug)}">${ornament("reveil","38px")}${t(locale, "Première mise en location", "Your first rental")}</a>
    <a href="${path(locale, intendanceSlug)}" ${slug === intendanceSlug ? 'aria-current="page"' : ""}>${ornament("linge","38px")}${t(locale, "Intendance", "Home care")}</a>
    <a href="${path(locale, "audit-gratuit-potentiel-locatif")}">${ornament("dossier","38px")}${t(locale, "Audit gratuit", "Free property review")}</a>
    <span class="eyebrow">${t(locale,"Le livre et l’équipe","Book and team")}</span>
    <a href="${path(locale)}#histoire">${ornament("photo","38px")}${t(locale, "Le livre et le film", "Story and film")}</a>
    <a href="${path(locale, "about")}">${ornament("voile","38px")}${t(locale, "L’esprit Inastia", "About Inastia")}</a>
    <a href="${path(locale)}#la-cle">${ornament("appel","38px")}${t(locale, "Les coulisses", "Behind the scenes")}</a>
    <a href="${path(locale)}#zone">${ornament("boussole","38px")}${t(locale, "Le territoire", "Our region")}</a>
    <a href="${path(locale, partnersSlug)}" ${partnership ? 'aria-current="page"' : ""}>${ornament("bouquet","38px")}${t(locale, "Partenaires", "Partners")}</a>
    <span class="eyebrow">${t(locale,"Voyageurs","Guests")}</span>
    <a href="${path(locale, privateConciergeSlug)}" ${privateConcierge ? 'aria-current="page"' : ""}>${ornament("chef","38px")}${t(locale, "Conciergerie privée", "Private concierge")}</a>
    <a class="menu-phone" href="tel:+33613812550">+33 6 13 81 25 50</a>
  </nav></header>`;
}

export function footer(locale: Locale): string {
  return `<footer class="site-footer"><div class="container footer-grid">
    <div class="footer-intro"><a class="wordmark" href="${path(locale)}"><span class="sr-only">Inastia</span>${lettering}</a><p>${t(locale, "L’hospitalité corse.<br>Le soin de votre maison.", "Corsican hospitality.<br>A home in good hands.")}</p><a class="text-link" href="mailto:contact@inastia.fr">contact@inastia.fr</a><a class="text-link" href="tel:+33613812550">+33 6 13 81 25 50</a></div>
    <div><h2 class="footer-heading">${t(locale, "Votre projet", "Your plans")}</h2><ul>
      <li><a href="${path(locale, "gestion-airbnb-corse-du-sud")}">${t(locale, "Gestion complète", "Full management")}</a></li>
      <li><a href="${path(locale, firstRentalSlug)}">${t(locale, "Première mise en location", "Your first rental")}</a></li>
      <li><a href="${path(locale, intendanceSlug)}">${t(locale, "Intendance de résidence", "Second-home care")}</a></li>
      <li><a href="${path(locale, privateConciergeSlug)}">${t(locale, "Conciergerie privée", "Private concierge")}</a></li>
      <li><a href="${path(locale, "audit-gratuit-potentiel-locatif")}">${t(locale, "Audit gratuit", "Free property review")}</a></li>
    </ul></div>
    <div><h2 class="footer-heading">${t(locale, "Notre territoire", "Our region")}</h2><ul>${zones.map(([name, slug]) => `<li><a href="${path(locale, slug)}">${name}</a></li>`).join("")}</ul></div>
    <div><h2 class="footer-heading">Inastia</h2><ul><li><a href="${path(locale, "about")}">${t(locale, "Notre histoire", "Our story")}</a></li><li><a href="${path(locale, partnersSlug)}">${t(locale, "Devenir partenaire", "Become a partner")}</a></li><li><a href="${path(locale, "contact")}">Contact</a></li><li><a href="${googleProfileUrl}" target="_blank" rel="noopener noreferrer">${t(locale, "Lire les avis Google", "Read our Google reviews")} <span class="sr-only">${t(locale, "(nouvel onglet)", "(new tab)")}</span>${external}</a></li><li><a href="https://g.page/r/CZVJJeGqvKOtEBM/review" target="_blank" rel="noopener noreferrer">${t(locale, "Donner un avis Google", "Leave a Google review")} <span class="sr-only">${t(locale, "(nouvel onglet)", "(new tab)")}</span>${external}</a></li></ul></div>
  </div><div class="container footer-bottom"><span>© ${new Date().getFullYear()} Inastia</span><nav aria-label="${t(locale, "Informations légales", "Legal information in French")}"><a href="/mentions-legales" lang="fr">${t(locale, "Mentions légales", "Legal notice (FR)")}</a><a href="/privacy" lang="fr">${t(locale, "Confidentialité", "Privacy (FR)")}</a><a href="/cgv" lang="fr">${t(locale, "CGV", "Terms (FR)")}</a><button id="ads-consent-settings" type="button" hidden>${t(locale, "Gérer les cookies", "Cookie settings")}</button></nav><a href="#main">${bookplate}${t(locale, "Retour en haut", "Back to top")} ${upwards}</a></div></footer>`;
}

function measurementConsent(locale: Locale): string {
  return `<section id="ads-consent" data-measurement="/src/form-events.ts" class="ads-consent" role="region" aria-labelledby="ads-consent-title" tabindex="-1" hidden>
    <h2 class="sr-only" id="ads-consent-title">${t(locale, "Vos choix de cookies", "Your cookie choices")}</h2>
    <p>${t(locale, "Avec votre accord, nos cookies mesurent les visites et l’efficacité de nos annonces.", "With your permission, cookies measure visits and the performance of our ads.")}</p>
    <div class="ads-consent-actions"><button type="button" data-ads-choice="reject">${t(locale, "Tout refuser", "Reject all")}</button><button type="button" data-ads-choice="accept">${t(locale, "Tout accepter", "Accept all")}</button></div>
    <details class="consent-preferences"><summary>${t(locale, "Personnaliser", "Customise")}</summary>
      <p>${t(locale, "Vous pouvez refuser les cookies et continuer votre visite. Google Analytics mesure les pages consultées et l’utilisation du formulaire. Google Ads relie les demandes et leurs suites à nos annonces. Google reçoit des données de navigation et des identifiants, jamais les coordonnées ni le message de votre formulaire. Vous pouvez choisir séparément ces deux usages, ou tout refuser.", "You can still use the site if you decline. Google Analytics measures page visits and form usage. Google Ads links enquiries and their outcomes to our ads. Google receives browsing data and identifiers, never contact details or the message from your form. You can choose each purpose separately or reject both.")} <a href="/privacy#mesure" lang="fr">${t(locale, "En savoir plus", "Learn more (French)")}</a>.</p>
      <label><input id="consent-analytics" type="checkbox"><span>${t(locale, "Statistiques de visite — Google Analytics", "Visit statistics — Google Analytics")}</span></label>
      <label><input id="consent-advertising" type="checkbox"><span>${t(locale, "Mesure des annonces — Google Ads", "Advertising measurement — Google Ads")}</span></label>
      <div class="ads-consent-actions"><button type="button" data-ads-choice="save">${t(locale, "Enregistrer mes choix", "Save my choices")}</button></div>
      <p class="consent-retention">${t(locale, "Choix conservés 6 mois, modifiables à tout moment via « Gérer les cookies » en bas de page.", "Choices saved for 6 months. Change them at any time through ‘Cookie settings’ in the footer.")}</p>
    </details>
  </section>`;
}

export function visitSheet(locale: Locale): string {
  const name = locale === "fr" ? "inastia-premiere-visite" : "inastia-first-visit";
  return `<a href="/documents/${name}.pdf" download class="text-link">${t(locale,"Ma fiche de visite (PDF)","My visit checklist (PDF)")}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg></a>`;
}

export function contactCallout(locale: Locale, intent: "audit" | "gestion" = "gestion", epilogue = false): string {
  const audit = intent === "audit";
  const sizes = "(max-width: 760px) 180vw, (max-width:1440px) 97vw, 1390px";
  const files = (format: string, light: string) => [880,1440,2400].map(w => `/images/dernier-${light}${w}.${format} ${w}w`).join(", ");
  const plate = (light = "") => `<picture><source type="image/avif" srcset="${files("avif", light)}" sizes="${sizes}">
            <img width="1440" height="576" src="/images/dernier-${light}1440.webp" srcset="${files("webp", light)}" sizes="${sizes}" loading="lazy" decoding="async" alt="">
          </picture>`;
  return `<section class="contact-callout${epilogue ? " ending" : ""}" id="contact">
    <div class="container callout-inner">
      <div>
        <h2>${audit
          ? t(locale, "Par où <em>commencer ?</em>", "Where <em>to begin?</em>")
          : epilogue ? t(locale, "On fait le tour <em>ensemble ?</em>", "Shall we <em>take a look?</em>") : t(locale, "Et si on parlait de votre maison ?", "Let’s talk about your home.")}</h2>
      </div>
      <div class="callout-action">
        <p>${audit
          ? t(locale, "Indiquez vos disponibilités. Nous vous rappelons sous 24 h, à un moment qui vous convient, pour un premier échange sur votre projet.", "Let us know when you’re free. We’ll call within 24 hours at a time that suits you for an initial conversation.")
          : epilogue
            ? t(locale, "Dites-nous où se trouve votre logement. Avant la visite, faisons le point sur vos projets et vos réservations en cours.", "Tell us where your home is. Before the visit, let’s talk about your plans and any confirmed bookings.")
            : t(locale, "Indiquez sa commune et son quartier. Nous vérifions avec vous les conditions d’accueil et les coûts à prévoir avant toute décision.", "Tell us the town and neighbourhood. We’ll go over how to welcome your guests and what it would cost before you decide.")}</p>
        <a class="button button-cream" href="${contactPath(locale, intent)}">${audit ? t(locale, "Demander mon audit gratuit", "Request my free review") : t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
        <div class="direct-links">
          <a class="callout-phone" href="tel:+33613812550">+33 6 13 81 25 50</a>
          ${audit ? "" : `<a class="callout-phone" href="${path(locale, "audit-gratuit-potentiel-locatif")}">${t(locale, "Découvrir l’audit gratuit", "Explore the free review")}</a>`}
        </div>
      </div>
      <label class="binding">
        <input id="unfold" type="checkbox"${epilogue ? " checked" : ""} aria-describedby="epilogue">
        <span class="volume" aria-hidden="true">
          ${plate()}${epilogue ? plate('soir-') : ''}
          <span class="leaves"></span>
        </span>
        <span class="book-action">
          ${bookplate}
          <span>${t(locale,"Ouvrir le livre","Open the book")}</span><span>${t(locale,"Fermer le livre","Close the book")}</span>
        </span>
      </label>
      <span class="sr-only" id="epilogue">${t(locale,"Sur la dernière page, la clé au ruban rouge et deux cafés attendent sur la terrasse, face à la baie.", "On the last page, a key with a red ribbon and two coffees sit on the terrace overlooking the bay.")}</span>
    </div>
  </section>`;
}

export function faq(
  locale: Locale,
  items: { question: string; answer: string; id?: string; topic?: string; sheet?: boolean; link?: readonly [string, string] }[],
  intent?: "audit" | "gestion" | "intendance",
): string {
  const question = ({ question, answer, id, topic, sheet, link }: typeof items[number]) =>
    `${topic ? `<h3 class="eyebrow">${topic}</h3>` : ""}<details${id ? ` id="${escape(id)}"` : ""}><summary>${escape(locale === "fr" ? question.replace(/ (\?|%)/g, " $1") : question)}<span aria-hidden="true">+</span></summary><div class="faq-answer"><p>${escape(answer)}</p>${sheet ? visitSheet(locale) : ""}${link ? `<a class="text-link" href="${link[0]}">${link[1]}${arrow}</a>` : ""}</div></details>`;
  const front = 5;
  const extra = items.length <= 7 || items[0]?.topic ? "" : `<details class="more-faq"><summary>${t(locale, "Les autres questions", "More questions")}<span aria-hidden="true">+</span></summary>${items.slice(front).map(question).join("")}</details>`;
  return `<section class="section faq-section" id="faq"><div class="container faq-grid"><div><h2>${t(locale, "Vos questions.", "Your questions.")}</h2><a class="text-link" href="${contactPath(locale, intent)}">${t(locale, "Une autre question ? Échangeons.", "Another question? Let’s talk.")}${arrow}</a><a class="text-link" href="/cgv" lang="fr">${t(locale, "Lire les conditions générales", "Read the terms (French)")}${arrow}</a></div><div class="faq-list${items[0]?.topic ? " subjects" : ""}">${(extra ? items.slice(0,front) : items).map(question).join("")}${extra}</div></div></section>`;
}
