// What sits under the sentence, one builder per step. Each returns { node, ... } and keeps nothing outside itself.
import { ui, el, zoomOf } from "./parts.js";
import { goalIcons } from "./goal-icons.js";
import { usd, monthLabel, fill } from "./goal-plan.js";
import { play, EO } from "./goal-motion.js";

const panel = (name, ...nodes) => { const n = el("div", "pui-goal-panel pui-goal-panel--" + name); n.append(...nodes); return n; };

/* 1. Goal tags */
export function goalsPanel(d, picked, onPick) {
  const cloud = el("div", "pui-goal-tags"), tags = {};
  d.tags.forEach(t => {
    const b = el("button", "pui-goal-tag"); b.type = "button";
    b.innerHTML = `<svg class="pui-goal-tag__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${goalIcons[t.icon]}"/></svg>`;
    b.append(el("span", "pui-goal-tag__label", t.label)); b.addEventListener("click", () => onPick(t)); cloud.append(b); tags[t.key] = b;
  });
  const mark = key => Object.entries(tags).forEach(([k, b]) => { b.classList.toggle("pui-goal-tag--on", k === key); b.setAttribute("aria-pressed", k === key); });
  mark(picked);
  return { node: panel("goals", el("p", "pui-goal-label", d.question), cloud), mark, tag: k => tags[k] };
}

/* 2. A field with its label, for the name and for the amount */
export function fieldPanel(label, counted) {
  const row = el("div", "pui-goal-field__row"), text = el("p", "pui-goal-label", label), count = el("span", "pui-goal-field__count");
  const box = el("div", "pui-goal-field__box"), value = el("span", "pui-goal-field__value"), view = el("span", "pui-goal-field__view");
  view.append(value); box.append(view, el("i", "pui-goal-field__caret")); row.append(text); if (counted) row.append(count);
  row.setAttribute("aria-live", "polite");
  return { node: panel("field", row, box), row, box, view, label: t => { text.textContent = t; }, set(shown, counter) {
    value.textContent = shown; if (counted) count.textContent = counter;
    // Text wider than the field keeps its end, where she types, in view
    value.style.marginLeft = ""; const over = value.offsetWidth - view.offsetWidth; if (over > 0) value.style.marginLeft = -over + "px";
  } };
}

/* Feedback: an icon, a title and a line. Changes the way the library's Budget setup card changes its feedback. */
export function feedback(first) {
  const node = el("div", "pui-goal-feedback"); node.setAttribute("aria-live", "polite"); let now = "";
  const block = f => { const b = el("div", "pui-goal-feedback__block"), t = el("div"); b.append(ui().Icon({ name: f.ok ? "check-verified" : "info-hexagon", size: 24 })); t.append(el("p", "text-heading-h3", f.title), el("p", "text-teaser-body", f.line)); b.append(t); return b; };
  function set(f, still) {
    const cur = node.lastElementChild;
    if (f.title === now) { if (cur) cur.querySelector(".text-teaser-body").textContent = f.line; return; }
    now = f.title; const next = block(f); node.append(next); if (still || !cur) return;
    play(cur, [{ opacity: getComputedStyle(cur).opacity, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-4px)" }], 120).then(() => cur.remove());
    play(next, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }], 200, EO, 60);
  }
  set(first, true);
  return { node, set };
}
export function datePanel(first) { const f = feedback(first); return { node: panel("date", f.node), feedback: f }; }

/* 4. Monthly amount: slider, feedback and where the month lands. Everything follows the finger. */
// suggested: what the date asks for. onChange(monthly).
export function monthlyPanel(d, plan, { amount, value, suggested, range }, onChange) {
  const UI = ui(), R = range || plan.range(amount), only = R.max === R.min;
  // The suggested amount is always a stop on the slider, also when it falls between two steps
  // and it sits in the middle, so there is as much room to save less as to save more: each half has its own scale.
  // Only when it is already the least or the most there is does it sit at that end.
  const lo = Math.min(R.min, suggested), hi = Math.max(R.max, suggested), mid = suggested === lo || suggested === hi ? null : .5;
  const share = v => only ? 1 : mid == null ? (v - lo) / (hi - lo) : v <= suggested ? mid * (v - lo) / (suggested - lo) : mid + (1 - mid) * (v - suggested) / (hi - suggested);
  const amountAt = at => mid == null ? lo + at * (hi - lo) : at <= mid ? lo + at / mid * (suggested - lo) : suggested + (at - mid) / (1 - mid) * (hi - suggested);
  let now = value, dragging = false;
  const slider = UI.AmountSlider({ value: share(value), label: "" }), mark = el("span", "pui-goal-slider__mark"), track = slider.querySelector(".pui-amount-slider__track");
  mark.style.setProperty("--mark", share(suggested)); slider.querySelector(".pui-amount-slider__fill").after(mark); track.tabIndex = 0;
  const say = () => {
    const f = now > plan.most ? { ...d.over, ok: false, line: fill(d.over.line, { most: usd(plan.most) }) } : now === suggested ? { ...d.suggested, ok: true }
      : { ...(now < suggested ? d.less : d.more), ok: true, line: fill((now < suggested ? d.less : d.more).line, { date: monthLabel(plan.dateFor(amount, now)) }) };
    return f;
  };
  const fb = feedback(say()), lands = el("dl", "pui-goal-lands__rows"), pair = (k, v, cls) => { const r = el("div", cls); const b = el("dd", "", v); r.append(el("dt", "", k), b); lands.append(r); return b; };
  d.lands.forEach(([k, v]) => pair(k, v)); const lowest = pair(d.lowest, "", "pui-goal-lands__total");
  const box = el("div", "pui-goal-lands"); box.append(el("h3", "pui-goal-lands__title text-heading-h3", d.landsTitle), lands);
  const top = el("div", "pui-goal-slider"); top.append(slider, fb.node);

  function show(at, still) {
    slider.style.setProperty("--amount-slider-value", at); slider.classList.toggle("pui-amount-slider--off", now > plan.most); slider.classList.toggle("pui-amount-slider--dragging", dragging);
    mark.classList.toggle("pui-goal-slider__mark--ahead", share(suggested) > at + .001);
    const label = fill(d.bubble, { amount: usd(now) }); slider.querySelector(".pui-amount-slider__value").textContent = label;
    [["aria-valuemin", lo], ["aria-valuemax", hi], ["aria-valuenow", now], ["aria-valuetext", label]].forEach(([k, v]) => track.setAttribute(k, v));
    fb.set(say(), still); lowest.textContent = usd(plan.lowest(now));
  }
  const near = at => { const raw = amountAt(at); if (Math.abs(at - share(suggested)) < .015) return suggested; return Math.max(lo, Math.min(hi, Math.round(raw / R.step) * R.step)); };
  const shareAt = e => { const r = track.getBoundingClientRect(), z = zoomOf(track); return Math.max(0, Math.min(1, ((e.clientX - r.left) / z - 13) / (r.width / z - 26))); };
  const put = (v, at) => { const changed = v !== now; now = v; show(at); if (changed) onChange(v); };
  track.addEventListener("pointerdown", e => { if (e.button || only) return; dragging = true; track.setPointerCapture(e.pointerId); const at = shareAt(e); put(near(at), at); });
  track.addEventListener("pointermove", e => { if (!dragging) return; const at = shareAt(e); put(near(at), at); });
  const drop = () => { if (!dragging) return; dragging = false; UI.motion.settleSlider(top, share(now)); mark.classList.toggle("pui-goal-slider__mark--ahead", suggested > now); };
  track.addEventListener("pointerup", drop); track.addEventListener("pointercancel", drop);
  track.addEventListener("keydown", e => { const s = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!s || only) return; e.preventDefault(); const v = Math.max(lo, Math.min(hi, now + s * R.step)); put(v, share(v)); });
  show(share(value), true);
  return { node: panel("monthly", el("p", "pui-goal-label", d.question), top, el("hr", "pui-goal-rule"), box), value: () => now };
}

/* 5. Summary */
export function summaryPanel(d, values) {
  const box = el("div", "pui-goal-summary");
  d.groups.forEach((g, i) => {
    if (i) box.append(el("hr", "pui-goal-summary__rule"));
    const s = el("section", "pui-goal-summary__group"), rows = el("dl"); s.append(el("h3", "text-heading-h3", g.title), rows);
    g.rows.forEach(([k, v]) => { const r = el("div"); r.append(el("dt", "", k), el("dd", "", fill(v, values))); rows.append(r); });
    box.append(s);
  });
  const terms = el("p", "pui-goal-summary__terms"); terms.append(d.terms[0], el("u", "", d.terms[1]), d.terms[2]);
  return { node: panel("summary", box, terms) };
}
