// Month and year wheel (iOS). Two columns that are dragged, scrolled, tapped or stepped with the arrow keys, and settle on a row.
// plan: { now, last }: the first and last month it can rest on. onChange(month) on every row it passes.
import { el, zoomOf, settle } from "./parts.js";
import { monthNames } from "./goal-plan.js";

const ROW = 36, MID = 118; // px: one row at the centre, the centre in the 290 tall dock
// From Figma, by distance from the centre: how far, how big (of 23) and how dark a row is
const FAR = [0, 36, 68.5, 95.5, 116], BIG = [1, 21 / 23, 19 / 23, 16 / 23, 13 / 23], DARK = [1, .45, .25, .12, 0];
const mix = (list, d) => { const i = Math.min(list.length - 2, Math.floor(d)), t = Math.min(1, d - i); return list[i] + (list[i + 1] - list[i]) * t; };

export function monthWheel(plan, start, onChange) {
  const wheel = el("div", "pui-wheel"); wheel.append(el("span", "pui-wheel__selection"));
  const y0 = Math.floor(plan.now / 12), y1 = Math.floor(plan.last / 12);
  const month = column("Month", 145, start % 12, i => monthNames[((i % 12) + 12) % 12], null);
  const year = column("Year", 295, Math.floor(start / 12), i => String(i), [y0, y1]);
  wheel.append(month.node, year.node, el("span", "pui-wheel__home"));
  let last = start;
  const now = () => Math.round(year.at()) * 12 + (((Math.round(month.at()) % 12) + 12) % 12);
  const aim = () => year.aim() * 12 + (((month.aim() % 12) + 12) % 12);
  function passed() { const v = Math.max(plan.now, Math.min(plan.last, now())); if (v !== last) { last = v; onChange(v); } }
  // A month before this one, or after the last: the month column rolls to the nearest one that is allowed
  function rested() { const v = aim(), ok = Math.max(plan.now, Math.min(plan.last, v)); if (ok !== v) month.go(month.aim() + (ok % 12) - (v % 12)); else passed(); }

  function column(name, x, at, text, ends) {
    const node = el("div", "pui-wheel__column"), rows = new Map(); node.style.left = x - 70 + "px";
    Object.entries({ role: "spinbutton", tabindex: 0, "aria-label": name }).forEach(([k, v]) => node.setAttribute(k, v));
    let p = at, target = at, stop = null, g = null, idle = 0;
    function draw() {
      const c = Math.round(p), seen = new Set();
      for (let i = c - 4; i <= c + 4; i++) {
        if (ends && (i < ends[0] || i > ends[1])) continue;
        const d = Math.abs(i - p); if (d >= 4) continue; seen.add(i);
        let r = rows.get(i); if (!r) { r = el("span", "pui-wheel__row", text(i)); rows.set(i, r); node.append(r); }
        r.style.transform = `translate(-50%,-50%) translateY(${Math.sign(i - p) * mix(FAR, d)}px) scale(${mix(BIG, d)})`; r.style.opacity = mix(DARK, d);
      }
      rows.forEach((r, i) => { if (!seen.has(i)) { r.remove(); rows.delete(i); } });
      node.setAttribute("aria-valuetext", text(c)); node.setAttribute("aria-valuenow", ends ? c : ((c % 12) + 12) % 12 + 1);
    }
    const hold = v => ends ? Math.max(ends[0], Math.min(ends[1], v)) : v;
    const set = v => { p = ends ? (v < ends[0] ? ends[0] - (ends[0] - v) * .3 : v > ends[1] ? ends[1] + (v - ends[1]) * .3 : v) : v; draw(); if (last !== undefined) passed(); };
    function go(i) {
      if (stop) stop(); target = hold(Math.round(i)); const from = p;
      stop = settle(node, q => { set(from + (target - from) * q); if (q === 1) { stop = null; rested(); } });
    }
    node.addEventListener("pointerdown", e => { if (e.button) return; if (stop) stop(); g = { y: e.clientY, p, t: e.timeStamp, last: e.clientY, v: 0, moved: false }; node.setPointerCapture(e.pointerId); node.focus({ preventScroll: true }); });
    node.addEventListener("pointermove", e => {
      if (!g) return; const z = zoomOf(node), dy = (e.clientY - g.y) / z; if (!g.moved && Math.abs(dy) < 4) return; g.moved = true;
      const dt = e.timeStamp - g.t; if (dt > 0) { g.v = (e.clientY - g.last) / z / dt; g.t = e.timeStamp; g.last = e.clientY; }
      set(g.p - dy / ROW);
    });
    const drop = e => {
      if (!g) return; const s = g; g = null;
      if (s.moved) { const v = e.timeStamp - s.t > 80 ? 0 : s.v; go(p - Math.max(-6, Math.min(6, v * 180 / ROW))); return; }
      const o = node.getBoundingClientRect(), dy = (e.clientY - o.top) / zoomOf(node) - MID; let near = 0;
      for (let d = 1; d < 4; d++) if (Math.abs(Math.abs(dy) - FAR[d]) < Math.abs(Math.abs(dy) - FAR[near])) near = d;
      go(Math.round(p) + Math.sign(dy) * near);
    };
    node.addEventListener("pointerup", drop); node.addEventListener("pointercancel", drop);
    node.addEventListener("wheel", e => { e.preventDefault(); if (stop) { stop(); stop = null; } set(p + e.deltaY * (e.deltaMode ? 16 : 1) / ROW / 2); target = hold(Math.round(p)); clearTimeout(idle); idle = setTimeout(() => go(p), 120); }, { passive: false });
    node.addEventListener("keydown", e => { const s = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); go(target + s); } });
    draw();
    return { node, at: () => p, aim: () => target, go };
  }
  return { node: wheel, value: () => Math.max(plan.now, Math.min(plan.last, aim())) };
}
