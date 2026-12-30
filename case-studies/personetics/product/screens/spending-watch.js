// Spending watch: the budgets, and what is still unwatched. Figma 718:15900.
// data: a "spending-watch" set. options: { interactive, onBack, onAction, onCategory(category) }.
// items, top to bottom: a category row, or { title } for a heading between rows. The data decides what is where.
// A row that isn't watched always says what is normal for the category (Hadar, 30 Dec): item.normal, in the words of data.normally.
import { ui, fill, money, heading, StatusTag, dashPage } from "./parts.js";

export function spendingWatchScreen(data, options = {}) {
  return dashPage("spending-watch", data, options, { bottom: data.button ? "floating" : "none" }, [ui().HeroBlock(data.hero), ...data.items.map(i => i.title ? heading(i.title) : row(i.state === "watched" ? i : { ...i, meta: fill(data.normally, { amount: money(i.normal) }) }, options))]);
}

// The library's Category row, plus a status tag (watched) and the "recommended" state: the not-watched row the headline speaks about.
// The whole row is one button; the + is part of it and does the same.
function row(item, options) {
  const open = options.onCategory && (() => options.onCategory(item.category));
  const r = ui().CategoryRow({ state: item.state === "watched" ? "watched" : "notWatched", category: item.category, progress: item.progress, meta: item.meta, onClick: open });
  if (item.state === "recommended") r.classList.add("pui-category-row--recommended");
  if (item.tag) r.querySelector(".pui-category-row__title-row").append(StatusTag(item.tag));
  const plus = r.querySelector(".pui-icon-button");
  if (plus) { plus.tabIndex = -1; plus.setAttribute("aria-hidden", "true"); }
  if (open) {
    Object.entries({ role: "button", tabindex: 0, "aria-label": item.category + ", " + item.meta }).forEach(([k, v]) => r.setAttribute(k, v));
    r.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  }
  return r;
}
