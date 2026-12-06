// Screens 2 and 3: Category page, one page with two states. The state follows the selected category.
// Not set: Spending chart and Data blocks in their new-budget set-up, one month-summary row per chart month, button Filled.
// Set: category-page set-up (Planned only), transactions, button Outline.
import { fill, money, stack, dropLogos, chartMonths, actions } from "./state.js";

export function categoryPage(state, phone) {
  var UI = window.PersoneticsUI;
  var d = state.data.categoryPage;
  var cat = state.view[phone];
  var c = state.cats[cat];
  var set = c.watched;

  var chart = set
    ? UI.SpendingChart({ budget: "set", height: d.chartHeight, planned: c.planned, months: chartMonths(cat) })
    : UI.SpendingChart({ budget: "notSet", height: d.chartHeight, highest: c.highest, normal: c.normal, months: chartMonths(cat) });
  var blocks = UI.DataBlocks({
    icon: false,
    blocks: set
      ? [{ amount: money(c.planned, true), label: d.blocksSet[0], amountColor: "red" }, { amount: money(c.freedUp, true), label: d.blocksSet[1] }]
      : [{ amount: money(c.highest, true), label: d.blocksNotSet[0], amountColor: "red" }, { amount: money(c.normal, true), label: d.blocksNotSet[1] }],
  });
  // No title above the rows (Fix round 2, F; TransactionRow README, "Category page"). TransactionTable always renders
  // its title, so the rows go in a plain stack with the table's row gap.
  var table = document.createElement("div");
  table.style.cssText = "display:flex; flex-direction:column; gap:var(--space-group-small)";
  // Not set (Fix round 5): one row per chart month, newest first, the amount the month's bar shows.
  var rows = set ? d.transactions : d.monthRows.map(function (r) {
    return { merchant: r.month, account: r.line, amount: c.months[state.data.months.indexOf(r.month.slice(0, 3))] };
  });
  rows.forEach(function (r) {
    table.appendChild(UI.TransactionRow({ showDate: false, merchant: r.merchant, account: r.account, amount: money(r.amount, true) }));
  });
  dropLogos(table);

  return UI.Page({
    title: fill(d.title, { category: cat }),
    onBack: actions.back,
    bottom: "floating",
    button: {
      label: fill(set ? d.buttonSet : d.buttonNotSet, { category: cat }),
      style: set ? "outline" : "filled",
      onClick: function () { actions.openManage(cat, phone); },
    },
    content: stack([
      chart,
      blocks,
      table,
    ]),
  });
}
