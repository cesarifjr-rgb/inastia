import type { Locale } from "./content/pages.ts";
import { filmTitle } from "./film.ts";
import { lettering } from "./brand.ts";
import { hospitalityArt } from "./art.ts";
import { arrow, contactPath, motionIcon, path, t } from "./lib.ts";

// The same 3D camera frames both the AVIF cover and each silent, twenty-second loop.
function film(time: "jour" | "nuit"): string {
  const src = `/films/cap-${time}`;
  return `<video muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback tabindex="-1">
    <source media="(max-width: 760px)" src="${src}-mobile-av1.mp4" type='video/mp4; codecs="av01.0.04M.08"'>
    <source media="(max-width: 760px)" src="${src}-mobile.mp4" type="video/mp4">
    <source src="${src}-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"'>
    <source src="${src}.mp4" type="video/mp4">
  </video>`;
}

const sun = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2 2m11.6 11.6 2 2M4.2 19.8l2-2M17.8 6.2l2-2"/></svg>`;
const moon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/><path d="M16 3v5m-2.5-2.5h5m1 4v3m-1.5-1.5h3"/></svg>`;

const sizes = "(max-width: 760px) 101vw, (max-width: 1023px) 91vw, 76vw";
const srcset = (ext: string) => [960, 1320, 1672].map(w => `/images/cap-jour-${w}.${ext} ${w}w`).join(", ");
export const capePreload = `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset("avif")}" imagesizes="${sizes}" fetchpriority="high">`;

export function cape(locale: Locale): string {
  const service = t(locale, "Conciergerie familiale en Corse", "Family-run property care in Corsica");
  return `<section class="home-hero hero" data-enter aria-labelledby="home-title">
    <div class="hero-main">
      <div class="hero-copy">
        <h1 id="home-title" aria-label="Inastia · ${service}">
          <span class="sr-only">Inastia · </span><span class="hero-heading">${service}</span>
          <span class="hero-accent">${lettering}</span>
        </h1>
        <div class="theatre" role="img" aria-label="${t(locale, "D’un livre ouvert surgit un port corse en papier. Un voilier rouge et blanc se balance au pied de la tour.", "A paper Corsican harbour rises from an open book. A red and white sailboat rocks below the tower.")}">
          <div class="rivage" aria-hidden="true">
            <picture>
              <source type="image/avif" srcset="${srcset("avif")}" sizes="${sizes}">
              <img src="/images/cap-jour-1320.webp" srcset="${srcset("webp")}" sizes="${sizes}" fetchpriority="high" alt="" width="1672" height="941">
            </picture>
            ${film("jour")}
          </div>
          <div class="moonlight" aria-hidden="true">${film("nuit")}</div>
        </div>
        <span class="flyway" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
      <a class="book-spine" href="${path(locale, "about")}#film" aria-label="${t(locale, "Voir le film", "Play film")} · ${filmTitle(locale)} · 30 s">
        <span class="hero-visual" data-hospitality-scene data-illustration-active="false" aria-hidden="true">${hospitalityArt(locale)}</span>
        <b>${filmTitle(locale)}</b>
        <svg aria-hidden="true" class="motion-icon" viewBox="0 0 40 40"><path d="M16 12v16l13-8z" fill="currentColor"/></svg>
        Film · 30 s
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
      <a class="scroll-cue" href="#la-cle"><span aria-hidden="true">${arrow}</span>${t(locale, "Suivre un séjour", "Follow a stay")}</a>
      <div class="hero-actions">
        <a class="button" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
        <a class="hero-reassurance" href="#tarifs">${t(locale, "Honoraires de 20 % TTC", "Fees of 20% incl. VAT")}${arrow}</a>
      </div>
    </div>
  </section>`;
}
