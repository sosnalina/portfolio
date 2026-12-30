// The sentence: one text block that stays on the screen through every step. update() moves it from what it says now to
// what it says next. Words that stay on their line slide along it. Words that change, or move to another line, fade out first and
// fade in at their new place once the rest have made room, so no word ever passes over another.
import { el, zoomOf } from "./parts.js";
import { play, MOVE, EIO, EO } from "./goal-motion.js";

const TOP = 163, LINE = 40, CLIP = 109; // screen px, from Figma: the first line's top on every step, 33 at 120%, where the text goes under the header

export function goalSentence(texts, onSlot) {
  const node = el("div", "pui-goal-sentence"), p = el("p", "pui-goal-sentence__text text-heading-h1"), fade = el("div", "pui-goal-sentence__fade");
  const words = el("div", "pui-goal-sentence__words"); words.setAttribute("aria-hidden", "true");
  node.append(p, words, fade);
  let shift = 0, faded = 0, pulled = 0; // pulled: how far the reader has scrolled back down to what went under the header

  // slots: four { text, status: "active" | "filled" | "empty", tap }. article: "a" or "an".
  function render({ slots, article }) {
    p.replaceChildren();
    slots.forEach((s, i) => {
      p.append(texts[i] + (i ? "" : article + " "));
      const w = el("span", "pui-goal-sentence__slot pui-goal-sentence__slot--" + s.status, s.text); w.dataset.slot = i;
      if (s.tap) {
        w.setAttribute("role", "button"); w.tabIndex = 0; w.classList.add("pui-goal-sentence__slot--tap");
        w.addEventListener("click", () => onSlot(i));
        w.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onSlot(i); } });
      }
      p.append(w);
    });
    p.append(texts[4]);
  }

  // Every word with its place on the screen. A word broken over two lines counts as two pieces.
  function measure() {
    const o = node.getBoundingClientRect(), z = zoomOf(node), out = new Map(), range = document.createRange();
    let fixed = 0;
    for (const n of p.childNodes) {
      const slot = n.nodeType === 1 ? n.dataset.slot : null, t = slot == null ? n : n.firstChild, color = getComputedStyle(slot == null ? p : n).color;
      if (!t) continue;
      const rectOf = (a, b) => { range.setStart(t, a); range.setEnd(t, b); return range.getBoundingClientRect(); };
      const found = [...t.data.matchAll(/\S+/g)];
      found.forEach((m, k) => {
        const a = m.index, b = a + m[0].length, id = slot == null ? "f" + fixed++ : "s" + slot + ":" + k, pieces = [];
        for (let i = a; i < b; i++) { const y = Math.round(rectOf(i, i + 1).top); const q = pieces.at(-1); if (q && Math.abs(q.y - y) < 4) q.b = i + 1; else pieces.push({ a: i, b: i + 1, y }); }
        const next = found[k + 1];
        pieces.forEach((q, j) => {
          // The underline runs on under the space to the next word of the same slot, when it is on the same line
          const on = slot != null && j === pieces.length - 1 && next && Math.abs(Math.round(rectOf(next.index, next.index + 1).top) - q.y) < 4;
          const r = rectOf(q.a, q.b);
          out.set(id + "." + j, { text: t.data.slice(q.a, on ? next.index : q.b), x: (r.left - o.left) / z, y: (r.top - o.top) / z, color, under: slot != null,
            of: slot == null && /^[,.]$/.test(m[0]) && n.previousSibling ? n.previousSibling.textContent : "" }); // a comma goes with the word it follows
        });
      });
    }
    return out;
  }
  const lines = () => Math.max(1, Math.round(p.offsetHeight / LINE));
  const lineOf = slot => Math.round(p.querySelector(`[data-slot="${slot}"]`).offsetTop / LINE);

  // place(lines, lineOf) → { shift: px the text is scrolled up, fade: where the faded top ends, in screen px }
  async function update(view, place, moving) {
    const before = moving ? measure() : null, was = +fade.style.opacity, scrolled = shift - pulled;
    render(view);
    const to = place(lines(), lineOf);
    shift = to.shift; pulled = 0; p.style.top = TOP - CLIP - shift + "px";
    fade.style.setProperty("--fade-end", (to.fade || TOP) - CLIP + "px");
    faded = shift > 0 ? 1 : 0;
    if (!moving) { fade.style.opacity = faded; return; }
    const after = measure(), jobs = [], piece = (w, color) => {
      const s = el("span", "pui-goal-sentence__word" + (w.under ? " pui-goal-sentence__word--under" : ""), w.text);
      s.style.left = w.x + "px"; s.style.top = w.y + "px"; s.style.color = color; words.append(s); return s;
    };
    const same = (a, b) => a && b && a.of === b.of && a.text.trim().replace(/\.$/, "") === b.text.trim().replace(/\.$/, "");
    // Still on its line: it went up or down only as far as the whole text scrolled
    const stays = (a, b) => same(a, b) && Math.abs(a.y - b.y - (shift - scrolled)) < 4;
    p.style.visibility = "hidden";
    after.forEach((w, id) => {
      const old = before.get(id), s = piece(w, w.color);
      if (stays(old, w)) {
        const dx = old.x - w.x, dy = old.y - w.y;
        if (dx || dy) jobs.push(play(s, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: "translate(0,0)" }], MOVE, EIO));
        if (old.color !== w.color) jobs.push(play(s, [{ color: old.color }, { color: w.color }], MOVE, EIO));
      } else {
        jobs.push(play(s, [{ opacity: 0 }, { opacity: 1 }], 160, EO, MOVE * .65)); // the sliding words are in place by then
      }
    });
    before.forEach((w, id) => {
      if (stays(w, after.get(id))) return;
      jobs.push(play(piece(w, w.color), [{ opacity: 1 }, { opacity: 0 }], 80, EO));
    });
    if (was !== faded) jobs.push(play(fade, [{ opacity: was }, { opacity: faded }], MOVE, EIO));
    await Promise.all(jobs);
    words.replaceChildren(); p.style.visibility = "";
  }
  function pull(px) { pulled = px; p.style.top = TOP - CLIP - shift + px + "px"; fade.style.opacity = Math.max(0, Math.min(faded, (shift - px) / 20)); }
  return { node, update, lines, pull, hidden: () => shift };
}
