import { compactThreshold, constrained, lightData, network, preferSmall } from "./media.ts";

// All choices are local to this page. Reuse existing transfers, never a speed probe.
const selected = new WeakSet<HTMLVideoElement>();
let lastWait = -Infinity;
const verySlow = .6;

function throughput(): number {
  const now = performance.now();
  // Even after an underflow, keep measuring. Some links are too slow
  // for the regular low-data clips (up to 0.55 Mbps before bursts).
  const limit = lightData || constrained() || now - lastWait < 30_000 ? verySlow : Infinity;

  // Prefer a completed clip over stills (which often load in parallel). Cached
  // responses and the paced 55 s screening don't measure network throughput.
  const resources = (performance.getEntriesByType?.("resource") ?? []) as PerformanceResourceTiming[];
  let sample: PerformanceResourceTiming | undefined;
  for (const r of resources) {
    if (!r.transferSize || r.transferSize < r.encodedBodySize || !r.responseStart || !r.responseEnd) continue;
    if (r.encodedBodySize < 96_000 || now - r.responseEnd > 45_000) continue;
    if (!r.name.startsWith(location.origin + "/")) continue;
    const clip = /\/films\/(histoire|cap)-/.test(r.name);
    if (!clip && !r.name.includes("/images/")) continue;
    if (sample) {
      const previousClip = sample.name.includes("/films/");
      if (previousClip !== clip ? previousClip : sample.responseEnd > r.responseEnd) continue;
    }
    sample = r;
  }
  const measured = sample ? .008 * sample.encodedBodySize / Math.max(1, sample.responseEnd - sample.responseStart) : Infinity;
  return Math.min(limit, measured, network?.downlink ?? Infinity);
}

// The previous transfer can overestimate the speed of the next one. Allow
// one smaller request while the poster is still visible, never during playback.
async function startChapter(video: HTMLVideoElement): Promise<void> {
  let retry: Promise<void> | undefined;
  const timer = window.setTimeout(() => {
    // WebKit reports NETWORK_IDLE while it waits for the first byte range.
    if (document.hidden || !video.isConnected || video.paused || video.seeking || video.currentTime !== 0
      || !video.currentSrc || video.error || video.readyState >= video.HAVE_CURRENT_DATA) return;
    if (preferSmall(video, "source[data-low]")) {
      lastWait = performance.now();
      retry = video.play();
    }
  }, 2400);
  try {
    await video.play();
  } catch (error) {
    // Replacing src aborts the original play promise. Keep the caller
    // attached to the replacement, including any real playback error.
    if (!retry) throw error;
    return retry;
  } finally {
    clearTimeout(timer);
  }
}

// Keep the chosen decoder, range and time on pause, replay, seek and page turns.
export function playVideo(video: HTMLVideoElement, kind: "chapter" | "film"): Promise<void> {
  if (!selected.has(video)) {
    selected.add(video);
    const rate = throughput();
    // The largest desktop chapters average 1.73 Mbps. Leave room for bursts in the first seconds.
    const chapter = kind === "chapter";
    if (chapter && rate < compactThreshold) {
      preferSmall(video, rate < verySlow ? "source[data-low]" : "source[data-eco]");
    } else if (rate < (chapter ? 3 : compactThreshold) && !matchMedia("(max-width: 760px)").matches) {
      preferSmall(video, "source[media]:not([data-eco], [data-low])");
    }
    video.addEventListener("waiting", () => {
      // A decoder may emit waiting on a fully cached seek or replay.
      if (video.networkState === video.NETWORK_LOADING && video.readyState < video.HAVE_FUTURE_DATA
        && !video.seeking && !video.paused && video.currentTime > .1) lastWait = performance.now();
    });
    if (chapter && rate >= verySlow) return startChapter(video);
  }
  return video.play();
}
