// Look ahead: what is expected in the account, day by day. Figma 884:8770.
// data: a "look-ahead" set from a content set. options: { interactive, onBack, onAction }.
// Two versions, chosen by the data: a forecast with holidaySpending and switch shows the holidays and the switch that adds
// or removes them; without them there is no switch and no holiday area, and the line is the balance and the bills alone.
import { ui, el, stack, heading, whenShown, zoomOf, ChartMarker, easedPath, easeAt, money, settle, dashPage } from "./parts.js";

const DAY = 864e5, PITCH = 45.5, WIDTH = 380, HEIGHT = 164, ZERO = 134, SCALE = 0.079, CEILING = 64; // chart px, from Figma. SCALE: px per dollar. CEILING: the highest the line goes, clear of the bubble
const EDGE = 5; // days drawn past the first and last day the marker can reach, so the chart never runs out at its sides

export function lookAheadScreen(data, options = {}) {
  const row = r => ui().TransactionRow(r);
  return dashPage("look-ahead", data, options, { bottom: data.button ? "floating" : "none" }, [
    ui().HeroBlock(data.hero), forecast(data.forecast), heading(data.listTitle), stack("pui-dash__rows", data.rows.map(row))]);
}

// Index 0 is the first day drawn. balance() is what is expected, the holidays counted by the part f.
function model(d) {
  const t = iso => Date.parse(iso + "T00:00Z"), first = t(d.today) - EDGE * DAY, at = iso => Math.round((t(iso) - first) / DAY);
  const count = at(d.lastDay) + EDGE + 2, today = EDGE, base = [], extra = [], committed = [];
  const events = {}; d.events.forEach(e => { events[at(e.date)] = e.amount; });
  base[today] = d.balance;
  for (let i = today; i > 0; i--) base[i - 1] = base[i] + (d.spentBefore[today - i] || 0);
  for (let i = today + 1; i < count; i++) base[i] = base[i - 1] + (events[i] || 0);
  const holiday = [[today, 0], ...(d.holidaySpending || []).map(h => [at(h.date), h.total])];
  // Committed: bills still to come before the next income, or after it once it is in
  const income = Object.keys(events).map(Number).find(i => events[i] > 0) ?? count;
  for (let i = 0; i < count; i++) {
    const k = holiday.findIndex(h => h[0] >= i);
    extra[i] = i <= today ? 0 : k < 0 ? holiday.at(-1)[1] : holiday[k - 1][1] + (holiday[k][1] - holiday[k - 1][1]) * (i - holiday[k - 1][0]) / (holiday[k][0] - holiday[k - 1][0]);
    committed[i] = Object.keys(events).map(Number).filter(e => e > i && events[e] < 0 && (i >= income || e < income)).reduce((s, e) => s - events[e], 0);
  }
  return { count, today, last: at(d.lastDay), open: at(d.openOn), base, extra, committed, events, date: i => new Date(first + i * DAY) };
}

// Drag the days under a fixed marker, or tap a day: ported from "Holiday spending, sketches" D (native scroll, a snap per
// day, mouse drag). A tap goes to the tapped day; the sketch jumped to a nearby bill. The switch is ported from
// "סקיצות: הוצאות החגים": the forecast glides between with and without the holidays.
function forecast(d) {
  const UI = ui(), S = model(d), mid = WIDTH / 2;
  let f = d.switch && !d.holidaysOn ? 0 : 1, cur = -1, stop = null, tightNow = "";
  const cx = i => mid + (i - S.today) * PITCH, scale = Math.min(SCALE, (ZERO - CEILING) / Math.max(...S.base)), y = v => ZERO - v * scale, value = i => S.base[i] - S.extra[i] * f, W = cx(S.last) + mid;

  const card = el("section", "pui-look-ahead-card");
  if (d.switch) {
    const row = el("div", "pui-look-ahead-card__switch"), text = el("div", "pui-look-ahead-card__switch-text");
    text.append(el("p", "text-item-title", d.switch.title), el("p", "text-item-meta", d.switch.meta));
    row.append(text, UI.Toggle({ on: f === 1, label: d.switch.title, onChange: on => {
      if (stop) stop();
      const from = f, to = on ? 1 : 0;
      stop = settle(card, q => { f = from + (to - from) * q; draw(); });
    } }));
    card.append(row);
  }

  const plot = el("div", "pui-look-ahead-card__plot"), track = el("div", "pui-look-ahead-card__track"), inner = el("div", "pui-look-ahead-card__inner");
  const chart = el("div", "pui-look-ahead-card__chart"), days = el("div", "pui-look-ahead-card__days"), marker = ChartMarker(WIDTH);
  inner.style.width = W + "px"; inner.append(chart, days);
  for (let i = S.today; i <= S.last; i++) { const s = el("i", "pui-look-ahead-card__snap"); s.style.left = (i - S.today) * PITCH + "px"; inner.append(s); }
  track.append(inner); plot.append(track, marker.node);

  const legend = el("div", "pui-look-ahead-card__legend");
  const key = (mark, label) => {
    const p = el("p", "pui-look-ahead-card__key text-item-title"), v = el("span", "pui-look-ahead-card__key-value"), t = el("span", "", label + " ");
    t.append(v); p.append(el("span", "pui-look-ahead-card__mark pui-look-ahead-card__mark--" + mark), t); legend.append(p); return v;
  };
  const balanceKey = key("balance", d.legend.balance), committedKey = key("committed", d.legend.committed);
  card.append(plot, legend);

  const points = (fn, a, b) => Array.from({ length: b - a + 1 }, (_, k) => [cx(a + k), y(fn(a + k))]);
  const band = (up, low, a, b) => easedPath(points(up, a, b)) + easedPath(points(low, a, b).reverse(), "L") + "Z";
  // The hatch lines, 8 apart, placed where Figma has them on the day the screen opens on
  let hatch = ""; for (let x = -HEIGHT + ((cx(S.open) - mid + 4) % 8); x < W; x += 8) hatch += `M${x} 0L${x + HEIGHT} ${HEIGHT}`;
  const layer = (cls, inside, y0 = 0, h = HEIGHT) => `<svg class="pui-look-ahead-card__layer${cls}" style="top:${y0}px" width="${W}" height="${h}" viewBox="0 ${y0} ${W} ${h}" aria-hidden="true" focusable="false">${inside}</svg>`;

  function draw() {
    const z = S.count - 1, zero = () => 0;
    chart.innerHTML =
      (d.holidaySpending ? layer("", `<path class="pui-look-ahead-card__holiday" d="${band(i => S.base[i], value, S.today, z)}"/>`, 0, ZERO) : "") +
      layer("", `<path class="pui-look-ahead-card__tight" d="${band(zero, value, 0, z)}"/>`, ZERO, HEIGHT - ZERO) +
      layer(" pui-look-ahead-card__committed", `<path d="${hatch}"/>`) +
      layer("", `<path class="pui-look-ahead-card__zero" d="M0 ${ZERO}H${W}"/><path class="pui-look-ahead-card__past" d="${easedPath(points(value, 0, S.today))}"/>` +
        `<path class="pui-look-ahead-card__forecast" d="${easedPath(points(value, S.today, z))}"/>`);
    chart.querySelector(".pui-look-ahead-card__committed").style.clipPath = `path("${band(i => S.committed[i], zero, 0, z)}")`;
    drawDays(); move(true);
  }
  function drawDays() {
    const tight = S.base.map((_, i) => value(i) < 0);
    if (tight.join() === tightNow) return; tightNow = tight.join();
    days.replaceChildren(...tight.map((t, i) => {
      const e = S.events[i], day = UI.LookAheadCalendarDay({ date: S.date(i).getUTCDate(), state: i === S.today ? "today" : i < S.today ? "muted" : "default", event: e ? (e > 0 ? "income" : "expense") : "none" });
      day.classList.toggle("pui-look-ahead-day--tight", t); day.style.left = cx(i) + "px";
      day.addEventListener("click", () => go(i));
      return day;
    }));
  }
  const go = i => track.scrollTo({ left: (Math.max(S.today, Math.min(S.last, i)) - S.today) * PITCH, behavior: "smooth" });
  function move(force) {
    const p = Math.max(0, Math.min(S.last - S.today, track.scrollLeft / PITCH)) + S.today, a = Math.min(S.count - 2, Math.floor(p)), i = Math.round(p), v = value(i);
    const b = value(a) + (value(a + 1) - value(a)) * easeAt(p - a);
    // The dot rides the dotted line all the way, below zero too (Hadar, 29 Dec; Figma draws it on the zero line on Dec 21)
    marker.set({ x: mid, y: y(b), label: (i > S.today ? "~" : "") + money(Math.round(Math.abs(v) / 10) * 10) + " " + (v < 0 ? d.bubble.short : d.bubble.left) });
    if (i === cur && !force) return; cur = i;
    // asDrawn: the balance written in Figma on the opening day, a placeholder that doesn't match the curve
    balanceKey.textContent = money(d.asDrawn && i === S.open && f === 1 ? d.asDrawn.balance : v);
    committedKey.textContent = money(S.committed[i]);
  }

  track.addEventListener("scroll", () => move(), { passive: true });
  let drag = null, moved = false;
  track.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && !e.button) { drag = { x: e.clientX, s: track.scrollLeft }; moved = false; } });
  track.addEventListener("pointermove", e => {
    if (!drag) return; const dx = (e.clientX - drag.x) / zoomOf(track);
    if (!moved) { if (Math.abs(dx) < 4) return; moved = true; track.setPointerCapture(e.pointerId); track.classList.add("pui-look-ahead-card__track--dragging"); }
    track.scrollLeft = drag.s - dx;
  });
  const drop = () => {
    if (!drag) return; drag = null; if (!moved) return;
    go(S.today + Math.round(track.scrollLeft / PITCH));
    setTimeout(() => { track.classList.remove("pui-look-ahead-card__track--dragging"); moved = false; }, 350);
  };
  track.addEventListener("pointerup", drop); track.addEventListener("pointercancel", drop);
  track.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  track.addEventListener("dragstart", e => e.preventDefault());

  // The legend's amounts keep the width of the widest amount they can show, with or without the holidays, so nothing moves while dragging
  function reserve() {
    const span = S.last - S.today + 1, all = pick => Array.from({ length: span }, (_, k) => pick(k + S.today));
    [[balanceKey, [...all(i => S.base[i]), ...all(i => S.base[i] - S.extra[i]), d.asDrawn ? d.asDrawn.balance : 0]], [committedKey, all(i => S.committed[i])]].forEach(([key, amounts]) => {
      key.style.minWidth = Math.ceil(Math.max(...amounts.map(v => { key.textContent = money(v); return key.offsetWidth; }))) + 1 + "px";
    });
  }

  whenShown(card, () => { reserve(); track.scrollLeft = (S.open - S.today) * PITCH; draw(); });
  return card;
}
