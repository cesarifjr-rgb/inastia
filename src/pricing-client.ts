import { receipt } from "./amounts.ts";
import { visit, remember } from "./visit.ts";
import { enableSheet } from "./takeaway-client.ts";
import { find } from "./dom.ts";
export function initPricing(): void {
  const calculator = find<HTMLElement>("[data-pricing-calculator]");
  if (!calculator) return;
  const [revenue, platformRate] = calculator.querySelectorAll<HTMLInputElement>(".pricing-input input");
  const [platformFees, managementFees, balance] = calculator.querySelectorAll<HTMLElement>(".pricing-results dd");
  const error = find<HTMLElement>("[data-pricing-error]", calculator);
  if (!revenue || !platformRate || !platformFees || !managementFees || !balance || !error) return;
  const trigger = enableSheet();
  const [gross, rate] = calculator.querySelectorAll<HTMLElement>(".print-value");
  const share = find<HTMLInputElement>("#include-receipt", calculator)!;
  const fields = [revenue, platformRate];
  const incomplete = (f: HTMLInputElement) => !f.value || !f.validity.valid;
  const { price: saved, sharePrice } = visit();
  share.checked = !!sharePrice && !!saved;
  if (Array.isArray(saved)) fields.forEach((f, index) => {
    if (typeof saved[index] === "string") f.value = saved[index];
  });
  const locale = calculator.dataset.locale === "en" ? "en-GB" : "fr";
  function update(): boolean {
    const invalid = fields.find(incomplete);
    fields.forEach(f => f.setAttribute("aria-invalid", String(incomplete(f))));
    error!.hidden = !invalid;
    if (trigger) trigger.disabled = !!invalid;
    // A transient invalid amount must never change the owner's choice.
    share.disabled = !!invalid && !share.checked;
    if (invalid) {
      const msg = invalid.dataset[invalid.validity.stepMismatch ? "step" : "limit"];
      error!.textContent = (msg || "") + (!share.checked ? "" : locale === "fr"
        ? " Corrigez cette valeur ou décochez la reprise du calcul."
        : " Correct this value or untick the option to include the calculation.");
      invalid.closest(".pricing-input-row")!.after(error!);
      platformFees!.textContent = managementFees!.textContent = balance!.textContent = "—";
      if (gross && rate) gross.textContent = rate.textContent = "—";
      return false;
    }
    const bill = receipt(revenue!.valueAsNumber, platformRate!.valueAsNumber, locale);
    if (gross && rate) {
      gross.textContent = bill.gross;
      rate.textContent = bill.rate;
    }
    platformFees!.textContent = "− " + bill.fees;
    managementFees!.textContent = "− " + bill.commission;
    balance!.textContent = bill.balance;
    return true;
  }
  for (const field of fields) {
    field.disabled = false;
    field.oninput = () => save(false);
  }
  share.parentElement!.hidden = false;
  function save(send: boolean) {
    const valid = update();
    return remember({
      price: valid ? [revenue!.value, platformRate!.value] : undefined,
      sharePrice: valid && share.checked, receipt: valid && send && share.checked,
    });
  }
  share.onchange = () => save(false);
  const destination = find<HTMLAnchorElement>("a.button", calculator)!.href;
  const links = [destination, destination.split("?")[0]];
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !(event.target instanceof Element) || !links.includes(event.target.closest("a")?.href)) return;
    const stored = save(true);
    if (!share.checked) return;
    const invalid = fields.find(incomplete);
    if (invalid) {
      event.preventDefault();
      invalid.focus();
    } else if (!stored) {
      event.preventDefault();
      share.checked = false;
      share.parentElement!.hidden = true;
      const warning = find<HTMLElement>(".no-storage", calculator)!;
      warning.hidden = false;
      warning.focus();
    }
  });
  // History may restore controls after module execution, even after pageshow.
  // Read the live fields, never overwrite the restored values with defaults.
  window.addEventListener("pageshow", () => { update(); window.setTimeout(update, 0); });
  window.addEventListener("popstate", () => window.setTimeout(update, 0));
  window.addEventListener("beforeprint", update);
  trigger?.addEventListener("click", e => {
    if (!update()) e.stopImmediatePropagation();
  }, true);
  update();
}
