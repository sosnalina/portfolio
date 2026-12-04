(function () {
  // Pain map Plan illustration, interactive orbits (spec: briefs/personetics/pain-map.md §9). Port of the approved reference
  // "Plan Orbits" (briefs/personetics/plan-orbits-reference.md). The simulation is the Save abacus bent into a closed loop:
  // same friction, same impulse exchange, same fixed time step. Each hoop is a real circle seen at an angle, so an object's
  // position along it is an arc length on that circle, and the screen ellipse is only how the circle projects.
  // The transition script (pain-map-illustration.js) drives PainMapPlan.attach / enter / leave / reset; this file knows
  // nothing about tabs. A pointer-driven toy: state comes from the step, so the seekability rule does not apply.
  const scene = document.querySelector('#pain-map .pain-map__scene[data-tab="plan"]');
  if (!scene) return;

  // ---------- Values Hadar set by eye in the reference (Glide 45, Bounce 55, Depth 12, Drift 10, Spring speed 60, Spring bounce 70) ----------
  const P = { mu: 2.4675, e: 0.55, depth: 0.12, drift: 10 };
  const SP = { K: 32670, anchor: 1452, damp: 8.525, rub: 33 };
  // The landing bounce: each disc starts it while its own arrival is still slowing, so it never stops first. The discs go
  // about 6 px past their places and come back once. The landing also carries the objects: they reach the hand-over at
  // push px/s, each by its own share, and friction brings them down to their drift.
  const LAND = { amp: 9, w: 27.3, decay: 6, rise: 0.06, end: 1.5, push: 220, share: [1, 0.8, 1.25, 1, 0.9, 0.7] };
  const SQUEEZE_MAX = 24;   // the red disc's edge reaches a third of the way into the dotted hoop, the black disc mirrors it
  const GAP = 1, CAP = 1200, HOLD_CAP = 1400, GEAR_THICK = 4, COIN_THICK = 2;
  const SPIN_R = 18;        // the asterisk turns at the speed of Save's asterisk, whose radius this is
  const FLAT = 0.55, FLAT_ANGLE = Math.acos(FLAT);   // coins and the asterisk do their whole turn near each side
  const DEG = Math.PI / 180;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SVGNS = "http://www.w3.org/2000/svg";

  // Centres and radii read from the Plan partial's own shapes. way = this hoop's drift, relative to P.drift.
  const HOOPS = {
    dotted: { cx: 114, cy: 59, rx: 96, ry: 14, way: 1, floor: 1 },
    grey: { cx: 114, cy: 129, rx: 96, ry: 19, way: 1.12, floor: 4 },
    black: { cx: 114, cy: 73, rx: 95, ry: 13, way: -0.88, floor: 2 },
  };
  const LEAF_D = 56.209 * 0.3755, GEAR_D = 16.355;
  const ROT_WOMAN = Math.atan2(-0.03, 1), ROT_LEAF = Math.atan2(-0.086, 0.996) + 14.5421 * DEG;
  // x, y = the object's centre in the static drawing. layer = its layer in the partial (§6.9). back = far side of its hoop.
  const SPECS = [
    { kind: "coin", layer: 6, hoop: "grey", x: 42.80, y: 140.80, d: 19.034, rot0: ROT_WOMAN, back: false },
    { kind: "coin", layer: 11, hoop: "grey", x: 122.37, y: 110.36, d: LEAF_D, rot0: ROT_LEAF, back: true, face: 0.81 },
    { kind: "ball", layer: 12, hoop: "grey", x: 187.619, y: 140.619, d: 9.218, back: false },
    { kind: "gear", layer: 10, hoop: "dotted", x: 172.996, y: 47.96, d: GEAR_D, back: true, onWire: true },
    { kind: "coin", layer: 13, hoop: "dotted", x: 56.5, y: 46.5, d: 19, rot0: 0, back: true },
  ];
  // The strip is a patch of paper wrapped round the black hoop: a span of a circle at the hoop's outer edge with a fixed
  // height, so it narrows at the sides on its own, and past a side you are looking at its inner face. oy is how far the
  // drawing sits it above the hoop. That fades to nothing at the sides, so there it is centred on the hoop.
  const STRIP = { rx: 96, ry: 13 * 96 / 95, from: 115 * DEG, to: 148.5 * DEG, h: 13, oy: -1.64, layer: 8 };

  const objs = SPECS.map((s, i) => {
    const H = HOOPS[s.hoop], c = clamp((s.x - H.cx) / H.rx, -1, 1);
    const th = Math.atan2((s.back ? -1 : 1) * Math.sqrt(1 - c * c), c);
    const r = s.d / 2;
    return Object.assign({}, s, {
      i, H, r, seen: r * (s.face || 1), rc: r + GAP / 2, m: Math.max(0.5, (r / 8) * (r / 8)), L: Math.PI * 2 * H.rx,
      home: th * H.rx, s: th * H.rx, v: 0, oy: s.onWire ? 0 : s.y - (H.cy + H.ry * Math.sin(th)),
      ang: 0, om: 0, roll: 0, lastX: s.x, rot0: s.rot0 || 0,
    });
  });
  const stripC = (STRIP.from + STRIP.to) / 2, stripHalf = (STRIP.to - STRIP.from) / 2;
  const strip = {
    kind: "strip", layer: STRIP.layer, i: objs.length, H: HOOPS.black, r: stripHalf * HOOPS.black.rx, m: 3, L: Math.PI * 2 * HOOPS.black.rx,
    home: stripC * HOOPS.black.rx, s: stripC * HOOPS.black.rx, v: 0, oy: 0, rc: 0, ang: 0, om: 0,
  };
  objs.push(strip);
  // Objects cannot pass each other on a hoop, so each hoop keeps one fixed order around the loop.
  const rings = Object.keys(HOOPS).map((k) => objs.filter((o) => o.H === HOOPS[k]).sort((a, b) => a.s - b.s)).filter((r) => r.length > 1);

  const thetaOf = (o) => o.s / o.H.rx;
  // Larger toward the viewer, smaller away. Normalised so an object at home is exactly its drawn size.
  const persp = (sinT) => 1 + P.depth * sinT;
  // How far a flat object has turned about its vertical axis at hoop angle th: 0 facing the viewer at the front, 90 degrees
  // edge-on at a side, 180 at the back. It rises from 0 to 180 across each side only, and never reverses.
  function coinYaw(th) {
    const psi = th - Math.PI / 2, n = Math.floor(psi / Math.PI), rel = psi - n * Math.PI;
    return (n + smooth01((rel - FLAT_ANGLE) / (Math.PI - 2 * FLAT_ANGLE))) * Math.PI;
  }

  // ---------- The stack as a spring ----------
  // Six floors joined by springs, the top and bottom disc held home by their own spring. A shorter gap gets a stiffer
  // spring, so a squeeze closes every gap by the same share. Because it is a real chain, the far floors answer a little
  // after the near ones, so the stack never moves as one block.
  const FLOORS = [16, 59, 73, 110, 129, 169].map((y) => {
    const u = (y - 16) / 153;
    return { home: y, y: 0, v: 0, els: [], shape: 2 * u - 1, ago: 0 };
  });
  let grip = null, gripFrom = 0, gripTo = 0, drag = null, landT = -1;
  // The landing plays on top of the chain, so a reader who grabs a disc straight away still has the spring.
  const landCurve = (f, u) => (u <= 0 ? 0 : LAND.amp * f.shape * smooth01(u / LAND.rise) * Math.exp(-LAND.decay * u) * Math.sin(LAND.w * u));
  function shown(f) { return landT < 0 ? f.y : f.y + landCurve(f, landT + f.ago); }
  function stepFloors(dt) {
    const n = FLOORS.length;
    for (let i = 0; i < n; i++) {
      const f = FLOORS[i];
      if (grip === i) {
        const d = (gripTo - f.y) * (1 - Math.exp(-dt * 60));
        f.y += d; f.v = d / dt;
        continue;
      }
      let a = -SP.damp * f.v;
      // The second term in each is friction between neighbours: it removes the fast shiver and leaves one slow bounce.
      if (i > 0) a += (SP.K / (f.home - FLOORS[i - 1].home)) * (FLOORS[i - 1].y - f.y) + SP.rub * (FLOORS[i - 1].v - f.v);
      if (i < n - 1) a += (SP.K / (FLOORS[i + 1].home - f.home)) * (FLOORS[i + 1].y - f.y) + SP.rub * (FLOORS[i + 1].v - f.v);
      if (i === 0 || i === n - 1) a -= SP.anchor * f.y;
      f.v += a * dt;
    }
    for (let i = 0; i < n; i++) if (grip !== i) FLOORS[i].y += FLOORS[i].v * dt;
    if (landT >= 0) { landT += dt; if (landT > LAND.end) landT = -1; }
  }
  const floorY = (H) => shown(FLOORS[H.floor]);

  // ---------- Simulation ----------
  function kick(o, v, share) { if (o.kind === "gear") o.om = clamp(o.om + (v * 0.5 * share) / SPIN_R, -40, 40); }

  // Where an object is drawn, for a position s along its hoop.
  function drawn(o, s) {
    const th = s / o.H.rx, sinT = Math.sin(th);
    return { x: o.H.cx + o.H.rx * Math.cos(th), y: o.H.cy + o.H.ry * sinT + o.oy, k: persp(sinT) / persp(Math.sin(o.home / o.H.rx)) };
  }
  // Contact is judged on the screen, on the sizes actually drawn: the hoop is seen at an angle, so near a side two objects
  // can be far apart along the circle and still sit on top of each other.
  function pair(a, b, off, impulse) {
    if (b.s + off - a.s >= a.L / 2) return;   // these two are neighbours the other way round the loop
    const need = (sa, sb) => {
      const pa = drawn(a, sa), pb = drawn(b, sb);
      return pa.k * a.seen + pb.k * b.seen + GAP - Math.hypot(pa.x - pb.x, pa.y - pb.y);
    };
    if (need(a.s, b.s + off) <= 0) return;
    const aFix = a === drag, bFix = b === drag;
    if (aFix && bFix) return;
    const wa = aFix ? 0 : bFix ? 1 : b.m / (a.m + b.m), wb = 1 - wa;
    let lo = 0, hi = 2;
    while (hi < a.L / 4 && need(a.s - hi * wa, b.s + off + hi * wb) > 0) hi *= 2;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      if (need(a.s - mid * wa, b.s + off + mid * wb) > 0) lo = mid; else hi = mid;
    }
    a.s -= hi * wa;
    b.s += hi * wb;
    if (!impulse) return;
    const rel = a.v - b.v;
    if (rel <= 0) return;
    const iA = aFix ? 0 : 1 / a.m, iB = bFix ? 0 : 1 / b.m;
    const e = rel > 25 ? P.e : 0;
    const j = ((1 + e) * rel) / (iA + iB);
    a.v -= j * iA;
    b.v += j * iB;
    if (!aFix) kick(a, rel, iA / (iA + iB));
    if (!bFix) kick(b, -rel, iB / (iA + iB));
  }

  function spinStep(o, dt) {
    const sp = Math.abs(o.v), held = o === drag;
    // One rotation at a time. Near a side the wire itself is turning, so the bead's own spin settles flat first and
    // only the wire carries it round. It spins again once the wire has straightened out.
    const free = smooth01((Math.abs(Math.sin(thetaOf(o))) - FLAT) / 0.15);
    if (free < 1) {
      const pull = 1 - Math.exp(-dt * 45 * (1 - free));
      o.om *= 1 - pull;
      o.ang += (Math.round(o.ang / Math.PI) * Math.PI - o.ang) * pull;
    }
    if (free === 0) { o.ang = Math.round(o.ang / Math.PI) * Math.PI; o.om = 0; return; }
    if (held) {
      const target = Math.sign(o.v) * ((sp / SPIN_R) * 0.8 + 2.5);
      o.om += (target - o.om) * (1 - Math.exp(-dt * 12)) * smooth01(sp / 12);
    } else {
      const g = smooth01((sp - 60) / 120);
      if (g > 0) {
        const target = (Math.sign(o.v) * sp / SPIN_R) * 0.35;
        o.om += (target - o.om) * (1 - Math.exp(-dt * 10)) * g;
      }
    }
    o.om *= Math.exp(-1.3 * dt);
    o.om = clamp(o.om, -40, 40);
    if (!held && Math.abs(o.om) < 1.2) {   // never stop edge-on: ease to the nearest flat pose
      o.om *= Math.exp(-8 * dt);
      o.ang += (Math.round(o.ang / Math.PI) * Math.PI - o.ang) * (1 - Math.exp(-12 * dt));
    }
    o.ang += o.om * dt;
    if (!held && Math.abs(o.om) < 0.02 && Math.abs(o.ang - Math.round(o.ang / Math.PI) * Math.PI) < 0.003) {
      o.ang = (Math.round(o.ang / Math.PI) % 2) * Math.PI; o.om = 0;
    }
  }

  let targetS = 0;
  function step(dt) {
    stepFloors(dt);
    for (const o of objs) {
      if (o === drag) {
        const d = clamp((targetS - o.s) * (1 - Math.exp(-dt * 70)), -HOLD_CAP * dt, HOLD_CAP * dt);
        o.s += d;
        o.v += (d / dt - o.v) * 0.03;   // smoothed, this is what a fling keeps
        continue;
      }
      // Untouched, an object keeps travelling at its hoop's drift. A fling or a bump adds to that, and friction brings
      // it back to the drift, never to zero.
      const v0 = P.drift * o.H.way;
      o.s += o.v * dt;
      o.v = v0 + (o.v - v0) * Math.exp(-P.mu * dt);
      if (Math.abs(o.v - v0) < 3) o.v = v0 + (o.v - v0) * Math.exp(-12 * dt);
    }
    for (const arr of rings) {
      const n = arr.length;
      for (let it = 0; it < 6; it++) {
        for (let i = 0; i < n; i++) pair(arr[i], arr[(i + 1) % n], i === n - 1 ? arr[0].L : 0, it === 0);
      }
    }
    for (const o of objs) {
      if (o.kind === "gear") spinStep(o, dt);
      if (o.kind === "coin") {
        // A coin rolls the way it does on Spend's line: by how far it moved across the screen.
        const x = o.H.cx + o.H.rx * Math.cos(thetaOf(o));
        o.roll += (x - o.lastX) / o.r;
        o.lastX = x;
      }
    }
  }

  // ---------- Page ----------
  let toy = null, wraps = {}, stripBack = null, stripFront = null, stripHomeD = "";
  const LAYER_FLOOR = { 2: 0, 9: 1, 5: 2, 7: 3, 3: 4, 4: 5 };   // the hoops and discs in the partial -> their floor

  function polyPoints(d) {
    const pts = []; let m; const re = /[ML]\s*(-?[\d.e-]+)[ ,]+(-?[\d.e-]+)/gi;
    while ((m = re.exec(d))) pts.push([+m[1], +m[2]]);
    return pts;
  }
  function circlePoints(c, r, seg) {
    const pts = [];
    for (let k = 0; k < seg; k++) pts.push([c + r * Math.cos((k / seg) * Math.PI * 2), c + r * Math.sin((k / seg) * Math.PI * 2)]);
    return pts;
  }
  // A wall along every edge of the outline, standing between the two faces. Same solid as Save's beads.
  function wallsMarkup(pts, thick, edge) {
    let walls = "";
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      if (len < 0.01) continue;
      const wl = len + 0.5;
      walls += '<i style="left:' + ((p[0] + q[0]) / 2 - wl / 2).toFixed(3) + "px;top:" + ((p[1] + q[1]) / 2 - thick / 2).toFixed(3) + "px;width:" + wl.toFixed(3) + "px;height:" + thick + "px;background:" + edge + ";transform:rotateZ(" + Math.atan2(dy, dx).toFixed(4) + 'rad) rotateX(90deg)"></i>';
    }
    return walls;
  }
  function gearMarkup(d) {
    const vb = "0 0 " + GEAR_D + " " + GEAR_D;
    const face = (z) => '<svg viewBox="' + vb + '" style="transform:translateZ(' + z + 'px)" aria-hidden="true" focusable="false"><path d="' + d + '" fill="var(--primitive-black)"/></svg>';
    return wallsMarkup(polyPoints(d), GEAR_THICK, "var(--primitive-black-deep)") + face(-GEAR_THICK / 2) + face(GEAR_THICK / 2);
  }
  function coinMarkup(o, src) {
    const img = '<img src="' + src + '" alt="" draggable="false">';
    // The leaf image has clear space around the coin, so its rim sits at the coin's own edge, not the image's.
    return wallsMarkup(circlePoints(o.r, (o.face || 1) * o.r, 28), COIN_THICK, "var(--primitive-grey-dark)") + img + img;
  }

  function stripPaths(c) {
    const H = strip.H, a = c - stripHalf, b = c + stripHalf;
    const k0 = persp(Math.sin(stripC)), s0 = Math.sin(stripC);
    let front = "", back = "";
    // Split where the span crosses a side of the hoop: one side shows the outer face, the other the inner.
    const cuts = [a];
    for (let n = Math.ceil(a / Math.PI); n * Math.PI < b; n++) cuts.push(n * Math.PI);
    cuts.push(b);
    for (let i = 0; i < cuts.length - 1; i++) {
      const t0 = cuts[i], t1 = cuts[i + 1], top = [], bot = [];
      for (let n = 0; n <= 12; n++) {
        const t = t0 + ((t1 - t0) * n) / 12, sinT = Math.sin(t);
        const x = H.cx + STRIP.rx * Math.cos(t), y = H.cy + STRIP.ry * sinT + (STRIP.oy * Math.abs(sinT)) / s0;
        const half = (STRIP.h / 2) * (persp(sinT) / k0);
        top.push(x.toFixed(2) + " " + (y - half).toFixed(2));
        bot.unshift(x.toFixed(2) + " " + (y + half).toFixed(2));
      }
      const d = "M" + top.concat(bot).join("L") + "Z";
      if (Math.sin((t0 + t1) / 2) >= 0) front += d; else back += d;
    }
    return { front, back };
  }
  function gearPose(o, th, sinT, cosT) {
    const H = o.H, yaw = coinYaw(th) - coinYaw(o.home / H.rx);
    if (o.ang === 0 && Math.abs(Math.sin(yaw)) <= 0.0005 && Math.cos(yaw) >= 0) return "";
    // The wire's slope on screen, held to its value at the flat zone's edge so it stays small near the sides.
    const slope = Math.atan((H.ry / H.rx) * cosT / Math.max(Math.abs(sinT), FLAT) * -Math.sign(sinT || 1));
    const phi = slope * Math.cos(yaw);
    return " perspective(900px) rotateY(" + (-yaw).toFixed(4) + "rad) rotate(" + phi.toFixed(4) + "rad) rotateX(" + o.ang.toFixed(4) + "rad) rotate(" + (-phi).toFixed(4) + "rad)";
  }

  function render() {
    for (const f of FLOORS) { const v = "translateY(" + shown(f).toFixed(2) + "px)"; for (const el of f.els) el.style.transform = v; }
    for (const o of objs) {
      if (o.kind === "strip") {
        const p = stripPaths(thetaOf(strip));
        stripFront.setAttribute("d", p.front);
        stripBack.setAttribute("d", p.back);
        continue;
      }
      const th = thetaOf(o), sinT = Math.sin(th), cosT = Math.cos(th), H = o.H;
      const x = H.cx + H.rx * cosT, y = H.cy + H.ry * sinT + o.oy;
      const k = persp(sinT) / persp(Math.sin(o.home / H.rx));
      let t = "translate(" + (x - o.d / 2).toFixed(2) + "px," + (y - o.d / 2).toFixed(2) + "px) scale(" + k.toFixed(4) + ")";
      if (o.kind === "coin") {
        // Stiff disc: the whole coin turns as one piece. Both faces carry the picture, each rolled to the same angle.
        const yaw = coinYaw(th), a = (o.rot0 + o.roll).toFixed(4);
        if (Math.abs(Math.sin(yaw)) > 0.0005) t += " perspective(900px) rotateY(" + (-yaw).toFixed(4) + "rad)";
        o.faces[0].style.transform = "translateZ(" + COIN_THICK / 2 + "px) rotate(" + a + "rad)";
        o.faces[1].style.transform = "rotateY(180deg) translateZ(" + COIN_THICK / 2 + "px) rotate(" + a + "rad)";
      }
      if (o.kind === "gear") t += gearPose(o, th, sinT, cosT);
      o.el.style.transform = t;
      o.el.style.zIndex = Math.round(y * 10);
    }
  }

  // ---------- Pointer ----------
  let grabX = 0, grabY = 0, ptrX = 0, ptrY = 0;
  let live = false, fresh = true, inView = false, raf = 0, last = 0, acc = 0;
  const toStage = (e) => {
    const r = scene.getBoundingClientRect(), k = r.width / 228;
    return [(e.clientX - r.left) / k, (e.clientY - r.top) / k];
  };
  const dist2 = (H, oy, t, x, y) => { const dx = H.cx + H.rx * Math.cos(t) - x, dy = H.cy + H.ry * Math.sin(t) + oy - y; return dx * dx + dy * dy; };
  function nearest(H, oy, from, span, n, x, y) {
    let best = from, bd = Infinity;
    for (let i = 0; i <= n; i++) {
      const t = from - span + (2 * span * i) / n, d = dist2(H, oy, t, x, y);
      if (d < bd) { bd = d; best = t; }
    }
    return [best, bd];
  }
  // The nearest point of the hoop to the pointer, searched near where the object already is so it doesn't jump between
  // the near and far side. If the far side is clearly closer, it goes round to it.
  function aim() {
    const o = drag, H = o.H, x = ptrX - grabX, y = ptrY - grabY - floorY(H), cur = thetaOf(o);
    let [t, d] = nearest(H, o.oy, cur, 0.9, 36, x, y);
    [t, d] = nearest(H, o.oy, t, 0.05, 10, x, y);
    const [g, gd] = nearest(H, o.oy, cur, Math.PI, 120, x, y);
    if (Math.sqrt(gd) + 8 < Math.sqrt(d)) t = g;
    targetS = t * H.rx;
  }
  function press(o, e) {
    drag = o;
    drag.v = 0;
    toy.classList.add("pain-map__plan-toy--held");
    e.target.setPointerCapture(e.pointerId);
    const [px, py] = toStage(e), th = thetaOf(o);
    ptrX = px; ptrY = py;
    grabX = px - (o.H.cx + o.H.rx * Math.cos(th));
    grabY = py - (o.H.cy + o.H.ry * Math.sin(th) + o.oy + floorY(o.H));
    targetS = o.s;
    e.preventDefault();
    start();
  }
  function onDown(e) {
    if (!live) return;
    const disc = e.target.closest("[data-grip]");
    if (disc) {
      grip = disc.dataset.grip === "top" ? 0 : FLOORS.length - 1;
      gripFrom = toStage(e)[1] - FLOORS[grip].y;
      gripTo = FLOORS[grip].y;
      toy.classList.add("pain-map__plan-toy--held");
      e.target.setPointerCapture(e.pointerId);
      e.preventDefault();
      start();
      return;
    }
    const el = e.target.closest(".pain-map-plan-obj, .pain-map-plan-strip");
    if (el) press(objs[+el.dataset.i], e);
  }
  function onMove(e) {
    if (drag) { [ptrX, ptrY] = toStage(e); return; }
    if (grip === null) return;
    // Inward only, and it tightens as it goes: the pull gives less and less, and stops at SQUEEZE_MAX.
    const pull = Math.max(0, (toStage(e)[1] - gripFrom) * (grip === 0 ? 1 : -1));
    gripTo = (grip === 0 ? 1 : -1) * SQUEEZE_MAX * (1 - Math.exp(-pull / SQUEEZE_MAX));
  }
  function release() {
    if (grip !== null) { grip = null; toy.classList.remove("pain-map__plan-toy--held"); return; }
    if (!drag) return;
    drag.v = clamp(drag.v, -CAP, CAP);
    toy.classList.remove("pain-map__plan-toy--held");
    drag = null;
  }

  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.05) dt = 0.05;
    acc += dt;
    if (drag) aim();
    const h = 1 / 240;
    while (acc >= h) { step(h); acc -= h; }
    render();
    // Out of view and untouched there is nothing to see, so it does no per-frame work.
    raf = live && (inView || drag || grip !== null) ? requestAnimationFrame(frame) : 0;
  }
  function start() { if (!raf && live) { last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); } }
  new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) start(); }, { threshold: 0 }).observe(scene);

  function homeAll() {
    grip = null; drag = null; landT = -1;
    for (const f of FLOORS) { f.y = 0; f.v = 0; }
    for (const o of objs) {
      o.s = o.home; o.v = 0; o.ang = 0; o.om = 0;
      if (o.kind === "coin") { o.roll = 0; o.lastX = o.H.cx + o.H.rx * Math.cos(thetaOf(o)); }
    }
  }

  // The exit plays from the static layers, so each one takes on where the toy left it. The layers' own transforms belong to
  // the transition: all of this sits on an offset wrapper inside the layer.
  function carryOver() {
    for (const n in LAYER_FLOOR) wraps[n].setAttribute("transform", "translate(0 " + shown(FLOORS[LAYER_FLOOR[n]]).toFixed(2) + ")");
    for (const o of objs) {
      if (o.kind === "strip") continue;
      const th = thetaOf(o), p = drawn(o, o.s), yFloor = floorY(o.H), hy = o.onWire ? o.H.cy + o.H.ry * Math.sin(o.home / o.H.rx) : o.y;
      const yaw = coinYaw(th) - (o.kind === "gear" ? coinYaw(o.home / o.H.rx) : 0);
      const sx = p.k * Math.abs(Math.cos(yaw)), sy = p.k * (o.kind === "gear" ? Math.abs(Math.cos(o.ang)) : 1);
      const turn = o.kind === "coin" ? " rotate(" + (o.roll / DEG).toFixed(2) + ")" : "";
      wraps[o.layer].setAttribute("transform", "translate(" + p.x.toFixed(2) + " " + (p.y + yFloor).toFixed(2) + ") scale(" + Math.max(sx, 0.05).toFixed(4) + " " + Math.max(sy, 0.05).toFixed(4) + ")" + turn + " translate(" + (-o.x) + " " + (-hy) + ")");
    }
    const p = stripPaths(thetaOf(strip)), w = wraps[STRIP.layer], path = w.querySelector("path:last-child");
    path.setAttribute("d", p.front);
    wraps.stripBack.setAttribute("d", p.back);
    w.setAttribute("transform", "translate(0 " + floorY(strip.H).toFixed(2) + ")");
  }
  function clearCarry() {
    for (const n in wraps) if (n !== "stripBack") wraps[n].removeAttribute("transform");
    wraps[STRIP.layer].querySelector("path:last-child").setAttribute("d", stripHomeD);
    wraps.stripBack.removeAttribute("d");
  }

  function art(floor, grips) {
    const s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("class", "pain-map-plan-art" + (grips ? " pain-map-plan-grip" : ""));
    s.setAttribute("viewBox", "0 0 228 188");
    s.setAttribute("fill", "none");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    if (grips) s.dataset.grip = grips;
    FLOORS[floor].els.push(s);
    return s;
  }

  window.PainMapPlan = {
    attach: function (layerOf) {           // once, after the transition script has wrapped and measured the layers
      // Offset wrappers, and the paint order of the stack: the higher hoop covers everything on a lower one. The red disc
      // stays first, where the arrival needs it, because nothing ever reaches it.
      const svg = layerOf(2).parentNode;
      [2, 4, 3, 6, 11, 12, 7, 5, 8, 9, 10, 13].forEach((n) => {
        const g = layerOf(n), w = document.createElementNS(SVGNS, "g");
        w.setAttribute("class", "pain-map-plan-offset");
        Array.prototype.slice.call(g.childNodes).forEach((c) => { w.appendChild(c); });
        g.appendChild(w);
        wraps[n] = w;
        svg.appendChild(g);
      });
      const stripPath = wraps[STRIP.layer].querySelector("path");
      stripHomeD = stripPath.getAttribute("d");
      wraps.stripBack = document.createElementNS(SVGNS, "path");
      wraps.stripBack.style.fill = "var(--primitive-blue-dark)";
      stripPath.parentNode.insertBefore(wraps.stripBack, stripPath);

      toy = document.createElement("div");
      toy.className = "pain-map__plan-toy";
      toy.setAttribute("aria-hidden", "true");
      const copy = (s, n) => { Array.prototype.slice.call(wraps[n].childNodes).forEach((c) => { s.appendChild(c.cloneNode(true)); }); return s; };
      const level = (floor) => { const d = document.createElement("div"); d.className = "pain-map-plan-level"; FLOORS[floor].els.push(d); return d; };
      const stripSvg = (floor, fill) => {
        const s = document.createElementNS(SVGNS, "svg"), p = document.createElementNS(SVGNS, "path");
        s.setAttribute("class", "pain-map-plan-strip");
        s.setAttribute("viewBox", "0 0 228 188");
        s.dataset.i = strip.i;
        p.setAttribute("fill", fill);
        s.appendChild(p);
        FLOORS[floor].els.push(s);
        return { s, p };
      };
      const greyObjs = level(4), dottedObjs = level(1);
      const back = stripSvg(2, "var(--primitive-blue-dark)"), front = stripSvg(2, "var(--primitive-blue)");
      stripBack = back.p; stripFront = front.p;
      // Painted in stack order, lowest first.
      toy.append(copy(art(5, "bottom"), 4), copy(art(4), 3), greyObjs, copy(art(3), 7), back.s, copy(art(2), 5), front.s, copy(art(1), 9), dottedObjs, copy(art(0, "top"), 2));

      objs.forEach((o) => {
        if (o.kind === "strip") return;
        const el = document.createElement("div");
        el.className = "pain-map-plan-obj" + (o.kind === "ball" ? " pain-map-plan-obj--ball" : "");
        el.dataset.i = o.i;
        el.style.width = el.style.height = o.d + "px";
        if (o.kind === "coin") { el.innerHTML = coinMarkup(o, wraps[o.layer].querySelector("image").getAttribute("href")); o.faces = el.querySelectorAll("img"); }
        if (o.kind === "gear") el.innerHTML = gearMarkup(wraps[o.layer].querySelector("path").getAttribute("d"));
        (o.H === HOOPS.grey ? greyObjs : dottedObjs).appendChild(el);
        o.el = el;
      });
      scene.appendChild(toy);
      toy.addEventListener("pointerdown", onDown);
      toy.addEventListener("pointermove", onMove);
      toy.addEventListener("pointerup", release);
      toy.addEventListener("pointercancel", release);
      render();
    },
    land: function (floor, u) {            // the bounce of one floor, u seconds after it started; the arrival adds it to the ring
      return !fresh || reduced.matches ? 0 : landCurve(FLOORS[floor], u);
    },
    arrive: function (u) {                 // u seconds before landing: objects are already travelling. Their speed is the friction
      if (!fresh || reduced.matches) return null;   // run backwards from the hand-over. Returns where each layer is now.
      const at = {};
      objs.forEach((o, n) => {
        o.s = o.home - ((LAND.push * LAND.share[n] * Math.sign(o.H.way)) / P.mu) * (Math.exp(P.mu * u) - 1);
        const x = o.H.cx + o.H.rx * Math.cos(thetaOf(o));
        if (o.kind === "coin") { o.roll = (x - (o.H.cx + o.H.rx * Math.cos(o.home / o.H.rx))) / o.r; o.lastX = x; }
        const d = drawn(o, o.s);
        at[o.layer] = [d.x, d.y];
      });
      carryOver();
      return at;
    },
    enter: function (ago) {                // Plan has settled: run. False under reduced motion, where the static drawing stays
      if (reduced.matches) return false;
      live = true;
      toy.classList.add("pain-map__plan-toy--live");
      if (fresh) {                         // it has landed mid-bounce: the bounce finishes here, the objects carry on at speed
        fresh = false;
        landT = 0;
        FLOORS.forEach((f, i) => { f.ago = ago[i]; });
        objs.forEach((o, n) => {
          o.s = o.home; o.v = LAND.push * LAND.share[n] * Math.sign(o.H.way);
          if (o.kind === "coin") { o.roll = 0; o.lastX = o.H.cx + o.H.rx * Math.cos(thetaOf(o)); }
        });
      }
      render();
      start();
      return true;
    },
    leave: function () {                   // freeze where everything is; the exit leaves from there
      live = false;
      cancelAnimationFrame(raf); raf = 0;
      grip = null; drag = null;
      toy.classList.remove("pain-map__plan-toy--live", "pain-map__plan-toy--held");
      carryOver();
      for (const f of FLOORS) { f.y = shown(f); f.v = 0; }
      landT = -1;
    },
    reset: function () {                   // after a full exit: everything back home
      homeAll();
      fresh = true;
      clearCarry();
      render();
    },
  };
})();
