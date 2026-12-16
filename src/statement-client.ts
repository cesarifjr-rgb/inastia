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
  const feedback = find("#cost-feedback")!;
  const hint = feedback.textContent;
  const early = find<HTMLInputElement>("#ferry-early")!;
  const late = find<HTMLInputElement>("#ferry-late")!;
  const night = find<HTMLInputElement>("#night")!;
  const day = find<HTMLInputElement>(".daylight [value=day]")!;
  const open = find<HTMLButtonElement>("#see-report")!;
  const approved = findAll("[data-expense]");
  const totals = findAll(".ledger div:last-child dd");
  const money = (value: number) => (value / 100).toLocaleString(locale, {
    style:"currency", currency:"EUR", minimumFractionDigits:value % 100 ? 2 : 0,
  });
  const bill = receipt(booking.nights, booking.rate, locale);
  let cents = 0;

  function findAll(selector: string) { return book.querySelectorAll<HTMLElement>(selector); }
  function log(key: string, value: string): void {
    find(`[data-log="${key}"]`, dialog)!.textContent = value;
  }
  function record(): void {
    const first = find<HTMLInputElement>("#plan-first")!.checked;
    const four = find<HTMLInputElement>("#guests-four")!.checked;
    log("plan", first
      ? say("Photos professionnelles et mise en ligne de l’annonce.", "Professional photos and new listing published.")
      : say("Reprise de l’annonce et des réservations confirmées.", "Existing listing and confirmed bookings taken over."));
    log("guests", four
      ? say("4 voyageurs, 2 lits doubles et 4 jeux de serviettes.", "4 guests, 2 double beds and 4 towel sets.")
      : say("2 voyageurs, 1 lit double et 2 jeux de serviettes.", "2 guests, 1 double bed and 2 towel sets."));
    log("ferry", early.checked
      ? say("Ferry en avance. Préparation vérifiée avant la remise des clés.", "Early ferry. Readiness checked before handover.")
      : say("Ferry en retard. Remise des clés décalée et accès expliqué.", "Late ferry. Handover rescheduled and directions given."));
    log("repair", cents
      ? say("Fuite du robinet. Coût accepté dans l’exemple, plombier accueilli et réparation vérifiée.", "Leaking tap. Cost approved in the example, plumber let in and repair checked.")
      : say("Fuite signalée. Aucune dépense validée dans cet exemple.", "Leak reported. No cost approved in this example."));
  }
  function write(amount = 0): void {
    cents = amount;
    accept.textContent = (amount ? accept.dataset.undo : accept.dataset.approve)!;
    const price = money(amount);
    const remaining = money(bill.balanceCents - amount);
    approved.forEach(row => {
      row.hidden = !amount;
      find("dd", row)!.textContent = amount ? "− " + price : "";
    });
    totals.forEach(total => { total.textContent = remaining; });
    feedback.textContent = !amount ? hint : say(
      `Avec ${price} de frais, le solde passe à ${remaining} avant autres charges. Honoraires inchangés.`,
      `After a ${price} repair, the balance is ${remaining} before other costs. Our fee is unchanged.`,
    );
  }
  // WebKit stops arrow navigation at a form between two chapter radios.
  // This rehearsal is local. Check the field itself, with no form to submit.
  accept.onclick = () => {
    if (!cost.reportValidity()) return;
    write(cents ? 0 : Math.round(cost.valueAsNumber * 100));
  };
  cost.onkeydown = event => {
    if (event.key === "Enter") {
      event.preventDefault();
      accept.click();
    }
  };
  cost.oninput = () => {
    write();
    cost.setAttribute("aria-invalid", String(!cost.validity.valid && !cost.validity.valueMissing));
  };
  cost.oninvalid = () => {
    cost.setAttribute("aria-invalid","true");
    feedback.textContent = say("Entrez de 0,01 à 1 000 000 €, au centime près.", "Enter €0.01 to €1,000,000, to the nearest cent.");
  };
  // Two controls on the same spread of the story. The ferry also sets
  // the light of the key illustration and the final double page.
  const light = () => { (night.checked ? late : early).checked = true; };
  light();
  find(".daylight")!.addEventListener("change", light);
  find("#ferry")!.addEventListener("change", () => { (late.checked ? night : day).click(); });
  window.addEventListener("pageshow", () => {
    light();
    if (cents !== Math.round(cost.valueAsNumber * 100)) write();
  });
  form.hidden = false;
  // Only a deliberate language switch can carry the approved sample amount.
  // Do not copy an unfinished field or reuse it on a subsequent visit.
  const copy = visit().storyCopy;
  if (copy) remember({ storyCopy:undefined });
  if (copy && copy.path === location.pathname && Date.now() - copy.at < 60000 &&
      Number.isInteger(copy.cents) && copy.cents > 0 && copy.cents <= 100000000) {
    cost.value = String(copy.cents / 100);
    write(copy.cents);
  } else write();
  const language = find<HTMLAnchorElement>(".language-link")!;
  language.addEventListener("click", () => {
    if (language.hash.startsWith("#page-")) language.hash = "histoire";
    if (cents) remember({ storyCopy: { cents, at:Date.now(), path:language.pathname } });
  });

  if (!dialog.showModal) return;
  open.hidden = false;
  open.onclick = () => {
    record();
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
    find(".report-stamp", dialog)!.animate([
      { transform:"translateY(-90%)" }, { transform:"translateY(5%)", offset:.76 }, { transform:"none" },
    ], { duration:425, delay:115, fill:"backwards", easing });
    find(".ledger div:last-child", dialog)!.animate([
      { opacity:0, transform:"translateY(5px)" }, { opacity:1, transform:"none" },
    ], { duration:240, delay:180, fill:"backwards", easing });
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
