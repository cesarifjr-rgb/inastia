import { find } from "./dom.ts";

import { constrained, lightData, preferSmall } from "./media.ts";

export function initManagementArt(): void {
  const cue = find("[data-hospitality-scene]");
  let cueVisible = false;
  const scene = find("[data-management-art]");
  const drawing = find(".management-art-scene");
  const cinema = find<HTMLDialogElement>("#cinema");
  const day = find<HTMLVideoElement>(".rivage video");
  const night = find<HTMLVideoElement>(".moonlight video");
  const switcher = find<HTMLInputElement>("#night");
  const album = find("#histoire");
  const story = document.querySelectorAll(".spread,.key-object,#review-pages");
  let listening = false;
  let film = day;
  if (typeof IntersectionObserver === "undefined") return;
  let coverVisible = false;
  let drawingVisible = false;
  let suspended = false;
  const started = new WeakSet<HTMLVideoElement>();
  let playTimer: number | undefined;
  const play = (): void => {
    playTimer = undefined;
    if (!film) return;
    // load() can start a transfer even with preload="none". Only select the visible loop.
    if (!started.has(film)) {
      started.add(film);
      if (constrained()) preferSmall(film, "source[media]");
    }
    // Low Power Mode can reject playback. The matching still remains available.
    void film.play().catch(() => {});
  };
  const update = (event?: Event): void => {
    const away = suspended || document.hidden;
    if (cue) cue.dataset.illustrationActive = String(cueVisible && !away);
    if (away) find<HTMLVideoElement>("#cinema video")?.pause();
    const allowed = !cinema?.open && !away && document.documentElement.dataset.motion === "running";
    if (scene) scene.dataset.artRunning = String(allowed && drawingVisible);
    if (!day) return;
    const current = switcher?.checked ? night : day;
    if (film !== current) {
      film?.pause();
      film = current;
    }
    if (!film) return;
    if (!allowed || !coverVisible) {
      clearTimeout(playTimer);
      playTimer = undefined;
      film.pause();
    } else if (film.paused && playTimer === undefined) {
      // Avoid competing with lazy images when the visitor scrolls straight past
      // the hero. A direct play request or a return to a loaded film is immediate.
      if (event?.type === "inastia:motion" || film.readyState > 0) play();
      else playTimer = window.setTimeout(play, 600);
    }
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.target === day) coverVisible = entry.isIntersecting;
      else if (entry.target === drawing) drawingVisible = entry.isIntersecting;
      else if (!listening && album && entry.isIntersecting) {
        listening = true;
        void import(/* @vite-ignore */ album.dataset.album!)
          .then(() => story.forEach(node => observer.unobserve(node)))
          .catch(() => { listening = false; });
      }
    });
    update();
  // An anchor leaves the sticky masthead and its breathing space above the target.
  // The sliver of film behind it should not keep the decoder running.
  }, { rootMargin: "-120px 0px -85px" });
  // The cue sits at the very bottom edge of the cover. It needs its own
  // visibility threshold, but shares the cover’s visibility lifecycle.
  const border = cue && new IntersectionObserver(entries => {
    cueVisible = !!entries[0]?.intersectionRatio;
    update();
  }, { threshold:.001 });
  if (cue) border?.observe(cue);
  if (drawing) observer.observe(drawing);
  // The visible book can be used before the last image has finished loading.
  story.forEach(node => observer.observe(node));
  const observeFilm = (): void => {
    if (!day || lightData) return;
    for (const movie of [day, night]) {
      if (movie) {
        movie.onplaying = () => movie.classList.add("has-frame");
        movie.onerror = () => movie.classList.remove("has-frame");
      }
    }
    find(".daylight")?.addEventListener("change", update);
    observer.observe(day);
  };
  // Give the illustration, typography and interactions priority over the film.
  if (document.readyState === "complete") observeFilm();
  else addEventListener("load", observeFilm, { once:true });
  const show = (): void => { suspended = false; update(); };
  const hide = (event: PageTransitionEvent): void => {
    suspended = true;
    update();
    if (!event.persisted) { observer.disconnect(); border?.disconnect(); }
  };
  cinema?.addEventListener("toggle", update);
  document.addEventListener("visibilitychange", update);
  addEventListener("inastia:motion", update);
  addEventListener("pageshow", show);
  addEventListener("pagehide", hide);
  update();
}
