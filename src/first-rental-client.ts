import { enableSheet } from "./takeaway-client.ts";
import { find } from "./dom.ts";
export function initFirstRental(): void {
  const checklist = find<HTMLElement>("[data-first-checklist]");
  if (!checklist) return;
  const inputs = [...checklist.querySelectorAll<HTMLInputElement>("input")];
  const progress = checklist.querySelector<HTMLProgressElement>("progress");
  const status = checklist.querySelector<HTMLElement>('[role="status"]');
  const panel = progress?.parentElement;
  if (!progress || !status || !panel) return;
  const update = (): void => {
    const count = inputs.filter(input => input.checked).length;
    progress.max = inputs.length;
    progress.value = count;
    status.textContent = `${count} / ${inputs.length} ${status.dataset.countLabel ?? ""}`;
  };
  update();
  panel.hidden = false;
  enableSheet();
  checklist.addEventListener("change", update);
  window.addEventListener("pageshow", update);
}
