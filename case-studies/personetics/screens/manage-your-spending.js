// Screen 4: Manage your spending, the edit mode of a category. Page (bottom: button) ·
// Spending chart · Data blocks · Budget setup card · Button. Chart: Highest + Lowest + the slider amount's black line, no
// Freed up (Fix round 9). Not watched: two Data blocks; watched (editing): three, with Freed since watching.
import { fill, money, stack, chartMonths, sliderRange, actions } from "./state.js";

export function manageYourSpending(state) {
  var UI = window.PersoneticsUI;
  var d = state.data.manage;
  var m = state.manage;
  var cat = m.category;
  var c = state.cats[cat];

  var chart = amountChart(state, m.amount);
  var two = [
    { amount: money(c.highest, true), label: d.blocksNew[0], amountColor: "red" },
    { amount: money(c.lowest, true), label: d.blocksNew[1] },
  ];
  var blocks = UI.DataBlocks({
    icon: false,
    blocks: c.watched ? two.concat([{ amount: money(c.freedUp, true), label: d.blocksEdit[2], amountColor: "black" }]) : two,
  });
  // The card fills the height the screen leaves it.
  var cardBox = document.createElement("div");
  cardBox.style.cssText = "flex:1 1 auto; min-height:0";
  cardBox.appendChild(budgetCard(state));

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

// The Budget setup card for the draft (also the flow phone's edit card).
export function budgetCard(state) {
  var m = state.manage;
  var range = sliderRange(m.category);
  var fb = feedbackAt(state, m.amount);
  return window.PersoneticsUI.BudgetSetupCard({
    zone: fb.zone,
    slider: { value: (m.amount - range.min) / (range.max - range.min), label: money(m.amount, true), dragging: m.dragging },
    title: fb.title,
    body: fb.body,
    notify: m.notify,
    notifyLabel: state.data.manage.notifyLabel,
    onNotifyChange: actions.setNotify,
  });
}

// Chart: Highest + Lowest + the slider amount's black line.
function amountChart(state, amount) {
  var cat = state.manage.category;
  var c = state.cats[cat];
  return window.PersoneticsUI.SpendingChart({ height: state.data.manage.chartHeight, highest: c.highest, lowest: c.lowest, months: chartMonths(cat), amount: amount });
}

// Five feedback zones: 1 strictly below lowest, 5 strictly above highest; between the lines the middle half of the band
// is zone 3, the outer quarters zones 2 and 4. Each zone includes its lower edge. Zones 1 and 5 are Off, 2-4 Normal.
function feedbackAt(state, amount) {
  var c = state.cats[state.manage.category];
  var band = c.highest - c.lowest;
  var zone = amount < c.lowest ? 1
    : amount > c.highest ? 5
    : amount < c.lowest + 0.25 * band ? 2
    : amount < c.lowest + 0.75 * band ? 3 : 4;
  var fb = state.data.manage.feedback[zone - 1];
  return { zone: zone === 1 || zone === 5 ? "off" : "normal", title: fb.title, body: fb.body };
}

// Every phone that shows Manage your spending (phone 4, and the flow phone when it does) follows the drag.
var dragPhones = [];

// Drag only: the host listens on the phone (it outlives each re-render). While dragging nothing re-renders: the cards,
// the button label and the chart's Amount line update in place through the library (Fix round 3); on release the knob
// glides to the rounded amount, then the state settles as before.
// opts (flow phone, gate B2): chart(amount) builds that phone's chart; busy() true while a motion runs (left alone then).
export function attachSliderDrag(phoneEl, state, opts) {
  phoneEl._dragOpts = opts || {};
  dragPhones.push(phoneEl);
  var active = null;
  // Over the knob's travel, not the whole track (Amount slider README): 13 = inset 5 + half the 16 knob.
  function shareAt(x) {
    var track = phoneEl.querySelector(".pui-amount-slider__track");
    var r = track.getBoundingClientRect();
    return Math.max(0, Math.min(1, (x - r.left - 13) / (r.width - 26)));
  }
  function amountAt(share) {
    var range = sliderRange(state.manage.category);
    var step = state.data.manage.step;
    var amount = Math.round((range.min + share * (range.max - range.min)) / step) * step;
    return Math.max(range.min, Math.min(range.max, amount));
  }
  // Only a card on screen: the flow phone's edit card is hidden (display none) in view mode.
  function shown() {
    return dragPhones.filter(function (p) {
      var card = p.querySelector(".pui-budget-setup-card");
      return card && card.getClientRects().length > 0 && !(p._dragOpts.busy && p._dragOpts.busy());
    });
  }
  function move(x) {
    var UI = window.PersoneticsUI;
    var share = shareAt(x);
    var amount = amountAt(share);
    var fb = feedbackAt(state, amount);
    var changed = amount !== state.manage.amount;
    if (changed) actions.drag(amount, true);
    shown().forEach(function (p) {
      UI.motion.updateBudgetCard(p.querySelector(".pui-budget-setup-card"), { value: share, label: money(amount, true), zone: fb.zone, title: fb.title, body: fb.body, dragging: true });
      if (!changed) return;
      UI.motion.setButton(p.querySelector(".pui-button"), true, fill(state.data.manage.button, { amount: money(amount) }), true);
      var chart = p.querySelector(".pui-spending-chart");
      chart.replaceWith(p._dragOpts.chart ? p._dragOpts.chart(amount) : amountChart(state, amount));
    });
  }
  phoneEl.addEventListener("pointerdown", function (e) {
    if (!e.target.closest(".pui-amount-slider__track")) return;
    active = e.pointerId;
    phoneEl.setPointerCapture(e.pointerId);
    e.preventDefault();
    move(e.clientX);
  });
  phoneEl.addEventListener("pointermove", function (e) {
    if (e.pointerId !== active) return;
    move(e.clientX);
  });
  function end(e) {
    if (e.pointerId !== active) return;
    active = null;
    var amount = state.manage.amount;
    var range = sliderRange(state.manage.category);
    var to = (amount - range.min) / (range.max - range.min);
    Promise.all(shown().map(function (p) {
      return window.PersoneticsUI.motion.settleSlider(p.querySelector(".pui-budget-setup-card"), to);
    })).then(function () { actions.drag(amount, false); });
  }
  phoneEl.addEventListener("pointerup", end);
  phoneEl.addEventListener("pointercancel", end);
}
