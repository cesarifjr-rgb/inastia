import type { Locale } from "./content/pages.ts";
import { lettering } from "./brand.ts";
import { hospitalityArt } from "./art.ts";
import { arrow, contactPath, motionIcon, t } from "./lib.ts";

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

// Anchor the shoreline to the print, independently of the film's course.
// The outlines use a 1000-unit width with y = 0 at the painting's midline.
const coast = (id: string, aspect: number, path: string) =>
  `<clipPath id="${id}" clipPathUnits="objectBoundingBox">
    <path transform="translate(0 .5) scale(.001 ${aspect/1000})" d="${path}"/>
  </clipPath>`;
const shores = `<svg aria-hidden="true" width="0" height="0"><defs>
  ${coast("bay", 2.34375, "M0 -20H1000V0H887V29L874 33 876 38 859 42 866 48 879 45 881 60 864 66 860 77 854 66 849 73 845 68 843 79 830 73 833 83 824 84 820 69 816 66 814 73 806 69 809 77 798 74 801 84 815 90 810 94 791 89 797 103 781 107 785 96 774 102 770 91 764 100 759 95 758 105 745 102 752 115 729 116 724 106 714 112 700 105 698 119 674 124 636 131 580 164H243V88L240 85 236 83 229 85 225 87 219 81 212 80 209 77 201 75 195 77 191 76 188 77 184 71 179 68 176 66 170 66 168 61 166 57 163 56 159 56 155 51 146 49 143 43V0H0Z")}
  ${coast("cove", 1, "M0 -20H1000V0H863V28L842 36 846 47 828 57 831 72 849 65 858 72 865 85 844 99 827 96 824 111 836 120 820 118 817 125 804 130 812 137 810 148 829 135 844 125 838 143 847 155 825 171 822 183 805 191 814 173 800 178 793 164 786 175 780 170 780 182 762 179 780 197 755 202 755 219 720 222 674 203 648 230 570 259H341V145L338 142 332 139 328 138 320 141 317 143 308 134 300 133 293 127 289 125 278 122 273 123 269 125 263 123 260 124 255 117 249 116 245 112 239 111 233 112 229 101 223 94 218 94 213 91 208 93 202 85 193 84 190 77V0H0Z")}
  ${coast("inlet", .8, "M0 -20H1000V0H798L783 39 766 40 772 53 753 69 778 70 789 88 804 76 814 85 800 95 804 113 825 105 818 125 802 127 798 140 784 145 795 153 775 153 762 173 789 177 781 194 805 201 808 182 829 179 823 201 802 222 794 229 780 211 770 216 760 228 748 226 737 244 746 248 737 263 763 257 767 282 739 278 732 269 714 267 708 254 698 271 666 274 677 299 545 322H398V180L391 175 385 169 379 167 373 169 365 173 355 174 348 165 335 163 329 156 310 150 301 154 294 152 289 154 284 145 278 143 272 142 269 137 256 135 253 127 249 119 241 114 235 114 230 110 222 108 210 110 208 100 205 97V0H0Z")}
</defs></svg>`;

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
            ${shores}
            <div class="sea">${film("jour")}</div>
            <span class="flyway" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <div class="moonlight" aria-hidden="true">
            <div class="mast">${imprint(false)}</div>
            ${film("nuit")}
          </div>
        </div>
      </div>
      <div class="cape-controls">
        <fieldset class="daylight">
          <legend class="sr-only">${t(locale, "Lumière du paysage", "Landscape lighting")}</legend>
          <label><input type="radio" class="sr-only" name="light" value="day" id="day" checked><span>${sun}${t(locale, "Jour", "Day")}</span></label>
          <label><input type="radio" class="sr-only" name="light" value="night" id="night"><span>${moon}${t(locale, "Nuit", "Night")}</span></label>
        </fieldset>
        <button id="motion-toggle" type="button" aria-pressed="false" aria-label="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-pause="${t(locale, "Mettre les animations en pause", "Pause animations")}" data-play="${t(locale, "Reprendre les animations", "Resume animations")}">${motionIcon}<span class="sr-only">${t(locale, "Animations", "Animations")}</span></button>
      </div>
    </div>
    <div class="hero-bottom">
      <p class="hero-description"><span class="territory-note">${t(locale, "Nous gérons votre location de Ghisonaccia à <span>Porto-Vecchio</span> et répondons aux voyageurs 24&nbsp;h/24, 7&nbsp;j/7.", "From Ghisonaccia to <span>Porto-Vecchio</span>, we manage your rental and look after your guests 24/7.")}</span></p>
      <a class="scroll-cue" href="#histoire"><span class="hero-visual" data-hospitality-scene data-illustration-active="false" aria-hidden="true">${hospitalityArt(locale)}</span>${t(locale, "Voir les étapes", "How it works")}${arrow}</a>
      <div class="hero-actions">
        <a class="button" href="${contactPath(locale, "gestion")}">${t(locale, "Parlons de votre logement", "Let’s talk about your property")}${arrow}</a>
        <a class="hero-reassurance" href="#tarifs">${t(locale, "Honoraires de 20 % TTC", "Fees of 20% incl. VAT")}${arrow}</a>
      </div>
    </div>
  </section>`;
}
