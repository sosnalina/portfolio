(function () {
  // Bank creatures on the home page: their life on the floor.
  //
  // Written fresh from the specs (Hadar, 10 Dec: not ported from v4):
  // home-page-spec §7.1 (Creatures, Scroll, How many on screen) and
  // joints-movements-spec §9.1 (Touch), §1 (Fallen). The walk itself is the
  // bank sandbox engine, unchanged (joints-body.js, live()).
  //
  // 12 Dec (Hadar, creatures sandbox GoMB6dkmAo4Niea9dJv8ZA, approved): the
  // hand holds a joint with no timing rule; while the body stands only that
  // joint's open-end stick moves (reachPin), and it goes limp as its feet
  // leave the floor (standing()); let go standing, an open end's new pose
  // stays (keepPose). Dangling, it flutters (DANGLE). A ball brought to a
  // joint stops the body and locks the mark while the visitor aims the new
  // stick (see-through preview); aimed into the floor, the body rises. The
  // stuck clock runs through falls (stuck()).
  //
  // Built: walking, standing, looking around, turning, walking with the
  // scroll, places on screen, touch, coming in and going out at the edges,
  // taking turns backstage, drag, throw, getting up (build steps 2–4),
  // helping (step 5), balls (step 6), breaking (step 7).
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
  // Stuck (Hadar, 10 Dec): moving at all is not walking. Over 8 s of walking
  // in sight, a body whose forward progress averages under JB.WALKS px/s (the
  // engine's own "walks" line, 25 at stick 83, scaled) bursts. Start values, by eye.
  var STALL_T = 8, STALL_V = JB.WALKS, RECOVER = 3;
  var BURST_WAIT = 1;    // lies still this long after its last failed try, then bursts (start value, by eye)
  var BURST_UP = [260, 420], BURST_OUT = [60, 180], BURST_SPIN = 6; // the throw: px/s up, px/s outward, rad/s at most (start values, by eye)
  var GRAV = 1800;       // px/s², the engine's own gravity
  // Balls (step 6). A ball is light: a creature walking into it kicks it a
  // little into the air and is not moved itself (spec §7: one value for
  // all balls, by eye; start value: weightless against a creature).
  var BALL_UP = [300, 480], BALL_OUT = [80, 200]; // the kick, px/s (start values, by eye)
  var BALLS_MIN = 7, FLY_EVERY = .6; // at least this many balls on screen; with fewer, one flies in this often (Hadar, 10 Dec)
  // Helping (step 5): the helper's push is stronger than a body's own kick.
  var HELP_OMEGA = 1.6, HELP_LIFT = [3, 5, 8]; // (start values, by eye)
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

  function chOf(bi) {
    var b = JB.BANK[bi], ch = JB.character(bi + 1);
    if (b.ch) ch = Object.assign({}, ch, b.ch); // Hadar set this shape's values by eye
    // A lying chain walks as a wave (spec §3): the caterpillar's limits.
    var wave = b.nodes.every(function (n) { return n.y === b.nodes[0].y; }) && b.edges.length >= 3;
    if (wave) ch = Object.assign({}, ch, { tempo: WAVE.tmin + rnd() * (WAVE.tmax - WAVE.tmin), step: WAVE.step, squeeze: WAVE.squeeze, hold: WAVE.hold });
    return { ch: ch, wave: wave };
  }
  // r: the engine's reading, when it was already made (in the worker).
  function make(bi, x, k, r) {
    var b = JB.BANK[bi]; k = k || chOf(bi);
    var ch = k.ch, wave = k.wave;
    r = r || JB.engine(b, ch);
    if (r.still) return;
    var e = r.w, cx0 = e.P.reduce(function (a, q) { return a + q.x; }, 0) / e.P.length;
    e.P.forEach(function (q) { q.x += x - cx0; q.px = q.x; q.py = q.y; q.s = JB.FLOOR - T / 2; });
    var c = {
      name: b.name, bi: bi, idx: made++, size: r.edges.length, ch: ch, e: e, edges: r.edges,
      cols: r.edges.map(function (_, i) { return STICKS[(bi * 3 + i) % STICKS.length]; }),
      jcols: e.P.map(function (_, i) { return JOINTS[(bi * 2 + i) % JOINTS.length]; }),
      tmax: wave ? WAVE.tmax : Infinity, runIn: false, moves: 0, badMoves: 0,
      coin: rnd(), dir: rnd() < .5 ? 1 : -1, state: "stand", t: 1 + rnd() * 2,
      ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1,
      turnT: -9, fastT: -9, hold: false, fallen: false,
      held: -1, fly: false, freeT: -9, restT: 0, tries: 0, upAt: 0, upT: 0,
      fwd: 0, stallT: 0, helper: null, helpee: null, helpReady: false,
      adm: true, inAt: 0, lookUntil: 0, awayT: -9, awayDir: 1, peek: 0, peekT: 0, retry: 0, side: 1, home: x, cx: x
    };
    c.wdir = c.dir;
    crs.push(c);
    seen[bi] = clock;
  }
  var seen = {}; // bank shape → when one was last made

  // The shares of the screen the first creatures stand at.
  var OPENING = [.3, .5, .7];
  // opts.built: the first creatures are made of the landing's balls
  // (landing-hull.js, Hadar 12 Dec), so none is placed on stage here; they
  // arrive through adopt(). The rest of the bank waits backstage as before.
  function spawn(en, landBalls, opts) {
    env = en; crs = [];
    // The landing drawing's loose balls are handed over here and fall from
    // where they were drawn (home spec §7.1 Balls).
    bits = { sticks: [], rods: [], forming: [], flash: [], balls: (landBalls || []).map(function (b) { return { x: b.x, y: b.y - off(), vx: 0, vy: 0, r: b.r, col: b.col, rest: false }; }) };
    var built = opts && opts.built;
    var pick = en.pick; // the sandbox picks its own shapes and places (en.at)
    if (!built) (pick || [0, 1, 2]).forEach(function (bi, i) { make(bi, env.cam + env.Wd * (pick ? en.at[i] : OPENING[i])); });
    // The rest of the bank waits backstage and takes turns (at most 4 on screen).
    back = [];
    for (var i = 0; i < JB.BANK.length && !(opts && opts.back === false); i++) {
      if (built ? BUILT.indexOf(i) >= 0 : pick ? pick.indexOf(i) >= 0 : i < OPENING.length) continue;
      var n = crs.length; make(i, env.cam - 5000); if (crs.length > n) back.push(crs.pop());
    }
  }

  // ---------- Made of the landing's balls (landing-hull.js) ----------
  // While the landing's balls are becoming creatures, nobody comes on from
  // backstage: the floor is theirs.
  // hold(false) is called when the last ball has found its creature; the
  // floor stays theirs until every one of them has stood for a second (or
  // burst), so no one walks in from the side while they are getting up.
  var holding = false, building = false, built = [], builtAt = 0, HOLD_MAX = 12;
  function hold(on) { if (on) { holding = true; building = true; } else { building = false; builtAt = clock; } }
  function stood() {
    if (!holding || building) return;
    if (clock - builtAt > HOLD_MAX || built.every(function (c) { return crs.indexOf(c) < 0 || (!c.fallen && !c.reading && !c.ease && c.upT > 1); })) holding = false;
  }
  // The opening creatures' bodies, read ahead in the worker, so the hand-over
  // never stalls the page.
  var ready = {};
  // The four creatures the landing's balls build (Hadar, 12 Dec: four, as
  // many as the floor holds): the three the engine opens with, and the Y with
  // a head (גוף 7), whose head ball joins after its body has formed.
  var BUILT = [0, 1, 2, 6];
  // A creature lies on the floor as its spine, the longest chain in it. Each
  // other node is a limb on a spine node; its ball rolls in and joins it as
  // the engine joins any ball (join()). Deeper branches are not built.
  function spineOf(b) {
    var n = b.nodes.length, adj = b.nodes.map(function () { return []; });
    b.edges.forEach(function (e) { adj[e.a].push(e.b); adj[e.b].push(e.a); });
    function far(from) { var d = adj.map(function () { return -1; }), prev = d.slice(), q = [from], i = 0; d[from] = 0;
      while (i < q.length) { var u = q[i++]; adj[u].forEach(function (v) { if (d[v] < 0) { d[v] = d[u] + 1; prev[v] = u; q.push(v); } }); }
      var best = from; d.forEach(function (x, k) { if (x > d[best] || (x === d[best] && k < best)) best = k; }); return { at: best, prev: prev }; }
    var A = far(0).at, B = far(A), path = [], k = B.at;
    while (k !== A) { path.push(k); k = B.prev[k]; } path.push(A);
    if (path[0] > path[path.length - 1]) path.reverse();
    var limbs = [];
    for (var i = 0; i < n; i++) if (path.indexOf(i) < 0) {
      var on = adj[i].filter(function (v) { return path.indexOf(v) >= 0; });
      if (adj[i].length !== 1 || !on.length) return null;
      limbs.push({ node: i, at: path.indexOf(on[0]) });
    }
    return { path: path, limbs: limbs,
      body: { nodes: path.map(function (i) { return b.nodes[i]; }), edges: path.slice(1).map(function (_, k) { return { a: k, b: k + 1 }; }) } };
  }
  // cache (optional, the landing sandbox): readings kept between replays, so
  // each body is read once.
  function prepare(cache) {
    BUILT.forEach(function (bi) {
      var sp = spineOf(JB.BANK[bi]); if (!sp) return;
      if (cache && cache[bi]) { ready[bi] = structuredClone(cache[bi]); return; }
      var k = chOf(bi); engineLater(sp.body, k.ch, function (r) { ready[bi] = { k: k, r: r }; if (cache) cache[bi] = structuredClone(ready[bi]); });
    });
  }
  function builds() {
    return BUILT.map(function (bi) { var sp = spineOf(JB.BANK[bi]); return sp && { bi: bi, n: sp.path.length, edges: sp.body.edges, limbs: sp.limbs.map(function (l) { return { at: l.at }; }) }; }).filter(Boolean);
  }
  // A ball rolled loose: the engine's from here (page y in, engine y kept).
  function addBall(b) { bits.balls.push({ x: b.x, y: b.y - off(), vx: b.vx, vy: b.vy, r: b.r, col: b.col, rest: false }); }
  // A body lying where the balls built it. bi: a bank creature whose sticks
  // are all there; its muscles carry it from where it lies to its stance and
  // a fallen one kicks itself up (read(), getUp()). bi null: what was built
  // when time ran out; one stick is a loose stick, more is a body the engine
  // reads, and keeps only if it can walk (its own rule, as bornFrom()).
  function adopt(a) {
    var o = off(), fy = JB.FLOOR - T / 2;
    var P = a.nodes.map(function (n) { var y = Math.min(n.y - o, fy); return { x: n.x, y: y, px: n.x - n.vx / 60, py: y - n.vy / 60, s: fy }; });
    if (!a.edges.length) { P.forEach(function (q, i) { bits.balls.push({ x: q.x, y: q.y, vx: a.nodes[i].vx, vy: a.nodes[i].vy, r: T * JOINT_F / 2, col: a.nodes[i].col, rest: false }); }); return; }
    var cols = a.edges.map(function (e) { return e.col; }), jcols = a.nodes.map(function (n) { return n.col; });
    if (a.edges.length === 1) { bits.rods.push({ p: [P[a.edges[0].a], P[a.edges[0].b]], col: cols[0], jcols: [jcols[a.edges[0].a], jcols[a.edges[0].b]] }); return; }
    var edges = a.edges.map(function (e) { return { a: e.a, b: e.b }; });
    function live(k, r) {
      var n = crs.length;
      if (a.bi !== null) make(a.bi, 0, k, r);
      else if (!r.still && r.v >= JB.WALKS) crs.push({ name: "built", born: true, idx: made++, ch: k.ch, e: r.w, edges: r.edges, tmax: Infinity, runIn: false, moves: 0, badMoves: 0,
        coin: rnd(), dir: rnd() < .5 ? 1 : -1, state: "stand", t: 1.2, ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1, turnT: -9, fastT: -9, hold: false, fallen: false,
        held: -1, fly: false, freeT: -9, restT: 0, tries: 0, upAt: 0, upT: 0, fwd: 0, stallT: 0, helper: null, helpee: null, helpReady: false,
        adm: true, inAt: clock, lookUntil: 0, awayT: -9, awayDir: 1, peek: 0, peekT: 0, retry: 0, side: 1, home: 0, cx: 0 });
      if (crs.length === n) { burstBuilt(P, edges, cols, jcols); return; } // can't walk: its parts fly off, as any burst body
      var c = crs[crs.length - 1], x = P.reduce(function (s, q) { return s + q.x; }, 0) / P.length;
      c.wdir = c.wdir || c.dir; c.home = c.cx = x; c.cols = cols; c.jcols = jcols; c.size = edges.length;
      c.e = { P: P };
      read(c, r);
      built.push(c);
      // Its limbs' balls, lying against their joints, join now (join()).
      (a.limbs || []).forEach(function (l) {
        var b = { x: l.ball.x, y: Math.min(l.ball.y - o, JB.FLOOR - l.ball.r), vx: 0, vy: 0, r: T * JOINT_F / 2, col: l.ball.col, rest: false };
        b.stickCol = l.stick; bits.balls.push(b); join(c, l.at, b);
      });
    }
    if (a.bi !== null && ready[a.bi]) { var R = ready[a.bi]; delete ready[a.bi]; live(R.k, R.r); }
    else {
      var k = a.bi !== null ? chOf(a.bi) : { ch: JB.character(1 + Math.floor(rnd() * 1000)) };
      engineLater({ nodes: P.map(function (q) { return { x: q.x, y: q.y }; }), edges: edges }, k.ch, function (r) { live(k, r); });
    }
  }
  function burstBuilt(P, edges, cols, jcols) {
    var c = { e: { P: P }, edges: edges, cols: cols, jcols: jcols, dir: 1 };
    crs.push(c); burst(c);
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
    var on = crs.filter(function (c) { return c.adm && !c.fallen && !busy(c) && !frozen(c); }).sort(function (a, b) { return a.cx - b.cx; });
    if (on.length <= 1) return;
    if (on.some(function (c) { return c.runIn || clock < c.lookUntil; })) return;
    if (crs.filter(function (c) { return c.adm; }).length > ON_SCREEN || freeShare(null) < NEED - .1) {
      var can = on.filter(function (c) { return !c.born; }); // a visitor's own never leaves (Hadar, 10 Dec)
      if (!can.length) return;
      var l = can[0], r = can[can.length - 1];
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
    if (busy(c) || c.reading || c.ease) return; // a body still taking its new shape is left where it is
    if (inView(c)) { c.badMoves++; return; } // never in sight (TEMPORARY count, must stay 0)
    c.e.P.forEach(function (q) { q.x += dx; q.px += dx; });
    c.cx += dx; c.moves++; c.lastCx = c.cx; c.fwd = 0; c.stallT = 0;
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
  // The world never runs out (home spec §7.1, Hadar 10 Dec): with nobody
  // left backstage and room for one more (at most ON_SCREEN, the visitor's
  // own included), a new one is made, unseen, of the shape seen longest ago
  // and not on the floor now. It is read in the worker, so the page never
  // stalls, then queues backstage like the rest.
  var making = false;
  function makeMore() {
    if (making || back.length || crs.length >= ON_SCREEN) return;
    var here = {}; crs.forEach(function (c) { if (c.bi !== undefined) here[c.bi] = true; });
    var bi = -1;
    JB.BANK.forEach(function (_, i) { if (!here[i] && (bi < 0 || (seen[i] || -1) < (seen[bi] || -1))) bi = i; });
    if (bi < 0) return;
    var k = chOf(bi); making = true; seen[bi] = clock;
    engineLater(JB.BANK[bi], k.ch, function (r) {
      making = false;
      var n = crs.length; make(bi, env.cam - 5000, k, r);
      if (crs.length > n) back.push(crs.pop());
    });
  }
  function onStage() {
    if (holding) return;
    makeMore();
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
    c.cx = centre(c); c.lastCx = c.cx; c.fwd = 0; c.stallT = 0;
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
      if (o === c || o.fallen || o.fly || (o === hand.c && (o.e.tone === undefined ? 1 : o.e.tone) < .5)) return;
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
    if (c.fallen || busy(c) || frozen(c)) return;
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
    if (c.grow) { var gr = c.grow; if (growLen(gr, dt)) c.grow = null; gr.st.d0 = gr.po.d0 = gr.len; }
    if (c.ease) { c.ease = c.ease.filter(function (x) { x.m[x.k] += (x.to - x.m[x.k]) * Math.min(1, dt * 3); return Math.abs(x.to - x.m[x.k]) > (x.k === "ang" ? .005 : .5) || (x.m[x.k] = x.to, false); }); if (!c.ease.length) c.ease = null; }
    if (!c.hold && clock < c.fastT + FAST_T) { c.boost = Math.max(c.boost, FAST); if (c.state !== "walk") setState(c, "walk", .5); }
    // Turning: the grip turns at once; the walking muscles let go first and
    // only then fire the other way round, so it never lurches backwards.
    if (c.wdir !== c.dir && c.amp < .05) c.wdir = c.dir;
    var fz = frozen(c);
    var want = c.state === "walk" && c.wdir === c.dir && !c.fallen && !busy(c) && !c.reading && !fz ? 1 : 0;
    // Limp in the hand and in the air; on the floor its tone comes back over
    // about half a second, the muscles taking it up again (Hadar, 12 Dec).
    var held = c === hand.c, tgt = held ? standing(c) : c.fly ? 0 : 1, tn = c.e.tone === undefined ? 1 : c.e.tone;
    c.e.tone = tn + (tgt - tn) * Math.min(1, dt * (tgt < tn ? 14 : 4));
    c.e.grab = held ? c.held : -1;
    // Dangling (Hadar, 12 Dec): held in the air it is limp, but its muscles
    // keep a little strength and go on moving, softly, at half its pace: a
    // little livelier at first, calming within a second or two. Its own
    // muscles, never an added motion; slow and weak so it reads as feeling
    // its way, not as distress.
    var air = held ? 1 - c.e.tone : 0, dng = 0;
    if (held) { c.dng += dt; dng = air * (DANGLE[1] + (DANGLE[0] - DANGLE[1]) * Math.exp(-c.dng / DANGLE[2])); }
    c.e.ms = held ? c.e.tone + air * DANGLE_MS : undefined; c.e.kick = held ? dng : 0;
    // Waiting at a touch it holds still mid-step: letting go would push its
    // front foot on, into the other one.
    // Uneven, as a flutter is: the pace wanders between about half and one and a half.
    if (held) { c.amp += (dng - c.amp) * .2; c.ph += dt * Math.min(c.ch.tempo, c.tmax) * DANGLE_PACE * (1 + .5 * Math.sin(c.dng * 2.3 + c.idx) * Math.sin(c.dng * 3.7)); }
    else if (!c.hold) { c.amp += (want - c.amp) * (fz ? .25 : .08); if (!fz) c.ph += dt * Math.min(c.ch.tempo * c.boost, c.tmax); }
    // Looking around: small, slow turns of the loose parts.
    c.lt -= dt;
    if (c.state === "look") { if (c.lt <= 0) { c.lookT = (rnd() * 2 - 1) * 5; c.lt = .7 + rnd() * 1.1; } } else c.lookT = 0;
    c.look += (c.lookT - c.look) * .05;
    var lk = c.look + (held ? air * DANGLE_LOOK : 0);
    var k = lk ? Object.assign({}, c.ch, { look: c.ch.look + lk }) : c.ch;
    var o = off(), R = env.rects.filter(function (M) { return M.x + M.w > c.cx - 400 && M.x < c.cx + 400; }).map(function (M) { return { x: M.x, y: M.y - o, w: M.w, h: M.h }; });
    var ph0 = c.ph0 === undefined ? c.ph : c.ph0;
    c.e.dir = c.dir; c.e.wdir = c.wdir;
    // A stick growing into the floor pushes: the feet may slide while it
    // grows, so the body rises on it (Hadar, 12 Dec) instead of the stick
    // giving way. The speed cap stays on, so nothing is flung.
    // Held but still standing: grip and speed cap stay on, so a pulled limb
    // never skates the body across the floor.
    c.e.free = (c === hand.c && c.e.tone < .98) || c.fly || clock < c.freeT; c.e.slip = c.grow ? .4 : 0; // px per step a foot may slide: enough to rise, never a shove
    c.e.pin = c === hand.c && hand.at ? reachPin(c, hand.at.x, hand.at.y - o) : null;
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
  var hand = { c: null, at: null, ball: null, rod: null, end: 0, target: null, s: null, pi: -1, lock: false };
  function busy(c) { return c === hand.c || c.fly; }
  // A ball brought to a creature stops it while it is marked (Hadar, 12 Dec).
  function frozen(c) { return !!hand.ball && !!hand.target && hand.target.c === c; }
  function degree(c, i) { return c.edges.filter(function (e) { return e.a === i || e.b === i; }).length; }
  function nearJoint(m) {
    if (!env) return null;
    var o = off(), best = null, bd = GRAB_R;
    crs.forEach(function (c) { c.e.P.forEach(function (q, i) { var d = Math.hypot(q.x - m.x, q.y + o - m.y); if (d < bd) { bd = d; best = { c: c, i: i }; } }); });
    return best;
  }
  function nearBall(m) {
    if (!env) return null;
    var o = off(), best = null, bd = GRAB_R;
    bits.balls.forEach(function (b) { var d = Math.hypot(b.x - m.x, b.y + o - m.y); if (d < bd) { bd = d; best = { b: b, d: d }; } });
    return best;
  }
  // A loose stick is picked up by the end nearest the hand and hangs from it
  // (Hadar, 10 Dec: a stick she built couldn't be picked up).
  function nearRod(m) {
    if (!env) return null;
    var o = off(), best = null, bd = GRAB_R;
    bits.rods.forEach(function (r) { if (r.grow) return; r.p.forEach(function (q, i) { var d = Math.hypot(q.x - m.x, q.y + o - m.y); if (d < bd) { bd = d; best = { r: r, i: i, d: d }; } }); });
    return best;
  }
  function grab(m) {
    var g = nearJoint(m), nb = nearBall(m), nr = nearRod(m);
    var gd = g ? Math.hypot(g.c.e.P[g.i].x - m.x, g.c.e.P[g.i].y + off() - m.y) : 1e9;
    if (nr && nr.d < gd && (!nb || nr.d < nb.d)) {
      hand.rod = nr.r; hand.end = nr.i; hand.at = { x: m.x, y: m.y }; return true;
    }
    if (nb && nb.d < gd) {
      hand.ball = nb.b; hand.at = { x: m.x, y: m.y }; return true;
    }
    if (!g) return false;
    // Held (Hadar, 12 Dec): the hand holds one joint and nothing is decided
    // by time. While the body stands, only the held joint's own stick is the
    // hand's (its muscle and posture let go of it); the more of its feet leave
    // the floor, the limper the whole body goes (tone, in move()).
    hand.c = g.c; hand.at = { x: m.x, y: m.y }; hand.s = { x: m.x, y: m.y }; hand.pi = g.i;
    g.c.held = g.i; g.c.fly = false; g.c.restT = 0; g.c.smash = false; g.c.amp = 0; g.c.dng = 0;
    return true;
  }
  function pointer(m) { if (m) hand.at = { x: m.x, y: m.y }; }
  // Held by an open end, the hand moves that stick along its arc about its
  // joint: the body is not pulled while the hand is within SLACK sticks of
  // the joint. Past that, the pull goes through and drags or lifts the body,
  // smoothly (the arc grows by however far the hand is past the slack).
  var SLACK = 1.6;
  // Dangling: muscle swing [at first, after calming, calming time s], muscle
  // strength in the air, pace (share of its walk), extra looking around (deg).
  // Start values, by eye.
  // Hadar, 12 Dec: the first values (.6/.3, strength .4, half pace) read as
  // a gentle sway, not a flutter; livelier now, tuned in the sandbox.
  var DANGLE = [1.2, .8, 2], DANGLE_MS = .3, DANGLE_PACE = 1.6, DANGLE_LOOK = 25; // Hadar's values, sandbox 12 Dec
  function setDangle(o) { if (o.swing !== undefined) { DANGLE[0] = o.swing; DANGLE[1] = o.swing * (o.keep === undefined ? .8 : o.keep); } if (o.keep !== undefined) DANGLE[1] = DANGLE[0] * o.keep; if (o.ms !== undefined) DANGLE_MS = o.ms; if (o.pace !== undefined) DANGLE_PACE = o.pace; if (o.look !== undefined) DANGLE_LOOK = o.look; }
  function reachPin(c, x, y) {
    var i = c.held, P = c.e.P;
    if (degree(c, i) !== 1) return { i: i, x: x, y: y };
    var ed = c.edges.filter(function (e) { return e.a === i || e.b === i; })[0], Q = P[ed.a === i ? ed.b : ed.a];
    var len = JB.L, dx = x - Q.x, dy = y - Q.y, d = Math.hypot(dx, dy);
    if (d < 1) return { i: i, x: P[i].x, y: P[i].y };
    var r = len + Math.max(0, d - SLACK * len);
    return { i: i, x: Q.x + dx / d * r, y: Q.y + dy / d * r };
  }
  // Share of its feet (the held one aside) on the floor or a mock: 1 standing, 0 hanging.
  function standing(c) {
    var f = c.e.feetSet ? Array.from(c.e.feetSet).filter(function (i) { return i !== c.held; }) : [];
    if (!f.length) return 0;
    return f.filter(function (i) { var q = c.e.P[i]; return q.y >= (q.s === undefined ? JB.FLOOR - T / 2 : q.s) - 4; }).length / f.length;
  }
  // Let go while it stands: the pose the hand gave its open end stays. The
  // old walk's rest values for that stick take the new angle at once (else
  // its spring pulls it back before the body has read itself), then the
  // engine reads the new body, that joint locked.
  function keepPose(c, i) {
    var w = c.e, P = w.P, ed = c.edges.filter(function (e) { return e.a === i || e.b === i; })[0], q0 = ed.a === i ? ed.b : ed.a;
    w.post.forEach(function (q) {
      if (q.u === i && q.q === q0) { q.a0 = q.th = Math.atan2(P[i].x - P[q0].x, P[q0].y - P[i].y); q.om = 0; }
      else if (q.u === undefined && (q.a === i || q.b === i)) q.d0 = Math.hypot(P[q.a].x - P[q.b].x, P[q.a].y - P[q.b].y);
    });
    w.bars.forEach(function (g) { if (g.a === i || g.b === i) g.ang = Math.atan2(P[g.b].y - P[g.a].y, P[g.b].x - P[g.a].x); });
    w.mus.forEach(function (m) { if (m.a === i || m.b === i) m.d0 = Math.hypot(P[m.a].x - P[m.b].x, P[m.a].y - P[m.b].y); });
    reRead(c, i);
  }
  function reRead(c, lock) {
    c.amp = 0; c.tries = 0; c.fwd = 0; c.stallT = 0; c.reading = true;
    setState(c, "stand", 1.2);
    var ver = c.ver = (c.ver || 0) + 1;
    var body = { nodes: c.e.P.map(function (q) { return { x: q.x, y: q.y }; }), edges: c.edges.map(function (e) { return { a: e.a, b: e.b }; }), lock: lock };
    engineLater(body, c.ch, function done(r) { if (c.grow) { setTimeout(function () { done(r); }, 50); return; } if (c.ver === ver && crs.indexOf(c) >= 0) read(c, r); });
  }
  function release() {
    if (hand.rod) { // it keeps the hand's speed, capped as a thrown ball's
      hand.rod.p.forEach(function (q) { var vx = q.x - q.px, vy = q.y - q.py, v = Math.hypot(vx, vy), cap = 40; if (v > cap) { q.px = q.x - vx * cap / v; q.py = q.y - vy * cap / v; } });
      hand.rod = null; return;
    }
    if (hand.ball) {
      var b = hand.ball, sp = Math.hypot(b.vx, b.vy), cap = 2500, lk = hand.lock && hand.target && hand.target.c ? hand.target : null;
      if (sp > cap) { b.vx *= cap / sp; b.vy *= cap / sp; }
      hand.ball = null; hand.target = null; hand.lock = false; b.thrown = true; b.rest = false;
      if (lk && crs.indexOf(lk.c) >= 0) { flashAt(lk.at.x, lk.at.y); join(lk.c, lk.i, b); return; }
      joinTo(b); return;
    }
    var c = hand.c; if (!c) return;
    var i = c.held, moved = hand.at && Math.hypot(hand.at.x - hand.s.x, hand.at.y - hand.s.y) > 4;
    hand.c = null; c.held = -1; c.e.grab = -1;
    // Let go while it still stands on most of its feet: no throw; the pose
    // the hand gave an open end stays.
    if (standing(c) >= .5) { if (moved && degree(c, i) === 1) keepPose(c, i); return; }
    c.fly = true; c.tries = 0; c.apex = bottom(c);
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
  function candidates(c, strong) {
    var down = [];
    c.e.P.forEach(function (q, i) { if (q.y >= q.s - 2) down.push(i); });
    down.sort(function (a, b) { return c.e.P[a].x - c.e.P[b].x; });
    var piv = down.length > 2 ? [down[0], down[down.length - 1]] : down, out = [];
    var oms = strong ? OMEGA.map(function (om) { return om * HELP_OMEGA; }) : OMEGA, lifts = strong ? HELP_LIFT : LIFT;
    oms.forEach(function (om) { piv.forEach(function (pv) { [-1, 1].forEach(function (sg) { lifts.forEach(function (lf) { out.push({ piv: pv, om: sg * om, lift: lf }); }); }); }); });
    return out;
  }
  function trial(c, k, R) {
    var w = structuredClone(c.e);
    w.free = true; w.pin = null; w.dir = c.dir; w.wdir = c.wdir; w.tone = 1;
    kick(w, k.piv, k.om, k.lift);
    for (var n = 0; n < 160; n++) { if (n === 90) w.free = false; JB.live(w, c.ch, c.ph, 0, 1 / 120, R); }
    return !fallenW(w) && w.P.every(function (q) { return Math.abs(q.x - q.px) + Math.abs(q.y - q.py) < .5; });
  }
  function getUp(c, dt) {
    var moving = c.e.P.some(function (q) { return Math.abs(q.x - q.px) + Math.abs(q.y - q.py) > .4; });
    c.restT = moving ? 0 : c.restT + dt;
    if (moving) { c.search = null; return; }
    if (c.tries >= UP_TRIES) { if (c.restT >= BURST_WAIT) burst(c); return; }
    // Its own try failed: it calls for help (step 5). The next try is the
    // helper's push, or its own again if the helper is not there in time.
    if (c.tries >= 1 && !c.helper) callHelp(c);
    if (clock < c.upAt && !c.helpReady) return;
    if (!c.search) c.search = { list: candidates(c, c.helpReady), i: 0, found: null };
    var S = c.search, R = rects(c);
    while (!S.found && S.i < S.list.length && Date.now() - frameT0 < UP_MS) { var k = S.list[S.i++]; if (trial(c, k, R)) S.found = k; }
    if (c.restT < SHOCK) return;
    if (!S.found && S.i < S.list.length) return; // still looking
    c.tries++; c.upAt = clock + RETRY_UP; c.restT = 0; c.search = null;
    if (c.helpReady) { c.helpReady = false; if (c.helper) { c.helper.helpee = null; c.helper = null; } }
    if (!S.found) return;
    kick(c.e, S.found.piv, S.found.om, S.found.lift);
    c.freeT = clock + .75;
  }

  // ---------- Helping (build step 5) ----------
  // A fallen body whose own try failed calls the nearest walking creature
  // next to it on the floor (nobody standing between: bodies can't pass).
  // It walks over; once it touches, it pushes, which is a stronger get-up
  // try (spec §7: a creature no gentle kick can lift waits for help).
  // Fallen bodies are out of the touch rule, so the helper can reach it
  // (§9.1).
  function callHelp(f) {
    var best = null;
    crs.forEach(function (o) {
      if (o === f || !o.adm || o.fallen || busy(o) || o.runIn || o.helpee || !inView(o)) return;
      var lo = Math.min(o.cx, f.cx), hi = Math.max(o.cx, f.cx);
      if (crs.some(function (x) { return x !== o && x !== f && !x.fallen && x.cx > lo && x.cx < hi; })) return;
      if (!best || Math.abs(o.cx - f.cx) < Math.abs(best.cx - f.cx)) best = o;
    });
    if (best) { best.helpee = f; f.helper = best; }
  }
  function helping(c) {
    var f = c.helpee;
    if (!c.adm || crs.indexOf(f) < 0 || !f.fallen || busy(f)) { c.helpee = null; if (f.helper === c) { f.helper = null; f.helpReady = false; } return false; }
    var s = span(c), fs = span(f), gap = Math.max(fs.lo - s.hi, s.lo - fs.hi);
    if (gap < 14) {
      if (!f.helpReady) { f.helpReady = true; f.search = null; }
      setState(c, "look", 1); c.lookUntil = clock + 1; // stands by while it pushes
      return true;
    }
    steer(c, f.cx); setState(c, "walk", .3);
    return true;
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
  var bits = { sticks: [], rods: [], forming: [], flash: [], balls: [] };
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
      bits.balls.push({ x: q.x, y: q.y, vx: out(q.x) * between(BURST_OUT) * .6, vy: -between(BURST_UP) * .6, r: T * JOINT_F / 2, col: c.jcols[j], rest: false });
    });
    if (c.helper) c.helper.helpee = null;
    if (c.helpee) c.helpee.helper = null;
    crs.splice(crs.indexOf(c), 1);
  }
  // Stuck (spec §9.2, Hadar 10 Dec): forward progress, in the direction it is
  // walking, over its walking time in sight. Rocking in place adds up to
  // nothing; a turn doesn't count against it.
  function stuck(c, dt) {
    var dx = c.cx - (c.lastCx === undefined ? c.cx : c.lastCx); c.lastCx = c.cx;
    if (busy(c) || frozen(c)) { c.fwd = 0; c.stallT = 0; c.trying = false; return false; } // the visitor's doing
    // Falling while walking starts a trying spell (Hadar, 12 Dec: a body that
    // fell, got up for a moment and fell again was never caught, since each
    // fall reset the clock). Through the spell the clock runs on: lying,
    // getting up and walking all count; only walking moves it forward.
    if (c.fallen && c.state === "walk" && !c.trying) { c.trying = true; c.goodT = 0; c.fwd = 0; c.stallT = 0; }
    if (c.trying) {
      if (!inView(c) || c.reading) return false;
      if (!c.fallen) c.fwd = (c.fwd || 0) + dx * c.wdir;
      c.stallT += dt;
      // Back on its feet and walking at full strength for RECOVER s without
      // falling: the spell ends, it is walking again (a slow body that fell
      // once and got up is not stuck). Another fall first: the spell goes on.
      c.goodT = c.fallen ? 0 : (c.state === "walk" && !c.hold && c.amp >= .8 ? (c.goodT || 0) + dt : c.goodT || 0);
      if (c.goodT >= RECOVER) { c.trying = false; c.goodT = 0; c.fwd = 0; c.stallT = 0; return false; }
    } else {
      if (c.fallen) return false;
      // Only time it is walking at full strength counts: starting, stopping and
      // turning are not slowness.
      if (c.state !== "walk" || c.hold || c.amp < .8 || c.wdir !== c.dir || !inView(c)) return false;
      c.fwd = (c.fwd || 0) + dx * c.wdir; c.stallT += dt;
    }
    if (c.stallT < STALL_T) return false;
    if (c.trying && c.goodT > 0) return false; // walking well right now: judged only if it falls again first
    var slow = c.fwd / c.stallT < STALL_V;
    c.fwd = 0; c.stallT = 0; c.trying = false;
    return slow;
  }
  // Balls after a scroll (Hadar, 10 Dec): the visitor lands on an empty
  // screen and FIRST (4) balls fly in ahead of the creatures; 2 or 3 of them
  // bounce and fly on out the far side, the rest stay. Once at least 2
  // creatures are wholly on screen, more fly in until there are BALLS_MIN,
  // each with its own swing, so they land all over the screen. A ball that
  // flies in is one left behind off screen (the nearest) or else a new one.
  var FIRST = 4, THROUGH = [2, 3];
  var flyT = 0, firstDone = true, queue = [];
  function seenBalls() {
    var L = env.cam, Rt = env.cam + env.Wd;
    return bits.balls.filter(function (b) { return !b.through && (b.incoming || b === hand.ball || (b.x > L && b.x < Rt)); }).length;
  }
  function settledHere() {
    return crs.filter(function (c) { var s = span(c); return c.adm && s.lo > env.cam && s.hi < env.cam + env.Wd; }).length;
  }
  // Launch one: from just past the edge behind the visitor, to land at share
  // f of the screen, with a top of its arc at share h of the screen's height.
  function launch(f, h, through) {
    var o = off(), L = env.cam, Rt = env.cam + env.Wd;
    var out = bits.balls.filter(function (b) { return !b.incoming && b !== hand.ball && (b.x < L - 60 || b.x > Rt + 60); });
    var b = out.length ? out.reduce(function (a, q) { return Math.abs(q.x - (L + Rt) / 2) < Math.abs(a.x - (L + Rt) / 2) ? q : a; })
      : { r: T * JOINT_F / 2, col: JOINTS[Math.floor(rnd() * JOINTS.length)] };
    if (!out.length) bits.balls.push(b);
    var side = -scrollDir; // the edge behind the visitor
    var x0 = side < 0 ? L - 40 : Rt + 40, y0 = env.Hd * .6 - o, apex = env.Hd * h - o;
    // One that flies on keeps under the mocks, so it never knocks into one
    // and stays: a low arc from low down.
    if (through) {
      var under = -1e9; env.rects.forEach(function (M) { if (M.x + M.w > L && M.x < Rt) under = Math.max(under, M.y - o + M.h); });
      if (under > -1e9 && JB.FLOOR - (under + b.r + 10) > 60) { apex = under + b.r + 10; y0 = Math.min(JB.FLOOR - b.r - 10, apex + 40); }
    }
    var tx = side < 0 ? L + env.Wd * f : Rt - env.Wd * f;
    var vy = Math.sqrt(2 * GRAV * Math.max(20, y0 - apex)), t = vy / GRAV + Math.sqrt(2 * Math.max(0, JB.FLOOR - b.r - apex) / GRAV);
    b.x = x0; b.y = y0; b.vx = (tx - x0) / t; b.vy = -vy; b.rest = false; b.thrown = false; b.incoming = true; b.through = !!through;
  }
  function flyIn(dt) {
    if (holding) return; // the landing's balls are still becoming creatures
    if (Math.abs(env.sv) > .5) { firstDone = false; queue = []; return; } // a new screen is coming
    if (!still()) return;
    // Arriving: the first balls, ahead of the creatures.
    if (!firstDone) {
      firstDone = true;
      if (seenBalls() < BALLS_MIN && settledHere() < 2) {
        var k = THROUGH[0] + Math.floor(rnd() * (THROUGH[1] - THROUGH[0] + 1)), picks = [];
        for (var i = 0; i < FIRST; i++) picks.push(i < k);
        picks.sort(function () { return rnd() - .5; });
        queue = picks.map(function (th, i) { return { at: clock + i * .18, through: th }; });
      }
    }
    queue = queue.filter(function (q) {
      if (clock < q.at) return true;
      // One that flies on lands near the middle and bounces out the far side;
      // one that stays lands anywhere on the screen.
      if (q.through) launch(.45 + rnd() * .3, .2 + rnd() * .15, true); else launch(.15 + rnd() * .7, .2 + rnd() * .25, false);
      return false;
    });
    // Then, with at least 2 creatures here, up to BALLS_MIN, each its own swing.
    flyT -= dt;
    if (flyT <= 0 && !queue.length && settledHere() >= 2 && seenBalls() < BALLS_MIN) { flyT = FLY_EVERY * (.6 + rnd() * .8); launch(.1 + rnd() * .8, .15 + rnd() * .3, false); }
  }
  // A loose stick the visitor made (Hadar, 10 Dec): it stays on the floor.
  // Two ends and a stick between them, under gravity; it lies on the floor
  // or a mock top. A creature is never moved by it (as with balls, §7): an
  // end it walks into from the side is kicked up and the stick turns over;
  // a creature's joint pressing into it pushes it aside.
  function rod(r, dt) {
    var o = off(), fy = JB.FLOOR - T / 2, h = T / 2;
    r.p.forEach(function (q) {
      var vx = (q.x - q.px) * .995, vy = (q.y - q.py) * .995;
      q.y0 = q.y; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + GRAV * dt * dt;
    });
    function push(q, x, y) { var dx = x - q.x, dy = y - q.y; q.x = x; q.y = y; q.px += dx * .8; q.py += dy * .8; } // moved, not flung
    // Growing (GROW_T), its base end is held; held by the hand, that end is.
    var len = JB.L;
    var g = r.grow; if (g) { len = g.len; if (growLen(g, dt)) r.grow = null; }
    var pin = g ? 0 : r === hand.rod ? hand.end : -1;
    for (var it = 0; it < 4; it++) {
      if (r === hand.rod && hand.at) { var Hq = r.p[hand.end]; Hq.x = hand.at.x; Hq.y = hand.at.y - o; }
      if (g) { r.p[0].x = r.p[0].px = g.ax; r.p[0].y = r.p[0].py = g.ay; }
      var A = r.p[0], B = r.p[1], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, f = (d - len) / d;
      var wa = pin === 0 ? 0 : pin === 1 ? 1 : .5, wb = 1 - wa;
      A.x += dx * f * wa; A.y += dy * f * wa; B.x -= dx * f * wb; B.y -= dy * f * wb;
      r.p.forEach(function (q) {
        var fl = fy;
        env.rects.forEach(function (M) { var top = M.y - o - h; if (q.x > M.x - h && q.x < M.x + M.w + h && q.y0 <= top + 1 && top < fl) fl = top; });
        if (q.y > fl) { q.y = fl; q.py = q.y; q.px = q.x - (q.x - q.px) * .7; } // lies, and slides to a stop
        if (q.x < h) q.x = h; else if (q.x > env.WW - h) q.x = env.WW - h;
      });
    }
    // Creatures.
    crs.forEach(function (c) {
      if (busy(c)) return;
      var P = c.e.P;
      // Its ends against the creature's sticks.
      r.p.forEach(function (q) {
        c.edges.forEach(function (ed) {
          var A = P[ed.a], B = P[ed.b], vx = B.x - A.x, vy = B.y - A.y, l2 = vx * vx + vy * vy || 1;
          var t = Math.max(0, Math.min(1, ((q.x - A.x) * vx + (q.y - A.y) * vy) / l2)), cx = A.x + t * vx, cy = A.y + t * vy;
          var ddx = q.x - cx, ddy = q.y - cy, dd = Math.hypot(ddx, ddy);
          if (dd >= T) return;
          if (dd < .01) { ddx = c.dir; ddy = 0; dd = 1; }
          var nx = ddx / dd, ny = ddy / dd;
          push(q, cx + nx * T, Math.min(cy + ny * T, fy));
          // Kicked like a ball: from the side, from outside the body, walking.
          var lo = 1e9, hi = -1e9; P.forEach(function (p) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); });
          if (Math.abs(nx) < .6 || c.state !== "walk" || (q.y - q.py) / dt < -100 || (q.x > lo && q.x < hi)) return;
          q.px = q.x - (nx > 0 ? 1 : -1) * between(BALL_OUT) * dt; q.py = q.y + between(BALL_UP) * dt;
        });
      });
      // The creature's joints against its stick.
      P.forEach(function (p) {
        var A = r.p[0], B = r.p[1], vx = B.x - A.x, vy = B.y - A.y, l2 = vx * vx + vy * vy || 1;
        var t = Math.max(0, Math.min(1, ((p.x - A.x) * vx + (p.y - A.y) * vy) / l2)), cx = A.x + t * vx, cy = A.y + t * vy;
        var ddx = cx - p.x, ddy = cy - p.y, dd = Math.hypot(ddx, ddy);
        if (dd >= T || dd < .01) return;
        var mx = ddx / dd * (T - dd), my = ddy / dd * (T - dd);
        push(A, A.x + mx * (1 - t), Math.min(A.y + my * (1 - t), fy)); push(B, B.x + mx * t, Math.min(B.y + my * t, fy));
      });
    });
  }
  function stepBits(dt) {
    var below = env.Hd + T; // page y past the bottom of the screen
    bits.sticks = bits.sticks.filter(function (s) {
      s.vy += GRAV * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt;
      return s.y + off() - s.h <= below; // gone once wholly below the screen
    });
    bits.balls.slice().forEach(function (b) { ball(b, dt); });
    bits.rods.forEach(function (r) { rod(r, dt); });
    // A forming body's second stick growing (GROW_T): rigid, it grows along
    // the way the ball was brought (toward tip, the shape the body reads),
    // and pushes the ball out before it. It does not fall while it grows:
    // falling flat made every visitor's body a worm (Hadar, 10 Dec).
    bits.forming.forEach(function (f) {
      var g = f.grow; if (!g) return;
      if (growLen(g, dt)) f.grow = null;
      var Bq = f.P[2], A = f.P[g.base], k = g.len / JB.L;
      Bq.x = Bq.px = A.x + (g.tip.x - A.x) * k; Bq.y = Bq.py = A.y + (g.tip.y - A.y) * k;
    });
    flyIn(dt);
    bits.flash = bits.flash.filter(function (f) { return (f.t -= dt / FLASH_T) > 0; });
    // Where each body's sticks were, to know how fast they move next frame.
    crs.forEach(function (c) { c.prevP = c.e.P.map(function (q) { return { x: q.x, y: q.y }; }); });
  }

  // ---------- Balls (build step 6) ----------
  // A ball falls, bounces a little and rolls to a stop on the floor or a
  // mock top; a mock's sides are walls. Held, it follows the hand; let go,
  // it keeps the hand's speed. A ball the visitor brings to a creature's
  // joint (held or thrown) joins it by a new stick (spec §5, §11.5). A ball
  // a creature walks into is kicked a little into the air, away from it
  // (home spec §7.1 Balls); the creature is not moved.
  function ball(b, dt) {
    var o = off();
    if (b === hand.ball) {
      if (hand.at) { var nx = hand.at.x, ny = hand.at.y - o; b.vx = (nx - b.x) / dt; b.vy = (ny - b.y) / dt; b.x = nx; b.y = ny; }
      b.rest = false; b.thrown = false;
      // Once a creature's joint is marked it stays marked (Hadar, 12 Dec): the
      // visitor aims the new stick from there until she lets go. Once the
      // ball leaves the new stick's reach (its length and the ball), the mark
      // lets go (Hadar, 12 Dec: 3 sticks held on too long).
      if (hand.lock && hand.target && crs.indexOf(hand.target.c) >= 0 && Math.hypot(b.x - hand.target.at.x, b.y - hand.target.at.y) <= JB.L + b.r) return;
      hand.target = targetOf(b); hand.lock = !!(hand.target && hand.target.c); return;
    }
    var y0 = b.y;
    if (b.through && (b.x < env.cam - 60 || b.x > env.cam + env.Wd + 60)) b.through = false;
    if (!b.rest) { b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    var fl = JB.FLOOR - b.r;
    env.rects.forEach(function (M) {
      var top = M.y - o - b.r;
      if (b.x > M.x - b.r && b.x < M.x + M.w + b.r && y0 <= top + 1 && top < fl) fl = top;
    });
    env.rects.forEach(function (M) {
      var top = M.y - o, bot = top + M.h;
      if (b.x <= M.x - b.r || b.x >= M.x + M.w + b.r || b.y <= top - b.r + 1 || b.y >= bot + b.r) return;
      if (b.x - M.x < M.x + M.w - b.x) b.x = M.x - b.r; else b.x = M.x + M.w + b.r;
      b.vx = -b.vx * .4;
    });
    if (b.x < b.r || b.x > env.WW - b.r) { b.x = Math.max(b.r, Math.min(env.WW - b.r, b.x)); b.vx = -b.vx * .5; b.through = false; } // the page's end: it stays
    if (b.y >= fl) {
      b.y = fl; b.thrown = false; b.incoming = false;
      if (b.through) { // bounces on and out the far side
        if (b.vy > 0) b.vy = Math.abs(b.vy) < 60 ? 0 : -b.vy * .6;
        // done bouncing, it rolls on out at the speed it came with
        if (b.x < env.cam - 60 || b.x > env.cam + env.Wd + 60) b.through = false;
      } else {
        if (b.vy > 0) b.vy = Math.abs(b.vy) < 60 ? 0 : -b.vy * .3;
        b.vx *= .9;
      }
      if (!b.vy && Math.abs(b.vx) < 4) { b.vx = 0; b.rest = true; }
    } else if (b.rest && b.y < fl - .5) b.rest = false; // what it lay on moved away
    if (b.thrown && joinTo(b)) return;
    // Touching a creature (Hadar, 10 Dec: carrying a ball is fine, but only
    // as it would really happen). The ball is pushed out of each stick and
    // loses its speed into it, relative to the stick's own speed, so it can
    // rest on a body and ride it, and falls the moment nothing holds it up.
    // It is never pushed into a stick: a ball under a body is not kicked up
    // into it (that pinned it there and dragged it along), and one squeezed
    // between a stick and the floor squirts out sideways.
    var R = b.r + T / 2, squeezed = 0;
    crs.forEach(function (c) {
      if (busy(c)) return;
      var Q = c.prevP || c.e.P;
      c.edges.forEach(function (ed) {
        var A = c.e.P[ed.a], B = c.e.P[ed.b], vx = B.x - A.x, vy = B.y - A.y, l2 = vx * vx + vy * vy || 1;
        var t = Math.max(0, Math.min(1, ((b.x - A.x) * vx + (b.y - A.y) * vy) / l2)), cx = A.x + t * vx, cy = A.y + t * vy;
        var dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
        if (d >= R) return;
        if (d < .01) { dx = c.dir; dy = 0; d = 1; }
        var nx = dx / d, ny = dy / d;
        b.incoming = false; b.through = false; // it has arrived: it met a creature
        // The stick's own speed where it touches.
        var QA = Q[ed.a] || A, QB = Q[ed.b] || B;
        var sx = ((A.x - QA.x) * (1 - t) + (B.x - QB.x) * t) / dt, sy = ((A.y - QA.y) * (1 - t) + (B.y - QB.y) * t) / dt;
        b.x = cx + nx * R; b.y = cy + ny * R;
        if (b.y > fl) { b.y = fl; squeezed = squeezed || (b.x > c.cx ? 1 : -1); }
        var rx = b.vx - sx, ry = b.vy - sy, vn = rx * nx + ry * ny;
        if (vn < 0) { b.vx -= 1.2 * vn * nx; b.vy -= 1.2 * vn * ny; } // a little bounce, never into the stick
        if (ny < -.5) b.vx = sx + (b.vx - sx) * .9; // grip: carried by what it rests on
        // Under a stick, low (between a leg and the floor): pressed out
        // sideways, the way the stick's slope points, like a pip.
        else if (ny > 0 && b.y > fl - b.r) squeezed = squeezed || (Math.abs(nx) > .05 ? (nx > 0 ? 1 : -1) : (b.x > c.cx ? 1 : -1));
        b.rest = false;
        // A creature walking into it from the side kicks it a little into the
        // air, away from the body (home spec §7.1). Only a touch from the
        // side: not a ball resting on it or lying under it, and not while it
        // is already flying up.
        if (Math.abs(nx) < .6 || b.vy < -100 || c.state !== "walk") return;
        // Only from outside the body: a ball between its legs is not kicked
        // (kicked there, it flew into the other leg and stayed held up).
        var lo = 1e9, hi = -1e9; c.e.P.forEach(function (q) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x); });
        if (b.x > lo && b.x < hi) return;
        var side = nx > 0 ? 1 : -1;
        // It may fly off the screen (Hadar, 10 Dec); another flies in.
        b.vx = side * between(BALL_OUT); b.vy = -between(BALL_UP);
      });
    });
    if (squeezed) { b.vx = squeezed * between(BALL_OUT); if (b.vy > 0) b.vy = 0; }
  }
  // A ball brought to a joint joins: a new stick leaves the joint toward the
  // side the ball came from, 83 long, and the ball is its tip (spec §11.5).
  // Then the body reads itself (§1): its walk is rebuilt by the engine
  // (11.7), but its points stay where they are, so the muscles and posture
  // carry it to its new stance physically; nothing is placed.
  // What a ball would join now: the nearest within reach, a creature's joint
  // first, then a stick's end, then a loose ball. While the ball is held this
  // only marks the pair (Hadar, 10 Dec: the visitor sees it before letting
  // go); the join happens once it is let go.
  function targetOf(b) {
    var reach = T * JOINT_F / 2 + b.r + 4, hit = null;
    crs.forEach(function (c) {
      if (busy(c) || c.grow) return;
      c.e.P.forEach(function (q, i) { var d = Math.hypot(q.x - b.x, q.y - b.y); if (d < reach && (!hit || d < hit.d)) hit = { c: c, i: i, d: d, at: q }; });
    });
    if (hit) return hit;
    // A visitor's own (Hadar, 10 Dec): a ball brought to a stick's end makes
    // two sticks, a body that reads itself and gets up; a ball brought to
    // another ball makes a stick. Only a ball the visitor brings joins:
    // balls that just lie or are kicked together never do.
    bits.rods.forEach(function (r) {
      if (r.grow || r === hand.rod) return;
      r.p.forEach(function (q, i) { var d = Math.hypot(q.x - b.x, q.y - b.y); if (d < reach && (!hit || d < hit.d)) hit = { r: r, i: i, d: d, at: q }; });
    });
    if (hit) return hit;
    bits.balls.forEach(function (q) {
      if (q === b || q.incoming || q.through || q === hand.ball) return;
      var d = Math.hypot(q.x - b.x, q.y - b.y); if (d < q.r + b.r + 4 && (!hit || d < hit.d)) hit = { q: q, d: d, at: q };
    });
    return hit;
  }
  function joinTo(b) {
    var hit = targetOf(b);
    if (!hit) return false;
    flashAt(hit.at.x, hit.at.y);
    if (hit.c) join(hit.c, hit.i, b); else if (hit.r) bornFrom(hit.r, hit.i, b); else rodFrom(hit.q, b);
    return true;
  }
  // The new stick leaves the ball that was there toward the side the brought
  // ball came from, JB.L long, and the brought ball is its far end (as §11.5).
  // The new stick's far end: JB.L from Q, toward the brought ball. If that
  // would put it under the floor, the stick keeps its length and its angle
  // is lifted until the end lies on the floor (Hadar, 10 Dec: it used to be
  // cut short there, and the body kept the short length for good).
  function tipFrom(Q, b) {
    var fy = JB.FLOOR - T / 2, dx = b.x - Q.x, dy = b.y - Q.y, l = Math.hypot(dx, dy);
    if (l < 1) { dx = 0; dy = -1; l = 1; }
    var x = Q.x + dx / l * JB.L, y = Q.y + dy / l * JB.L;
    if (y <= fy) return { x: x, y: y };
    var h = Math.max(0, fy - Q.y), s = dx < 0 ? -1 : 1;
    return { x: Q.x + s * Math.sqrt(JB.L * JB.L - h * h), y: fy };
  }
  // A new stick grows from where the two touched to JB.L in GROW_T s and
  // pushes the brought ball out before it (Hadar, 10 Dec: grows, never
  // appears whole). Its base end is held while it grows.
  var GROW_T = .25, FLASH_T = .5;
  // The join marks: a black line 0.7 thick on a stick's inner edge (Hadar's
  // design, 10 Dec), drawn on the held ball and on what it would join.
  var RING_W = .7, RING_R = T / 2 - RING_W / 2;
  function growLen(g, dt) { g.len = Math.min(JB.L, g.len + (JB.L - g.from) / GROW_T * dt); return g.len >= JB.L; }
  // Where a join happens, a thin black ring spreads and fades (as v4).
  function flashAt(x, y) { bits.flash.push({ x: x, y: y, t: 1 }); }
  function letGo(b) { bits.balls.splice(bits.balls.indexOf(b), 1); if (hand.ball === b) hand.ball = null; }
  function rodFrom(q, b) {
    // It grows from the touch to JB.L (GROW_T); the brought ball rides its
    // far end out, held to the floor like any stick's end.
    var fy = JB.FLOOR - T / 2, A = { x: q.x, y: Math.min(q.y, fy) }, B = { x: b.x, y: Math.min(b.y, fy) }, d = Math.max(1, Math.hypot(B.x - A.x, B.y - A.y));
    letGo(q); letGo(b);
    bits.rods.push({ p: [{ x: A.x, y: A.y, px: A.x, py: A.y }, { x: B.x, y: B.y, px: B.x, py: B.y }],
      col: STICKS[Math.floor(rnd() * STICKS.length)], jcols: [q.col, b.col], grow: { from: d, len: d, ax: A.x, ay: A.y } });
  }
  // Two sticks: a body. It lies still while it reads itself (in the worker,
  // under a second); if it can walk it lives from where it lies, and its
  // muscles carry it to its stance (as read()). If it can't, it is put back:
  // the stick, and the ball beside it.
  function bornFrom(r, i, b) {
    // The second stick grows from the touch to JB.L (GROW_T), pushing the
    // ball out; the body reads itself as it will be, at full length.
    var fy = JB.FLOOR - T / 2, Q = r.p[i], tip = tipFrom(Q, b), at = { x: b.x, y: Math.min(b.y, fy) };
    letGo(b); bits.rods.splice(bits.rods.indexOf(r), 1);
    var P = [r.p[0], r.p[1], at].map(function (q) { return { x: q.x, y: q.y, px: q.x, py: q.y, s: fy }; });
    var d = Math.max(1, Math.hypot(at.x - Q.x, at.y - Q.y));
    var f = { P: P, edges: [{ a: 0, b: 1 }, { a: i, b: 2 }], cols: [r.col, STICKS[Math.floor(rnd() * STICKS.length)]], jcols: [r.jcols[0], r.jcols[1], b.col], grow: { from: d, len: d, base: i, tip: tip } };
    bits.forming.push(f);
    var ch = JB.character(1 + Math.floor(rnd() * 1000));
    engineLater({ nodes: P.map(function (q, k) { return k === 2 ? { x: tip.x, y: tip.y } : { x: q.x, y: q.y }; }), edges: f.edges }, ch, function done(res) {
      if (f.grow) { setTimeout(function () { done(res); }, 50); return; } // it reads itself once grown
      bits.forming.splice(bits.forming.indexOf(f), 1);
      if (res.still || res.v < JB.WALKS) {
        bits.rods.push({ p: [P[0], P[1]].map(function (q) { return { x: q.x, y: q.y, px: q.x, py: q.y }; }), col: f.cols[0], jcols: [f.jcols[0], f.jcols[1]] });
        bits.balls.push({ x: P[2].x, y: P[2].y, vx: 0, vy: 0, r: T * JOINT_F / 2, col: f.jcols[2], rest: false });
        return;
      }
      var x = (P[0].x + P[1].x + P[2].x) / 3;
      var c = {
        name: "born", born: true, idx: made++, size: 2, ch: ch, e: { P: P }, edges: f.edges, cols: f.cols, jcols: f.jcols,
        tmax: Infinity, runIn: false, moves: 0, badMoves: 0,
        coin: rnd(), dir: rnd() < .5 ? 1 : -1, state: "stand", t: 1.2,
        ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1,
        turnT: -9, fastT: -9, hold: false, fallen: false,
        held: -1, fly: false, freeT: -9, restT: 0, tries: 0, upAt: 0, upT: 0,
        fwd: 0, stallT: 0, helper: null, helpee: null, helpReady: false,
        adm: true, inAt: clock, lookUntil: 0, awayT: -9, awayDir: 1, peek: 0, peekT: 0, retry: 0, side: 1, home: x, cx: x
      };
      c.wdir = c.dir;
      read(c, res);
      crs.push(c);
    });
  }
  // Reading itself can take the engine a good part of a second (it tries
  // stances, 11.7), so in the browser it runs in a worker and the page
  // never stalls. Meanwhile the new stick is held where it joined.
  var worker = null, jobs = {}, jobN = 0;
  function engineLater(body, ch, done) {
    var src = typeof document !== "undefined" && document.querySelector('script[src*="joints-body"]');
    var inline = typeof window !== "undefined" && window.homeJointsBodySrc; // a page with the engine inlined (sandbox)
    if (worker === null && (src || inline) && typeof Worker !== "undefined") {
      try {
        worker = new Worker(URL.createObjectURL(new Blob(['self.window = self; ' + (inline ? inline : 'importScripts(' + JSON.stringify(src.src) + ');') +
          'onmessage = function (e) { postMessage({ id: e.data.id, r: self.homeJointsBody.engine(e.data.body, e.data.ch) }); };'], { type: "text/javascript" })));
        worker.onmessage = function (e) { var f = jobs[e.data.id]; delete jobs[e.data.id]; if (f) f(e.data.r); };
      } catch (err) { worker = false; }
    }
    if (!worker) { done(JB.engine(body, ch)); return; }
    jobs[++jobN] = done; worker.postMessage({ id: jobN, body: body, ch: ch });
  }
  function join(c, i, b) {
    // The new stick grows from the touch to JB.L (GROW_T) and pushes the
    // ball out; the body reads itself as it will be, at full length.
    // Aimed (Hadar, 12 Dec): the stick goes where the visitor aimed it. Aimed
    // into the floor, it keeps that angle: as it grows it presses on the
    // floor and the body rises until it fits.
    var P = c.e.P, Q = P[i], fy = JB.FLOOR - T / 2, ax = b.x - Q.x, ay = b.y - Q.y, al = Math.hypot(ax, ay);
    if (al < 1) { ax = 0; ay = -1; al = 1; }
    var tip = { x: Q.x + ax / al * JB.L, y: Q.y + ay / al * JB.L }, d = Math.min(al, T * .7);
    var at = { x: Q.x + ax / al * d, y: Math.min(Q.y + ay / al * d, fy) };
    bits.balls.splice(bits.balls.indexOf(b), 1);
    if (hand.ball === b) hand.ball = null;
    // Held where it joined until the body has read itself: a loose part on
    // its joint (spec 11.6), the way the engine holds one.
    var n = P.length, a0 = Math.atan2(tip.x - Q.x, Q.y - tip.y);
    P.push({ x: at.x, y: at.y, px: at.x, py: at.y, s: fy });
    var st = { a: i, b: n, d0: d }, po = { u: n, q: i, d0: d, a0: a0, th: a0, om: 0, vx: 0, vy: 0, seg: -1, id: c.e.post.length, str: .8, k: .16 };
    c.e.sticks.push(st); c.e.post.push(po);
    c.grow = { from: d, len: d, st: st, po: po };
    c.edges = c.edges.concat([{ a: i, b: n }]); c.size = c.edges.length;
    // A new stick takes a colour the body has no stick of yet (Hadar, 12 Dec).
    var unused = STICKS.filter(function (col) { return c.cols.indexOf(col) < 0; });
    c.cols.push(b.stickCol || (unused.length ? unused[Math.floor(rnd() * unused.length)] : STICKS[(c.cols.length * 3 + c.idx) % STICKS.length])); // a landing-built head's colour comes from the landing (stickColour)
    c.jcols.push(b.col);
    c.amp = 0; c.tries = 0; c.fwd = 0; c.stallT = 0; c.reading = true;
    setState(c, "stand", 1.2); // after a change it stops, then walks (spec §1)
    var ver = c.ver = (c.ver || 0) + 1;
    var body = { nodes: P.map(function (q, k) { return k === n ? { x: tip.x, y: tip.y } : { x: q.x, y: q.y }; }), edges: c.edges.map(function (e) { return { a: e.a, b: e.b }; }) };
    // Read as it will stand: risen by however far the aimed stick dips under the floor.
    var rise = Math.max(0, tip.y - fy); body.lock = n; body.nodes.forEach(function (q) { q.y -= rise; });
    engineLater(body, c.ch, function done(r) { if (c.grow) { setTimeout(function () { done(r); }, 50); return; } if (c.ver === ver && crs.indexOf(c) >= 0) read(c, r); });
  }
  // The body has read itself: its new walk takes over from where the body
  // is now.
  function read(c, r) {
    c.reading = false;
    if (r.still || r.v < JB.WALKS) { burst(c); return; } // a body that can't walk, or only crawls: no clutter (Hadar, 10 Dec)
    var w = r.w, P = c.e.P;
    w.P.forEach(function (q, k) { var o = P[k]; q.x = o.x; q.y = o.y; q.px = o.px; q.py = o.py; q.s = o.s; });
    w.dir = c.dir; w.wdir = c.wdir; w.last = 0;
    // The new stance is reached by muscles that start at the lengths the body
    // has now and move to their new lengths over about a second, so the body
    // is not yanked into it.
    c.ease = [];
    w.mus.concat(w.post.filter(function (q) { return q.u === undefined; })).forEach(function (m) {
      var to = m.d0; m.d0 = Math.hypot(w.P[m.a].x - w.P[m.b].x, w.P[m.a].y - w.P[m.b].y); c.ease.push({ m: m, k: "d0", to: to });
    });
    // Stiff bars too; loose parts start at the angle they have now and their
    // own spring swings them to their new angle (spec 11.6).
    w.bars.forEach(function (g) {
      var A = w.P[g.a], B = w.P[g.b], now = Math.atan2(B.y - A.y, B.x - A.x), to = g.ang;
      g.ang = to + Math.atan2(Math.sin(now - to), Math.cos(now - to)); c.ease.push({ m: g, k: "ang", to: to });
    });
    w.post.forEach(function (q) { if (q.u !== undefined) { var U = w.P[q.u], Q = w.P[q.q]; q.th = Math.atan2(U.x - Q.x, Q.y - U.y); q.om = 0; } });
    c.e = w; c.edges = r.edges; c.size = r.edges.length;
    c.tmax = w.lying ? Math.min(c.tmax, WAVE.tmax) : c.tmax;
    c.ph0 = undefined; c.amp = 0; c.tries = 0; c.fwd = 0; c.stallT = 0;
    setState(c, "stand", .8);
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
      if (!frozen(c) && (c.smash || stuck(c, dt))) { burst(c); return; }
      if (busy(c) || frozen(c)) setState(c, "stand", 1);
      else if (c.fallen) { setState(c, "stand", 1); if (clock >= c.freeT) getUp(c, dt); if (crs.indexOf(c) < 0) return; }
      else if (c.helpee && helping(c)) { /* on its way to help */ }
      else if (c.adm) admitted(c);
      else waiting(c);
      // The page's ends: turn back.
      var s = span(c);
      if (s.lo < 20) c.dir = 1; else if (s.hi > env.WW - 20) c.dir = -1;
    });
    stood();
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
    });
    // A burst body's parts: sticks on their way off the screen; balls only
    // once SHOW_BALLS is on (step 6).
    ctx.lineWidth = T;
    bits.sticks.forEach(function (s) {
      var dx = Math.cos(s.a) * s.h, dy = Math.sin(s.a) * s.h;
      ctx.strokeStyle = s.col; ctx.beginPath(); ctx.moveTo(s.x - dx, s.y - dy + o); ctx.lineTo(s.x + dx, s.y + dy + o); ctx.stroke();
    });
    bits.forming.forEach(function (f) { // a body reading itself, lying still
      f.edges.forEach(function (ed, i) {
        ctx.strokeStyle = f.cols[i]; ctx.beginPath(); ctx.moveTo(f.P[ed.a].x, f.P[ed.a].y + o); ctx.lineTo(f.P[ed.b].x, f.P[ed.b].y + o); ctx.stroke();
      });
      f.P.forEach(function (q, j) { ctx.fillStyle = f.jcols[j]; ctx.beginPath(); ctx.arc(q.x, q.y + o, T * JOINT_F / 2, 0, 6.283); ctx.fill(); });
    });
    bits.rods.forEach(function (r) {
      var A = r.p[0], B = r.p[1];
      ctx.strokeStyle = r.col; ctx.beginPath(); ctx.moveTo(A.x, A.y + o); ctx.lineTo(B.x, B.y + o); ctx.stroke();
      r.p.forEach(function (q, i) { var col = r.jcols[i]; if (col === r.col) col = col === "#393a3d" ? "#ffffff" : "#393a3d";
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q.x, q.y + o, T * JOINT_F / 2, 0, 6.283); ctx.fill(); });
    });
    if (env.showBalls) bits.balls.forEach(function (b) {
      ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y + o, T * JOINT_F / 2, 0, 6.283); ctx.fill();
    });
    // Aiming (Hadar, 12 Dec): the new stick as it will be, see-through, as in
    // the bank sandbox. Aimed into the floor, the body is shown risen.
    if (hand.ball && hand.target && hand.target.c && hand.lock) {
      var tc = hand.target.c, Q = hand.target.at, ax = hand.ball.x - Q.x, ay = hand.ball.y - Q.y, al = Math.hypot(ax, ay) || 1;
      var tx = Q.x + ax / al * JB.L, ty = Q.y + ay / al * JB.L, up = Math.max(0, ty - (JB.FLOOR - T / 2));
      ctx.save(); ctx.globalAlpha = .25; ctx.strokeStyle = "#393a3d"; ctx.lineWidth = T;
      if (up > .5) tc.edges.forEach(function (ed) { var A = tc.e.P[ed.a], B = tc.e.P[ed.b]; ctx.beginPath(); ctx.moveTo(A.x, A.y - up + o); ctx.lineTo(B.x, B.y - up + o); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(Q.x, Q.y - up + o); ctx.lineTo(tx, ty - up + o); ctx.stroke(); ctx.restore();
    }
    // While a ball is held, it and what it would join if let go now are
    // marked; one pair at a time (Hadar, 10 Dec).
    ctx.strokeStyle = "#000000"; ctx.lineWidth = RING_W;
    if (hand.ball && hand.target) [hand.ball, hand.target.at].forEach(function (q) {
      ctx.beginPath(); ctx.arc(q.x, q.y + o, RING_R, 0, 6.283); ctx.stroke();
    });
    // Where a join happened, the ring spreads and fades (as v4).
    bits.flash.forEach(function (f) {
      ctx.globalAlpha = f.t; ctx.beginPath(); ctx.arc(f.x, f.y + o, RING_R + (1 - f.t) * 14, 0, 6.283); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  // TEMPORARY: state for checking from the console.
  function debug() {
    return crs.map(function (c) { var s = span(c); return { name: c.name, cx: Math.round(c.cx), lo: Math.round(s.lo), hi: Math.round(s.hi), home: Math.round(c.home), state: c.state, dir: c.dir, wait: c.hold, moves: c.moves, badMoves: c.badMoves, run: c.runIn, tempo: Math.round(c.ch.tempo * 100) / 100, fallen: c.fallen, adm: c.adm, peek: c.peek, inView: inView(c), sticks: c.edges.length, reading: !!c.reading, deg: c.e.P.map(function (_, i) { return degree(c, i); }), pts: c.e.P.map(function (q) { return { x: Math.round(q.x), y: Math.round(q.y + off()) }; }) }; });
  }

  window.homeCreatures = { spawn: spawn, hold: hold, prepare: prepare, builds: builds, adopt: adopt, addBall: addBall, step: step, draw: draw, debug: debug, setDangle: setDangle, hand: function () { return { mode: hand.c ? "held" : "", tone: hand.c ? Math.round((hand.c.e.tone === undefined ? 1 : hand.c.e.tone) * 100) / 100 : null, lock: hand.lock, ti: hand.target && hand.target.c ? hand.target.i : -1, tn: hand.target && hand.target.c ? hand.target.c.name : "" }; }, near: function (m) { return !!nearJoint(m) || !!nearBall(m) || !!nearRod(m); }, grab: grab, pointer: pointer, release: release };
})();
