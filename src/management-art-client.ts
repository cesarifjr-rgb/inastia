let disposeArt: (() => void) | undefined;

export function initManagementArt(): () => void {
  if (disposeArt) return disposeArt;
  const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-management-art]"));
  const film = document.querySelector<HTMLVideoElement>(".rivage video");
  if ((!scenes.length && !film) || typeof IntersectionObserver === "undefined") return () => {};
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
    if (!film) return;
    if (!allowed || !visible.has(film)) {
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
  }, { threshold: 0 });
  scenes.forEach((scene) => {
    const drawing = scene.querySelector(".management-art-scene");
    if (drawing) observer.observe(drawing);
  });
  const observeFilm = (): void => {
    if (!film) return;
    const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (network?.saveData || network?.effectiveType?.endsWith("2g") || matchMedia("(prefers-reduced-data: reduce)").matches) return;
    film.onplaying = () => film.classList.add("has-frame");
    film.onerror = () => film.classList.remove("has-frame");
    observer.observe(film);
  };
  // Give the illustration, typography and interactions priority over the film.
  if (document.readyState === "complete") observeFilm();
  else window.addEventListener("load", observeFilm, { once: true });
  const show = (): void => { suspended = false; update(); };
  const hide = (event: PageTransitionEvent): void => {
    suspended = true;
    update();
    if (!event.persisted) disposeArt?.();
  };
  document.addEventListener("visibilitychange", update);
  window.addEventListener("inastia:motion", update);
  window.addEventListener("pageshow", show);
  window.addEventListener("pagehide", hide);
  disposeArt = () => {
    observer.disconnect();
    window.clearTimeout(playTimer);
    window.removeEventListener("load", observeFilm);
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("inastia:motion", update);
    window.removeEventListener("pageshow", show);
    window.removeEventListener("pagehide", hide);
    scenes.forEach((scene) => { scene.dataset.artRunning = "false"; });
    film?.pause();
    disposeArt = undefined;
  };
  update();
  return disposeArt;
}
