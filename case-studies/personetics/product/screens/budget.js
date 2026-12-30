// The parts the setup and the Category page share: the chart, the figures under it, the amount card and its slider.
// Ported from the approved Spending watch screens (7 Dec). d: the "spending" set; c: one category's figures.
import { ui, fill, money, zoomOf } from "./parts.js";

const cents = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Slider start for a new watch: halfway between Avg. highest and Avg. lowest, on the step.
const usual = (d, c) => Math.round((c.highest + c.lowest) / 2 / d.step) * d.step;
// Slider range: each red end is 15% of the track, the band between the lines the other 70%; both ends round outward to the step.
function sliderRange(d, c) {
  const track = (c.highest - c.lowest) / 0.7;
  return { min: Math.floor((c.lowest - 0.15 * track) / d.step) * d.step, max: Math.ceil((c.highest + 0.15 * track) / d.step) * d.step };
}
// Five feedback zones: 1 strictly below lowest, 5 strictly above highest; between the lines the middle half of the band
// is zone 3, the outer quarters zones 2 and 4. Each zone includes its lower edge. Zones 1 and 5 are Off, 2-4 Normal.
function feedbackAt(d, c, amount) {
  const band = c.highest - c.lowest;
  const zone = amount < c.lowest ? 1 : amount > c.highest ? 5 : amount < c.lowest + 0.25 * band ? 2 : amount < c.lowest + 0.75 * band ? 3 : 4;
  return { zone: zone === 1 || zone === 5 ? "off" : "normal", ...d.feedback[zone - 1] };
}

export function spendingChart(d, c, more) {
  return ui().SpendingChart({ height: 220, highest: c.highest, lowest: c.lowest, months: d.months.map((month, i) => ({ month, value: c.months[i] })), ...more });
}
export function figures(d, c) {
  const blocks = [{ amount: cents(c.highest), label: d.blocks[0], amountColor: "red" }, { amount: cents(c.lowest), label: d.blocks[1] }];
  if (c.planned != null) blocks.push({ amount: cents(c.freedUp), label: d.blocks[2], amountColor: "black" });
  return ui().DataBlocks({ icon: false, blocks });
}
export const setLabel = (d, amount) => fill(d.set, { amount: money(amount) });
export function charge(t) {
  const row = ui().TransactionRow({ showDate: false, ...t, amount: cents(t.amount) });
  row.querySelector(".pui-transaction-row__logo").remove();
  return row;
}

// One draft of an amount: the card, and the drag that changes it. Nothing re-renders while dragging: the card updates in
// place through the library, and onAmount(amount) lets the screen update its chart and button.
export function amountDraft(d, c, onAmount) {
  const range = sliderRange(d, c), share = a => (a - range.min) / (range.max - range.min);
  const draft = { amount: c.planned ?? usual(d, c), notify: true, range };
  const fb = feedbackAt(d, c, draft.amount);
  const card = draft.card = ui().BudgetSetupCard({ zone: fb.zone, title: fb.title, body: fb.body, slider: { value: share(draft.amount), label: cents(draft.amount) },
    notify: true, notifyLabel: d.notifyLabel, onNotifyChange: on => { draft.notify = on; } });
  const track = card.querySelector(".pui-amount-slider__track");
  let held = null;
  function to(value, dragging) {
    const amount = Math.max(range.min, Math.min(range.max, Math.round((range.min + value * (range.max - range.min)) / d.step) * d.step)), f = feedbackAt(d, c, amount);
    const changed = amount !== draft.amount; draft.amount = amount;
    ui().motion.updateBudgetCard(card, { value, label: cents(amount), zone: f.zone, title: f.title, body: f.body, dragging });
    if (changed) onAmount(amount);
  }
  // Over the knob's travel, not the whole track (Amount slider README): 13 = inset 5 + half the 16 knob
  function follow(e) {
    const r = track.getBoundingClientRect(), z = zoomOf(track);
    to(Math.max(0, Math.min(1, (e.clientX - r.left - 13 * z) / (r.width - 26 * z))), true);
  }
  track.addEventListener("pointerdown", e => { if (e.button) return; held = e.pointerId; track.setPointerCapture(held); e.preventDefault(); follow(e); });
  track.addEventListener("pointermove", e => { if (e.pointerId === held) follow(e); });
  const drop = e => { if (e.pointerId !== held) return; held = null; ui().motion.settleSlider(card, share(draft.amount)); };
  track.addEventListener("pointerup", drop); track.addEventListener("pointercancel", drop);
  // The same draft, moved from elsewhere (the line on the chart): any amount in between while it is held, a step when let go
  draft.follow = amount => to(Math.max(0, Math.min(1, share(amount))), true);
  draft.settle = () => ui().motion.settleSlider(card, share(draft.amount));
  track.tabIndex = 0; track.setAttribute("aria-label", d.sliderLabel);
  track.addEventListener("keydown", e => {
    const s = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (s) { e.preventDefault(); to(share(Math.max(range.min, Math.min(range.max, draft.amount + s * d.step))), false); }
  });
  return draft;
}

// The amount's line on the chart can be dragged too (Hadar, 30 Dec); the slider follows. The chart is redrawn at every step,
// so the page listens for it. chart(): the one on screen. draft(): the amount being set, or null when there is none.
export function dragLine(page, c, chart, draft) {
  const REACH = 22; // px each side of the line: a 44 touch target
  const find = name => chart().querySelector(".pui-spending-chart__line--" + name), at = name => parseFloat(find(name).style.bottom);
  const perPx = () => (c.highest - c.lowest) / (at("highest") - at("lowest")); // the chart's own scale, read off its two dotted lines
  const height = e => { const r = chart().getBoundingClientRect(); return (r.bottom - e.clientY) / zoomOf(chart()); };
  const near = e => draft() && chart().contains(e.target) && Math.abs(height(e) - at("amount")) <= REACH;
  let held = null, grip = 0;
  page.addEventListener("pointerdown", e => {
    if (e.button || held !== null || !near(e)) return;
    held = e.pointerId; grip = height(e) - at("amount"); page.setPointerCapture(held); e.preventDefault(); page.style.cursor = "grabbing";
  });
  page.addEventListener("pointermove", e => {
    if (held === null) { if (e.pointerType === "mouse") chart().style.cursor = near(e) ? "grab" : ""; return; }
    if (e.pointerId !== held) return;
    const low = at("lowest"), k = perPx(), top = c.highest + (chartTop() - at("highest")) * k;
    const amount = Math.min(top, c.lowest + (height(e) - grip - low) * k);
    draft().follow(amount);
    const shown = Math.max(draft().range.min, Math.min(draft().range.max, amount)); // the line stays under the finger between steps
    find("amount").style.bottom = low + (shown - c.lowest) / k + "px";
  });
  const chartTop = () => chart().offsetHeight - 16; // the library pads 16 above the tallest mark
  const drop = e => {
    if (e.pointerId !== held) return;
    held = null; page.style.cursor = "";
    const line = find("amount"), from = at("amount"), to = at("lowest") + (draft().amount - c.lowest) / perPx();
    line.style.bottom = to + "px"; draft().settle();
    line.animate([{ transform: `translateY(${to - from}px)` }, { transform: "translateY(0)" }], { duration: 150, easing: ui().motion.EO }); // as the slider's knob
  };
  page.addEventListener("pointerup", drop); page.addEventListener("pointercancel", drop);
}
