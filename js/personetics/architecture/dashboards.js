// A click on the focused tracker card opens its dashboard inside the phone, and Back returns to the card.
// The dashboard sits in a layer of its own over the stage. The way in and out is the product's own drill-down
// (PersoneticsUI.motion.push / pop), with its values. It is driven here, as it has to turn back midway, and as the screen
// underneath is made of the scene's own parts.
import { cl, mix, bez } from "./math.js";
import { $, root, still, inner as cards, icons } from "./stage.js";
import { steps } from "./steps.js";

const EO = bez(0.23, 1, 0.32, 1),
  MS = still ? 180 : 300, // the library's curve and length. Reduced motion: a quick crossfade
  SHIFT = 30,
  DIM = 0.1,
  GONE = EO(200 / 300); // the screen underneath: % to the left, black over it. GONE: the cards outside have faded by 200 ms

// ---- The layer
const layer = root.querySelector(".architecture-dash"),
  [stage, phone, holder] = ["stage", "phone", "page"].map((n) => layer.querySelector(".architecture-dash__" + n));
const main = $("screen"),
  outside = $("outside").firstElementChild; // the phone's own screen, and the cards past its edge
// laid over that screen while it is underneath
const ground = document.createElement("div"),
  dim = document.createElement("div");
ground.className = "architecture-dash__ground";
dim.className = "architecture-dash__dim";

let make = null,
  k = 0,
  page = null,
  P = null; // make: one per card, once the files are here. k: the card that is open, or was last
// state: closed, opening, open, closing. p: 0 closed to 1 open, and everything drawn follows from it
let state = "closed",
  p = 0,
  from = 0,
  to = 0,
  ms = 0,
  last = 0,
  frame = 0,
  after = null,
  wanted = -1,
  byKey = false,
  baseY = 0;
const name = (i) => icons[i].getAttribute("aria-label");

// ---- Drawing
const place = () => {
  stage.style.transform = $("stage").style.transform;
  phone.style.transform = $("phone").style.transform;
};
function draw() {
  outside.style.opacity = cl(1 - p / GONE);
  outside.style.visibility = p < GONE ? "" : "hidden";
  if (still) {
    page.style.opacity = p;
    return;
  }
  page.style.transform = p < 1 ? `translateX(${100 * (1 - p)}%)` : "";
  page.style.boxShadow = p < 0.1 ? `-12px 0 32px rgba(0,0,0,${0.8 * p})` : ""; // the library's own shadow reaches 10% ahead of the page: it comes in over that first stretch, and never pops
  main.style.transform = `translateX(${-SHIFT * p}%)`;
  dim.style.opacity = DIM * p;
  main.style.visibility = p < 1 ? "" : "hidden"; // fully covered: nothing of it at the phone's edge
}
function tick(t) {
  frame = 0;
  if (last) ms += Math.min(50, t - last);
  last = t;
  const span = MS * Math.abs(to - from);
  p = ms < span ? mix(from, to, EO(ms / span)) : to;
  draw(); // turned back midway, it has less to go and takes less
  if (p !== to) frame = requestAnimationFrame(tick);
  else to ? opened() : closed();
}
function move(target) {
  from = p;
  to = target;
  ms = last = 0;
  state = to ? "opening" : "closing";
  layer.classList.add("is-moving");
  main.classList.add("is-under");
  if (!frame) frame = requestAnimationFrame(tick);
}

// ---- Opening and closing
const ready = () => state === "closed" && steps.live() && Math.abs(steps.info().c - 3 - steps.card()) < 0.06;
function open() {
  if (!ready()) return;
  if (!make) {
    wanted = steps.card();
    return;
  }
  wanted = -1;
  k = steps.card();
  after = null;
  baseY = scrollY;
  const at = (page = make[k]());
  P = page._pui;
  page.classList.add("pui-page--pushed"); // a new page for every visit
  // at the end of the page its header comes back, so the way out shows where the reader stops
  P.body.addEventListener(
    "scroll",
    () => {
      if (max() > 1 && P.body.scrollTop >= max() - 1) at.classList.remove("pui-page--chrome-hidden");
    },
    { passive: true },
  );
  phone.setAttribute("aria-label", name(k) + " dashboard");
  place();
  holder.replaceChildren(page);
  main.append(ground, dim);
  if (still) dim.style.opacity = 0;
  layer.classList.add("is-on");
  draw();
  move(1);
  focusable();
  grip(true);
  if (!document.hasFocus()) window.focus(); // in a frame: the press on a card gives it no focus, and Escape would go to the page around it
}
function opened() {
  state = "open";
  layer.classList.remove("is-moving");
  main.classList.remove("is-under");
  if (byKey) P.header.querySelector(".pui-back-button").focus({ preventScroll: true });
}
// then: what to do once the card is back
function close(then) {
  if (state === "closing") {
    if (then) after = then;
    return;
  }
  if (state === "closed") return;
  after = then;
  move(0);
}
function closed() {
  state = "closed";
  const then = after,
    hadFocus = byKey && (document.activeElement === document.body || layer.contains(document.activeElement));
  after = null; // a hidden button drops its focus to the body
  if (document.activeElement && layer.contains(document.activeElement)) document.activeElement.blur();
  layer.classList.remove("is-on", "is-moving");
  main.classList.remove("is-under");
  main.style.transform = main.style.visibility = outside.style.opacity = outside.style.visibility = "";
  page.remove();
  ground.remove();
  dim.remove();
  grip(false);
  focusable();
  if (hadFocus && !then) cards[k].focus({ preventScroll: true });
  if (then) then();
  else if (performance.now() - g.at < QUIET) steps.hold(Math.sign(g.sumX)); // the end of the gesture that closed it moves nothing else
}
// one step on from the card that was open: any way up or down, but sideways only from card to card
const step = (d, side) => (side && !cards[k + d] ? null : () => steps.play(d));

// ---- The card in focus is a button
let button = -1;
function focusable() {
  const on = steps.live() && state === "closed" ? steps.card() : -1,
    old = cards[button],
    c = cards[on];
  if (on === button) return;
  button = on;
  if (old) {
    if (document.activeElement === old) old.blur();
    for (const a of ["tabindex", "role", "aria-label"]) old.removeAttribute(a);
  }
  if (c) {
    c.tabIndex = 0;
    c.setAttribute("role", "button");
    c.setAttribute("aria-label", name(on) + ", open the dashboard");
  }
}
(function watch() {
  focusable();
  if (wanted >= 0) steps.live() && steps.card() === wanted ? open() : (wanted = -1);
  requestAnimationFrame(watch);
})();
// press: where the pointer went down. card: the one it could open. out: beside the phone. far: a drag or a selection, not a click
let press = null;
addEventListener(
  "pointerdown",
  (e) => {
    press = { x: e.clientX, y: e.clientY, card: ready() ? steps.card() : -1, out: !inPhone(e), far: false };
  },
  true,
);
addEventListener(
  "pointermove",
  (e) => {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) >= 6) press.far = true;
  },
  true,
);
cards.forEach((card, i) => {
  card.addEventListener("click", (e) => {
    if (e.detail && !(press && press.card === i && !press.far)) return;
    byKey = !e.detail;
    open();
  });
  card.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
      e.preventDefault();
      e.stopPropagation();
      byKey = true;
      open();
    }
  });
});

// ---- While it is open the page's own gestures are answered here
const QUIET = 140,
  NEED = 24,
  inPhone = (e) => phone.contains(e.target),
  max = () => P.body.scrollHeight - P.body.clientHeight;
// g: the wheel gesture that is running. spent: it can do nothing more
const g = { at: -1e9, peak: 0, top: 0, start: 0, sum: 0, sumX: 0, spent: false };
function wheel(e) {
  if (e.ctrlKey) return;
  const t = performance.now(),
    u = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1,
    dy = e.deltaY * u,
    dx = e.deltaX * u,
    a = Math.max(Math.abs(dx), Math.abs(dy));
  // new after a pause, or when it clearly rises again after having faded (the same rule as the cards')
  if (t - g.at > QUIET || (t - g.start > 300 && g.peak < g.top * 0.5 && a > g.peak * 1.8 + 15))
    Object.assign(g, {
      start: t,
      peak: 0,
      top: 0,
      sum: 0,
      sumX: 0,
      spent: (state === "opening" && inPhone(e)) || state === "closing",
    });
  g.at = t;
  g.peak = Math.max(a, g.peak * 0.88);
  g.top = Math.max(g.top, a);
  if (state === "closed") return;
  const inside = inPhone(e),
    body = state === "open" && inside && P.body.contains(e.target),
    track = body && e.target.closest(".pui-look-ahead-card__track");
  if (!inside) e.stopPropagation();
  if (!body || (Math.abs(dx) > Math.abs(dy) && !track)) e.preventDefault();
  if (g.spent || state === "closing") return;
  g.sum += dy;
  g.sumX += dx;
  const side = Math.abs(g.sumX) > Math.abs(g.sum),
    d = Math.sign(side ? g.sumX : g.sum);
  if (Math.abs(side ? g.sumX : g.sum) < NEED) return;
  if (!inside) {
    g.spent = true;
    close(step(d, side));
  } else if (state === "open" && !side) {
    if (!body) P.body.scrollTop += dy; // over the header, which is outside the scrolling part
  }
}
addEventListener(
  "wheel",
  (e) => {
    if (state === "closed") wheel(e);
  },
  { capture: true, passive: true },
);
const active = (e) => {
  if (state !== "closed") wheel(e);
};
// touch: inside, the browser scrolls. Outside, nothing scrolls and a pull counts as a step
let f = null;
const touchstart = (e) => {
  const t = e.touches[0];
  f = { x: t.clientX, y: t.clientY, inside: inPhone(e), spent: state === "closing" };
};
const touchmove = (e) => {
  if (!f || e.touches.length > 1) return;
  if (!f.inside && e.cancelable) e.preventDefault();
  if (f.spent) return;
  const dy = f.y - e.touches[0].clientY,
    dx = f.x - e.touches[0].clientX;
  if (Math.max(Math.abs(dy), Math.abs(dx)) < NEED) return;
  const side = Math.abs(dx) > Math.abs(dy),
    d = Math.sign(side ? dx : dy);
  f.spent = true;
  if (!f.inside) close(step(d, side)); // inside, scrolling only scrolls (Hadar, 31 Dec)
};
const pointerdown = (e) => {
  if (!layer.contains(e.target) && !$("trackers-icons").contains(e.target)) e.stopPropagation();
};
const click = (e) => {
  const i = icons.findIndex((n) => n.contains(e.target));
  if (i >= 0) {
    e.stopPropagation();
    return close(i === k ? null : () => steps.go(i + 3));
  }
  if (!inPhone(e)) {
    e.stopPropagation();
    if (press && press.out && !press.far) close();
  } // beside the phone: closes, and does nothing else
  else if (
    state === "closing" &&
    !after &&
    e.target === phone &&
    document.elementsFromPoint(e.clientX, e.clientY).includes(cards[k])
  )
    move(1); // the card again, while it is coming back
};
const KEYS = { ArrowDown: 60, ArrowUp: -60, PageDown: 700, PageUp: -700, " ": 700, End: 1e5, Home: -1e5 };
const keydown = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const side = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0,
    a = document.activeElement;
  if (side && a && a.matches(".architecture-dash [role=slider]:focus-visible")) return; // reached by keyboard, a chart keeps its arrows
  if (e.key === "Escape" || (side && !e.shiftKey)) {
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) close(side && cards[k + side] ? () => steps.go(k + 3 + side) : null);
    return;
  }
  if (!(e.key in KEYS)) return;
  e.stopPropagation();
  if (e.key === " " && a && a.tagName === "BUTTON") return; // space presses the button
  e.preventDefault();
  if (state !== "open") return;
  const by = e.key === " " && e.shiftKey ? -700 : KEYS[e.key];
  P.body.scrollBy({ top: by, behavior: still || e.repeat ? "instant" : "smooth" });
};
// the scrollbar of the page itself
const scroll = (e) => {
  if (e.target !== document) return;
  e.stopPropagation();
  const d = scrollY - baseY;
  if (Math.abs(d) >= NEED) close(step(Math.sign(d)));
};
function grip(on) {
  const f = on ? addEventListener : removeEventListener,
    o = { capture: true, passive: false };
  for (const [n, h] of [
    ["wheel", active],
    ["touchstart", touchstart],
    ["touchmove", touchmove],
    ["pointerdown", pointerdown],
    ["click", click],
    ["keydown", keydown],
    ["scroll", scroll],
  ])
    f(n, h, o);
}
for (const n of ["wheel", "keydown"]) layer.addEventListener(n, (e) => e.stopPropagation()); // what the page answers itself goes no further
addEventListener("resize", () => {
  if (state === "closed") return;
  baseY = scrollY;
  place();
});

// ---- The product's files (case-studies/personetics/product), once the page itself is ready. Its styles are scoped by their own names
// (pui-), so they stay clear of the article
const PRODUCT = "/case-studies/personetics/product/",
  LIBRARY = "/case-studies/personetics/ui-library/";
const load = (tag, attributes) =>
  new Promise((ok, no) =>
    document.head.append(Object.assign(document.createElement(tag), attributes, { onload: ok, onerror: no })),
  );
const style = (href) => load("link", { rel: "stylesheet", href }),
  json = (path) => fetch(PRODUCT + "content/" + path).then((r) => r.json()),
  screen = (name) => import(PRODUCT + "screens/" + name + ".js");
await new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 600 }) : setTimeout(ok, 200)));
new Image().src = "/assets/personetics/product/legend-hatch.svg"; // the one picture in the pages, here before it is needed
const [data, draft, look, watched, goal, pocket] = await Promise.all([
  json("sample.json"),
  json("anatomy-draft.json"),
  ...["look-ahead", "spending-watch", "saving-goal", "pocket-money"].map(screen),
  load("script", { src: LIBRARY + "components/bundle.js" }),
  style(LIBRARY + "tokens.css")
    .then(() => style(LIBRARY + "components/bundle.css"))
    .then(() => style("/css/widgets/personetics/product/dashboards.css")),
  document.fonts.load("16px Figtree"),
]);
const back = { onBack: () => close() };
// what is normal for a category is kept once, with the categories
const watch = {
  ...data["spending-watch"],
  items: data["spending-watch"].items.map((i) =>
    i.category ? { ...i, normal: data.spending.categories[i.category].normal } : i,
  ),
};
// there are no logos yet: without a file name the library draws its own empty place, as on Look ahead
const money = { ...data["pocket-money"], deposits: data["pocket-money"].deposits.map(({ logoSrc, ...d }) => d) };
make = [
  () => look.lookAheadScreen(draft["look-ahead"], back),
  () => watched.spendingWatchScreen(watch, back),
  () => goal.savingGoalScreen(data["saving-goal"], back),
  () => pocket.pocketMoneyScreen(money, back),
];
