export const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection;
export const lightData = network?.saveData || network?.effectiveType?.endsWith("2g")
  || matchMedia("(prefers-reduced-data: reduce)").matches;
export const compactThreshold = 1.25;
export const constrained = () => network?.saveData || /[23]g$/.test(network?.effectiveType ?? "")
  || (network?.downlink ?? Infinity) < compactThreshold;

export function preferSmall(video: HTMLVideoElement, selector: string): void {
  video.querySelectorAll(selector).forEach(source => source.removeAttribute("media"));
  video.load();
}
