// Draws one frame of the Architecture scene from the state in steps.js. Paint order is the markup's (architecture.njk)
import { cl, seg, mix, out, io, soft, ez, lg, bez, box } from "./math.js";
import { TF, RD, T7, PLAN } from "./timing.js";
import {
  $,
  op,
  tr,
  dash,
  still,
  lines,
  inner,
  outer,
  built,
  icons,
  lineEls,
  view,
  copyArticle,
  A1,
  A2,
  A3,
  PITCH,
  rowAt,
  hv,
} from "./stage.js";
import { steps } from "./steps.js";
import { hand } from "./hand.js";

// the word hangs under the phone: 34 below its bottom edge, and centred on it
const WX = 519 - (A1.x + 200 * A1.s),
  WY = 636 - (A1.y + 865.5 * A1.s);
const S7 = A1.s,
  E7 = bez(0.42, 0, 0.17, 1);
// l and b are the milliseconds into step 1>2 and step 2>3
function drawComposition(f) {
  const { z, l, b, k } = f,
    bt = (p, q) => seg(b, p, q),
    lt = (p, q) => seg(l, p, q);
  // the fold takes the Trackers composition apart by running its own building clock backwards, from the line on, as no card stands outside at the last one
  const w = f.x > 0 ? mix(1250, 600, seg(f.x * TF.time, TF.side[0], TF.side[0] + TF.side[1])) : b,
    wt = (p, q) => seg(w, p, q);
  op($("ground"), z > 0 ? 1 : 0);
  // each step moves the phone once: place and size share one progress, so it reads as growing, not as travelling
  const gm = soft(lt(0, 800)),
    bm = soft(bt(60, 800)),
    at = (n) => mix(mix(A1[n], A2[n], gm), A3[n], bm),
    s = at("s"),
    px = at("x"),
    py = at("y");
  const on = z > 0 ? 1 : 0;
  for (const i of ["phone", "phone-shadow"]) $(i).style.transform = `translate(${px}px,${py}px) scale(${s})`;
  op($("phone"), on);
  const B = $("phone-base").style;
  B.left = px + "px";
  B.top = py + "px";
  B.width = 400 * s + "px";
  B.height = 865.5 * s + "px";
  B.borderRadius = 32.7 * s + "px";
  op($("phone-base"), on);
  op($("phone-shadow"), on);
  op($("screen-fade"), soft(lt(400, 800)) * (1 - soft(bt(60, 400))));
  // the word keeps its size and its distance, so the growing phone pushes it off the screen. After the move it is gone for good
  tr($("word"), px + 200 * s + WX, py + 865.5 * s + WY);
  op($("word"), gm < 1 ? 0.15 * on : 0);
  // Insights: line, heading, text
  const h = 1 - soft(bt(0, 160)),
    t = out(lt(900, 1150));
  dash($("insights-link").firstElementChild, io(lt(700, 1000)));
  op($("insights-link"), h);
  op($("insights-heading"), t * h);
  tr($("insights-heading"), 0, 8 * (1 - t));
  lines($("insights-text"), lt(950, 1500));
  op($("insights-text"), h * 0.85);
  // Trackers: heading, text and icons settle, then the line, then the cards
  const t2 = out(wt(620, 860));
  op($("trackers-heading"), t2);
  tr($("trackers-heading"), 0, 8 * (1 - t2));
  lines($("trackers-text"), wt(660, 1050));
  op($("trackers-text"), 0.85);
  icons.forEach((n, i) => {
    const q = out(wt(700 + i * 30, 910 + i * 30)),
      h = soft(seg(1 - Math.abs(k - i), 0.4, 0.6)),
      o = ez(hv.ico[i]);
    op(n, q);
    n.children[0].style.opacity = h;
    n.children[1].style.opacity = 1 - h;
    n.children[2].style.stroke = `rgb(${mix(227, 69, h)},${mix(233, 110, h)},${mix(255, 254, h)})`;
    n.children[2].style.opacity = mix(mix(0.6, 0.88, o), 1, h);
    n.children[1].style.borderColor = o ? `rgba(227,233,255,${mix(0.39, 0.8, o)})` : "";
  });
  dash($("trackers-link").firstElementChild, io(wt(950, 1200)));
  // the cards. The current one is full. The others are .6 inside the phone and .3 outside it.
  // the next card brightens only once it is wholly inside (.58 of a step away), so nothing outside ever lights up
  const dim = soft(bt(1200, 1700)),
    row = rowAt(k) + f.o,
    far = (i) => cl(i > k ? (i - k) / (i == 3 ? 0.2 : 0.58) : k - i),
    X = (i) => 22.4 + PITCH * (i - row);
  // the row ends like a real carousel: the last card stops at the right margin (22.4), with the one before it still showing
  inner.forEach((n, i) => {
    n.style.transform = `translate(${X(i)}px)`;
    n.firstElementChild.style.opacity = 1 - (0.4 - 0.18 * ez(hv.card[i])) * far(i) * dim;
  });
  // outside, each fades in at its own place. The one cut by the phone's edge does not shift, so its two halves always meet
  outer.forEach((n, i) => {
    const j = Math.max(0, i - 1),
      q = soft(wt(1200 + j * 60, 1580 + j * 60));
    n.style.transform = `translate(${X(i) - 400 + (j ? (6 / s) * (1 - q) : 0)}px)`;
    op(n, q * (1 - (0.7 - 0.15 * ez(hv.card[i])) * far(i)));
  });
  tr($("outside"), px + 400 * s, py + 400 * s, s);
  op($("outside"), w > 1200 ? 1 : 0);
}
// The screen's solid parts, sliding in from the phone's edges: top from above, illustration and cards from the right, bar from below.
// m: how far a part of T7 has come, 0 to 1. row: where the cards stand. A part waits unseen, as the page is still wider than the phone
const mv = (e, X, Y, p) => {
  e.style.transform = `translate(${X}px,${Y}px)`;
  e.style.visibility = p > 0 ? "" : "hidden";
};
function build(m, row) {
  const p1 = m(T7.top),
    p2 = m(T7.art),
    p3 = m(T7.head),
    p4 = m(T7.nav),
    X = (i) => 22.4 + PITCH * (i - row),
    first = Math.max(0, Math.ceil(row - 1.02));
  mv($("closing-top"), 0, -362 * (1 - p1), p1);
  mv($("closing-illustration"), 140 * (1 - p2), 0, p2);
  mv($("closing-heading"), 0, 10 * (1 - p3), p3);
  $("closing-heading").style.opacity = p3;
  mv($("closing-nav"), 0, 145 * (1 - p4), p4);
  // they all go the same way, as far as the first one on screen needs to be past the edge
  built.forEach((n, i) => {
    const p = i < first ? 0 : m([T7.card[0] + i * T7.gap, T7.card[1]]);
    mv(n, X(i) + (402.4 - X(first)) * (1 - p), 0, p);
  });
}
let copied = false;
function drawClosing(f) {
  // pin: back in the article, the closed picture stays until the throw that opened it is over
  const d = f.d,
    on = d < 1 && (d > 0 || f.pin);
  op($("closing"), on ? 1 : 0);
  if (!on) {
    op($("closing-shadow"), 0);
    copied = false;
    return;
  }
  if (!copied) copyArticle();
  copied = true;
  const B7 = T7.back,
    ms = f.r ? (1 - d) * PLAN.back0 : d * PLAN.time[0],
    at = (k, e) => e(seg(ms, k[0], k[0] + k[1])),
    W = document.documentElement.clientWidth / view.K;
  const t = f.r ? 1 - at(B7.open, E7) : at(T7.snap, E7);
  const w = lg(W, 400 * S7, t),
    h = lg(view.H, 865.5 * S7, t),
    x = mix(720 - W / 2, A1.x, (W - w) / (W - 400 * S7)),
    y = mix((857 - view.H) / 2, A1.y, view.H - 865.5 * S7 < 1 ? t : (view.H - h) / (view.H - 865.5 * S7));
  // cut by a path and moved by transforms only, so nothing snaps to whole pixels on the way
  const R = 32.7 * S7 * seg(t, 0, 0.4),
    a = `A${R} ${R} 0 0 1 `,
    X = x + w,
    Z = y + h,
    sh = $("closing-shadow").style,
    wb = $("closing-page").style;
  $("closing").style.clipPath =
    `path("M${x + R} ${y}H${X - R}${a}${X} ${y + R}V${Z - R}${a}${X - R} ${Z}H${x + R}${a}${x} ${Z - R}V${y + R}${a}${x + R} ${y}Z")`;
  $("closing-frame").style.transform = `translate(${x}px,${y}px)`;
  sh.left = x + 1 + "px";
  sh.top = y + 1 + "px";
  sh.width = w - 2 + "px";
  sh.height = h - 2 + "px";
  sh.borderRadius = R + "px";
  wb.left = wb.top = "-2px";
  wb.width = w + 4 + "px";
  wb.height = h + 4 + "px";
  op($("closing-shadow"), 0.25 * seg(t, 0.1, 0.9));
  op($("ground"), 1);
  // the article is fixed to the page and shrinks around the middle of the window
  const sa = w / W;
  $("closing-article").style.transform = `translate(0,${h / 2 - (view.copy / view.K - view.H / 2) * sa}px) scale(${sa / view.K})`;
  op($("closing-article"), f.r ? at(B7.art, soft) : 1 - at(T7.fade, soft));
  // the build, in the phone's own coordinates
  const u = (h / 865.5 + w / 400) / 2,
    ox = (w - 400 * u) / 2,
    m = (k) => (f.r ? 1 : at(k, out));
  $("closing-build").style.transform = `translate(${ox}px,0) scale(${u})`;
  $("closing-build").style.opacity = f.r ? 1 - at(B7.fade, soft) : 1;
  const c = f.r ? 1 - at(B7.fade, soft) : seg(ms, T7.top[0], T7.top[0] + 200),
    g = (v) => Math.round(255 - 3 * v);
  wb.background = `rgb(${g(c)},${g(c)},${g(c)})`;
  $("closing-top-base").style.left = -ox / u - 2 + "px";
  $("closing-top-base").style.width = w / u + 4 + "px";
  build(m, 0);
  // the word stands on the blue only after the page's lower edge has cleared its place
  const wo = f.r ? 1 - at(B7.fade, soft) : at(T7.word, out);
  tr($("word"), 519, 636 + (f.r ? 0 : 8 * (1 - wo)));
  op($("word"), 0.15 * wo);
}
// The fold, apart from the composition, which drawComposition takes apart: background, screen and shape
function drawFold(f) {
  const ms = f.x * TF.time,
    at = (k, e) => e(seg(ms, k[0], k[0] + k[1]));
  // mixed in oklab, so the blue only loses its colour and does not turn purple on the way
  const bl = still ? f.calm : at(TF.blue, soft);
  $("ground").style.background =
    bl > 0 ? `color-mix(in oklab,var(--architecture-ground-pause) ${bl * 100}%,var(--architecture-ground))` : "";
  toStar(f, ms, at);
}
// The phone becomes the star: one white shape, one movement (q). It shrinks as it travels, its height closes to its width, and its corners
// round faster than that, so it is never a square: phone, ever rounder, circle. The star is cut out of it on the way (v) and is done when it
// lands. The circle goes around the star's tips, so every radius only gets shorter and nothing reaches out and comes back.
// The outline is one radius for every angle around the middle. The star's own corner angles are among the rays, so it ends exactly
const PH = { w: 400 * A3.s, h: 865.5 * A3.s, r: 32.7 * A3.s, x: A3.x + 200 * A3.s, y: A3.y + 432.75 * A3.s },
  ST = { x: 720, y: 313.5, circle: 105.4 };
const RAYS = (() => {
  const turn = (a) => (a + 2 * Math.PI) % (2 * Math.PI),
    v = [
      [77.55, 0],
      [77.55, 25.05],
      [94.77, 7.82],
      [117.22, 30.27],
      [101.03, 46.45],
      [124, 46.45],
      [124, 78.19],
      [99.37, 78.19],
      [116.69, 95.51],
      [94.25, 117.96],
      [77.55, 101.26],
      [77.55, 124],
      [45.81, 124],
      [45.81, 101.67],
      [29.53, 117.95],
      [7.09, 95.51],
      [24.41, 78.19],
      [0, 78.19],
      [0, 46.45],
      [22.74, 46.45],
      [6.57, 30.28],
      [29.01, 7.83],
      [45.81, 24.63],
      [45.81, 0],
    ]
      .map(([x, y]) => {
        x = ((x - 62) * 101) / 124;
        y = ((y - 62) * 101) / 124;
        return { x, y, a: turn(Math.atan2(y, x)), r: Math.hypot(x, y), corner: true };
      })
      .sort((p, q) => p.a - q.a),
    all = [...v];
  const n = v.length;
  // where the ray at angle a meets the edge of the star between two of its corners
  for (let i = 0; i < 1080; i++) {
    const a = (i * Math.PI) / 540,
      j = v.findIndex((p) => p.a > a),
      p = v[(j < 1 ? n : j) - 1],
      q = v[j < 0 ? 0 : j];
    all.push({ a, r: (p.x * q.y - p.y * q.x) / (Math.cos(a) * (q.y - p.y) - Math.sin(a) * (q.x - p.x)) });
  }
  return all
    .sort((p, q) => p.a - q.a)
    .map(({ a, r, corner }) => ({ x: Math.cos(a), y: Math.sin(a), k: (2 * r) / ST.circle, corner }));
})();
const CORE = Math.min(...RAYS.map((d) => d.k)); // the bottom of the notches
let drawn = 0;
// the screen is empty before the shape starts to change. In mid-move the star is already there, whole and sharp, and the circle
// around it closes in quickly and uncovers its arms: only one edge moves, so no notch bends on the way
function toStar(f, ms, at) {
  op($("star"), ms > 0 ? 1 : 0);
  if (ms > 0) {
    op($("phone"), 0);
    op($("phone-base"), 0);
    op($("phone-shadow"), 1 - at([TF.move[0], 400], soft));
  }
  if (ms == drawn && (!ms || ms == TF.time)) return;
  // what drawClosing and drawComposition set up for themselves is given back
  if (!ms) {
    drawn = 0;
    op($("closing-page"), 1);
    built.forEach((n) => (n.firstElementChild.style.opacity = ""));
    return;
  }
  const q = at(TF.move, soft),
    v = at(TF.star, ez),
    ease = (t) => 1 - (1 - t) * (1 - t);
  const w = lg(PH.w, ST.circle, q),
    h = w * lg(PH.h / PH.w, 1, ease(seg(q, 0, 0.85))),
    r = w * mix(PH.r / PH.w, 0.5, ease(seg(q, 0, 0.42)));
  // the middle moves with the height, so the top edge only comes down and the bottom edge only goes up
  const e = (PH.h - h) / (PH.h - ST.circle),
    X = mix(PH.x, ST.x, e),
    Y = mix(PH.y, ST.y, e),
    x = X - w / 2,
    y = Y - h / 2;
  // at rest the corners alone draw it, the same path as the star itself
  const d =
    "M" +
    (v < 1 ? RAYS : RAYS.filter((d) => d.corner))
      .map((d) => {
        const n = box(d.x, d.y, w / 2, h / 2, r) * Math.max(d.k, mix(1, CORE, v));
        return (X + n * d.x).toFixed(2) + " " + (Y + n * d.y).toFixed(2);
      })
      .join("L") +
    "Z";
  $("phone-shadow").style.transform = `translate(${x}px,${y}px) scale(${w / 400},${h / 865.5})`;
  const p = $("star").firstElementChild,
    g = Math.round(mix(252, 242, q));
  p.setAttribute("d", d);
  p.setAttribute("fill", `rgb(${g},${g},${g})`);
  // the screen leaves as it came, by the closing's own build clock run backwards, on the parts the closing is made of. The shape cuts it
  const left = T7.card[0] + 3 * T7.gap + T7.card[1] - (ms - TF.screen) * TF.pace,
    on = left > T7.top[0];
  op($("closing"), on ? 1 : 0);
  if (on) {
    op($("closing-article"), 0);
    op($("closing-page"), 0);
    $("closing").style.clipPath = `path("${d}")`;
    $("closing-frame").style.transform = `translate(${x}px,${y}px)`;
    $("closing-build").style.transform = `scale(${w / 400})`;
    $("closing-build").style.opacity = 1;
    $("closing-top-base").style.left = "-2px";
    $("closing-top-base").style.width = "404px";
    build((k) => out(seg(left, k[0], k[0] + k[1])), rowAt(f.k));
    built.forEach((n, i) => (n.firstElementChild.style.opacity = inner[i].firstElementChild.style.opacity));
  }
  drawn = ms;
}
// Reading. The scroll lights the lines, from 30% to full, and the last one finishes by itself. After a short rest the screen leaves with the page
// The star lands and stands alone for a moment (wait), then the lines come in one after another, and leave all at once
// the last line is lit in two parts, its first words and the highlighted ones
const parts = [...lineEls.slice(0, 4), ...lineEls[4].children];
function drawPause(f) {
  const T = TF.text,
    k = lineEls.map((_, i) => out(seg(f.text - T.wait, i * T.gap, i * T.gap + T.line)));
  op($("pause"), still ? seg(f.calm, 0.5, 1) : f.text && f.stay);
  lineEls.forEach((e, i) => {
    e.style.transform = k[i] % 1 ? `translateY(${T.rise * (1 - k[i])}px)` : "";
    e.style.opacity = k[i];
  });
  // the scroll lights the first four lines. The last one goes on by its own clock
  const ms = ([start, length]) => seg(f.mark, start, start + length),
    lit = (i) => (i < 4 ? seg(f.read, i * RD.line - (i ? RD.over : 0), (i + 1) * RD.line) : ms(i < 5 ? RD.closer : RD.here));
  parts.forEach((e, i) => (e.style.opacity = (i < 4 ? k[i] : 1) * (0.3 + 0.7 * lit(i))));
  $("pause-highlight").style.transform = `scaleX(${io(ms(RD.draw))})`;
}
export function render() {
  hand.sync();
  const f = steps.parts();
  // with reduced motion nothing changes shape: the phone fades out, then the star fades in (calm, 0 to 1)
  if (still) {
    f.calm = f.x;
    f.x = +(f.x >= 0.5);
    op($("composition"), Math.abs(1 - 2 * f.calm));
  }
  drawComposition(f);
  drawClosing(f);
  drawFold(f);
  drawPause(f);
}
