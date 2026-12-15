// A temporary copy of each *printed face*, never another player. The book and
// its controls remain in the document and are immediately usable on every turn.
let finish: (() => void) | undefined;

export function settleBook(): void {
  finish?.();
}

function printFace(source: HTMLElement, clip: string, overlay: HTMLElement): HTMLElement {
  const paper = source.cloneNode(true) as HTMLElement;
  const original = source.querySelector("video")!;
  const movie = paper.querySelector("video")!;
  if (original.readyState >= 2 && original.classList.contains("exposed")) {
    const ink = document.createElement("canvas");
    ink.width = original.videoWidth;
    ink.height = original.videoHeight;
    const context = ink.getContext("2d");
    if (context) {
      context.drawImage(original, 0, 0);
      ink.style.cssText = "display:block;width:100%";
      paper.querySelector("picture")!.replaceWith(ink);
    }
  }
  movie.remove();
  // Cloned radios must not change the selected project on a page turn.
  paper.querySelectorAll("input").forEach(control => control.removeAttribute("name"));
  paper.querySelector(".prop")?.remove();
  paper.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
  paper.querySelectorAll("[for]").forEach(n => n.removeAttribute("for"));
  paper.removeAttribute("aria-labelledby");
  paper.style.cssText = `position:absolute;inset:0;visibility:visible;margin:0;min-height:0;grid-area:auto;filter:none;clip-path:${clip}`;
  overlay.append(paper);
  return paper;
}

export function turn(from: HTMLElement, to: HTMLElement, forward: boolean, move: boolean, onLanding: () => void): void {
  settleBook();
  if (!to.animate) return;
  if (!move) {
    const ink = to.animate([{opacity:.86},{opacity:1}], {duration:105});
    finish = () => { ink.cancel(); finish = undefined; };
    ink.onfinish = finish;
    return;
  }
  const { width, height, left, top } = to.getBoundingClientRect();
  const frame = to.parentElement!;
  const box = frame.getBoundingClientRect();
  const open = matchMedia("(min-width:761px)").matches;
  const layer = document.createElement("div");
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.className = "leaf";
  layer.style.cssText = `pointer-events:none;position:absolute;z-index:2;top:${top-box.top}px;left:${left-box.left}px;width:${width}px;height:${height}px`;
  const leftPage = "inset(5.3% 50% 18.8% 3.2%)";
  const rightPage = "inset(5.3% 3.2% 18.8% 50%)";
  const all = "inset(4.2% 6.1% 3.8% 8.5%)";
  const far = forward ? leftPage : rightPage;
  const near = forward ? rightPage : leftPage;
  const total = open ? 610 : 430;
  const hinge = forward ? -1 : 1;
  const radius = width * (open ? 3.95 : 9.15);
  const animations: Animation[] = [];

  // The souvenirs belong on the table, not on the moving paper.
  const oldProp = from.querySelector(".prop")!.cloneNode() as HTMLElement;
  const nextProp = to.querySelector<HTMLElement>(".prop")!;
  const desk = document.createElement("div");
  desk.style.cssText = "position:absolute;inset:0;z-index:1;contain:paint";
  desk.append(oldProp, nextProp);
  layer.append(desk);
  animations.push(oldProp.animate([{opacity:1},{opacity:0}], {duration:125,fill:"both"}));
  animations.push(nextProp.animate([{opacity:0,translate:"0 -6px"},{opacity:1,translate:"0 0"}], {
    duration:170, delay:total-170, easing:"ease-out", fill:"both",
  }));
  if (open || !forward) {
    // A single page closes onto the previous one when reading backwards.
    const stationary = printFace(from, open ? far : all, layer);
    animations.push(stationary.animate([{filter:"brightness(1)"},{filter:"brightness(.89)"}], {duration:total,fill:"both"}));
  }
  const moving = document.createElement("div");
  moving.style.cssText = "position:absolute;inset:0;filter:drop-shadow(2px 3px 4px #49230a47)";
  layer.append(moving);
  function lift(face: HTMLElement, sign: number, coming: boolean): void {
    face.style.transformOrigin = open ? "50% 43%" : "8.5% 47%";
    const poses: Keyframe[] = [];
    for (let i = 0; i <= 12; i++) {
      const f = coming ? 1-i/12 : i/12;
      const theta = f*Math.PI/2;
      // As the folded edge approaches the reader the sheet bows and catches light.
      const bend = Math.sin(theta*2);
      poses.push({
        transform: `perspective(${radius}px) rotateY(${sign*90*f}deg) skewY(${sign*bend*1.13}deg) scaleX(${1-.035*bend})`,
        filter: `brightness(${1-.21*f+.041*bend})`,
      });
    }
    // Snap to the same untransformed type at contact with the page.
    if (coming) {
      poses.pop();
      poses.push({offset:.999,transform:"none",filter:"none"},{transform:"none",filter:"none"});
    }
    animations.push(face.animate(poses, {
      duration: open ? total/2 : total,
      delay: open && coming ? total/2 : 0,
      easing: open
        ? coming ? "cubic-bezier(.26,.41,.42,1)" : "cubic-bezier(.3,.06,.52,.32)"
        : coming ? "cubic-bezier(.22,.47,.37,1)" : "cubic-bezier(.34,.1,.34,.98)",
      fill:"both",
    }));
  }
  if (open || forward) lift(printFace(from, open ? near : all, moving), hinge, false);
  if (open || !forward) lift(printFace(to, open ? far : all, moving), open ? -hinge : -1, true);
  frame.append(layer);
  finish = () => {
    animations.forEach(animation => animation.cancel());
    to.append(nextProp);
    layer.remove();
    finish = undefined;
    onLanding();
  };
  animations.at(-1)!.onfinish = finish;
}
