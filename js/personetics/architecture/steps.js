// Turns the reader's scroll into the steps of the Architecture scene
import { cl, seg } from "./math.js";
import { TF, RD, PLAN } from "./timing.js";
import { view, still, rowAt, kAt } from "./stage.js";

// With stops. Resting places: 0 article, 1 whole screen, 2 Insights, 3 to 6 the tracker cards, 7 pause.
// Everywhere else the scroll is the reader's own, on the site's smooth scrolling.
// The picture never reads the scroll position. Native scrolling only tells that the reader wants to move;
// one gesture gives one timed step, and the scroll position is quietly put back to the resting place.
// From the first tracker card on, the cards are free: the distance
// scrolled in one gesture sets how many cards go by, and a strong one runs on to the pause, through the fold.
// At the pause the scroll is the reader's own again, as in the article, and lights the text.
// There the reader can also pick a card directly (go) or pull the row by hand (grab, drag, drop).
export const steps = (() => {
  const BACK = 0.7,
    NEED = 24,
    QUIET = 140,
    now = () => performance.now();
  let base = null,
    c = 0,
    pin = false;
  let cur = 0,
    from = 0,
    t = 1,
    held = false,
    seen = -1e9,
    acc = 0,
    peak = 0,
    touch = false,
    wheelAt = -1e9;
  // o: how far the row is pulled past its first or last card. lag: what is left of a card move when a step starts under it
  let o = 0,
    lag = 0,
    hand = null;
  // fold: 0 the phone, 1 the star. text: the clock of its lines, in ms. stay: 1, or on the way to 0 when they leave. read: scroll distance in the text, smoothed. mark: the clock of the last line, in ms. raw, vh: distance and window height as last drawn
  let fold = 0,
    text = 0,
    stay = 1,
    read = 0,
    mark = 0,
    raw = 0,
    vh = innerHeight,
    dir = 0,
    top = 0,
    lastY = 0;
  // up to the end of the article (lead) the scroll position is the reader's own
  const lead = () => view.lead,
    pos = (i) => lead() + PLAN.at[i] * innerHeight,
    reading = () => cur == 7 && fold >= 1 && !pin,
    rest = () => (reading() ? Math.max(scrollY, pos(7)) : cur ? pos(cur) : pin ? lead() : Math.min(scrollY, lead())),
    idle = () => t >= 1;
  // the site's smooth scrolling is told of every jump, so it doesn't go on gliding to where it was heading
  const jump = (y) => {
    window.siteLenis?.scrollTo(y, { immediate: true, force: true });
    if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
  };
  const sync = () => {
    if (Math.abs(scrollY - rest()) > 1) jump(rest());
  };
  // the throw that opened the phone back into the article must not run on up the page. The article stands at its
  // end (pin) until that throw is over
  const home = () => {
    pin = !cur && from > 0;
    sync();
  };
  // the same on the other side: from the fold on, the page stands at the start of the text until that gesture is over
  const land = () => {
    cur = 7;
    base = null;
    pin = true;
  };
  // held: the gesture that caused the last step is still running, so it can't cause another
  const want = (d) => {
    if (held || hand || !idle()) return;
    const n = cur + d;
    held = true;
    acc = 0;
    if (n < 0 || n >= PLAN.at.length || (fold > 0 && cur < 7 && d < 0)) return;
    if (cur == 7) {
      cur = 6;
      pin = false;
      return;
    }
    if (cur >= PLAN.free && n >= PLAN.free) {
      base = cur;
      run();
      return;
    }
    if (!cur) jump(scrollY);
    lag = still || cur < PLAN.free ? 0 : c - cur;
    from = cur;
    cur = n;
    t = still ? 1 : 0;
    if (still) home();
  };
  const run = () => {
    const f = PLAN.free,
      d = scrollY - pos(base),
      k = Math.ceil((Math.abs(d) - NEED) / (0.55 * innerHeight));
    cur = cl(base + (Math.abs(d) <= 1 ? 0 : Math.sign(d)) * Math.max(1, k), f, 7);
    if (cur == 7) land();
  };
  const free = () => {
    held = false;
    acc = 0;
    base = null;
    sync();
    pin = cur == 7 && fold < 1;
  };
  const unit = (e) => (e.deltaMode == 1 ? 16 : e.deltaMode == 2 ? innerHeight : 1),
    px = (e) => e.deltaY * unit(e);
  // the reader's own moves, only while the cards are at rest or moving among themselves
  const onTrk = () => cur >= PLAN.free && cur <= PLAN.free + 3,
    live = () => onTrk() && idle() && fold < 0.01;
  // the scroll position follows at once. A scroll that is still running out stays swallowed (held)
  const go = (n) => {
    if (!live() || hand) return;
    cur = cl(n, PLAN.free, PLAN.free + 3);
    base = null;
    acc = 0;
    held = now() - seen < QUIET;
    sync();
  };
  const rub = (v) => (v * 0.4) / (1 + 0.5 * v),
    unrub = (o) => o / Math.max(0.02, 0.4 - 0.5 * o),
    rowNow = () => (o ? (o < 0 ? -unrub(-o) : rowAt(3) + unrub(o)) : rowAt(cl(c - PLAN.free, 0, 3)));
  const grab = () => {
    if (!live()) return false;
    base = null;
    acc = 0;
    held = now() - seen < QUIET;
    hand = { r: rowNow(), n: cur };
    return true;
  };
  // by: how far the row was pulled, in cards
  const drag = (by) => {
    const r = hand.r + by,
      m = rowAt(3);
    o = r < 0 ? -rub(-r) : r > m ? rub(r - m) : 0;
    c = PLAN.free + kAt(cl(r, 0, m));
  };
  // flick: -1, 0 or 1. A quick one moves one card on from where the pull began, unless the row was already pulled further
  const drop = (flick, quick) => {
    const k = c - PLAN.free,
      s = hand.n - PLAN.free,
      near = Math.round(k);
    hand = null;
    go(
      PLAN.free +
        (!flick
          ? near
          : quick && (k - s) * flick >= 0
            ? flick * Math.max(flick * near, flick * s + 1)
            : flick > 0
              ? Math.floor(k) + 1
              : Math.ceil(k) - 1),
    );
  };
  // Sideways wheel or two-finger swipe. A gesture keeps the axis it began with, unless three events in a row say otherwise
  let side = false,
    axis = 0,
    sx = 0,
    sy = 0,
    odd = 0,
    hAt = -1e9,
    hAcc = 0,
    hHeld = false,
    hDir = 0,
    hPeak = 0,
    hTop = 0,
    hMove = 0;
  const sideways = (dx, dy, n) => {
    const a = Math.abs(dx),
      b = Math.abs(dy);
    if (n - hAt > QUIET) {
      axis = sx = sy = odd = hAcc = hPeak = hTop = 0;
      hHeld = false;
    }
    hAt = n;
    sx += a;
    sy += b;
    if (!axis) {
      if (sx + sy >= 8) axis = sx > 1.5 * sy ? 1 : -1;
    } else {
      odd = (axis > 0 ? b >= 15 && b > 3 * a : a >= 15 && a > 3 * b) ? odd + 1 : 0;
      if (odd > 2) {
        axis = -axis;
        odd = hAcc = 0;
      }
    }
    return axis ? axis > 0 : a > b;
  };
  // one swipe, one card. Its tail is ignored until it stops, turns back, or clearly rises again after having faded
  const swipe = (dx, n) => {
    const a = Math.abs(dx),
      s = Math.sign(dx);
    if (!a) return;
    if (!live() || hand) {
      hHeld = true;
      hDir = s;
      hPeak = hTop = Math.max(a, hTop);
      hMove = n;
      return;
    }
    if (hHeld && (s != hDir ? a >= 15 : n - hMove > 300 && hPeak < hTop * 0.5 && a > hPeak * 1.8 + 15)) {
      hHeld = false;
      hAcc = hPeak = hTop = 0;
    }
    hPeak = Math.max(a, hPeak * 0.88);
    hTop = Math.max(hTop, a);
    if (hHeld) return;
    if (hAcc * dx < 0) hAcc = 0;
    hAcc += dx;
    if (Math.abs(hAcc) >= NEED) {
      hHeld = true;
      hDir = s;
      hMove = n;
      go(cur + s);
    }
  };
  addEventListener(
    "wheel",
    (e) => {
      side = false;
      if (e.ctrlKey) return;
      e.lenisStopPropagation = true; // Lenis leaves this event alone. Given back below, where the scroll is the reader's own
      const d = px(e),
        a = Math.abs(d),
        n = now();
      if (sideways(e.deltaX * unit(e), d, n) && onTrk()) {
        side = true;
        wheelAt = n;
        swipe(e.deltaX * unit(e), n);
        return;
      }
      // a tail only shrinks. A clear rise after the step has ended is a new push
      if (n - seen > QUIET) peak = top = 0;
      // around the fold a turn back is a new push at once
      if ((cur == 7 || fold > 0) && d * dir < 0 && a >= 15) {
        free();
        peak = top = 0;
      }
      if (a >= 15 || !peak) dir = Math.sign(d);
      // in the text a gesture may still be growing when it meets the start, so there the rise counts only after a fading
      if (held && idle() && peak && a > peak * 1.8 + 15 && (cur < 7 || peak < top * 0.5)) free();
      peak = Math.max(a, peak * 0.88);
      top = Math.max(top, a);
      seen = wheelAt = n;
      if (!idle()) {
        held = true;
        return;
      }
      if (!cur && (d < 0 || scrollY < lead() - 1)) {
        acc = 0;
        if (pin) e.preventDefault();
        else e.lenisStopPropagation = false;
        return;
      }
      // a throw back up through the text is used up by it (held): it stops at the start and does not fold.
      // scrollY may already include this event, so the last place seen counts too
      if (reading() && (d > 0 || Math.max(scrollY, lastY) > pos(7) + 1)) {
        acc = 0;
        held = d < 0;
        e.lenisStopPropagation = false;
        return;
      }
      if (!held) {
        if (acc * d < 0) acc = 0;
        acc += d;
        if (Math.abs(acc) >= NEED) want(Math.sign(acc));
      }
    },
    { passive: false },
  );
  addEventListener("keydown", (e) => {
    if (!e.repeat && idle() && /^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)) free();
  });
  addEventListener(
    "touchstart",
    () => {
      touch = true;
      if (idle()) free();
    },
    { passive: true },
  );
  for (const n of ["touchend", "touchcancel"])
    addEventListener(
      n,
      () => {
        touch = false;
        seen = now();
      },
      { passive: true },
    );
  // keyboard, touch and the scrollbar come through here
  addEventListener(
    "scroll",
    () => {
      const d = scrollY - rest(),
        n = now(),
        y = lastY;
      lastY = scrollY;
      if (reading() && y > pos(7) + 1 && scrollY <= pos(7) + 1) {
        held = true;
        seen = n;
        jump(pos(7));
        return;
      }
      if (Math.abs(d) <= 1) return;
      seen = n;
      if (!idle()) held = true;
      else if (n - wheelAt > QUIET && Math.abs(d) >= NEED) want(Math.sign(d));
    },
    { passive: true },
  );
  const look = () => {
    raw = reading() ? Math.max(0, scrollY - pos(7)) : 0;
    vh = innerHeight;
  };
  // for dashboards.js. hold: a gesture that is still running is used up. play: one step, as if by a new gesture
  const hold = (d) => {
      held = hHeld = true;
      hDir = d;
      hAt = hMove = now();
      axis = sx = sy = odd = hAcc = hPeak = hTop = 0;
      acc = peak = 0;
      base = null;
      seen = wheelAt = now();
    },
    play = (d) => {
      const n = cur + d;
      held = false;
      if (onTrk() && n >= PLAN.free) {
        go(n);
        if (n > PLAN.free + 3) {
          land();
          sync();
        }
      } else want(d);
      hold(d);
    };
  return {
    hold,
    play,
    sync,
    live,
    onTrk,
    go,
    grab,
    drag,
    drop,
    card: () => cur - PLAN.free,
    side: () => side,
    tick(dt) {
      const e = still ? 0 : Math.exp(-dt / 170);
      lag *= e;
      if (!hand) o = Math.abs(o) < 0.001 ? 0 : o * e;
      if (hand);
      else if (t < 1) {
        const i = Math.min(from, cur);
        t = Math.min(1, t + dt / ((cur < from && !i && PLAN.back0) || PLAN.time[i] * (cur > from ? 1 : BACK)));
        if (t >= 1) home();
        c = from + (cur - from) * t;
      } else {
        if (base != null) run();
        const n = Math.min(cur, 6);
        c = still || Math.abs(n - c) < 0.002 ? n : c + (n - c) * (1 - e);
      }
      // the fold waits until the last card is in its place
      if (cur < 7) fold = Math.max(0, fold - dt / (still ? TF.calm : TF.back));
      else if (c > 5.95) fold = Math.min(1, fold + dt / (still ? TF.calm : TF.time));
      stay = cl(stay + (cur < 7 ? -dt : dt) / TF.text.leave);
      if (!stay) text = 0;
      else if (cur == 7 && (still || fold * TF.time >= TF.text.start))
        text = still ? TF.text.end : Math.min(TF.text.end, text + dt);
      if (idle() && !touch && !hand && now() - seen > QUIET && (held || acc || pin || Math.abs(scrollY - rest()) > 1)) free();
      look();
      const d = raw - read;
      read = still || Math.abs(d) < 0.5 ? raw : read + d * (1 - Math.exp(-dt / RD.smooth));
      const begun = read > RD.last;
      mark = still ? begun * RD.time : cl(mark + (begun ? dt : -dt * RD.back), 0, RD.time);
    },
    // a new window size moves the start of the text. The reader stays at the same line, or at the same part of the way out
    resize() {
      if (!reading()) return sync();
      const y = raw > RD.end ? RD.end + ((raw - RD.end) * innerHeight) / vh : raw;
      jump(pos(7) + y);
      look();
    },
    // where the scene stands when the page opens in the middle, as after a reload
    settle() {
      const y = scrollY,
        n = y <= lead() + 1 ? 0 : PLAN.at.reduce((best, _, i) => (Math.abs(pos(i) - y) < Math.abs(pos(best) - y) ? i : best), 1);
      cur = from = y >= pos(7) ? 7 : n;
      c = Math.min(cur, 6);
      fold = +(cur == 7);
      text = fold * TF.text.end;
      t = stay = 1;
      base = null;
      held = pin = false;
      acc = 0;
      lastY = y;
      sync();
      look();
      read = raw;
      mark = (read > RD.last) * RD.time;
    },
    // the scene's height: all the stops, the reading of the text, and the window it stands in
    height: () => PLAN.at[7] * innerHeight + RD.end,
    // out: nothing of the scene shows. free: the text is read, and the scene may leave with the page
    out: () => (!cur && !c && !pin && idle()) || (reading() && raw > RD.end + innerHeight),
    free: () => reading() && raw >= RD.lit,
    // everything a frame is drawn from. d: the closing. r: on the way back. z, l, b: the steps after it. k: the card. x: the fold
    parts: () => ({
      d: c,
      r: cur < from,
      pin,
      z: +(c >= 1),
      l: seg(c, 1, 2) * PLAN.time[1],
      b: seg(c, 2, 3) * PLAN.time[2],
      k: cl(c - 3 + (t < 1 ? lag : 0), 0, 3),
      o,
      x: fold,
      text,
      stay,
      read,
      mark,
    }),
    info: () => ({ cur, from, t, held, c: c + fold, read, mark }),
  };
})();
