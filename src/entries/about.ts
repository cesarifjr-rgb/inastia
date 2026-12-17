import "./owners.ts";
import { playVideo } from "../video-quality.ts";
import { find } from "../dom.ts";

// A first invitation over the still. Playback, subtitles and seeking use the
// platform controls, which are also the entire player without JavaScript.
const movie = find<HTMLVideoElement>(".screening video")!;
const ticket = find<HTMLButtonElement>(".screening button")!;

if (location.hash === "#recit") find<HTMLDetailsElement>("#film details")!.open = true;
for (const track of movie.textTracks) if (track.mode === "disabled") track.mode = "hidden";

function showControls(): void {
  ticket.hidden = true;
  movie.controls = true;
}

if (movie.paused && !movie.currentTime && movie.readyState === 0) {
  movie.controls = false;
  ticket.hidden = false;
}
movie.onplay = showControls;
movie.onerror = showControls;
ticket.onclick = () => {
  showControls();
  movie.focus({ preventScroll:true });
  void playVideo(movie, "film").catch(showControls);
};
document.addEventListener("visibilitychange", () => { if (document.hidden) movie.pause(); });
window.addEventListener("pagehide", () => movie.pause());
