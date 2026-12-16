import { firstRentalSlug } from "./content/first-rental.ts";
import type { Locale } from "./content/pages.ts";
import { path, t } from "./lib.ts";

const nib = `<svg class="nib" aria-hidden="true" focusable="false" width="100" height="656" viewBox="-50 -656 100 656" fill="none" stroke="#101f4a" stroke-linecap="round" stroke-linejoin="round" hidden>
<path d="M0 -1 L-32 -86 L-23 -148 H23 L32 -86Z" fill="#ffdb72" stroke-width="6"/>
<path d="M0 -5 L1 -112 H22 L28 -86Z" fill="#fb932b" stroke="none"/>
<path d="M0 -9 V-85" stroke-width="5"/><circle cy="-79" r="7" fill="#102453"/>
<path d="M-19 -100 L-22 -83" stroke="white" stroke-width="4"/>
<path d="M-29 -124 H29 L41 -607 Q39 -647 0 -647 Q-41 -647 -41 -607Z" fill="#122d69" stroke-width="6"/>
<path d="M-24 -150 H-10 L-11 -607 H-28Z" fill="#1856bd" stroke="none"/>
<path d="M-20 -443 V-568" stroke="#dfecfa" stroke-width="4"/>
<path d="M-32 -134 H32 M-31 -154 H31 M-34 -363 H34 M-35 -380 H35 M-39 -594 H39" stroke="#ffcc58" stroke-width="11"/>
<path d="M-2 -591 H12 L10 -407 Q4 -392 -2 -407Z" fill="#f3a332" stroke-width="2"/>
<path d="M1 -579 V-425" stroke="#ffedbf" stroke-width="3"/>
</svg>`;

// One ink stroke and a native radio group, including when scripts are off.
export function choose(name: "plan" | "guests" | "ferry", title: string, choices: [string, string][]): string {
  const option = ([value, label]: [string, string], i: number) =>
    `<label><input id="${name}-${value}" type="radio" name="${name}" value="${value}" aria-describedby="${name}-answer"${!i ? " checked" : ""}>
      <span>${label}</span>
      <svg viewBox="0 0 360 52" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M7 25C55 12 213 6 351 17C294 15 181 28 93 35" fill="none" stroke="#bd361c" stroke-width="6.8" stroke-linecap="round"/>
      </svg></label>`;
  return `<div id="${name === "plan" ? "projet" : name}" class="start-plan${name === "plan" ? "" : " " + name + "-plan"}" role="radiogroup" aria-label="${title}">
    ${choices.map(option).join("")}${name === "plan" ? nib : ""}
  </div>`;
}

// This is an example, separate from the form’s real rental situation.
export function plan(locale: Locale): string {
  const say = (fr: string, en: string) => t(locale, fr, en);
  return choose("plan", say("Comment démarre la gestion ?", "How does management start?"), [
    ["first", say("Je me lance", "First rental")], ["transfer", say("Je loue déjà", "Already listed")],
  ]) + `<p id="plan-answer" role="status" aria-atomic="true">
    <span><strong data-entry="first">${say("Prise de photos professionnelles et mise en ligne.", "New listing with professional photography.")}</strong>
      ${say("Nous vérifions les équipements et rédigeons l’annonce. Ensemble, nous fixons les règles de la maison.", "We check the amenities and write the listing. We agree the house rules with you.")}
      <a href="${path(locale, firstRentalSlug)}">${say("Préparer ma première location", "Prepare for my first rental")}</a></span>
    <span><strong data-entry="transfer">${say("Reprise de l’annonce et des réservations déjà confirmées.", "Existing listing and confirmed bookings taken over.")}</strong>
      ${say("Nous vérifions les accès avec vous et actualisons les textes et les photos si besoin.", "We check access with you and update the descriptions and photos where needed.")}
      <a href="${path(locale, "gestion-airbnb-corse-du-sud")}#reprise-gestion">${say("Organiser la reprise", "Plan the handover")}</a></span>
  </p>`;
}
