import { receipt } from "./amounts.ts";
import { visit, remember } from "./visit.ts";
import { enableSheet } from "./takeaway-client.ts";
import { find } from "./dom.ts";
export function initPricing(): void {
  const calculator = find<HTMLElement>("[data-pricing-calculator]");
  if (!calculator) return;
  const revenue = find<HTMLInputElement>("#pricing-revenue", calculator);
  const platformRate = find<HTMLInputElement>("#pricing-platform-rate", calculator);
  const platformFees = find<HTMLElement>("[data-platform-fees]", calculator);
  const managementFees = find<HTMLElement>("[data-management-fees]", calculator);
  const balance = find<HTMLElement>("[data-pricing-balance]", calculator);
  const error = find<HTMLElement>("[data-pricing-error]", calculator);
  if (!revenue || !platformRate || !platformFees || !managementFees || !balance || !error) return;
  const trigger = enableSheet();
  const [gross, rate] = calculator.querySelectorAll<HTMLElement>(".print-value");
  const share = find<HTMLInputElement>("#include-receipt", calculator)!;
  const fields = [revenue, platformRate];
  const saved = visit().price;
  if (Array.isArray(saved)) fields.forEach((f, index) => {
    if (typeof saved[index] === "string") f.value = saved[index];
  });
  const locale = calculator.dataset.locale === "en" ? "en-GB" : "fr";
  function update(): boolean {
    const invalid = fields.find(f => !f.value || !f.validity.valid);
    fields.forEach(f => f.setAttribute("aria-invalid", String(!f.value || !f.validity.valid)));
    error!.hidden = !invalid;
    if (trigger) trigger.disabled = !!invalid;
    share.disabled = !!invalid;
    if (invalid) {
      share.checked = false;
      const msg = invalid.dataset[invalid.validity.stepMismatch ? "step" : "limit"];
      error!.textContent = msg || "";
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
    field.addEventListener("input", () => {
      remember({ price: update() ? [revenue.value, platformRate.value] : undefined, receipt: false });
    });
  }
  share.parentElement!.hidden = false;
  find("a.button", calculator)?.addEventListener("click", event => {
    if (update() && share.checked) {
      if (!remember({ price: [revenue.value, platformRate.value], receipt: true })) {
        event.preventDefault();
        share.checked = false;
        share.parentElement!.hidden = true;
        find<HTMLParagraphElement>(".no-storage", calculator)!.hidden = false;
      }
    } else if (visit().receipt) remember({ receipt: false });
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
