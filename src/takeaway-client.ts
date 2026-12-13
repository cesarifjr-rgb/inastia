import { find } from "./dom.ts";

// No data leaves the browser. Only a deliberate request for a sheet changes
// the page layout. Standard printing and print preview retain the whole page.
export function enableSheet(): HTMLButtonElement | null {
  const trigger = find<HTMLButtonElement>(".print-button");
  if (trigger && typeof window.print === "function") {
    trigger.hidden = false;
    trigger.onclick = () => {
      document.body.classList.add("printing");
      window.addEventListener("afterprint", () => document.body.classList.remove("printing"), { once:true });
      window.print();
    };
  }
  return trigger;
}
