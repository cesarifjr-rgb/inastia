import { visit, remember } from "../visit.ts";
import "./owners.ts";
import { lightData } from "../strips.ts";
import { initManagementArt } from "../management-art-client.ts";
import { find } from "../dom.ts";
import { initPricing } from "../pricing-client.ts";

const book = find("#histoire")!;
function openFragment(): void {
  const item = document.getElementById(location.hash.slice(1));
  if (item instanceof HTMLDetailsElement) item.open = true;
  if (item?.matches("input[name=chapter]")) {
    item.click();
    // A sticky tab can still be attached to the bottom of the book when
    // coming from the FAQ. Anchor to the paper, independent of tab position.
    book.scrollIntoView({behavior:"instant"});
  }
}
openFragment();
addEventListener("hashchange", openFragment);
// Following the same fragment a second time does not emit hashchange.
find("#faq-revenu a")!.onclick = () => {
  if (location.hash === "#page-6") requestAnimationFrame(openFragment);
};

// These native choices can already be used while the book module is loading.
const plan = visit().plan;
for (const input of book.querySelectorAll<HTMLInputElement>(".start-plan input")) {
  const listing = input.name === "plan";
  if (listing && plan === input.value) input.checked = true;
  input.onclick = () => {
    book.dataset.last = input.name;
    if (listing) remember({ plan: input.value as "first" | "transfer" });
    if (input.name === "ferry") find<HTMLInputElement>(input.value === "late" ? "#night" : "#day")!.click();
  };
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
