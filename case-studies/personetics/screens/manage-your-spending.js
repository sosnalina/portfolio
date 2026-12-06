// Screen 4: Manage your spending, the edit mode of a category. Page (bottom: button) ·
// Spending chart · Data blocks · Budget setup card · Button. Chart and blocks are always the "Not set" variant
// (Highest + Normal), watched or not (Fix round 1, A). The chart gets the slider amount for its black line only (Fix round 5).
import { fill, money, stack, chartMonths, sliderMax, actions } from "./state.js";

export function manageYourSpending(state) {
  var UI = window.PersoneticsUI;
  var d = state.data.manage;
  var m = state.manage;
  var cat = m.category;
  var c = state.cats[cat];

  var chart = UI.SpendingChart({ budget: "notSet", height: d.chartHeight, highest: c.highest, normal: c.normal, months: chartMonths(cat), amount: m.amount });
  var blocks = UI.DataBlocks({
    icon: false,
    blocks: [{ amount: money(c.highest, true), label: d.blocksNew[0], amountColor: "red" }, { amount: money(c.normal, true), label: d.blocksNew[1] }],
  });

  // Zone Off below a quarter of usual; amounts above usual stay Normal, only the text changes.
  var off = m.amount < c.normal * d.offBelowShareOfUsual;
  var fb = off ? d.feedback.off : m.amount > c.normal ? d.feedback.above : d.feedback.normal;
  var card = UI.BudgetSetupCard({
    zone: off ? "off" : "normal",
    slider: { value: m.amount / sliderMax(cat), label: money(m.amount, true), dragging: m.dragging },
    title: fb.title,
    body: fb.body,
    notify: m.notify,
    notifyLabel: d.notifyLabel,
    onNotifyChange: actions.setNotify,
  });
  // The card fills the height the screen leaves it.
  var cardBox = document.createElement("div");
  cardBox.style.cssText = "flex:1 1 auto; min-height:0";
  cardBox.appendChild(card);

  return UI.Page({
    title: fill(d.title, { category: cat }),
    back: false,
    cancel: true,
    onCancel: actions.cancelManage,
    bottom: "button",
    button: { label: fill(d.button, { amount: money(m.amount) }), onClick: actions.save },
    content: stack([chart, blocks, cardBox], true),
  });
}

// Drag only: the host listens on the phone (it outlives each re-render) and feeds the amount back in.
export function attachSliderDrag(phoneEl, state) {
  var active = null;
  function amountAt(x) {
    var track = phoneEl.querySelector(".pui-amount-slider__track");
    var r = track.getBoundingClientRect();
    var share = Math.max(0, Math.min(1, (x - r.left) / r.width));
    var max = sliderMax(state.manage.category);
    var step = state.data.manage.step;
    return Math.min(max, Math.round((share * max) / step) * step);
  }
  phoneEl.addEventListener("pointerdown", function (e) {
    if (!e.target.closest(".pui-amount-slider__track")) return;
    active = e.pointerId;
    phoneEl.setPointerCapture(e.pointerId);
    e.preventDefault();
    actions.drag(amountAt(e.clientX), true);
  });
  phoneEl.addEventListener("pointermove", function (e) {
    if (e.pointerId !== active) return;
    actions.drag(amountAt(e.clientX), true);
  });
  function end(e) {
    if (e.pointerId !== active) return;
    active = null;
    actions.drag(state.manage.amount, false);
  }
  phoneEl.addEventListener("pointerup", end);
  phoneEl.addEventListener("pointercancel", end);
}
