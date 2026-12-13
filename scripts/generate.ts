import { sculpture } from "../src/objects.ts";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { pages } from "../src/content/pages.ts";
import type { Locale } from "../src/content/pages.ts";
import { document, secondary, legal, contact } from "../src/templates.ts";
import { home } from "../src/home.ts";
import { intendance } from "../src/intendance.ts";
import { intendanceSlug } from "../src/content/intendance.ts";
import { partners } from "../src/partners.ts";
import { partnersSlug } from "../src/content/partners.ts";
import { firstRental } from "../src/first-rental.ts";
import { firstRentalSlug } from "../src/content/first-rental.ts";
import { privateConcierge } from "../src/private-concierge.ts";
import { privateConciergeSlug } from "../src/content/private-concierge.ts";
import { path, t } from "../src/lib.ts";

// Remove only obsolete generated offer files; Vercel preserves their URLs as redirects.
for (const prefix of ["", "/en"]) {
  for (const slug of ["pack-lancement-airbnb", "menage-airbnb-corse-du-sud"]) {
    await rm(`.generated${prefix}/${slug}.html`, { force: true });
  }
}
const urls: string[] = [];
async function output(
  locale: Locale,
  slug: string,
  title: string,
  description: string,
  content: string,
  translated = true,
  noindex = false,
): Promise<void> {
  const folder = `.generated${locale === "en" ? "/en" : ""}`;
  await mkdir(folder, { recursive: true });
  await writeFile(
    `${folder}/${slug || "index"}.html`,
    document({
      locale,
      slug,
      title,
      description,
      content,
      translated,
      noindex,
    }),
  );
  if (!noindex) urls.push(`https://inastia.fr${path(locale, slug)}`);
}
for (const locale of ["fr", "en"] as const) {
  await output(
    locale,
    "",
    t(
      locale,
      "Conciergerie en Corse : gestion saisonnière | Inastia",
      "Holiday rental management in Corsica | Inastia",
    ),
    t(
      locale,
      "Votre location en Corse gérée de A à Z : annonces, prix, voyageurs, ménage, linge et assistance 24h/24, 7j/7. De Ghisonaccia à Porto-Vecchio.",
      "Complete holiday rental management in Corsica: listings, pricing, guests, cleaning, linen and 24/7 assistance. From Ghisonaccia to Porto-Vecchio.",
    ),
    home(locale),
  );
  for (const page of pages[locale])
    await output(
      locale,
      page.slug,
      page.title,
      page.description,
      secondary(locale, page),
    );
  await output(
    locale,
    intendanceSlug,
    t(locale, "Intendance de résidence secondaire en Corse | Inastia", "Second-home care in Corsica | Inastia"),
    t(locale, "Intendance de votre résidence secondaire en Corse : visites régulières, photos et suivi local. Forfaits dès 89 € TTC/mois, mise en place 120 € TTC.", "Local care for your second home in Corsica: regular visits, property checks and photo reports. Plans from €89/month, plus €120 setup, including VAT."),
    intendance(locale),
  );
  await output(
    locale,
    partnersSlug,
    t(locale, "Partenaires en Corse : recommandation et prestations | Inastia", "Partners in Corsica: referrals and home services | Inastia"),
    t(locale, "Recommander Inastia ou proposer vos prestations : échangeons sur la gestion locative et l’intendance, de Ghisonaccia à Porto-Vecchio. Présentez votre activité.", "Recommend Inastia or offer your services for rental management and second-home care, from Ghisonaccia to Porto-Vecchio. Tell us about your business."),
    partners(locale),
  );
  await output(
    locale,
    firstRentalSlug,
    t(locale, "Première mise en location en Corse | Inastia", "Your first holiday rental in Corsica | Inastia"),
    t(locale, "Préparez votre première location saisonnière en Corse : une checklist de 16 points, des démarches au premier accueil, avec l’accompagnement Inastia.", "Prepare your first holiday rental in Corsica: a 16-point checklist covering formalities, equipment, listings and the first arrival, with support from Inastia."),
    firstRental(locale),
  );
  await output(
    locale,
    "contact",
    t(
      locale,
      "Gestion locative et intendance — Contact | Inastia",
      "Rental management and home care — Contact | Inastia",
    ),
    t(
      locale,
      "Parlons de votre maison en Corse : gestion locative complète ou intendance de résidence secondaire. Présentez votre bien pour préparer une proposition détaillée.",
      "Discuss your home in Corsica: full rental management or second-home care. Tell us about your property to prepare a detailed proposal.",
    ),
    contact(locale),
  );
  await output(
    locale,
    privateConciergeSlug,
    t(locale, "Conciergerie privée pour voyageurs en Corse | Inastia", "Private concierge for guests in Corsica | Inastia"),
    t(locale, "Chef, baby-sitting, massage, bateau et courses pour vos vacances en Corse. Services de conciergerie privée disponibles dès maintenant, sur devis.", "Private chefs, babysitting, massage, boats and groceries for your holiday in Corsica. Private concierge services available now, by quotation."),
    privateConcierge(locale),
  );
}
for (const [slug, title, description] of [
  [
    "mentions-legales",
    "Mentions légales — Inastia",
    "Identité de l’éditeur, hébergement et informations légales du site Inastia, conciergerie de locations saisonnières en Corse.",
  ],
  [
    "privacy",
    "Politique de confidentialité — Inastia",
    "Comment Inastia traite vos données de contact, protège vos informations et vous permet d’exercer vos droits.",
  ],
  [
    "cgv",
    "Conditions générales de vente — Inastia",
    "Conditions générales des prestations de conciergerie Inastia : services, contrat, obligations, tarification et modalités.",
  ],
] as const)
  await output("fr", slug, title, description, legal(slug), false);
await output(
  "fr",
  "404",
  "Page introuvable — Inastia",
  "Cette page n’existe pas ou a changé d’adresse.",
  `<section class="not-found container"><div><p class="eyebrow">Erreur 404</p><h1>Cette page <em>s’est envolée.</em></h1><p>Cette page n’existe pas ou a changé d’adresse.</p><a class="button" href="/">Retour à l’accueil →</a></div>${sculpture("fr","avion")}</section>`,
  false,
  true,
);
await writeFile(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}\n</urlset>\n`,
);
await writeFile(
  "public/robots.txt",
  "User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://inastia.fr/sitemap.xml\n",
);
console.log(`Generated ${urls.length} indexable pages + 404.`);
