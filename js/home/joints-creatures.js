(function () {
  // Bank creatures on the home page: their life on the floor.
  //
  // Written fresh from the specs (Hadar, 10 Dec: not ported from v4):
  // home-page-spec §7.1 (Creatures, Scroll, How many on screen) and
  // joints-movements-spec §9.1 (Touch), §1 (Fallen). The walk itself is the
  // bank sandbox engine, unchanged (joints-body.js, live()).
  //
  // Built: walking, standing, looking around, turning, walking with the
  // scroll, places on screen, touch, coming in and going out at the edges,
  // taking turns backstage, drag, throw, getting up (build steps 2–4),
  // breaking (step 7). Not yet (steps 5–6): helping, balls.
  //
  // joints-fall.js owns the canvas and the clock: it calls spawn(), step()
  // and draw() with env = { cam, Wd, Hd, WW, rects, sv }.

  var JB = window.homeJointsBody, T = JB.T, JOINT_F = .6875;
  var ON_SCREEN = 4;     // at most, on screen at once (Hadar, 9 Dec)
  var NEED = .35;        // free floor a newcomer needs (home spec, start value)
  var FAST = 1.3;        // speed-up: in front at a touch, or running in (spec §9.1; ×1.6 knocked a body over)
  // The caterpillar's wave breaks at speed (Hadar, sandbox, 10 Dec). Its
  // walk is at most what she set by eye: tempo 1.45, step 24%, squeeze 50%,
  // hold 10% (126 px/s). Tempo is drawn below that, and nothing, no
  // speed-up of any kind, takes it past 1.45.
  var WAVE = { tmax: 1.45, tmin: .8, step: .24, squeeze: .5, hold: .1 };
  var FAST_T = 2.5;      // seconds the touch speed-up lasts (spec §9.1)
  var TURN_T = 1.2;      // no new turn this long after one (spec §9.1)
  var EDGE_PAD = 30;
  var GRAB_R = 34;       // pointer reach to a joint, px (as joints-fall.js)
  var SHOCK = .3;        // a fallen body lies still this long, then kicks itself up (Hadar, 10 Dec: 2 s too long; start value, by eye)
  var RETRY_UP = 6;      // seconds before a failed get-up tries again (spec, sandbox)
  var UP_TRIES = 2;      // then it bursts (Hadar, 10 Dec: a body that can't get up bursts, another comes on)
  // Breaking (spec §9.2, build step 7).
  var STALL_T = 12, STALL_PX = 15; // tried to walk 12 s, moved under 15 px: bursts (spec §9.2)
  var BURST_WAIT = 1;    // lies still this long after its last failed try, then bursts (start value, by eye)
  var BURST_UP = [260, 420], BURST_OUT = [60, 180], BURST_SPIN = 6; // the throw: px/s up, px/s outward, rad/s at most (start values, by eye)
  var GRAV = 1800;       // px/s², the engine's own gravity
  var DROP = 2 / 3;      // landing from this share of the screen's height or more bursts it (Hadar, 10 Dec: a third doesn't, two thirds does)
  // Colours (home spec §7.1). Never the Bill Pay green.
  var STICKS = ["#ffffff", "#393a3d", "#fccb5a", "#f7cac9", "#dccebc", "#456efe", "#e45d5a"];
  var JOINTS = ["#456efe", "#dccebc", "#fccb5a", "#f7cac9", "#393a3d", "#ffffff"];

  var made = 0, crs = [], clock = 0, env = null, scrollDir = 1, scrolledT = -9;
  // Nobody is moved out of sight while the screen moves (Hadar, 10 Dec): only
  // once the scroll has been still this long.
  var STILL = .25;
  function still() { return clock - scrolledT > STILL; }
  var seed = 7;
  function rnd() { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function off() { return env.Hd - JB.FLOOR; } // engine y → page y

  // ---------- Making one ----------

  function make(bi, x) {
    var b = JB.BANK[bi], ch = JB.character(bi + 1);
    if (b.ch) ch = Object.assign({}, ch, b.ch); // Hadar set this shape's values by eye
    // A lying chain walks as a wave (spec §3): the caterpillar's limits.
    var wave = b.nodes.every(function (n) { return n.y === b.nodes[0].y; }) && b.edges.length >= 3;
    if (wave) ch = Object.assign({}, ch, { tempo: WAVE.tmin + rnd() * (WAVE.tmax - WAVE.tmin), step: WAVE.step, squeeze: WAVE.squeeze, hold: WAVE.hold });
    var r = JB.engine(b, ch);
    if (r.still) return;
    var e = r.w, cx0 = e.P.reduce(function (a, q) { return a + q.x; }, 0) / e.P.length;
    e.P.forEach(function (q) { q.x += x - cx0; q.px = q.x; q.py = q.y; q.s = JB.FLOOR - T / 2; });
    var c = {
      name: b.name, idx: made++, size: r.edges.length, ch: ch, e: e, edges: r.edges,
      cols: r.edges.map(function (_, i) { return STICKS[(bi * 3 + i) % STICKS.length]; }),
      jcols: e.P.map(function (_, i) { return JOINTS[(bi * 2 + i) % JOINTS.length]; }),
      tmax: wave ? WAVE.tmax : Infinity, runIn: false, moves: 0, badMoves: 0,
      coin: rnd(), dir: rnd() < .5 ? 1 : -1, state: "stand", t: 1 + rnd() * 2,
      ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1,
      turnT: -9, fastT: -9, hold: false, fallen: false,
      held: -1, fly: false, freeT: -9, restT: 0, tries: 0, upAt: 0, upT: 0,
      stallX: x, stallT: 0,
      adm: true, inAt: 0, lookUntil: 0, awayT: -9, awayDir: 1, peek: 0, peekT: 0, retry: 0, side: 1, home: x, cx: x
    };
    c.wdir = c.dir;
    crs.push(c);
  }

  function spawn(en) {
    env = en; crs = [];
    [.3, .5, .7].forEach(function (f, i) { make(i, env.cam + env.Wd * f); });
    // The rest of the bank waits backstage and takes turns (at most 4 on screen).
    back = [];
    for (var i = 3; i < JB.BANK.length; i++) { var n = crs.length; make(i, env.cam - 5000); if (crs.length > n) back.push(crs.pop()); }
  }

  // ---------- Reading the body ----------

  function span(c) { var lo = 1e9, hi = -1e9; c.e.P.forEach(function (q) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x); }); return { lo: lo - T / 2, hi: hi + T / 2 }; }
  function vspan(c) { var lo = 1e9, hi = -1e9; c.e.P.forEach(function (q) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }); return { lo: lo - T / 2, hi: hi + T / 2 }; }
  function bottom(c) { var b = -1e9; c.e.P.forEach(function (q) { b = Math.max(b, q.y); }); return b; }
  function width(c) { var s = span(c); return s.hi - s.lo; }
  function centre(c) { return c.e.P.reduce(function (a, q) { return a + q.x; }, 0) / c.e.P.length; }
  function inView(c) { var s = span(c); return s.hi > env.cam && s.lo < env.cam + env.Wd; }
  function wholeIn(c) { var s = span(c); return s.lo >= env.cam && s.hi <= env.cam + env.Wd; }
  // Fallen (spec §1): a joint other than a foot on the floor or a mock.
  // A lying body (the caterpillar) has every joint down by nature: never fallen.
  function isFallen(c) { return !c.e.lying && c.e.P.some(function (q, i) { return !c.e.feetSet.has(i) && q.y >= q.s - 1.5; }); }

  // ---------- Places on screen ----------
  // Each creature let in has a place to walk to. Places keep the creatures'
  // order on the floor, left to right (bodies can't pass each other), and
  // share the screen by real widths: equal gaps between them, from 10% to
  // 90% of the screen. They move with the screen, so creatures walk with
  // the scroll.
  function places() {
    var on = crs.filter(function (c) { return c.adm; }).sort(function (a, b) { return a.cx - b.cx || a.idx - b.idx; });
    var L = env.Wd * .1, W = env.Wd * .8, sum = 0;
    on.forEach(function (c) { sum += width(c); });
    var gap = Math.max(0, (W - sum) / (on.length + 1)), x = L;
    on.forEach(function (c) { x += gap; c.home = env.cam + x + width(c) / 2; c.reach = Math.max(40, gap / 2); x += width(c); });
  }

  // ---------- How many on screen (home spec §7.1) ----------

  function freeShare(skip) {
    var iv = [], pad = 40;
    crs.forEach(function (c) { if (c === skip || !c.adm || !inView(c)) return; var s = span(c); iv.push([Math.max(env.cam, s.lo - pad), Math.min(env.cam + env.Wd, s.hi + pad)]); });
    iv.sort(function (a, b) { return a[0] - b[0]; });
    var occ = 0, cur = null;
    iv.forEach(function (v) { if (!cur || v[0] > cur[1]) { if (cur) occ += cur[1] - cur[0]; cur = v.slice(); } else cur[1] = Math.max(cur[1], v[1]); });
    if (cur) occ += cur[1] - cur[0];
    return 1 - occ / env.Wd;
  }
  // Too crowded: whoever can, leaves (Hadar, 10 Dec). No creature is ever
  // given a goal past another one (solid bodies can't pass: that is what
  // jams), so the one that leaves stands at an end of the row and walks out
  // by its own edge, the end nearer its edge first. A newcomer stops at the
  // edge and looks first; nothing is decided while anyone is still looking.
  function crowd() {
    var on = crs.filter(function (c) { return c.adm && !c.fallen && !busy(c); }).sort(function (a, b) { return a.cx - b.cx; });
    if (on.length <= 1) return;
    if (on.some(function (c) { return c.runIn || clock < c.lookUntil; })) return;
    if (crs.filter(function (c) { return c.adm; }).length > ON_SCREEN || freeShare(null) < NEED - .1) {
      var l = on[0], r = on[on.length - 1];
      var go = (l.cx - env.cam) <= (env.cam + env.Wd - r.cx) ? l : r;
      go.adm = false; go.peek = 0; go.retry = 6 + rnd() * 4;
      go.side = go === l ? -1 : 1;
    }
  }
  // ---------- Life ----------

  function setState(c, s, t) { c.state = s; c.t = t; }
  function steer(c, x) { c.dir = x > c.cx ? 1 : -1; }

  // Its own rhythm: walks, then stands or looks around, then walks on.
  function wander(c) {
    if (c.t > 0) return;
    if (c.state === "walk") setState(c, rnd() < .5 ? "stand" : "look", .6 + rnd() * 1.8);
    else { setState(c, "walk", 1.5 + rnd() * 4); if (rnd() < .3) c.dir = -c.dir; }
  }

  // Coming in after being left behind: from the edge it was left behind
  // at, as if it ran after the visitor (Hadar, 10 Dec). Several waiting at
  // one edge line up out of sight in the order of their places, so none has
  // to pass another: at the left edge the one whose place is furthest right
  // is nearest the edge; at the right edge, the reverse. A creature already
  // walking in from near the edge is left alone, and nobody waiting is ever
  // moved further out, so the line only moves in.
  function arrive(c) {
    var s = span(c), side = s.hi <= env.cam ? -1 : 1, edge = side < 0 ? env.cam : env.cam + env.Wd;
    var wrongSide = false;
    var far = side < 0 ? edge - s.hi > EDGE_PAD + 400 : s.lo - edge > EDGE_PAD + 400;
    if (!wrongSide && !far) return;
    var q = crs.filter(function (o) {
      if (o === c || !o.adm || inView(o)) return false;
      var os = span(o); return side < 0 ? os.hi <= edge && edge - os.hi < env.Wd : os.lo >= edge && os.lo - edge < env.Wd;
    });
    q.push(c);
    q.sort(function (a, b) { return side < 0 ? (b.home - a.home || a.idx - b.idx) : (a.home - b.home || a.idx - b.idx); });
    // Anyone still crossing that edge (walking in, half seen) is in front of
    // the line: the line starts past it, never on top of it (QA, 10 Dec).
    var x = edge;
    crs.forEach(function (o) {
      if (o === c || q.indexOf(o) >= 0) return;
      var os = span(o);
      if (side < 0 && os.lo < edge && os.hi > edge) x = Math.min(x, os.lo);
      if (side > 0 && os.hi > edge && os.lo < edge) x = Math.max(x, os.hi);
    });
    q.forEach(function (o) {
      var w = width(o), goal = side < 0 ? x - EDGE_PAD - w / 2 : x + EDGE_PAD + w / 2, dx = goal - o.cx;
      var outward = side < 0 ? dx < 0 : dx > 0;
      if (o === c || (!outward && Math.abs(dx) > 1)) moveBy(o, dx); else goal = o.cx;
      x = side < 0 ? goal - w / 2 : goal + w / 2;
    });
    c.runIn = true;
  }
  // The whole body moves as it is, speeds included: nothing is flung.
  function moveBy(c, dx) {
    if (busy(c)) return;
    if (inView(c)) { c.badMoves++; return; } // never in sight (TEMPORARY count, must stay 0)
    c.e.P.forEach(function (q) { q.x += dx; q.px += dx; });
    c.cx += dx; c.moves++; c.stallX = c.cx; c.stallT = 0;
    if (inView(c)) c.badMoves++;
  }

  // Let in: lives around its place. Nobody runs to keep up with the
  // scroll (Hadar, 10 Dec): what happens out of sight doesn't matter. Once
  // a creature is wholly off screen and its place is on screen, it is moved,
  // unseen, to just past the edge it left by (so the order on the floor
  // holds), and comes in from there at ×1.3 as if it had run to catch up;
  // at its place it stops a moment, then lives at its own pace.
  function admitted(c) {
    var placeOn = c.home > env.cam && c.home < env.cam + env.Wd;
    if (!inView(c) && placeOn && still() && !busy(c)) arrive(c);
    var d = c.home - c.cx;
    if (Math.abs(d) > c.reach) {
      steer(c, c.home);
      if (c.state !== "walk") setState(c, "walk", .5);
      c.t = Math.max(c.t, .3);
      // The run ends once it is wholly on screen; from there it walks to its
      // place at its own pace.
      if (c.runIn && wholeIn(c)) { c.runIn = false; setState(c, "look", .8 + rnd() * .6); c.inAt = clock; c.lookUntil = clock + c.t; }
      if (c.runIn) c.boost = FAST;
    } else {
      if (c.runIn) { c.runIn = false; setState(c, "look", .8 + rnd() * .6); c.inAt = clock; c.lookUntil = clock + c.t; }
      wander(c);
    }
  }

  // Not let in (Hadar, 10 Dec): it leaves by its own edge, and once out of
  // sight it goes backstage, off the floor: nothing can bump into it, and
  // the screen can't come over it. No waiting at the edge, no peeking.
  function waiting(c) {
    var s = span(c), half = (s.hi - s.lo) / 2;
    if (!inView(c)) { toBack(c); return; }
    var outX = c.side > 0 ? env.cam + env.Wd + half + EDGE_PAD : env.cam - half - EDGE_PAD;
    steer(c, outX); setState(c, "walk", .3);
  }

  // ---------- Backstage: taking turns ----------
  // More bodies than floor: the rest wait backstage, in a queue. One comes
  // on only when there is room, nobody is on the way out, nobody is running
  // in, and the screen has been still: placed, unseen, just past a clear
  // edge (the one behind the visitor first), and it runs in from there.
  var back = [];
  function toBack(c) { crs.splice(crs.indexOf(c), 1); c.runIn = false; c.hold = false; back.push(c); }
  function onStage() {
    if (!back.length || !still()) return;
    if (crs.some(function (o) { return !o.adm || o.runIn; })) return;
    var c = back[0];
    if (crs.length >= ON_SCREEN || freeShare(null) - (width(c) + 80) / env.Wd < NEED) return;
    var w = width(c);
    var side = [-scrollDir, scrollDir].find(function (sd) {
      if (sd < 0 ? env.cam - w - EDGE_PAD < 0 : env.cam + env.Wd + w + EDGE_PAD > env.WW) return false; // no floor past the page's end
      var edge = sd < 0 ? env.cam : env.cam + env.Wd, lo = sd < 0 ? edge - w - 2 * EDGE_PAD - 40 : edge - w - 40, hi = lo + 2 * w + 2 * EDGE_PAD + 80;
      return !crs.some(function (o) { var os = span(o); return os.hi > lo && os.lo < hi; });
    });
    if (!side) return;
    var goal = side < 0 ? env.cam - w / 2 - EDGE_PAD : env.cam + env.Wd + w / 2 + EDGE_PAD, dx = goal - centre(c);
    c.e.P.forEach(function (q) { q.x += dx; q.px = q.x; q.py = q.y; });
    c.cx = centre(c); c.stallX = c.cx; c.stallT = 0;
    if (inView(c)) c.badMoves++; // TEMPORARY check: must stay 0
    back.shift(); crs.push(c);
    c.adm = true; c.runIn = true; c.inAt = clock; c.lookUntil = 0; c.dir = c.wdir = -side; c.state = "walk"; c.t = .5;
  }

  // ---------- Touch (joints-movements-spec §9.1) ----------
  // No eyes: a creature knows only what touches it. Only between two
  // walking creatures; a fallen one is out of it.
  // "Touching" starts 12 px away plus half its own step: a step lands in a
  // few frames, faster than a turn (QA, 10 Dec).
  function reachOf(c) { var m = 0; c.e.mus.forEach(function (u) { m = Math.max(m, u.d0); }); return 12 + c.ch.step * m / 2; }
  function contacts(c) {
    var s = span(c), v = vspan(c), R = reachOf(c), out = [];
    if (busy(c)) return out;
    crs.forEach(function (o) {
      if (o === c || o.fallen || busy(o)) return;
      var os = span(o), ov = vspan(o);
      if (ov.hi < v.lo || ov.lo > v.hi) return;
      var gap = Math.max(os.lo - s.hi, s.lo - os.hi);
      if (gap >= R) return;
      out.push({ o: o, gap: gap, side: o.cx !== c.cx ? (o.cx > c.cx ? 1 : -1) : (o.idx > c.idx ? 1 : -1) });
    });
    return out;
  }
  // Face to face, the one that turns: the smaller (fewer sticks); same size
  // → the slower; same tempo → a coin from its own seed; same coin → the
  // later one made. Never a tie.
  function yields(c, o) {
    if (c.size !== o.size) return c.size < o.size;
    if (c.ch.tempo !== o.ch.tempo) return c.ch.tempo < o.ch.tempo;
    if (c.coin !== o.coin) return c.coin < o.coin;
    return c.idx > o.idx;
  }
  function wait(c) { c.hold = true; }
  // Half in at a screen edge, a turn would walk it back out and then in
  // again (QA, 10 Dec): it waits instead until the way clears.
  function canTurn(c) { return !inView(c) || wholeIn(c); }
  function turn(c) {
    if (clock < c.turnT + TURN_T || !canTurn(c)) { wait(c); return; } // must turn, can't yet: waits, never pushes
    c.dir = -c.dir; c.turnT = clock; c.turnDir = c.dir;
    if (c.state !== "walk") setState(c, "walk", .8);
  }
  function touch(c) {
    c.hold = false;
    if (c.fallen || busy(c)) return;
    if (clock < c.turnT + TURN_T) c.dir = c.turnDir; // a turn holds; nothing turns it back
    // Asked to make room (one beside it is boxed in): walks off, away from it.
    if (clock < c.awayT + .1) { if (c.dir !== c.awayDir) turn(c); if (c.dir === c.awayDir) c.fastT = clock; }
    var t = contacts(c);
    if (!t.length) return;
    var R = t.some(function (x) { return x.side > 0; }), L = t.some(function (x) { return x.side < 0; });
    if (R && L) {                                       // touched on both sides: waits until a side clears,
      t.forEach(function (x) {                          // and a neighbour free on its far side walks off
        if (!contacts(x.o).some(function (y) { return y.side === x.side; })) { x.o.awayT = clock; x.o.awayDir = x.side; }
      });
      wait(c); return;
    }
    var n = t.reduce(function (a, x) { return x.gap < a.gap || (x.gap === a.gap && x.o.idx < a.o.idx) ? x : a; });
    var o = n.o, faces = c.dir === n.side, oFaces = o.dir === -n.side;
    var oBoxed = contacts(o).some(function (x) { return x.side === n.side; });
    if (oBoxed) { if (faces) turn(c); return; }          // it waits; the one facing it turns away
    if (faces && oFaces) { if (canTurn(c) && (yields(c, o) || !canTurn(o))) turn(c); else wait(c); return; }
    // Behind: turns; but if the one in front has just turned, it was the
    // face-to-face winner's partner walking off: wait for it to go.
    if (faces) { if (clock < o.turnT + TURN_T) wait(c); else turn(c); return; }
    if (oFaces) c.fastT = clock;                         // in front: speeds up
  }

  // ---------- Moving: the sandbox engine ----------

  function move(c, dt) {
    if (!c.hold && clock < c.fastT + FAST_T) { c.boost = Math.max(c.boost, FAST); if (c.state !== "walk") setState(c, "walk", .5); }
    // Turning: the grip turns at once; the walking muscles let go first and
    // only then fire the other way round, so it never lurches backwards.
    if (c.wdir !== c.dir && c.amp < .05) c.wdir = c.dir;
    var want = c.state === "walk" && c.wdir === c.dir && !c.fallen && !busy(c) ? 1 : 0;
    // Waiting at a touch it holds still mid-step: letting go would push its
    // front foot on, into the other one.
    if (!c.hold) { c.amp += (want - c.amp) * .08; c.ph += dt * Math.min(c.ch.tempo * c.boost, c.tmax); }
    // Looking around: small, slow turns of the loose parts.
    c.lt -= dt;
    if (c.state === "look") { if (c.lt <= 0) { c.lookT = (rnd() * 2 - 1) * 5; c.lt = .7 + rnd() * 1.1; } } else c.lookT = 0;
    c.look += (c.lookT - c.look) * .05;
    var k = c.look ? Object.assign({}, c.ch, { look: c.ch.look + c.look }) : c.ch;
    var o = off(), R = env.rects.filter(function (M) { return M.x + M.w > c.cx - 400 && M.x < c.cx + 400; }).map(function (M) { return { x: M.x, y: M.y - o, w: M.w, h: M.h }; });
    var ph0 = c.ph0 === undefined ? c.ph : c.ph0;
    c.e.dir = c.dir; c.e.wdir = c.wdir;
    c.e.free = busy(c) || clock < c.freeT;
    c.e.pin = c === hand.c && hand.at ? { i: c.held, x: hand.at.x, y: hand.at.y - o } : null;
    for (var i = 1; i <= 2; i++) JB.live(c.e, k, ph0 + (c.ph - ph0) * i / 2, c.amp, dt / 2, R);
    c.ph0 = c.ph;
    // The page's ends are walls for a thrown body.
    if (c.e.free) c.e.P.forEach(function (q) { var lo = T / 2, hi = env.WW - T / 2; if (q.x < lo) { q.x = lo; q.px = lo; } if (q.x > hi) { q.x = hi; q.px = hi; } });
    // A thrown body flies until it touches something; for a moment after
    // that its grip and speed cap stay off, so it lands rather than sticks.
    // Landing from a height (Hadar, 10 Dec): the fall is measured from the
    // highest the body's bottom got in the air to where it lands.
    if (c.fly) c.apex = Math.min(c.apex, bottom(c));
    if (c.fly && c.e.P.some(function (q) { return q.y >= q.s - 1.5; })) {
      c.fly = false; c.freeT = clock + .3;
      if (bottom(c) - c.apex >= DROP * env.Hd) c.smash = true;
    }
  }

  // ---------- Drag and throw (build steps 2–3) ----------
  // The hand holds one joint (home spec §7.1: interaction as in the approved
  // reference). The joint stays on the cursor; the rest hangs from it by
  // gravity, nothing is pulled into place. Let go: the body keeps the
  // hand's speed, flies and lands on the floor or a mock.
  var hand = { c: null, at: null };
  function busy(c) { return c === hand.c || c.fly; }
  function nearJoint(m) {
    if (!env) return null;
    var o = off(), best = null, bd = GRAB_R;
    crs.forEach(function (c) { c.e.P.forEach(function (q, i) { var d = Math.hypot(q.x - m.x, q.y + o - m.y); if (d < bd) { bd = d; best = { c: c, i: i }; } }); });
    return best;
  }
  function grab(m) {
    var g = nearJoint(m);
    if (!g) return false;
    hand.c = g.c; hand.at = { x: m.x, y: m.y }; g.c.held = g.i; g.c.fly = false; g.c.restT = 0; g.c.smash = false;
    return true;
  }
  function pointer(m) { if (m) hand.at = { x: m.x, y: m.y }; }
  function release() {
    var c = hand.c; if (!c) return;
    hand.c = null; c.held = -1; c.fly = true; c.tries = 0; c.apex = bottom(c);
    // Let go out of sight of nothing: a creature dropped on screen is let in.
    if (!c.adm && inView(c)) { c.adm = true; c.inAt = clock; }
  }

  // ---------- Getting up (build step 4) ----------
  // Fallen and still: a short shock, then a kick. The kick is physical: a
  // push that turns the body about a joint on the floor, and lifts it a
  // little. Which push is found by trying it on a copy of the body with the
  // engine itself (spec 11.8: the sandbox poses the body; on screen it must
  // be a kick whose trial runs the engine). The gentlest push that leaves it
  // standing wins. None works → it tries again later, twice in all.
  var OMEGA = [.012, .018, .026, .036, .05, .07, .1], LIFT = [0, 1.5, 3];
  function fallenW(w) { return !w.lying && w.P.some(function (q, i) { return !w.feetSet.has(i) && q.y >= q.s - 1.5; }); }
  function kick(w, piv, om, lift) {
    var P = w.P[piv];
    w.P.forEach(function (q) { var dx = q.x - P.x, dy = q.y - P.y; q.px = q.x + om * dy; q.py = q.y - om * dx + lift; });
  }
  function rects(c) { var o = off(); return env.rects.filter(function (M) { return M.x + M.w > c.cx - 400 && M.x < c.cx + 400; }).map(function (M) { return { x: M.x, y: M.y - o, w: M.w, h: M.h }; }); }
  // The trials run a few per frame (UP_MS for all bodies together), while
  // the body lies in its shock, so the page never stalls.
  var UP_MS = 4, frameT0 = 0;
  function candidates(c) {
    var down = [];
    c.e.P.forEach(function (q, i) { if (q.y >= q.s - 2) down.push(i); });
    down.sort(function (a, b) { return c.e.P[a].x - c.e.P[b].x; });
    var piv = down.length > 2 ? [down[0], down[down.length - 1]] : down, out = [];
    OMEGA.forEach(function (om) { piv.forEach(function (pv) { [-1, 1].forEach(function (sg) { LIFT.forEach(function (lf) { out.push({ piv: pv, om: sg * om, lift: lf }); }); }); }); });
    return out;
  }
  function trial(c, k, R) {
    var w = structuredClone(c.e);
    w.free = true; w.pin = null; w.dir = c.dir; w.wdir = c.wdir;
    kick(w, k.piv, k.om, k.lift);
    for (var n = 0; n < 160; n++) { if (n === 90) w.free = false; JB.live(w, c.ch, c.ph, 0, 1 / 120, R); }
    return !fallenW(w) && w.P.every(function (q) { return Math.abs(q.x - q.px) + Math.abs(q.y - q.py) < .5; });
  }
  function getUp(c, dt) {
    var moving = c.e.P.some(function (q) { return Math.abs(q.x - q.px) + Math.abs(q.y - q.py) > .4; });
    c.restT = moving ? 0 : c.restT + dt;
    if (moving) { c.search = null; return; }
    if (c.tries >= UP_TRIES) { if (c.restT >= BURST_WAIT) burst(c); return; }
    if (clock < c.upAt) return;
    if (!c.search) c.search = { list: candidates(c), i: 0, found: null };
    var S = c.search, R = rects(c);
    while (!S.found && S.i < S.list.length && Date.now() - frameT0 < UP_MS) { var k = S.list[S.i++]; if (trial(c, k, R)) S.found = k; }
    if (c.restT < SHOCK) return;
    if (!S.found && S.i < S.list.length) return; // still looking
    c.tries++; c.upAt = clock + RETRY_UP; c.restT = 0; c.search = null;
    if (!S.found) return;
    kick(c.e, S.found.piv, S.found.om, S.found.lift);
    c.freeT = clock + .75;
  }

  // ---------- Breaking (build step 7, spec §9.2) ----------
  // A body that lands from two thirds of the screen's height or more, has
  // used its get-up tries, or has tried to walk 12 s in sight and moved
  // under 15 px, bursts. Every stick becomes a loose stick
  // and every joint a ball, thrown a little up and outward from the body's
  // centre; from there only gravity moves them. Sticks pass through the
  // floor and fall off the screen. Balls land and stay (hidden for now:
  // SHOW_BALLS in joints-fall.js; they are kept for step 6). The body leaves
  // the bank for good; its place frees, so the backstage rule brings the
  // next one on.
  var bits = { sticks: [], balls: [] };
  function between(r) { return r[0] + rnd() * (r[1] - r[0]); }
  function burst(c) {
    var cx = centre(c), P = c.e.P;
    function out(x) { return Math.abs(x - cx) > 2 ? (x > cx ? 1 : -1) : (rnd() < .5 ? -1 : 1); }
    c.edges.forEach(function (ed, i) {
      var a = P[ed.a], b = P[ed.b], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      bits.sticks.push({ x: mx, y: my, a: Math.atan2(b.y - a.y, b.x - a.x), h: Math.hypot(b.x - a.x, b.y - a.y) / 2,
        vx: out(mx) * between(BURST_OUT), vy: -between(BURST_UP), w: (rnd() * 2 - 1) * BURST_SPIN, col: c.cols[i] });
    });
    P.forEach(function (q, j) {
      if (!c.edges.some(function (ed) { return ed.a === j || ed.b === j; })) return;
      bits.balls.push({ x: q.x, y: q.y, vx: out(q.x) * between(BURST_OUT) * .6, vy: -between(BURST_UP) * .6, col: c.jcols[j], rest: false });
    });
    crs.splice(crs.indexOf(c), 1);
  }
  // Stuck (spec §9.2): walking time, in sight, since it last moved 15 px.
  function stuck(c, dt) {
    if (c.fallen || busy(c)) { c.stallX = c.cx; c.stallT = 0; return false; }
    if (c.state !== "walk" || !inView(c)) return false;
    if (Math.abs(c.cx - c.stallX) >= STALL_PX) { c.stallX = c.cx; c.stallT = 0; return false; }
    c.stallT += dt;
    return c.stallT >= STALL_T;
  }
  function stepBits(dt) {
    var below = env.Hd + T; // page y past the bottom of the screen
    bits.sticks = bits.sticks.filter(function (s) {
      s.vy += GRAV * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt;
      return s.y + off() - s.h <= below; // gone once wholly below the screen
    });
    var r = T * JOINT_F / 2, fy = JB.FLOOR - r;
    bits.balls.forEach(function (b) {
      if (b.rest) return;
      b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < r || b.x > env.WW - r) { b.x = Math.max(r, Math.min(env.WW - r, b.x)); b.vx = -b.vx * .5; }
      if (b.y >= fy) { b.y = fy; b.vy = -b.vy * .3; b.vx *= .85; if (Math.abs(b.vy) < 30 && Math.abs(b.vx) < 5) b.rest = true; }
    });
  }

  // ---------- Each frame ----------

  var crowdT = 0;
  function step(en, dt) {
    env = en; clock += dt; frameT0 = Date.now();
    if (Math.abs(env.sv) > .5) { scrollDir = env.sv > 0 ? 1 : -1; scrolledT = clock; }
    crs.forEach(function (c) {
      c.cx = centre(c); c.fallen = isFallen(c); c.boost = 1; c.t -= dt;
      // Up again for half a second: its tries start over.
      c.upT = c.fallen || busy(c) ? 0 : c.upT + dt; if (c.upT > .5) c.tries = 0;
    });
    crowdT -= dt; if (crowdT <= 0) { crowdT = .5; crowd(); }
    places();
    crs.slice().forEach(function (c) {
      if (c.smash || stuck(c, dt)) { burst(c); return; }
      if (busy(c)) setState(c, "stand", 1);
      else if (c.fallen) { setState(c, "stand", 1); if (clock >= c.freeT) getUp(c, dt); if (crs.indexOf(c) < 0) return; }
      else if (c.adm) admitted(c);
      else waiting(c);
      // The page's ends: turn back.
      var s = span(c);
      if (s.lo < 20) c.dir = 1; else if (s.hi > env.WW - 20) c.dir = -1;
    });
    onStage();
    crs.forEach(touch);
    crs.forEach(function (c) { move(c, dt); });
    stepBits(dt);
  }

  // ---------- Drawing ----------

  function draw(ctx) {
    if (!env) return;
    var o = off();
    ctx.lineCap = "round";
    crs.forEach(function (c) {
      var P = c.e.P;
      c.edges.forEach(function (ed, i) {
        var a = P[ed.a], b = P[ed.b];
        ctx.strokeStyle = c.cols[i]; ctx.lineWidth = T;
        ctx.beginPath(); ctx.moveTo(a.x, a.y + o); ctx.lineTo(b.x, b.y + o); ctx.stroke();
        [ed.a, ed.b].forEach(function (j) {
          var col = c.jcols[j]; if (col === c.cols[i]) col = col === "#393a3d" ? "#ffffff" : "#393a3d";
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(P[j].x, P[j].y + o, T * JOINT_F / 2, 0, 6.283); ctx.fill();
        });
      });
      // TEMPORARY: names, so Hadar can tell them apart.
      var top = 1e9; P.forEach(function (q) { top = Math.min(top, q.y + o); });
      ctx.font = "13px sans-serif"; ctx.fillStyle = "rgba(57,58,61,.75)"; ctx.textAlign = "center";
      ctx.fillText(c.name, c.cx, top - 22); ctx.textAlign = "left";
    });
    // A burst body's parts: sticks on their way off the screen; balls only
    // once SHOW_BALLS is on (step 6).
    ctx.lineWidth = T;
    bits.sticks.forEach(function (s) {
      var dx = Math.cos(s.a) * s.h, dy = Math.sin(s.a) * s.h;
      ctx.strokeStyle = s.col; ctx.beginPath(); ctx.moveTo(s.x - dx, s.y - dy + o); ctx.lineTo(s.x + dx, s.y + dy + o); ctx.stroke();
    });
    if (env.showBalls) bits.balls.forEach(function (b) {
      ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y + o, T * JOINT_F / 2, 0, 6.283); ctx.fill();
    });
  }

  // TEMPORARY: state for checking from the console.
  function debug() {
    return crs.map(function (c) { var s = span(c); return { name: c.name, cx: Math.round(c.cx), lo: Math.round(s.lo), hi: Math.round(s.hi), home: Math.round(c.home), state: c.state, dir: c.dir, wait: c.hold, moves: c.moves, badMoves: c.badMoves, run: c.runIn, tempo: Math.round(c.ch.tempo * 100) / 100, fallen: c.fallen, adm: c.adm, peek: c.peek, inView: inView(c) }; });
  }

  window.homeCreatures = { spawn: spawn, step: step, draw: draw, debug: debug, near: function (m) { return !!nearJoint(m); }, grab: grab, pointer: pointer, release: release };
})();
