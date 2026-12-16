import { visit, remember } from "../visit.ts";
import "./owners.ts";
import { lightData } from "../strips.ts";
import { initManagementArt } from "../management-art-client.ts";
import { find } from "../dom.ts";
import { initPricing } from "../pricing-client.ts";

function openFragment(): void {
  const item = document.getElementById(location.hash.slice(1));
  if (item instanceof HTMLDetailsElement) item.open = true;
  if (item?.matches("input[name=chapter]")) {
    item.click();
    // A sticky tab can still be attached to the bottom of the book when
    // coming from the FAQ. Anchor to the paper, independent of tab position.
    find("#histoire")!.scrollIntoView({behavior:"instant"});
  }
}
openFragment();
window.addEventListener("hashchange", openFragment);
// Following the same fragment a second time does not emit hashchange.
find("#faq-revenu a")!.onclick = () => {
  if (location.hash === "#page-6") requestAnimationFrame(openFragment);
};

const plan = visit().plan;
if (plan === "first" || plan === "transfer") find<HTMLInputElement>("#plan-" + plan)!.checked = true;
for (const input of document.querySelectorAll<HTMLInputElement>("#projet input")) {
  input.onclick = () => { remember({ plan: input.value === "first" ? "first" : "transfer" }); };
}
find(".scroll-cue")!.onclick = () => { find<HTMLInputElement>("#page-1")!.click(); };
if (!lightData) find(".signature-line")?.classList.add("blank");
initManagementArt();
initPricing();

// Keep the current print under the moon until its matching plate has decoded.
const daylight = find<HTMLImageElement>(".rivage img")!;
const night = find<HTMLInputElement>("#night")!;
const moon = find(".moonlight")!;
let plate = "";
function illuminate(): void {
  if (!night.checked) return;
  const url = (daylight.currentSrc || daylight.src).replace("cap-jour-", "cap-nuit-");
  if (plate === url) return;
  plate = url;
  if (!moon.style.backgroundImage) moon.classList.add("waiting");
  const image = new Image();
  image.src = url;
  void image.decode().then(() => {
    if (plate !== url) return;
    moon.style.backgroundImage = `url("${url}")`;
    moon.classList.remove("waiting");
  }).catch(() => { if (plate === url) plate = ""; });
}
daylight.onload = night.onchange = illuminate;
illuminate();

// Keep the captions ready, independently of the optional film controls.
const screen = find<HTMLDialogElement>("#cinema")!;
for (const track of find<HTMLVideoElement>("video", screen)!.textTracks) {
  if (track.mode === "disabled") track.mode = "hidden";
}
const trigger = find<HTMLAnchorElement>(".book-spine")!;
const loadFilm = () => import(/* @vite-ignore */ trigger.dataset.cinema!) as Promise<typeof import("../cinema-client.ts")>;
trigger.onfocus = trigger.onpointerenter = () => { void loadFilm().catch(() => {}); };
trigger.onclick = event => {
  if (!screen.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  void loadFilm().then(movie => movie.showFilm()).catch(() => { location.href = trigger.href; });
};
