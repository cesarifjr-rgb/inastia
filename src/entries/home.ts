import { visit, remember } from "../visit.ts";
import "./owners.ts";
import { lightData } from "../strips.ts";
import { initManagementArt } from "../management-art-client.ts";
import { find } from "../dom.ts";
import { initPricing } from "../pricing-client.ts";

const plan = visit().plan;
if (plan === "first" || plan === "transfer") find<HTMLInputElement>("#plan-" + plan)!.checked = true;
for (const input of document.querySelectorAll<HTMLInputElement>(".start-plan input")) {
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

// An explicit screening takes priority over a loop still arriving from the port.
// Keep finished buffers. For a partial file, pause() alone still consumes data.
function shelve(video: HTMLVideoElement): () => void {
  const time = video.ended ? 0 : video.currentTime;
  const sources = [...video.querySelectorAll("source")];
  video.pause();
  video.classList.remove("has-frame");
  sources.forEach(node => node.remove());
  video.load();
  return () => {
    video.prepend(...sources);
    if (time) video.currentTime = time;
  };
}

const screen = find<HTMLDialogElement>("#cinema")!;
const reel = find<HTMLVideoElement>("video", screen)!;
const text = find<HTMLDetailsElement>("details", screen)!;
const leader = find(".leader", screen)!;
const trigger = find(".book-spine")!;
const harbour: (() => void)[] = [];
let restore: (() => void) | undefined;
// Fetch the short caption files as text, before the first video request.
for (const track of reel.textTracks) if (track.mode === "disabled") track.mode = "hidden";
function clearTitle(): void {
  leader.hidden = true;
}
// An open transcript is a pause in the same screening. Keep a player
// that is already prepared. On close, disconnect any unfinished transfer.
function stop(): void {
  if (reel.readyState && (reel.networkState === reel.NETWORK_IDLE || screen.open && !lightData)) reel.pause();
  else restore ??= shelve(reel);
}
function project(): void {
  restore?.();
  restore = undefined;
  // A decoder can drop a hidden frame. Restore the exact time once buffered,
  // without interrupting a seek that is still fetching its first frames.
  leader.hidden = reel.readyState >= 2;
  const time = reel.currentTime;
  if (reel.readyState >= 3 && time && !reel.ended && !reel.seeking) reel.currentTime = time;
  void reel.play().catch(clearTitle);
}
reel.onplaying = reel.onerror = reel.onpause = clearTitle;
trigger.onclick = event => {
  if (!screen.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  screen.showModal();
  for (const sea of document.querySelectorAll<HTMLVideoElement>(".theatre video")) {
    if (sea.networkState === sea.NETWORK_LOADING || !sea.paused && sea.readyState < 2) harbour.push(shelve(sea));
  }
  project();
};
find("a[href='#calcul']", screen)!.onclick = () => screen.close();
// All of the text is already on the page. A second tap resumes the screening.
text.ontoggle = () => {
  if (!screen.open) return;
  if (text.open) stop();
  else project();
};
screen.onclose = () => {
  if (screen.open) return;
  stop();
  text.open = false;
  harbour.splice(0).forEach(resume => resume());
  if (document.activeElement?.id !== "calcul") trigger.focus({ preventScroll: true });
};
