// A sunrise above two lines of water, paired with the live Inastia wordmark.
export const horizon = `<svg class="horizon" viewBox="0 0 58 46" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" aria-hidden="true">
  <path d="M16 27a13 13 0 0 1 26 0"/>
  ${Array.from({length: 13}, (_, i) => `<path transform="rotate(${(i-6)*14} 29 28)" d="M29 10V${i%2 ? 5 : 1}"/>`).join("")}
  <path d="M3 32q6.5-4 13 0t13 0 13 0 13 0M9 39q6.5-4 13 0t13 0 13 0"/>
</svg>`;

export function hospitalityArt(locale: "fr" | "en"): string {
  return `<svg class="hospitality-illustration" viewBox="0 0 42 52" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">
    <title>${locale === "fr" ? "La clé de votre maison" : "Your house key"}</title>
    <path d="M6 8h30M18 8a3 3 0 1 1 6 0v3"/>
    <g class="hospitality-motion welcome-key">
      <path d="M21 11a8 8 0 1 1 0 16 8 8 0 0 1 0-16ZM19 27v19h4v-3h5v-4h-5v-3h3v-4h-3v-5Z"/>
      <circle cx="21" cy="19" r="3.8"/>
      <path d="M17 30h8"/>
    </g>
    <path d="M18 8v3a3 3 0 0 0 4 2.8"/>
  </svg>`;
}
