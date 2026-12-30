// A watched category: its months, what was freed and its charges. Figma 409:19750, 972:18549. "Edit spending watch" turns
// the same page into the setup (the library's edit swap): Cancel leaves it as it was, Set saves.
// data: { category, figures, text }, as for the setup; figures.transactions: the category's own charges, else text.transactions. options: { interactive, onBack, onSet({ amount, notify, figures, close }) }:
// figures are the category's own after the save. close() turns the page back and returns its promise: the host calls it,
// so it can confirm first. Without onSet the page turns back by itself.
import { ui, fill, stack, dashPage } from "./parts.js";
import { spendingChart, figures, setLabel, amountDraft, charge, dragLine } from "./budget.js";

export function categoryPageScreen({ category, figures: start, text: d }, options = {}) {
  const UI = ui(), M = UI.motion;
  let c = { ...start }, draft = null, mode = "view"; // view, edit, or moving between them
  const list = () => stack("pui-dash__rows", (start.transactions || d.transactions).map(charge));
  const draw = edit => spendingChart(d, c, { planned: c.planned, amount: draft ? draft.amount : c.planned, edit });
  let chart = draw(false), blocks = figures(d, c);
  const swap = UI.EditSwap({ view: list(), editing: false });
  const swapChart = next => { chart.replaceWith(next); chart = next; };

  async function edit() {
    mode = "moving";
    draft = amountDraft(d, c, amount => { swapChart(draw(true)); M.setButton(page._pui.button, true, setLabel(d, amount), true); });
    swap._pui.edit.replaceChildren(draft.card); swapChart(draw(false));
    await M.enterEdit(page, swap, chart, setLabel(d, draft.amount));
    mode = "edit";
  }
  async function close() {
    await M.exitEdit(page, swap, chart, d.edit, false);
    draft = null; mode = "view";
  }
  function set() {
    mode = "moving";
    c = { ...c, planned: draft.amount }; // an edit keeps what was already spent and freed
    const { amount, notify } = draft, saved = () => { // what is underneath shows the new watch before the setup slides away
      const next = figures(d, c); blocks.replaceWith(next); blocks = next;
      swap._pui.view.replaceChildren(list()); swapChart(draw(true));
      return close();
    };
    if (options.onSet) options.onSet({ amount, notify, figures: { ...c }, close: saved }); else saved();
  }
  const page = dashPage("category-page", { title: fill(d.title, { category }) }, { ...options, onBack: () => { if (mode === "view" && options.onBack) options.onBack(); } },
    { editable: true, onCancel: () => { if (mode === "edit") { mode = "moving"; close(); } }, bottom: "floating",
      button: { label: d.edit, style: "outline", onClick: () => { if (mode === "view") edit(); else if (mode === "edit") set(); } } }, [chart, blocks, swap]);
  dragLine(page, c, () => chart, () => mode === "edit" ? draft : null);
  return page;
}
