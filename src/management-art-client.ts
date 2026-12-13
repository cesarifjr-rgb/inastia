import { find } from "./dom.ts";

let disposeArt: (() => void) | undefined;

export function initManagementArt(activateKey?: (key: HTMLElement) => void): () => void {
  if (disposeArt) return disposeArt;
  const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-management-art]"));
  const day = find<HTMLVideoElement>(".rivage video");
  const night = find<HTMLVideoElement>(".moonlight video");
  const switcher = find<HTMLInputElement>("#night");
  const light = switcher?.closest("fieldset");
  const key = find<HTMLElement>(".key-object");
  let film = day;
  let requestedKey = false;
  if ((!scenes.length && !day) || typeof IntersectionObserver === "undefined") return () => {};
  const lifecycle = new AbortController();
  const options = { signal: lifecycle.signal };
  const visible = new Set<Element>();
  let suspended = false;
  let playTimer: number | undefined;
  const play = (): void => {
    playTimer = undefined;
    // Low Power Mode can reject playback. The matching still remains available.
    void film?.play().catch(() => {});
  };
  const update = (event?: Event): void => {
    const allowed = !suspended && !document.hidden && document.documentElement.dataset.motion === "running";
    scenes.forEach((scene) => { scene.dataset.artRunning = String(allowed && visible.has(scene)); });
    if (allowed && key && visible.has(key) && !requestedKey) {
      requestedKey = true;
      const stripe = new Image();
      stripe.src = matchMedia("(max-width:760px)").matches ? "/images/geste-mobile.webp" : "/images/geste.webp";
      // Keep the static pair of faces if the optional turn could not decode.
      void stripe.decode().then(() => {
        key.style.setProperty("--frames", `url(${stripe.src})`);
        key.classList.add("ready");
        activateKey?.(key);
      }).catch(() => {});
    }
    if (!day) return;
    const current = switcher?.checked ? night : day;
    if (film !== current) {
      film?.pause();
      film = current;
    }
    if (!film) return;
    if (!allowed || !visible.has(day)) {
      window.clearTimeout(playTimer);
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
      const scene = entry.target.closest("[data-management-art]") ?? entry.target;
      if (entry.isIntersecting) visible.add(scene);
      else visible.delete(scene);
    });
    update();
  // An anchor leaves the sticky masthead and its breathing space above the target.
  // The sliver of film behind it should not keep the decoder running.
  }, { rootMargin: "-120px 0px 0px" });
  scenes.forEach((scene) => {
    const drawing = scene.querySelector(".management-art-scene");
    if (drawing) observer.observe(drawing);
  });
  const observeFilm = (): void => {
    if (!day) return;
    const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (network?.saveData || network?.effectiveType?.endsWith("2g") || matchMedia("(prefers-reduced-data: reduce)").matches) return;
    for (const movie of [day, night]) {
      if (movie) {
        movie.onplaying = () => movie.classList.add("has-frame");
        movie.onerror = () => movie.classList.remove("has-frame");
      }
    }
    light?.addEventListener("change", update, options);
    if (key && CSS.supports("background-position", "calc(mod(1,6) * 20%) calc(round(down,1,6) * 1%)")) observer.observe(key);
    observer.observe(day);
  };
  // Give the illustration, typography and interactions priority over the film.
  if (document.readyState === "complete") observeFilm();
  else window.addEventListener("load", observeFilm, { ...options, once: true });
  const show = (): void => { suspended = false; update(); };
  const hide = (event: PageTransitionEvent): void => {
    suspended = true;
    update();
    if (!event.persisted) disposeArt?.();
  };
  document.addEventListener("visibilitychange", update, options);
  window.addEventListener("inastia:motion", update, options);
  window.addEventListener("pageshow", show, options);
  window.addEventListener("pagehide", hide, options);
  disposeArt = () => {
    observer.disconnect();
    lifecycle.abort();
    window.clearTimeout(playTimer);
    scenes.forEach((scene) => { scene.dataset.artRunning = "false"; });
    film?.pause();
    disposeArt = undefined;
  };
  update();
  return disposeArt;
}
