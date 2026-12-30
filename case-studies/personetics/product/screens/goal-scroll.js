// The page scrolls back down to the lines that went under the header, and up again: wheel, trackpad, finger or mouse drag.
// room(): px hidden now, 0 when nothing is. move(px): puts the sentence and what is under it px lower, as one piece.
import { el, zoomOf } from "./parts.js";
const EASE = t => 1 - (1 - t) ** 4;

export function goalScroll(page, stage, room, move) {
  let at = 0, g = null, moved = false, frame = 0;
  stage.append(el("div", "pui-goal-ground"));
  const put = px => { at = px; stage.classList.toggle("pui-goal-stage--scrolled", px > 0); move(px); };
  const clamp = px => Math.max(0, Math.min(room(), px));
  function glide(to, ms = 280) {
    cancelAnimationFrame(frame); const a = at, t0 = performance.now(); if (a === to) return;
    const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); put(a + (to - a) * EASE(k)); if (k < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
  }
  page.addEventListener("wheel", e => {
    if (!room() || e.target.closest(".pui-goal-dock")) return;
    const to = clamp(at - e.deltaY / zoomOf(page)); if (to === at) return; // at its end, the wheel goes on to the page outside
    e.preventDefault(); cancelAnimationFrame(frame); put(to);
  }, { passive: false });
  stage.addEventListener("pointerdown", e => {
    moved = false; if (e.button || !room() || e.target.closest(".pui-amount-slider__track")) return;
    cancelAnimationFrame(frame); g = { y: e.clientY, from: at, last: e.clientY, t: e.timeStamp, v: 0 };
  });
  stage.addEventListener("pointermove", e => {
    if (!g) return; const z = zoomOf(page), dy = (e.clientY - g.y) / z;
    if (!moved) { if (Math.abs(dy) < 5) return; moved = true; stage.setPointerCapture(e.pointerId); }
    const dt = e.timeStamp - g.t; if (dt > 0) { g.v = (e.clientY - g.last) / z / dt; g.last = e.clientY; g.t = e.timeStamp; }
    const to = g.from + dy, end = clamp(to); put(end + (to - end) * .25); // past the end it resists
  });
  const drop = e => { if (!g) return; const v = e.timeStamp - g.t > 80 ? 0 : g.v; g = null; if (moved) glide(clamp(at + v * 160)); };
  stage.addEventListener("pointerup", drop); stage.addEventListener("pointercancel", drop);
  stage.addEventListener("click", e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true); // a drag is not a tap
  return {
    home: () => { if (at) glide(0, 200); },
    // Leaving the step: returns how far it was scrolled; the step's own motion takes it from there
    reset() { cancelAnimationFrame(frame); const px = at; g = null; at = 0; stage.classList.remove("pui-goal-stage--scrolled"); return px; }
  };
}
