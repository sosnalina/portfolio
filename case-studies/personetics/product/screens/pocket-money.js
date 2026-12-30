// Pocket money: the saved amount growing, deposit by deposit. Figma 894:10116.
// data: a "pocket-money" set. options: { interactive, onBack, onManage, onAction }.
import { ui, el, stack, heading, whenShown, zoomOf, ChartMarker, easedPath, easeAt, settle, dashPage } from "./parts.js";

const WIDTH = 380, HEIGHT = 286, FLOOR = 224.25, TOP = 75.25, DOTS = 236.25, STEP = 11; // chart px, from Figma. STEP: half a step's width

export function pocketMoneyScreen(data, options = {}) {
  const newest = data.deposits.slice().reverse();
  const rows = stack("pui-dash__rows pui-pocket-list__rows", newest.map(d => ui().TransactionRow({ ...d, amount: "+$" + d.amount.toFixed(2) })));
  // The list starts at the deposit the marker is on: newer rows go up under the title, the chart stays in place.
  // The page always scrolls as one piece (Hadar, 29 Dec): scrolling never moves the rows on their own.
  let page = null;
  const list = stack("pui-pocket-list", [rows]);
  let off = 0;
  function startAt(i) {
    off = rows.children[data.deposits.length - 1 - i].offsetTop - rows.children[0].offsetTop;
    rows.style.transform = `translateY(${-off}px)`;
    fit();
  }
  // The page ends after the last deposit, with no empty stretch; never so short that a scrolled page would jump: then it
  // gets shorter as she scrolls back
  function fit() {
    const body = page && page._pui.body, spare = body ? body.scrollHeight - body.clientHeight - body.scrollTop : 0, pad = parseFloat(getComputedStyle(list).paddingTop);
    list.style.height = Math.max(pad + rows.offsetHeight - off, list.offsetHeight - spare) + "px";
  }
  const chart = savedChart(data, startAt);
  page = dashPage("pocket-money", data, options, { bottom: "floating" }, [ui().HeroBlock(data.hero), chart, stack("pui-dash__list", [heading(data.listTitle), list])]);
  page._pui.body.addEventListener("scroll", fit, { passive: true });
  return page;
}

// The marker is dragged along the saved area and settles on the nearest deposit; tapping a dot does the same.
// deposits: oldest first, x = the dot's place on the date axis. onDeposit(index).
function savedChart(data, onDeposit) {
  const D = data.deposits, last = D.length - 1, totals = [];
  let sum = data.saved; for (let i = last; i >= 0; i--) { totals[i] = sum; sum -= D[i].amount; }
  const y = v => FLOOR - v * (FLOOR - TOP) / data.saved;

  // The saved area climbs one step per deposit; deposits closer than 10px share a step
  const groups = []; D.forEach((d, i) => { const g = groups.at(-1); if (i && i < last && d.x - D[i - 1].x < 10) { g.to = d.x; g.total = totals[i]; } else groups.push({ from: d.x, to: d.x, total: totals[i] }); });
  const mid = g => (g.from + g.to) / 2, edge = [[-14, y(sum)]];
  groups.forEach((g, k) => {
    const c = mid(g), prev = groups[k - 1], next = groups[k + 1], half = Math.min(STEP, prev ? (c - mid(prev)) / 2 : STEP, next ? (mid(next) - c) / 2 : STEP);
    edge.push([c - half, edge.at(-1)[1]], [next ? c + half : c, y(g.total)]);
  });
  const top = x => { const k = Math.max(1, edge.findIndex(p => p[0] >= x)), [a, b] = [edge[k - 1], edge[k]]; return a[1] + (b[1] - a[1]) * easeAt((x - a[0]) / (b[0] - a[0] || 1)); };

  const card = el("section", "pui-pocket-chart");
  card.innerHTML = `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true" focusable="false">` +
    `<path class="pui-pocket-chart__area" d="${easedPath(edge)}V${FLOOR}H-14Z"/><path class="pui-pocket-chart__forecast" d="M${D[last].x + 6.7} ${y(data.saved + (data.projected - data.saved) * 6.7 / (WIDTH - D[last].x))}L${WIDTH} ${y(data.projected)}"/>` +
    `<path class="pui-pocket-chart__axis" d="M2 ${FLOOR - .25}H${WIDTH}M2 ${FLOOR + 23.75}H${WIDTH}"/></svg>`;
  data.axis.forEach(a => { const t = el("span", "pui-pocket-chart__date", a.label); t.style.left = a.x + "px"; card.append(t); });
  const dots = D.map(d => { const n = el("span", "pui-pocket-chart__deposit"); n.style.left = d.x + "px"; n.style.top = DOTS + "px"; card.append(n); return n; });
  const marker = ChartMarker(WIDTH); card.append(marker.node);
  Object.entries({ role: "slider", tabindex: 0, "aria-label": data.listTitle, "aria-valuemin": 1, "aria-valuemax": last + 1 }).forEach(([k, v]) => card.setAttribute(k, v));

  let cur = -1, x = D[last].x, stop = null, start = 0, held = false, drag = false;
  const nearest = px => D.reduce((b, d, i) => Math.abs(d.x - px) < Math.abs(D[b].x - px) ? i : b, 0);
  // The marker feels each deposit (Hadar, 29 Dec). Dragging is free between dots; once the finger is within CATCH of a dot
  // the circle clicks onto it, the dot turns blue and its row moves up, all at once. It holds there until the finger is
  // HOLD away, then runs back under the finger. No pull from further off.
  const CATCH = 8, HOLD = 12, CLICK = 120; // px: the circle's radius; half as much again to get off; ms, the library's shortest UI step
  let lock = -1, target = x, lag = 0, since = 0, frame = 0;
  function show(px) {
    x = Math.max(D[0].x, Math.min(D[last].x, px)); // never into the dotted projection
    marker.set({ x, y: top(x), label: "$" + totals[lock >= 0 ? lock : D.reduce((b, d, i) => d.x <= x ? i : b, 0)].toFixed(2) });
  }
  function light(n) {
    dots.forEach((d, i) => d.classList.toggle("pui-pocket-chart__deposit--on", i === n));
    if (n < 0 || n === cur) return; cur = n;
    card.setAttribute("aria-valuenow", n + 1); card.setAttribute("aria-valuetext", D[n].date + ", $" + totals[n].toFixed(2));
    onDeposit(n);
  }
  // The circle closes the gap to where it should be in CLICK ms, ease-out, while the finger keeps moving
  function chase() {
    frame = 0;
    const t = Math.min(1, (performance.now() - since) / CLICK), rest = (1 - t) ** 4;
    show(target + lag * rest);
    if (t < 1) frame = requestAnimationFrame(chase);
  }
  function place(px) {
    const f = Math.max(D[0].x, Math.min(D[last].x, px)), n = nearest(f), far = Math.abs(D[n].x - f);
    const next = far <= (n === lock ? HOLD : CATCH) ? n : lock >= 0 && Math.abs(D[lock].x - f) <= HOLD && far > CATCH ? lock : -1;
    target = next >= 0 ? D[next].x : f;
    if (next !== lock) { lock = next; lag = x - target; since = performance.now(); light(lock); }
    if (!frame) chase();
  }
  function glide(i) {
    if (stop) stop(); cancelAnimationFrame(frame); frame = 0; lag = 0; target = D[i].x;
    // A tap: the row starts up with the circle; the dot turns blue when the circle is on it
    const from = x; lock = -1; light(-1); cur = i; onDeposit(i);
    card.setAttribute("aria-valuenow", i + 1); card.setAttribute("aria-valuetext", D[i].date + ", $" + totals[i].toFixed(2));
    stop = settle(card, q => { const to = from + (D[i].x - from) * q; if (lock < 0 && Math.abs(to - D[i].x) < 5) { lock = i; light(i); } show(to); });
  }
  const at = e => (e.clientX - card.getBoundingClientRect().left) / zoomOf(card);
  card.addEventListener("pointerdown", e => { if (e.button) return; if (stop) stop(); held = true; drag = false; start = at(e); card.setPointerCapture(e.pointerId); });
  card.addEventListener("pointermove", e => { if (!held || (!drag && Math.abs(at(e) - start) < 4)) return; drag = true; place(at(e)); });
  const drop = e => { if (!held) return; held = false; if (drag && lock >= 0) return; glide(nearest(drag || e.type === "pointercancel" ? target : at(e))); };
  card.addEventListener("pointerup", drop); card.addEventListener("pointercancel", drop);
  card.addEventListener("keydown", e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); glide(Math.max(0, Math.min(last, cur + s))); } });
  whenShown(card, () => { lock = last; light(last); show(D[last].x); });
  return card;
}
