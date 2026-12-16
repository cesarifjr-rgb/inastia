import { find } from "./dom.ts";
import { booking } from "./example.ts";
import { receipt } from "./amounts.ts";
import paper from "./statement.css?inline";
import { remember, visit } from "./visit.ts";

// A visit to the fictional house never changes the real pricing inputs or the letter.
export function readStatement(dialog: HTMLDialogElement): void {
  const style = document.createElement("style");
  style.textContent = paper;
  document.head.append(style);
  const fr = document.documentElement.lang === "fr";
  const say = (a: string, b: string) => fr ? a : b;
  const locale = fr ? "fr" : "en-GB";
  const book = find("#histoire")!;
  const cost = find<HTMLInputElement>("#try-cost")!;
  const form = find(".estimate")!;
  const accept = find<HTMLButtonElement>("button", form)!;
  const feedback = find(".cost-note", form)!;
  const hint = feedback.textContent;
  const early = find<HTMLInputElement>("#ferry-early")!;
  const late = find<HTMLInputElement>("#ferry-late")!;
  const night = find<HTMLInputElement>("#night")!;
  const day = find<HTMLInputElement>(".daylight [value=day]")!;
  const open = find<HTMLButtonElement>("#see-report")!;
  const balanceLink = find("[data-balance-link]", book)!;
  const repairLink = find("[data-repair-link]", book)!;
  const bookmark = find<HTMLButtonElement>(".last-choice", book)!;
  const ribbon = find(".prop.ribbon", book)!;
  const approved = book.querySelectorAll<HTMLElement>("[data-expense]");
  const totals = book.querySelectorAll<HTMLElement>(".ledger div:last-child dd, .example-total strong");
  const money = (value: number) => (value / 100).toLocaleString(locale, {
    style:"currency", currency:"EUR", minimumFractionDigits:value % 100 ? 2 : 0,
  });
  const bill = receipt(booking.nights, booking.rate, locale);
  const choices = ["plan", "guests", "ferry"] as const;
  type Choice = typeof choices[number] | "repair";
  const chapters = { plan:2, guests:3, ferry:4, repair:5 };
  let last: Choice | undefined;
  let cents = 0;

  // The selected caption is also the log entry, in either language.
  function selected(key: typeof choices[number]) {
    return find<HTMLInputElement>('input[name="' + key + '"]:checked', book)!;
  }
  function record(key: Choice): void {
    let text: string;
    if (key === "repair") {
      text = cents
        ? say("Réparation acceptée · ", "Repair approved · ") + money(cents)
        : say("Aucune dépense validée dans cet exemple.", "No cost approved in this example.");
    } else {
      text = find("[data-entry=" + selected(key).value + "]", find("#" + key + "-answer")!)!.textContent!;
    }
    find("[data-log=" + key + "]", dialog)!.textContent = text;
    if (key === last) {
      find("strong", bookmark)!.textContent = text;
      bookmark.hidden = false;
      ribbon.hidden = true;
      find("[aria-current]", dialog)?.removeAttribute("aria-current");
      find("[data-edit=" + key + "]", dialog)!.setAttribute("aria-current", "true");
    }
  }
  function edit(key: Choice): void {
    if (dialog.open) dialog.close();
    find<HTMLInputElement>("#page-" + chapters[key])!.click();
    const control = key !== "repair" ? selected(key) : cents ? accept : cost;
    control.focus({preventScroll:true});
    // A very short screen may need to skip the illustration to reach the controls.
    const box = control.getBoundingClientRect();
    if (box.top < 110 || box.bottom > innerHeight - 28) {
      control.scrollIntoView({ block:"center", behavior:"instant" });
    }
  }
  bookmark.onclick = () => { if (last) edit(last); };
  for (const key of [...choices, "repair"] as const) {
    find("[data-edit=" + key + "]", dialog)!.onclick = () => edit(key);
  }

  function write(amount = 0): void {
    cents = amount;
    balanceLink.hidden = !!amount;
    repairLink.hidden = !amount;
    accept.textContent = (amount ? accept.dataset.undo : accept.dataset.approve)!;
    const remaining = money(bill.balanceCents - amount);
    approved.forEach(row => {
      row.hidden = !amount;
      find("dd", row)!.textContent = amount ? "− " + money(amount) : "";
    });
    totals.forEach(total => { total.textContent = remaining; });
    feedback.textContent = amount ? say("Honoraires inchangés.", "Our fee is unchanged.") : hint;
    record("repair");
  }
  // A localized decimal keyboard can produce either separator, even after
  // switching languages. Parse only whole cents, never an exponent or a prefix.
  function readCost(): number {
    const parts = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(cost.value.trim());
    if (!parts) return 0;
    const amount = Number(parts[1]) * 100 + Number((parts[2] ?? "").padEnd(2, "0"));
    return amount <= 100000000 ? amount : 0;
  }
  // WebKit stops arrow navigation at a form between two chapter radios.
  // This fictional decision has no form, navigation or network request.
  accept.onclick = () => {
    const amount = readCost();
    if (!cents && !amount) {
      cost.setAttribute("aria-invalid","true");
      feedback.textContent = say("Entrez de 0,01 à 1 000 000 €, au centime près.", "Enter €0.01 to €1,000,000, to the nearest cent.");
      cost.focus();
      return;
    }
    cost.removeAttribute("aria-invalid");
    last = "repair";
    write(cents ? 0 : amount);
    if (!cents) feedback.textContent = say("Exemple annulé. Honoraires inchangés.", "Approval undone. Our fee is unchanged.");
  };
  cost.onkeydown = event => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      accept.focus({preventScroll:true});
      accept.click();
    }
  };
  cost.oninput = () => {
    cost.removeAttribute("aria-invalid");
    if (cents) {
      last = "repair";
      write();
    } else if (feedback.textContent !== hint) feedback.textContent = hint;
  };
  // The ferry and the cover share the same light. Keep the log current even
  // when the reader uses the switch on the cover to change the time of day.
  const light = () => { (night.checked ? late : early).checked = true; };
  light();
  find(".daylight")!.addEventListener("change", () => {
    light();
    record("ferry");
  });
  for (const key of choices) {
    // A click on an already selected default is a decision too.
    const group = selected(key).closest(".start-plan")!;
    const choose = (event: Event) => {
      if (!(event.target instanceof HTMLInputElement)) return;
      if (event.type === "click" && last === key) return;
      last = key;
      if (key === "ferry" && night.checked !== late.checked) (late.checked ? night : day).click();
      else record(key);
    };
    group.addEventListener("click", choose);
    group.addEventListener("change", choose);
  }
  window.addEventListener("pageshow", () => {
    light();
    choices.forEach(record);
    if (cents && cents !== readCost()) write();
  });
  form.hidden = false;
  // Only a deliberate language switch carries the last bookmark and approved
  // sample amount. Never copy an unfinished field or reuse it on another visit.
  const copy = visit().storyCopy;
  if (copy) remember({ storyCopy:undefined });
  if (copy && copy.path === location.pathname && Date.now() - copy.at < 60000 &&
      Number.isInteger(copy.cents) && copy.cents >= 0 && copy.cents <= 100000000) {
    last = copy.last === "repair" ? "repair" : choices.find(key => key === copy.last);
    if (copy.cents) cost.value = String(copy.cents / 100).replace(".", fr ? "," : ".");
    write(copy.cents);
  } else write();
  choices.forEach(record);
  const language = find<HTMLAnchorElement>(".language-link")!;
  language.addEventListener("click", () => {
    if (language.hash.startsWith("#page-")) language.hash = "histoire";
    if (last || cents) remember({ storyCopy: { cents, last, at:Date.now(), path:language.pathname } });
  });

  if (!dialog.showModal) return;
  open.hidden = false;
  open.onclick = () => {
    open.focus({ preventScroll:true });
    dialog.showModal();
    dialog.scrollTop = 0;
    if (document.documentElement.dataset.motion !== "running") return;
    // The sheet lifts at its lower fold. The ribbon settles as the page lands.
    const easing = "cubic-bezier(.19,.8,.28,1)";
    dialog.animate([
      { opacity:.25, transform:"perspective(1550px) rotateX(-9deg) translateY(40px)", transformOrigin:"50% 85%" },
      { opacity:1, transform:"none", transformOrigin:"50% 85%" },
    ], { duration:420, easing });
    if (!last) find(".report-stamp", dialog)!.animate([
      { transform:"translateY(-90%)" }, { transform:"translateY(5%)", offset:.76 }, { transform:"none" },
    ], { duration:425, delay:115, fill:"backwards", easing });
  };
  find("[data-dismiss]", dialog)!.onclick = () => dialog.close();
  find("a", dialog)!.onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  find("[data-print-report]", dialog)!.onclick = () => window.print();
}
