(function () {
  // Bank creatures on the home page: their life on the floor.
  //
  // Written fresh from the specs (Hadar, 10 Dec: not ported from v4):
  // home-page-spec §7.1 (Creatures, Scroll, How many on screen) and
  // joints-movements-spec §9.1 (Touch), §1 (Fallen). The walk itself is the
  // bank sandbox engine, unchanged (joints-body.js, live()).
  //
  // Built: walking, standing, looking around, turning, walking with the
  // scroll, places on screen, touch, coming in and going out at the edges.
  // Not yet (build steps 2–7): drag, throw, getting up, helping, balls,
  // breaking. A creature that falls stays down for now.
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
  var EDGE_PAD = 30;     // px past the screen edge where a creature waits out of sight
  // Colours (home spec §7.1). Never the Bill Pay green.
  var STICKS = ["#ffffff", "#393a3d", "#fccb5a", "#f7cac9", "#dccebc", "#456efe", "#e45d5a"];
  var JOINTS = ["#456efe", "#dccebc", "#fccb5a", "#f7cac9", "#393a3d", "#ffffff"];

  var crs = [], clock = 0, env = null, scrollDir = 1, scrolledT = -9;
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
    // A lying chain walks as a wave (spec §3): the caterpillar's limits.
    var wave = b.nodes.every(function (n) { return n.y === b.nodes[0].y; }) && b.edges.length >= 3;
    if (wave) ch = Object.assign({}, ch, { tempo: WAVE.tmin + rnd() * (WAVE.tmax - WAVE.tmin), step: WAVE.step, squeeze: WAVE.squeeze, hold: WAVE.hold });
    var r = JB.engine(b, ch);
    if (r.still) return;
    var e = r.w, cx0 = e.P.reduce(function (a, q) { return a + q.x; }, 0) / e.P.length;
    e.P.forEach(function (q) { q.x += x - cx0; q.px = q.x; q.py = q.y; q.s = JB.FLOOR - T / 2; });
    var c = {
      name: b.name, idx: crs.length, size: r.edges.length, ch: ch, e: e, edges: r.edges,
      cols: r.edges.map(function (_, i) { return STICKS[(bi * 3 + i) % STICKS.length]; }),
      jcols: e.P.map(function (_, i) { return JOINTS[(bi * 2 + i) % JOINTS.length]; }),
      tmax: wave ? WAVE.tmax : Infinity, runIn: false, moves: 0, badMoves: 0,
      coin: rnd(), dir: rnd() < .5 ? 1 : -1, state: "stand", t: 1 + rnd() * 2,
      ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1,
      turnT: -9, fastT: -9, hold: false, fallen: false,
      adm: true, peek: 0, peekT: 0, retry: 0, side: 1, home: x, cx: x
    };
    c.wdir = c.dir;
    crs.push(c);
  }

  function spawn(en) {
    env = en; crs = [];
    [.3, .5, .7].forEach(function (f, i) { make(i, env.cam + env.Wd * f); });
  }

  // ---------- Reading the body ----------

  function span(c) { var lo = 1e9, hi = -1e9; c.e.P.forEach(function (q) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x); }); return { lo: lo - T / 2, hi: hi + T / 2 }; }
  function vspan(c) { var lo = 1e9, hi = -1e9; c.e.P.forEach(function (q) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); }); return { lo: lo - T / 2, hi: hi + T / 2 }; }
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
  function room(c) {
    var n = crs.filter(function (o) { return o !== c && o.adm; }).length;
    return n < ON_SCREEN && freeShare(c) - (width(c) + 80) / env.Wd >= NEED;
  }
  // Out of sight both before and after: moved, unseen, to just past the
  // edge it walks in from (home spec §7.1).
  function bringNear(c, side) {
    if (inView(c)) return false;
    var s = span(c), half = (s.hi - s.lo) / 2;
    var goal = side > 0 ? env.cam + env.Wd + half + EDGE_PAD : env.cam - half - EDGE_PAD;
    // Others already waiting there: it queues behind them, never on top.
    for (var moved = true, n = 0; moved && n < crs.length; n++) {
      moved = false;
      crs.forEach(function (o) {
        if (o === c) return;
        var os = span(o);
        if (os.hi + 20 > goal - half && os.lo - 20 < goal + half) { goal = side > 0 ? os.hi + 20 + half : os.lo - 20 - half; moved = true; }
      });
    }
    var dx = goal - c.cx;
    if (Math.abs(dx) < 60) return false;
    // The whole body moves as it is, speeds included: nothing is flung.
    c.e.P.forEach(function (q) { q.x += dx; q.px += dx; });
    c.cx += dx;
    c.moves++; if (inView(c)) c.badMoves++; // TEMPORARY check: must stay 0
    return true;
  }
  // Too crowded: the last one in walks out by the nearer edge.
  function crowd() {
    var on = crs.filter(function (c) { return c.adm && !c.fallen; });
    if (on.length <= 1) return;
    if (crs.filter(function (c) { return c.adm; }).length > ON_SCREEN || freeShare(null) < NEED - .1) {
      var last = on.reduce(function (a, c) { return c.idx > a.idx ? c : a; });
      last.adm = false; last.peek = 0; last.retry = 6 + rnd() * 4;
      last.side = last.cx > env.cam + env.Wd / 2 ? 1 : -1;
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
    if (inView(c)) { c.badMoves++; return; } // never in sight (TEMPORARY count, must stay 0)
    c.e.P.forEach(function (q) { q.x += dx; q.px += dx; });
    c.cx += dx; c.moves++;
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
    if (!inView(c) && placeOn && still()) arrive(c);
    var d = c.home - c.cx;
    if (Math.abs(d) > c.reach) {
      steer(c, c.home);
      if (c.state !== "walk") setState(c, "walk", .5);
      c.t = Math.max(c.t, .3);
      // The run ends once it is wholly on screen; from there it walks to its
      // place at its own pace.
      if (c.runIn && wholeIn(c)) { c.runIn = false; setState(c, "stand", .6 + rnd() * .7); }
      if (c.runIn) c.boost = FAST;
    } else {
      if (c.runIn) { c.runIn = false; setState(c, "stand", .6 + rnd() * .7); }
      wander(c);
    }
  }

  // Not let in: waits out of sight just past the edge behind the visitor.
  // Now and then it peeks: walks in until it stands wholly inside at the
  // corner (only if that corner is free), stops, looks, and walks back out
  // (home spec §7.1). Room after all → it comes in.
  function waiting(c, dt) {
    c.retry -= dt;
    var s = span(c), half = (s.hi - s.lo) / 2;
    if (!c.peek) c.side = -scrollDir;
    var outX = c.side > 0 ? env.cam + env.Wd + half + EDGE_PAD : env.cam - half - EDGE_PAD;
    var cornerX = c.side > 0 ? env.cam + env.Wd - half - 10 : env.cam + half + 10;
    if (!c.peek && still()) bringNear(c, c.side);
    if (c.peek === 2) {
      setState(c, "look", c.t);
      if (room(c)) { c.adm = true; c.peek = 0; return; }
      c.peekT -= dt;
      if (c.peekT <= 0) { c.peek = 3; c.dir = c.side; }
    }
    var goal = c.peek === 1 ? cornerX : outX;
    if (c.peek !== 2) {
      if (Math.abs(goal - c.cx) > 14) { steer(c, goal); setState(c, "walk", .3); }
      else if (c.peek === 1) { c.peek = 2; c.peekT = 1.2 + rnd() * .8; setState(c, "look", 1); }
      else { c.peek = 0; setState(c, "stand", .5); }
    }
    if (!c.peek && c.retry <= 0) {
      if (room(c)) c.adm = true;
      else if (cornerFree(c)) { c.peek = 1; c.retry = 8 + rnd() * 5; }
      else c.retry = 1 + rnd();
    }
  }
  function cornerFree(c) {
    var lo = c.side > 0 ? env.cam + env.Wd - width(c) - 60 : env.cam, hi = lo + width(c) + 60;
    return !crs.some(function (o) { if (o === c || !inView(o)) return false; var s = span(o); return s.hi > lo && s.lo < hi; });
  }

  // ---------- Touch (joints-movements-spec §9.1) ----------
  // No eyes: a creature knows only what touches it. Only between two
  // walking creatures; a fallen one is out of it.
  // "Touching" starts 12 px away plus half its own step: a step lands in a
  // few frames, faster than a turn (QA, 10 Dec).
  function reachOf(c) { var m = 0; c.e.mus.forEach(function (u) { m = Math.max(m, u.d0); }); return 12 + c.ch.step * m / 2; }
  function contacts(c) {
    var s = span(c), v = vspan(c), R = reachOf(c), out = [];
    crs.forEach(function (o) {
      if (o === c || o.fallen) return;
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
    if (c.fallen) return;
    if (clock < c.turnT + TURN_T) c.dir = c.turnDir; // a turn holds; nothing turns it back
    var t = contacts(c);
    if (!t.length) return;
    var R = t.some(function (x) { return x.side > 0; }), L = t.some(function (x) { return x.side < 0; });
    if (R && L) { wait(c); return; } // touched on both sides: waits until a side clears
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
    var want = c.state === "walk" && c.wdir === c.dir && !c.fallen ? 1 : 0;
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
    for (var i = 1; i <= 2; i++) JB.live(c.e, k, ph0 + (c.ph - ph0) * i / 2, c.amp, dt / 2, R);
    c.ph0 = c.ph;
  }

  // ---------- Each frame ----------

  var crowdT = 0;
  function step(en, dt) {
    env = en; clock += dt;
    if (Math.abs(env.sv) > .5) { scrollDir = env.sv > 0 ? 1 : -1; scrolledT = clock; }
    crs.forEach(function (c) { c.cx = centre(c); c.fallen = isFallen(c); c.boost = 1; c.t -= dt; });
    crowdT -= dt; if (crowdT <= 0) { crowdT = .5; crowd(); }
    places();
    crs.forEach(function (c) {
      if (c.fallen) setState(c, "stand", 1);
      else if (c.adm) admitted(c);
      else waiting(c, dt);
      // The page's ends: turn back.
      var s = span(c);
      if (s.lo < 20) c.dir = 1; else if (s.hi > env.WW - 20) c.dir = -1;
    });
    crs.forEach(touch);
    crs.forEach(function (c) { move(c, dt); });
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
  }

  // TEMPORARY: state for checking from the console.
  function debug() {
    return crs.map(function (c) { var s = span(c); return { name: c.name, cx: Math.round(c.cx), lo: Math.round(s.lo), hi: Math.round(s.hi), home: Math.round(c.home), state: c.state, dir: c.dir, wait: c.hold, moves: c.moves, badMoves: c.badMoves, run: c.runIn, tempo: Math.round(c.ch.tempo * 100) / 100, fallen: c.fallen, adm: c.adm, peek: c.peek, inView: inView(c) }; });
  }

  window.homeCreatures = { spawn: spawn, step: step, draw: draw, debug: debug };
})();
