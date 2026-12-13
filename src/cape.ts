import type { Locale } from "./content/pages.ts";
import { filmTitle } from "./film.ts";
import { lettering } from "./brand.ts";
import { hospitalityArt } from "./art.ts";
import { arrow, contactPath, motionIcon, path, t } from "./lib.ts";

// The painted coast stays still. A separate light pass adds the sail and the wave crests.
function film(time: "jour" | "nuit"): string {
  const src = `/films/cap-${time}`;
  return `<video aria-hidden="true" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback tabindex="-1">
    <source media="(max-width: 760px)" src="${src}-mobile-av1.mp4" type='video/mp4; codecs="av01.0.01M.08"'>
    <source media="(max-width: 760px)" src="${src}-mobile.mp4" type="video/mp4">
    <source src="${src}-av1.mp4" type='video/mp4; codecs="av01.0.04M.08"'>
    <source src="${src}.mp4" type="video/mp4">
  </video>`;
}

const sun = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2 2m11.6 11.6 2 2M4.2 19.8l2-2M17.8 6.2l2-2"/></svg>`;
const moon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/><path d="M16 3v5m-2.5-2.5h5m1 4v3m-1.5-1.5h3"/></svg>`;

const vertical = "(max-width:760px) and (min-height:750px) and (max-aspect-ratio:1/2)";
const square = "(max-aspect-ratio:4/5) and ((width > 760px) or (height < 750px) or (aspect-ratio > 1/2))";
const layouts: [string, number[]][] = [
  [vertical, [600, 864, 960]],
  [square, [640, 832, 1160]],
  ["(aspect-ratio > 4/5)", [1320, 1672, 1920]],
];
const srcset = (ext: string, widths: number[]) =>
  widths.map(w => `/images/cap-jour-${w}.${ext} ${w}w`).join(", ");
export const capePreload = layouts.map(([media, widths]) =>
  `<link rel="preload" as="image" type="image/avif" media="${media}" imagesrcset="${srcset("avif", widths)}" imagesizes="100vw" fetchpriority="high">`
).join("");
const paintings = layouts.flatMap(([media, widths]) => ["avif", "webp"].map(type =>
  `<source media="${media}" type="image/${type}" srcset="${srcset(type, widths)}" sizes="100vw">`
)).join("");

export function cape(locale: Locale): string {
  const service = t(locale, "Conciergerie familiale en Corse", "Family-run property care in Corsica");
  // Print the same masthead on both layers, so its ink follows the iris at
  // every pixel. Only one heading and description enter the accessibility tree.
  const scene = t(locale, "Deux cafés et une clé au ruban rouge sur une terrasse. Au-delà des pins, la tour domine la baie corse peinte à la gouache.", "Coffee for two and a key on a red ribbon on a terrace. Beyond the pines a tower overlooks the Corsican bay, painted in gouache.");
  const imprint = (day: boolean) => `<span class="hero-heading">${service}</span><span class="mark${day ? " hero-accent" : ""}">${lettering}</span>`;
  return `<section class="home-hero hero" data-enter aria-labelledby="home-title">
    <div class="hero-main">
      <div class="hero-copy">
        <div class="theatre">
          <div class="rivage">
            <h1 class="mast" id="home-title" aria-label="Inastia · ${service}">
              <span class="sr-only">Inastia · </span>${imprint(true)}
            </h1>
            <picture>
              ${paintings}
              <img src="/images/cap-jour-1320.webp" fetchpriority="high" alt="${scene}" width="1920" height="819">
            </picture>
            ${film("jour")}
          </div>
          <div class="moonlight" aria-hidden="true">
            <div class="mast">${imprint(false)}</div>
            ${film("nuit")}
          </div>
        </div>
        <span class="flyway" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
      <a class="book-spine" href="${path(locale, "about")}#film">
        <b class="sr-only">${filmTitle(locale)}</b>
        <svg aria-hidden="true" class="motion-icon" viewBox="0 0 40 40"><path d="M16 12v16l13-8z" fill="currentColor"/></svg>
        ${t(locale, "Le film", "Film")} <small>30 s</small>
      </a>
      <div class="cape-controls">
        <fieldset class="daylight">
          <legend class="sr-only">${t(locale, "Lumière du paysage", "Landscape lighting")}</legend>
          <label><input type="radio" class="sr-only" name="light" value="day" checked><span>${sun}${t(locale, "Jour", "Day")}</span></label>
          <label><input type="radio" class="sr-only" name="light" value="night" id="night"><span>${moon}${t(locale, "Nuit", "Night")}</span></label>
        </fieldset>
        <button id="motion-toggle" type="button" aria-pressed="false" aria-label="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-pause="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-play="${t(locale, "Reprendre les animations", "Resume animations")}">${motionIcon}<span class="sr-only">${t(locale, "Animations", "Animations")}</span></button>
      </div>
    </div>
    <div class="hero-bottom">
      <p class="hero-description"><span class="territory-note">${t(locale, "Nous gérons votre location de Ghisonaccia à <span>Porto-Vecchio</span> et répondons aux voyageurs 24&nbsp;h/24, 7&nbsp;j/7.", "From Ghisonaccia to <span>Porto-Vecchio</span>, we manage your rental and look after your guests 24/7.")}</span></p>
      <a class="scroll-cue" href="#histoire"><span class="hero-visual" data-hospitality-scene data-illustration-active="false" aria-hidden="true">${hospitalityArt(locale)}</span>${t(locale, "Suivre la clé", "Follow the key")}${arrow}</a>
      <div class="hero-actions">
        <a class="button" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
        <a class="hero-reassurance" href="#tarifs">${t(locale, "Honoraires de 20 % TTC", "Fees of 20% incl. VAT")}${arrow}</a>
      </div>
    </div>
  </section>`;
}
