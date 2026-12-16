// Only the moving ink and paper folds are stored as sequences. Keep the
// static pair on screen until the complete sheet has been decoded.
const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
export const lightData = network?.saveData || network?.effectiveType?.endsWith("2g")
  || matchMedia("(prefers-reduced-data: reduce)").matches;
export const canTurn = !lightData &&
  CSS.supports("background-position", "calc(mod(1,6) * 20%) calc(round(down,1,6) * 1%)");

export async function turnSheet(element: HTMLElement, name: string, accept: () => boolean = () => true): Promise<void> {
  // Wait for the two static faces first. The lazy picture also tells us
  // which encoding the browser can display, with no extra format probe.
  const still = [...element.querySelectorAll("img")].find(img => img.offsetWidth);
  if (!still) return;
  try {
    await still.decode();
    if (!accept()) return;
    const format = still.currentSrc.endsWith(".avif") ? "avif" : "webp";
    const stripe = new Image();
    stripe.src = `/images/${name}${matchMedia("(max-width:760px)").matches ? "-mobile" : ""}.${format}`;
    await stripe.decode();
    if (!accept()) return;
    element.style.setProperty("--frames", `url(${stripe.src})`);
    element.classList.add("ready");
  } catch {
    // Keep the original pair and the native controls on a failed decode.
  }
}
