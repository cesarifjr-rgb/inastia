import { readStatement } from "./statement-client.ts";
import { pen } from "./start-client.ts";
// Enhance the book, key and reviews together on first approach.
import { playVideo } from "./video-quality.ts";
import { lightData } from "./media.ts";
import { find } from "./dom.ts";
import { enableDrag, syncKeyArt } from "./key-client.ts";
import { settleBook, turn } from "./page-turn.ts";

// One focusable list supports touch scrolling, with manual controls for readers
// who prefer to advance the guestbook one review at a time.
const book = find("#review-pages");
const controls = find(".review-controls");
if (book && controls) {
  const [first, second] = book.querySelectorAll<HTMLElement>(".review-card");
  const position = find("[data-review-position]", controls);
  if (first && second && position) {
    controls.hidden = false;
    const count = book.childElementCount;
    const stride = () => second.offsetLeft - first.offsetLeft;
    const current = () => Math.max(0, Math.min(count - 1, Math.round(book.scrollLeft / stride())));
    function reflect() {
      const rank = String(current() + 1);
      if (position!.textContent !== rank) position!.textContent = rank;
    }
    const step = (delta: number) => {
      const next = (current() + delta + count) % count;
      book.scrollTo({ left: next * stride() });
    };
    controls.querySelectorAll("button").forEach((button, index) => {
      button.onclick = () => step(index ? 1 : -1);
    });
    book.onkeydown = event => {
      if (event.target !== book || !controls.offsetWidth ||
          !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    };
    book.addEventListener("scroll", reflect, { passive:true });
    new ResizeObserver(reflect).observe(book);
  }
}

const key = find(".key-object");
if (key) {
  enableDrag(key);
  syncKeyArt(key);
}

// Reserve the long nib stroke for the listing. The other controls answer immediately.
pen(find("#projet")!);
const root = find("#histoire")!;
// Warm the other stills only as the reader approaches the illustrations.
root.removeAttribute("data-album");
const spread = [...root.querySelectorAll<HTMLElement>(".spread")];
const choices = [...root.querySelectorAll<HTMLInputElement>(".chapter input")];
const motion = () => document.documentElement.dataset.motion === "running";
const chosen = () => choices.findIndex(input => input.checked);
let selected = chosen();

const films = spread.map(page => find<HTMLVideoElement>("video", page)!);
// Each scene starts only once the hands are visible. The first marker
// also covers the printed signature until the pen begins writing.
const marks = spread.map(page => find(".signature-line, .action-line", page)!);
const signing = films[0]!;
const nib = marks[0]!;
const near = new Set<Element>();
const paused = new Set<HTMLVideoElement>();
const requested = new Set<HTMLVideoElement>();
const screen = find<HTMLDialogElement>("#cinema")!;
const ledger = find<HTMLDialogElement>("#owner-report")!;
readStatement(ledger);
ledger.addEventListener("toggle", sync);
let away = false;
let timer: number | undefined;
function sync(): void { updatePlayback(390); }
function updatePlayback(delay: number): void {
  clearTimeout(timer);
  const film = films[selected]!;
  const active = !away && !screen.open && !ledger.open && !document.hidden && !document.body.classList.contains("menu-open");
  for (const movie of films) {
    if (!movie.paused && (movie !== film || !active || !near.has(movie))) movie.pause();
  }
  const ready = near.has(marks[selected]!) || film.classList.contains("exposed");
  // A turning sheet covers the new illustration. Its completion handler
  // rechecks visibility, motion preferences and the current chapter.
  if (active && !root.querySelector(".leaf") && near.has(film) && film.paused && !film.ended && !paused.has(film)
    && (requested.has(film) || motion() && !lightData && ready)) {
    // A quick scroll past the book must not trigger a download.
    timer = window.setTimeout(() => {
      void playVideo(film, "chapter").catch(error => {
        if (film === signing && error?.name !== "AbortError") nib.classList.remove("blank");
      });
    }, film.readyState ? 80 : delay);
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
// Recalculate the visible part when the reader opens or folds it.
const notice = find("#ads-consent");
let actions: IntersectionObserver;
function frameActions(): void {
  actions?.disconnect();
  actions = watch(notice?.offsetHeight);
  for (const mark of marks) {
    near.delete(mark);
    actions.observe(mark);
  }
}
frameActions();
if (notice && typeof ResizeObserver !== "undefined") new ResizeObserver(frameActions).observe(notice);

films.forEach((film, i) => {
  const button = find<HTMLButtonElement>(".print button", spread[i])!;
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
      void playVideo(film, "chapter").catch(label);
    }
  };
  // When a paused player resurfaces, WebKit can report zero or the last
  // timeupdate *before* pause. Ignore rounding within half a frame at 60 fps.
  let bookmark = 0;
  if (film === signing) {
    const sign = find<HTMLButtonElement>("#sign-example")!;
    sign.hidden = false;
    sign.onclick = () => {
      clearTimeout(timer);
      bookmark = 0;
      paused.delete(film);
      requested.add(film);
      film.currentTime = 0;
      film.scrollIntoView({ block:"center", behavior:"instant" });
      void playVideo(film, "chapter").catch(label);
    };
  }
  film.onseeked = film.ontimeupdate = () => {
    if (film.paused && !film.seeking && film.readyState && film.currentTime + 1/120 < bookmark) {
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
    if (film === signing) find("#sign-example")!.hidden = true;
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
  turn(spread[old]!, spread[selected]!, selected > old, move, () => updatePlayback(80));
  sync();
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
