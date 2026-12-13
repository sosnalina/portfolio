// Screens 2 and 3: Category page, one page with two states. The state follows the selected category.
// Not set: Spending chart (Highest + Lowest) and two Data blocks, one month-summary row per chart month, button Filled.
// Set: Highest + Lowest, Freed up up to the budget (planned; no line), three Data blocks, transactions, button Outline.
// The flow phone shows screens 2, 3 and 4 as one editable page (Stage 3, gate B2): editablePage() and its parts below.
import { fill, money, stack, dropLogos, chartMonths, usual, actions } from "./state.js";
import { budgetCard } from "./manage-your-spending.js";

export function categoryPage(state, phone) {
  var UI = window.PersoneticsUI;
  var d = state.data.categoryPage;
  var cat = state.view[phone];
  var c = state.cats[cat];
  var set = c.watched;

  var chart = UI.SpendingChart({
    height: d.chartHeight, highest: c.highest, lowest: c.lowest, months: chartMonths(cat),
    planned: set ? c.planned : undefined,
  });

  return UI.Page({
    title: fill(d.title, { category: cat }),
    onBack: actions.back,
    bottom: "floating",
    button: {
      label: viewLabel(state, cat),
      style: set ? "outline" : "filled",
      onClick: function () { actions.openManage(cat, phone); },
    },
    content: stack([
      chart,
      categoryBlocks(state, cat),
      categoryList(state, cat),
    ]),
  });
}

export function categoryBlocks(state, cat) {
  var d = state.data.categoryPage;
  var c = state.cats[cat];
  var two = [
    { amount: money(c.highest, true), label: d.blocksNotSet[0], amountColor: "red" },
    { amount: money(c.lowest, true), label: d.blocksNotSet[1] },
  ];
  return window.PersoneticsUI.DataBlocks({
    icon: false,
    blocks: c.watched ? two.concat([{ amount: money(c.freedUp, true), label: d.blocksSet[2], amountColor: "black" }]) : two,
  });
}

export function categoryList(state, cat) {
  var UI = window.PersoneticsUI;
  var d = state.data.categoryPage;
  var c = state.cats[cat];
  // No title above the rows (Fix round 2, F; TransactionRow README, "Category page"). TransactionTable always renders
  // its title, so the rows go in a plain stack with the table's row gap.
  var table = document.createElement("div");
  table.style.cssText = "display:flex; flex-direction:column; gap:var(--space-group-small)";
  // Not set (Fix round 5): one row per chart month, newest first, the amount the month's bar shows.
  var rows = c.watched ? d.transactions : d.monthRows.map(function (r) {
    return { merchant: r.month, account: r.line, amount: c.months[state.data.months.indexOf(r.month.slice(0, 3))] };
  });
  rows.forEach(function (r) {
    table.appendChild(UI.TransactionRow({ showDate: false, merchant: r.merchant, account: r.account, amount: money(r.amount, true) }));
  });
  return dropLogos(table);
}

// The view mode's button label: "Set up spending watch" (not set) or "Edit spending watch" (set).
export function viewLabel(state, cat) {
  var d = state.data.categoryPage;
  return fill(state.cats[cat].watched ? d.buttonSet : d.buttonNotSet, { category: cat });
}

// The edit mode's button label: "Set at $[amount]/month".
export function editLabel(state) {
  return fill(state.data.manage.button, { amount: money(state.manage.amount) });
}

// The slider amount on this category: the draft's if Manage is on it, else where Manage would start (resetManage).
function amountFor(state, cat) {
  var c = state.cats[cat];
  return state.manage.category === cat ? state.manage.amount : (c.watched ? c.planned : usual(cat));
}

// Chart on the editable page: planned (set categories) and the slider's amount; edit picks which one shows.
export function editableChart(state, cat, editing, amount) {
  var c = state.cats[cat];
  return window.PersoneticsUI.SpendingChart({
    height: state.data.categoryPage.chartHeight, highest: c.highest, lowest: c.lowest, months: chartMonths(cat),
    planned: c.watched ? c.planned : undefined,
    amount: amount != null ? amount : amountFor(state, cat),
    edit: editing,
  });
}

// Flow phone: Category page and Manage your spending as one page in two modes (library README, Screens and flows).
// Returns the page and the parts the host replaces in place: chart, blocks, swap.
export function editablePage(state, cat, editing) {
  var UI = window.PersoneticsUI;
  var chart = editableChart(state, cat, editing);
  var blocks = categoryBlocks(state, cat);
  var swap = UI.EditSwap({ view: categoryList(state, cat), edit: budgetCard(state), editing: editing });
  var page = UI.Page({
    title: fill(state.data.categoryPage.title, { category: cat }),
    editable: true,
    editing: editing,
    onBack: actions.back,
    onCancel: actions.cancelManage,
    bottom: "floating",
    button: {
      label: editing ? editLabel(state) : viewLabel(state, cat),
      style: editing || !state.cats[cat].watched ? "filled" : "outline",
      // One button for both modes: view opens Manage on this category, edit saves.
      onClick: function () {
        if (page.classList.contains("pui-page--editing")) actions.save();
        else actions.openManage(cat, state.cats[cat].watched ? 3 : 2);
      },
    },
    // fill: the library's edit-mode rule sizes the content's child; an inline flex:none would override it.
    content: stack([chart, blocks, swap], true),
  });
  return { page: page, chart: chart, blocks: blocks, swap: swap };
}
