import { find } from "./dom.ts";
import { playVideo } from "./video-quality.ts";
import { lightData } from "./media.ts";
import design from "./cinema.css?inline";

const rules = document.createElement("style");
rules.textContent = design;
document.head.append(rules);

// An explicit screening takes priority over a loop still arriving from the port.
// Keep finished buffers. For a partial file, pause() alone still consumes data.
function shelve(video: HTMLVideoElement): () => void {
  const time = video.ended ? 0 : video.currentTime;
  // A low-bandwidth rendition uses src, which takes precedence over the source list.
  const selected = video.getAttribute("src");
  const sources = [...video.querySelectorAll("source")];
  video.pause();
  video.classList.remove("has-frame");
  video.removeAttribute("src");
  sources.forEach(node => node.remove());
  video.load();
  return () => {
    if (selected) video.src = selected;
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
  void playVideo(reel, "film").catch(clearTitle);
}
reel.onplaying = reel.onerror = reel.onpause = clearTitle;
export function showFilm(): void {
  if (screen.open) return;
  screen.showModal();
  for (const sea of document.querySelectorAll<HTMLVideoElement>(".theatre video")) {
    if (sea.networkState === sea.NETWORK_LOADING || !sea.paused && sea.readyState < 2) harbour.push(shelve(sea));
  }
  project();
}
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
