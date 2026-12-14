import { visit, remember } from "./visit.ts";
import { find } from "./dom.ts";
import { canTurn, turnSheet } from "./strips.ts";

export function initMotion(): void {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = find<HTMLButtonElement>("#motion-toggle");
  const fold = canTurn && find(".binding");
  let paused = reduced.matches || visit().paused === true;
  let cleanup: (() => void) | undefined;
  const illustration = find<HTMLElement>(
    "[data-hospitality-scene]",
  );
  let illustrationVisible = false;
  let suspended = false;
  function updateIllustration(): void {
    if (illustration) {
      illustration.dataset.illustrationActive = String(
        illustrationVisible && !document.hidden && !suspended,
      );
    }
  }
  const illustrationObserver = illustration
    ? new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          illustrationVisible = !!entry?.isIntersecting && entry.intersectionRatio > 0;
          updateIllustration();
        },
        { threshold: 0.001 },
      )
    : undefined;
  if (illustration) {
    updateIllustration();
    illustrationObserver?.observe(illustration);
    document.addEventListener("visibilitychange", updateIllustration);
  }

  const reveal = (element: Element): void => element.classList.add("is-visible");
  function update(): void {
    cleanup?.();
    cleanup = undefined;
    root.dataset.motion = paused ? "paused" : "running";
    toggle?.setAttribute("aria-pressed", String(paused));
    toggle?.setAttribute(
      "aria-label",
      (paused ? toggle.dataset.play : toggle.dataset.pause) ?? "Animations",
    );
    window.dispatchEvent(
      new CustomEvent("inastia:motion", { detail: { paused } }),
    );
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)");
    if (paused) {
      targets.forEach(reveal);
      return;
    }
    if (!fold && !targets.length) return;
    const entrances = new Map<Element, Animation>();
    function enter(element: Element): void {
      const animation = element.animate?.(
        [{ transform: "translateY(10px)" }, { transform: "translateY(0)" }],
        { duration: 250, easing: "ease-out" },
      );
      if (animation) {
        entrances.set(element, animation);
        animation.onfinish = () => entrances.delete(element);
      }
    }
    const observer = new IntersectionObserver(entries => {
      if (paused || suspended) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (fold && entry.target === fold) {
          void turnSheet(fold, "reliure");
          continue;
        }
        reveal(entry.target);
        enter(entry.target);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(element => observer.observe(element));
    if (fold && !fold.classList.contains("ready")) observer.observe(fold);
    const onFocus = (event: FocusEvent): void => {
      if (!(event.target instanceof HTMLElement)) return;
      const block = event.target.closest<HTMLElement>("[data-reveal]");
      if (!block) return;
      observer.unobserve(block);
      entrances.get(block)?.cancel();
      entrances.delete(block);
      reveal(block);
    };
    document.addEventListener("focusin", onFocus);
    cleanup = () => {
      observer.disconnect();
      entrances.forEach(animation => animation.cancel());
      document.removeEventListener("focusin", onFocus);
    };
  }
  toggle?.addEventListener("click", () => {
    paused = !paused;
    remember({ paused });
    update();
  });
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    remember({ paused });
    update();
  });
  update();
  window.addEventListener("pagehide", (event) => {
    suspended = true;
    updateIllustration();
    if (!event.persisted) {
      illustrationObserver?.disconnect();
      document.removeEventListener("visibilitychange", updateIllustration);
    }
    cleanup?.();
    cleanup = undefined;
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      suspended = false;
      updateIllustration();
      update();
    }
  });
}
