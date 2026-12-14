import type { Locale } from "./content/pages.ts";
import { t } from "./lib.ts";

// A brass key and a vermilion ribbon engraved in the page itself. The print can be painted while even
// the first packet of the film is missing. The lower edge leaves the native
// media controls available. No extra network request or timed intro.
export function leader(locale: Locale): string {
  return `<div class="leader" hidden>
    <span class="sr-only" role="status">${t(locale, "Le film se prépare.", "The film is loading.")}</span>
    <svg aria-hidden="true" viewBox="0 0 960 540" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <radialGradient id="marine"><stop stop-color="#234790"/><stop offset="1" stop-color="#0c1c48"/></radialGradient>
        <g id="foil"><path fill="currentColor" d="M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14"/></g>
      </defs>
      <path fill="url(#marine)" d="M0 0h960v540H0z"/>
      <g color="#f3c47a">
        <use href="#foil" x="312" y="258"/><use href="#foil" x="612" y="115"/>
        <use href="#foil" x="729" y="73"/><use href="#foil" x="226" y="318"/>
        <path stroke="currentColor" stroke-width="3" stroke-dasharray=".1 21" d="M337 282l58-9M587 89l-79-28"/>
        <circle cx="178" cy="253" r="2"/><circle cx="751" cy="179" r="3"/><circle cx="547" cy="303" r="2"/>
      </g>
      <g stroke="#ffe1a3" stroke-width="2.7" fill="#13316e">
        <path d="M-6 143L206 108 229 182-6 239"/>
        <path fill="#ae3824" d="M-6 126L149 112 175 200-6 256"/>
        <path d="M204 117C264 109 300 69 334 69L396 69Q413 69 424 77L484 111C497 119 490 135 473 130L424 114 390 111 426 139 470 139C479 139 484 151 473 158L427 170Q417 173 400 169L361 158 331 159C302 161 277 147 223 174Z"/>
        <path d="M331 159C352 150 353 130 390 111M390 111L362 99M470 139C457 143 455 159 473 158M473 130Q467 119 481 111"/>
        <path d="M332 154L360 168 399 194Q411 198 415 187L425 192Q438 197 442 183L436 168 395 127 377 119C358 115 340 146 332 154Z"/>
        <path d="M344 145L372 154 399 176 415 187M359 132L386 140 412 166 439 188"/>
        <path stroke-width="1.3" d="M220 127l14 35M263 120l26-12M272 123l22-9M320 91q22-5 45 0M94 137l-87 11M12 230l126-35M320 146q15 1 22-11"/>
        <path d="M156 109L207 102 237 186 184 204ZM167 112L193 198"/>
        <circle cx="191" cy="125" r="6"/>
        <path d="M969 226L744 218 717 290 969 352Z"/>
        <path fill="#ae3824" d="M969 208L823 216 790 314 969 366"/>
        <path d="M765 224C690 225 655 170 606 189L549 212C530 222 540 242 558 239L592 230 559 252 494 246 443 223C425 215 410 228 423 241L493 286 570 300C613 309 679 270 740 281Z"/>
        <path d="M569 253L500 233 450 207C435 199 421 205 426 218L486 258 545 270Z"/>
        <path d="M561 255L495 246 439 222C422 214 409 231 426 243L489 278 545 289"/>
        <path d="M542 276L477 266 418 245C398 239 391 258 410 266L483 300 574 312C609 316 669 277 736 287L741 275"/>
        <path d="M531 296L476 288 436 277C418 272 409 289 434 297L484 315 542 321Q576 324 608 306"/>
        <path d="M592 230C566 259 565 266 539 275M549 212Q568 214 562 238M434 278Q449 286 435 295M416 246Q426 257 412 263"/>
        <path stroke-width="1.3" d="M594 230q13-7 34-5M607 244q23-12 45-7M618 249q17-8 30-7M730 240l-24-8M725 245l-26-10M951 334l-105-27M837 231l106-3"/>
        <path d="M808 215L756 210 719 289 774 309ZM795 214L762 303"/>
        <circle cx="777" cy="230" r="6"/>
      </g>
      <path stroke="#ff7954" stroke-width="6" d="M476 124Q470 142 475 167T488 204M476 124Q490 149 487 161L505 182"/>
      <g transform="translate(480 185) rotate(-13)" stroke="#ffe3a5">
        <circle r="18" stroke-width="5"/><circle r="12" stroke-width="2"/>
        <path fill="#ffe3a5" d="M-3 18h6v16h7v6H3v5h11v6H-3z"/>
        <path stroke-width="4" d="M-6 23H6"/>
      </g>
      <g stroke="#ffd886" stroke-width="2.8"><path d="M527 164l17-15M535 177l28-7M532 192l12 2M458 196l-13 8"/></g>
      <g fill="#fff1d4" text-anchor="middle" font-family="var(--display)" font-size="55" letter-spacing="-2">
        <text x="480" y="392">${t(locale,"Du contrat","From contract")} <tspan fill="#ffce82" font-style="italic">${t(locale,"au séjour.","to stay.")}</tspan></text>
      </g>
    </svg>
  </div>`;
}
