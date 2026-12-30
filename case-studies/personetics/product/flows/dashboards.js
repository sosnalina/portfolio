// The dashboards in a phone: which screen a tap leads to. Screens only report taps; a flow decides.
import { mainDashboardScreen } from "../screens/main-dashboard.js";
import { lookAheadScreen } from "../screens/look-ahead.js";
import { spendingWatchScreen } from "../screens/spending-watch.js";
import { pocketMoneyScreen } from "../screens/pocket-money.js";
import { savingGoalScreen } from "../screens/saving-goal.js";
import { spendingSetupScreen } from "../screens/spending-setup.js";
import { categoryPageScreen } from "../screens/category-page.js";
import { fill, money } from "../screens/parts.js";
import { pushScreen } from "../screens/push.js";

export const screens = { "push": pushScreen, "main-dashboard": mainDashboardScreen, "look-ahead": lookAheadScreen, "spending-watch": spendingWatchScreen, "pocket-money": pocketMoneyScreen, "saving-goal": savingGoalScreen, "spending-setup": spendingSetupScreen, "category-page": categoryPageScreen };

// Spending watch from the dashboard to a set watch and back. Everything it changes lives in this instance.
// A category without a watch opens its setup; a watched one opens its Category page, where the watch is edited.
// After Set the toast comes first, then the page goes back under it.
// open() returns the dashboard page as things stand, for the host to put in the phone; page() is the one there now.
export function spendingWatchFlow(phone, data, { onBack } = {}) {
  const UI = window.PersoneticsUI, M = UI.motion, d = data.spending, set = data["spending-watch"], cats = structuredClone(d.categories);
  let items = structuredClone(set.items), page = null;
  const watched = category => cats[category].planned != null;
  const toast = (kind, category) => UI.Toast({ icon: category, title: d.toast[kind].title, meta: fill(d.toast.meta, { category, amount: money(cats[category].planned) }) });

  // The bottom button offers one category's watch: once that is on, there is nothing left for it to do
  const build = () => spendingWatchScreen({ ...set, items: items.map(i => i.category ? { ...i, normal: cats[i.category].normal } : i), button: watched(set.buttonCategory) ? undefined : set.button }, { onBack, onCategory: enter, onAction: () => enter(set.buttonCategory) });

  // The category's row becomes a watched one, after those already there; a heading with nothing under it goes.
  // The dashboard is rebuilt in place, under the page that covers it.
  function save(category, figures) {
    cats[category] = figures;
    const left = figures.planned - figures.spent, at = items.findIndex(i => i.category === category);
    const row = { category, state: "watched", tag: d.watchedRow.tag, progress: figures.spent / figures.planned,
      meta: fill(d.watchedRow.meta, { left: money(left), planned: money(figures.planned), perWeek: money(Math.round(left / d.weeksPerMonth)) }) };
    if (items[at].state === "watched") items[at] = row;
    else { items.splice(at, 1); items.splice(items.findLastIndex(i => i.state === "watched") + 1, 0, row); }
    items = items.filter((i, k) => !i.title || (items[k + 1] && !items[k + 1].title));
    const next = build();
    next.classList.toggle("pui-page--pushed", page.classList.contains("pui-page--pushed"));
    page.replaceWith(next); page = next;
  }
  function enter(category) {
    if (M.busy(phone)) return;
    const shown = { category, figures: cats[category], text: d }, back = () => M.pop(phone, top, page);
    const top = watched(category)
      ? categoryPageScreen(shown, { onBack: back, onSet: ({ figures, close }) => { save(category, figures); M.toastThenMove(phone, toast("edit", category), close, top._pui.button); } })
      : spendingSetupScreen(shown, { onCancel: back, onSet: ({ amount }) => {
        if (M.busy(phone)) return;
        save(category, { ...cats[category], planned: amount, spent: 0, freedUp: 0 });
        M.toastThenMove(phone, toast("new", category), back, top._pui.button);
      } });
    M.push(phone, page, top);
  }
  return { open: () => (page = build()), page: () => page };
}

// The main dashboard: a tile opens its page over it; Back returns. phone: the box that clips.
export function dashboardFlow(phone, data) {
  const M = window.PersoneticsUI.motion, spending = spendingWatchFlow(phone, data, { onBack: () => M.pop(phone, spending.page(), home) });
  const home = screens["main-dashboard"](data["main-dashboard"], { onTracker: name => {
    if (M.busy(phone)) return;
    const id = name.toLowerCase().replace(" ", "-");
    const page = id === "spending-watch" ? spending.open() : screens[id](data[id], { onBack: () => M.pop(phone, page, home) });
    M.push(phone, home, page);
  } });
  phone.append(home);
}
