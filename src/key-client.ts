import { find } from "./dom.ts";
import { canTurn, turnSheet } from "./strips.ts";

// The key and the book share a lazy entry. Nothing on the front cover
// needs to read the scene's computed style when the reader changes the light.
export function syncKeyArt(key: HTMLElement): void {
  if (!canTurn) return;
  let visible = false;
  let print = "";
  const update = (): void => {
    const pose = getComputedStyle(key).getPropertyValue("--scene").trim();
    if (print === pose) return;
    key.classList.remove("ready");
    print = "";
    if (!visible || document.hidden || document.documentElement.dataset.motion !== "running") return;
    print = pose;
    void turnSheet(key, pose === "0" ? "geste" : "geste-" + pose, () => print === pose);
  };
  // On a long scroll to the last page the key can cross the viewport.
  // Only fetch its poses if the visitor stops here. Taps still work at once.
  let approach: number | undefined;
  const observe = new IntersectionObserver(entries => {
    clearTimeout(approach);
    visible = false;
    if (!entries.at(-1)!.isIntersecting) return;
    approach = window.setTimeout(() => {
      visible = true;
      update();
    }, 170);
  }, { rootMargin:"-120px 0px -85px" });
  observe.observe(key);
  for (const choice of document.querySelectorAll(".daylight,.moments")) choice.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("inastia:motion", update);
  window.addEventListener("pageshow", update);
}

// A tap activates the native label. A horizontal drag turns the dial through its
// engraved frames. Hand vertical movement back to the browser, including on cancellation.
export function enableDrag(key: HTMLElement): void {
  const toggle = find<HTMLInputElement>("#turn-key")!;
  let dragged = false;
  key.ondragstart = () => false;
  key.onclick = event => {
    if (dragged) event.preventDefault();
  };
  key.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    if (!key.classList.contains("ready") || document.documentElement.dataset.motion !== "running") return;
    const start = event.clientX;
    const width = key.offsetWidth;
    key.setPointerCapture(event.pointerId);
    let progress = 0;
    key.onpointermove = move => {
      const distance = Math.abs(move.clientX - start);
      if (!dragged && distance < 8) return;
      if (!dragged) key.classList.add("dragging");
      dragged = true;
      progress = Math.min(1, distance * 2 / width);
      key.style.setProperty("--drag", String(Math.round((toggle.checked ? 1 - progress : progress) * 35)));
    };
    key.onlostpointercapture = () => {
      key.onlostpointercapture = null;
      key.classList.remove("dragging");
      key.style.removeProperty("--drag");
      key.onpointerup = key.onpointermove = null;
    };
    key.onpointerup = () => {
      if (progress >= .5) toggle.click();
    };
  };
}
