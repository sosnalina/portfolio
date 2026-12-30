// Shared by the dashboard screens. Everything here returns an element or a value; nothing is kept between calls.
// The library is a plain script: window.PersoneticsUI (bundle.js) loads before any screen is built.
export const ui = () => window.PersoneticsUI;

export function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}
export function stack(className, nodes) { const d = el("div", className); d.append(...nodes); return d; }
export function heading(text) { return el("h3", "pui-dash__title text-heading-h3", text); }
export function lineIcon(d) {
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>';
}

// How much the phone is scaled where it is shown (1 = full size): turns screen px into the screen's own px.
export function zoomOf(node) { return node.getBoundingClientRect().width / node.offsetWidth || 1; }

// Runs once, when the element first has a size on the page (before it is painted).
export function whenShown(node, run) {
  const o = new ResizeObserver(() => { if (node.offsetWidth) { o.disconnect(); run(); } });
  o.observe(node);
}

// interactive: false = a picture of the screen: nothing in it reacts to taps, drags, scroll or focus.
export function finish(screen, options) { if (options.interactive === false) screen.inert = true; return screen; }

// A page on the library's Page, with the header that hides on scroll and these pages' overrides (dashboards.css).
export function dashPage(name, data, options, extra, content) {
  const UI = ui();
  const page = UI.Page({ title: data.title, onBack: options.onBack, cancel: !!data.manage, onCancel: options.onManage,
    button: data.button ? { label: data.button, onClick: options.onAction } : undefined, content: stack("pui-dash__stack", content), ...extra });
  page.classList.add("pui-dash", "pui-dash--" + name);
  if (data.manage) page._pui.header.querySelector(".pui-page-header__cancel").textContent = data.manage;
  UI.motion.hideOnScroll(page);
  return finish(page, options);
}

// Status tag: a dot and one or two words, outlined in accent. 20 tall.
export function StatusTag(label) {
  const tag = el("span", "pui-status-tag");
  tag.append(el("span", "pui-status-tag__dot"), el("span", "pui-status-tag__label", label));
  return tag;
}

// Chart marker: amount bubble, line and dot. One look for Look ahead and Pocket money.
// set({ x, y, label }) in the chart's px; the bubble stays inside the chart's width.
export function ChartMarker(width) {
  const node = el("div", "pui-chart-marker"), dot = el("span", "pui-chart-marker__dot"), bubble = el("span", "pui-chart-marker__bubble"), tip = el("span", "pui-chart-marker__tip");
  tip.innerHTML = '<svg class="pui-chart-marker__pointer" width="16" height="13" viewBox="0 0 16 13" aria-hidden="true" focusable="false"><path d="M9.609 12.1C8.81 13.18 7.19 13.18 6.391 12.1L0.392 3.968C-0.582 2.647 0.361 0.78 2.002 0.78L13.998 0.78C15.639 0.78 16.582 2.647 15.608 3.968L9.609 12.1Z"/></svg>';
  node.append(el("span", "pui-chart-marker__line"), tip, bubble, dot);
  return { node, set({ x, y, label }) {
    if (bubble.textContent !== label) bubble.textContent = label;
    const half = bubble.offsetWidth / 2, gap = 10; // space-item-xlarge
    node.style.transform = `translateX(${x}px)`;
    bubble.style.marginLeft = Math.max(gap + half, Math.min(width - gap - half, x)) - x + "px";
    dot.style.top = y + "px";
  } };
}

// A curve through points that eases from one to the next with its control points halfway, as Figma draws these charts.
export function easedPath(points, start = "M") {
  let d = start + points[0].map(n => +n.toFixed(2)).join(" ");
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i], h = (ax + bx) / 2;
    d += "C" + [h, ay, h, by, bx, by].map(n => +n.toFixed(2)).join(" ");
  }
  return d;
}
// The same easing as a number: how far (0–1) the curve has climbed a part t (0–1) of the way.
export function easeAt(t) {
  let u = t;
  for (let k = 0; k < 12; k++) u -= (1.5 * u * (1 - u) + u * u * u - t) / (1.5 - 3 * u + 3 * u * u);
  return 3 * u * u - 2 * u * u * u;
}
export const fill = (template, values) => template.replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);
export const money = n => (n < 0 ? "\u2212" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");

// Runs step(0 → 1) with the library's settle: 300ms, motion.EO. The browser does the easing, on a probe inside host.
// Returns stop().
export function settle(host, step) {
  const probe = el("i", "pui-dash__probe"); host.appendChild(probe);
  const a = probe.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: ui().motion.EO });
  let live = true;
  const end = () => { live = false; a.cancel(); probe.remove(); };
  (function frame() {
    if (!live) return;
    if (a.playState === "finished") { end(); step(1); return; }
    step(+getComputedStyle(probe).opacity); requestAnimationFrame(frame);
  })();
  return () => { if (live) end(); };
}

// A row that scrolls sideways natively (touch, trackpad) also follows a mouse drag, and settles on an item.
// pitch: from one item to the next, px. A drag never counts as a tap.
export function mouseDrag(row, pitch) {
  let g = null, moved = false, calm = 0;
  row.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button) return; clearTimeout(calm); g = { x: e.clientX, s: row.scrollLeft, last: e.clientX, t: e.timeStamp, v: 0 }; moved = false; });
  row.addEventListener("pointermove", e => {
    if (!g) return; const z = zoomOf(row), dx = (e.clientX - g.x) / z;
    if (!moved) { if (Math.abs(dx) < 4) return; moved = true; row.setPointerCapture(e.pointerId); row.style.scrollSnapType = "none"; row.style.cursor = "grabbing"; }
    const dt = e.timeStamp - g.t; if (dt > 0) { g.v = (g.last - e.clientX) / z / dt; g.last = e.clientX; g.t = e.timeStamp; }
    row.scrollLeft = g.s - dx;
  });
  const drop = e => {
    if (!g) return; const v = e.timeStamp - g.t > 80 ? 0 : g.v, from = Math.round(g.s / pitch); g = null; if (!moved) return;
    row.style.cursor = "";
    const to = Math.abs(v) > .3 ? Math.max(from - 1, Math.min(from + 1, v > 0 ? Math.floor(row.scrollLeft / pitch) + 1 : Math.ceil(row.scrollLeft / pitch) - 1)) : Math.round(row.scrollLeft / pitch); // a flick goes one item on
    row.scrollTo({ left: to * pitch, behavior: "smooth" });
    calm = setTimeout(() => { row.style.scrollSnapType = ""; moved = false; }, 400);
  };
  row.addEventListener("pointerup", drop); row.addEventListener("pointercancel", drop);
  row.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  row.addEventListener("dragstart", e => e.preventDefault());
}
