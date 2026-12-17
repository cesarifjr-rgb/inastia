import { compactThreshold, constrained, lightData, network, preferSmall } from "./media.ts";

// All choices are local to this page. Reuse existing transfers, never a speed probe.
const selected = new WeakSet<HTMLVideoElement>();
let lastWait = -Infinity;

function throughput(): number {
  const now = performance.now();
  if (lightData || constrained() || now - lastWait < 30_000) return 0;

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
  if (sample) return .008 * sample.encodedBodySize / Math.max(1, sample.responseEnd - sample.responseStart);
  return network?.downlink ?? Infinity;
}

// Decide only at the first play, keeping the original decoder, range and time
// on pause, replay, seek and page turns. Native <source> selection handles codecs.
export function playVideo(video: HTMLVideoElement, kind: "chapter" | "film"): Promise<void> {
  if (!selected.has(video)) {
    selected.add(video);
    const rate = throughput();
    // The largest desktop chapters average 1.73 Mbps. Leave room for bursts in the first seconds.
    const chapter = kind === "chapter";
    if (chapter && rate < compactThreshold) preferSmall(video, "source[data-eco]");
    else if (rate < (chapter ? 2.4 : 1.6) && !matchMedia("(max-width: 760px)").matches) {
      preferSmall(video, "source[media]:not([data-eco])");
    }
    video.addEventListener("waiting", () => {
      // A decoder may emit waiting on a fully cached seek or replay.
      if (video.networkState === video.NETWORK_LOADING && video.readyState < video.HAVE_FUTURE_DATA
        && !video.seeking && !video.paused && video.currentTime > .1) lastWait = performance.now();
    });
  }
  return video.play();
}
