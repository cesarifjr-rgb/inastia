import type { Locale } from "./content/pages.ts";
import { ornament } from "./objects.ts";
import { t, arrow } from "./lib.ts";

export function serviceNotes(locale: Locale): string {
  const copy = (fr: string, en: string) => t(locale, fr, en);
  const notes = [
    ["listing", "cle", copy("Inastia organise", "We organise"), copy(
      "Photos pro, annonce sur Airbnb, Booking et Abritel, prix, réservations et clés. Nous répondons aux voyageurs 24 h/24, 7 j/7.",
      "Professional photos, listings on Airbnb, Booking.com and Abritel, pricing, bookings and keys. We answer guests 24/7.",
    )],
    ["guests", "linge", copy("Le voyageur règle", "Guests pay for"), copy(
      "Le ménage, le linge et les consommables, à part. Les 20 % incluent la coordination et le contrôle des pièces, photos à l’appui.",
      "Cleaning, linen and supplies, charged separately. The 20% includes coordination and a photographic check of each room.",
    )],
    ["home", "dossier", copy("Vous validez", "You approve"), copy(
      "Les achats et réparations à votre charge. Nous suivons les interventions et les dossiers de dommages auprès des plateformes et des assureurs.",
      "Purchases and repairs at your expense. We follow up on the work and handle damage claims with the platforms and insurers.",
    )],
  ] as const;
  return `<div class="management-art-copy">${notes.map(([name, icon, title, body]) =>
    `<div data-management-copy="${name}">${ornament(icon, "72px")}<h3>${title}</h3><p>${body}</p></div>`,
  ).join("")}</div>`;
}

function linkedNotes(locale: Locale): string {
  return `<div class="management-art-copy">
      <div data-management-copy="listing">${ornament("photo", "72px")}<h3>${t(locale, "Des photos à l’annonce", "From photos to listing")}</h3><p>${t(locale, "Nous organisons les photos professionnelles, rédigeons l’annonce et la publions sur Airbnb, Booking et Abritel. Nous ajustons les prix selon la demande.", "We arrange professional photography, write your listing and publish it on Airbnb, Booking.com and Abritel. We adjust prices to demand.")}</p><a class="text-link" href="#section-1">${t(locale,"L’annonce","The listing")}${arrow}</a></div>
      <div data-management-copy="guests">${ornament("cle", "72px")}<h3>${t(locale, "Des réservations aux clés", "From booking to check-in")}</h3><p>${t(locale, "Nous gérons les réservations, le calendrier, les messages et la remise des clés. Les voyageurs nous joignent 24 h/24, 7 j/7.", "We manage bookings, calendars, messages and keys. Guests can reach us 24/7.")}</p><a class="text-link" href="#section-5">${t(locale,"La remise des clés","Handing over keys")}${arrow}</a></div>
      <div data-management-copy="home">${ornament("linge", "72px")}<h3>${t(locale, "Veiller sur votre maison", "Looking after your home")}</h3><p>${t(locale, "Nous organisons le ménage, faisons les lits et contrôlons chaque pièce, photos à l’appui. Avec votre accord, nous organisons les réparations. En cas de dégât, nous suivons le dossier auprès des plateformes et des assureurs.", "We arrange cleaning and fresh linen, make the beds and photograph each room as we check it. We arrange repairs with your approval. We follow up on damage claims with platforms and insurers.")}</p><a class="text-link" href="#section-3">${t(locale,"Le ménage et le linge","Cleaning and linen")}${arrow}</a></div>
    </div>`;
}

export function managementArt(locale: Locale): string {
  const id = `management-art-${locale}`;
  const image = "/images/inastia-family-pool-welcome";
  const sizes = "(min-width: 1440px) 740px, (min-width: 761px) calc(60vw - 77px), (min-width: 640px) 580px, calc(100vw - 48px)";
  return `<section class="section management-art-section" id="gestion-au-quotidien"><div class="container"><div class="management-art" data-management-art>
    <div class="management-art-heading"><h2>${t(locale, "Qui fait <em>quoi&nbsp;?</em>", "Who does <em>what?</em>")}</h2></div>
    <fieldset class="management-art-controls"><legend>${t(locale, "Les trois volets de la gestion complète", "Three parts of full management")}</legend>
      <label><input type="radio" name="${id}" value="listing" checked><span>${t(locale, "Annonce", "Listing")}</span></label>
      <label><input type="radio" name="${id}" value="guests"><span>${t(locale, "Voyageurs", "Guests")}</span></label>
      <label><input type="radio" name="${id}" value="home"><span>${t(locale, "Maison", "Home")}</span></label>
    </fieldset>
    <figure class="management-art-figure"><div class="management-art-scene" aria-hidden="true"><picture class="management-art-welcome"><source type="image/avif" srcset="${image}-480.avif 480w, ${image}-720.avif 720w, ${image}-960.avif 960w, ${image}-1400.avif 1400w" sizes="${sizes}"><img src="${image}-960.webp" srcset="${image}-480.webp 480w, ${image}-720.webp 720w, ${image}-960.webp 960w, ${image}-1400.webp 1400w" sizes="${sizes}" width="1402" height="1122" alt="" loading="lazy" decoding="async"></picture><svg class="management-art-diagrams" viewBox="0 0 640 510" fill="none" focusable="false" aria-hidden="true">
      <g class="management-art-zone management-art-zone-listing management-art-diagram" data-management-diagram="listing" transform="translate(8 -37) scale(.42)">
        <rect x="47" y="151" width="132" height="142" rx="16" fill="#17455b" opacity=".1"/>
        <rect x="42" y="144" width="132" height="142" rx="16" fill="#fffaf3" stroke="#fff1d1" stroke-width="2"/>
        <path d="M58 144h100a16 16 0 0 1 16 16v20H42v-20a16 16 0 0 1 16-16Z" fill="#ffc765"/>
        <path d="M76 135v20m64-20v20" stroke="#102e80" stroke-width="5" stroke-linecap="round"/>
        <g fill="#dbe9f5"><rect x="61" y="198" width="19" height="19" rx="4"/><rect x="95" y="198" width="19" height="19" rx="4"/><rect x="129" y="198" width="19" height="19" rx="4"/><rect x="61" y="232" width="19" height="19" rx="4"/><rect x="95" y="232" width="19" height="19" rx="4"/><rect x="129" y="232" width="19" height="19" rx="4"/></g>
        <g class="management-diagram-motion management-calendar-marker" data-management-motion="listing"><rect x="61" y="198" width="19" height="19" rx="4" fill="#102e80"/><path d="m65 207 4 4 7-8" stroke="#fffaf3" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g>
      </g>
      <g class="management-art-zone management-art-zone-guests management-art-diagram" data-management-diagram="guests" transform="translate(337 -28) scale(.45)">
        <path d="M469 119h105a13 13 0 0 1 13 13v42a13 13 0 0 1-13 13h-67l-23 18v-18h-15a13 13 0 0 1-13-13v-42a13 13 0 0 1 13-13Z" fill="#17455b" opacity=".1" transform="translate(4 6)"/>
        <path d="M469 119h105a13 13 0 0 1 13 13v42a13 13 0 0 1-13 13h-67l-23 18v-18h-15a13 13 0 0 1-13-13v-42a13 13 0 0 1 13-13Z" fill="#fffaf3" stroke="#fff1d1" stroke-width="2"/>
        <path d="M476 141h66m-66 16h43" stroke="#bc432b" stroke-width="5" stroke-linecap="round"/>
        <g class="management-diagram-motion management-guest-reply" data-management-motion="guests"><path d="M496 208h91a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-10v16l-23-16h-58a12 12 0 0 1-12-12v-30a12 12 0 0 1 12-12Z" fill="#102e80"/><g fill="#f8f3e9"><circle cx="518" cy="235" r="4"/><circle cx="542" cy="235" r="4"/><circle cx="566" cy="235" r="4"/></g></g>
      </g>
      <g class="management-art-zone management-art-zone-home management-art-diagram" data-management-diagram="home" transform="translate(-3 280) scale(.43)">
        <rect x="72" y="346" width="137" height="126" rx="14" fill="#17455b" opacity=".1"/>
        <rect x="67" y="340" width="137" height="126" rx="14" fill="#fffaf3" stroke="#fff1d1" stroke-width="2"/>
        <rect x="107" y="331" width="57" height="18" rx="7" fill="#d8b88b"/>
        <g stroke="#bc432b" stroke-width="3" stroke-linecap="round"><path d="M119 373h61m-61 29h49m-49 29h57"/><rect x="85" y="366" width="16" height="16" rx="4"/><rect x="85" y="395" width="16" height="16" rx="4"/><rect x="85" y="424" width="16" height="16" rx="4"/></g>
        <g class="management-diagram-motion management-home-check" data-management-motion="home"><circle cx="195" cy="439" r="24" fill="#102e80"/><path d="m183 439 8 8 15-17" stroke="#fffaf3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      </g>
    </svg></div></figure>
    ${linkedNotes(locale)}
  </div></div></section>`;
}
