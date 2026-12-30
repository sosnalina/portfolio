// Motion for the saving goal setup. Every value is one the library already uses (PersoneticsUI.motion, bundle.js).
export const EO = "cubic-bezier(0.23, 1, 0.32, 1)", EIO = "cubic-bezier(0.77, 0, 0.175, 1)";
export const MOVE = 280;                 // screen to screen, moving on the screen: ease-in-out
export const KEYBOARD_WAIT = 154;        // 70% of the keyboard's 220ms: what follows its drop starts here
export const KEYBOARD_AFTER = MOVE * .7; // the keyboard starts rising when the move is 70% done

// Runs keyframes, then writes the end state to the element's style.
export function play(node, frames, ms, ease = EO, delay = 0) {
  const a = node.animate(frames, { duration: ms, delay, easing: ease, fill: "both" });
  return a.finished.then(() => { Object.assign(node.style, frames.at(-1)); a.cancel(); }, () => {});
}
// One block leaves, another takes its place: the library's feedback change (120ms up 4px, then 200ms up 6px after 60ms).
export const leave = n => play(n, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-4px)" }], 120);
export const arrive = (n, delay = 60) => play(n, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }], 200, EO, delay);

// An outline that changes from one box to another without stretching its line or its corners.
// from, to: { x, y, w, h, r, color } in the host's px.
export function growOutline(host, from, to) {
  const x = Math.min(from.x, to.x), y = Math.min(from.y, to.y), w = Math.max(from.x + from.w, to.x + to.w) - x, h = Math.max(from.y + from.h, to.y + to.h) - y;
  const box = document.createElement("div"), line = document.createElement("i"), inside = document.createElement("i");
  box.className = "pui-goal-outline"; Object.assign(box.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  box.append(line, inside); host.prepend(box);
  const cut = (b, i) => `inset(${b.y - y + i}px ${x + w - b.x - b.w + i}px ${y + h - b.y - b.h + i}px ${b.x - x + i}px round ${b.r - i}px)`;
  return Promise.all([
    play(line, [{ clipPath: cut(from, 0), backgroundColor: from.color }, { clipPath: cut(to, 0), backgroundColor: to.color }], MOVE, EIO),
    play(inside, [{ clipPath: cut(from, 1) }, { clipPath: cut(to, 1) }], MOVE, EIO)
  ]).then(() => box.remove());
}
