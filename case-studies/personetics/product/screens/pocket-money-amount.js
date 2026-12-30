// Pocket money setup, step 1: the balance that always stays in checking. Figma 627:4332, above the normal 838:4367.
// data: an "amount" set. options: { interactive, plan, value, onBack(), onCancel(), onNext(amount) }.
import { ui, el, stack, finish } from "./parts.js";
import { fieldPanel, feedback } from "./goal-panels.js";
import { usd, fill } from "./goal-plan.js";
import { setupPage } from "./pocket-money-page.js";

export function pocketMoneyAmountScreen(data, options = {}) {
  const UI = ui(), P = options.plan, field = fieldPanel(data.label);
  let typed = String(options.value ?? P.recommended);
  const reset = el("button", "pui-pocket-reset", data.reset); reset.type = "button";
  reset.addEventListener("click", () => { typed = String(P.recommended); page.focus({ preventScroll: true }); show(); }); // the button goes; the page keeps listening to the keys
  field.row.append(reset);
  // Empty: the last feedback leaves with the amount it was about
  const says = () => { const zone = P.zone(+typed), f = data[zone]; return f && { title: f.title, line: fill(f.line, { most: usd(P.most) }), ok: zone === "fits" }; };
  const fb = feedback(says() || { ...data.fits, ok: true });
  const page = setupPage("amount", data, { onBack: options.onBack, onCancel: options.onCancel, onNext: () => next() }, stack("pui-pocket-amount", [field.node, fb.node]));

  const allowed = () => !["empty", "over"].includes(P.zone(+typed));
  function show() {
    const f = says(), usual = +typed === P.recommended;
    field.set("$" + (typed && Number(typed).toLocaleString("en-US")), "");
    if (f) fb.set(f);
    fb.node.classList.toggle("pui-pocket-hidden", !f);
    reset.classList.toggle("pui-pocket-hidden", P.zone(+typed) === "fits"); reset.disabled = usual || P.zone(+typed) === "fits";
    page._pui.button.disabled = !allowed();
  }
  function type(k) {
    if (k === "del") typed = typed.slice(0, -1);
    else if (/^\d$/.test(k) && typed.length < data.digits && !(k === "0" && !typed)) typed += k;
    show();
  }
  function next() { if (allowed() && options.onNext) options.onNext(+typed); }

  const keyboard = UI.Keyboard({ onKey: type }); keyboard.addEventListener("pointerdown", e => e.preventDefault()); // a tap keeps the focus on the page
  page.append(keyboard); page._pui.keyboard = keyboard; // motion.slide lifts and drops it with the button
  page.tabIndex = -1;
  page.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || options.interactive === false) return;
    if (e.key === "Enter" && !e.target.closest("button")) { e.preventDefault(); next(); }
    else if (e.key === "Backspace") { e.preventDefault(); type("del"); }
    else if (/^\d$/.test(e.key)) { e.preventDefault(); type(e.key); }
  });
  show();
  return finish(page, options);
}
