import { followLanguage } from "./visit.ts";
import { find } from "./dom.ts";
import { initAdsConsent } from "./consent.ts";
import { initMotion } from "./motion.ts";

const toggle = find<HTMLButtonElement>(".menu-toggle");
const menu = find<HTMLElement>("#mobile-menu");
const main = find<HTMLElement>("main");
const footer = find<HTMLElement>(".site-footer");

function closeMenu(returnFocus = false): void {
  if (!toggle || !menu) return;
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", toggle.dataset.openLabel ?? "Menu");
  menu.hidden = true;
  document.body.classList.remove("menu-open");
  if (main) main.inert = false;
  if (footer) footer.inert = false;
  if (returnFocus) toggle.focus({ preventScroll: true });
}

toggle?.addEventListener("click", () => {
  if (!menu || !toggle) return;
  if (!menu.hidden) {
    closeMenu(true);
    return;
  }
  menu.hidden = false;
  toggle.setAttribute("aria-expanded", "true");
  toggle.setAttribute("aria-label", toggle.dataset.closeLabel ?? "Close menu");
  document.body.classList.add("menu-open");
  if (main) main.inert = true;
  if (footer) footer.inert = true;
  menu.scrollTop = 0;
  menu.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
});

menu?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a");
  if (!link) return;
  closeMenu();
  const url = new URL(link.href);
  if (url.pathname === location.pathname && url.hash) {
    const destination = document.getElementById(url.hash.slice(1));
    destination?.setAttribute("tabindex", "-1");
    destination?.focus({ preventScroll: true });
  }
});

document.addEventListener("keydown", (event) => {
  if (menu?.hidden !== false) return;
  if (event.key === "Escape") {
    closeMenu(true);
    return;
  }
  if (event.key !== "Tab") return;
  const links = Array.from(
    document.querySelectorAll<HTMLElement>(
      ".site-header a, .site-header button",
    ),
  ).filter((element) => element.getClientRects().length > 0);
  const first = links[0];
  const last = links.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
});

matchMedia("(min-width:1024px)").addEventListener("change", (event) => {
  if (event.matches) closeMenu();
});
const services = find<HTMLDetailsElement>(".service-menu");
if (services) {
  document.addEventListener("click", event => {
    // Resolve direct links immediately. Tapping the cookie banner while WebKit
    // is animating its initial fragment would cancel that first scroll.
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('a[href*="#"]')) document.documentElement.classList.add("browsing");
    if (!event.target.closest(".service-menu summary")) services.open = false;
  });
  document.addEventListener("focusin", event => {
    if (event.target instanceof Node && !services.contains(event.target)) services.open = false;
  });
  services.addEventListener("keydown", event => {
    if (event.key === "Escape" && services.open) {
      services.open = false;
      services.querySelector("summary")?.focus();
    }
  });
}
// Only a focused or hovered coastal print has a matching destination.
window.addEventListener("pageswap", ({ viewTransition, activation }) => {
  if (!viewTransition) return;
  const print = find<HTMLAnchorElement>(".zone-list a:is(:hover,:focus)");
  if (!print || print.href !== activation?.entry.url || document.documentElement.dataset.motion !== "running") {
    viewTransition.ready.catch(() => {});
    viewTransition.skipTransition();
  }
});
followLanguage();
initAdsConsent();
initMotion();
