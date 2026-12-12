// Landing hull: large balls inside an organic envelope, its burst, and the
// balls that roll into the first creatures (home-page-spec §7.1).
//
// COPIED from Hadar's approved sandbox (artifact QqEWp8fKUwkZQkzWdEkkCU,
// version 1796987231-b1a8, values locked 11 Dec): the envelope, the soap
// bubble pop, the two-stage shatter and the stick growth are unchanged.
// Changes for the page:
// - No canvas or loop of its own. joints-fall.js owns both and calls step()
//   and draw() in its world (design px, x = page x, floor = window bottom).
//   The sandbox's own scale (canvas width / 1440) is 1 here.
// - Only the chosen pop (soap bubble) is kept.
// - The creature engine's values are read from joints-body.js.
// - Where the small balls go (Hadar, 12 Dec). Each small ball carries the
//   hit's own speed (inertia), hops and rolls as the floor allows; nothing
//   aims it. A creature is born where balls that have nearly stopped lie
//   side by side, a stick apart at most, while the rest of the floor still
//   moves (seed()). Touching partners become a stick, which grows and
//   pushes them apart (as in the sandbox). A creature with every stick grown
//   is handed to joints-creatures.js, whose muscles and kicks get it up.
//   Balls their inertia carries off the screen are gone; the rest go to the
//   creature engine once the last creature is born.
//
// Who gets built: the creatures joints-creatures.js builds() names.
(function () {
  'use strict';

  var JB = window.homeJointsBody;

  var DEFAULTS = {
    seed: 7,
    // Layout, in fractions of the window's height (x centre: of its width).
    centerX: 0.72, centerY: 0.50, spreadX: 0.33, spreadY: 0.21, tilt: -8,
    radius: 0.03,          // Hadar, 11 Dec
    // Ball colours: the creatures' colours plus the landing greens (Hadar,
    // 12 Dec: every colour there is; tokens are tuned later). No white: it
    // would vanish on the white envelope.
    outerColours: ['black', 'blue', 'red', 'yellow', 'pink'],
    innerColours: ['green', 'beige', 'white', 'black', 'blue', 'yellow',
      'pink', 'red', 'crimson', 'navy', 'black', 'green'],
    speed: 2.8,            // Hadar, 11 Dec
    drift: 0.075,          // Hadar, 11 Dec
    stiffness: 6, damping: 2.2,
    stretchMax: 180,       // Hadar, 11 Dec
    stretchStiffness: 900, stretchDamping: 60,
    returnStiffness: 140, returnDamping: 9,
    repelRadius: 130,
    repelStrength: 7100,   // Hadar, 11 Dec
    wakeRadius: 160, wakeStrength: 9,
    // Explosion (Hadar, 11 Dec).
    // Burst (Hadar, 12 Dec: fewer big balls off the screen): about three in
    // four medium balls now land on screen (was half at 1200 / 600).
    burstForce: 500, burstUp: 800, shardsPer: 3, shardSpread: 0.6, bounce: 0.7, // bounce: Hadar, 12 Dec
    // The small balls (Hadar, 12 Dec: tuned in the sandbox).
    inertia: 0.95,         // share of the hit's speed a small ball carries (Hadar, 12 Dec)
    rollF: 0.965,          // floor grip: speed kept per 1/60 s while rolling (Hadar, 12 Dec)
    slowV: 400,            // px/s: a ball on the floor this slow may be taken into a creature (Hadar, 12 Dec)
    // Aiming (12 Dec, start values, by eye).
    magnetRange: 110,      // px: partners closer than this pull together
    magnet: 900,           // px/s², the pull (gentle: they roll together, they don't snap)
    margin: 140,           // px: creatures lie at least this far inside the screen's edges
    // When a creature's balls start pulling together and joining (Hadar,
    // 12 Dec, tuned in the sandbox; start values). joinMode 'quiet': every
    // creature once the whole floor is quiet (the version Hadar found
    // mechanical). joinMode 'rules': each creature by these rules together:
    // - one of its balls has landed (the rest join as they arrive), and no
    //   big or medium ball is falling within localR of it (0: no such check);
    // - then a delay of its own, between delayMin and delayMax;
    // - births one at a time, gap s apart (0: no waiting);
    // - two balls pull together as soon as both are on the floor.
    joinMode: 'rules',
    quiet: 0.4,            // 'quiet': s after the last break
    localR: 0,             // px around the creature that must be clear
    delayMin: 0, delayMax: 0, // each creature's own delay, s
    gap: 0.75,             // s between one birth and the next start (Hadar, 12 Dec)
    startAt: 0,            // s after the burst before the first creature may start (Hadar, 12 Dec)
    waitMax: 7             // s after it started: a creature not whole by then is let go as it is
  };

  var STEP = 1 / 120;
  var G = 1800, STOP_V = 4, BOUNCE_MIN = 60; // joints-creatures.js ball()
  // The creatures' colours: the landing drawing's own (Figma frame "מסגרת",
  // joints-layout.js), as tokens (Hadar, 12 Dec).
  var PALETTE = ['black', 'white', 'blue', 'red', 'yellow', 'pink', 'beige', 'green', 'crimson', 'navy']; // not the light green (Hadar, 12 Dec)
  // How a ball taken into a creature rolls and bounces: fixed, the creature
  // engine's own floor (joints-creatures.js ball()), whatever the sliders say.
  var BUILD = { bounce: 0.3, rollF: 0.9 };
  var EXIT = function (t) { return 1 - Math.pow(1 - t, 3); };

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function readColours(el) {
    var cs = getComputedStyle(el), v = function (n) { return cs.getPropertyValue(n).trim(); };
    return {
      fill: v('--landing-hull-fill'), stroke: v('--landing-hull-stroke'),
      balls: { black: v('--landing-hull-ball-black'), blue: v('--landing-hull-ball-blue'), red: v('--landing-hull-ball-red'),
        yellow: v('--landing-hull-ball-yellow'), pink: v('--landing-hull-ball-pink'), beige: v('--landing-hull-ball-beige'),
        white: v('--landing-hull-ball-white'), green: v('--landing-hull-ball-green'),
        crimson: v('--landing-hull-ball-crimson'), navy: v('--landing-hull-ball-navy') }
    };
  }

  // ---------- Geometry (sandbox, unchanged) ----------
  function convexHull(items) {
    if (items.length <= 2) return items.slice();
    var s = items.slice().sort(function (a, b) { return a.x === b.x ? a.y - b.y : a.x - b.x; });
    var cross = function (o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); };
    var lower = [], upper = [], i, p;
    for (i = 0; i < s.length; i++) { p = s[i]; while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
    for (i = s.length - 1; i >= 0; i--) { p = s[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
    upper.pop(); lower.pop();
    return lower.concat(upper);
  }
  function tangent(c1, c2) {
    var dx = c2.x - c1.x, dy = c2.y - c1.y, d = Math.hypot(dx, dy);
    if (d <= Math.abs(c1.r - c2.r) + 0.001) return null;
    var a = Math.atan2(dy, dx) - Math.acos(Math.max(-1, Math.min(1, (c1.r - c2.r) / d)));
    return { c1: c1, c2: c2, a: a, x1: c1.x + Math.cos(a) * c1.r, y1: c1.y + Math.sin(a) * c1.r,
      x2: c2.x + Math.cos(a) * c2.r, y2: c2.y + Math.sin(a) * c2.r };
  }
  function traceHull(ctx, hull) {
    var valid = hull.filter(function (c, i) { return !hull.some(function (o, j) { return i !== j && o.r >= c.r + Math.hypot(c.x - o.x, c.y - o.y); }); });
    ctx.beginPath();
    if (valid.length === 1) { ctx.arc(valid[0].x, valid[0].y, valid[0].r, 0, Math.PI * 2); return; }
    var ts = [];
    for (var i = 0; i < valid.length; i++) { var t = tangent(valid[i], valid[(i + 1) % valid.length]); if (t) ts.push(t); }
    if (!ts.length) return;
    ctx.moveTo(ts[0].x1, ts[0].y1);
    for (var k = 0; k < ts.length; k++) {
      var a = ts[k], n = ts[(k + 1) % ts.length];
      ctx.lineTo(a.x2, a.y2);
      ctx.arc(a.c2.x, a.c2.y, a.c2.r, a.a, n.a, false);
    }
    ctx.closePath();
  }
  function nearestOnPolygon(poly, p) {
    if (poly.length < 3) return { x: poly[0].x, y: poly[0].y, inside: false, d: Math.hypot(p.x - poly[0].x, p.y - poly[0].y) };
    var inside = true, best = null, bestD = Infinity;
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length], ex = b.x - a.x, ey = b.y - a.y;
      if (ex * (p.y - a.y) - ey * (p.x - a.x) < 0) inside = false;
      var len2 = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / len2));
      var qx = a.x + ex * t, qy = a.y + ey * t, d = Math.hypot(p.x - qx, p.y - qy);
      if (d < bestD) { bestD = d; best = { x: qx, y: qy }; }
    }
    if (inside) return { x: p.x, y: p.y, inside: true, d: 0 };
    return { x: best.x, y: best.y, inside: false, d: bestD };
  }
  function outline(hull, step) {
    var ts = [], pts = [];
    for (var i = 0; i < hull.length; i++) { var t = tangent(hull[i], hull[(i + 1) % hull.length]); if (t) ts.push(t); }
    ts.forEach(function (t, i) {
      var n = ts[(i + 1) % ts.length], len = Math.hypot(t.x2 - t.x1, t.y2 - t.y1), k = Math.max(1, Math.round(len / step)), j;
      for (j = 0; j < k; j++) pts.push({ x: t.x1 + (t.x2 - t.x1) * j / k, y: t.y1 + (t.y2 - t.y1) * j / k });
      var sweep = n.a - t.a; while (sweep < 0) sweep += Math.PI * 2;
      var m = Math.max(1, Math.round(sweep * t.c2.r / step));
      for (j = 0; j < m; j++) { var ang = t.a + sweep * j / m; pts.push({ x: t.c2.x + Math.cos(ang) * t.c2.r, y: t.c2.y + Math.sin(ang) * t.c2.r }); }
    });
    return pts;
  }

  // A chain's nodes in order from one end, or null if the body branches.
  function chain(n, edges) {
    var adj = []; for (var i = 0; i < n; i++) adj.push([]);
    edges.forEach(function (e) { adj[e.a].push(e.b); adj[e.b].push(e.a); });
    if (edges.length !== n - 1 || adj.some(function (a) { return a.length > 2; })) return null;
    var start = adj.findIndex(function (a) { return a.length === 1; }), order = [start], prev = -1, cur = start;
    while (order.length < n) { var nx = adj[cur].filter(function (m) { return m !== prev; })[0]; prev = cur; cur = nx; order.push(cur); }
    return order;
  }

  function create(el, options) {
    var o = Object.assign({}, DEFAULTS, options.values || {});
    var view = options.view;     // () => { cam, Wd, Hd, WW }
    var colours = readColours(el);
    var W = 0, H = 0;
    var bodies = [], time = 0, acc = 0;
    var pointer = { x: 0, y: 0, vx: 0, vy: 0, t: 0, active: false };
    var handle = { x: 0, y: 0, vx: 0, vy: 0, on: false, held: false };
    var phase = 'hull', shards = [], links = [], popT = 0, popCentre = { x: 0, y: 0 };
    var popShape = null, pop = null, crackRand = rng(1), shardRand = rng(1);
    var builds = [], done = false, quietAt = -1, lastBirth = -1e9;
    var smallR = JB.T * 0.6875 / 2, L = JB.L, stickT = JB.T;

    function anchorAt(b, t) {
      var cx = o.centerX * W, cy = o.centerY * H, tilt = o.tilt * Math.PI / 180, amp = o.drift * H;
      var lx = b.ax * o.spreadX * H + Math.sin(t * b.fx * 2 * Math.PI + b.px) * amp;
      var ly = b.ay * o.spreadY * H + Math.sin(t * b.fy * 2 * Math.PI + b.py) * amp;
      return { x: cx + lx * Math.cos(tilt) - ly * Math.sin(tilt), y: cy + lx * Math.sin(tilt) + ly * Math.cos(tilt) };
    }
    function build() {
      var rand = rng(o.seed), r = o.radius * H, list = [];
      var n = o.outerColours.length;
      for (var i = 0; i < n; i++) {
        var ang = (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.9;
        list.push({ ax: Math.cos(ang) * (0.85 + rand() * 0.15), ay: Math.sin(ang) * (0.85 + rand() * 0.15), colorKey: o.outerColours[i] });
      }
      o.innerColours.forEach(function (key) {
        var ang = rand() * Math.PI * 2, dist = Math.sqrt(rand()) * 0.55;
        list.push({ ax: Math.cos(ang) * dist, ay: Math.sin(ang) * dist, colorKey: key });
      });
      bodies = list.map(function (b) {
        return Object.assign(b, { vx: 0, vy: 0, r: r, fx: 0.06 + rand() * 0.07, fy: 0.05 + rand() * 0.07, px: rand() * Math.PI * 2, py: rand() * Math.PI * 2 });
      });
      bodies.forEach(function (b) { var p = anchorAt(b, 0); b.x = p.x; b.y = p.y; });
    }

    function stepHull(dt) {
      time += dt * o.speed;
      var fade = Math.exp(-dt * 10);
      pointer.vx *= fade; pointer.vy *= fade;
      bodies.forEach(function (b) {
        var a = anchorAt(b, time);
        var ax = (a.x - b.x) * o.stiffness - b.vx * o.damping, ay = (a.y - b.y) * o.stiffness - b.vy * o.damping;
        if (pointer.active) {
          var dx = b.x - pointer.x, dy = b.y - pointer.y, d = Math.hypot(dx, dy);
          if (d < o.repelRadius && d > 0.01) { var f = o.repelStrength * Math.pow(1 - d / o.repelRadius, 2); ax += dx / d * f; ay += dy / d * f; }
          if (d < o.wakeRadius) { var w = o.wakeStrength * Math.pow(1 - d / o.wakeRadius, 2); ax += pointer.vx * w; ay += pointer.vy * w; }
        }
        b.vx += ax * dt; b.vy += ay * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        var ox = b.x - a.x, oy = b.y - a.y, od = Math.hypot(ox, oy);
        if (od > o.stretchMax) {
          var nx = ox / od, ny = oy / od, out;
          b.x = a.x + nx * o.stretchMax; b.y = a.y + ny * o.stretchMax;
          out = b.vx * nx + b.vy * ny; if (out > 0) { b.vx -= out * nx; b.vy -= out * ny; }
        }
        if (b.x < b.r) { b.x = b.r; if (b.vx < 0) b.vx = 0; }
        if (b.x > W - b.r) { b.x = W - b.r; if (b.vx > 0) b.vx = 0; }
        if (b.y < b.r) { b.y = b.r; if (b.vy < 0) b.vy = 0; }
        if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy = 0; }
      });
      for (var pass = 0; pass < 2; pass++) collide(bodies, 0.9);
      stepHandle(dt);
    }
    function stepHandle(dt) {
      var poly = convexHull(bodies), r = bodies[0].r, tx, ty, stiff = o.stretchStiffness, damp = o.stretchDamping;
      if (pointer.active) {
        var n = nearestOnPolygon(poly, pointer), past = n.d - r;
        if (!handle.held && past <= 0) { handle.held = true; if (!handle.on) { handle.on = true; handle.x = n.x; handle.y = n.y; handle.vx = 0; handle.vy = 0; } }
        if (handle.held && past > o.stretchMax) handle.held = false;
        if (handle.held) {
          if (n.inside || n.d < 0.001) { tx = pointer.x; ty = pointer.y; }
          else { var k = (n.d - r) / n.d; tx = n.x + (pointer.x - n.x) * k; ty = n.y + (pointer.y - n.y) * k; }
        }
      } else handle.held = false;
      if (!handle.on) return;
      if (!handle.held) {
        var m = nearestOnPolygon(poly, handle);
        tx = m.x; ty = m.y; stiff = o.returnStiffness; damp = o.returnDamping;
        if (m.inside && Math.hypot(handle.vx, handle.vy) < 20) { handle.on = false; return; }
      }
      handle.vx += ((tx - handle.x) * stiff - handle.vx * damp) * dt;
      handle.vy += ((ty - handle.y) * stiff - handle.vy * damp) * dt;
      handle.x += handle.vx * dt; handle.y += handle.vy * dt;
    }

    // ---------- Explosion ----------
    function explode() {
      if (phase !== 'hull') return;
      var rand = rng(o.seed + 101), hull = convexHull(bodies), v = view();
      popCentre = { x: hull.reduce(function (a, b) { return a + b.x; }, 0) / hull.length, y: hull.reduce(function (a, b) { return a + b.y; }, 0) / hull.length };
      bodies.forEach(function (b) {
        var dx = b.x - popCentre.x, dy = b.y - popCentre.y, d = Math.hypot(dx, dy) || 1;
        dx /= d; dy /= d;
        var turn = (rand() - 0.5) * 0.6, ox = dx * Math.cos(turn) - dy * Math.sin(turn), oy = dx * Math.sin(turn) + dy * Math.cos(turn);
        var f = o.burstForce * (0.6 + rand() * 0.8) * (0.4 + 0.6 * Math.min(1, d / (o.spreadX * H)));
        b.vx += ox * f; b.vy += oy * f - o.burstUp * (0.6 + rand() * 0.8);
      });
      // The creatures to build. Where each is born is chosen later, from
      // where the balls actually are (seed()); no ball is sent anywhere.
      builds = (options.builds || []).map(function (bd) {
        var ord = chain(bd.n, bd.edges); // only chains lie flat
        return ord && { bd: bd, ord: ord, slots: [], limbs: [], t0: -1, gone: false, active: false };
      }).filter(Boolean);
      shards = []; links = []; popT = 0; done = false; stickUse = {}; quietAt = -1; lastBirth = -1e9;
      handle.on = false; handle.held = false;
      phase = 'burst';
      popShape = convexHull(bodies).map(function (b) { return { x: b.x, y: b.y, r: b.r }; });
      makePop();
      crackRand = rng(o.seed + 202); shardRand = rng(o.seed + 404);
    }
    function stepBurst(dt) {
      popT += dt;
      var v = view(), i, q;
      bodies.forEach(function (b) {
        b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x > v.WW - b.r) { b.x = v.WW - b.r; b.vx = -Math.abs(b.vx) * 0.5; }
      });
      collide(bodies, 0.9);
      var born = [];
      for (i = bodies.length - 1; i >= 0; i--) {
        var b = bodies[i];
        if (b.y + b.r < H || b.vy <= 0) continue;
        if (!b.tier && b.r / Math.sqrt(3) > smallR * 1.2) born.push.apply(born, crack(b));
        else shatter(b);
        bodies.splice(i, 1);
      }
      bodies.push.apply(bodies, born);
      var fr = Math.pow(o.rollF, dt * 60), frB = Math.pow(BUILD.rollF, dt * 60);
      // The pull acts before the move: a ball in a stick takes its speed
      // from how far it moved, so a pull added after would be lost.
      // The quiet (Hadar, 12 Dec): no ball joins another while big or medium
      // balls are still falling or breaking. The kept ones roll to their
      // places and the rest roll out; once the last one has broken and the
      // floor has been quiet a moment, the partners pull together.
      if (!bodies.length && quietAt < 0) quietAt = popT;
      activate();
      magnet(dt);
      for (i = shards.length - 1; i >= 0; i--) {
        q = shards[i]; q.ox = q.x; q.oy = q.y;
        if (!q.rest) { q.vy += G * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
        // A ball its own inertia has carried off the screen is gone.
        if (!q.slot && (q.x < v.cam - q.r * 2 || q.x > v.cam + v.Wd + q.r * 2)) shards.splice(i, 1);
      }
      for (var it = 0; it < 4; it++) links.forEach(function (k) {
        var len = stickLen(k), A = k.a, B = k.b, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        // Two balls on one spot: they part the way their places lie.
        if (d < 0.5) { dx = k.side; dy = 0; d = 1; var f0 = -len / 2; A.x += dx * f0; B.x -= dx * f0; return; }
        var f = (d - len) / d / 2;
        A.x += dx * f; A.y += dy * f; B.x -= dx * f; B.y -= dy * f;
      });
      shards.forEach(function (q) {
        if (q.deg) {
          if (Math.hypot(q.x - q.ox, q.y - q.oy) > 0.3) q.rest = false;
          if (!q.rest) { q.vx = (q.x - q.ox) / dt; q.vy = (q.y - q.oy) / dt; }
        }
        if (q.x < q.r || q.x > v.WW - q.r) { q.x = Math.max(q.r, Math.min(v.WW - q.r, q.x)); q.vx = -q.vx * 0.5; }
        var fl = H - (q.deg ? Math.max(q.r, stickT / 2) : q.r);
        if (q.y >= fl) {
          q.y = fl; q.landed = true;
          if (q.vy > 0) q.vy = Math.abs(q.vy) < BOUNCE_MIN ? 0 : -q.vy * (q.slot ? BUILD.bounce : o.bounce);
          q.vx *= q.slot ? frB : fr;
          if (!q.vy && Math.abs(q.vx) < STOP_V && !q.pull) { q.vx = 0; q.rest = true; }
        }
      });
      joinPartners(); handOver();
    }

    // ---------- When a creature may start (joinMode) ----------
    // A creature is born where its balls already are: the first creature
    // from startAt on, the next gap s after the last birth. It takes balls
    // that have landed and nearly stopped, side by side, each at most one
    // stick from the next, inside the screen and clear of other creatures.
    // Until such balls are there, it waits; the floor keeps moving. Its
    // colours come from its sticks (stickColour()), not from these balls.
    function activate() {
      if (o.joinMode === 'quiet') {
        builds.forEach(function (b) { if (!b.active && !b.gone && quietAt >= 0 && popT - quietAt > o.quiet && seed(b)) { b.active = true; b.activeAt = popT; } });
        return;
      }
      // The visitor has scrolled on past the burst: creatures not yet started
      // are not born here (Hadar, 12 Dec); the engine brings creatures in
      // from the side as it always does.
      if (popCentre.x < view().cam) builds.forEach(function (b) { if (!b.active) b.gone = true; });
      if (popT < o.startAt) return;
      var forming = builds.some(function (b) { return b.active && !b.gone; });
      for (var i = 0; i < builds.length; i++) {
        var b = builds[i];
        if (b.active || b.gone) continue;
        if (o.gap > 0 && (forming || popT - lastBirth < o.gap)) return;
        if (b.waitFrom === undefined) b.waitFrom = popT;
        if (seed(b)) { b.active = true; b.activeAt = popT; forming = true; if (o.gap > 0) return; }
      }
    }
    function seed(b) {
      var v = view(), n = b.ord.length;
      var free = shards.filter(function (q) {
        return q.landed && !q.slot && q.y >= H - q.r - 6 && Math.hypot(q.vx, q.vy) < o.slowV &&
          q.x > v.cam + o.margin && q.x < v.cam + v.Wd - o.margin;
      }).sort(function (a, c) { return a.x - c.x; });
      for (var i = 0; i < free.length; i++) {
        var pick = [free[i]];
        for (var j = i + 1; j < free.length && pick.length < n; j++) {
          var q = free[j];
          if (q.x - pick[pick.length - 1].x > L) break;
          pick.push(q);
        }
        if (pick.length < n) continue;
        var lo = pick[0].x, hi = pick[n - 1].x;
        if (builds.some(function (o2) { return o2 !== b && o2.span && hi + L > o2.span.lo && lo - L < o2.span.hi; })) continue;
        var extra = [], ok = (b.bd.limbs || []).every(function (l) {
          var hub = pick[l.at], c = free.filter(function (q) { return pick.indexOf(q) < 0 && extra.indexOf(q) < 0 && Math.abs(q.x - hub.x) <= L; })
            .sort(function (a, c2) { return Math.abs(a.x - hub.x) - Math.abs(c2.x - hub.x); })[0];
          if (c) extra.push(c);
          return !!c;
        });
        if (!ok) continue;
        b.ord.forEach(function (node, k) { var s = { b: b, node: node, rank: k, x: pick[k].x, q: pick[k] }; pick[k].slot = s; b.slots[node] = s; });
        b.limbs = (b.bd.limbs || []).map(function (l, k) {
          var hub = b.slots[b.ord[l.at]], q = extra[k], s = { b: b, limb: l, hub: hub, side: q.x >= hub.x ? 1 : -1, rank: 99 + k, x: q.x, q: q };
          q.slot = s; return s;
        });
        b.span = { lo: lo, hi: hi };
        return true;
      }
      return false;
    }
    // Whether two balls may pull together and join now.
    // (No waiting for the balls to stop: Hadar, 12 Dec, so births can start
    // while the floor still moves. restV is no longer used.)
    function pairOk(b) { return b.active; }

    function stickLen(k) { return k.d0 + (L - k.d0) * EXIT(Math.min(1, (popT - k.t0) / 0.3)); }

    // ---------- Where the small balls go ----------
    function partners(b) { return b.bd.edges.map(function (e) { return { a: b.slots[e.a], b: b.slots[e.b] }; }); }
    function linked(a, b) { return links.some(function (k) { return (k.a === a && k.b === b) || (k.a === b && k.b === a); }); }
    function comp(q) { // balls joined to q by sticks
      var seen = [q], i = 0;
      while (i < seen.length) { var p = seen[i++]; links.forEach(function (k) { var n = k.a === p ? k.b : k.b === p ? k.a : null; if (n && seen.indexOf(n) < 0) seen.push(n); }); }
      return seen;
    }
    // For each stick still to make whose two balls have landed: one ball, the
    // mover, is pulled toward the other, the anchor, to touch it on the side
    // its place lies. The mover is the one with fewer sticks; then the one
    // in the smaller group; then the one further along the chain. A ball
    // that is the mover for two sticks is pulled by one only, the nearer
    // (tie: the anchor earlier in the chain): two equal pulls would cancel
    // and leave it stuck between them.
    function magnet(dt) {
      var pulls = new Map();
      shards.forEach(function (q) { q.pull = false; });
      builds.forEach(function (b) {
        if (b.gone || !b.active) return;
        partners(b).forEach(function (pr) {
          var A = pr.a.q, B = pr.b.q;
          if (!A || !B || !A.landed || !B.landed || linked(A, B) || !pairOk(b, A, B)) return;
          var da = A.deg || 0, db = B.deg || 0, mv, an;
          if (da !== db) { mv = da < db ? pr.a : pr.b; }
          else { var ca = comp(A).length, cb = comp(B).length; mv = ca !== cb ? (ca < cb ? pr.a : pr.b) : (pr.a.rank > pr.b.rank ? pr.a : pr.b); }
          an = mv === pr.a ? pr.b : pr.a;
          var M = mv.q, N = an.q, side = mv.x > an.x ? 1 : -1, dx = N.x + side * (M.r + N.r) - M.x;
          if (Math.abs(dx) > o.magnetRange) return;
          var cur = pulls.get(M);
          if (!cur || Math.abs(dx) < Math.abs(cur.dx) || (Math.abs(dx) === Math.abs(cur.dx) && an.rank < cur.rank)) pulls.set(M, { dx: dx, rank: an.rank });
        });
      });
      // A limb's ball is pulled to lie against its joint.
      builds.forEach(function (b) {
        if (b.gone || !b.active) return;
        b.limbs.forEach(function (l) {
          var M = l.q, N = l.hub.q;
          if (!M || !N || !M.landed || !N.landed || !pairOk(b, M, N)) return;
          var dx = N.x + l.side * (M.r + N.r) - M.x;
          if (Math.abs(dx) < 1 || Math.abs(dx) > o.magnetRange) return;
          var cur = pulls.get(M);
          if (!cur || Math.abs(dx) < Math.abs(cur.dx)) pulls.set(M, { dx: dx, rank: l.rank });
        });
      });
      // The pull moves the mover's whole group (it and the balls its sticks
      // hold): pulling one ball of a stick would drag the other as dead
      // weight and crawl.
      pulls.forEach(function (p, M) {
        var a = Math.sign(p.dx) * o.magnet * Math.min(1, Math.abs(p.dx) / 20) * dt; // eases in over the last 20 px
        comp(M).forEach(function (q) { q.pull = true; q.rest = false; q.vx += a; });
      });
    }
    // A new stick's colour (Hadar, 12 Dec): one this creature has no stick of
    // yet, and of those the one used least across all the creatures so far,
    // so the colours spread evenly (ties: seeded random).
    var STICK_KEYS = PALETTE;
    var stickUse = {};
    function stickColour(b) {
      var mine = links.filter(function (k) { return ballsIn(b).indexOf(k.a) >= 0; }).map(function (k) { return k.colorKey; });
      var pool = STICK_KEYS.filter(function (c) { return mine.indexOf(c) < 0; });
      if (!pool.length) pool = STICK_KEYS;
      var least = Math.min.apply(null, pool.map(function (c) { return stickUse[c] || 0; }));
      pool = pool.filter(function (c) { return (stickUse[c] || 0) === least; });
      var c = pool[Math.floor(shardRand() * pool.length)];
      stickUse[c] = (stickUse[c] || 0) + 1;
      return c;
    }
    function ballsIn(b) { return b.slots.concat(b.limbs).filter(Boolean).map(function (s) { return s.q; }); }
    // Two partners that touch, the mover on its own side (never folded
    // over the anchor), become a stick.
    function joinPartners() {
      builds.forEach(function (b) {
        if (b.gone || !b.active) return;
        partners(b).forEach(function (pr) {
          var A = pr.a.q, B = pr.b.q;
          if (!A || !B || !A.landed || !B.landed || linked(A, B) || !pairOk(b, A, B)) return;
          var side = pr.b.x > pr.a.x ? 1 : -1, dx = B.x - A.x;
          if (Math.hypot(dx, B.y - A.y) > A.r + B.r + 1 || dx * side < 0) return;
          links.push({ a: A, b: B, d0: Math.hypot(dx, B.y - A.y), t0: popT, side: side, colorKey: stickColour(b) });
          A.deg = (A.deg || 0) + 1; B.deg = (B.deg || 0) + 1; A.rest = B.rest = false;
          if (b.t0 < 0) b.t0 = popT;
        });
      });
    }
    // A creature with every stick grown goes to the creature engine. One
    // not whole waitMax s after its first ball landed is let go as it is:
    // its groups go to the engine, which keeps what can walk (its own rule).
    function handOver() {
      builds.forEach(function (b) {
        if (b.gone || !b.active) return;
        var qs = b.slots.map(function (s) { return s.q; }).concat(b.limbs.map(function (l) { return l.q; }));
        var whole = b.bd.edges.length && partners(b).every(function (pr) { return pr.a.q && pr.b.q && linked(pr.a.q, pr.b.q); }) &&
          links.every(function (k) { return qs.indexOf(k.a) < 0 || popT - k.t0 > 0.35; }) &&
          b.limbs.every(function (l) { return l.q && l.q.landed && Math.abs(l.q.x - l.hub.q.x) <= l.q.r + l.hub.q.r + 3; });
        var late = b.active && popT - b.activeAt > o.waitMax;
        if (!whole && !late) return;
        b.gone = true; lastBirth = popT;
        var groups = [];
        qs.forEach(function (q) { if (q && !groups.some(function (g) { return g.indexOf(q) >= 0; })) groups.push(comp(q)); });
        // Unfilled places are freed; their balls, if any arrive later, stay loose.
        b.slots.concat(b.limbs).forEach(function (s) { if (!s.q) s.dead = true; });
        groups.forEach(function (g) {
          var es = links.filter(function (k) { return g.indexOf(k.a) >= 0; });
          var nodes = g.map(function (q) { return { x: q.x, y: q.y, vx: q.vx, vy: q.vy, col: colours.balls[q.colorKey] }; });
          var edges = es.map(function (k) { return { a: g.indexOf(k.a), b: g.indexOf(k.b), col: colours.balls[k.colorKey] }; });
          if (whole) {
            // Node order as the engine's body, so its reading fits.
            var byNode = b.slots.map(function (s) { return nodes[g.indexOf(s.q)]; });
            if (!byNode.every(Boolean)) return; // a limb's lone ball: handed over with its creature, below
            options.onCreature({ bi: b.bd.bi, nodes: byNode, edges: b.bd.edges.map(function (e) { var A = b.slots[e.a].q, B = b.slots[e.b].q, k = links.filter(function (l) { return (l.a === A && l.b === B) || (l.a === B && l.b === A); })[0]; return { a: e.a, b: e.b, col: colours.balls[k.colorKey] }; }),
              limbs: b.limbs.map(function (l) { var q = l.q; shards.splice(shards.indexOf(q), 1); return { at: l.limb.at, ball: { x: q.x, y: q.y, r: q.r, col: colours.balls[q.colorKey] }, stick: colours.balls[stickColour(b)] }; }) });
          } else options.onCreature({ bi: null, nodes: nodes, edges: edges });
          shards = shards.filter(function (q) { return g.indexOf(q) < 0; });
          links = links.filter(function (k) { return g.indexOf(k.a) < 0; });
        });
      });
      if (!done && builds.every(function (b) { return b.gone; })) {
        done = true;
        shards.filter(function (q) { return !q.slot; }).forEach(function (q) { options.onBall({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: q.r, col: colours.balls[q.colorKey] }); });
        shards = shards.filter(function (q) { return q.slot; });
        options.onDone();
      }
    }

    function crack(b) {
      var r = b.r / Math.sqrt(3), impact = Math.hypot(b.vx, b.vy);
      return [0, 1, 2].map(function (k) {
        var ang = Math.PI + (k + 0.5 + (crackRand() - 0.5) * 0.6) / 3 * Math.PI, sp = impact * o.shardSpread * (0.6 + crackRand() * 0.6);
        return { x: b.x + Math.cos(ang) * (b.r - r), y: H - r - 1, r: r, colorKey: b.colorKey, tier: 1, vx: b.vx * 0.8 + Math.cos(ang) * sp, vy: Math.sin(ang) * sp };
      });
    }
    // A medium ball hits the floor and breaks into small balls (Hadar,
    // 12 Dec). Each carries the hit's own speed, scaled by `inertia`, fanned
    // upward: a hard hit sends them hopping and rolling far, a soft one
    // barely. Nothing aims them. Each has a colour of its own.
    function shatter(b) {
      var n = Math.round(o.shardsPer), r = smallR, impact = Math.hypot(b.vx, b.vy);
      for (var k = 0; k < n; k++) {
        var ang = Math.PI + (k + 0.5 + (shardRand() - 0.5) * 0.8) / n * Math.PI;
        var sp = impact * o.inertia * (0.6 + shardRand() * 0.8);
        shards.push({ x: b.x + Math.cos(ang) * (b.r - r), y: H - r - 1, vx: b.vx * o.inertia + Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          r: r, colorKey: PALETTE[Math.floor(shardRand() * PALETTE.length)], rest: false });
      }
    }

    function collide(list, rest) {
      for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
        var p = list[i], q = list[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), min = p.r + q.r;
        if (d >= min || d < 0.0001) continue;
        var nx = dx / d, ny = dy / d, push = (min - d) / 2;
        p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push;
        var rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (rel < 0) { var imp = rel * rest; p.vx += imp * nx; p.vy += imp * ny; q.vx -= imp * nx; q.vy -= imp * ny; }
      }
    }

    // ---------- Soap bubble pop (sandbox, unchanged) ----------
    function makePop() {
      var rand = rng(o.seed + 303), pts = outline(popShape, 6), r0 = pts[Math.floor(rand() * pts.length)];
      pop = { pts: pts, start: r0, dur: 0.12, swell: 0.05 };
      pop.reach = Math.max.apply(null, pts.map(function (q) { return Math.hypot(q.x - r0.x, q.y - r0.y); }));
      pop.drops = pts.filter(function (_, i) { return i % 2 === 0; }).map(function (q) {
        var dx = q.x - r0.x, dy = q.y - r0.y, d = Math.hypot(dx, dy) || 1, sp = 350 + rand() * 650;
        return { x: q.x, y: q.y, at: d / pop.reach, vx: dx / d * sp + (rand() - 0.5) * 120, vy: dy / d * sp - rand() * 150, r: (1.2 + rand() * 2.3) * 1.4, life: 0.25 + rand() * 0.3 };
      });
    }
    function dot(ctx, x, y, r, a) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = colours.fill; ctx.fill(); ctx.globalAlpha = 1; }
    function renderPop(ctx) {
      var t = popT;
      if (t < pop.swell) {
        var sc = 1 + 0.03 * (t / pop.swell);
        ctx.save(); ctx.translate(popCentre.x, popCentre.y); ctx.scale(sc, sc); ctx.translate(-popCentre.x, -popCentre.y);
        traceHull(ctx, popShape); ctx.fillStyle = colours.fill; ctx.fill(); ctx.restore();
        return;
      }
      var tt = t - pop.swell, k = Math.min(1, tt / pop.dur), R = pop.reach * k * k;
      if (k < 1) {
        ctx.save();
        ctx.translate(popCentre.x, popCentre.y); ctx.scale(1.03, 1.03); ctx.translate(-popCentre.x, -popCentre.y);
        traceHull(ctx, popShape); ctx.clip();
        ctx.beginPath(); ctx.rect(popCentre.x - 4000, -4000, 8000, 8000); ctx.arc(pop.start.x, pop.start.y, R, 0, Math.PI * 2, true);
        ctx.fillStyle = colours.fill; ctx.fill();
        ctx.beginPath(); ctx.arc(pop.start.x, pop.start.y, R, 0, Math.PI * 2);
        ctx.strokeStyle = colours.fill; ctx.lineWidth = 3 + 5 * k; ctx.stroke();
        ctx.restore();
      }
      pop.drops.forEach(function (q) {
        var age = tt - Math.sqrt(q.at) * pop.dur;
        if (age < 0 || age > q.life) return;
        dot(ctx, q.x + q.vx * age, q.y + q.vy * age + 0.5 * G * age * age, q.r * (1 - 0.5 * age / q.life), 1 - age / q.life);
      });
    }

    // A ball in a stick is drawn as the creature engine draws a joint: on a
    // stick of its own colour it shows black (white on a black stick), so
    // nothing changes colour when the creature is handed over.
    function jointColour(b) {
      var col = colours.balls[b.colorKey];
      if (!b.deg) return col;
      var same = links.some(function (k) { return (k.a === b || k.b === b) && k.colorKey === b.colorKey; });
      return !same ? col : col === colours.balls.black ? colours.fill : colours.balls.black;
    }
    function draw(ctx) {
      if (!bodies.length && phase === 'hull') return;
      if (phase === 'hull') {
        var items = bodies.slice();
        if (handle.on) items.push({ x: handle.x, y: handle.y, r: bodies[0].r });
        traceHull(ctx, convexHull(items));
        ctx.fillStyle = colours.fill; ctx.fill();
        if (colours.stroke) { ctx.strokeStyle = colours.stroke; ctx.lineWidth = 1; ctx.stroke(); }
      } else {
        renderPop(ctx);
        ctx.save(); ctx.lineCap = 'round';
        links.forEach(function (k) {
          var g = (stickLen(k) - k.d0) / Math.max(1, L - k.d0);
          ctx.beginPath(); ctx.moveTo(k.a.x, k.a.y); ctx.lineTo(k.b.x, k.b.y);
          ctx.strokeStyle = colours.balls[k.colorKey]; ctx.lineWidth = k.a.r * 2 + (stickT - k.a.r * 2) * g; ctx.stroke();
        });
        ctx.restore();
      }
      bodies.concat(shards).forEach(function (b) {
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fillStyle = jointColour(b); ctx.fill();
      });
    }

    function step(dt) {
      acc += dt;
      while (acc >= STEP - 1e-9) {
        acc -= STEP;
        if (phase === 'hull') stepHull(STEP);
        else {
          stepBurst(STEP);
          shards.forEach(function (q) { if (q.landed && q.landT === undefined) q.landT = popT; });
        }
      }
    }

    function resize() {
      var v = view(), nw = v.Wd, nh = v.Hd;
      if (!W) { W = nw; H = nh; build(); return; }
      if (phase !== 'hull') { H = nh; return; }
      var sx = nw / W, sy = nh / H; W = nw; H = nh;
      bodies.forEach(function (b) { b.x *= sx; b.y *= sy; b.r = o.radius * H; });
    }

    resize();
    return {
      step: step, draw: draw, explode: explode, resize: resize,
      // Live tuning (the landing sandbox): new values, used from the next step.
      set: function (vals) { Object.assign(o, vals); if ('radius' in vals) bodies.forEach(function (b) { if (!b.tier) b.r = o.radius * H; }); },
      get phase() { return phase; },
      // p: a point in the world, or null when the pointer has left.
      pointer: function (p) {
        if (!p) { pointer.active = false; return; }
        var now = performance.now(), dt = (now - pointer.t) / 1000;
        if (pointer.active && dt > 0 && dt < 0.1) { pointer.vx = pointer.vx * 0.5 + (p.x - pointer.x) / dt * 0.5; pointer.vy = pointer.vy * 0.5 + (p.y - pointer.y) / dt * 0.5; }
        pointer.t = now; pointer.x = p.x; pointer.y = p.y; pointer.active = true;
      },
      // TEMPORARY: state for checking from the console.
      // TEMPORARY: per-place state for checking from the console (window.__hullDbg).
      dump: function () { var slots = []; builds.forEach(function (b) { slots = slots.concat(b.slots.filter(Boolean)); }); return { H: H, slots: slots.map(function (s) { var q = s.q; return { b: builds.indexOf(s.b), node: s.node, x: Math.round(s.x), q: q && { x: Math.round(q.x), y: Math.round(q.y), vx: Math.round(q.vx), l: !!q.landed, deg: q.deg || 0, rest: !!q.rest, pull: !!q.pull } }; }) }; },
      debug: function () { return { phase: phase, big: bodies.length, shards: shards.length, links: links.length, builds: builds.map(function (b) { return b.gone ? 'born' : b.active ? 'forming' : 'waiting'; }) }; }
    };
  }

  window.LandingHull = { create: create, DEFAULTS: DEFAULTS };
})();
