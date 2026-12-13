import { find } from "./dom.ts";

// A tap activates the native label. A horizontal drag scrubs actual camera
// poses. Hand vertical movement back to the browser, including on cancellation.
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
