(function () {
  // Landing drawing → creatures (home-page-spec §7.1). Phase 2, first round:
  // the fall. On the first scroll the drawing comes loose, its pieces fall
  // to the floor and become the creatures that walk with the scroll.
  //
  // TEMPORARY comparison (Hadar, 9 Dec): three ways a drawing stick becomes
  // a creature stick, picked from a small panel, so Hadar can choose by eye.
  // Once she picks, the panel and the other two ways are deleted.
  //   fold   — an untouched lone stick folds at its middle, like a ruler.
  //   shrink — sticks shorten while they fall; some lone sticks join
  //            another piece (spec §7.1 "Creature set").
  //   break  — sticks break at their middle on landing; the half holding a
  //            hinge or a user-made joint stays attached, the rest lies loose.
  // "Joined stick" starts the scene with one stick already joined, as if a
  // visitor had dragged it (spec §7.1 "From drawing to creature").
  //
  // PORTED from the approved reference, briefs/home/joints-creatures-reference.md
  // (8 Dec, "joints_creatures_help_guaranteed"): the Verlet solver, gravity,
  // floor grip, the think() loop (walk, pause, look, catch up with the
  // scroll, fall down, get helped up or rise after 10 s) and the four gaits.
  // Changes in the port, nothing else:
  // - World in the landing's design px (1440 × 900), so every length in the
  //   reference is multiplied by K (creature stick 89.29 vs the sketch's ~46).
  // - Creatures are built from the drawing, so muscle lengths come from
  //   each creature's own legs (same ratios as the reference).
  // - New: collision along the whole stick (capsules) while pieces fall;
  //   the reference only collided stick ends.
  // - Hop speed is capped (HOP_MAX); creatures don't push each other.
  // - Not ported this round: dragging, throwing, attaching balls, the mock
  //   as a surface (out of scope, 9 Dec).

  var K = 1.94; // design px per reference px
  var LAND_TH = 27.128; // landing stick thickness (spec §7.1)
  var CRE_TH = 23.12; // creature stick thickness (spec §7.1)
  var CRE_LEN = 89.29; // creature stick length (spec §7.1)
  var JOINT_F = 0.6875; // joint diameter ÷ stick thickness (spec §7.1)
  var CAP = 5; // creature cap — Hadar: "about 5", number not set yet
  var SHRINK_S = 0.9; // seconds a falling stick takes to reach creature size
  var G = 0.35 * K;
  // Upward speed ceiling for creature points (px per step). Change from the
  // reference: a stride could fling a creature off the floor; this keeps a
  // step's hop to ~17px.
  var HOP_MAX = 2.5 * K;
  var FOLD_JOINT = "#ffffff"; // joint drawn at a new fold or break point
  var FOLD_JOINT_ON_WHITE = "#393a3d";

  // Creature plan, from Hadar's Bill Pay floor sketch (artboard 2591:26647,
  // Template / Work 2591:28215): a worm of a beige and a red stick lying end
  // to end; a three-legged one; a blue + pink ∧; a white + dark V; a
  // two-stick leaning one. Priority order for the cap. Sticks by Figma id.
  var PLAN = [
    { key: "worm", lead: "2634:5810", partner: "2634:5839", attach: "end", gait: "worm" },
    { key: "e", lead: "2634:5833", partner: "2634:5801", attach: "hinge", gait: "asym" },
    { key: "d", lead: "2634:5826", gait: "inch" },
    { key: "a", lead: "2634:5792", gait: "asym" },
    { key: "b", lead: "2634:5816", gait: "inch" },
    { key: "c", lead: "2633:32495", gait: "star" }
  ];
  // "Joined stick": the lone yellow stick's upper end dragged onto the free
  // end of the blue stick in group b.
  var JOIN = { id: "2634:5822", from: [900.55, 406.18], to: [974.97, 432.59] };

  var MODES = ["fold", "shrink", "break"];
  var params = new URLSearchParams(location.search);
  var mode = MODES.indexOf(params.get("fall")) >= 0 ? params.get("fall") : "fold";
  var joined = params.get("joined") === "1";

  var cv, ctx, dpr = 1, s = 1, Wd = 1440, Hd = 900, WW = 2880;
  var cam = 0, last = 0, sv = 0, started = false, clock = 0, t0 = 0, acc = 0, prevT = 0;
  var P = [], C = [], bodies = [], crs = [];
  var seed = 11;
  function rnd() { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  function floorOf(p) { return Hd - p.r; }
  function dist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function mkpt(x, y, r) {
    var p = { x: x, y: y, px: x, py: y, sx: x, r: r, body: null, cr: null, owner: null, gnd: false };
    P.push(p);
    return p;
  }

  function mkstick(a, b, col, j1, j2, th, after) {
    var len = dist(a, b);
    var c = { a: a, b: b, len: len, len0: len, lenS: Math.min(len * CRE_TH / LAND_TH, CRE_LEN), k: 1, col: col, j1: j1, j2: j2, th: th, stick: true };
    if (after) C.splice(C.indexOf(after) + 1, 0, c); else C.push(c);
    return c;
  }

  function stickPoints(b) {
    var set = [];
    b.sticks.forEach(function (c) { if (set.indexOf(c.a) < 0) set.push(c.a); if (set.indexOf(c.b) < 0) set.push(c.b); });
    return set;
  }

  function degree(p, sticks) { return sticks.filter(function (c) { return c.a === p || c.b === p; }).length; }

  function mkbody(sticks, fate, plan) {
    var b = { sticks: sticks, pts: [], state: "pinned", fate: fate, plan: plan || null, rel: 0, landT: 0, calmT: 0, wait: 0 };
    b.pts = stickPoints(b);
    b.pts.forEach(function (p) { p.body = b; });
    bodies.push(b);
    return b;
  }

  // ---------- Scene from the drawing ----------

  function build() {
    var J = window.homeJoints;
    seed = 11; P = []; C = []; bodies = []; crs = [];
    started = false; clock = 0; acc = 0; cam = last = 0;
    if (!J) return;

    var at = {};
    function pointAt(x, y) {
      var k = x.toFixed(2) + "," + y.toFixed(2);
      if (!at[k]) at[k] = mkpt(x + J.dx, y + J.dy, LAND_TH / 2);
      return at[k];
    }

    var byId = {}, balls = [];
    J.parts.forEach(function (p) {
      if (p.t === "stick") {
        var x1 = p.x1, y1 = p.y1, x2 = p.x2, y2 = p.y2;
        if (joined && p.id === JOIN.id) {
          // Moved whole, so its upper end sits on the blue stick's end.
          x2 += JOIN.to[0] - JOIN.from[0]; y2 += JOIN.to[1] - JOIN.from[1];
          x1 = JOIN.to[0]; y1 = JOIN.to[1];
        }
        byId[p.id] = mkstick(pointAt(x1, y1), pointAt(x2, y2), p.c, p.j1, p.j2, LAND_TH);
      } else {
        var bp = mkpt(p.x + J.dx, p.y + J.dy, J.jointR);
        bp.ball = true; bp.col = p.c;
        balls.push(bp);
      }
    });

    // Bodies: sticks that share a point move as one piece.
    var seen = [];
    C.forEach(function (c) {
      if (seen.indexOf(c) >= 0) return;
      var group = [c], i = 0;
      seen.push(c);
      while (i < group.length) {
        var g = group[i++];
        C.forEach(function (o) {
          if (seen.indexOf(o) >= 0) return;
          if (o.a === g.a || o.a === g.b || o.b === g.a || o.b === g.b) { seen.push(o); group.push(o); }
        });
      }
      mkbody(group, "break");
    });
    balls.forEach(function (p) {
      var b = { sticks: [], pts: [p], state: "pinned", fate: "ball", rel: 0, landT: 0, calmT: 0, wait: 0 };
      p.body = b; bodies.push(b);
    });

    // Fates. Leftovers keep "break": they fall, break apart and stay behind.
    function bodyOf(id) { return byId[id] ? byId[id].a.body : null; }
    var count = 0;
    PLAN.forEach(function (e) {
      var lead = bodyOf(e.lead);
      if (!lead) return;
      var partner = e.partner ? bodyOf(e.partner) : null;
      if (partner === lead) partner = null;
      var lone = lead.sticks.length === 1;
      if (lone) {
        if (mode === "break") return;
        if (mode === "shrink" && !partner) return;
      }
      if (count >= CAP) return;
      count++;
      lead.plan = e;
      lead.fate = lone && mode === "fold" ? "fold" : "creature";
      if (mode === "shrink" && partner && partner.sticks.length === 1) {
        partner.fate = "join"; partner.target = lead; partner.attach = e.attach;
        lead.wait++;
      }
    });
    // In break mode the worm is the first creature that survives (spec: at
    // least one moves like a worm).
    if (mode === "break") {
      var first = bodies.filter(function (b) { return b.fate === "creature"; })[0];
      if (first) first.plan = Object.assign({}, first.plan, { gait: "worm" });
    }
    if (J.svg) J.svg.style.visibility = "hidden";
  }

  // ---------- Landing: fold, break, join ----------

  function jointOn(col) { return col.toLowerCase() === "#ffffff" ? FOLD_JOINT_ON_WHITE : FOLD_JOINT; }

  function fold(b) {
    var c = b.sticks[0];
    var m = mkpt((c.a.x + c.b.x) / 2, (c.a.y + c.b.y) / 2, c.a.r);
    m.px = (c.a.px + c.b.px) / 2; m.py = (c.a.py + c.b.py) / 2;
    var j = jointOn(c.col);
    var s1 = mkstick(c.a, m, c.col, c.j1, j, c.th, c);
    var s2 = mkstick(m, c.b, c.col, j, c.j2, c.th, s1);
    s1.lenS = s2.lenS = c.lenS / 2; s1.len0 = s2.len0 = c.len0 / 2;
    C.splice(C.indexOf(c), 1);
    b.sticks = [s1, s2];
    b.pts = stickPoints(b);
    m.body = b;
    b.fate = "creature";
  }

  // Every stick splits at its middle. A half keeps an end that is shared
  // (hinge or user joint) and stays with it; a half with a free end is loose.
  function breakApart(b) {
    var degs = b.pts.map(function (p) { return degree(p, b.sticks); });
    var keep = [], loose = [];
    b.sticks.slice().forEach(function (c) {
      var mx = (c.a.x + c.b.x) / 2, my = (c.a.y + c.b.y) / 2;
      var j = jointOn(c.col);
      var m1 = mkpt(mx, my, c.a.r), m2 = mkpt(mx, my, c.a.r);
      var nx = -(c.b.y - c.a.y), ny = c.b.x - c.a.x, nl = Math.hypot(nx, ny) || 1;
      var kick = 2.2 * K * (rnd() < .5 ? 1 : -1);
      m1.px = m1.x - (c.a.x - mx) / 60 + nx / nl * kick * .3; m1.py = m1.y + 1.5 * K;
      m2.px = m2.x - (c.b.x - mx) / 60 - nx / nl * kick * .3; m2.py = m2.y + 1.5 * K;
      var h1 = mkstick(c.a, m1, c.col, c.j1, j, c.th, c);
      var h2 = mkstick(m2, c.b, c.col, j, c.j2, c.th, h1);
      h1.lenS = h2.lenS = c.lenS / 2; h1.len0 = h2.len0 = c.len0 / 2;
      C.splice(C.indexOf(c), 1);
      (degs[b.pts.indexOf(c.a)] > 1 ? keep : loose).push(h1);
      (degs[b.pts.indexOf(c.b)] > 1 ? keep : loose).push(h2);
    });
    bodies.splice(bodies.indexOf(b), 1);
    // Kept halves regroup by shared points (a chain can split in two).
    var made = [];
    keep.forEach(function (h) {
      var home = made.filter(function (g) { return g.some(function (o) { return o.a === h.a || o.a === h.b || o.b === h.a || o.b === h.b; }); });
      if (!home.length) made.push([h]);
      else { home[0].push(h); for (var i = 1; i < home.length; i++) { home[0].push.apply(home[0], home[i]); made.splice(made.indexOf(home[i]), 1); } }
    });
    var alive = b.fate === "creature";
    made.forEach(function (g) {
      var nb = mkbody(g, alive && g.length > 1 ? "creature" : "debris", alive ? b.plan : null);
      nb.state = "ground"; nb.landT = clock;
    });
    loose.forEach(function (h) { var nb = mkbody([h], "debris"); nb.state = "ground"; nb.landT = clock; });
  }

  function onLand(b) {
    if (b.fate === "fold") fold(b);
    else if (b.fate === "break" || (mode === "break" && b.fate === "creature")) breakApart(b);
  }

  // Shrink mode: a lone stick slides to its partner and joins it.
  function joinStep(b) {
    var T = b.target;
    if (!b.landT || !T.landT || clock < Math.max(b.landT, T.landT) + .35) return;
    if (!b.joint) {
      var tps = T.pts.filter(function (p) { return b.attach === "hinge" ? degree(p, T.sticks) > 1 : degree(p, T.sticks) === 1; });
      var best = null, bd = 1e9;
      b.pts.forEach(function (p) { tps.forEach(function (q) { var dd = dist(p, q); if (dd < bd) { bd = dd; best = [p, q]; } }); });
      if (!best) return;
      b.joint = { a: best[0], b: best[1], len: bd, k: .3, col: null };
      C.push(b.joint);
    }
    b.joint.len = Math.max(0, b.joint.len - 3.5 * K);
    if (dist(b.joint.a, b.joint.b) > 3) return;
    var from = b.joint.a, to = b.joint.b;
    C.splice(C.indexOf(b.joint), 1);
    b.sticks.forEach(function (c) { if (c.a === from) c.a = to; if (c.b === from) c.b = to; });
    P.splice(P.indexOf(from), 1);
    T.sticks = T.sticks.concat(b.sticks);
    T.pts = stickPoints(T);
    T.pts.forEach(function (p) { p.body = T; });
    T.wait--; T.calmT = 0;
    bodies.splice(bodies.indexOf(b), 1);
  }

  // ---------- Creatures (gaits ported from the reference) ----------

  function con(a, b, len, k) { var c = { a: a, b: b, len: len, k: k, col: null }; C.push(c); return c; }

  // Apex of a triangle on base (-g/2, 0)–(g/2, 0) with sides la, lb, above it.
  function apex(g, la, lb) {
    var x = (la * la - lb * lb) / (2 * g);
    return { x: x, y: -Math.sqrt(Math.max(1, la * la - Math.pow(x + g / 2, 2))) };
  }

  function form(b) {
    var sticks = b.sticks, pts = b.pts;
    var gait = b.plan ? b.plan.gait : "inch";
    var degs = pts.map(function (p) { return degree(p, sticks); });
    var ends = pts.filter(function (p, i) { return degs[i] === 1; });
    var hub = pts.filter(function (p, i) { return degs[i] === 3; })[0];
    var pose = {}, feet, muscles = [], drive;
    function len(p, q) { var c = sticks.filter(function (k) { return (k.a === p && k.b === q) || (k.a === q && k.b === p); })[0]; return c ? c.len : 0; }

    if (sticks.length === 3 && hub) {
      // Ref creature 3: a head on three legs, two muscles between the feet.
      ends.sort(function (p, q) { return p.x - q.x; });
      var h = Math.min.apply(null, ends.map(function (f) { return len(hub, f); })) * .82;
      var xs = ends.map(function (f, i) { return (i - 1) * Math.sqrt(Math.max(1, Math.pow(len(hub, f), 2) - h * h)); });
      pose = new Map([[hub, { x: 0, y: -h }]].concat(ends.map(function (f, i) { return [f, { x: xs[i], y: 0 }]; })));
      feet = ends;
      var r1 = xs[1] - xs[0], r2 = xs[2] - xs[1];
      var m1 = con(ends[0], ends[1], r1, .4), m2 = con(ends[1], ends[2], r2, .4);
      drive = function (c, ph, amp) { var a = ph * 6.283; m1.len = r1 + amp * r1 * .39 * Math.sin(a) + c.look; m2.len = r2 + amp * r2 * .39 * Math.sin(a + 1.57) - c.look; };
      gait = "star";
    } else if (sticks.length === 2) {
      var m = pts.filter(function (p, i) { return degs[i] === 2; })[0];
      ends.sort(function (p, q) { return p.x - q.x; });
      var la = len(ends[0], m), lb = len(m, ends[1]);
      var ratio = gait === "worm" ? .9 : gait === "asym" ? .66 : .8;
      var g = (la + lb) * ratio;
      var ap = apex(g, la, lb);
      pose = new Map([[ends[0], { x: -g / 2, y: 0 }], [m, ap], [ends[1], { x: g / 2, y: 0 }]]);
      feet = ends;
      var mu = con(ends[0], ends[1], g, gait === "asym" ? .5 : .35);
      if (gait === "worm") {
        // Worm: lies low, a small hump travels by squeezing the body.
        drive = function (c, ph, amp) { mu.len = g * (1 - .2 * amp * (.5 - .5 * Math.cos(ph * 6.283))) + c.look; };
      } else if (gait === "asym") {
        // Ref creature 2: slow squeeze, quick release.
        drive = function (c, ph, amp) { var u = ph % 1, v = u < .78 ? u / .78 : 1 - (u - .78) / .22; mu.len = g - amp * g * .53 * v + c.look * 1.2; };
      } else {
        // Ref creature 1: inchworm.
        drive = function (c, ph, amp) { mu.len = g - amp * g * .6 * (.5 - .5 * Math.cos(ph * 6.283)) + c.look * 1.5; };
      }
    } else {
      // Anything else a visitor built (spec §7.1 "Gait for user-built
      // structures"): the two lowest points are feet, a muscle between them
      // contracts and extends, everything else rides along and sways.
      var byY = pts.slice().sort(function (p, q) { return q.y - p.y; });
      feet = byY.slice(0, 2).sort(function (p, q) { return p.x - q.x; });
      var cx0 = pts.reduce(function (a, p) { return a + p.x; }, 0) / pts.length;
      var chain = ends.length === 2 ? orderChain(ends[0], sticks) : null;
      if (chain) {
        feet = [chain[0], chain[chain.length - 1]];
        var ang = .9, x = 0, y = 0, n = chain.length - 1;
        pose = new Map([[chain[0], { x: 0, y: 0 }]]);
        for (var i = 1; i <= n; i++) {
          var L = len(chain[i - 1], chain[i]);
          var t = n === 1 ? 0 : (i - 1) / (n - 1);
          var a = ang * (1 - 2 * t);
          x += Math.cos(a) * L; y -= Math.sin(a) * L;
          pose.set(chain[i], { x: x, y: i === n ? 0 : y });
        }
        pose.forEach(function (v) { v.x -= x / 2; });
        for (var k = 0; k + 2 < chain.length; k++) {
          var pa = pose.get(chain[k]), pb = pose.get(chain[k + 2]);
          con(chain[k], chain[k + 2], Math.hypot(pb.x - pa.x, pb.y - pa.y), .25);
        }
      } else {
        pose = new Map(pts.map(function (p) { return [p, { x: p.x - cx0, y: p.y - floorOf(p) }]; }));
      }
      var f0 = pose.get(feet[0]), f1 = pose.get(feet[1]);
      var gg = Math.abs(f1.x - f0.x) || 40 * K;
      var mc = con(feet[0], feet[1], gg, .4);
      drive = function (c, ph, amp) { mc.len = gg + amp * gg * .3 * Math.sin(ph * 6.283) + c.look; };
      gait = "chain";
    }

    pts.forEach(function (p) { var v = pose.get(p); p.ox = v.x; p.oy = v.y; });
    var c = {
      pts: pts, feet: feet.slice(), drive: drive, worm: gait === "worm",
      dir: rnd() < .5 ? 1 : -1, state: "walk", t: 1 + rnd() * 3, ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1,
      hurry: .75 + rnd() * .5, hur: 0, sep: 0, cx: 0, downT: 0, lowT: 0, rock: 0, rise: .9, help: null, helper: null,
      f: (gait === "star" ? 1.3 : gait === "worm" ? .55 : gait === "asym" ? .7 : .8) * (.85 + rnd() * .3),
      curious: gait !== "asym", shy: gait === "asym", gy: Hd - pts[0].r
    };
    c.gait = gait;
    c.feet.forEach(function (f) { f.owner = c; });
    pts.forEach(function (p) { p.cr = c; });
    crs.push(c);
    var SLOT = [-.3, -.13, .03, .19, .35, .45];
    crs.forEach(function (o, i) { o.slot = SLOT[i] * Wd; });
    b.state = "creature";
  }

  function orderChain(start, sticks) {
    var out = [start], prev = null, cur = start;
    for (var i = 0; i < sticks.length; i++) {
      var next = null;
      sticks.forEach(function (k) {
        if (next) return;
        if (k.a === cur && k.b !== prev) next = k.b;
        else if (k.b === cur && k.a !== prev) next = k.a;
      });
      if (!next) return null;
      prev = cur; cur = next; out.push(cur);
    }
    return out.length === sticks.length + 1 ? out : null;
  }

  function rock(c, v, side) { c.pts.forEach(function (p) { if (c.feet.indexOf(p) >= 0) { p.py -= K; } else { p.py += v; p.px -= side * 1.5 * K; } }); }
  function getUp(c) { c.rise = .7; c.downT = 0; c.lowT = 0; c.down = false; if (c.helper) { c.helper.help = null; c.helper = null; } }

  // Ported think(): pointer branches dropped (no dragging this round).
  function think(c, dt) {
    var cx = c.pts.reduce(function (a, p) { return a + p.x; }, 0) / c.pts.length; c.cx = cx; c.t -= dt; c.boost = 1; c.sep -= dt;
    c.air = !c.feet.some(function (f) { return f.gnd; });
    if (c.rise > 0) { c.rise -= dt; c.state = "pause"; c.amp += (0 - c.amp) * .1; c.drive(c, c.ph, c.amp); return; }
    var top = 1e9, base = -1e9;
    c.pts.forEach(function (p) { if (c.feet.indexOf(p) < 0) top = Math.min(top, p.y); base = Math.max(base, p.y); });
    c.gy = base; var low = !c.worm && !c.air && c.feet.length > 0 && (base - top) < 14 * K; c.lowT = low ? c.lowT + dt : 0; c.down = c.lowT > .5;
    if (c.down) {
      c.downT += dt; c.state = "pause"; c.lookT = 0; c.amp += (0 - c.amp) * .08;
      c.rock -= dt; if (c.rock <= 0) { c.rock = .35 + rnd() * .25; rock(c, 2.2 * K, rnd() < .5 ? 1 : -1); }
      if (c.downT > 1 && !c.helper) { var best = null, bd = 1e9; crs.forEach(function (o) { if (o === c || o.down || o.air || o.help || o.rise > 0) return; var dd = Math.abs(o.cx - cx); if (dd < bd) { bd = dd; best = o; } }); if (best) { best.help = c; c.helper = best; } }
      if (c.downT > 10) getUp(c);
      c.look += (c.lookT - c.look) * .25; c.drive(c, c.ph, c.amp); return;
    }
    c.downT = 0; if (c.helper) { c.helper.help = null; c.helper = null; }
    if (c.help) {
      var fr = c.help;
      if (!fr.down) { c.help = null; } else {
        var dx = fr.cx - cx;
        if (Math.abs(dx) > 60 * K) { c.dir = dx > 0 ? 1 : -1; c.state = "walk"; c.t = .3; c.boost = 1.8 * c.hurry; }
        else { getUp(fr); c.help = null; c.state = "look"; c.t = 1.2; c.lt = 0; }
        c.amp += ((c.state === "walk" ? 1 : 0) - c.amp) * .08; c.look += (c.lookT - c.look) * .25; c.ph += dt * c.f * c.boost; c.drive(c, c.ph, c.amp); return;
      }
    }
    var off = cam + Wd / 2 + c.slot - cx, far = Math.abs(off) - .22 * Wd;
    if (far > 0) { c.dir = off > 0 ? 1 : -1; c.state = "walk"; c.t = Math.max(c.t, .3); c.hur = 1; c.boost = 1 + Math.min(2.6, far / Wd * 7) * c.hurry; }
    else {
      if (c.hur) { c.hur = 0; c.state = "pause"; c.t = .6 + rnd() * .7; }
      if (c.sep <= 0) for (var i = 0; i < crs.length; i++) { var o = crs[i]; if (o === c) continue; var d2 = cx - o.cx; if (Math.abs(d2) < 55 * K && rnd() < .03) { c.dir = d2 > 0 ? 1 : -1; c.state = "walk"; c.t = .9; c.sep = 2.5; break; } }
      if (c.sep > 1.5) { /* keep the separation step */ }
      else if (c.state !== "pause" && Math.abs(sv) > .3 * K) { c.dir = sv > 0 ? 1 : -1; c.state = "walk"; c.t = Math.max(c.t, .4); c.boost = 1 + Math.min(1.6, Math.abs(sv) / K * .08); }
    }
    if (c.t <= 0) {
      if (c.state === "walk") { c.state = rnd() < .5 ? "pause" : "look"; c.t = .6 + rnd() * 1.8; }
      else { c.state = "walk"; c.t = 1.5 + rnd() * 4; if (rnd() < .3) c.dir *= -1; }
    }
    if (cx < 40 * K) c.dir = 1; if (cx > WW - 40 * K) c.dir = -1;
    c.amp += ((c.state === "walk" ? 1 : 0) - c.amp) * .08;
    c.lt -= dt; if (c.state === "look") { if (c.lt <= 0) { c.lookT = (rnd() * 2 - 1) * 12 * K; c.lt = .25 + rnd() * .7; } } else c.lookT = 0;
    c.look += (c.lookT - c.look) * .25; c.ph += dt * c.f * c.boost; c.drive(c, c.ph, c.amp);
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

  // Pieces collide while one of them is in the air, and loose pieces keep
  // colliding as they settle into a pile. Walking creatures and rolling
  // balls pass over the pile without pushing it (debris stays behind,
  // spec §7.1).
  function collides(A, B) {
    if (A.target === B || B.target === A) return false; // joining, shrink mode
    if (A.state === "fall" || B.state === "fall") return true;
    // Balls roll with the scroll (reference); they roll past the pile.
    if (A.fate === "ball" || B.fate === "ball") return false;
    return A.state !== "creature" && B.state !== "creature";
  }

  function capsules() {
    var caps = [];
    C.forEach(function (c) { if (c.stick && c.a.body && c.a.body.state !== "pinned") caps.push({ a: c.a, b: c.b, r: c.th / 2, body: c.a.body }); });
    P.forEach(function (p) { if (p.ball && p.body.state !== "pinned") caps.push({ a: p, b: p, r: p.r, body: p.body }); });
    for (var i = 0; i < caps.length; i++) for (var j = i + 1; j < caps.length; j++) {
      var A = caps[i], B = caps[j];
      if (A.body === B.body) continue;
      if (!collides(A.body, B.body)) continue;
      var st = closest(A.a, A.b, B.a, B.b), s1 = st[0], t1 = st[1];
      var ax = lerp(A.a.x, A.b.x, s1), ay = lerp(A.a.y, A.b.y, s1), bx = lerp(B.a.x, B.b.x, t1), by = lerp(B.a.y, B.b.y, t1);
      var dx = bx - ax, dy = by - ay, dd = Math.hypot(dx, dy), R = A.r + B.r;
      if (dd >= R || dd < 1e-4) continue;
      var push = (R - dd) / dd * .5, nx = dx * push, ny = dy * push;
      var wa = A.a === A.b ? [1, 0] : [1 - s1, s1], wb = B.a === B.b ? [1, 0] : [1 - t1, t1];
      A.a.x -= nx * wa[0]; A.a.y -= ny * wa[0]; if (A.b !== A.a) { A.b.x -= nx * wa[1]; A.b.y -= ny * wa[1]; }
      B.a.x += nx * wb[0]; B.a.y += ny * wb[0]; if (B.b !== B.a) { B.b.x += nx * wb[1]; B.b.y += ny * wb[1]; }
    }
  }

  function step() {
    var dt = 1 / 60;
    clock += dt; sv = cam - last; last = cam;
    if (cam > 6 && !started) {
      started = true; t0 = clock;
      bodies.forEach(function (b, i) {
        b.rel = clock + rnd() * .45 + (b.fate === "ball" ? .1 + i * .01 : 0);
        // A small spin, so a stick tumbles as it falls instead of dropping flat.
        if (b.sticks.length) {
          var w = (rnd() < .5 ? -1 : 1) * (.5 + rnd()) * K;
          b.sticks.forEach(function (c) { c.a.spin = w; c.b.spin = -w; });
        }
      });
    }

    if (mode === "shrink" && started) {
      var u = ease(Math.min(1, (clock - t0) / SHRINK_S));
      C.forEach(function (c) { if (!c.stick) return; c.len = lerp(c.len0, c.lenS, u); c.th = lerp(LAND_TH, CRE_TH, u); c.a.r = c.b.r = c.th / 2; });
    }

    bodies.slice().forEach(function (b) {
      if (b.state === "pinned" && started && clock > b.rel) {
        b.state = "fall";
        b.pts.forEach(function (p) { if (p.spin) p.px = p.x - p.spin; });
      }
      if (b.fate === "join") joinStep(b);
    });
    crs.forEach(function (c) { think(c, dt); });

    P.forEach(function (p) {
      if (p.body && p.body.state === "pinned") { p.px = p.x; p.py = p.y; return; }
      var vx = (p.x - p.px) * .995, vy = (p.y - p.py) * .995;
      if (p.cr && vy < -HOP_MAX) vy = -HOP_MAX;
      p.px = p.x; p.py = p.y; p.sx = p.x; p.x += vx; p.y += vy + G; p.vy = vy + G;
      if (p.ball && p.gnd && Math.abs(sv) > .2 * K) p.x += sv * .05;
    });

    for (var it = 0; it < 8; it++) {
      C.forEach(function (c) {
        var dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, dd = Math.hypot(dx, dy) || .001, df = (dd - c.len) / dd * c.k;
        c.a.x += dx * df * .5; c.a.y += dy * df * .5; c.b.x -= dx * df * .5; c.b.y -= dy * df * .5;
      });
      // Reference point collisions (creatures meeting, balls).
      for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) {
        var A = P[a], B = P[b];
        if (A.body === B.body || (A.body && A.body.state === "pinned") || (B.body && B.body.state === "pinned")) continue;
        // Change from the reference: creatures never push each other here.
        // The reference let a creature in the air collide (it was thrown);
        // with no throwing yet, a step that left both feet for a frame
        // inside another creature launched it ~250px.
        if (A.cr && B.cr) continue;
        if (!(A.cr || A.ball) || !(B.cr || B.ball)) continue;
        var dx2 = B.x - A.x, dy2 = B.y - A.y, d2 = Math.hypot(dx2, dy2), R2 = A.r + B.r + 2 * K;
        if (d2 > 0 && d2 < R2) { var kk = (R2 - d2) / d2 * .5; A.x -= dx2 * kk * .5; A.y -= dy2 * kk * .5; B.x += dx2 * kk * .5; B.y += dy2 * kk * .5; }
      }
      capsules();
      crs.forEach(function (c) {
        if (c.rise <= 0) return;
        c.pts.forEach(function (p) { p.x += (c.cx + p.ox - p.x) * .12; p.y += (c.gy + p.oy - p.y) * .12; p.px = p.x; p.py = p.y; });
      });
      P.forEach(function (p) {
        if (p.body && p.body.state === "pinned") return;
        var fl = floorOf(p);
        if (p.y > fl) p.y = fl;
        p.x = Math.max(p.r, Math.min(WW - p.r, p.x));
        p.gnd = p.y >= fl - .5;
        if (p.owner && p.gnd && (p.x - p.sx) * p.owner.dir < 0) p.x = p.sx;
      });
    }

    // A loose stick can't balance on its end: tip it over.
    C.forEach(function (c) {
      if (!c.stick || c.a.cr) return;
      var lo = c.a.y > c.b.y ? c.a : c.b, hi = lo === c.a ? c.b : c.a;
      if (lo.gnd && Math.abs(hi.x - lo.x) < .3 * c.len) hi.x += (hi.x >= lo.x ? 1 : -1) * .12 * K;
    });

    // Landing and settling.
    bodies.slice().forEach(function (b) {
      if (b.state === "fall") {
        // Landed: on the floor, or come to rest on top of the pile.
        var vf = b.pts.reduce(function (m, p) { return Math.max(m, Math.hypot(p.x - p.px, p.y - p.py)); }, 0);
        b.calmT = vf < .4 * K ? b.calmT + dt : 0;
        if (b.pts.some(function (p) { return p.gnd; }) || b.calmT > .3) {
          b.state = "ground"; b.landT = clock; b.calmT = 0;
          onLand(b);
        }
      }
      if (b.state === "ground" && b.fate === "creature" && b.wait <= 0) {
        var v = b.pts.reduce(function (m, p) { return Math.max(m, Math.hypot(p.x - p.px, p.y - p.py)); }, 0);
        b.calmT = v < .6 * K ? b.calmT + dt : 0;
        if (b.calmT > .25 || clock - b.landT > 1.6) form(b);
      }
    });

    P.forEach(function (p) {
      if (p.body && p.body.state === "pinned") return;
      if (p.gnd) p.px = p.x - (p.x - p.px) * (p.owner ? .6 : p.ball ? .985 : .45);
    });
  }

  // ---------- Drawing ----------

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, -cam * s * dpr, 0);
    ctx.lineCap = "round";
    C.forEach(function (c) {
      if (!c.stick) return;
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
  }

  function measure() {
    s = window.homeScale ? window.homeScale() : 1;
    dpr = window.devicePixelRatio || 1;
    Wd = window.innerWidth / s; Hd = window.innerHeight / s;
    WW = document.documentElement.scrollWidth / s;
    cv.width = Math.round(window.innerWidth * dpr); cv.height = Math.round(window.innerHeight * dpr);
  }

  function loop(now) {
    cam = window.scrollX / s;
    acc += Math.min(.1, (now - (prevT || now)) / 1000); prevT = now;
    while (acc >= 1 / 60) { step(); acc -= 1 / 60; }
    draw();
    requestAnimationFrame(loop);
  }

  // ---------- Temporary comparison panel ----------

  function restart() {
    var q = new URLSearchParams(location.search);
    q.set("fall", mode); if (joined) q.set("joined", "1"); else q.delete("joined");
    history.replaceState(null, "", location.pathname + "?" + q.toString());
    if (window.siteLenis) window.siteLenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    measure(); build();
    panelState();
  }

  var panel;
  function panelState() {
    panel.querySelectorAll("[data-fall-mode]").forEach(function (btn) { btn.setAttribute("aria-pressed", btn.dataset.fallMode === mode ? "true" : "false"); });
    panel.querySelector("[data-fall-joined]").checked = joined;
  }

  function makePanel() {
    panel = document.createElement("div");
    panel.className = "joints-fall-panel";
    panel.innerHTML =
      '<button type="button" data-fall-mode="fold">Fold</button>' +
      '<button type="button" data-fall-mode="shrink">Shrink</button>' +
      '<button type="button" data-fall-mode="break">Break</button>' +
      '<label><input type="checkbox" data-fall-joined> Joined stick</label>' +
      '<button type="button" data-fall-restart>Start over</button>';
    document.body.appendChild(panel);
    panel.addEventListener("click", function (e) {
      var m = e.target.closest("[data-fall-mode]");
      if (m) { mode = m.dataset.fallMode; restart(); }
      if (e.target.closest("[data-fall-restart]")) restart();
    });
    panel.querySelector("[data-fall-joined]").addEventListener("change", function (e) { joined = e.target.checked; restart(); });
    panelState();
  }

  // TEMPORARY: read-only state for checking the sketch from the console.
  window.homeFall = function () {
    return { cam: cam, crs: crs.map(function (c) { return { cx: Math.round(c.cx), state: c.state, gait: c.gait, down: !!c.down, air: c.air, rise: +c.rise.toFixed(2), slot: Math.round(c.slot), n: c.pts.length, ys: c.pts.map(function (p) { return Math.round(p.y); }) }; }),
      bodies: bodies.map(function (b) { return { fate: b.fate, state: b.state, n: b.sticks.length, x: Math.round(b.pts.reduce(function (a, p) { return a + p.x; }, 0) / b.pts.length) }; }) };
  };

  // ---------- Start ----------

  var ready = false;
  function start() {
    if (ready) { measure(); build(); return; }
    // Reduced motion (spec: animation standard §8): the drawing stays still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 600px)").matches) return;
    cv = document.querySelector("[data-home-joints-world]");
    if (!cv) return;
    ctx = cv.getContext("2d");
    ready = true;
    measure(); build(); makePanel();
    requestAnimationFrame(loop);
  }

  // joints-layout.js lays the drawing out on load and on resize; each time
  // the scene is rebuilt from it (spec §7.1: resizing rebuilds).
  document.addEventListener("home:joints", start);
})();
