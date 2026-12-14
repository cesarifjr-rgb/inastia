import type { Locale } from "./content/pages.ts";
import { t } from "./lib.ts";

// All three answers are printed. The radio group and its consequences still
// work with scripts turned off. This is never connected to a booking system.
export function forWeek(choices: [string, string, string]): string {
  return choices.map((text, i) => `<span class="w${8 + i * 7}">${text}</span>`).join("");
}
function dates(n: number): string {
  return `<span class="dates${n === 8 ? " booked" : ""}" aria-hidden="true">${Array.from({ length: 7 }, (_, j) => `<span>${j+n}</span>`).join("")}
        <svg viewBox="0 0 360 52" preserveAspectRatio="none" focusable="false"><path pathLength="1" d="M92 7 C52 6 5 10 5 25 C0 43 93 47 173 47 C275 48 354 44 354 26 C357 7 267 5 180 5 C134 4 91 5 60 11" fill="none" stroke="#c9371a" stroke-width="3.5" stroke-linecap="round"/></svg>
      </span>`;
}

// The listing echoes the owner's ink, including the unavailable week.
export function listingWeek(): string {
  return `<div class="listing-week" aria-hidden="true">${forWeek([dates(8), dates(15), dates(22)])}</div>`;
}
export function week(locale: Locale): string {
  const say = (a: string, b: string) => t(locale, a, b);
  const row = (n: number) => {
    const taken = n === 8;
    const label = taken ? say("Déjà louée", "Booked") : say("Libre", "Available");
    const day = say(`Du ${n} au ${n+6} août`, `August ${n} to ${n+6}`);
    return `<label class="week">
      <input type="radio" id="week-${n}" name="week" value="${n}" aria-label="${day}, ${label}" aria-describedby="week-result"${n === 15 ? " checked" : ""}>
      ${dates(n)}
      <small aria-hidden="true">${taken ? label : `<span>${label}</span><b>${say("Pour vous", "Yours")}</b>`}</small>
    </label>`;
  };
  return `<div id="semaine" class="calendar" role="radiogroup" aria-labelledby="week-label">
    <strong id="week-label" class="week-label">${say("Gardez une semaine", "Choose your week")} <small>${say("Août · exemple", "August · example")}</small></strong>
    ${row(8)}${row(15)}${row(22)}
    <div id="week-result" class="week-result" role="status" aria-atomic="true">${forWeek([
      say("Une réservation est confirmée. Essayez le 15 ou le 22.", "Already booked. Try the 15th or the 22nd."),
      say("Du 15 au 21, la maison reste hors location.", "We keep August 15 to 21 off the rental calendar."),
      say("Du 22 au 28, la maison reste hors location.", "We keep August 22 to 28 off the rental calendar."),
    ])}</div>
    <svg class="nib" aria-hidden="true" focusable="false" width="100" height="656" viewBox="-50 -656 100 656" fill="none" stroke="#101f4a" stroke-linecap="round" stroke-linejoin="round" hidden>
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
</svg>
  </div>`;
}
