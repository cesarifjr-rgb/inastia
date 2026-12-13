// A sunrise above two lines of water, paired with the live Inastia wordmark.
export const horizon = `<svg class="horizon" viewBox="0 0 58 46" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" aria-hidden="true">
  <path d="M16 27a13 13 0 0 1 26 0"/>
  ${Array.from({length: 13}, (_, i) => `<path transform="rotate(${(i-6)*14} 29 28)" d="M29 10V${i%2 ? 5 : 1}"/>`).join("")}
  <path d="M3 32q6.5-4 13 0t13 0 13 0 13 0M9 39q6.5-4 13 0t13 0 13 0"/>
</svg>`;

export function hospitalityArt(locale: "fr" | "en"): string {
  return `<svg class="hospitality-illustration" viewBox="0 0 42 52" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">
    <title>${locale === "fr" ? "La clé de votre maison" : "Your house key"}</title>
    <g class="hospitality-motion welcome-key" stroke-width="1.6">
      <path d="M22 8c-5 9-6 24-19 31l2-7-4 1c10-4 14-14 17-24Z" fill="#ef4425" stroke="none"/>
      <path d="M21 5c1.4 6 6 10 13 10l-3 3 7 3c-11 0-17-7-19-13Z" stroke="none" fill="#bf3021"/>
      <g transform="rotate(-16 21 9)" fill="#ffbe47">
        <path d="M18 21v27h5v-2h6v-5h-3v-4h3v-4h-6V21Z"/>
        <path d="M18 13A9 9 0 1 0 26 13C24 10 20 10 18 13Z"/>
        <circle cx="22" cy="21" r="4.25" fill="var(--canvas)"/>
        <path d="M17 31h9M21 35v9M24 37h3" stroke-width="1.3"/>
        <path stroke="#fff9dc" d="M15.6 21q0-5 5-6"/>
      </g>
      <path d="M19 10C5 6 15-4 21 9c5-13 13-6 1 1l2 5h-2Z" fill="#ff4525" stroke="#ad2318" stroke-width=".85"/>
      <path d="m18 8 3-1 2 3-3 2z" stroke="#c6331b" fill="#ff7f2a" stroke-width=".9"/>
    </g>
    <path d="M6 17v6m-3-3h6m25 10v5m-2.5-2.5h5" stroke-width="1.35"/>
  </svg>`;
}
