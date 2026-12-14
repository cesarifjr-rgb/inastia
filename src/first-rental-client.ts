import { remember, visit } from "./visit.ts";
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
  const jump = find<HTMLButtonElement>("[data-remaining]", checklist)!;
  const groups = checklist.querySelectorAll("fieldset");
  const checks = visit().checks;
  if (typeof checks === "string" && checks.length === inputs.length) {
    inputs.forEach((field, i) => { field.checked = checks[i] === "1"; });
  }
  jump.onclick = () => {
    const next = inputs.find(input => !input.checked);
    next?.focus({ preventScroll:true });
    next?.scrollIntoView({ block:"center", behavior:"instant" });
  };
  const update = (): void => {
    groups.forEach(group => {
      const completed = group.querySelectorAll("input:checked").length;
      find("[data-done]", group)!.textContent = `${completed} / ${group.querySelectorAll("input").length}`;
    });
    const count = inputs.filter(input => input.checked).length;
    jump.hidden = count === inputs.length;
    progress.max = inputs.length;
    progress.value = count;
    status.textContent = `${count} / ${inputs.length} ${status.dataset.countLabel ?? ""}`;
  };
  update();
  panel.hidden = false;
  enableSheet();
  checklist.addEventListener("change", () => {
    update();
    remember({ checks:inputs.map(field => Number(field.checked)).join("") });
  });
  window.addEventListener("pageshow", update);
}
