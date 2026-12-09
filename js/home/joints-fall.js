(function () {
  // Landing drawing → creatures (home-page-spec §7.1). Phase 2.
  // When Bill Pay starts to show at the right edge, the drawing comes loose:
  // its pieces fall one after another to the floor and become the creatures
  // that walk with the scroll. The visitor can drag, throw and build them.
  //
  // TEMPORARY comparison (Hadar, 9 Dec): three ways a drawing stick becomes
  // a creature stick, picked from a small panel, so Hadar can choose by eye.
  // Once she picks, the panel and the other two ways are deleted.
  //   fold   — a lone stick folds at its middle, like a ruler.
  //   shrink — sticks shorten while they fall.
  //   break  — sticks break at their middle on landing; the half holding a
  //            hinge or a joint stays attached, the rest lies loose.
  // In every mode some lone sticks slide over and join another piece
  // (spec §7.1 "Creature set"). "Joined stick" starts the scene with one
  // stick already joined, as if a visitor had dragged it.
  //
  // PORTED from the approved reference, briefs/home/joints-creatures-reference.md
  // (8 Dec, "joints_creatures_help_guaranteed"): the Verlet solver, gravity,
  // floor grip, think() (walk, pause, look, follow or flee the pointer,
  // catch up with the scroll, fall down, get helped up or rise after 10 s),
  // the gaits, dragging and throwing, balls joining a creature as a new
  // limb, a hard landing breaking a part off and dragging it back, and
  // standing on the mock. Changes in the port:
  // - World in the landing's design px (1440 × 900); every length in the
  //   reference is multiplied by K.
  // - Creatures are built from the drawing; muscle lengths come from each
  //   creature's own legs, with the reference's ratios.
  // - Collision along the whole stick (capsules) while pieces fall.
  // - Hop speed is capped (HOP_MAX) except right after a throw, and walking
  //   creatures don't push each other: both flung creatures ~250px.
  // - Catch-up is faster (Hadar, 9 Dec): a creature far behind and out of
  //   sight comes on from the screen edge.
  // - Balls hop now and then while they roll after the scroll (Hadar, 9 Dec).

  var K = 1.94; // design px per reference px
  var LAND_TH = 27.128; // landing stick thickness (spec §7.1)
  var CRE_TH = 23.12; // creature stick thickness (spec §7.1)
  var CRE_LEN = 89.29; // creature stick length (spec §7.1)
  var JOINT_F = 0.6875; // joint diameter ÷ stick thickness (spec §7.1)
  var CAP = 6; // creatures (Hadar, 9 Dec)
  var DEBRIS_MAX = 10; // loose pieces left on the floor (Hadar, 9 Dec)
  var BALLS_GONE = 5; // balls that vanish in the fall (Hadar, 9 Dec)
  var FALL_SPREAD = 1; // seconds from the first piece leaving to the last
  var SHRINK_S = 0.9; // seconds a falling stick takes to reach creature size
  var VANISH_S = 0.6;
  var G = 0.35 * K;
  var HOP_MAX = 2.5 * K; // upward speed ceiling for creature points, px/step
  var BREAK_V = 12.5 * K; // landing speed that breaks a part off (reference)
  var GRAB_R = 34; // pointer reach, design px
  var FOLD_JOINT = "#ffffff"; // joint drawn at a new fold or break point
  var FOLD_JOINT_ON_WHITE = "#393a3d";
  // Colours for a limb a visitor adds by dropping a ball on a creature:
  // the drawing's stick colours (spec §7.1), never Bill Pay green.
  var LIMB = ["#ffffff", "#393a3d", "#fccb5a", "#f7cac9", "#dccebc", "#456efe", "#e45d5a"];

  // Creature plan, from Hadar's Bill Pay floor sketch (artboard 2591:26647,
  // Template / Work 2591:28215). Priority order for the cap. Sticks by
  // Figma id. join: lone sticks that slide over and join the lead piece,
  // at its free end or at its hinge. foldInstead: in fold mode the lead
  // folds on its own and nothing joins it.
  var PLAN = [
    { lead: "2634:5810", join: [{ id: "2634:5839", to: "end" }], foldInstead: true, gait: "worm" }, // beige + red, end to end
    { lead: "2634:5833", join: [{ id: "2634:5801", to: "hinge" }], gait: "star" }, // e + yellow: three legs
    { lead: "2634:5816", join: [{ id: "2633:32500", to: "end" }, { id: "2634:5822", to: "hinge" }], gait: "quad", joinedGait: "worm" }, // b + two: four sticks
    { lead: "2634:5826", gait: "inch" }, // d: blue + pink ∧
    { lead: "2634:5792", gait: "asym" }, // a: white + dark V
    { lead: "2634:5804", join: [{ id: "2634:5798", to: "end" }], foldInstead: true, gait: "scuttle" }, // pink + white
    { lead: "2633:32495", gait: "star" } // c, wide windows only
  ];
  // "Joined stick": the lone yellow stick's upper end dragged onto the free
  // end of the blue stick in group b. That creature is a worm (Hadar, 9 Dec).
  var JOIN = { id: "2634:5822", from: [900.55, 406.18], to: [974.97, 432.59] };

  var MODES = ["fold", "shrink", "break"];
  var params = new URLSearchParams(location.search);
  var mode = MODES.indexOf(params.get("fall")) >= 0 ? params.get("fall") : "fold";
  var joined = params.get("joined") === "1";

  var cv, ctx, dpr = 1, s = 1, Wd = 1440, Hd = 900, WW = 2880, releaseX = 0;
  var cam = 0, last = 0, sv = 0, started = false, clock = 0, t0 = 0, acc = 0, prevT = 0;
  var P = [], C = [], bodies = [], crs = [], rects = [], debris = 0;
  var mouse = null, drag = null, flash = [];
  var seed = 11;
  function rnd() { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  function floorOf(p) { return Hd - p.r; }
  function dist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function pinned(p) { return p.body && p.body.state === "pinned"; }
  function remove(arr, x) { var i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); }

  function mkpt(x, y, r) {
    var p = { x: x, y: y, px: x, py: y, sx: x, r: r, body: null, cr: null, owner: null, gnd: false };
    P.push(p);
    return p;
  }

  function mkstick(a, b, col, j1, j2, th, after) {
    var len = dist(a, b);
    var c = { a: a, b: b, len: len, len0: len, lenS: Math.min(len * CRE_TH / LAND_TH, CRE_LEN), k: 1, col: col, j1: j1, j2: j2, th: th, stick: true };
    if (after && C.indexOf(after) >= 0) C.splice(C.indexOf(after) + 1, 0, c); else C.push(c);
    return c;
  }

  function stickPoints(sticks) {
    var set = [];
    sticks.forEach(function (c) { if (set.indexOf(c.a) < 0) set.push(c.a); if (set.indexOf(c.b) < 0) set.push(c.b); });
    return set;
  }

  function degree(p, sticks) { return sticks.filter(function (c) { return c.a === p || c.b === p; }).length; }

  function mkbody(sticks, fate, state) {
    var b = { sticks: sticks, pts: stickPoints(sticks), state: state || "pinned", fate: fate, gait: null, rel: 0, landT: 0, calmT: 0, wait: 0, vanish: 0 };
    b.pts.forEach(function (p) { p.body = b; });
    bodies.push(b);
    return b;
  }

  function mkdebris(sticks) {
    var b = mkbody(sticks, "debris", "ground");
    b.landT = clock;
    if (++debris > DEBRIS_MAX) b.vanish = clock;
    return b;
  }

  // ---------- Scene from the drawing ----------

  function build() {
    var J = window.homeJoints;
    seed = 11; P = []; C = []; bodies = []; crs = []; flash = []; debris = 0;
    started = false; clock = 0; acc = 0; drag = null;
    last = cam;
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
    C.slice().forEach(function (c) {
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
      mkbody(group, null);
    });
    balls.sort(function (p, q) { return p.x - q.x; });
    balls.forEach(function (p, i) {
      var b = mkbody([], "ball");
      b.pts = [p]; p.body = b;
      // Every fourth ball, left to right, vanishes in the fall.
      b.gone = i % 4 === 3 && Math.floor(i / 4) < BALLS_GONE;
    });

    // Fates. Bodies with none fall, break apart and stay behind.
    function bodyOf(id) { return byId[id] ? byId[id].a.body : null; }
    var count = 0;
    PLAN.forEach(function (e) {
      var lead = bodyOf(e.lead);
      if (!lead || lead.fate || count >= CAP) return;
      count++;
      lead.gait = e.gait;
      // With the joined stick the b creature is the worm, so the beige + red
      // one walks another way (no two creatures alike, Hadar, 9 Dec).
      if (joined && e.gait === "worm" && bodyOf(JOIN.id) !== lead) lead.gait = "lope";
      if (joined && e.joinedGait && bodyOf(JOIN.id) === lead) { lead.fate = "creature"; lead.gait = e.joinedGait; return; }
      if (mode === "fold" && e.foldInstead && lead.sticks.length === 1) { lead.fate = "fold"; return; }
      lead.fate = "creature";
      (e.join || []).forEach(function (j) {
        var part = bodyOf(j.id);
        if (!part || part === lead || part.fate || part.sticks.length !== 1) return;
        part.fate = "join"; part.target = lead; part.attach = j.to;
        lead.wait++;
      });
    });
    bodies.forEach(function (b) { if (!b.fate) b.fate = "break"; });
    if (J.svg) J.svg.style.visibility = "hidden";
  }

  // The fall: one piece first, the rest one after another (Hadar, 9 Dec).
  function release() {
    started = true; t0 = clock;
    var order = bodies.slice();
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    order.forEach(function (b, i) {
      b.rel = clock + (i === 0 ? 0 : .15 + (FALL_SPREAD - .15) * i / (order.length - 1)) + rnd() * .04;
      if (b.sticks.length) {
        // A small spin, so a stick tumbles as it falls instead of dropping flat.
        var w = (rnd() < .5 ? -1 : 1) * (.5 + rnd()) * K;
        b.sticks.forEach(function (c) { c.a.spin = w; c.b.spin = -w; });
      }
    });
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
    remove(C, c);
    b.sticks = [s1, s2];
    b.pts = stickPoints(b.sticks);
    m.body = b;
    b.fate = "creature";
  }

  // Every stick splits at its middle. A half keeps an end that is shared
  // (hinge or joint) and stays with it; a half with a free end is loose.
  // Returns the kept groups and the loose halves.
  function breakApart(b) {
    var keep = [], loose = [];
    b.sticks.slice().forEach(function (c) {
      var mx = (c.a.x + c.b.x) / 2, my = (c.a.y + c.b.y) / 2;
      var j = jointOn(c.col);
      var m1 = mkpt(mx, my, c.a.r), m2 = mkpt(mx, my, c.a.r);
      var nx = -(c.b.y - c.a.y), nl = Math.hypot(nx, c.b.x - c.a.x) || 1;
      var kick = 2.2 * K * (rnd() < .5 ? 1 : -1);
      m1.px = m1.x - (c.a.x - mx) / 60 + nx / nl * kick * .3; m1.py = m1.y + 1.5 * K;
      m2.px = m2.x - (c.b.x - mx) / 60 - nx / nl * kick * .3; m2.py = m2.y + 1.5 * K;
      var h1 = mkstick(c.a, m1, c.col, c.j1, j, c.th, c);
      var h2 = mkstick(m2, c.b, c.col, j, c.j2, c.th, h1);
      h1.lenS = h2.lenS = c.lenS / 2; h1.len0 = h2.len0 = c.len0 / 2;
      (degree(c.a, b.sticks) > 1 ? keep : loose).push(h1);
      (degree(c.b, b.sticks) > 1 ? keep : loose).push(h2);
      remove(C, c);
    });
    remove(bodies, b);
    // Kept halves regroup by shared points (a chain can split in two).
    var made = [];
    keep.forEach(function (h) {
      var home = made.filter(function (g) { return g.some(function (o) { return o.a === h.a || o.a === h.b || o.b === h.a || o.b === h.b; }); });
      if (!home.length) made.push([h]);
      else { home[0].push(h); for (var i = 1; i < home.length; i++) { home[0].push.apply(home[0], home[i]); remove(made, home[i]); } }
    });
    return { made: made, loose: loose };
  }

  function mid(c) { return { x: (c.a.x + c.b.x) / 2, y: (c.a.y + c.b.y) / 2 }; }

  function onLand(b) {
    if (b.fate === "fold") return fold(b);
    if (b.fate === "break") {
      var r = breakApart(b);
      r.made.concat(r.loose.map(function (h) { return [h]; })).forEach(mkdebris);
      return;
    }
    if (mode !== "break") return;
    if (b.fate === "creature" && b.sticks.length > 1) {
      var rc = breakApart(b);
      // The biggest kept group is the creature; partners join it.
      rc.made.sort(function (x, y) { return y.length - x.length; });
      var nb = rc.made.length ? mkbody(rc.made[0], "creature", "ground") : null;
      if (nb) {
        nb.gait = b.gait; nb.landT = clock; nb.wait = b.wait;
        bodies.forEach(function (o) { if (o.target === b) o.target = nb; });
      }
      rc.made.slice(1).concat(rc.loose.map(function (h) { return [h]; })).forEach(mkdebris);
    } else if (b.fate === "join") {
      // A partner breaks too; its half nearest the creature joins.
      var rj = breakApart(b), T = b.target;
      var tc = T.pts.reduce(function (a, p) { return { x: a.x + p.x / T.pts.length, y: a.y + p.y / T.pts.length }; }, { x: 0, y: 0 });
      rj.loose.sort(function (x, y) { return dist(tc, mid(x)) - dist(tc, mid(y)); });
      var half = mkbody([rj.loose[0]], "join", "ground");
      half.target = T; half.attach = b.attach; half.landT = clock;
      rj.loose.slice(1).forEach(function (h) { mkdebris([h]); });
    }
  }

  // A lone stick slides to the piece it belongs to and joins it.
  function joinStep(b) {
    var T = b.target;
    if (!b.landT || !T.landT || clock < Math.max(b.landT, T.landT) + .35) return;
    if (clock > Math.max(b.landT, T.landT) + 4) {
      // Never reached it (stuck under the pile): stays behind instead.
      if (b.joint) remove(C, b.joint);
      remove(bodies, b); mkdebris(b.sticks); T.wait--;
      return;
    }
    if (!b.joint) {
      var tps = T.pts.filter(function (p) { var d = degree(p, T.sticks); return b.attach === "hinge" ? d > 1 : d === 1; });
      var best = null, bd = 1e9;
      b.pts.forEach(function (p) { tps.forEach(function (q) { var dd = dist(p, q); if (dd < bd) { bd = dd; best = [p, q]; } }); });
      if (!best) return;
      // Pulls only the joining stick; the piece it joins stays put.
      b.joint = { a: best[0], b: best[1], len: bd, k: .5, col: null, oneWay: true };
      C.push(b.joint);
    }
    b.joint.len = Math.max(0, b.joint.len - 6 * K);
    if (dist(b.joint.a, b.joint.b) > 3) return;
    var from = b.joint.a, to = b.joint.b;
    remove(C, b.joint);
    b.sticks.forEach(function (c) { if (c.a === from) c.a = to; if (c.b === from) c.b = to; });
    remove(P, from);
    T.sticks = T.sticks.concat(b.sticks);
    T.pts = stickPoints(T.sticks);
    T.pts.forEach(function (p) { p.body = T; });
    T.wait--; T.calmT = 0;
    remove(bodies, b);
  }

  // ---------- Creatures (gaits from the reference) ----------

  function con(a, b, len, k) { var c = { a: a, b: b, len: len, k: k, col: null }; C.push(c); return c; }

  // Apex of a triangle on base (-g/2, 0)–(g/2, 0) with sides la, lb, above it.
  function apex(g, la, lb) {
    var x = (la * la - lb * lb) / (2 * g);
    return { x: x, y: -Math.sqrt(Math.max(1, la * la - Math.pow(x + g / 2, 2))) };
  }

  function form(b) {
    var sticks = b.sticks, pts = b.pts, gait = b.gait || "inch";
    function deg(p) { return degree(p, sticks); }
    function len(p, q) { var c = sticks.filter(function (k) { return (k.a === p && k.b === q) || (k.a === q && k.b === p); })[0]; return c ? c.len : 0; }
    function other(c, p) { return c.a === p ? c.b : c.a; }
    var ends = pts.filter(function (p) { return deg(p) === 1; });
    var hubs = pts.filter(function (p) { return deg(p) === 3; });
    var mids = pts.filter(function (p) { return deg(p) === 2; });
    var pose, feet, drive;

    if (sticks.length === 3 && hubs.length === 1 && gait !== "worm") {
      // Three legs on a head (reference creature 3).
      var hub = hubs[0];
      ends.sort(function (p, q) { return p.x - q.x; });
      var h = Math.min.apply(null, ends.map(function (f) { return len(hub, f); })) * .82;
      var xs = ends.map(function (f, i) { return (i - 1) * Math.sqrt(Math.max(1, Math.pow(len(hub, f), 2) - h * h)); });
      pose = new Map([[hub, { x: 0, y: -h }]].concat(ends.map(function (f, i) { return [f, { x: xs[i], y: 0 }]; })));
      feet = ends;
      var r1 = xs[1] - xs[0], r2 = xs[2] - xs[1];
      var m1 = con(ends[0], ends[1], r1, .4), m2 = con(ends[1], ends[2], r2, .4);
      drive = function (c, ph, amp) { var a = ph * 6.283; m1.len = r1 + amp * r1 * .39 * Math.sin(a) + c.look; m2.len = r2 + amp * r2 * .39 * Math.sin(a + 1.57) - c.look; };
      gait = "star";
    } else if (sticks.length === 4 && hubs.length === 1 && mids.length === 1 && gait !== "worm") {
      // Four sticks: a back between two hips, a leg at each hip, a neck.
      var H = hubs[0], A = mids[0];
      var atA = sticks.filter(function (k) { return k.a === A || k.b === A; });
      var back = atA.filter(function (k) { return other(k, A) === H; })[0];
      if (!back) return formChain(b);
      var RF = other(atA.filter(function (k) { return k !== back; })[0], A);
      var atH = sticks.filter(function (k) { return (k.a === H || k.b === H) && k !== back; });
      var FF = other(atH[0], H), HD = other(atH[1], H);
      var Lb = back.len, Lr = len(A, RF), Lf = len(H, FF), Ln = len(H, HD);
      pose = new Map([
        [RF, { x: -Lb / 2 - .25 * Lr, y: 0 }], [A, { x: -Lb / 2, y: -.97 * Lr }],
        [H, { x: Lb / 2, y: -.97 * Lf }], [FF, { x: Lb / 2 + .25 * Lf, y: 0 }],
        [HD, { x: Lb / 2 + .57 * Ln, y: -.97 * Lf - .82 * Ln }]
      ]);
      feet = [RF, FF];
      var hold = function (p, q, k) { var u = pose.get(p), v = pose.get(q); return con(p, q, Math.hypot(v.x - u.x, v.y - u.y), k); };
      hold(A, FF, .3); hold(H, RF, .3);
      var neck = hold(HD, A, .2), neck0 = neck.len;
      var gq = pose.get(FF).x - pose.get(RF).x, mq = con(RF, FF, gq, .4);
      drive = function (c, ph, amp) { var a = ph * 6.283; mq.len = gq + amp * gq * .22 * Math.sin(a) + c.look; neck.len = neck0 + amp * 4 * K * Math.sin(2 * a) - c.look * .5; };
      gait = "quad";
    } else if (sticks.length === 2 && mids.length === 1) {
      var m = mids[0];
      ends.sort(function (p, q) { return p.x - q.x; });
      var la = len(ends[0], m), lb = len(m, ends[1]);
      var ratio = { worm: .97, asym: .66, scuttle: .5, inch: .8, lope: .72 }[gait] || .8;
      var g = (la + lb) * ratio;
      pose = new Map([[ends[0], { x: -g / 2, y: 0 }], [m, apex(g, la, lb)], [ends[1], { x: g / 2, y: 0 }]]);
      feet = ends;
      var mu = con(ends[0], ends[1], g, gait === "asym" ? .5 : .35);
      if (gait === "worm") {
        // Worm: lies low; a hump rises and falls as it squeezes along.
        drive = function (c, ph, amp) { mu.len = g * (1 - .2 * amp * (.5 - .5 * Math.cos(ph * 6.283))) + c.look; };
      } else if (gait === "asym") {
        // Reference creature 2: slow squeeze, quick release.
        drive = function (c, ph, amp) { var u = ph % 1, v = u < .78 ? u / .78 : 1 - (u - .78) / .22; mu.len = g - amp * g * .53 * v + c.look * 1.2; };
      } else if (gait === "lope") {
        // A quick stride, then a rest for half the cycle.
        drive = function (c, ph, amp) { mu.len = g - amp * g * .45 * Math.max(0, Math.sin(ph * 6.283)) + c.look; };
      } else if (gait === "scuttle") {
        // Tall and quick: short fast steps.
        drive = function (c, ph, amp) { mu.len = g - amp * g * .3 * (.5 - .5 * Math.cos(ph * 6.283)) + c.look; };
      } else {
        // Reference creature 1: inchworm.
        drive = function (c, ph, amp) { mu.len = g - amp * g * .6 * (.5 - .5 * Math.cos(ph * 6.283)) + c.look * 1.5; };
      }
    } else {
      return formChain(b);
    }
    finish(b, pose, feet, drive, gait);
  }

  // A chain lies flat as a worm; anything else a visitor built walks on its
  // two lowest points (spec §7.1 "Gait for user-built structures").
  function formChain(b) {
    var pts = b.pts, sticks = b.sticks, gait;
    var ends = pts.filter(function (p) { return degree(p, sticks) === 1; });
    var chain = ends.length === 2 ? orderChain(ends[0], sticks) : null;
    var pose, feet;
    if (chain) {
      if (chain[0].x > chain[chain.length - 1].x) chain.reverse();
      var x = 0; pose = new Map([[chain[0], { x: 0, y: 0 }]]);
      for (var i = 1; i < chain.length; i++) { x += dist(chain[i - 1], chain[i]) * .97; pose.set(chain[i], { x: x, y: 0 }); }
      pose.forEach(function (v) { v.x -= x / 2; });
      for (var k = 0; k + 2 < chain.length; k++) con(chain[k], chain[k + 2], dist(chain[k], chain[k + 1]) + dist(chain[k + 1], chain[k + 2]), .04);
      feet = [chain[0], chain[chain.length - 1]];
      gait = "worm";
    } else {
      var cx0 = pts.reduce(function (a, p) { return a + p.x; }, 0) / pts.length;
      pose = new Map(pts.map(function (p) { return [p, { x: p.x - cx0, y: p.y - floorOf(p) }]; }));
      feet = pts.slice().sort(function (p, q) { return q.y - p.y; }).slice(0, 2).sort(function (p, q) { return p.x - q.x; });
      gait = "chain";
    }
    var f0 = pose.get(feet[0]), f1 = pose.get(feet[1]);
    var gg = Math.abs(f1.x - f0.x) || 40 * K, mc = con(feet[0], feet[1], gg, .35);
    var drive = gait === "worm"
      ? function (c, ph, amp) { mc.len = gg * (1 - .18 * amp * (.5 - .5 * Math.cos(ph * 6.283))) + c.look; }
      : function (c, ph, amp) { mc.len = gg + amp * gg * .3 * Math.sin(ph * 6.283) + c.look; };
    finish(b, pose, feet, drive, gait);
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

  var FREQ = { star: 1.3, worm: .55, asym: .7, scuttle: 1.7, quad: .9, inch: .8, lope: 1.1, chain: .8 };
  var SLOT = [-.32, -.19, -.06, .07, .2, .33, .43];

  function finish(b, pose, feet, drive, gait) {
    var pts = b.pts;
    pts.forEach(function (p) { var v = pose.get(p); p.ox = v.x; p.oy = v.y; });
    var c = {
      body: b, pts: pts, feet: feet.slice(), drive: drive, gait: gait, worm: gait === "worm",
      dir: rnd() < .5 ? 1 : -1, state: "walk", t: 1 + rnd() * 3, ph: rnd(), amp: 0, look: 0, lookT: 0, lt: 0, boost: 1,
      hurry: .75 + rnd() * .5, hur: 0, sep: 0, bk: 0, cx: 0, downT: 0, lowT: 0, rock: 0, rise: .9, help: null, helper: null, thrown: 0,
      f: FREQ[gait] * (.85 + rnd() * .3), curious: gait !== "asym", shy: gait === "asym", gy: Hd - pts[0].r
    };
    c.feet.forEach(function (f) { f.owner = c; });
    pts.forEach(function (p) { p.cr = c; });
    crs.push(c);
    crs.forEach(function (o, i) { o.slot = SLOT[i % SLOT.length] * Wd; });
    b.state = "creature";
  }

  // ---------- Pointer (ported from the reference) ----------

  function near(m) {
    var best = null, bd = GRAB_R;
    P.forEach(function (p) { if (pinned(p) || p.body.vanish) return; var dd = dist(p, m); if (dd < bd) { bd = dd; best = p; } });
    return best;
  }
  function target(b) {
    var best = null, bd = 40;
    P.forEach(function (p) { if (p === b || !p.cr) return; var dd = dist(p, b); if (dd < bd) { bd = dd; best = p; } });
    return best;
  }

  function drop() {
    var b = drag; drag = null;
    document.documentElement.removeAttribute("data-joints-cursor");
    if (!b) return;
    if (b.cr) { b.cr.thrown = clock + 1.2; return; }
    if (!b.ball) return;
    var p = target(b);
    if (!p) return;
    var c = p.cr, th = c.body.sticks.length ? c.body.sticks[0].th : CRE_TH;
    if (b.home === c && b.saved) {
      var back = b.saved.filter(function (k) { var o = k.a === b ? k.b : k.a; return c.pts.indexOf(o) >= 0; });
      C.push.apply(C, back);
      back.forEach(function (k) { if (k.stick) c.body.sticks.push(k); });
      if (b.wasFoot) { b.owner = c; c.feet.push(b); }
      b.home = null; b.saved = null;
    } else {
      var L = Math.max(32 * K, Math.min(50 * K, dist(b, p)));
      var col = LIMB[C.length % LIMB.length];
      if (col === b.col) col = LIMB[(C.length + 1) % LIMB.length];
      var nk = mkstick(p, b, col, FOLD_JOINT, b.col, th);
      nk.len = nk.len0 = nk.lenS = L; nk.added = true;
      c.body.sticks.push(nk);
    }
    remove(bodies, b.body);
    b.ball = false; b.cr = c; b.body = c.body; b.r = th / 2;
    c.pts.push(b); c.body.pts.push(b);
    flash.push({ p: b, t: 1 });
  }

  function breakOff(p) {
    var c = p.cr;
    if (!c || c.pts.length < 3 || c.bk > 0) return;
    c.bk = 1.2;
    p.saved = C.filter(function (k) { return k.a === p || k.b === p; });
    p.saved.forEach(function (k) { remove(C, k); remove(c.body.sticks, k); });
    var s0 = p.saved.filter(function (k) { return k.stick; })[0];
    p.col = s0 ? (s0.a === p ? s0.j1 : s0.j2) : FOLD_JOINT;
    p.home = c; p.wasFoot = c.feet.indexOf(p) >= 0;
    if (p.wasFoot) { remove(c.feet, p); p.owner = null; }
    remove(c.pts, p); remove(c.body.pts, p);
    p.cr = null; p.ball = true; p.r = window.homeJoints.jointR;
    var bb = mkbody([], "ball", "ground"); bb.pts = [p]; p.body = bb;
    p.py = p.y + 5; p.px = p.x - (rnd() - .5) * 8;
    flash.push({ p: p, t: 1 });
  }

  function rock(c, v, side) { c.pts.forEach(function (p) { if (p === drag) return; if (c.feet.indexOf(p) >= 0) { p.py -= K; } else { p.py += v; p.px -= side * 1.5 * K; } }); }
  function getUp(c) { c.rise = .7; c.downT = 0; c.lowT = 0; c.down = false; if (c.helper) { c.helper.help = null; c.helper = null; } }

  function think(c, dt) {
    var cx = c.pts.reduce(function (a, p) { return a + p.x; }, 0) / c.pts.length; c.cx = cx; c.t -= dt; c.boost = 1; c.sep -= dt; c.bk -= dt;
    c.air = c.pts.indexOf(drag) >= 0 || !c.feet.some(function (f) { return f.gnd; });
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
    // Left far behind and out of sight: it comes on from just past the
    // screen edge and runs in from there (spec §7.1 "runs in").
    if (Math.abs(off) > .85 * Wd && c.pts.indexOf(drag) < 0) {
      var edge = off > 0 ? cam - 60 * K : cam + Wd + 60 * K, shift = edge - cx;
      var span = c.pts.reduce(function (m, p) { return Math.max(m, Math.abs(p.x - cx)); }, 0);
      if ((off > 0 && cx + span < cam) || (off < 0 && cx - span > cam + Wd)) {
        c.pts.forEach(function (p) { p.x += shift; p.px += shift; p.sx += shift; });
        cx += shift; c.cx = cx; off -= shift; far = Math.abs(off) - .22 * Wd;
      }
    }
    // Catch-up: faster than the reference (Hadar, 9 Dec).
    if (far > 0) { c.dir = off > 0 ? 1 : -1; c.state = "walk"; c.t = Math.max(c.t, .3); c.hur = 1; c.boost = 1 + Math.min(4.5, far / Wd * 10) * c.hurry; }
    else {
      if (c.hur) { c.hur = 0; c.state = "pause"; c.t = .6 + rnd() * .7; }
      if (c.sep <= 0) for (var i = 0; i < crs.length; i++) { var o = crs[i]; if (o === c) continue; var d2 = cx - o.cx; if (Math.abs(d2) < 55 * K && rnd() < .03) { c.dir = d2 > 0 ? 1 : -1; c.state = "walk"; c.t = .9; c.sep = 2.5; break; } }
      if (c.sep > 1.5) { /* keep the separation step */ }
      else if (c.state !== "pause" && Math.abs(sv) > .3 * K) { c.dir = sv > 0 ? 1 : -1; c.state = "walk"; c.t = Math.max(c.t, .4); c.boost = 1 + Math.min(1.6, Math.abs(sv) / K * .08); }
      else if (mouse && !c.hur) {
        var mdx = mouse.x + c.slot * .35 - cx;
        if (c.shy && Math.abs(mouse.x - cx) < 140 * K) { c.dir = mouse.x > cx ? -1 : 1; c.state = "walk"; c.t = Math.max(c.t, .6); c.boost = 1.9; }
        else if (c.curious && Math.abs(mdx) > 70 * K) { c.dir = mdx > 0 ? 1 : -1; if (c.state !== "walk" && c.t <= 0) { c.state = "walk"; c.t = 1 + rnd() * 2; } }
        else if (c.curious && c.state === "walk") { c.state = "look"; c.t = .8 + rnd() * 1.5; }
      }
    }
    if (c.t <= 0) {
      if (c.state === "walk") { c.state = rnd() < .5 ? "pause" : "look"; c.t = .6 + rnd() * 1.8; }
      else { c.state = "walk"; c.t = 1.5 + rnd() * 4; if (!mouse && rnd() < .3) c.dir *= -1; }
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
  // balls pass over the pile without pushing it (debris stays behind).
  function collides(A, B) {
    if (A.target === B || B.target === A) return false; // joining
    if (A.state === "pinned" && B.state === "pinned") return false;
    if (A.state === "fall" || B.state === "fall") return true;
    if (A.fate === "ball" || B.fate === "ball") return false;
    return A.state !== "creature" && B.state !== "creature";
  }

  function capsules() {
    var caps = [];
    C.forEach(function (c) { if (c.stick && !c.a.body.vanish) caps.push({ a: c.a, b: c.b, r: c.th / 2, body: c.a.body }); });
    P.forEach(function (p) { if (p.ball && !p.body.vanish) caps.push({ a: p, b: p, r: p.r, body: p.body }); });
    for (var i = 0; i < caps.length; i++) for (var j = i + 1; j < caps.length; j++) {
      var A = caps[i], B = caps[j];
      if (A.body === B.body || !collides(A.body, B.body)) continue;
      var st = closest(A.a, A.b, B.a, B.b), s1 = st[0], t1 = st[1];
      var ax = lerp(A.a.x, A.b.x, s1), ay = lerp(A.a.y, A.b.y, s1), bx = lerp(B.a.x, B.b.x, t1), by = lerp(B.a.y, B.b.y, t1);
      var dx = bx - ax, dy = by - ay, dd = Math.hypot(dx, dy), R = A.r + B.r;
      if (dd >= R || dd < 1e-4) continue;
      // A piece still in the drawing doesn't move; the other takes it all.
      var mA = A.body.state === "pinned" || A.a === drag ? 0 : 1, mB = B.body.state === "pinned" || B.a === drag ? 0 : 1;
      if (mA + mB === 0) continue;
      var push = (R - dd) / dd, nx = dx * push, ny = dy * push, fa = mA / (mA + mB), fb = mB / (mA + mB);
      var wa = A.a === A.b ? [1, 0] : [1 - s1, s1], wb = B.a === B.b ? [1, 0] : [1 - t1, t1];
      A.a.x -= nx * wa[0] * fa; A.a.y -= ny * wa[0] * fa; if (A.b !== A.a) { A.b.x -= nx * wa[1] * fa; A.b.y -= ny * wa[1] * fa; }
      B.a.x += nx * wb[0] * fb; B.a.y += ny * wb[0] * fb; if (B.b !== B.a) { B.b.x += nx * wb[1] * fb; B.b.y += ny * wb[1] * fb; }
    }
  }

  // The dossier visuals are surfaces: a creature can stand on a mock and
  // fall off it (reference: solid()).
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

  function step() {
    var dt = 1 / 60;
    clock += dt; sv = cam - last; last = cam;
    if (!started && cam + Wd > releaseX) release();

    if (mode === "shrink" && started) {
      var u = ease(Math.min(1, (clock - t0) / SHRINK_S));
      C.forEach(function (c) { if (!c.stick || c.added) return; c.len = lerp(c.len0, c.lenS, u); c.th = lerp(LAND_TH, CRE_TH, u); c.a.r = c.b.r = c.th / 2; });
    }

    bodies.slice().forEach(function (b) {
      if (b.state === "pinned" && started && clock > b.rel) {
        b.state = "fall";
        b.pts.forEach(function (p) { if (p.spin) p.px = p.x - p.spin; });
        if (b.gone) b.vanish = clock;
      }
      if (b.fate === "join") joinStep(b);
      if (b.vanish && clock - b.vanish > VANISH_S) {
        b.sticks.forEach(function (c) { remove(C, c); });
        b.pts.forEach(function (p) { if (p !== drag) remove(P, p); });
        remove(bodies, b);
      }
    });
    crs.forEach(function (c) { think(c, dt); });

    P.forEach(function (p) {
      if (pinned(p)) { p.px = p.x; p.py = p.y; return; }
      if (p === drag) { p.px = p.x; p.py = p.y; p.x = mouse.x; p.y = mouse.y; p.sx = p.x; return; }
      var vx = (p.x - p.px) * .995, vy = (p.y - p.py) * .995;
      if (p.cr && !(p.cr.thrown > clock) && vy < -HOP_MAX) vy = -HOP_MAX;
      p.px = p.x; p.py = p.y; p.sx = p.x; p.x += vx; p.y += vy + G; p.vy = vy + G;
      if (p.ball && p.gnd && Math.abs(sv) > .2 * K) {
        p.x += sv * .05;
        // Now and then a ball hops as it rolls (Hadar, 9 Dec).
        if (rnd() < .012) p.py = p.y + (2.5 + rnd() * 2.5) * K;
      }
    });

    for (var it = 0; it < 8; it++) {
      C.forEach(function (c) {
        var dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, dd = Math.hypot(dx, dy) || .001, df = (dd - c.len) / dd * c.k;
        var wa = .5, wb = .5;
        if (c.a === drag || pinned(c.a)) { wa = 0; wb = 1; } else if (c.b === drag || pinned(c.b) || c.oneWay) { wa = 1; wb = 0; }
        c.a.x += dx * df * wa; c.a.y += dy * df * wa; c.b.x -= dx * df * wb; c.b.y -= dy * df * wb;
      });
      // Reference point collisions (balls with each other and with creatures).
      for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) {
        var A = P[a], B = P[b];
        if (A.body === B.body || pinned(A) || pinned(B)) continue;
        if (!(A.cr || A.ball) || !(B.cr || B.ball) || (A.cr && B.cr)) continue;
        var dx2 = B.x - A.x, dy2 = B.y - A.y, d2 = Math.hypot(dx2, dy2), R2 = A.r + B.r + 2 * K;
        if (d2 > 0 && d2 < R2) {
          var kk = (R2 - d2) / d2 * .5, wa2 = A === drag ? 0 : B === drag ? 1 : .5, wb2 = 1 - wa2;
          A.x -= dx2 * kk * wa2 * 2; A.y -= dy2 * kk * wa2 * 2; B.x += dx2 * kk * wb2 * 2; B.y += dy2 * kk * wb2 * 2;
        }
      }
      capsules();
      crs.forEach(function (c) {
        if (c.rise <= 0) return;
        c.pts.forEach(function (p) { if (p.ox === undefined || p === drag) return; p.x += (c.cx + p.ox - p.x) * .12; p.y += (c.gy + p.oy - p.y) * .12; p.px = p.x; p.py = p.y; });
      });
      P.forEach(function (p) {
        if (pinned(p) || p === drag) return;
        if (p.y > floorOf(p)) p.y = floorOf(p);
        p.x = Math.max(p.r, Math.min(WW - p.r, p.x));
        solid(p);
        if (p.owner && p.gnd && (p.x - p.sx) * p.owner.dir < 0) p.x = p.sx;
      });
    }

    // A hard landing breaks a part off a creature (reference).
    var hits = [];
    P.forEach(function (p) { if (p.cr && p.gnd && !p.wasG && p.vy > BREAK_V && p !== drag) hits.push(p); p.wasG = p.gnd; });
    hits.forEach(breakOff);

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
      if (b.state === "ground" && b.fate === "creature" && b.wait <= 0 && bodies.indexOf(b) >= 0) {
        var v = b.pts.reduce(function (m, p) { return Math.max(m, Math.hypot(p.x - p.px, p.y - p.py)); }, 0);
        b.calmT = v < .6 * K ? b.calmT + dt : 0;
        if (b.calmT > .25 || clock - b.landT > 1.6) form(b);
      }
    });

    P.forEach(function (p) {
      if (pinned(p) || p === drag) return;
      if (p.gnd) p.px = p.x - (p.x - p.px) * (p.owner ? .6 : p.ball ? .985 : .45);
    });
  }

  // ---------- Drawing ----------

  function alphaOf(b) { return b && b.vanish ? Math.max(0, 1 - (clock - b.vanish) / VANISH_S) : 1; }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, -cam * s * dpr, 0);
    ctx.lineCap = "round";
    C.forEach(function (c) {
      if (!c.stick) return;
      ctx.globalAlpha = alphaOf(c.a.body);
      ctx.strokeStyle = c.col; ctx.lineWidth = c.th;
      ctx.beginPath(); ctx.moveTo(c.a.x, c.a.y); ctx.lineTo(c.b.x, c.b.y); ctx.stroke();
      var r = c.th * JOINT_F / 2;
      ctx.fillStyle = c.j1; ctx.beginPath(); ctx.arc(c.a.x, c.a.y, r, 0, 6.283); ctx.fill();
      ctx.fillStyle = c.j2; ctx.beginPath(); ctx.arc(c.b.x, c.b.y, r, 0, 6.283); ctx.fill();
    });
    P.forEach(function (p) {
      if (!p.ball) return;
      ctx.globalAlpha = alphaOf(p.body);
      ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    });
    ctx.globalAlpha = 1;
    // Reference: a ring on the joint a dragged ball will join, and a ring
    // that spreads where a part joins or breaks off.
    if (drag && drag.ball) {
      var tp = target(drag);
      if (tp) { ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(tp.x, tp.y, tp.r + 7 * K, 0, 6.283); ctx.stroke(); }
    }
    flash = flash.filter(function (f) { return (f.t -= .03) > 0; });
    flash.forEach(function (f) { ctx.strokeStyle = "rgba(0,0,0," + f.t * .4 + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f.p.x, f.p.y, f.p.r + (4 + (1 - f.t) * 14) * K, 0, 6.283); ctx.stroke(); });
  }

  function measure() {
    s = window.homeScale ? window.homeScale() : 1;
    dpr = window.devicePixelRatio || 1;
    cam = window.scrollX / s;
    Wd = window.innerWidth / s; Hd = window.innerHeight / s;
    WW = document.documentElement.scrollWidth / s;
    cv.width = Math.round(window.innerWidth * dpr); cv.height = Math.round(window.innerHeight * dpr);
    rects = Array.prototype.map.call(document.querySelectorAll(".dossier-unit__visual"), function (el) {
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
    window.addEventListener("pointerup", function () {
      drop();
      setTimeout(function () { window.homeFallDragged = false; }, 0);
    });
    document.documentElement.addEventListener("pointerleave", function () { mouse = null; drop(); });
    window.addEventListener("blur", function () { mouse = null; drop(); });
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
    return { cam: cam, debris: bodies.filter(function (b) { return b.fate === "debris"; }).length, balls: P.filter(function (p) { return p.ball; }).length,
      crs: crs.map(function (c) { return { gait: c.gait, cx: Math.round(c.cx), state: c.state, down: !!c.down, air: c.air, n: c.pts.length, sticks: c.body.sticks.length, xs: c.pts.map(function (p) { return Math.round(p.x); }), ys: c.pts.map(function (p) { return Math.round(p.y); }) }; }),
      ballsAt: P.filter(function (p) { return p.ball; }).map(function (p) { return [Math.round(p.x), Math.round(p.y)]; }),
      bodies: bodies.map(function (b) { return { fate: b.fate, state: b.state, n: b.sticks.length, x: Math.round(b.pts.reduce(function (a, p) { return a + p.x; }, 0) / Math.max(1, b.pts.length)) }; }) };
  };

  // ---------- Start ----------

  var ready = false;
  function start() {
    if (ready) {
      // Resizing before the fall rebuilds the drawing (spec §7.1); after it,
      // everything stays where it fell (Hadar, 9 Dec).
      measure();
      if (!started) build();
      return;
    }
    // Reduced motion (animation standard §8): the drawing stays still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 600px)").matches) return;
    cv = document.querySelector("[data-home-joints-world]");
    if (!cv) return;
    ctx = cv.getContext("2d");
    ready = true;
    measure(); build(); makePanel(); listen();
    requestAnimationFrame(loop);
  }

  // joints-layout.js lays the drawing out on load and on resize.
  document.addEventListener("home:joints", start);
})();
