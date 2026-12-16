// Only functional choices. No address, free text, identity or marketing preference
// is copied into storage. The price and project never travel in a URL.
type Visit = {
  plan?: "first" | "transfer";
  price?: [string, string];
  storyCopy?: { cents: number; last?: string; at: number; path: string };
  sharePrice?: boolean;
  receipt?: boolean;
  includePlan?: boolean;
  checks?: string;
  paused?: boolean;
  situation?: string;
  area?: string;
  translation?: { path: string; selected: string; at: number };
};
const key = "inastia-visit-v1";
const expiry = 30 * 60 * 1000;
let memory: Visit = {};
let timeout: number | undefined;
export function forgetVisit(): void {
  memory = {};
  clearTimeout(timeout);
  try { sessionStorage.removeItem(key); } catch { /* Private browsing. */ }
}
function read(): Visit {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!saved) return {};
    const age = Date.now() - saved.at;
    if (age >= 0 && age < expiry && saved.values && typeof saved.values === "object") {
      clearTimeout(timeout);
      timeout = window.setTimeout(visit, expiry - age);
      return saved.values;
    }
    forgetVisit();
  } catch { /* The example still works without storage. */ }
  return memory;
}
export function visit(): Visit {
  memory = read();
  return memory;
}
export function remember(changes: Visit): boolean {
  memory = { ...visit(), ...changes };
  clearTimeout(timeout);
  timeout = window.setTimeout(visit, expiry);
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), values: memory }));
    return true;
  } catch {
    // The local example stays available, but cannot follow a link.
    return false;
  }
}

export function followLanguage(): void {
  const language = document.querySelector<HTMLAnchorElement>(".language-link");
  if (!language) return;
  const inputs = document.querySelectorAll<HTMLInputElement>(
    ".daylight input, #histoire [type=radio], .moments input, #turn-key, #unfold, [data-management-art] input",
  );
  const copy = visit().translation;
  if (copy && copy.selected?.length === inputs.length && copy.path === location.pathname && Date.now() - copy.at < 60000) {
    inputs.forEach((field, i) => { field.checked = copy.selected[i] === "1"; });
    remember({ translation: undefined });
  }
  language.addEventListener("click", () => {
    const url = new URL(language.href);
    // A scroll can leave an older fragment in the address. Prefer the
    // section occupying the centre of the screen when the anchor is out
    // of view. A focused book tab may be centred after choosing a project.
    let target = document.getElementById(location.hash.slice(1));
    const box = target?.getBoundingClientRect();
    const y = innerHeight / 2;
    if (!box || box.bottom < 85 || box.top > y) {
      target = Array.from(document.querySelectorAll<HTMLElement>(
        "main section[id],#services,#temoignages,.management-service[open]",
      )).reverse().find(el => {
        const rect = el.getBoundingClientRect();
        return rect.top <= y && rect.bottom > y;
      }) ?? null;
    }
    url.hash = target?.id || "";
    language.href = url.href;
    const situation = document.querySelector<HTMLSelectElement>("#rentalSituation");
    remember({
      translation: { path: url.pathname, at: Date.now(), selected: Array.from(inputs, input => Number(input.checked)).join("") },
      ...(situation && !situation.disabled ? { situation: situation.value } : {}),
    });
  });
}
