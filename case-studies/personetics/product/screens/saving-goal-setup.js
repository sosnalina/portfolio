// Saving goal setup: goal, (its name), amount, date, monthly amount. The review is a page of its own. Figma row 792:4412.
// data: a "setup" set, from a content set. options: { interactive, onClose, onReview(goal): a promise, resolved when the host has moved, start }.
// start: { step, values, drawn } opens the screen on a step with values, for a still of it.
// The screen reports; the host decides where Cancel, Back from the first step and the last Next lead.
import { ui, el, finish, whenShown } from "./parts.js";
import { goalSentence } from "./goal-sentence.js";
import { goalPlan, usd, monthLabel, fill } from "./goal-plan.js";
import { goalsPanel, fieldPanel, datePanel, monthlyPanel } from "./goal-panels.js";
import { lettersKeyboard, canType } from "./goal-keys.js";
import { monthWheel } from "./goal-wheel.js";
import { goalScroll } from "./goal-scroll.js";
import { play, leave, arrive, growOutline, EIO, MOVE, KEYBOARD_WAIT, KEYBOARD_AFTER } from "./goal-motion.js";

const SLOT = { goal: 0, name: 0, amount: 1, date: 2, monthly: 3 }, DOCK = { name: "letters", amount: "digits", date: "wheel" };
const TOP = 163, LINE = 40, MONTHLY_END = 292; // screen px, from Figma: the sentence's top, its line, where it ends over the slider

export function savingGoalSetupScreen(data, options = {}) {
  const UI = ui(), M = UI.motion, P = goalPlan(data.plan), start = options.start || {}, drawn = start.drawn || {};
  const V = { goal: null, amount: null, date: null, monthly: null, ...start.values };  // what the sentence says
  const draft = { name: "", amount: "", date: null, monthly: null, ...start.draft };   // what is typed or turned, until Next
  let step = start.step || "goal", from = null, busy = false, cur = null, dockName = null, dock = null, wheel = null;

  const page = UI.Page({ title: data.title, cancel: true, bottom: "none", onBack: () => back(), onCancel: () => { if (options.onClose) options.onClose(); } });
  page.classList.add("pui-goal-setup"); page.tabIndex = -1;
  page._pui.header.querySelector(".pui-page-header__cancel").textContent = data.cancel;
  const stage = el("div", "pui-goal-stage"), dockBox = el("div", "pui-goal-dock");
  const button = UI.Button({ label: data.next, onClick: () => next() }); button.classList.add("pui-goal-next");
  const sentence = goalSentence(data.sentence, i => jump(i));
  stage.append(sentence.node); page.append(stage, button, dockBox);
  const parts = { _pui: { keyboard: dockBox, button } }; // what the library's keyboard motion moves

  const scroll = goalScroll(page, stage, () => busy ? 0 : sentence.hidden(), px => { sentence.pull(px); if (cur) cur.node.style.translate = `0 ${px}px`; });

  /* ---- The sentence ---- */
  function view(at) {
    const known = [V.goal && V.goal.word, V.amount && usd(V.amount), V.date && monthLabel(V.date), at !== "monthly" && V.monthly && usd(V.monthly)], here = SLOT[at]; // on its own step the slider says the amount
    return { article: V.goal ? V.goal.article : "a", slots: known.map((text, i) => {
      const status = i === here ? "active" : text ? "filled" : "empty";
      return { text: text || data.blanks[i], status, tap: !!text && i !== here };
    }) };
  }
  // How far the text is scrolled up on a step, and where its faded top ends
  const place = at => (lines, lineOf) => {
    if (at === "monthly") return { shift: Math.max(0, TOP + lines * LINE - MONTHLY_END), fade: 186 };
    const room = at === "goal" ? 6 : 5, over = Math.max(0, lines - room);
    return { shift: LINE * Math.min(over, lineOf(SLOT[at])), fade: TOP };
  };

  /* ---- One panel per step ---- */
  function build(at) {
    if (at === "goal") { const g = goalsPanel(data.goals, V.goal && V.goal.key, pick); g.node.style.top = TOP + Math.max(5, sentence.lines()) * LINE + 40 + "px"; return g; }
    if (at === "name") { const f = fieldPanel(data.name.label, true); f.refresh = () => f.set(draft.name, draft.name.length + "/" + data.name.max); return f; }
    if (at === "amount") {
      const f = fieldPanel(data.amount.label);
      f.refresh = () => { f.set("$" + (draft.amount ? Number(draft.amount).toLocaleString("en-US") : "")); f.label(+draft.amount > P.mostAmount ? fill(data.amount.over, { most: usd(P.mostAmount) }) : data.amount.label); };
      return f;
    }
    if (at === "date") return datePanel(dateSays());
    const suggested = drawn.monthly || P.monthlyFor(V.amount, V.date); if (draft.monthly == null) draft.monthly = V.monthly && P.dateFor(V.amount, V.monthly) === V.date ? V.monthly : suggested;
    return monthlyPanel(data.monthly, P, { amount: V.amount, value: draft.monthly, suggested, range: drawn.range }, v => { draft.monthly = v; ready(); });
  }
  function dateSays() {
    if (drawn.date || P.fits(V.amount, draft.date)) return { ...data.date.fits, ok: true };
    return { ...data.date.soon, ok: false, line: fill(data.date.soon.line, { earliest: monthLabel(P.earliest(V.amount)) }) };
  }
  function buildDock(name) {
    wheel = null;
    if (name === "letters") return lettersKeyboard({ onKey: type });
    if (name === "digits") { const k = UI.Keyboard({ onKey: type }); k.addEventListener("pointerdown", e => e.preventDefault()); return k; }
    if (name === "wheel") { wheel = monthWheel(P, draft.date, m => { draft.date = m; cur.feedback.set(dateSays()); ready(); }); return wheel.node; }
    return null;
  }

  /* ---- What is allowed ---- */
  function valid() {
    if (step === "goal") return !!V.goal && V.goal.key !== "custom";
    if (step === "name") return draft.name.trim().length > 0;
    if (step === "amount") return +draft.amount > 0 && +draft.amount <= P.mostAmount;
    if (step === "date") return !!drawn.date || P.fits(V.amount, draft.date);
    if (step === "monthly") return !!drawn.monthly || draft.monthly <= P.most;
    return true;
  }
  const ready = () => { button.disabled = !valid(); };

  /* ---- Typing, from the drawn keyboards or the computer's ---- */
  function type(k) {
    if (busy) return;
    if (k === "done") { next(); return; }
    if (step === "name") { if (k === "del") draft.name = draft.name.slice(0, -1); else if (draft.name.length < data.name.max && !(k === " " && !draft.name.trim())) draft.name += k; }
    else if (step === "amount") { if (k === "del") draft.amount = draft.amount.slice(0, -1); else if (/^\d$/.test(k) && draft.amount.length < data.amount.digits && !(k === "0" && !draft.amount)) draft.amount += k; }
    else return;
    cur.refresh(); ready();
  }
  page.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter" && !e.target.closest("button, [role=button]")) { e.preventDefault(); next(); return; }
    if (step !== "name" && step !== "amount") return;
    if (e.key === "Backspace") { e.preventDefault(); type("del"); }
    else if (e.key.length === 1 && !(e.key === " " && e.target.closest("button, [role=button]"))) { e.preventDefault(); if (canType(e.key)) type(e.key); }
  });

  /* ---- Moving between steps ---- */
  function pick(t) {
    if (busy) return;
    if (t.key === "custom") { if (!V.goal || V.goal.key !== "custom") V.goal = null; go("name", 1); return; }
    if (V.goal && V.goal.key === t.key) return;
    V.goal = { key: t.key, word: t.word, article: t.article, fund: t.label }; cur.mark(t.key); ready();
    scroll.reset(); cur.node.style.translate = ""; busy = true; sentence.update(view("goal"), place("goal"), true).then(() => { busy = false; });
  }
  function next() {
    if (busy || !valid()) return;
    let to = { goal: "amount", name: "amount", amount: "date", date: "monthly" }[step];
    if (step === "name") { const n = draft.name = draft.name.trim(); V.goal = { key: "custom", word: n, article: /^[aeiou]/i.test(n) ? "an" : "a", fund: n[0].toUpperCase() + n.slice(1) }; }
    if (step === "amount") {
      V.amount = +draft.amount;
      // The date holds and the month follows; a date that now asks for more than she can spare is asked again
      if (V.date && !P.fits(V.amount, V.date)) { V.date = V.monthly = null; draft.date = null; from = null; }
      else if (V.monthly) V.monthly = P.monthlyFor(V.amount, V.date);
      draft.monthly = null;
      if (!draft.date) draft.date = V.date || P.opening(V.amount);
    }
    if (step === "date") { V.date = draft.date = wheel ? wheel.value() : draft.date; if (!P.fits(V.amount, V.date)) return; if (V.monthly) V.monthly = P.monthlyFor(V.amount, V.date); draft.monthly = null; }
    if (step === "monthly") { V.monthly = draft.monthly; V.date = draft.date = P.dateFor(V.amount, V.monthly); } // a new pace moves the date with it
    if (from) { to = from; from = null; }
    if (!to) { sentence.update(view(step), place(step), false); leaveFor(options.onReview); return; } // the date her pace leads to, for when she comes back
    go(to, 1);
  }
  // The setup is done: the host slides to the review, and may slide back here
  function leaveFor(host) {
    busy = true; scroll.home();
    Promise.resolve(host && host({ fund: V.goal.fund, amount: usd(V.amount), date: monthLabel(V.date), monthly: usd(V.monthly) })).then(() => { busy = false; });
  }
  function back() {
    if (busy) return;
    if (step === "goal") { if (options.onClose) options.onClose(); return; }
    go({ name: "goal", amount: V.goal && V.goal.key === "custom" ? "name" : "goal", date: "amount", monthly: "date" }[step], -1);
  }
  // A tap on a word: to its step, and from there back here
  const ORDER = ["goal", "name", "amount", "date", "monthly"];
  function jump(i) {
    if (busy) return;
    const to = i === 0 ? (V.goal && V.goal.key === "custom" ? "name" : "goal") : ["", "amount", "date", "monthly"][i];
    if (!from || ORDER.indexOf(step) > ORDER.indexOf(from)) from = step;
    go(to, ORDER.indexOf(to) < ORDER.indexOf(step) ? -1 : 1);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const boxOf = (n, r, color) => { const a = n.getBoundingClientRect(), o = stage.getBoundingClientRect(), z = o.width / stage.offsetWidth || 1; return { x: (a.left - o.left) / z, y: (a.top - o.top) / z, w: a.width / z, h: a.height / z, r, color }; };
  const inkOf = name => getComputedStyle(page).getPropertyValue(name).trim();

  async function go(to, dir) {
    const px = scroll.reset(); busy = true; if (from === to) from = null; stage.classList.toggle("pui-goal-stage--docked", !!DOCK[to]);
    const was = step, old = cur, kFrom = DOCK[was], kTo = DOCK[to], jobs = [];
    // What the next step starts from
    if (to === "name" && V.goal && V.goal.key === "custom" && !draft.name) draft.name = V.goal.word;
    if (to === "amount" && V.amount) draft.amount = String(V.amount);
    if (to === "date") draft.date = V.date || draft.date || P.opening(V.amount);
    if (kFrom && !kTo) { jobs.push(M.keyboardOut(parts)); await wait(KEYBOARD_WAIT); }
    step = to;
    const words = sentence.update(view(to), place(to), true);
    cur = build(to); stage.append(cur.node); if (cur.refresh) cur.refresh();
    old.node.inert = true; ready();
    const grows = (was === "goal" && to === "name" && old.tag) || (was === "name" && to === "goal");
    if (grows) {
      const tags = to === "name" ? old : cur, field = to === "name" ? cur : old, tag = tags.tag("custom");
      const small = boxOf(tag, 10, inkOf("--color-text-muted")), big = boxOf(field.box, 6, inkOf("--color-accent"));
      tag.classList.add("pui-goal-tag--bare"); field.box.classList.add("pui-goal-field__box--bare");
      jobs.push(growOutline(stage, to === "name" ? small : big, to === "name" ? big : small).then(() => { tag.classList.remove("pui-goal-tag--bare"); field.box.classList.remove("pui-goal-field__box--bare"); }));
      jobs.push(leave(old.node), arrive(cur.node, to === "name" ? 120 : KEYBOARD_AFTER)); // back: the tags come once the outline is nearly in place
    } else if (old.box && cur.box) {
      // Field to field: the box stays, only what is written changes
      if (px) jobs.push(play(cur.node, [{ translate: `0 ${px}px` }, { translate: "0 0" }], MOVE, EIO)); // scrolled back: the box returns with the sentence
      old.box.classList.add("pui-goal-field__box--bare"); cur.node.style.zIndex = 0; old.box.querySelector(".pui-goal-field__caret").style.opacity = 0;
      jobs.push(leave(old.row), leave(old.view), arrive(cur.row), arrive(cur.view), arrive(cur.box.lastChild));
    } else jobs.push(leave(old.node), arrive(cur.node, to === "monthly" ? KEYBOARD_AFTER : 60)); // the sentence scrolls up first, out of the slider's way
    if (kFrom && kTo) {
      const gone = dock; dock = buildDock(kTo); dockBox.append(dock);
      jobs.push(play(gone, [{ opacity: 1 }, { opacity: 0 }], 160, undefined, 0).then(() => gone.remove()), play(dock, [{ opacity: 0 }, { opacity: 1 }], 160));
    } else if (kTo) { dock = buildDock(kTo); dockBox.replaceChildren(dock); jobs.push(M.keyboardIn(parts, KEYBOARD_AFTER)); }
    await Promise.all([words, ...jobs]);
    old.node.remove(); if (kFrom && !kTo) dockBox.replaceChildren();
    cur.node.style.zIndex = ""; busy = false;
    if (page.contains(document.activeElement) || document.activeElement === document.body) page.focus({ preventScroll: true });
  }

  // First paint: in place, no motion
  whenShown(page, () => {
    stage.classList.toggle("pui-goal-stage--docked", !!DOCK[step]);
    if (step === "date" && !draft.date) draft.date = V.date || P.opening(V.amount);
    sentence.update(view(step), place(step), false);
    cur = build(step); stage.append(cur.node); if (cur.refresh) cur.refresh();
    if (DOCK[step]) { dock = buildDock(DOCK[step]); dockBox.append(dock); M.keyboardSet(parts, true); } else M.keyboardSet(parts, false);
    ready(); page.dataset.shown = step;
  });
  page._goal = { get step() { return step; }, get busy() { return busy; }, values: V, draft };
  return finish(page, options);
}
