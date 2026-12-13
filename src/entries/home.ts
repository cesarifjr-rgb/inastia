import "./owners.ts";
import { initManagementArt } from "../management-art-client.ts";
import { find } from "../dom.ts";
import { enableDrag } from "../key-client.ts";
import { initPricing } from "../pricing-client.ts";

initManagementArt(enableDrag);
initPricing();

// One focusable list supports touch scrolling, with manual controls for readers
// who prefer to advance the guestbook one review at a time.
const book = find("#review-pages");
const controls = find(".review-controls");
if (book && controls) {
  const [first, second] = book.querySelectorAll<HTMLElement>(".review-card");
  if (first && second) controls.hidden = false;
  controls.querySelectorAll("button").forEach((button, index) => {
    button.onclick = () => {
      if (!first || !second) return;
      const stride = second.offsetLeft - first.offsetLeft;
      const count = book.childElementCount;
      const current = Math.round(book.scrollLeft / stride);
      const next = (current + (index ? 1 : -1) + count) % count;
      book.scrollTo({ left: next * stride });
    };
  });
}

// The link also points to the inline film, including on JavaScript-free visits.
const screen = find<HTMLDialogElement>("#cinema")!;
const reel = find<HTMLVideoElement>("video", screen)!;
find(".book-spine")!.onclick = (event) => {
  if (!screen.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  screen.showModal();
  void reel.play().catch(() => {});
};
screen.onclose = () => reel.pause();
