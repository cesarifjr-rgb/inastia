import { find } from "./dom.ts";
export function initMobileContact(): void {
  const main = find("main");
  const primary = main?.querySelector<HTMLAnchorElement>(
    ':is(.home-hero,.page-hero,.intendance-hero,.first-hero) .button[href*="/contact?"]',
  );
  if (!main || !primary || !("IntersectionObserver" in window)) return;

  // Reuse the page's actual wording and intention, including audit and home care.
  const reminder = document.createElement("div");
  reminder.className = "mobile-contact";
  reminder.hidden = true;
  const link = primary.cloneNode(true) as HTMLAnchorElement;
  link.removeAttribute("id");
  link.className = "button";
  link.title = primary.textContent ?? "";
  link.dataset.contactPlacement = "mobile_sticky";
  reminder.append(link);

  const mobile = matchMedia("(max-width: 699px)");
  const consent = find("#ads-consent");
  const alternatives = document.querySelectorAll<HTMLElement>('main .button[href*="/contact?"], .album, .key-story, .review-controls, .site-footer');
  main.append(reminder);
  const visible = new Set<Element>();
  const update = (): void => {
    const editing = document.activeElement?.matches('input:not([type=checkbox],[type=radio]), textarea, select, [contenteditable=true]');
    const keyboard = window.visualViewport && window.visualViewport.height < window.innerHeight * 0.8;
    reminder.hidden = !mobile.matches || primary.getBoundingClientRect().bottom > 0
      || visible.size > 0 || consent?.hidden === false || document.body.classList.contains("menu-open")
      || Boolean(editing || keyboard);
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  // Exclude the part of a previous section concealed by the fixed header.
  }, { rootMargin: "-68px 0px 0px" });
  for (const element of alternatives) observer.observe(element);
  const overlays = new MutationObserver(update);
  if (consent) overlays.observe(consent, { attributes: true, attributeFilter: ["hidden"] });
  overlays.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  mobile.addEventListener("change", update);
  document.addEventListener("focusin", update);
  document.addEventListener("focusout", () => requestAnimationFrame(update));
  window.visualViewport?.addEventListener("resize", update);
  window.addEventListener("pageshow", update);
}
