import { receipt } from "./amounts.ts";
import { find } from "./dom.ts";
import { visit, remember, forgetVisit } from "./visit.ts";

export function prepareLetter(form: HTMLFormElement, locale: string): void {
  const say = (a: string, b: string) => locale === "fr" ? a : b;
  const draft = visit();
  const intent = find<HTMLSelectElement>("#contact-intent", form)!;
  const message = find<HTMLTextAreaElement>("#message", form)!;
  const town = find<HTMLInputElement>("#location", form)!;
  const suggestion = find<HTMLButtonElement>("#suggest-town", form)!;
  const situation = find<HTMLSelectElement>("#rentalSituation", form)!;
  const sample = find<HTMLButtonElement>("#suggest-plan", form)!;
  const remove = find<HTMLButtonElement>("#remove-receipt", form)!;
  let previous = "";
  if (document.referrer) {
    const from = new URL(document.referrer);
    if (from.origin === location.origin) previous = from.pathname.split("/").pop() || "";
  }
  const offered = previous === "premiere-mise-en-location-corse" ? "premiere" : draft.situation;
  if (offered && !situation.value) {
    situation.value = offered;
    const field = situation.closest<HTMLElement>("[data-rental-field]");
    if (situation.value && field) {
      // A preselected answer must remain visible and editable.
      field.classList.add("prior-situation");
      find("#contact-project", form)?.before(field);
    }
  }
  // Only pre-defined areas can be suggested. Visiting a sector is not consent
  // to treat it as the actual town, let alone to store an address.
  const source = previous === "contact" ? draft.area : previous;
  const area = Array.from(form.querySelectorAll<HTMLOptionElement>("#service-towns option"))
    .find(option => option.dataset.page === source);
  if (area) {
    remember({ area: source });
    suggestion.textContent = say(`Utiliser ${area.value}`, `Use ${area.value}`);
    suggestion.hidden = false;
    suggestion.onclick = () => {
      town.value = area.value;
      town.dispatchEvent(new Event("input", { bubbles:true }));
      town.focus();
    };
    town.addEventListener("input", () => { suggestion.hidden = !!town.value; });
  }
  // Everything in the letter is visible and editable. Only the exact suggested
  // sentences can be regenerated in another language, never personal text.
  const first = draft.plan === "first";
  const addLabel = first
    ? say("Demander comment démarrer", "Ask about getting started")
    : say("Préparer la reprise", "Ask about taking over");
  const idea = !first && draft.plan !== "transfer" ? "" : first
    ? say("Pour une première mise en location, que dois-je préparer pour la visite et les photos professionnelles ?", "For a first rental, what should I prepare for the visit and the professional photos?")
    : say("Comment reprendre mon annonce et assurer les réservations déjà confirmées ?", "How would you take over my listing and look after my confirmed bookings?");
  let calculation = "";
  if (draft.receipt || draft.includePlan) remember({ receipt:false, sharePrice:false, includePlan:false });
  if (intent.value === "gestion" && !message.value) {
    if (draft.receipt && Array.isArray(draft.price)) {
      const [gross, rate] = draft.price.map(Number);
      if (gross !== undefined && gross >= 0 && gross <= 1000000 && rate !== undefined && rate >= 0 && rate <= 100) {
        const bill = receipt(gross, rate, locale === "en" ? "en-GB" : locale);
        calculation = say(
          `Pour ${bill.gross} de nuitées avec ${bill.rate} de frais de plateforme, je calcule ${bill.commission} d’honoraires TTC et ${bill.balance} avant autres charges. Quels frais supplémentaires dois-je prévoir pour mon logement\u202f?`,
          `On ${bill.gross} of accommodation with a ${bill.rate} platform fee, I get ${bill.commission} in management fees including VAT and ${bill.balance} before other costs. What other costs should I allow for at my property?`,
        );
      }
    }
    message.value = [calculation, draft.includePlan && idea].filter(Boolean).join("\n");
  }
  const has = (line: string) => !!line && message.value.split("\n").includes(line);
  function reflect(): void {
    const included = has(idea);
    // A real answer takes precedence over an example explored in the book.
    // Always leave a previously added sentence removable.
    const conflict = situation.value && situation.value !== "reflexion" && (situation.value === "premiere") !== first;
    sample.hidden = !idea || intent.value !== "gestion" || !included && (conflict || (message.value + "\n" + idea).length > message.maxLength);
    find("span", sample)!.textContent = included ? say("Retirer la suggestion", "Remove suggestion") : addLabel;
    sample.classList.toggle("added", included);
    const attached = has(calculation);
    remove.hidden = !calculation || intent.value !== "gestion" ||
      !attached && (message.value + "\n" + calculation).length > message.maxLength;
    remove.textContent = attached ? say("Retirer le calcul", "Remove calculation")
      : say("Réinsérer le calcul", "Add calculation back");
  }
  function fit(): void {
    message.style.height = "";
    if (message.value) message.style.height = (message.scrollHeight + 2) + "px";
  }
  function toggle(line: string): void {
    message.value = has(line) ? message.value.split("\n").filter(value => value !== line).join("\n")
      : [message.value, line].filter(Boolean).join("\n");
    message.dispatchEvent(new Event("input", { bubbles:true }));
    fit();
    message.focus();
  }
  sample.onclick = () => toggle(idea);
  remove.onclick = () => toggle(calculation);
  reflect();
  fit();
  message.addEventListener("input", reflect);
  situation.addEventListener("change", reflect);
  intent.addEventListener("change", () => {
    if (intent.value !== "gestion") {
      message.value = message.value.split("\n").filter(value => !value || value !== calculation && value !== idea).join("\n");
      fit();
    }
    reflect();
  });
  find(".language-link")?.addEventListener("click", () => {
    if (intent.value === "gestion" && message.value && message.value.split("\n").every(value => value === idea || value === calculation)) {
      remember({ includePlan:has(idea), receipt:has(calculation) });
    }
  });
  form.addEventListener("reset", () => {
    forgetVisit();
    calculation = "";
    message.style.height = "";
    sample.hidden = remove.hidden = suggestion.hidden = true;
    find<HTMLDetailsElement>(".offers", form)!.open = false;
  });
}
