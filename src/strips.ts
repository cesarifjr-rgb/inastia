// Both mechanisms are rendered as sheets of true camera poses. Keep the
// static pair on screen until the complete sheet has been decoded.
const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
export const lightData = network?.saveData || network?.effectiveType?.endsWith("2g")
  || matchMedia("(prefers-reduced-data: reduce)").matches;
export const canTurn = !lightData &&
  CSS.supports("background-position", "calc(mod(1,6) * 20%) calc(round(down,1,6) * 1%)");

export function turnSheet(element: HTMLElement, name: string, accept: () => boolean = () => true): void {
  const stripe = new Image();
  stripe.src = `/images/${name}${matchMedia("(max-width:760px)").matches ? "-mobile" : ""}.webp`;
  void stripe.decode().then(() => {
    if (!accept()) return;
    element.style.setProperty("--frames", `url(${stripe.src})`);
    element.classList.add("ready");
  }).catch(() => {});
}
