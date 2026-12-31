// The Architecture scene (Personetics, after section 06). Approved source: artifact "Anatomy scroll study", version 1798714796-b946
import { root, measure } from "./stage.js";
import { steps } from "./steps.js";
import { hand } from "./hand.js";
import { render } from "./drawing.js";

const view = root.querySelector(".architecture__view");
let last = 0,
  drawnOut = false;

function resize() {
  measure(steps.height());
  window.siteLenis?.resize();
  steps.resize();
}

function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  steps.tick(dt);
  hand.hover(dt);
  // out of sight, it is drawn once more and then rests
  const out = steps.out();
  if (!out || !drawnOut) render();
  drawnOut = out;
  view.classList.toggle("is-shown", !out);
  view.classList.toggle("is-free", steps.free());
  requestAnimationFrame(frame);
}

// The browser puts a reloaded page back where it was: until the reader moves, the scene follows it there
let untouched = true;
const settle = () => untouched && steps.settle();
for (const n of ["wheel", "touchstart", "keydown", "pointerdown"])
  addEventListener(n, () => (untouched = false), { capture: true, passive: true, once: true });

measure(steps.height());
settle();
addEventListener("resize", resize);
new ResizeObserver(resize).observe(document.querySelector("main"));
// after the site's own smooth scrolling has started, so each frame is drawn after it has moved the page
addEventListener("DOMContentLoaded", () =>
  requestAnimationFrame((now) => {
    last = now;
    frame(now);
  }),
);
addEventListener("load", () => {
  resize();
  settle();
  setTimeout(() => (untouched = false), 300);
  import("./dashboards.js");
});
