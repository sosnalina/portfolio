// Screen 1: Spending watch (tracker dashboard). Page (bottom: nav) · Tracker insight box · Category list.
import { fill, money, stack, actions } from "./state.js";

export function spendingWatch(state) {
  var UI = window.PersoneticsUI;
  var d = state.data.spendingWatch;

  // Story visual, not built (pre-flight answer 5): an empty placeholder of the visual's size.
  var visual = document.createElement("div");
  visual.style.height = d.insight.visualHeight + "px";

  var rows = state.data.dashboardOrder.map(function (cat) {
    var c = state.cats[cat];
    if (!c.watched) {
      return { state: "notWatched", category: cat, meta: fill(d.metaNotWatched, { normal: money(c.normal) }),
        onClick: function () { actions.openCategory(cat); } };
    }
    var left = c.planned - c.spent;
    return {
      state: "watched", category: cat, amount: money(c.planned), progress: c.spent / c.planned,
      meta: c.meta || fill(d.metaWatched, { left: money(left), perWeek: money(Math.round(left / d.weeksPerMonth)) }),
      onClick: function () { actions.openCategory(cat); },
    };
  });
  // Watched rows first (Category list README); the order within each group stays.
  rows.sort(function (a, b) { return (a.state === "watched" ? 0 : 1) - (b.state === "watched" ? 0 : 1); });

  return UI.Page({
    title: d.title,
    bottom: "nav",
    content: stack([
      UI.TrackerInsightBox({ header: d.insight.header, body: d.insight.body, arrow: true, visual: visual }),
      UI.CategoryList({ title: d.listTitle, rows: rows }),
    ]),
  });
}
