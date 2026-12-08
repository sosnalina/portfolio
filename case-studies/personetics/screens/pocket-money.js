// Pocket money flow (Stage 4, gate A): intro slides 1-3, setup step 1 (amount + keyboard), setup step 2 (setting rows).
// One state for the flow phone and the board row (fix round 2), separate from the Spending watch state. Screens read it
// and call the actions below; the host (the artboard) shows the result. Motion (gate B) is the host's, from the library.
// Where each tap leads and the typing rule: library README, Screens and flows, Pocket money intro and setup.

export var ORDER = ["slide1", "slide2", "slide3", "step1", "step2"];
var SWIPE = 50; // px, horizontal drag that turns a slide

export var pm = { data: null, digits: "", last: null, toggles: null };

var host = { render: function () {}, focus: function () {}, amount: function () {} };
export function connect(h) { Object.assign(host, h); }

// data: the loaded screens/data.json.
export function load(data) {
  pm.data = data;
  reset();
}

function reset() {
  var d = pm.data.pocketMoney;
  pm.digits = String(d.amount.recommended);
  pm.last = null;
  pm.toggles = d.step2.rows.map(function (r) { return r.on; });
}

// ---- actions ----

// from: the screen the tap happened on. Nothing past either end (Back on slide 1, Next on step 2).
function step(from, by) {
  var i = ORDER.indexOf(from) + by;
  if (i >= 0 && i < ORDER.length) host.focus(ORDER[i]);
}
function cancel() {
  reset();
  host.render(["step1", "step2"]);
  host.focus("slide1", { instant: true }); // no motion: Cancel returns to where the flow opened (gate B)
}
function key(k) {
  var a = pm.data.pocketMoney.amount;
  if (k === "del") pm.digits = pm.digits.slice(0, -1);
  else if ((k !== "0" || pm.digits) && pm.digits.length < a.maxDigits) pm.digits += k;
  else return;
  host.amount();
  host.focus("step1");
}
function resetAmount() {
  pm.digits = String(pm.data.pocketMoney.amount.recommended);
  host.amount();
  host.focus("step1");
}
// source: the screen the toggle is on; it already shows the change (a Toggle flips itself).
function toggle(i, on, source) {
  pm.toggles[i] = on;
  host.render(["step2"], source);
  host.focus("step2");
}

// ---- Step 1: the amount ----

// State and label from the amount. Empty keeps the last non-empty amount's look and label; Next disabled then
// and over the ceiling.
function amountView() {
  var d = pm.data.pocketMoney, a = d.amount;
  if (!pm.digits) return { state: pm.last.state, label: pm.last.label, amount: pm.data.currency, disabled: true };
  var n = Number(pm.digits);
  var k = n < a.fitsFrom ? "below" : n <= a.fitsTo ? "fits" : n <= a.ceiling ? "above" : "over";
  pm.last = { state: k === "over" ? "above" : k, label: d.step1.labels[k] };
  return { state: pm.last.state, label: pm.last.label, amount: pm.data.currency + n.toLocaleString("en-US"), disabled: k === "over" };
}

function amountInput(v) {
  return window.PersoneticsUI.AmountInput({ state: v.state, amount: v.amount, label: v.label, onReset: resetAmount });
}

// In place on a step 1 screen: the Amount input in the slot and the button's disabled flag; the screen is not rebuilt.
export function updateAmount(screen) {
  var v = amountView();
  screen._pui.slot.replaceChild(amountInput(v), screen._pui.slot.firstChild);
  screen._pui.button.disabled = v.disabled;
}

// ---- Screens ----

// opts.flow: a flow-phone screen. Its slides skip the gate A swipe; the host gives them motion.attachSwipe (gate B).
export function screen(id, opts) {
  var UI = window.PersoneticsUI;
  var d = pm.data.pocketMoney;
  var back = function () { step(id, -1); };
  if (id === "step1") {
    var v = amountView();
    return UI.SetupStep({ title: d.title, headline: d.step1.headline, body: d.step1.body, keyboard: true,
      content: amountInput(v), onKey: key, buttonDisabled: v.disabled,
      onNext: function () { step(id, 1); }, onBack: back, onCancel: cancel });
  }
  if (id === "step2") {
    var s = null;
    var rows = d.step2.rows.map(function (r, i) {
      return { title: r.title, meta: r.meta, on: pm.toggles[i], onChange: function (on) { toggle(i, on, s); } };
    });
    // Next: Setup 3 (confirm) is not designed yet.
    s = UI.SetupStep({ title: d.title, headline: d.step2.headline, body: d.step2.body,
      content: UI.SettingList({ rows: rows }), onNext: function () {}, onBack: back, onCancel: cancel });
    return s;
  }
  var i = ORDER.indexOf(id);
  var sl = d.slides[i];
  var slide = UI.IntroSlide({ title: d.title, headline: sl.headline, body: sl.body, active: i, count: d.slides.length,
    onSkip: function () { host.focus("step1"); }, onBack: back, onCancel: cancel });
  if (!(opts && opts.flow)) swipe(slide, id);
  return slide;
}

// Swipe (slides only): a horizontal pointer drag of at least SWIPE px. Leftward: next (slide 3 → step 1);
// rightward: previous (nothing on slide 1). Vertical drags do nothing.
function swipe(slide, id) {
  var start = null;
  slide.style.touchAction = "none"; // touch drags reach the pointer events; the slides never scroll
  slide.addEventListener("pointerdown", function (e) { start = { x: e.clientX, y: e.clientY }; });
  slide.addEventListener("pointercancel", function () { start = null; });
  slide.addEventListener("pointerup", function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) <= Math.abs(dy)) return;
    step(id, dx < 0 ? 1 : -1);
  });
}
