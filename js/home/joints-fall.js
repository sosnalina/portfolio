(function () {
  // Landing drawing → falls; creatures walk with the scroll (home-page-spec §7.1).
  //
  // The rule above all (Hadar, 9 Dec): every motion is muscle, grip,
  // gravity, kick or collision. Nothing is pushed or pulled into place,
  // nothing slides by itself, nothing vanishes in view.
  //
  // CREATURES are PORTED from the approved v4 reference,
  // briefs/home/joints-creatures-v4.md (9 Dec): shapes, muscles, gaits,
  // think(), getting up by kicks, helping, dragging, throwing, balls joining
  // as a new limb, a hard landing breaking a part off. Hadar kept six of the
  // nine (9 Dec): 9 penguin, 6 flat worm, 5 trotter, 7 heron, 1 inchworm,
  // 4 neck. Changes in the port:
  // - World in design px (1440 × 900). Each creature is the v4 creature
  //   scaled as one unit by K: positions ×K, muscle and stick lengths are
  //   kept in v4 units and multiplied by K in the solver (c.u), so every
  //   drive() is copied unchanged.
  // - Stick look from spec §7.1: rounded bar CRE_TH thick, a joint at each
  //   end 0.6875 × thickness. Colours from the drawing, never Bill Pay green.
  // - A broken-off part keeps its stick (v4 dropped the stick, which made it
  //   vanish in view); dragging its loose end back to where it was rejoins it.
  // - At most ON_SCREEN creatures on screen; a newcomer comes in only if
  //   there is enough free floor (Hadar, 9 Dec). Otherwise it peeks in from
  //   the edge, looks, and walks out again. The share of free floor it needs
  //   is a slider in the temporary picker.
  // - A creature left far behind out of sight is moved, still out of sight,
  //   to just past the screen edge, and runs in from there (spec §7.1).
  //
  // DRAWING → CREATURES (Hadar, 9 Dec; spec §7.1 "From drawing to
  // creature"). The creatures are made of the drawing's own sticks:
  // - The drawing breaks when Bill Pay starts to show: the pieces fall one
  //   after another, each with a small sideways push from the break. In the
  //   air they pass through each other; on the floor they lie side by side.
  // - While a stick falls it changes to the length and thickness its
  //   creature needs, smoothly.
  // - In the moment of shock after landing, ends that lie on each other
  //   join (nothing further than R_JOIN apart).
  // - Then the muscles tense, which lifts a creature lying open the way an
  //   inchworm arches, and it gets up by a kick; who doesn't make it is
  //   helped. The flat worm can't fall, so it is up first.
  // Which stick becomes which part of which creature (the plan), and each
  // piece's push, are found before the fall: the fall is rehearsed off
  // screen with the same physics until the ends that must join land on
  // each other. The real fall repeats the rehearsal exactly unless the
  // visitor grabs a piece; a creature whose ends then don't meet stays
  // pieces.

  var K = 1.94; // design px per v4 px (v4 stick 46 → creature stick 89.29)
  var LAND_TH = 27.128; // landing stick thickness (spec §7.1)
  var CRE_TH = 27; // creature stick thickness (joints-movements-spec §11.2, 10 Dec; replaces 23.12)
  var JOINT_F = 0.6875; // joint diameter ÷ stick thickness (spec §7.1)
  var ON_SCREEN = 4; // creatures on screen at once, at most (Hadar, 9 Dec)
  var FALL_SPREAD = 1; // seconds from the first piece leaving to the last
  var G = 0.35 * K;
  var BREAK_V = 12.5 * K; // landing speed that breaks a part off (v4)
  var GRAB_R = 34; // pointer reach, design px
  var MORPH_T = .55; // seconds a stick takes to reach its creature size
  var R_JOIN = 12; // in the pile, ends this close join, design px
  var R_PLAN = 250; // the plan avoids ends that land further apart than this
  var SHOCK = .4; // seconds the pile lies still before the joins
  var WAKE = [.1, 1.2]; // seconds after the joins each creature's muscles start
  var TENSE = 1.2; // seconds a muscle takes to reach full strength (slow, so it rises, not leaps)
  // Drawing palette (spec §7.1). v4's sticks were greens; each v4 colour
  // slot maps to one drawing colour.
  var DARK = "#393a3d", WHITE = "#ffffff";
  var GS = ["#456efe", "#dccebc", "#fccb5a", "#f7cac9", DARK, WHITE];
  var LIMB = [WHITE, DARK, "#fccb5a", "#f7cac9", "#dccebc", "#456efe", "#e45d5a"];

  var ALL = ["9", "6", "5", "7", "1", "4"]; // Hadar's order, 9 Dec
  var params = new URLSearchParams(location.search);
  var chosen = params.get("cr") !== null ? params.get("cr").split(",").filter(function (id) { return ALL.indexOf(id) >= 0; }) : ALL.slice();
  var need = params.get("need") !== null ? Math.max(0, Math.min(90, +params.get("need"))) / 100 : 0.35;

  var cv, ctx, dpr = 1, s = 1, Wd = 1440, Hd = 900, WW = 2880, releaseX = 0;
  var cam = 0, last = 0, sv = 0, scrollDir = 1, started = false, clock = 0, acc = 0, prevT = 0, rule = 0;
  var kicks = [], ballT = 0;
  var BALLS_IN_VIEW = 4; // at least this many balls on screen (Hadar, 9 Dec)
  // Hidden for now (Hadar, 10 Dec): the balls knock the creatures over, so
  // the walk can't be checked. Kept in the code; back on in build step 6.
  var SHOW_BALLS = false;
  var plan = null, fallSeed = 1, shockAt = 0, joined = false, rehearsing = false;
  var P = [], C = [], bodies = [], crs = [], rects = [];
  var mouse = null, drag = null, flash = [];
  var seed = 11;
  function rnd() { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  function floorOf(p) { return Hd - p.r; }
  function dist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pinned(p) { return p.body && p.body.state === "pinned"; }
  function remove(arr, x) { var i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); }
  function lenOf(c) { return c.len * (c.u || 1); }

  function mkpt(x, y, r) {
    var p = { x: x, y: y, px: x, py: y, sx: x, r: r, rc: r, body: null, cr: null, owner: null, gnd: false };
    P.push(p);
    return p;
  }

  function mkbody(pts, fate, state) {
    var b = { pts: pts, state: state || "pinned", fate: fate, rel: 0 };
    pts.forEach(function (p) { p.body = b; });
    bodies.push(b);
    return b;
  }

  // ---------- The drawing ----------

  function build(noBalls) {
    var J = window.homeJoints;
    seed = 11; P = []; C = []; bodies = []; crs = []; flash = [];
    started = false; clock = 0; acc = 0; drag = null; rule = 0; shockAt = 0; joined = false;
    last = cam;
    if (!J) return;

    var at = {};
    function pointAt(x, y) {
      var k = x.toFixed(2) + "," + y.toFixed(2);
      if (!at[k]) at[k] = mkpt(x + J.dx, y + J.dy, LAND_TH / 2);
      return at[k];
    }
    var balls = [];
    J.parts.forEach(function (p) {
      if (p.t === "stick") {
        var a = pointAt(p.x1, p.y1), b = pointAt(p.x2, p.y2);
        a.col = a.col || p.j1; b.col = b.col || p.j2;
        C.push({ a: a, b: b, len: dist(a, b), L0: dist(a, b), k: 1, col: p.c, j1: p.j1, j2: p.j2, th: LAND_TH, stick: true, draw: true, id: p.id });
      } else if (!noBalls) {
        var bp = mkpt(p.x + J.dx, p.y + J.dy, J.jointR);
        bp.ball = true; bp.col = p.c;
        balls.push(bp);
      }
    });
    // Sticks that share a point fall as one piece.
    var seen = [];
    C.slice().forEach(function (c) {
      if (seen.indexOf(c) >= 0) return;
      var group = [c], i = 0, pts = [];
      seen.push(c);
      while (i < group.length) {
        var g = group[i++];
        if (pts.indexOf(g.a) < 0) pts.push(g.a);
        if (pts.indexOf(g.b) < 0) pts.push(g.b);
        C.forEach(function (o) {
          if (seen.indexOf(o) >= 0) return;
          if (o.a === g.a || o.a === g.b || o.b === g.a || o.b === g.b) { seen.push(o); group.push(o); }
        });
      }
      mkbody(pts, "piece");
    });
    balls.forEach(function (p) { mkbody([p], "ball"); });
    if (J.svg) J.svg.style.visibility = "hidden";
  }

  // The fall: one piece first, the rest one after another (Hadar, 9 Dec).
  // The order and spins come from fallSeed, so the real fall repeats the
  // rehearsal.
  function release() {
    started = true;
    // Pieces and balls each get their own order, so the pieces fall the
    // same with or without the balls (the rehearsal leaves balls out).
    function schedule(list, sd, first) {
      seed = sd;
      for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
      list.forEach(function (b, i) {
        b.rel = clock + (first && i === 0 ? 0 : .15 + (FALL_SPREAD - .15) * i / Math.max(1, list.length - 1)) + rnd() * .04;
        b.kick = kicks[bodies.indexOf(b)] || 0;
        // A small spin, so a stick tumbles as it falls instead of dropping flat.
        if (b.pts.length > 1) { var w = (rnd() < .5 ? -1 : 1) * (.5 + rnd()) * K; b.pts.forEach(function (p, k) { p.spin = k % 2 ? -w : w; }); }
      });
    }
    schedule(bodies.filter(function (b) { return b.fate === "piece"; }), fallSeed, true);
    schedule(bodies.filter(function (b) { return b.fate === "ball"; }), fallSeed + 7919, false);
    C.forEach(function (c) { if (c.draw) c.rel = c.a.body.rel; });
    if (plan && !rehearsing) C.filter(function (c) { return c.draw; }).forEach(function (c, si) { if (!plan.lt[si]) c.a.drop = c.b.drop = true; });
  }

  // ---------- Creatures (v4, scaled by K) ----------

  // Each maker builds in v4 units around (0, floor 0); finishCreature()
  // places it in the world. Bodies, muscles and drive() are v4 verbatim.
  var MAKERS = {
    "1": function (pt, con) {
      var a = pt(-40, 0, 4, "k"), m = pt(0, -28, 7, "r"), b = pt(40, 0, 4, "b");
      con(a, m, 48, 1, GS[0]); con(m, b, 48, 1, GS[3]); var mu = con(a, b, 80, .35, null);
      return { name: "1 inchworm", tem: 2.2, pts: [a, m, b], feet: [a, b], curious: 1, f: .8, drive: function (c, ph, amp) { mu.len = 80 - amp * 48 * (.5 - .5 * Math.cos(ph * 6.283)) + c.look * 1.5; } };
    },
    "4": function (pt, con) {
      var p0 = pt(-28, 0, 4, "k"), p1 = pt(0, -36, 7, "w"), p2 = pt(28, 0, 4, "k"), p3 = pt(22, -75, 7, "r");
      con(p0, p1, 46, 1, GS[3]); con(p1, p2, 46, 1, GS[2]); con(p1, p3, 44, 1, GS[1]);
      var mu = con(p0, p2, 56, .4, null), n0 = con(p3, p0, 90, .25, null), n2 = con(p3, p2, 75, .25, null);
      return { name: "4 neck", tem: 2.4, pts: [p0, p1, p2, p3], feet: [p0, p2], curious: 1, f: 1, face: 1, drive: function (c, ph, amp) { var a = ph * 6.283; mu.len = 56 + amp * 20 * Math.sin(a); c.face += (c.dir - c.face) * .04; var t = (c.face + 1) / 2, bob = amp * 3 * Math.sin(2 * a) + c.look; n2.len = 90 - 15 * t + bob; n0.len = 75 + 15 * t - bob; } };
    },
    "5": function (pt, con) {
      var rf = pt(-30, 0, 4, "k"), A = pt(-22, -32, 6, "y"), H = pt(20, -32, 7, "w"), ff = pt(28, 0, 4, "k"), hd = pt(40, -56, 6, "r");
      function hy(p, q) { return Math.hypot(q.x - p.x, q.y - p.y); }
      con(A, H, 42, 1, GS[1]); con(A, rf, 33, 1, GS[3]); con(H, ff, 33, 1, GS[0]); con(H, hd, 31, 1, GS[2]);
      con(A, ff, hy(A, ff), .3, null); con(H, rf, hy(H, rf), .3, null);
      var nk = con(hd, A, hy(hd, A), .5, null), nk0 = nk.len; con(hd, rf, hy(hd, rf), .25, null); var mu = con(rf, ff, 58, .4, null);
      return { name: "5 trotter", tem: 2.6, pts: [rf, A, H, ff, hd], feet: [rf, ff], curious: 1, f: 1.25, drive: function (c, ph, amp) { var a = ph * 6.283; mu.len = 58 + amp * 16 * Math.sin(a) + c.look; nk.len = nk0 + amp * 3 * Math.sin(2 * a); } };
    },
    "6": function (pt, con) {
      var a = pt(-40, 0, 4, "y"), m = pt(0, -3, 6, "w"), b = pt(40, 0, 4, "b");
      con(a, m, 40, 1, "#e45d5a"); con(m, b, 40, 1, "#dccebc"); var mu = con(a, b, 79, .3, null);
      return { name: "6 flat worm", tem: 1.4, flat: 1, pts: [a, m, b], feet: [a, b], curious: 1, f: .6, drive: function (c, ph, amp) { mu.len = 79 * (1 - .22 * amp * (.5 - .5 * Math.cos(ph * 6.283))) + c.look; } };
    },
    "7": function (pt, con) {
      var f1 = pt(-22, 0, 4, "k"), f2 = pt(22, 0, 4, "k"), h = pt(0, -48, 7, "w"), hd = pt(22, -72, 6, "r");
      con(f1, h, 52, 1, GS[0]); con(f2, h, 52, 1, GS[2]); con(h, hd, 33, 1, GS[1]); con(hd, f2, Math.hypot(hd.x - f2.x, hd.y - f2.y), .12, null); var mu = con(f1, f2, 44, .4, null);
      return { name: "7 heron", tem: 1.5, pts: [f1, f2, h, hd], feet: [f1, f2], shy: 1, f: .32, drive: function (c, ph, amp) {
        var u = ph % 1, v;
        if (u < .3) v = u / .3; else if (u < .5) v = 1; else if (u < .8) v = 1 - (u - .5) / .3; else v = 0;
        v = v * v * (3 - 2 * v);
        mu.len = 44 * (1 + amp * .5 * (2 * v - 1)) + c.look;
      } };
    },
    "9": function (pt, con) {
      var f1 = pt(-17, 0, 4, "k"), f2 = pt(17, 0, 4, "k"), h = pt(0, -16, 6, "w"), hd = pt(0, -52, 8, "k");
      con(f1, h, 23.3, 1, GS[1]); con(f2, h, 23.3, 1, GS[1]); con(h, hd, 36, 1, GS[2]);
      var n1 = con(hd, f1, 54.7, .5, null), n2 = con(hd, f2, 54.7, .5, null), mu = con(f1, f2, 34, .5, null);
      return { name: "9 penguin", tem: 1.6, pts: [f1, f2, h, hd], feet: [f1, f2], curious: 1, f: 1.5, drive: function (c, ph, amp) { var a = ph * 6.283, w = amp * 4 * Math.sin(a); n1.len = 54.7 + w + c.look * .3; n2.len = 54.7 - w - c.look * .3; mu.len = 34 + amp * 6 * Math.sin(a + 1.57); } };
    }
  };

  // A joint the same colour as its stick would disappear: show it dark
  // (white on a dark stick).
  function jointCol(j, stick) { return j.toLowerCase() !== stick.toLowerCase() ? j : (stick.toLowerCase() === DARK ? WHITE : DARK); }

  // A creature's shape, from its maker: its points and its sticks (point
  // indexes and length in v4 units). Muscles are left out.
  function shape(id) {
    var n = 0, sticks = [];
    MAKERS[id](function (x, y) { return { x: x, y: y, i: n++ }; }, function (a, b, len, k, col) { if (col) sticks.push({ a: a.i, b: b.i, len: len, dir: Math.abs(b.x - a.x) < 1 ? 0 : b.x > a.x ? 1 : -1 }); return { len: len }; });
    return { id: id, n: n, sticks: sticks };
  }

  // The end of a drawing stick: e is "a" or "b".
  function endOf(ref) { return C[ref[0]][ref[1]]; }

  // Turn one planned creature's pile pieces into the creature. Its sticks
  // are the drawing's own (they keep their colours); its muscles are new
  // and start slack: they tense at its wake time.
  function form(t) {
    var real = t.pts.map(function (list) {
      var q = endOf(list[0]);
      return list.every(function (ref) { return endOf(ref) === q; }) ? q : null;
    });
    if (real.some(function (q) { return !q; })) return false;
    var tmp = [], made = [];
    function pt(x, y, r, j) { var p = { x: x, y: y, r0: r, i: tmp.length }; tmp.push(p); return p; }
    function con(a, b, len, k, col) { var c = { a: a, b: b, len: len, k: k, u: K, th: CRE_TH, stick: !!col }; made.push(c); return c; }
    var o = MAKERS[t.id](pt, con);
    made.forEach(function (c) {
      var a = real[c.a.i], b = real[c.b.i];
      if (c.stick) {
        var d = C.filter(function (k) { return k.draw && ((k.a === a && k.b === b) || (k.a === b && k.b === a)); })[0];
        d.len = c.len; d.u = K; d.th = CRE_TH; d.Lt = null;
      } else { c.a = a; c.b = b; c.k0 = c.k; c.k = 0; C.push(c); }
    });
    var old = [];
    real.forEach(function (q) { if (q.body && old.indexOf(q.body) < 0) old.push(q.body); });
    old.forEach(function (bd) { remove(bodies, bd); });
    o.pts = o.pts.map(function (p) { return real[p.i]; });
    o.feet = o.feet.map(function (p) { return real[p.i]; });
    tmp.forEach(function (p) { var q = real[p.i]; q.rc = p.r0 * K; q.r = CRE_TH / 2; q.spin = 0; });
    o.body = mkbody(o.pts.slice(), "creature", "creature");
    o.id = t.id;
    o.muscles = made.filter(function (c) { return !c.stick; });
    var cx = o.pts.reduce(function (s2, p) { return s2 + p.x; }, 0) / o.pts.length;
    Object.assign(o, { dir: rnd() < .5 ? 1 : -1, state: "pause", t: 1 + rnd() * 2, ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1, hurry: .75 + rnd() * .5, hur: 0, sep: 0, bk: 0, cx: cx, downT: 0, lowT: 0, rock: 0, help: null, helper: null, thrown: 0,
      adm: false, side: 1, retry: 1, peek: 0, peekT: 0, admT: 0, slot: 0,
      wake: clock + t.wake });
    o.feet.forEach(function (f) { f.owner = o; });
    o.pts.forEach(function (p) { p.cr = o; });
    crs.push(o);
    admit(o);
    return true;
  }


  // ---------- Bank creatures (joints-movements-spec §11) ----------
  // TEMPORARY (Hadar, 10 Dec): the three bank shapes are born straight on
  // the floor, without the drawing and the fall, so their behaviour can be
  // played with on the canvas. The birth from the drawing replaces
  // spawnBank() later; bankCreature() and its muscles stay.
  var BANK_DIRECT = true;
  var JB = window.homeJointsBody;

  // The sandbox engine runs the creature (spec, Unresolved, 10 Dec): its
  // points live in c.eng (sandbox units; x is page x, y is shifted so the
  // sandbox floor sits on the page floor). c.pts are copies for drawing and
  // for think(); the shared solver below never moves them.
  function floorOff() { return Hd - JB.FLOOR; }

  // Mocks near the creature, in the engine's units.
  function surfaces(c) {
    var off = floorOff(), e = spanOf(c), out = [];
    rects.forEach(function (M) { if (M.x + M.w > e.lo - 200 && M.x < e.hi + 200) out.push({ x: M.x, y: M.y - off, w: M.w, h: M.h }); });
    return out;
  }

  // One frame (1/60 s) is two sandbox steps (1/120 s each, as in the sandbox).
  function engineDrive(c, ph, amp) {
    var e = c.eng, off = floorOff(), ph0 = c.ph0 === undefined ? ph : c.ph0, R = surfaces(c);
    var k = c.look ? Object.assign({}, c.ch, { look: c.ch.look + c.look }) : c.ch;
    c.ph0 = ph; e.dir = c.dir; e.wdir = c.wdir;
    for (var i = 1; i <= 2; i++) JB.live(e, k, ph0 + (ph - ph0) * i / 2, amp, 1 / 120, R);
    syncPts(c);
  }

  function syncPts(c) {
    var off = floorOff();
    c.eng.P.forEach(function (q, i) { var p = c.pts[i]; p.px = p.x; p.py = p.y; p.x = q.x; p.y = q.y + off; p.gnd = q.y >= q.s - 1.5; });
  }

  // Bodies are solid (spec §9.1): two creatures' sticks can't pass through
  // each other. A contact pushes the two apart, the lighter one (fewer
  // joints) more. It only separates them; it adds no speed. The touch rules
  // keep this rare; it is what holds when a step lands before the turn.
  function collideEngines() {
    var E = crs.filter(function (c) { return c.eng && clock >= c.wake; });
    for (var i = 0; i < E.length; i++) for (var j = i + 1; j < E.length; j++) {
      var A = E[i], B = E[j], ea = spanOf(A), eb = spanOf(B);
      if (ea.hi < eb.lo || eb.hi < ea.lo) continue;
      var PA = A.eng.P, PB = B.eng.P, na = PA.length, nb = PB.length, fa = nb / (na + nb), fb = na / (na + nb), hit = false, R = JB.T;
      A.eng.sticks.forEach(function (sa) {
        B.eng.sticks.forEach(function (sb) {
          var a1 = PA[sa.a], a2 = PA[sa.b], b1 = PB[sb.a], b2 = PB[sb.b];
          var st = closest(a1, a2, b1, b2), s1 = st[0], t1 = st[1];
          var ax = lerp(a1.x, a2.x, s1), ay = lerp(a1.y, a2.y, s1), bx = lerp(b1.x, b2.x, t1), by = lerp(b1.y, b2.y, t1);
          var dx = bx - ax, dy = by - ay, dd = Math.hypot(dx, dy);
          if (dd >= R) return;
          // Sideways only: a body is pushed back, never lifted onto the other
          // (spec §9.1: nothing climbs onto anything).
          var sx = Math.abs(dx) > 1e-4 ? Math.sign(dx) : (B.cx >= A.cx ? 1 : -1);
          var nx = sx * (R - dd), ny = 0;
          [[a1, 1 - s1], [a2, s1]].forEach(function (q) { q[0].x -= nx * q[1] * fa; q[0].px -= nx * q[1] * fa; q[0].y -= ny * q[1] * fa; q[0].py -= ny * q[1] * fa; });
          [[b1, 1 - t1], [b2, t1]].forEach(function (q) { q[0].x += nx * q[1] * fb; q[0].px += nx * q[1] * fb; q[0].y += ny * q[1] * fb; q[0].py += ny * q[1] * fb; });
          hit = true;
        });
      });
      if (!hit) continue;
      [PA, PB].forEach(function (PP) { PP.forEach(function (q) { if (q.y > q.s) q.y = q.s; }); });
      syncPts(A); syncPts(B);
    }
  }

  // Moves the creature unseen (bringNear): its engine points move with it.
  function shiftCreature(c, dx) {
    if (c.eng) c.eng.P.forEach(function (q) { q.x += dx; q.px += dx; });
    c.pts.forEach(function (p) { p.x += dx; p.px += dx; p.sx += dx; });
    c.cx += dx;
  }

  function bankCreature(bi, x) {
    var b = JB.BANK[bi], ch = JB.character(bi + 1), r = JB.engine(b, ch);
    if (r.still) return;
    var e = r.w, off = floorOff(), cx0 = e.P.reduce(function (a, q) { return a + q.x; }, 0) / e.P.length;
    e.P.forEach(function (q) { q.x += x - cx0; q.px = q.x; q.py = q.y; });
    // Plain points, not in P: only the engine moves them.
    var pts = e.P.map(function (q, i) { return { x: q.x, y: q.y + off, px: q.x, py: q.y + off, sx: q.x, r: CRE_TH / 2, rc: 4 * K, col: GS[(bi * 2 + i) % GS.length], body: null, cr: null, owner: null, gnd: true }; });
    r.edges.forEach(function (ed, i) {
      var col = LIMB[(bi * 3 + i) % LIMB.length];
      C.push({ a: pts[ed.a], b: pts[ed.b], len: JB.L, k: 0, eng: true, col: col, th: CRE_TH, stick: true, j1: jointCol(pts[ed.a].col, col), j2: jointCol(pts[ed.b].col, col) });
    });
    // tem: the most it speeds up, ×1.3 (spec §9: ×1.6 knocked a body over).
    var o = { name: b.name, idx: bi, size: r.edges.length, tem: 1.3, f: ch.tempo, curious: 1, ch: ch, eng: e, pts: pts, muscles: [], drive: engineDrive,
      feet: Array.from(e.feetSet).map(function (i) { return pts[i]; }), flat: e.lying ? 1 : 0, coin: rnd() };
    o.body = mkbody(pts.slice(), "creature", "creature");
    Object.assign(o, { dir: rnd() < .5 ? 1 : -1, state: "pause", t: 1 + rnd() * 2, ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1, hurry: .75 + rnd() * .5, hur: 0, sep: 0, bk: 0, cx: x, downT: 0, lowT: 0, rock: 0, help: null, helper: null, thrown: 0,
      adm: false, side: 1, retry: 1, peek: 0, peekT: 0, admT: 0, slot: 0, stood: true, wake: clock + .1, turnT: -9, turnDir: 0, fastT: -9 });
    o.wdir = o.dir;
    pts.forEach(function (p) { p.cr = o; });
    crs.push(o);
    admit(o);
  }

  function hideBody(b) {
    b.pts.forEach(function (p) { remove(P, p); });
    C = C.filter(function (k) { return b.pts.indexOf(k.a) < 0 && b.pts.indexOf(k.b) < 0; });
    remove(bodies, b);
  }

  function spawnBank() {
    started = true; joined = true;
    // The drawing's pieces are not used: they go. The balls fall, or are
    // hidden (SHOW_BALLS).
    bodies.slice().forEach(function (b) {
      if (b.fate === "ball") { if (SHOW_BALLS) { b.state = "fall"; b.rel = clock; } else hideBody(b); return; }
      if (b.fate === "piece") hideBody(b);
    });
    [.3, .5, .7].forEach(function (f, i) { bankCreature(i, cam + Wd * f); });
  }

  // ---------- The plan: which stick becomes which creature part ----------

  // Ends of the drawing sticks where they lie: end k of stick si is
  // E[si][k] = { x, y, p } (p: the point, shared by a hinge).
  function ends() {
    return C.filter(function (c) { return c.draw; }).map(function (c) {
      return [{ x: c.a.x, y: c.a.y, p: c.a }, { x: c.b.x, y: c.b.y, p: c.b }];
    });
  }

  // Search an assignment of drawing sticks to creature sticks that joins
  // only ends lying close (spread), keeps hinges whole and changes lengths
  // as little as it can. Annealing over swaps and flips, a few restarts.
  function assign(E, L) {
    var T = chosen.map(shape), S = [];
    T.forEach(function (t, ti) { t.sticks.forEach(function (st) { S.push({ t: ti, a: st.a, b: st.b, L: st.len * K, dir: st.dir }); }); });
    var m = E.length, n = S.length;
    if (m < n) return null;
    // Hinges: pairs of (stick, end) on one point.
    var hinges = [];
    for (var i = 0; i < m; i++) for (var j = i + 1; j < m; j++) for (var e1 = 0; e1 < 2; e1++) for (var e2 = 0; e2 < 2; e2++)
      if (E[i][e1].p === E[j][e2].p) hinges.push([i, e1, j, e2]);
    // Where an end will lie once its stick has its new length: a hinged
    // stick grows from its hinge, a loose one from its middle.
    var hingeEnd = E.map(function (en, i) { return hinges.some(function (h) { return (h[0] === i && h[1] === 0) || (h[2] === i && h[3] === 0); }) ? 0 : hinges.some(function (h) { return (h[0] === i && h[1] === 1) || (h[2] === i && h[3] === 1); }) ? 1 : -1; });
    function endAt(si, e, Lt) {
      var A = E[si][0], B = E[si][1], d = Math.hypot(B.x - A.x, B.y - A.y) || 1, ux = (B.x - A.x) / d, uy = (B.y - A.y) / d, h = hingeEnd[si];
      if (h === e) return E[si][e];
      var ox, oy, sg = e === 0 ? -1 : 1, len;
      if (h < 0) { ox = (A.x + B.x) / 2; oy = (A.y + B.y) / 2; len = Lt / 2; } else { ox = E[si][h].x; oy = E[si][h].y; len = Lt; }
      return { x: ox + sg * ux * len, y: oy + sg * uy * len, p: E[si][e].p };
    }
    var slot = [], flip = [];
    function key(si, e) { var sl = S[slot[si]]; var w = (e === 0) !== !!flip[si] ? sl.a : sl.b; return sl.t * 16 + w; }
    function cost(out) {
      var g = {}, c = 0, worst = 0;
      for (var si = 0; si < m; si++) {
        if (slot[si] < 0) continue;
        var r = L[si] / S[slot[si]].L, lr = Math.log(r);
        c += 220 * lr * lr * (r < 1 ? 1 : 1.6);
        for (var e = 0; e < 2; e++) { var k = key(si, e); (g[k] = g[k] || []).push(endAt(si, e, S[slot[si]].L)); }
      }
      // Lying flat, each creature should lie open: every stick pointing the
      // way it points when standing (or all mirrored). From there its
      // muscles lift it, like an inchworm arching.
      var dirs = {};
      for (var sj = 0; sj < m; sj++) {
        if (slot[sj] < 0 || !S[slot[sj]].dir) continue;
        var ea = endAt(sj, flip[sj] ? 1 : 0, S[slot[sj]].L), eb = endAt(sj, flip[sj] ? 0 : 1, S[slot[sj]].L);
        var dd2 = dirs[S[slot[sj]].t] = dirs[S[slot[sj]].t] || [0, 0];
        if ((eb.x > ea.x ? 1 : -1) === S[slot[sj]].dir) dd2[0]++; else dd2[1]++;
      }
      for (var tk in dirs) c += 700 * Math.min(dirs[tk][0], dirs[tk][1]);
      // Creatures lie apart, so they don't rise inside each other.
      var span = {};
      for (var sk = 0; sk < m; sk++) {
        if (slot[sk] < 0) continue;
        var tt2 = S[slot[sk]].t, e0 = endAt(sk, 0, S[slot[sk]].L), e1 = endAt(sk, 1, S[slot[sk]].L);
        var sp = span[tt2] = span[tt2] || [1e9, -1e9];
        sp[0] = Math.min(sp[0], e0.x, e1.x); sp[1] = Math.max(sp[1], e0.x, e1.x);
      }
      var ks = Object.keys(span);
      for (var x1 = 0; x1 < ks.length; x1++) for (var x2 = x1 + 1; x2 < ks.length; x2++) {
        var A2 = span[ks[x1]], B2 = span[ks[x2]], ov = Math.min(A2[1], B2[1]) - Math.max(A2[0], B2[0]);
        if (ov > 0) c += ov * 3;
      }
      for (var k2 in g) {
        var list = g[k2], d = 0;
        for (var x = 0; x < list.length; x++) for (var y = x + 1; y < list.length; y++) if (list[x].p !== list[y].p) d = Math.max(d, Math.hypot(list[x].x - list[y].x, list[x].y - list[y].y));
        worst = Math.max(worst, d);
        c += d * d / 60 + (d > R_PLAN ? 400 + 40 * (d - R_PLAN) : 0);
      }
      hinges.forEach(function (h) {
        var u1 = slot[h[0]] >= 0, u2 = slot[h[2]] >= 0;
        if (u1 !== u2) c += 1e5; else if (u1 && key(h[0], h[1]) !== key(h[2], h[3])) c += 1e5;
      });
      if (out) out.worst = worst;
      return c;
    }
    var best = null, bestC = 1e18;
    for (var restart = 0; restart < 8; restart++) {
      var ids = []; for (var q = 0; q < m; q++) ids.push(q < n ? q : -1);
      for (var q2 = m - 1; q2 > 0; q2--) { var r2 = Math.floor(rnd() * (q2 + 1)); var tt = ids[q2]; ids[q2] = ids[r2]; ids[r2] = tt; }
      slot = ids; flip = ids.map(function () { return rnd() < .5 ? 1 : 0; });
      var cur = cost(), temp = 400;
      for (var it = 0; it < 4000; it++) {
        var a1 = Math.floor(rnd() * m), mv = rnd(), b1 = 0, keep;
        if (mv < .65) { b1 = Math.floor(rnd() * m); keep = [slot[a1], slot[b1], flip[a1], flip[b1]]; slot[a1] = keep[1]; slot[b1] = keep[0]; if (rnd() < .5) flip[a1] ^= 1; }
        else { keep = [slot[a1], slot[a1], flip[a1], flip[a1]]; flip[a1] ^= 1; b1 = a1; }
        var nc = cost();
        if (nc <= cur || rnd() < Math.exp((cur - nc) / temp)) cur = nc;
        else { slot[a1] = keep[0]; slot[b1] = keep[1]; flip[a1] = keep[2]; flip[b1] = keep[3]; }
        temp *= .9982;
      }
      if (cur < bestC) { bestC = cur; best = { slot: slot.slice(), flip: flip.slice() }; }
    }
    slot = best.slot; flip = best.flip;
    var info = {}; cost(info);
    // Per creature: each of its points is the list of drawing ends that
    // must become that one point.
    var plan2 = T.map(function (t) { var pts = []; for (var i2 = 0; i2 < t.n; i2++) pts.push([]); return { id: t.id, pts: pts, wake: 0 }; });
    for (var si = 0; si < m; si++) {
      if (slot[si] < 0) continue;
      var sl = S[slot[si]], ea = flip[si] ? "b" : "a", eb = flip[si] ? "a" : "b";
      plan2[sl.t].pts[sl.a].push([si, ea]); plan2[sl.t].pts[sl.b].push([si, eb]);
    }
    return { tmpls: plan2, lt: slot.map(function (v) { return v < 0 ? null : S[v].L; }), worst: info.worst, cost: bestC };
  }

  // Two ends become one joint, half way between them (they lie within
  // R_JOIN of each other, so nothing visibly travels).
  function merge(p, q) {
    if (p === q) return;
    var w = .5;
    p.x = lerp(p.x, q.x, w); p.y = lerp(p.y, q.y, w); p.px = lerp(p.px, q.px, w); p.py = lerp(p.py, q.py, w);
    p.r = Math.max(p.r, q.r);
    C.forEach(function (c) { if (c.a === q) c.a = p; if (c.b === q) c.b = p; });
    remove(P, q);
    var A = p.body, B = q.body;
    if (B && A !== B) {
      B.pts.forEach(function (x) { if (x !== q && A.pts.indexOf(x) < 0) { A.pts.push(x); x.body = A; } });
      if (B.state === "ground") A.state = "ground";
      remove(bodies, B);
    } else if (A) remove(A.pts, q);
  }

  // Ends of one planned joint that come within reach join.
  function snapNear(reach) {
    if (!plan) return;
    plan.tmpls.forEach(function (t) {
      t.pts.forEach(function (list) {
        for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
          var a = endOf(list[i]), b = endOf(list[j]);
          if (a !== b && dist(a, b) <= reach) merge(a, b);
        }
      });
    });
  }

  // The moment of shock: every planned joint whose ends lie close joins.
  // True when every creature has all its joints.
  function joinAll() {
    snapNear(R_JOIN);
    return plan.tmpls.every(function (t) { return t.pts.every(function (list) { return list.every(function (ref) { return endOf(ref) === endOf(list[0]); }); }); });
  }

  // Rehearse the fall off screen with the same physics: nothing drawn, no
  // creatures, the visitor's scroll and hand ignored. Returns where the
  // stick ends lie once the pile is still. Pieces don't touch each other
  // before the joins, so each one's fall depends only on its own start.
  function rehearse(p0) {
    // Balls touch no piece, so the rehearsal leaves them out.
    build(true);
    plan = p0;
    if (plan) applyTargets();
    rehearsing = true;
    var saveDrag = drag; drag = null;
    release();
    for (var i = 0; i < 60 * 8 && !(shockAt && clock >= shockAt); i++) physics();
    var out = { E: ends() };
    rehearsing = false; drag = saveDrag;
    return out;
  }

  function applyTargets() {
    var D = C.filter(function (c) { return c.draw; });
    plan.lt.forEach(function (L, si) { if (D[si]) D[si].Lt = L; });
  }

  // Before the fall: plan which stick becomes what, then find for each
  // piece the small sideways push it gets as the drawing breaks, so that
  // the ends that must join land on each other. One piece of each creature
  // gets no push; the others land against it. If a fall order doesn't
  // settle, the next one is tried.
  function attempt(fs) {
    fallSeed = fs; plan = null; kicks = [];
    var r0 = rehearse(null), D = C.filter(function (c) { return c.draw; });
    var L = D.map(function (c) { return c.L0; }), bodyOf = D.map(function (c) { return bodies.indexOf(c.a.body); });
    seed = 1000 + fs;
    var pl = assign(r0.E, L), worst = 1e9, hist = {};
    if (!pl) return null;
    for (var it = 0; it < 8; it++) {
      var r = rehearse(pl), err = {};
      worst = 0;
      pl.tmpls.forEach(function (t) {
        // Its pieces, joined one by one starting from the biggest.
        var mine = [];
        t.pts.forEach(function (list) { list.forEach(function (ref) { if (mine.indexOf(bodyOf[ref[0]]) < 0) mine.push(bodyOf[ref[0]]); }); });
        var size = function (bi) { return bodyOf.filter(function (x) { return x === bi; }).length; };
        mine.sort(function (x, y) { return size(y) - size(x); });
        var placed = [mine[0]], grew = true;
        function at(ref) { return r.E[ref[0]][ref[1] === "a" ? 0 : 1]; }
        while (grew) {
          grew = false;
          t.pts.forEach(function (list) {
            var anchor = null;
            list.forEach(function (ref) { if (!anchor && placed.indexOf(bodyOf[ref[0]]) >= 0) anchor = at(ref); });
            if (!anchor) return;
            list.forEach(function (ref) {
              var e = at(ref), bi = bodyOf[ref[0]];
              worst = Math.max(worst, Math.hypot(e.x - anchor.x, e.y - anchor.y));
              if (placed.indexOf(bi) >= 0) return;
              err[bi] = anchor.x - e.x; placed.push(bi); grew = true;
            });
          });
        }
      });
      if (worst < 2) break;
      // Secant step per piece: where it lands against how hard it's pushed.
      Object.keys(err).forEach(function (bi) {
        var h = hist[bi] = hist[bi] || { slope: 48 }, v = kicks[bi] || 0, x = -err[bi];
        if (h.v !== undefined && Math.abs(v - h.v) > 1e-4) h.slope = Math.max(10, Math.min(200, (x - h.x) / (v - h.v)));
        h.v = v; h.x = x;
        kicks[bi] = v + err[bi] / h.slope;
      });
    }
    return { pl: pl, worst: worst, kicks: kicks.slice(), fs: fs };
  }

  function prepare() {
    var best = null;
    for (var fs = 1; fs <= 5; fs++) {
      var a2 = attempt(fs);
      if (a2 && (!best || a2.worst < best.worst)) best = a2;
      if (best && best.worst < 2) break;
    }
    kicks = best ? best.kicks : []; fallSeed = best ? best.fs : 1;
    build();
    plan = best && best.pl;
    if (plan) {
      seed = 77;
      plan.tmpls.forEach(function (t) { t.wake = WAKE[0] + rnd() * (WAKE[1] - WAKE[0]); });
      // The flat worm can't fall, so it wakes first and helps (Hadar, 9 Dec).
      plan.tmpls.forEach(function (t) { if (t.id === "6") t.wake = WAKE[0]; });
      applyTargets();
    }
  }

  function spanOf(c) { var lo = 1e9, hi = -1e9; c.pts.forEach(function (p) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); }); return { lo: lo - CRE_TH / 2, hi: hi + CRE_TH / 2 }; }
  function inView(c) { return c.cx > cam && c.cx < cam + Wd; }

  // ---------- How many on screen (Hadar, 9 Dec) ----------

  // Share of the visible floor nothing stands or lies on. Creatures count
  // only once let in (the others are on their way out).
  function freeFloor(skip) {
    var iv = [], pad = 20 * K, L = cam, R = cam + Wd;
    var far = 0;
    crs.forEach(function (c) { if (c === skip) return; var e = spanOf(c); if (!c.adm) return; if (inView(c)) iv.push([e.lo - pad, e.hi + pad]); else if (arriving(c)) far += e.hi - e.lo + 2 * pad; });
    bodies.forEach(function (b) {
      if (b.fate !== "piece" && b.fate !== "part" && b.fate !== "ball") return;
      if (b.state === "pinned" || !b.pts.some(function (p) { return p.gnd; })) return;
      var lo = 1e9, hi = -1e9; b.pts.forEach(function (p) { lo = Math.min(lo, p.x - p.r); hi = Math.max(hi, p.x + p.r); });
      iv.push([lo, hi]);
    });
    iv = iv.map(function (v) { return [Math.max(L, v[0]), Math.min(R, v[1])]; }).filter(function (v) { return v[1] > v[0]; }).sort(function (a, b) { return a[0] - b[0]; });
    var occ = 0, cur = null;
    iv.forEach(function (v) { if (!cur || v[0] > cur[1]) { if (cur) occ += cur[1] - cur[0]; cur = v.slice(); } else cur[1] = Math.max(cur[1], v[1]); });
    if (cur) occ += cur[1] - cur[0];
    return 1 - (occ + far) / Wd;
  }

  // Let in and on screen, or let in a moment ago and still walking in.
  function arriving(o) { return !inView(o) && clock - o.admT < 4; }
  function onScreen(skip) { return crs.filter(function (o) { return o !== skip && o.adm && (inView(o) || arriving(o)); }); }

  function room(c) {
    if (onScreen(c).length >= ON_SCREEN) return false;
    var e = spanOf(c);
    return freeFloor(c) - (e.hi - e.lo + 40 * K) / Wd >= need;
  }

  var SLOTS = [-.3, -.1, .1, .3];
  // Each creature let in has a place on screen to walk to. Places follow the
  // creatures' order on the floor, left to right, so no one's place lies
  // beyond another creature: bodies are solid and can't pass (spec §9.1).
  // (v4 gave the first one in the rightmost place, so the leftmost creature
  // walked through the others to reach it: QA 10 Dec, clutter.) Of the ways
  // to keep the order, the one that walks least; on a tie, the first one
  // tried (fixed order), so it never flips.
  function assignSlots() {
    var on = crs.filter(function (o) { return o.adm; }).sort(function (a, b) { return a.cx - b.cx || a.idx - b.idx; });
    var S = SLOTS.map(function (v) { return v * Wd; }), n = Math.min(on.length, S.length), best = null, bc = 1e18;
    (function pick(from, chosen) {
      if (chosen.length === n) {
        var cost = 0; chosen.forEach(function (si, k) { cost += Math.abs(cam + Wd / 2 + S[si] - on[k].cx); });
        if (cost < bc) { bc = cost; best = chosen.slice(); }
        return;
      }
      for (var i = from; i <= S.length - (n - chosen.length); i++) { chosen.push(i); pick(i + 1, chosen); chosen.pop(); }
    })(0, []);
    on.forEach(function (o, k) { o.slot = best && k < n ? S[best[k]] : 0; });
  }
  function admit(c) {
    c.adm = true; c.admT = clock; c.peek = 0;
    assignSlots();
  }

  function leave(c) {
    c.adm = false; c.peek = 0;
    assignSlots();
    c.side = c.cx > cam + Wd / 2 ? 1 : -1;
    c.retry = 6 + rnd() * 4;
  }

  // Twice a second: too many on screen, or too little floor left → the
  // last one to come in walks out again.
  function crowd() {
    assignSlots();
    var on = onScreen(null).filter(function (o) { return o.pts.indexOf(drag) < 0 && !o.down && !o.air && !o.help; });
    on.sort(function (a, b) { return a.admT - b.admT; });
    var all = onScreen(null).length;
    if (on.length && (all > ON_SCREEN || (all > 1 && freeFloor(null) < need - .1))) leave(on[on.length - 1]);
  }

  // Out of sight both before and after: move it to just past the edge it
  // is heading for, so it runs in from there (unseen, spec §7.1).
  function bringNear(c, toRight) {
    var e = spanOf(c), half = (e.hi - e.lo) / 2;
    if (e.hi > cam && e.lo < cam + Wd) return;
    var goal = toRight ? cam + Wd + half + 30 * K : cam - half - 30 * K, shift = goal - c.cx;
    if (Math.abs(shift) < 40 * K) return;
    shiftCreature(c, shift);
  }

  // ---------- Pointer (v4) ----------

  function near(m) {
    var best = null, bd = GRAB_R;
    P.forEach(function (p) { if (pinned(p) || p.drop) return; var dd = dist(p, m); if (dd < bd) { bd = dd; best = p; } });
    return best;
  }
  function target(b) {
    var best = null, bd = 30 * K;
    P.forEach(function (p) { if (p === b || !p.cr) return; var dd = dist(p, b); if (dd < bd) { bd = dd; best = p; } });
    return best;
  }

  function drop() {
    var b = drag; drag = null;
    document.documentElement.removeAttribute("data-joints-cursor");
    if (!b) return;
    if (b.cr) { b.cr.thrown = clock + 1.5; if (!b.cr.adm && inView(b.cr)) admit(b.cr); return; }
    // A broken-off part: its loose end back where it was → it rejoins.
    var pb = b.body;
    if (pb && pb.fate === "part") {
      if (dist(pb.end, pb.anchor) < 30 * K) rejoin(pb);
      return;
    }
    if (!b.ball) return;
    var p = target(b);
    if (!p) return;
    var c = p.cr;
    var L = Math.max(32, Math.min(50, dist(b, p) / K));
    var col = LIMB[C.length % LIMB.length];
    if (col === b.col) col = LIMB[(C.length + 1) % LIMB.length];
    C.push({ a: p, b: b, len: L, k: 1, u: K, col: col, th: CRE_TH, stick: true, j1: jointCol(p.col, col), j2: jointCol(b.col, col) });
    remove(bodies, b.body);
    b.ball = false; b.cr = c; b.body = c.body; b.r = CRE_TH / 2; b.rc = 4 * K;
    c.pts.push(b); c.body.pts.push(b);
    if (c.rebuild) c.rebuild();
    flash.push({ p: b, t: 1 });
  }

  // A hard landing breaks a limb off: the stick and its outer joint come
  // away whole from the joint it hung on.
  function breakOff(p) {
    var c = p.cr;
    if (!c || c.pts.length < 3 || c.bk > 0) return;
    var own = C.filter(function (k) { return k.col && (k.a === p || k.b === p); });
    if (own.length !== 1) return;
    var s0 = own[0], q = s0.a === p ? s0.b : s0.a;
    if (C.filter(function (k) { return k.col && (k.a === q || k.b === q); }).length < 2) return;
    c.bk = 1.2;
    var mus = C.filter(function (k) { return !k.col && (k.a === p || k.b === p); });
    mus.forEach(function (k) { remove(C, k); });
    var q2 = mkpt(q.x, q.y, CRE_TH / 2); q2.px = q.px; q2.py = q.py; q2.rc = 4 * K; q2.col = q.col;
    if (s0.a === q) s0.a = q2; else s0.b = q2;
    var wasFoot = c.feet.indexOf(p) >= 0;
    if (wasFoot) { remove(c.feet, p); p.owner = null; }
    remove(c.pts, p); remove(c.body.pts, p); p.cr = null;
    var piece = mkbody([p, q2], "part", "ground");
    piece.home = c; piece.anchor = q; piece.end = q2; piece.stick = s0; piece.mus = mus; piece.p = p; piece.wasFoot = wasFoot;
    // The impact throws it a little (v4).
    p.py = p.y + 5 * K; p.px = p.x - (rnd() - .5) * 8 * K;
    if (c.rebuild) c.rebuild();
    flash.push({ p: q2, t: 1 });
  }

  function rejoin(pb) {
    var c = pb.home;
    if (crs.indexOf(c) < 0 || c.pts.indexOf(pb.anchor) < 0) return;
    var s0 = pb.stick;
    if (s0.a === pb.end) s0.a = pb.anchor; else s0.b = pb.anchor;
    remove(P, pb.end); remove(bodies, pb);
    if (!c.rebuild) C.push.apply(C, pb.mus);
    var p = pb.p;
    p.cr = c; p.body = c.body; c.pts.push(p); c.body.pts.push(p);
    if (pb.wasFoot) { c.feet.push(p); p.owner = c; }
    if (c.rebuild) c.rebuild();
    flash.push({ p: pb.anchor, t: 1 });
  }

  // ---------- Balls on screen (Hadar, 9 Dec) ----------

  // Fewer than BALLS_IN_VIEW balls on screen: one left behind, out of
  // sight, is kicked in from the edge behind the visitor. Out of sight it
  // is first moved to just past that edge (as with creatures, spec §7.1);
  // in sight it only flies, an arc that lands somewhere on screen.
  function flyIn() {
    var balls = P.filter(function (p) { return p.ball && !pinned(p) && p !== drag; });
    var seen = balls.filter(function (p) { return p.x > cam && p.x < cam + Wd; }).length;
    if (seen >= BALLS_IN_VIEW) return;
    var out = balls.filter(function (p) { return p.x < cam - 60 || p.x > cam + Wd + 60; });
    if (!out.length) return;
    var side = scrollDir > 0 ? -1 : 1;
    var b = out.reduce(function (a2, p) { return Math.abs(p.x - cam - Wd / 2) < Math.abs(a2.x - cam - Wd / 2) ? p : a2; });
    var x0 = side < 0 ? cam - 40 : cam + Wd + 40, y0 = Hd * .6, apex = Hd * (.25 + rnd() * .15);
    var tx = cam + Wd * (side < 0 ? .2 + rnd() * .5 : .3 + rnd() * .5);
    var vy = Math.sqrt(2 * G * (y0 - apex)), T = vy / G + Math.sqrt(2 * (floorOf(b) - apex) / G);
    b.x = x0; b.y = y0; b.sx = x0;
    b.px = x0 - (tx - x0) / T; b.py = y0 + vy;
  }

  // ---------- Think (v4, plus coming in and going out) ----------

  function rock(c, v, side) { if (c.eng) return; c.pts.forEach(function (p) { if (p === drag) return; if (c.feet.indexOf(p) >= 0) { p.py -= K; } else { p.py += v; p.px -= side * 1.5 * K; } }); }
  // Getting up is one kick from the ground: the body is set turning about
  // a point it lies on, and gravity does the rest. Made from a pile, a
  // creature can lie in any fold, so it picks its kick the way an animal
  // does by feel: it tries kicks in its head (a quick private simulation of
  // its own body on the floor) and uses the gentlest one that lands it on
  // its feet. Nothing moves it but that kick.
  function upright(pts, feet) {
    var fl = Hd - CRE_TH / 2 - 2, fy = -1e9, top = 1e9, base = -1e9;
    if (feet.some(function (f) { return f.y < fl; })) return false;
    feet.forEach(function (f) { fy = Math.max(fy, f.y); });
    pts.forEach(function (p) { if (feet.indexOf(p) < 0) top = Math.min(top, p.y); base = Math.max(base, p.y); });
    return !(base > fy + 6 * K) && (base - top) >= 14 * K;
  }

  function tryKick(c, piv, w, lift) {
    var map = new Map(), pts = c.pts.map(function (p) { var q = { x: p.x, y: p.y, px: p.x, py: p.y, r: p.r, foot: c.feet.indexOf(p) >= 0 }; map.set(p, q); return q; });
    var cons = C.filter(function (k) { return k.k && map.has(k.a) && map.has(k.b); }).map(function (k) { return { a: map.get(k.a), b: map.get(k.b), L: lenOf(k), k: k.k }; });
    var pv = map.get(piv);
    pts.forEach(function (q) { var dx = q.x - pv.x, dy = q.y - pv.y; q.px = q.x + w * dy; q.py = q.y - w * dx + lift; });
    var y0 = pts.reduce(function (a2, q) { return a2 + q.y; }, 0) / pts.length, rise = 0;
    for (var t = 0; t < 75; t++) {
      rise = Math.max(rise, y0 - pts.reduce(function (a2, q) { return a2 + q.y; }, 0) / pts.length);
      pts.forEach(function (q) { var vx = (q.x - q.px) * .995, vy = (q.y - q.py) * .995; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + G; });
      for (var it = 0; it < 8; it++) {
        cons.forEach(function (k) { var dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, d = Math.hypot(dx, dy) || .001, f = (d - k.L) / d * k.k * .5; k.a.x += dx * f; k.a.y += dy * f; k.b.x -= dx * f; k.b.y -= dy * f; });
        pts.forEach(function (q) { var fl = Hd - q.r; if (q.y > fl) q.y = fl; });
      }
      pts.forEach(function (q) { if (q.y >= Hd - q.r - .5) q.px = q.x - (q.x - q.px) * (q.foot ? .6 : .45); });
    }
    // A kick that lifts it more than about its own height is a jump, not
    // getting up (Hadar, 9 Dec QA: no somersaults).
    return rise < 28 * K && upright(pts, pts.filter(function (q) { return q.foot; }));
  }

  function getUp(c, side) {
    // Engine creatures get up in build step 4; until then a fallen one stays down.
    if (c.eng) return;
    if (c.helper) { c.helper.help = null; c.helper = null; }
    c.lowT = 0;
    // The helper's side first: it kicks away from the helper.
    var sgn = side || (rnd() < .5 ? 1 : -1);
    var tries = [];
    [.03, .05, .07, .09, .12].forEach(function (w) { [0, 2 * K, 4 * K].forEach(function (lift) { c.pts.forEach(function (g) { tries.push([g, w * sgn, lift]); tries.push([g, -w * sgn, lift]); }); }); });
    for (var i = 0; i < tries.length; i++) {
      var tr = tries[i];
      if (tryKick(c, tr[0], tr[1], -tr[2])) {
        c.pts.forEach(function (p) { if (p === drag) return; var dx = p.x - tr[0].x, dy = p.y - tr[0].y; p.px = p.x + tr[1] * dy; p.py = p.y - tr[1] * dx - tr[2]; });
        // No rocking on top of the kick.
        c.rock = 1.2;
        return;
      }
    }
    // No gentle kick gets it up: it stays down, rocks and waits for help
    // (spec §7.1).
  }


  // ---------- Touch (joints-movements-spec §9.1, Hadar, 9 Dec evening) ----------
  // Creatures have no eyes: they know only what touches them. Only between
  // two walking creatures; a fallen or held one is out of it.
  // Touch counts from 12 px plus half the creature's own step: a step lands
  // in a few frames, faster than a turn can start (QA, 10 Dec: the
  // caterpillar's head covers 14–40 px between two looks).
  function touchGap(c) { var m = 0; c.eng.mus.forEach(function (u) { m = Math.max(m, u.d0); }); return 12 + c.ch.step * m / 2; }
  function walker(o) { return o.eng && !o.down && !o.air && o.pts.indexOf(drag) < 0; }
  function vspan(c) { var lo = 1e9, hi = -1e9; c.pts.forEach(function (p) { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); }); return { lo: lo - CRE_TH / 2, hi: hi + CRE_TH / 2 }; }
  function contacts(c) {
    var e = spanOf(c), v = vspan(c), out = [], TOUCH = touchGap(c);
    crs.forEach(function (o) {
      if (o === c || !walker(o)) return;
      var oe = spanOf(o), ov = vspan(o);
      if (ov.hi < v.lo || ov.lo > v.hi) return;
      var gap = Math.max(oe.lo - e.hi, e.lo - oe.hi);
      if (gap >= TOUCH) return;
      // Which side: by centre; equal centres → by spawn order, so the two agree.
      var side = o.cx !== c.cx ? (o.cx > c.cx ? 1 : -1) : (o.idx > c.idx ? 1 : -1);
      out.push({ o: o, gap: gap, side: side });
    });
    return out;
  }
  // Face to face, the one that turns: the smaller (fewer sticks); same size →
  // the slower; same tempo → a coin from its own seed; same coin → the later
  // one to be made. Never a tie.
  function yields(c, o) {
    if (c.size !== o.size) return c.size < o.size;
    if (c.ch.tempo !== o.ch.tempo) return c.ch.tempo < o.ch.tempo;
    if (c.coin !== o.coin) return c.coin < o.coin;
    return c.idx > o.idx;
  }
  function wait(c) { c.state = "pause"; c.t = Math.max(c.t, .3); c.hold = 1; }
  // No new turn for 1.2 s after one; a creature that must turn in that time waits.
  function turn(c) {
    if (clock < c.turnT + 1.2) { wait(c); return; }
    c.dir = -c.dir; c.turnT = clock; c.turnDir = c.dir; c.state = "walk"; c.t = Math.max(c.t, .8);
  }
  function touch(c) {
    c.hold = 0;
    if (!walker(c)) return;
    // A turn holds for 1.2 s: nothing else in think() turns it back.
    if (clock < c.turnT + 1.2 && c.turnDir) c.dir = c.turnDir;
    var t = contacts(c);
    if (!t.length) return;
    var R = t.some(function (x) { return x.side > 0; }), L = t.some(function (x) { return x.side < 0; });
    // Touched on both sides: stop and wait until a side clears.
    if (R && L) { wait(c); return; }
    var n = t.reduce(function (a, x) { return x.gap < a.gap || (x.gap === a.gap && x.o.idx < a.o.idx) ? x : a; });
    var o = n.o, faces = c.dir === n.side, oFaces = o.dir === -n.side;
    var oBoxed = contacts(o).some(function (x) { return x.side !== -n.side; });
    if (oBoxed) { if (faces) turn(c); return; }   // it waits; the one facing it turns away
    if (faces && oFaces) { if (yields(c, o)) turn(c); else wait(c); return; }
    // Behind: it turns, unless the one in front has just turned (it is the
    // face-to-face winner, waiting for the other to walk off).
    if (faces) { if (clock < o.turnT + 1.2) wait(c); else turn(c); return; }
    // In front: it speeds up, ×1.3 for 2.5 s.
    if (oFaces) c.fastT = clock;
  }

  function move(c, dt) {
    touch(c);
    if (c.eng && !c.hold && clock < c.fastT + 2.5) { c.boost = Math.max(c.boost, Math.min(c.tem, 1.3)); if (c.state !== "walk") { c.state = "walk"; c.t = Math.max(c.t, .5); } }
    // Waiting at a touch, it holds still where it is, mid-step: its muscles
    // neither squeeze on nor let go (letting go pushes the front foot on,
    // into the other one).
    // Turning: the grip turns at once (engineDrive); the walk lets go first
    // and only then fires the other way round.
    if (c.eng && c.wdir !== c.dir) { if (c.amp < .05) c.wdir = c.dir; }
    if (!c.hold) c.amp += ((c.state === "walk" && (!c.eng || c.wdir === c.dir) ? 1 : 0) - c.amp) * .08;
    // Looking around: small, slow turns (Hadar, 9 Dec QA: v4's quick
    // twitches read as trembling).
    c.lt -= dt; if (c.state === "look") { if (c.lt <= 0) { c.lookT = (rnd() * 2 - 1) * 5; c.lt = .7 + rnd() * 1.1; } } else c.lookT = 0;
    c.look += (c.lookT - c.look) * .05; if (!c.hold) c.ph += dt * c.f * c.boost; c.drive(c, c.ph, c.amp);
  }

  // Not let in yet: wait just past an edge, now and then peek in.
  function waiting(c, dt) {
    c.retry -= dt;
    // The scroll caught up with it: in if there is room, else out by the
    // nearer edge.
    if (!c.peek && inView(c)) {
      if (room(c)) { admit(c); move(c, dt); return; }
      c.side = c.cx > cam + Wd / 2 ? 1 : -1;
    }
    // Out of sight, it waits behind the visitor (the edge the page scrolls
    // away from), so the scroll doesn't run into it; it comes in as a
    // latecomer from there.
    if (!c.peek && !inView(c)) c.side = -scrollDir;
    var e = spanOf(c), half = (e.hi - e.lo) / 2;
    var out = c.side > 0 ? cam + Wd + half + 30 * K : cam - half - 30 * K;
    // The screen moved on while it was peeking: give up and wait again.
    if (c.peek && Math.abs((c.side > 0 ? cam + Wd : cam) - c.cx) > .5 * Wd) { c.peek = 0; c.retry = 2 + rnd() * 2; }
    if (!c.peek) bringNear(c, c.side > 0);
    var goal = c.peek ? (c.side > 0 ? cam + Wd - half - 30 * K : cam + half + 30 * K) : out;
    var dx = goal - c.cx;
    if (c.peek === 2) {
      // Looking at the crowd, then turning back.
      c.peekT -= dt; c.state = "look";
      // It looks: room after all → it comes in.
      if (room(c)) { admit(c); move(c, dt); return; }
      if (c.peekT <= 0) { c.peek = 0; c.retry = 8 + rnd() * 5; c.dir = c.side; c.state = "walk"; }
    } else if (Math.abs(dx) > 14 * K) {
      c.dir = dx > 0 ? 1 : -1; c.state = "walk"; c.t = .3; c.boost = Math.min(c.tem, 1 + Math.min(2.6, Math.abs(dx) / Wd * 7));
    } else if (c.peek === 1) {
      c.peek = 2; c.peekT = 1.2 + rnd() * .8; c.state = "look"; c.lt = 0;
    } else {
      c.state = "pause";
      if (c.retry <= 0) { if (room(c)) admit(c); else { c.peek = 1; c.retry = 99; } }
    }
    move(c, dt);
  }

  function think(c, dt) {
    var cx = c.pts.reduce(function (a, p) { return a + p.x; }, 0) / c.pts.length; c.cx = cx; c.t -= dt; c.boost = 1; c.sep -= dt; c.bk -= dt;
    c.air = c.pts.indexOf(drag) >= 0 || !c.pts.some(function (p) { return p.gnd; });
    var top = 1e9, base = -1e9;
    c.pts.forEach(function (p) { if (c.feet.indexOf(p) < 0) top = Math.min(top, p.y); base = Math.max(base, p.y); });
    c.gy = base;
    var fy = -1e9; c.feet.forEach(function (f) { fy = Math.max(fy, f.y); });
    var flip = c.feet.length > 0 && base > fy + 6 * K;
    // Engine creatures: fallen = a joint other than a foot on the floor or a
    // mock (spec §1). (v4's height test reads a pincer, whose only upper
    // joint is its top, as always down.)
    var low = c.eng ? !c.flat && !c.air && c.pts.some(function (p, i) { return p.gnd && !c.eng.feetSet.has(i); })
      : !c.flat && !c.air && c.feet.length > 0 && ((base - top) < 14 * K || flip);
    c.lowT = low ? c.lowT + dt : 0; c.down = c.lowT > .5;
    if (c.down) {
      c.downT += dt; c.state = "pause"; c.lookT = 0; c.amp += (0 - c.amp) * .08;
      c.rock -= dt; if (c.rock <= 0) { c.rock = .35 + rnd() * .25; rock(c, 2.2 * K, rnd() < .5 ? 1 : -1); }
      if (c.downT > 1 && !c.helper) { var best = null, bd = 1e9; crs.forEach(function (o) { if (o === c || o.down || o.air || o.help || !o.adm) return; var dd = Math.abs(o.cx - cx); if (dd < bd) { bd = dd; best = o; } }); if (best) { best.help = c; c.helper = best; } }
      if (c.downT > 10) { getUp(c); c.downT = 7; }
      c.look += (c.lookT - c.look) * .05; c.drive(c, c.ph, c.amp); return;
    }
    c.downT = 0; if (c.helper) { c.helper.help = null; c.helper = null; }
    if (c.help) {
      var fr = c.help;
      if (!fr.down) { c.help = null; } else {
        var hx = fr.cx - cx;
        if (Math.abs(hx) > 60 * K) { c.dir = hx > 0 ? 1 : -1; c.state = "walk"; c.t = .3; c.boost = Math.min(c.tem, 1.8 * c.hurry); }
        else { getUp(fr, hx > 0 ? -1 : 1); fr.downT = 0; c.help = null; c.state = "look"; c.t = 1.2; c.lt = 0; }
        move(c, dt); return;
      }
    }
    if (!c.adm) { waiting(c, dt); return; }
    // Out of sight for a while (left behind, or thrown off screen): it no
    // longer holds a place; it queues at the edge with the others.
    c.outT = inView(c) || c.pts.indexOf(drag) >= 0 ? 0 : (c.outT || 0) + dt;
    if (c.outT > 3) { c.adm = false; c.peek = 0; c.side = cx > cam + Wd / 2 ? 1 : -1; c.retry = .3 + rnd() * 1.5; c.outT = 0; waiting(c, dt); return; }

    var off = cam + Wd / 2 + c.slot - cx;
    var far = Math.abs(off) - .22 * Wd;
    if (far > 0 && c.pts.indexOf(drag) < 0) { bringNear(c, off < 0); cx = c.cx; off = cam + Wd / 2 + c.slot - cx; far = Math.abs(off) - .22 * Wd; }
    if (far > 0) { c.dir = off > 0 ? 1 : -1; c.state = "walk"; c.t = Math.max(c.t, .3); c.hur = 1; c.boost = Math.min(c.tem, 1 + Math.min(2.6, far / Wd * 7) * c.hurry); }
    else {
      if (c.hur) { c.hur = 0; c.state = "pause"; c.t = .6 + rnd() * .7; }
      if (c.sep <= 0) for (var i = 0; i < crs.length; i++) { var o = crs[i]; if (o === c) continue; var d2 = cx - o.cx; if (Math.abs(d2) < 55 * K && rnd() < .03) { c.dir = d2 > 0 ? 1 : -1; c.state = "walk"; c.t = .9; c.sep = 2.5; break; } }
      if (c.sep > 1.5) { /* keep the separation step (v4) */ }
      else if (c.state !== "pause" && Math.abs(sv) / K > .3) { c.dir = sv > 0 ? 1 : -1; c.state = "walk"; c.t = Math.max(c.t, .4); c.boost = Math.min(c.tem, 1 + Math.min(1.6, Math.abs(sv) / K * .08)); }
      else if (mouse && !c.hur) {
        var mdx = mouse.x + c.slot * .35 - cx;
        if (c.shy && Math.abs(mouse.x - cx) < 140 * K) { c.dir = mouse.x > cx ? -1 : 1; c.state = "walk"; c.t = Math.max(c.t, .6); c.boost = Math.min(c.tem, 1.9); }
        else if (c.curious && Math.abs(mdx) > 70 * K) { c.dir = mdx > 0 ? 1 : -1; if (c.state !== "walk" && c.t <= 0) { c.state = "walk"; c.t = 1 + rnd() * 2; } }
        else if (c.curious && c.state === "walk") { c.state = "look"; c.t = .8 + rnd() * 1.5; }
      }
    }
    if (c.t <= 0) {
      if (c.state === "walk") { c.state = rnd() < .5 ? "pause" : "look"; c.t = .6 + rnd() * 1.8; }
      else { c.state = "walk"; c.t = 1.5 + rnd() * 4; if (!mouse && rnd() < .3) c.dir *= -1; }
    }
    if (cx < 40 * K) c.dir = 1; if (cx > WW - 40 * K) c.dir = -1;
    move(c, dt);
  }

  // ---------- Solver ----------

  // Closest points between segments p1–q1 and p2–q2 (Ericson, RTCD 5.1.9).
  function closest(p1, q1, p2, q2) {
    var d1x = q1.x - p1.x, d1y = q1.y - p1.y, d2x = q2.x - p2.x, d2y = q2.y - p2.y, rx = p1.x - p2.x, ry = p1.y - p2.y;
    var a = d1x * d1x + d1y * d1y, e = d2x * d2x + d2y * d2y, f = d2x * rx + d2y * ry, s1, t1;
    if (a < 1e-6 && e < 1e-6) return [0, 0];
    if (a < 1e-6) { s1 = 0; t1 = Math.max(0, Math.min(1, f / e)); }
    else {
      var c = d1x * rx + d1y * ry;
      if (e < 1e-6) { t1 = 0; s1 = Math.max(0, Math.min(1, -c / a)); }
      else {
        var b = d1x * d2x + d1y * d2y, den = a * e - b * b;
        s1 = den !== 0 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
        t1 = (b * s1 + f) / e;
        if (t1 < 0) { t1 = 0; s1 = Math.max(0, Math.min(1, -c / a)); }
        else if (t1 > 1) { t1 = 1; s1 = Math.max(0, Math.min(1, (b - c) / a)); }
      }
    }
    return [s1, t1];
  }

  // Drawing pieces, broken-off parts and balls collide as whole sticks while
  // falling and as they settle into a pile. Creatures don't take part yet
  // (climbing the pile is the next step).
  function collides(A, B) {
    if (A.state === "pinned" && B.state === "pinned") return false;
    if (A.fate === "creature" || B.fate === "creature") return false;
    // Drawing pieces touch nothing but the floor and the mock until they
    // become creatures: in the air they pass through each other (Hadar,
    // 9 Dec) and in the pile they lie side by side.
    if (A.fate === "piece" || B.fate === "piece") return false;
    // In the air the pieces pass through each other (Hadar, 9 Dec); a
    // falling piece lands on what is already down.
    if (A.state === "fall" && B.state === "fall") return false;
    if (A.state === "fall" || B.state === "fall") return true;
    if (A.fate === "ball" || B.fate === "ball") return false;
    return true;
  }

  function capsules() {
    var caps = [];
    C.forEach(function (c) { if (c.stick) caps.push({ a: c.a, b: c.b, r: c.th / 2, body: c.a.body }); });
    P.forEach(function (p) { if (p.ball) caps.push({ a: p, b: p, r: p.r, body: p.body }); });
    for (var i = 0; i < caps.length; i++) for (var j = i + 1; j < caps.length; j++) {
      var A = caps[i], B = caps[j];
      if (A.body === B.body || !collides(A.body, B.body)) continue;
      var st = closest(A.a, A.b, B.a, B.b), s1 = st[0], t1 = st[1];
      var ax = lerp(A.a.x, A.b.x, s1), ay = lerp(A.a.y, A.b.y, s1), bx = lerp(B.a.x, B.b.x, t1), by = lerp(B.a.y, B.b.y, t1);
      var dx = bx - ax, dy = by - ay, dd = Math.hypot(dx, dy), R = A.r + B.r;
      if (dd >= R || dd < 1e-4) continue;
      // A piece still in the drawing doesn't move; the other takes it all.
      var mA = A.body.state === "pinned" ? 0 : 1, mB = B.body.state === "pinned" ? 0 : 1;
      if (mA + mB === 0) continue;
      var push = (R - dd) / dd, nx = dx * push, ny = dy * push, fa = mA / (mA + mB), fb = mB / (mA + mB);
      var wa = A.a === A.b ? [1, 0] : [1 - s1, s1], wb = B.a === B.b ? [1, 0] : [1 - t1, t1];
      A.a.x -= nx * wa[0] * fa; A.a.y -= ny * wa[0] * fa; if (A.b !== A.a) { A.b.x -= nx * wa[1] * fa; A.b.y -= ny * wa[1] * fa; }
      B.a.x += nx * wb[0] * fb; B.a.y += ny * wb[0] * fb; if (B.b !== B.a) { B.b.x += nx * wb[1] * fb; B.b.y += ny * wb[1] * fb; }
    }
  }

  // The dossier visuals are surfaces: a creature can stand on a mock and
  // fall off it (v4 solid()).
  function solid(p) {
    p.gnd = p.y >= floorOf(p) - .5;
    var r = p.r;
    rects.forEach(function (M) {
      if (p.x > M.x - r && p.x < M.x + M.w + r && p.y > M.y - r && p.y < M.y + M.h + r) {
        var dt = p.y - (M.y - r), db = M.y + M.h + r - p.y, dl = p.x - (M.x - r), dr = M.x + M.w + r - p.x, m = Math.min(dt, db, dl, dr);
        if (m === dt) { p.y = M.y - r; p.gnd = true; } else if (m === db) p.y = M.y + M.h + r; else if (m === dl) p.x = M.x - r; else p.x = M.x + M.w + r;
      }
    });
  }

  // A stick lying across a mock's corner: its middle can't pass through
  // the mock either. Push the stick out at the sampled point, shared
  // between its two ends by where along it the contact is.
  function stickSolid(c) {
    if (pinned(c.a) || pinned(c.b)) return;
    var r = c.th / 2;
    [.25, .5, .75].forEach(function (t) {
      var qx = lerp(c.a.x, c.b.x, t), qy = lerp(c.a.y, c.b.y, t);
      rects.forEach(function (M) {
        if (qx <= M.x - r || qx >= M.x + M.w + r || qy <= M.y - r || qy >= M.y + M.h + r) return;
        var dt = qy - (M.y - r), db = M.y + M.h + r - qy, dl = qx - (M.x - r), dr = M.x + M.w + r - qx, m = Math.min(dt, db, dl, dr);
        var sx = 0, sy = 0;
        if (m === dt) sy = -dt; else if (m === db) sy = db; else if (m === dl) sx = -dl; else sx = dr;
        var f = 1 / ((1 - t) * (1 - t) + t * t);
        c.a.x += sx * (1 - t) * f; c.a.y += sy * (1 - t) * f; c.b.x += sx * t * f; c.b.y += sy * t * f;
      });
    });
  }

  function bounds(held) {
    C.forEach(function (c) { if (c.stick && !c.eng) stickSolid(c); });
    P.forEach(function (p) {
      if (pinned(p)) return;
      // A stick no creature needs drops out below the screen (Hadar, 9 Dec).
      if (p.drop) return;
      if (p.y > floorOf(p)) p.y = floorOf(p);
      p.x = Math.max(p.r, Math.min(WW - p.r, p.x));
      solid(p);
      // Grip: a planted foot doesn't slide back (v4). A held creature's
      // feet let go.
      if (p.owner && p.gnd && p.owner !== held && (p.x - p.sx) * p.owner.dir < 0) p.x = p.sx;
    });
  }

  function step() {
    var dt = 1 / 60;
    sv = cam - last; last = cam;
    if (Math.abs(sv) > .5) scrollDir = sv > 0 ? 1 : -1;
    if (!started && BANK_DIRECT) spawnBank();
    else if (!started && cam + Wd > releaseX) {
      if (!planned) { clearTimeout(planTimer); prepare(); planned = true; }
      release();
    }
    rule -= dt; if (rule <= 0) { rule = .5; crowd(); }
    ballT -= dt; if (ballT <= 0) { ballT = .6; if (joined && SHOW_BALLS) flyIn(); }
    // A creature lies still until its muscles wake; then they tense over
    // TENSE seconds, so it never snaps into shape.
    crs.forEach(function (c) {
      if (clock < c.wake) return;
      var f = Math.min(1, (clock - c.wake) / TENSE);
      c.muscles.forEach(function (m) { m.k = m.k0 * f; });
      think(c, dt);
      // Rising from the pile: once its muscles are at full strength it kicks
      // itself up, and tries again about every second until it has stood
      // once. After that a fall follows the usual rule (help, or 10 s).
      if (f >= 1 && !c.stood) {
        // Up = not lying low for half a second (a hop in the air counts as up).
        if (c.lowT === 0) { c.upT = (c.upT || 0) + dt; if (c.upT > .5) c.stood = true; }
        else { c.upT = 0; c.tryT = (c.tryT || 0) - dt; if (c.tryT <= 0 && !c.air) { c.tryT = .9 + rnd() * .4; getUp(c); } }
      }
    });
    collideEngines();
    physics();
  }

  // Sticks of the drawing grow or shrink to their creature size while they
  // fall, smoothly, and get the creature's thickness.
  function morph() {
    C.forEach(function (c) {
      if (!c.draw || !c.Lt || c.rel === undefined || clock < c.rel) return;
      var t = Math.min(1, (clock - c.rel) / MORPH_T), e = t * t * (3 - 2 * t);
      c.len = lerp(c.L0, c.Lt, e); c.th = lerp(LAND_TH, CRE_TH, e);
      c.a.r = c.b.r = c.th / 2;
    });
  }

  // The pile is still (or has had its time): the moment of shock starts.
  function settle() {
    if (!started || shockAt) return;
    var last2 = 0, moving = false, flying = false;
    bodies.forEach(function (b) {
      if (b.fate !== "piece" || b.pts[0].drop) return;
      last2 = Math.max(last2, b.rel);
      if (b.state !== "ground") flying = true;
      b.pts.forEach(function (p) { if (Math.hypot(p.x - p.px, p.y - p.py) > .25) moving = true; });
    });
    if ((!flying && !moving) || clock > last2 + 3) shockAt = clock + SHOCK;
  }

  function physics() {
    var dt = 1 / 60;
    clock += dt;
    bodies.forEach(function (b) {
      if (b.state === "pinned" && started && clock > b.rel) {
        b.state = "fall";
        b.pts.forEach(function (p) { p.px = p.x - (p.spin || 0) - (b.kick || 0); });
      }
    });
    morph();

    P.forEach(function (p) {
      if (pinned(p) || p.gone) { p.px = p.x; p.py = p.y; return; }
      // The hand holds the point; it doesn't own it. The point is pulled
      // towards the pointer inside the solver, so a stick never stretches
      // to follow it: if the body is blocked, the point lags the pointer.
      if (p === drag) { var hx = (p.x - p.px) * .5, hy = (p.y - p.py) * .5; p.px = p.x; p.py = p.y; p.sx = p.x; p.x += hx; p.y += hy; p.vy = hy; return; }
      var vx = (p.x - p.px) * .995, vy = (p.y - p.py) * .995;
      p.px = p.x; p.py = p.y; p.sx = p.x; p.x += vx; p.y += vy + G; p.vy = vy + G;
    });

    var held = drag && drag.cr;
    for (var it = 0; it < 8; it++) {
      if (drag && mouse) { drag.x += (mouse.x - drag.x) * .5; drag.y += (mouse.y - drag.y) * .5; }
      C.forEach(function (c) {
        if (!c.k) return;
        var dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, dd = Math.hypot(dx, dy) || .001, df = (dd - lenOf(c)) / dd * c.k;
        var wa = .5, wb = .5;
        if (pinned(c.a)) { wa = 0; wb = 1; } else if (pinned(c.b)) { wa = 1; wb = 0; }
        c.a.x += dx * df * wa; c.a.y += dy * df * wa; c.b.x -= dx * df * wb; c.b.y -= dy * df * wb;
      });
      // v4 point collisions: balls with each other and with creatures; a
      // thrown creature with the others. Walking creatures don't push.
      for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) {
        var A = P[a], B = P[b];
        if (pinned(A) || pinned(B) || (A.cr && A.cr === B.cr)) continue;
        if (!(A.cr || A.ball) || !(B.cr || B.ball)) continue;
        if (A.cr && B.cr && !(A.cr.thrown > clock || B.cr.thrown > clock)) continue;
        var dx2 = B.x - A.x, dy2 = B.y - A.y, d2 = Math.hypot(dx2, dy2), R2 = A.rc + B.rc + 2 * K;
        if (d2 > 0 && d2 < R2) {
          var kk = (R2 - d2) / d2 * .5, wa2 = .5, wb2 = .5;
          A.x -= dx2 * kk * wa2 * 2; A.y -= dy2 * kk * wa2 * 2; B.x += dx2 * kk * wb2 * 2; B.y += dy2 * kk * wb2 * 2;
        }
      }
      capsules();
      bounds(held);
    }
    // Sticks are rigid: a last pass on the sticks alone, then the floor and
    // the mock once more.
    for (var r2 = 0; r2 < 6; r2++) {
      C.forEach(function (c) {
        if (!c.stick || c.k !== 1) return;
        var dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, dd = Math.hypot(dx, dy) || .001, df = (dd - lenOf(c)) / dd;
        var wa = pinned(c.a) ? 0 : pinned(c.b) ? 1 : .5, wb = 1 - wa;
        c.a.x += dx * df * wa; c.a.y += dy * df * wa; c.b.x -= dx * df * wb; c.b.y -= dy * df * wb;
      });
      if (r2 < 5) bounds(held);
    }
    bounds(held);

    // A hard landing breaks a part off a creature (v4).
    var hits = [];
    P.forEach(function (p) { if (p.cr && p.gnd && !p.wasG && p.vy > BREAK_V && p !== drag) hits.push(p); p.wasG = p.gnd; });
    hits.forEach(breakOff);

    bodies.forEach(function (b) { if (b.state === "fall" && b.pts.some(function (p) { return p.gnd; })) b.state = "ground"; });

    // Floor friction (v4).
    P.forEach(function (p) {
      if (pinned(p) || p === drag) return;
      if (p.gnd) p.px = p.x - (p.x - p.px) * (p.owner ? .6 : p.ball ? .985 : .45);
    });

    // Dropped sticks stop once well below the screen (kept in the lists,
    // whose order the plan relies on).
    P.forEach(function (p) { if (p.drop && p.y > Hd + 200) p.gone = true; });

    // Drawing → creatures.
    settle();
    if (plan && !rehearsing && !joined && shockAt && clock >= shockAt) {
      joined = true;
      joinAll();
      plan.tmpls.forEach(form);
    }
  }

  // ---------- Drawing ----------

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, -cam * s * dpr, 0);
    ctx.lineCap = "round";
    // Each stick with its own two joints; where sticks meet, the joint of
    // the stick drawn last (on top) shows (spec §7.1).
    C.forEach(function (c) {
      if (!c.stick || (c.a.gone && c.b.gone)) return;
      ctx.strokeStyle = c.col; ctx.lineWidth = c.th;
      ctx.beginPath(); ctx.moveTo(c.a.x, c.a.y); ctx.lineTo(c.b.x, c.b.y); ctx.stroke();
      var r = c.th * JOINT_F / 2;
      ctx.fillStyle = c.j1; ctx.beginPath(); ctx.arc(c.a.x, c.a.y, r, 0, 6.283); ctx.fill();
      ctx.fillStyle = c.j2; ctx.beginPath(); ctx.arc(c.b.x, c.b.y, r, 0, 6.283); ctx.fill();
    });
    P.forEach(function (p) {
      if (!p.ball) return;
      ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    });
    // v4: a ring on the joint a dragged ball will join, and a ring that
    // spreads where a part joins or breaks off.
    if (drag && drag.ball) {
      var tp = target(drag);
      if (tp) { ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(tp.x, tp.y, CRE_TH / 2 + 7 * K, 0, 6.283); ctx.stroke(); }
    }
    flash = flash.filter(function (f) { return (f.t -= .03) > 0; });
    flash.forEach(function (f) { ctx.strokeStyle = "rgba(0,0,0," + f.t * .4 + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f.p.x, f.p.y, f.p.r + (4 + (1 - f.t) * 14) * K, 0, 6.283); ctx.stroke(); });
    // TEMPORARY: names, so Hadar can tell them apart while picking.
    ctx.font = "13px sans-serif"; ctx.fillStyle = "rgba(57,58,61,.75)"; ctx.textAlign = "center";
    crs.forEach(function (c) { var top = 1e9; c.pts.forEach(function (p) { top = Math.min(top, p.y); }); ctx.fillText(c.name, c.cx, top - 22); });
    ctx.textAlign = "left";
  }

  function measure() {
    s = window.homeScale ? window.homeScale() : 1;
    dpr = window.devicePixelRatio || 1;
    cam = window.scrollX / s;
    Wd = window.innerWidth / s; Hd = window.innerHeight / s;
    WW = document.documentElement.scrollWidth / s;
    cv.width = Math.round(window.innerWidth * dpr); cv.height = Math.round(window.innerHeight * dpr);
    // Only what is seen is a surface: the mock (or its placeholder), not the
    // larger visual box around it, whose top edge is invisible.
    rects = Array.prototype.map.call(document.querySelectorAll(".dossier-visual__mock, .dossier-visual__placeholder"), function (el) {
      var r = el.getBoundingClientRect();
      return { x: r.left / s + cam, y: r.top / s, w: r.width / s, h: r.height / s };
    });
    // The fall starts when Bill Pay starts to show (Hadar, 9 Dec).
    releaseX = rects.length ? rects[0].x : 6;
  }

  function loop(now) {
    cam = window.scrollX / s;
    acc += Math.min(.1, (now - (prevT || now)) / 1000); prevT = now;
    while (acc >= 1 / 60) { step(); acc -= 1 / 60; }
    draw();
    requestAnimationFrame(loop);
  }

  // ---------- Pointer events ----------

  function toWorld(e) { return { x: e.clientX / s + cam, y: e.clientY / s }; }
  function onFixedLayer(e) { return e.target.closest && e.target.closest(".home-fixed-stage > *, .joints-fall-panel"); }

  function listen() {
    window.addEventListener("pointermove", function (e) {
      mouse = toWorld(e);
      var state = drag ? "grabbing" : (!onFixedLayer(e) && near(mouse) ? "grab" : "");
      if (state) document.documentElement.setAttribute("data-joints-cursor", state);
      else document.documentElement.removeAttribute("data-joints-cursor");
    }, { passive: true });
    window.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || onFixedLayer(e)) return;
      mouse = toWorld(e);
      var p = near(mouse);
      if (!p) return;
      e.preventDefault();
      drag = p;
      // The click that ends a drag must not open a dossier (home-page.js).
      window.homeFallDragged = true;
      document.documentElement.setAttribute("data-joints-cursor", "grabbing");
    });
    // Dragging a creature must not select the page's text on the way.
    window.addEventListener("mousedown", function (e) { if (drag) e.preventDefault(); });
    window.addEventListener("pointerup", function () {
      drop();
      setTimeout(function () { window.homeFallDragged = false; }, 0);
    });
    document.documentElement.addEventListener("pointerleave", function () { mouse = null; drop(); });
    window.addEventListener("blur", function () { mouse = null; drop(); });
  }

  // ---------- TEMPORARY picker (Hadar, 9 Dec) ----------
  // Switch each creature on or off, and set how much free floor a newcomer
  // needs. Deleted once Hadar has picked.

  function restart() {
    var q = new URLSearchParams(location.search);
    q.set("cr", chosen.join(",")); q.set("need", Math.round(need * 100));
    q.delete("fall"); q.delete("joined");
    history.replaceState(null, "", location.pathname + "?" + q.toString());
    if (window.siteLenis) window.siteLenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    measure(); later();
    panelState();
  }

  var panel;
  function panelState() {
    panel.querySelectorAll("[data-creature]").forEach(function (btn) { btn.setAttribute("aria-pressed", chosen.indexOf(btn.dataset.creature) >= 0 ? "true" : "false"); });
    panel.querySelector("[data-need]").value = Math.round(need * 100);
    panel.querySelector("[data-need-out]").textContent = Math.round(need * 100) + "%";
  }

  function makePanel() {
    panel = document.createElement("div");
    panel.className = "joints-fall-panel";
    var names = { "9": "Penguin", "6": "Flat worm", "5": "Trotter", "7": "Heron", "1": "Inchworm", "4": "Neck" };
    panel.innerHTML = ALL.map(function (id) { return '<button type="button" data-creature="' + id + '">' + id + " " + names[id] + "</button>"; }).join("") +
      '<label>Free floor <input type="range" min="10" max="90" step="5" data-need aria-label="Free floor a newcomer needs"> <span data-need-out></span></label>' +
      '<button type="button" data-fall-restart>Start over</button>';
    document.body.appendChild(panel);
    panel.addEventListener("click", function (e) {
      var m = e.target.closest("[data-creature]");
      if (m) {
        var id = m.dataset.creature;
        if (chosen.indexOf(id) >= 0) remove(chosen, id); else chosen = ALL.filter(function (x) { return x === id || chosen.indexOf(x) >= 0; });
        restart();
      }
      if (e.target.closest("[data-fall-restart]")) restart();
    });
    // The slider takes effect at once; it doesn't restart the scene.
    panel.querySelector("[data-need]").addEventListener("input", function (e) {
      need = +e.target.value / 100;
      // Those waiting outside look again soon.
      crs.forEach(function (c) { if (!c.adm && !c.peek) c.retry = Math.min(c.retry, .5 + rnd() * 1.5); });
      panel.querySelector("[data-need-out]").textContent = e.target.value + "%";
      var q = new URLSearchParams(location.search); q.set("need", e.target.value);
      history.replaceState(null, "", location.pathname + "?" + q.toString());
    });
    panelState();
  }

  // TEMPORARY: read-only state for checking from the console.
  // TEMPORARY: worst creature stick stretch, in % of its length.
  window.homeFallStretch = function () {
    var m = 0; C.forEach(function (c) { if (c.stick && c.u) m = Math.max(m, Math.abs(dist(c.a, c.b) - lenOf(c)) / lenOf(c)); }); return Math.round(m * 1000) / 10;
  };
  window.homeFall = function () {
    return { cam: Math.round(cam), free: Math.round(freeFloor(null) * 100), balls: P.filter(function (p) { return p.ball; }).length,
      crs: crs.map(function (c) { return { name: c.name, adm: c.adm, peek: c.peek, cx: Math.round(c.cx), inView: inView(c), state: c.state, dir: c.dir, hur: c.hur, slot: Math.round(c.slot), down: !!c.down, air: c.air, n: c.pts.length, lo: Math.round(spanOf(c).lo), hi: Math.round(spanOf(c).hi), wait: !!c.hold, sticks: C.filter(function (k) { return k.eng && c.pts.indexOf(k.a) >= 0; }).map(function (k) { return Math.round(dist(k.a, k.b) * 10) / 10; }), ys: c.pts.map(function (p) { return Math.round(p.y); }) }; }),
      pieces: bodies.filter(function (b) { return b.fate === "piece"; }).map(function (b) { return { state: b.state, x: Math.round(b.pts.reduce(function (a, p) { return a + p.x; }, 0) / b.pts.length) }; }) };
  };

  // ---------- Start ----------

  // Planning takes about half a second, so it waits until the page has
  // shown; the drawing is up meanwhile. If the fall is due first, it plans
  // right then.
  var planned = false, planTimer = 0;
  function later() {
    planned = false; clearTimeout(planTimer);
    build();
    planTimer = setTimeout(function () { if (!started && !BANK_DIRECT) { prepare(); planned = true; } }, 400);
  }

  var ready = false;
  function start() {
    if (ready) {
      // Resizing before the fall rebuilds the drawing (spec §7.1); after it,
      // everything stays where it fell (Hadar, 9 Dec).
      measure();
      if (!started) later();
      return;
    }
    // Reduced motion (animation standard §8): the drawing stays still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 600px)").matches) return;
    cv = document.querySelector("[data-home-joints-world]");
    if (!cv) return;
    ctx = cv.getContext("2d");
    ready = true;
    measure(); later(); makePanel(); listen();
    requestAnimationFrame(loop);
  }

  // joints-layout.js lays the drawing out on load and on resize.
  document.addEventListener("home:joints", start);
})();
