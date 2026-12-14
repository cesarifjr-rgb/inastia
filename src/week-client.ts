// Track the actual Bézier in CSS pixels. A tap during a stroke cancels the
// previous nib, and a reduced-motion or hidden page gets the finished mark.
export function pen(): void {
  const sheet = document.getElementById("semaine")!;
  const nib = sheet.querySelector<SVGElement>(".nib")!;
  let cancel = () => {};
  window.addEventListener("pagehide", () => cancel());
  window.addEventListener("inastia:motion", () => cancel());
  document.addEventListener("visibilitychange", () => cancel());
  window.addEventListener("resize", () => cancel());
  sheet.addEventListener("click", event => {
    if (!(event.target instanceof HTMLInputElement)) return;
    cancel();
    if (document.documentElement.dataset.motion !== "running" || document.hidden) return;
    const path = event.target.parentElement!.querySelector("path")!;
    const size = path.ownerSVGElement!.getBoundingClientRect();
    const bounds = sheet.getBoundingClientRect();
    const length = path.getTotalLength();
    const start = performance.now();
    let frame = 0;
    cancel = () => {
      cancelAnimationFrame(frame);
      nib.setAttribute("hidden", "");
      nib.removeAttribute("style");
      path.removeAttribute("style");
    };
    function tick(time: number): void {
      const ms = Math.max(0, time - start);
      if (ms >= 890) return cancel();
      const p = Math.min(1, Math.max(0, (ms - 82) / 682));
      const progress = p * p * (3 - 2 * p);
      const point = path.getPointAtLength(progress * length);
      const lift = Math.max(0, (82-ms)/82, (ms-764)/126);
      const x = size.left - bounds.left + point.x / 360 * size.width + lift * 11;
      const y = size.top - bounds.top + point.y / 52 * size.height - lift * 17;
      nib.style.opacity = String(Math.min(1, ms / 55, (890-ms) / 80));
      nib.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) rotate(${41 + 3.2 * Math.sin(progress * Math.PI * 2) + lift * 3}deg)`;
      path.style.strokeDashoffset = String(1 - progress);
      frame = requestAnimationFrame(tick);
    }
    nib.removeAttribute("hidden");
    path.style.strokeDasharray = "1.04 1.04";
    tick(start);
  });
}
