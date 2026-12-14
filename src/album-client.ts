import { pen } from "./start-client.ts";
// Enhance the book, key and reviews together on first approach.
import { lightData } from "./strips.ts";
import { find } from "./dom.ts";
import { enableDrag, syncKeyArt } from "./key-client.ts";
import { settleBook, turn } from "./page-turn.ts";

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

const key = find(".key-object");
if (key) {
  enableDrag(key);
  syncKeyArt(key);
}

pen();
const root = find("#histoire")!;
// Warm the other stills only as the reader approaches the illustrations.
root.removeAttribute("data-album");
const spread = [...root.querySelectorAll<HTMLElement>(".spread")];
const choices = [...root.querySelectorAll<HTMLInputElement>(".chapter input")];
const motion = () => document.documentElement.dataset.motion === "running";
const chosen = () => choices.findIndex(input => input.checked);
let selected = chosen();

const films = spread.map(page => find<HTMLVideoElement>("video", page)!);
// The contract enters from below. Wait for the bottom of the sheet
// so the reader sees the pen touch the paper before the first loop.
const signing = films[0]!;
const nib = find(".signature-line", spread[0])!;
const near = new Set<Element>();
const paused = new Set<HTMLVideoElement>();
const requested = new Set<HTMLVideoElement>();
const screen = find<HTMLDialogElement>("#cinema")!;
let away = false;
let timer: number | undefined;
let turning = 0;
function sync(): void {
  clearTimeout(timer);
  const film = films[selected]!;
  const active = !away && !screen.open && !document.hidden && !document.body.classList.contains("menu-open");
  for (const movie of films) {
    if (!movie.paused && (movie !== film || !active || !near.has(movie))) movie.pause();
  }
  const ready = film !== signing || near.has(nib) || film.classList.contains("exposed");
  if (active && near.has(film) && film.paused && !film.ended && !paused.has(film)
    && (requested.has(film) || motion() && !lightData && ready)) {
    // A quick scroll past the book must not trigger a download.
    timer = window.setTimeout(() => {
      void film.play().catch(error => {
        if (film === signing && error?.name !== "AbortError") nib.classList.remove("blank");
      });
    }, Math.max(turning - performance.now(), film.readyState ? 80 : 390));
  }
}
const watch = (covered = 0) => new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting && entry.intersectionRatio >= .23) near.add(entry.target);
    else near.delete(entry.target);
  }
  sync();
}, { rootMargin:`-74px 0px -${12 + covered}px`, threshold:[0,.23] });
const visible = watch();
// A fixed notice covers part of the screen without changing the viewport.
// Only the pen needs this tighter frame. Folded and expanded notices differ.
const notice = find("#ads-consent");
let paper: IntersectionObserver;
function framePaper(): void {
  paper?.disconnect();
  near.delete(nib);
  paper = watch(notice?.offsetHeight);
  paper.observe(nib);
}
framePaper();
if (notice && typeof ResizeObserver !== "undefined") new ResizeObserver(framePaper).observe(notice);

films.forEach((film, i) => {
  const button = find<HTMLButtonElement>("button", spread[i])!;
  const label = (): void => {
    button.textContent = (film.ended ? button.dataset.again : film.paused ? button.dataset.start : button.dataset.stop)!;
  };
  button.hidden = false;
  label();
  button.onclick = () => {
    clearTimeout(timer);
    if (!film.paused) {
      bookmark = film.currentTime;
      paused.add(film);
      requested.delete(film);
      film.pause();
    } else {
      paused.delete(film);
      requested.add(film);
      void film.play().catch(label);
    }
  };
  // When a paused player resurfaces, WebKit can report zero or the last
  // timeupdate *before* pause. Ignore rounding within half a frame at 24 fps.
  let bookmark = 0;
  film.onseeked = film.ontimeupdate = () => {
    if (film.paused && !film.seeking && film.readyState && film.currentTime + 1/48 < bookmark) {
      film.currentTime = bookmark;
    }
  };
  film.onplay = () => { bookmark = 0; label(); };
  film.onplaying = () => {
    if (!film.classList.contains("exposed")) {
      film.classList.add("exposed");
      if (motion() && !lightData) film.animate?.([{opacity:0},{opacity:1}], {duration:180});
    }
    label();
  };
  film.onpause = () => { bookmark = film.ended ? 0 : Math.max(bookmark, film.currentTime); label(); };
  film.onended = () => { bookmark = 0; requested.delete(film); label(); };
  film.onerror = () => {
    if (film === signing) nib.classList.remove("blank");
    film.classList.remove("exposed");
    button.hidden = true;
  };
  visible.observe(film);

  const next = find<HTMLLabelElement>(".prose label.text-link", spread[i]);
  if (next) {
    const advance = document.createElement("button");
    advance.type = "button";
    advance.className = next.className;
    advance.append(...next.childNodes);
    next.replaceWith(advance);
    advance.onclick = () => {
      const input = choices[i+1]!;
      input.click();
      input.focus({preventScroll:true});
    };
  }
});

root.onchange = () => {
  const old = selected;
  selected = chosen();
  if (old === selected || !spread[selected]) return;
  // A chapter selected from the sticky row should open at its beginning,
  // even when the previous page was scrolled all the way to its last line.
  if (root.getBoundingClientRect().top < 0) {
    root.scrollIntoView({behavior:motion() ? "smooth" : "instant"});
  }
  const move = !!motion() && !lightData;
  turning = performance.now() + (move ? 640 : 0);
  sync();
  turn(spread[old]!, spread[selected]!, selected > old, move);
};

// Keep a normal vertical scroll. A horizontal swipe over a picture turns one page.
for (const page of spread) {
  const picture = find("figure", page)!;
  picture.style.touchAction = "pan-y pinch-zoom";
  picture.ondragstart = () => false;
  picture.onpointerdown = e => {
    if (!e.isPrimary || e.button || !picture.setPointerCapture) return;
    picture.setPointerCapture(e.pointerId);
    picture.onpointerup = end => {
      const dx = end.clientX - e.clientX;
      const dy = end.clientY - e.clientY;
      if (Math.abs(dx) > Math.max(36, 1.5 * Math.abs(dy))) choices[selected - Math.sign(dx)]?.click();
    };
    picture.onlostpointercapture = () => { picture.onpointerup = null; };
  };
}
window.addEventListener("resize", settleBook);

const menu = new MutationObserver(sync);
menu.observe(document.body, { attributes:true, attributeFilter:["class"] });
document.addEventListener("visibilitychange", sync);
screen.addEventListener("toggle", sync);
window.addEventListener("inastia:motion", () => {
  if (!motion()) {
    settleBook();
    requested.clear();
    films.forEach(movie => movie.pause());
  }
  sync();
});
window.addEventListener("pagehide", () => { away = true; settleBook(); sync(); });
window.addEventListener("pageshow", () => { away = false; selected = chosen(); sync(); });
