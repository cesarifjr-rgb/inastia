import { find } from "./dom.ts";

import { lightData } from "./strips.ts";

export function initManagementArt(): void {
  const scenes = document.querySelectorAll<HTMLElement>("[data-management-art]");
  const cinema = find<HTMLDialogElement>("#cinema");
  const day = find<HTMLVideoElement>(".rivage video");
  const night = find<HTMLVideoElement>(".moonlight video");
  const switcher = find<HTMLInputElement>("#night");
  const album = find("#histoire");
  const story = [...document.querySelectorAll(".print figure,.key-object,#review-pages")];
  let listening = false;
  let film = day;
  if ((!scenes.length && !day) || typeof IntersectionObserver === "undefined") return;
  const visible = new Set<Element>();
  let suspended = false;
  let playTimer: number | undefined;
  const play = (): void => {
    playTimer = undefined;
    // Low Power Mode can reject playback. The matching still remains available.
    void film?.play().catch(() => {});
  };
  const update = (event?: Event): void => {
    if (suspended || document.hidden) cinema?.querySelector("video")?.pause();
    const allowed = !cinema?.open && !suspended && !document.hidden && document.documentElement.dataset.motion === "running";
    scenes.forEach((scene) => { scene.dataset.artRunning = String(allowed && visible.has(scene)); });
    if (!day) return;
    const current = switcher?.checked ? night : day;
    if (film !== current) {
      film?.pause();
      film = current;
    }
    if (!film) return;
    if (!allowed || !visible.has(day)) {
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
      if (!listening && album && entry.isIntersecting && story.includes(entry.target)) {
        listening = true;
        void import(/* @vite-ignore */ album.dataset.album!)
          .then(() => story.forEach(node => observer.unobserve(node)))
          .catch(() => { listening = false; });
      }
      const scene = entry.target.closest("[data-management-art]") ?? entry.target;
      if (entry.isIntersecting) visible.add(scene);
      else visible.delete(scene);
    });
    update();
  // An anchor leaves the sticky masthead and its breathing space above the target.
  // The sliver of film behind it should not keep the decoder running.
  }, { rootMargin: "-120px 0px -85px" });
  scenes.forEach((scene) => {
    const drawing = scene.querySelector(".management-art-scene");
    if (drawing) observer.observe(drawing);
  });
  const observeFilm = (): void => {
    if (!day) return;
    story.forEach(node => observer.observe(node));
    if (lightData) return;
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
    if (!event.persisted) observer.disconnect();
  };
  cinema?.addEventListener("toggle", update);
  document.addEventListener("visibilitychange", update);
  addEventListener("inastia:motion", update);
  addEventListener("pageshow", show);
  addEventListener("pagehide", hide);
  update();
}
