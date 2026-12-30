// Setting up a spending watch on a category that has none. Figma 424:21179.
// data: { category, figures, text }: the category's name, its figures, and the "spending" set the texts come from.
// options: { interactive, onCancel, onSet({ amount, notify }) }.
import { ui, fill, stack, dashPage } from "./parts.js";
import { spendingChart, figures, setLabel, amountDraft, dragLine } from "./budget.js";

export function spendingSetupScreen({ category, figures: c, text: d }, options = {}) {
  let chart, page = null;
  const draw = amount => spendingChart(d, c, { amount });
  const draft = amountDraft(d, c, amount => {
    const next = draw(amount); chart.replaceWith(next); chart = next;
    ui().motion.setButton(page._pui.button, true, setLabel(d, amount), true);
  });
  chart = draw(draft.amount);
  page = dashPage("spending-setup", { title: fill(d.title, { category }) }, options, { back: false, cancel: true, onCancel: options.onCancel, bottom: "button",
    button: { label: setLabel(d, draft.amount), onClick: () => options.onSet && options.onSet({ amount: draft.amount, notify: draft.notify }) } }, [chart, figures(d, c), stack("pui-dash__fill", [draft.card])]);
  dragLine(page, c, () => chart, () => draft);
  return page;
}
