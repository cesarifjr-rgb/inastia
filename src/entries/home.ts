import "./owners.ts";
import { initManagementArt } from "../management-art-client.ts";
import { find } from "../dom.ts";
import { initPricing } from "../pricing-client.ts";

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
daylight.addEventListener("load", illuminate);
night.onchange = illuminate;
illuminate();

// The link also points to the inline film, including on JavaScript-free visits.
const screen = find<HTMLDialogElement>("#cinema")!;
const reel = find<HTMLVideoElement>("video", screen)!;
const sources = [...reel.querySelectorAll("source")];
let bookmark = 0;
// Load a few lines of text ahead of the much larger video response. Keep
// the viewer's caption preferences, including tracks already showing.
for (const track of reel.textTracks) if (track.mode === "disabled") track.mode = "hidden";
const trigger = find(".book-spine")!;
trigger.onclick = (event) => {
  if (!screen.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  screen.showModal();
  if (!sources[0]!.isConnected) reel.prepend(...sources);
  if (bookmark) reel.currentTime = bookmark;
  void reel.play().catch(() => {});
};
screen.onclose = () => {
  if (screen.open) return;
  bookmark = reel.ended ? 0 : reel.currentTime;
  // Loading without sources also cancels the network request. A bare
  // load() after play() can restart the download in Chromium.
  sources.forEach(source => source.remove());
  reel.load();
  trigger.focus({ preventScroll: true });
};
