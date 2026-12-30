// The main dashboard: insights on top, the four trackers under them. Figma 819:5812, tiles 958:5429, 5556, 5572, 5610.
// data: a "main-dashboard" set. options: { interactive, onTracker(name) }.
import { ui, el, heading, finish, easedPath, mouseDrag } from "./parts.js";

export function mainDashboardScreen(data, options = {}) {
  const UI = ui(), page = el("div", "pui-page pui-dash pui-main-dashboard");
  const box = UI.DashboardInsightsBox({ title: data.title, teasers: data.insights.map(t => ({ ...t, visual: t.image && Object.assign(el("img"), { src: t.image, alt: "" }) })) });
  const gallery = el("div", "pui-main-dashboard__gallery"), visuals = { "Look ahead": calendar, "Spending watch": spending, "Saving goal": goal, "Pocket money": pocket };
  data.trackers.forEach(t => {
    const card = UI.TrackerCard({ name: t.name, headline: t.headline, visual: visuals[t.name](t.visual) });
    card.classList.add("pui-main-dashboard__tile");
    if (options.onTracker) {
      card.tabIndex = 0; card.setAttribute("role", "button"); card.setAttribute("aria-label", t.name);
      card.addEventListener("click", () => options.onTracker(t.name));
      card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); options.onTracker(t.name); } });
    }
    gallery.append(card);
  });
  mouseDrag(gallery, 266); // a tile is 250, 16 apart
  const nav = UI.Nav(), dim = el("div", "pui-page__dim"); nav.classList.add("pui-main-dashboard__nav");
  page.append(box, heading(data.trackersTitle), gallery, nav, dim);
  page._pui = { status: box._pui.status, dim }; // what motion.push / pop move
  return finish(page, options);
}

// The library's calendar. small: a mark on a plain cell. tight: a light-red cell of its own.
function calendar(v) {
  const vis = ui().LookAheadVisual({ weeks: v.weeks.map(w => w.map(d => ({ ...d, event: d.event || d.small }))), legend: v.legend }), all = v.weeks.flat();
  vis.classList.add("pui-look-ahead--final");
  vis.querySelectorAll(".pui-look-ahead-day").forEach((n, i) => { n.classList.toggle("pui-look-ahead-day--small", !!all[i].small); n.classList.toggle("pui-look-ahead-day--tight", !!all[i].tight); });
  return vis;
}
// The watched category's bar, with what is left of its budget hatched above it, beside what isn't watched.
function spending(v) {
  const t = el("div", "pui-spending-tile"), watched = el("div", "pui-spending-tile__watched"), bar = el("div", "pui-spending-tile__bar"), rest = el("div", "pui-spending-tile__rest");
  let lines = ""; for (let x = -240 - 10.56 * 2; x < 90; x += 10.56) lines += `M${(x - 24).toFixed(2)} -60L${(x + 224.42).toFixed(2)} 158.8`;
  watched.innerHTML = `<svg class="pui-spending-tile__hatch" width="66" height="130" viewBox="0 0 66 130" aria-hidden="true" focusable="false"><path d="${lines}"/></svg>`;
  bar.style.height = v.used * 100 + "%"; bar.append(ui().Icon({ name: v.watched, size: 22 })); watched.append(bar);
  rest.append(...v.unwatched.map(name => ui().Icon({ name, size: 22 })));
  t.append(watched, rest, el("p", "pui-spending-tile__note", v.note));
  return t;
}
const bigAmount = amount => { const p = el("p", "pui-tile-amount"); p.append(el("span", "pui-tile-amount__currency", "$"), el("span", "", amount)); return p; };
const pill = (strong, rest) => { const p = el("span", "pui-tile-pill"); p.append(el("b", "", strong), " " + rest); return p; };
function goal(v) {
  const t = el("div", "pui-goal-tile"), top = el("div", "pui-goal-tile__top"), dots = el("div", "pui-goal-tile__dots");
  top.append(bigAmount(v.amount), pill(...v.pill));
  for (let i = 0; i < v.transfers; i++) dots.append(el("span", "pui-goal-tile__dot" + (i < v.done ? " pui-goal-tile__dot--done" : "")));
  t.append(top, el("p", "pui-goal-tile__note", v.note), dots);
  return t;
}
// line: points of the saved line in the tile's px, ending on today; projected: where the dotted line leaves the tile.
function pocket(v) {
  const t = el("div", "pui-pocket-tile"), [x, y] = v.line.at(-1), [px, py] = v.projected, k = 7.4 / Math.hypot(px - x, py - y);
  t.innerHTML = `<svg width="250" height="114" viewBox="0 0 250 114" aria-hidden="true" focusable="false"><path class="pui-pocket-tile__line" d="${easedPath(v.line)}"/><path class="pui-pocket-tile__forecast" d="M${x + (px - x) * k} ${y + (py - y) * k}L${px} ${py}"/>` +
    `<rect class="pui-pocket-tile__today" x="${x - 1}" y="44" width="2" height="63" rx="1"/><circle class="pui-pocket-tile__dot" cx="${x}" cy="${y - 1}" r="4.764"/>` +
    `<path class="pui-pocket-tile__today" transform="translate(${x - 127} -7)" d="M128.609 44.8184C127.81 45.902 126.19 45.902 125.391 44.8184L119.392 36.6873C118.418 35.3669 119.361 33.5 121.002 33.5L132.998 33.5C134.639 33.5 135.582 35.3669 134.608 36.6873L128.609 44.8184Z"/></svg>`;
  const label = el("span", "pui-pocket-tile__label", v.today); label.style.left = x + "px";
  const sum = el("div", "pui-pocket-tile__sum"); sum.append(bigAmount(v.amount), pill(...v.pill));
  t.append(label, sum);
  return t;
}
