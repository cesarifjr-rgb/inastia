export const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection;
export const lightData = network?.saveData || network?.effectiveType?.endsWith("2g")
  || matchMedia("(prefers-reduced-data: reduce)").matches;
export const compactThreshold = 1.6;
export const constrained = () => network?.saveData || /[23]g$/.test(network?.effectiveType ?? "")
  || (network?.downlink ?? Infinity) < compactThreshold;

export function preferSmall(video: HTMLVideoElement, selector: string): boolean {
  // Explicit load() fetches bytes even with preload="none" and blocked autoplay.
  // Setting src lets the browser defer the request until play is accepted.
  const source = [...video.querySelectorAll<HTMLSourceElement>(selector)].find(s => video.canPlayType(s.type));
  if (!source || source.src === video.src) return false;
  video.src = source.src;
  return true;
}
