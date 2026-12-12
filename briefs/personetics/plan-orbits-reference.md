# Plan Orbits: approved reference and finished port

Artifact "Plan Orbits", version 11, `https://claude.ai/artifact/Wgp1GevDcYqaLT5XJNND2U` (artifact service version `1793871529-be76`).
`pain-map.md` §9 is the spec. Hadar judges against the artifact itself.

This file has two parts. The finished port is what gets built: write it out by the commands in the build prompt, do not retype it. The approved script at the end is the record of what was ported, copied by machine with the embedded images replaced by a note. Do not build from it. §9.9 lists every difference between the two.

## Finished port

`js/personetics/pain-map-plan.js` (new file). sha256 `41706b426ca49ee5adc6d0b1fdda6795d18bcf89b2852167891cc9c3cfd254af`.

<!-- write: js/personetics/pain-map-plan.js -->
```js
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
  // The landing bounce, matched to the reference's "Play the landing bounce": the discs go about 6 px past their places and
  // come back once, in about 230 ms. The outer floors answer first.
  const LAND = { amp: 9, w: 27.3, decay: 6, lag: 0.03, end: 1 };
  const DRIFT_RAMP = 1.5;   // seconds to reach drift speed after landing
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
    return { home: y, y: 0, v: 0, els: [], shape: 2 * u - 1, lag: (1 - Math.abs(2 * u - 1)) * LAND.lag };
  });
  let grip = null, gripFrom = 0, gripTo = 0, drag = null, driftOn = 0, landT = -1;
  // The landing plays on top of the chain, so a reader who grabs a disc straight away still has the spring.
  function shown(f) {
    if (landT < 0) return f.y;
    const t = landT - f.lag;
    return t <= 0 ? f.y : f.y + LAND.amp * f.shape * Math.exp(-LAND.decay * t) * Math.sin(LAND.w * t);
  }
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
    driftOn = Math.min(1, driftOn + dt / DRIFT_RAMP);
    for (const o of objs) {
      if (o === drag) {
        const d = clamp((targetS - o.s) * (1 - Math.exp(-dt * 70)), -HOLD_CAP * dt, HOLD_CAP * dt);
        o.s += d;
        o.v += (d / dt - o.v) * 0.03;   // smoothed, this is what a fling keeps
        continue;
      }
      // Untouched, an object keeps travelling at its hoop's drift. A fling or a bump adds to that, and friction brings
      // it back to the drift, never to zero.
      const v0 = P.drift * o.H.way * driftOn;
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
    grip = null; drag = null; driftOn = 0; landT = -1;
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
    enter: function () {                   // Plan has settled: run. False under reduced motion, where the static drawing stays
      if (reduced.matches) return false;
      live = true;
      toy.classList.add("pain-map__plan-toy--live");
      if (fresh) {                         // it has just landed: the stack bounces once, then the drift eases in
        fresh = false;
        landT = 0;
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
```

Integration patch: `case-studies/personetics/index.njk`, `js/personetics/pain-map-illustration.js`, `css/widgets/personetics/pain-map/pain-map.css`, `_includes/personetics/pain-map-illustration-plan.svg`. Apply with `git apply`.

<!-- write: /tmp/pain-map-plan.patch -->
```diff
--- a/_includes/personetics/pain-map-illustration-plan.svg
+++ b/_includes/personetics/pain-map-illustration-plan.svg
@@ -5,9 +5,9 @@
 <g transform="translate(18 59)"><path d="M96 1C122.477 1 146.427 2.56524 163.738 5.08984C172.402 6.35325 179.359 7.85125 184.13 9.49609C186.522 10.3207 188.305 11.1628 189.47 11.9932C190.667 12.8465 191 13.5295 191 14C191 14.4705 190.667 15.1535 189.47 16.0068C188.305 16.8372 186.522 17.6793 184.13 18.5039C179.359 20.1487 172.402 21.6468 163.738 22.9102C146.427 25.4348 122.477 27 96 27C69.5231 27 45.5733 25.4348 28.2617 22.9102C19.5984 21.6468 12.6407 20.1487 7.87012 18.5039C5.47844 17.6793 3.69546 16.8372 2.53027 16.0068C1.33301 15.1535 1 14.4705 1 14C1 13.5295 1.33301 12.8465 2.53027 11.9932C3.69546 11.1628 5.47844 10.3207 7.87012 9.49609C12.6407 7.85125 19.5984 6.35325 28.2617 5.08984C45.5733 2.56524 69.5231 1 96 1Z" style="fill:none;stroke:var(--primitive-black);stroke-width:2"/></g>
 <image href="/assets/personetics/pain-map/coin-woman.png" width="19.034" height="19.034" transform="matrix(1 -0.03 0.03 1 33 131.57)"/>
 <g transform="translate(18 91)"><path d="M96 4C122.33 4 146.058 6.11525 163.105 9.48926C171.662 11.1828 178.329 13.154 182.761 15.2275C184.987 16.2692 186.434 17.2389 187.269 18.0459C187.818 18.5777 187.96 18.8938 187.993 19C187.96 19.1062 187.818 19.4223 187.269 19.9541C186.434 20.7611 184.987 21.7308 182.761 22.7725C178.329 24.846 171.662 26.8172 163.105 28.5107C146.058 31.8847 122.33 34 96 34C69.6696 34 45.9422 31.8847 28.8945 28.5107C20.3377 26.8172 13.6706 24.846 9.23926 22.7725C7.01313 21.7308 5.56591 20.7611 4.73145 19.9541C4.18108 19.4218 4.03907 19.1059 4.00586 19C4.03907 18.8941 4.18108 18.5782 4.73145 18.0459C5.56591 17.2389 7.01313 16.2692 9.23926 15.2275C13.6706 13.154 20.3377 11.1828 28.8945 9.48926C45.9422 6.11525 69.6696 4 96 4Z" style="fill:none;stroke:var(--primitive-blue-dark);stroke-width:8" stroke-linejoin="round"/></g>
-<g transform="translate(31.856 71.232)"><path d="M41.303 19.0368C22.9158 18.35 6.10626 14.7201 -0.000119835 12.9909L0.485107 0C6.59149 1.72913 23.401 5.35908 41.7882 6.04586L41.303 19.0368Z" style="fill:var(--primitive-blue)"/></g>
+<g><path d="M73.43 76.30L69.24 76.08L65.16 75.83L61.19 75.57L57.35 75.29L53.64 74.98L50.08 74.66L46.66 74.32L43.41 73.96L40.33 73.59L37.42 73.20L34.69 72.79L32.15 72.38L32.15 85.06L34.69 85.53L37.42 85.99L40.33 86.44L43.41 86.86L46.66 87.27L50.08 87.66L53.64 88.03L57.35 88.37L61.19 88.70L65.16 89.00L69.24 89.28L73.43 89.53Z" style="fill:var(--primitive-blue)"/></g>
 <g transform="translate(17.5 44.5)"><ellipse cx="96.5" cy="14.5" rx="96" ry="14" style="fill:none;stroke:var(--primitive-blue);stroke-width:1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 4"/></g>
-<g transform="translate(164.818 38.818)"><path d="M11.0614 0.453006L10.7041 3.66365L13.1578 1.70231L15.7151 4.90128L13.4102 6.74456L16.3549 7.07228L15.9019 11.1429L12.7437 10.7914L14.7181 13.2603L11.5191 15.8176L9.61629 13.4383L9.29171 16.3548L5.22114 15.9018L5.53989 13.0377L3.21974 14.894L0.662261 11.696L3.13017 9.7215L7.92082e-05 9.37316L0.453088 5.30258L3.36965 5.62716L1.52637 3.32223L4.72448 0.763777L6.63936 3.15823L6.99083 -2.80782e-06L11.0614 0.453006Z" style="fill:var(--primitive-black)"/></g>
+<g transform="translate(164.818 39.797)"><path d="M11.0614 0.453006L10.7041 3.66365L13.1578 1.70231L15.7151 4.90128L13.4102 6.74456L16.3549 7.07228L15.9019 11.1429L12.7437 10.7914L14.7181 13.2603L11.5191 15.8176L9.61629 13.4383L9.29171 16.3548L5.22114 15.9018L5.53989 13.0377L3.21974 14.894L0.662261 11.696L3.13017 9.7215L7.92082e-05 9.37316L0.453088 5.30258L3.36965 5.62716L1.52637 3.32223L4.72448 0.763777L6.63936 3.15823L6.99083 -2.80782e-06L11.0614 0.453006Z" style="fill:var(--primitive-black)"/></g>
 <image href="/assets/personetics/pain-map/coin-leaf.png" width="56.209" height="56.209" transform="matrix(0.996 -0.086 0.086 0.996 113 102.481) translate(8.6568 8.6568) scale(0.37550) rotate(14.5421) translate(-28.1045 -28.1045)"/>
 <g transform="translate(183.009 136.009)"><circle cx="4.61033" cy="4.61037" r="4.60921" style="fill:var(--primitive-black)"/></g>
 <image href="/assets/personetics/pain-map/coin-building.png" x="47" y="37" width="19" height="19"/>
--- a/case-studies/personetics/index.njk
+++ b/case-studies/personetics/index.njk
@@ -19,6 +19,7 @@
   - ../../js/personetics/pain-map-save.js
   - ../../js/vendor/matter.min.js
   - ../../js/personetics/pain-map-spend.js
+  - ../../js/personetics/pain-map-plan.js
   - ../../js/personetics/pain-map-illustration.js
 ---
 {% extends "shared/base.njk" %}
--- a/css/widgets/personetics/pain-map/pain-map.css
+++ b/css/widgets/personetics/pain-map/pain-map.css
@@ -475,3 +475,109 @@
     transition: opacity 150ms linear;
   }
 }
+
+/* Plan illustration, interactive orbits (spec §9). Built by js/personetics/pain-map-plan.js, shown once Plan has settled.
+   Each floor of the stack is its own layer, painted lowest first. */
+.pain-map__plan-toy {
+  position: absolute;
+  inset: 0;
+  width: 228px;
+  height: 188px;
+  visibility: hidden;
+  pointer-events: none;
+}
+
+.pain-map__plan-toy--live {
+  visibility: visible;
+}
+
+.pain-map-plan-art,
+.pain-map-plan-strip {
+  position: absolute;
+  inset: 0;
+  width: 228px;
+  height: 188px;
+  overflow: visible;
+  pointer-events: none;
+  will-change: transform;
+}
+
+.pain-map-plan-grip ellipse {
+  pointer-events: fill;
+  cursor: grab;
+  touch-action: none; /* a drag on a disc is a squeeze, not a scroll */
+}
+
+.pain-map-plan-level {
+  position: absolute;
+  inset: 0;
+  width: 228px;
+  height: 188px;
+  pointer-events: none;
+  isolation: isolate; /* objects sort among themselves; a higher floor still covers the whole level */
+  will-change: transform;
+}
+
+.pain-map-plan-obj {
+  position: absolute;
+  left: 0;
+  top: 0;
+  cursor: grab;
+  pointer-events: auto;
+  will-change: transform;
+  transform-style: preserve-3d;
+  touch-action: pan-y; /* the page still scrolls vertically from an object */
+  user-select: none;
+  -webkit-user-select: none;
+}
+
+.pain-map-plan-obj img {
+  position: absolute;
+  left: 0;
+  top: 0;
+  display: block;
+  width: 100%;
+  height: 100%;
+  pointer-events: none;
+}
+
+.pain-map-plan-obj svg {
+  position: absolute;
+  left: 0;
+  top: 0;
+  width: 100%;
+  height: 100%;
+  overflow: visible;
+}
+
+.pain-map-plan-obj i {
+  position: absolute;
+  display: block;
+}
+
+.pain-map-plan-obj--ball {
+  border-radius: 50%;
+  background: var(--primitive-black);
+}
+
+.pain-map-plan-obj--ball::after {
+  content: "";
+  position: absolute;
+  inset: -6px; /* a 9px ball is hard to catch */
+  border-radius: 50%;
+}
+
+.pain-map-plan-strip path {
+  cursor: grab;
+  pointer-events: all;
+  touch-action: pan-y;
+  stroke: transparent;
+  stroke-width: 6; /* a thin strip at the side of the hoop stays easy to catch */
+}
+
+.pain-map__plan-toy--held,
+.pain-map__plan-toy--held .pain-map-plan-obj,
+.pain-map__plan-toy--held .pain-map-plan-strip path,
+.pain-map__plan-toy--held .pain-map-plan-grip ellipse {
+  cursor: grabbing;
+}
--- a/js/personetics/pain-map-illustration.js
+++ b/js/personetics/pain-map-illustration.js
@@ -325,6 +325,13 @@
   var spendLive = false;   // true while the toy runs (Spend settled)
   if (PMP) PMP.attach(function (i) { return layer("spend", i); });
   function spendEnter() { spendMoves = null; PMP.enter(); spendLive = true; }
+  // ---------- Plan: interactive orbits (spec §9). The toy lives in pain-map-plan.js; this file only hands over. ----------
+  var PMA = window.PainMapPlan;
+  var planLive = false;   // true while the toy runs (Plan settled)
+  var planArt = sceneEls.plan.querySelector("svg");
+  if (PMA) PMA.attach(function (i) { return layer("plan", i); });
+  function planEnter() { if (PMA.enter()) { planArt.style.visibility = "hidden"; planLive = true; } }
+  function planLeave() { PMA.leave(); planArt.style.visibility = ""; planLive = false; }
   function show(scene) { for (var k in sceneEls) sceneEls[k].style.display = k === scene ? "block" : "none"; }
 
   // ---------- Driver: any tab to any tab ----------
@@ -339,6 +346,7 @@
       if (t <= 0) {
         if (PMS && scene === "save") { saveClearOffsets(); PMS.reset(); }   // §7.5: after a full exit the beads are home
         if (PMP && scene === "spend") { PMP.reset(); spendMoves = null; }   // §8.6: after a full exit the toy is home
+        if (PMA && scene === "plan") PMA.reset();   // §9.6: after a full exit the toy is home
         scene = target; t = 0;
         if (PMS && scene === "save") saveArrive();
       }
@@ -349,6 +357,7 @@
     raf = (scene === target && t >= SCENES[scene].T) ? 0 : requestAnimationFrame(frame);
     if (!raf && PMS && scene === "save" && !saveLive) saveEnter();   // Save has settled: hand over to the beads
     if (!raf && PMP && scene === "spend" && !spendLive) spendEnter();   // Spend has settled: hand over to the toy
+    if (!raf && PMA && scene === "plan" && !planLive) planEnter();   // Plan has settled: hand over to the toy
   }
 
   function setTarget(id) {
@@ -363,6 +372,7 @@
       spendMoves = PMP.leave(); spendLive = false;
       if (reduced) { PMP.reset(); spendMoves = null; }   // §8.6: no exit motion, so nothing to carry
     }
+    if (planLive) planLeave();
     if (reduced) {
       // §6.4: the illustration still changes, with a fade out, swap, fade in; no other motion.
       clearTimeout(fadeTimer); clearTimeout(enterTimer);
```

## Landing patch, version 14

Artifact "Plan Orbits", version 14 (artifact service version `1793874180-6f17`). Applies on top of the finished port above. Tested against a build of the real page: no jump at hand-over (0.6 px, the bounce's own movement), bounce peak 5.8 px, objects moving from the frame they appear, all tab pairs including mid-arrival, overflow clean, reduced motion clean, no console errors.

After applying: `pain-map-plan.js` sha256 `1da1e78e5ef77dfa3d36873de809af79cf05270ba8dbd90a0867849a1d2d2d9c`, `pain-map-illustration.js` sha256 `49ad64928e5deceb9a16fedd3d0162813bcdc2ddc0399dbafed090a4eb44407d`.

<!-- patch: landing -->
```diff
diff --git a/js/personetics/pain-map-illustration.js b/js/personetics/pain-map-illustration.js
index fdcbf92..ee80e95 100644
--- a/js/personetics/pain-map-illustration.js
+++ b/js/personetics/pain-map-illustration.js
@@ -112,6 +112,9 @@
   var PLAN_RING_LINES = [2, 3, 4, 5, 7, 9];
   var PLAN_ITEM_PARENT = { 6: 3, 8: 5, 10: 9, 11: 7, 12: 3, 13: 9 };   // item layer -> the ring it sits on
   var PLAN_ROT = { 6: -40, 8: 25, 10: 90, 11: 30, 12: 0, 13: -30 };
+  var PLAN_FLOOR = { 2: 0, 9: 1, 5: 2, 7: 3, 3: 4, 4: 5 };   // ring layer -> its floor in the toy (§9.4)
+  var PLAN_POP = 180;                // objects appear in this time, while already travelling (§9.6)
+  var PLAN_BOUNCE_FROM = 60;         // px/s: a ring's own travel has slowed to this when its bounce starts, so it never stops
 
   function makePlan() {
     var all = pe("plan");
@@ -135,29 +138,43 @@
     });
     var T = Math.max.apply(null, rings.map(function (r) { return r.start + r.dur; }).concat(items.map(function (i) { return i.start + i.dur; })));
     var bRx = black.w / 2, bRy = black.h / 2;
+    var PA = window.PainMapPlan;
+    var ringFrom = function (r) { return r === red ? dotted.cy : CY; };
+    var landAgo = [];
+    rings.forEach(function (r) {
+      var y = function (at) { return lerp(ringFrom(r), r.cy, seg(at, r.start, r.dur, EASE_OUT)); };
+      var at = r.start + 20;
+      while (at < r.start + r.dur && Math.abs(y(at + 1) - y(at)) * 1000 * PLAYBACK > PLAN_BOUNCE_FROM) at++;
+      r.bounce = at;
+      landAgo[PLAN_FLOOR[r.i]] = (T - at) / 1000 / PLAYBACK;
+    });
+    function bounce(r, t) { return PA ? PA.land(PLAN_FLOOR[r.i], (t - r.bounce) / 1000 / PLAYBACK) : 0; }
     function render(t) {
+      var at = PA ? PA.arrive((T - t) / 1000 / PLAYBACK) : null;
       // The black ellipse's current shape: circle r5 -> its own width, then its own height.
       var sxB = lerp(SEED_R / bRx, 1, seg(t, 0, 300, EASE_IO)), syB = lerp(SEED_R / bRy, 1, seg(t, 0, 200, EASE_OUT));
       black.k = seg(t, black.start, black.dur, EASE_OUT);
-      black.g.setAttribute("transform", "translate(" + black.cx + " " + lerp(CY, black.cy, black.k) + ") scale(" + sxB + " " + syB + ") translate(" + (-black.cx) + " " + (-black.cy) + ")");
+      black.g.setAttribute("transform", "translate(" + black.cx + " " + (lerp(CY, black.cy, black.k) + bounce(black, t)) + ") scale(" + sxB + " " + syB + ") translate(" + (-black.cx) + " " + (-black.cy) + ")");
       others.forEach(function (r) {
         r.k = seg(t, r.start, r.dur, EASE_OUT);
         // Each ring leaves the seed's own shape, then opens to its own.
-        var Y = lerp(CY, r.cy, r.k), sx = lerp(sxB, 1, r.k), sy = lerp(syB * bRy / (r.h / 2), 1, r.k);
+        var Y = lerp(CY, r.cy, r.k) + bounce(r, t), sx = lerp(sxB, 1, r.k), sy = lerp(syB * bRy / (r.h / 2), 1, r.k);
         r.g.setAttribute("transform", "translate(" + r.cx + " " + Y + ") scale(" + sx + " " + sy + ") translate(" + (-r.cx) + " " + (-r.cy) + ")");
         r.g.style.opacity = clamp(r.k / 0.3);
       });
       red.k = seg(t, red.start, red.dur, EASE_OUT);
-      red.g.setAttribute("transform", "translate(" + red.cx + " " + lerp(dotted.cy, red.cy, red.k) + ") scale(1 " + lerp((dotted.h / 2) / (red.h / 2), 1, red.k) + ") translate(" + (-red.cx) + " " + (-red.cy) + ")");
+      red.g.setAttribute("transform", "translate(" + red.cx + " " + (lerp(dotted.cy, red.cy, red.k) + bounce(red, t)) + ") scale(1 " + lerp((dotted.h / 2) / (red.h / 2), 1, red.k) + ") translate(" + (-red.cx) + " " + (-red.cy) + ")");
       red.g.style.opacity = seg(t, red.fadeStart, 80, LINEAR);
       items.forEach(function (it) {
-        var s = seg(t, it.start, it.dur, POP), rot = PLAN_ROT[it.i] * (1 - seg(t, it.start, it.dur, EASE_OUT));
-        var dy = (1 - it.ring.k) * (CY - it.ring.cy);
-        it.g.setAttribute("transform", "translate(0 " + dy + ") translate(" + it.cx + " " + it.cy + ") rotate(" + rot + ") scale(" + Math.max(s, 0.0001) + ") translate(" + (-it.cx) + " " + (-it.cy) + ")");
+        var dur = at ? PLAN_POP : it.dur;
+        var s = seg(t, it.start, dur, POP), rot = PLAN_ROT[it.i] * (1 - seg(t, it.start, dur, EASE_OUT));
+        var dy = (1 - it.ring.k) * (CY - it.ring.cy) + bounce(it.ring, t);
+        var px = at ? at[it.i][0] : it.cx, py = at ? at[it.i][1] : it.cy;   // it pops where it is on its hoop, not at home
+        it.g.setAttribute("transform", "translate(0 " + dy + ") translate(" + px + " " + py + ") rotate(" + rot + ") scale(" + Math.max(s, 0.0001) + ") translate(" + (-px) + " " + (-py) + ")");
         it.g.style.opacity = s > 0.001 ? 1 : 0;
       });
     }
-    return { T: T, render: render };
+    return { T: T, render: render, landAgo: landAgo };
   }
 
   // ---------- SAVE: seed circle splits 1 -> 2 -> 4 (liquid), each dot stretches into its line, items pop ----------
@@ -330,7 +347,7 @@
   var planLive = false;   // true while the toy runs (Plan settled)
   var planArt = sceneEls.plan.querySelector("svg");
   if (PMA) PMA.attach(function (i) { return layer("plan", i); });
-  function planEnter() { if (PMA.enter()) { planArt.style.visibility = "hidden"; planLive = true; } }
+  function planEnter() { if (PMA.enter(SCENES.plan.landAgo)) { planArt.style.visibility = "hidden"; planLive = true; } }
   function planLeave() { PMA.leave(); planArt.style.visibility = ""; planLive = false; }
   function show(scene) { for (var k in sceneEls) sceneEls[k].style.display = k === scene ? "block" : "none"; }
 
diff --git a/js/personetics/pain-map-plan.js b/js/personetics/pain-map-plan.js
index 901fb4a..a59cabc 100644
--- a/js/personetics/pain-map-plan.js
+++ b/js/personetics/pain-map-plan.js
@@ -11,10 +11,10 @@
   // ---------- Values Hadar set by eye in the reference (Glide 45, Bounce 55, Depth 12, Drift 10, Spring speed 60, Spring bounce 70) ----------
   const P = { mu: 2.4675, e: 0.55, depth: 0.12, drift: 10 };
   const SP = { K: 32670, anchor: 1452, damp: 8.525, rub: 33 };
-  // The landing bounce, matched to the reference's "Play the landing bounce": the discs go about 6 px past their places and
-  // come back once, in about 230 ms. The outer floors answer first.
-  const LAND = { amp: 9, w: 27.3, decay: 6, lag: 0.03, end: 1 };
-  const DRIFT_RAMP = 1.5;   // seconds to reach drift speed after landing
+  // The landing bounce: each disc starts it while its own arrival is still slowing, so it never stops first. The discs go
+  // about 6 px past their places and come back once. The landing also carries the objects: they reach the hand-over at
+  // push px/s, each by its own share, and friction brings them down to their drift.
+  const LAND = { amp: 9, w: 27.3, decay: 6, rise: 0.06, end: 1.5, push: 220, share: [1, 0.8, 1.25, 1, 0.9, 0.7] };
   const SQUEEZE_MAX = 24;   // the red disc's edge reaches a third of the way into the dotted hoop, the black disc mirrors it
   const GAP = 1, CAP = 1200, HOLD_CAP = 1400, GEAR_THICK = 4, COIN_THICK = 2;
   const SPIN_R = 18;        // the asterisk turns at the speed of Save's asterisk, whose radius this is
@@ -81,15 +81,12 @@
   // after the near ones, so the stack never moves as one block.
   const FLOORS = [16, 59, 73, 110, 129, 169].map((y) => {
     const u = (y - 16) / 153;
-    return { home: y, y: 0, v: 0, els: [], shape: 2 * u - 1, lag: (1 - Math.abs(2 * u - 1)) * LAND.lag };
+    return { home: y, y: 0, v: 0, els: [], shape: 2 * u - 1, ago: 0 };
   });
-  let grip = null, gripFrom = 0, gripTo = 0, drag = null, driftOn = 0, landT = -1;
+  let grip = null, gripFrom = 0, gripTo = 0, drag = null, landT = -1;
   // The landing plays on top of the chain, so a reader who grabs a disc straight away still has the spring.
-  function shown(f) {
-    if (landT < 0) return f.y;
-    const t = landT - f.lag;
-    return t <= 0 ? f.y : f.y + LAND.amp * f.shape * Math.exp(-LAND.decay * t) * Math.sin(LAND.w * t);
-  }
+  const landCurve = (f, u) => (u <= 0 ? 0 : LAND.amp * f.shape * smooth01(u / LAND.rise) * Math.exp(-LAND.decay * u) * Math.sin(LAND.w * u));
+  function shown(f) { return landT < 0 ? f.y : f.y + landCurve(f, landT + f.ago); }
   function stepFloors(dt) {
     const n = FLOORS.length;
     for (let i = 0; i < n; i++) {
@@ -187,7 +184,6 @@
   let targetS = 0;
   function step(dt) {
     stepFloors(dt);
-    driftOn = Math.min(1, driftOn + dt / DRIFT_RAMP);
     for (const o of objs) {
       if (o === drag) {
         const d = clamp((targetS - o.s) * (1 - Math.exp(-dt * 70)), -HOLD_CAP * dt, HOLD_CAP * dt);
@@ -197,7 +193,7 @@
       }
       // Untouched, an object keeps travelling at its hoop's drift. A fling or a bump adds to that, and friction brings
       // it back to the drift, never to zero.
-      const v0 = P.drift * o.H.way * driftOn;
+      const v0 = P.drift * o.H.way;
       o.s += o.v * dt;
       o.v = v0 + (o.v - v0) * Math.exp(-P.mu * dt);
       if (Math.abs(o.v - v0) < 3) o.v = v0 + (o.v - v0) * Math.exp(-12 * dt);
@@ -399,7 +395,7 @@
   new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) start(); }, { threshold: 0 }).observe(scene);
 
   function homeAll() {
-    grip = null; drag = null; driftOn = 0; landT = -1;
+    grip = null; drag = null; landT = -1;
     for (const f of FLOORS) { f.y = 0; f.v = 0; }
     for (const o of objs) {
       o.s = o.home; o.v = 0; o.ang = 0; o.om = 0;
@@ -500,13 +496,34 @@
       toy.addEventListener("pointercancel", release);
       render();
     },
-    enter: function () {                   // Plan has settled: run. False under reduced motion, where the static drawing stays
+    land: function (floor, u) {            // the bounce of one floor, u seconds after it started; the arrival adds it to the ring
+      return !fresh || reduced.matches ? 0 : landCurve(FLOORS[floor], u);
+    },
+    arrive: function (u) {                 // u seconds before landing: objects are already travelling. Their speed is the friction
+      if (!fresh || reduced.matches) return null;   // run backwards from the hand-over. Returns where each layer is now.
+      const at = {};
+      objs.forEach((o, n) => {
+        o.s = o.home - ((LAND.push * LAND.share[n] * Math.sign(o.H.way)) / P.mu) * (Math.exp(P.mu * u) - 1);
+        const x = o.H.cx + o.H.rx * Math.cos(thetaOf(o));
+        if (o.kind === "coin") { o.roll = (x - (o.H.cx + o.H.rx * Math.cos(o.home / o.H.rx))) / o.r; o.lastX = x; }
+        const d = drawn(o, o.s);
+        at[o.layer] = [d.x, d.y];
+      });
+      carryOver();
+      return at;
+    },
+    enter: function (ago) {                // Plan has settled: run. False under reduced motion, where the static drawing stays
       if (reduced.matches) return false;
       live = true;
       toy.classList.add("pain-map__plan-toy--live");
-      if (fresh) {                         // it has just landed: the stack bounces once, then the drift eases in
+      if (fresh) {                         // it has landed mid-bounce: the bounce finishes here, the objects carry on at speed
         fresh = false;
         landT = 0;
+        FLOORS.forEach((f, i) => { f.ago = ago[i]; });
+        objs.forEach((o, n) => {
+          o.s = o.home; o.v = LAND.push * LAND.share[n] * Math.sign(o.H.way);
+          if (o.kind === "coin") { o.roll = 0; o.lastX = o.H.cx + o.H.rx * Math.cos(thetaOf(o)); }
+        });
       }
       render();
       start();
```
<!-- end patch: landing -->

## Approved script, version 11

```html
<script>
(function () {
  "use strict";
  // Plan illustration, interactive orbits. The simulation is the Save abacus (pain-map-save.js) bent into a closed loop:
  // same friction, same impulse exchange, same fixed time step. Each hoop is a real circle seen at an angle, so an object's
  // position along it is an arc length on that circle, and the screen ellipse is only how the circle projects.
  const P = { mu: 2.4675, e: 0.55, depth: 0.12, spin: 1, drift: 10 };
  // Untouched, every object keeps travelling at this speed (px/s, linear), each hoop its own way and slightly off the
  // others so they never run in lockstep. A fling or a bump adds to it, and friction brings it back here, never to zero.
  const DRIFT_RAMP = 1.5;   // seconds to reach drift speed after landing
  const GAP = 1, CAP = 1200, HOLD_CAP = 1400, GEAR_THICK = 4, COIN_THICK = 2;
  const SPIN_R = 18;   // the asterisk turns at the speed of Save's asterisk, whose radius this is
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let driftOn = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const DEG = Math.PI / 180;

  // Centres and radii read from the Plan partial's own shapes.
  const HOOPS = {
    dotted: { cx: 114, cy: 59, rx: 96, ry: 14, way: 1 },
    grey: { cx: 114, cy: 129, rx: 96, ry: 19, way: 1.12 },
    black: { cx: 114, cy: 73, rx: 95, ry: 13, way: -0.88 },
  };
  const LEAF_D = 56.209 * 0.3755, GEAR_D = 16.355;
  const ROT_WOMAN = Math.atan2(-0.03, 1), ROT_LEAF = Math.atan2(-0.086, 0.996) + 14.5421 * DEG;
  // x, y = the object's centre in the static drawing. back = it sits on the far side of its hoop.
  const SPECS = [
    { kind: "coin", src: "[embedded PNG, same file as the repo asset]", hoop: "grey", x: 42.80, y: 140.80, d: 19.034, rot0: ROT_WOMAN, back: false },
    { kind: "coin", src: "[embedded PNG, same file as the repo asset]", hoop: "grey", x: 122.37, y: 110.36, d: LEAF_D, rot0: ROT_LEAF, back: true, face: 0.81 },
    { kind: "ball", hoop: "grey", x: 187.619, y: 140.619, d: 9.218, back: false },
    { kind: "gear", hoop: "dotted", x: 172.996, y: 46.977, d: GEAR_D, back: true, onWire: true },
    { kind: "coin", src: "[embedded PNG, same file as the repo asset]", hoop: "dotted", x: 56.5, y: 46.5, d: 19, rot0: 0, back: true },
  ];
  // The strip is a patch of paper wrapped round the black hoop: a span of a circle at the hoop's outer edge with a fixed
  // height, so it narrows at the sides on its own, and past a side you are looking at its inner face. oy is how far the
  // drawing sits it above the hoop. That fades to nothing at the sides, so there it is centred on the hoop.
  const STRIP = { rx: 96, ry: 13 * 96 / 95, from: 115 * DEG, to: 148.5 * DEG, h: 13, oy: -1.64 };
  // Coins are stiff discs. They stay face-on for most of the hoop and do their whole turn near each side, because the
  // drawing shows them round where they rest. FLAT is how far from a side (as sin of the hoop angle) the turn starts.
  const FLAT = 0.55, FLAT_ANGLE = Math.acos(FLAT);
  const GEAR_PATH = "M11.0614 0.453006L10.7041 3.66365L13.1578 1.70231L15.7151 4.90128L13.4102 6.74456L16.3549 7.07228L15.9019 11.1429L12.7437 10.7914L14.7181 13.2603L11.5191 15.8176L9.61629 13.4383L9.29171 16.3548L5.22114 15.9018L5.53989 13.0377L3.21974 14.894L0.662261 11.696L3.13017 9.7215L7.92082e-05 9.37316L0.453088 5.30258L3.36965 5.62716L1.52637 3.32223L4.72448 0.763777L6.63936 3.15823L6.99083 -2.80782e-06L11.0614 0.453006Z";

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
  // ---------- The stack as a spring ----------
  // Six floors joined by springs, the top and bottom disc held home by their own spring. A shorter gap gets a stiffer
  // spring, so a squeeze closes every gap by the same share. Because it is a real chain, the far floors answer a little
  // after the near ones, so the stack never moves as one block.
  const FLOORS = [{ y: 16 }, { y: 59 }, { y: 73 }, { y: 110 }, { y: 129 }, { y: 169 }].map((f) => ({ home: f.y, y: 0, v: 0, els: [] }));
  const SQUEEZE_MAX = 24;   // the red disc's edge reaches a third of the way into the dotted hoop, the black disc mirrors it
  const SP = { K: 27000, anchor: 1200, damp: 8, rub: 30 };
  let grip = null, gripFrom = 0, gripTo = 0;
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
    HOOPS.dotted.dy = FLOORS[1].y; HOOPS.grey.dy = FLOORS[4].y;
    HOOPS.black.dy = FLOORS[2].y;
  }
  const stripC = (STRIP.from + STRIP.to) / 2, stripHalf = (STRIP.to - STRIP.from) / 2;
  const strip = {
    kind: "strip", i: objs.length, H: HOOPS.black, r: stripHalf * HOOPS.black.rx, m: 3, L: Math.PI * 2 * HOOPS.black.rx,
    home: stripC * HOOPS.black.rx, s: stripC * HOOPS.black.rx, v: 0, oy: 0, rc: 0, ang: 0, om: 0,
  };
  objs.push(strip);
  // Objects cannot pass each other on a hoop, so each hoop keeps one fixed order around the loop.
  const rings = Object.keys(HOOPS).map((k) => objs.filter((o) => o.H === HOOPS[k]).sort((a, b) => a.s - b.s)).filter((r) => r.length > 1);

  const thetaOf = (o) => o.s / o.H.rx;
  // How far a coin has turned about its vertical axis at hoop angle th: 0 facing the viewer at the front, 90 degrees
  // edge-on at a side, 180 at the back. It rises from 0 to 180 across each side only, and never reverses.
  function coinYaw(th) {
    const psi = th - Math.PI / 2, n = Math.floor(psi / Math.PI), rel = psi - n * Math.PI;
    return (n + smooth01((rel - FLAT_ANGLE) / (Math.PI - 2 * FLAT_ANGLE))) * Math.PI;
  }
  // Larger toward the viewer, smaller away. Normalised so an object at home is exactly its drawn size.
  const persp = (sinT) => 1 + P.depth * sinT;

  function kick(o, v, share) { if (o.kind === "gear") o.om = clamp(o.om + (P.spin * v * 0.5 * share) / SPIN_R, -40, 40); }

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
    if (P.spin === 0) { o.om = 0; o.ang = 0; return; }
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
      const target = Math.sign(o.v) * ((sp / SPIN_R) * 0.8 + 2.5) * P.spin;
      o.om += (target - o.om) * (1 - Math.exp(-dt * 12)) * smooth01(sp / 12);
    } else {
      const g = smooth01((sp - 60) / 120);
      if (g > 0) {
        const target = (Math.sign(o.v) * sp / SPIN_R) * 0.35 * P.spin;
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

  function step(dt) {
    stepFloors(dt);
    driftOn = Math.min(1, driftOn + dt / DRIFT_RAMP);
    for (const o of objs) {
      if (o === drag) {
        const d = clamp((targetS - o.s) * (1 - Math.exp(-dt * 70)), -HOLD_CAP * dt, HOLD_CAP * dt);
        o.s += d;
        o.v += (d / dt - o.v) * 0.03;   // smoothed, this is what a fling keeps
        continue;
      }
      const v0 = reduced.matches ? 0 : P.drift * o.H.way * driftOn;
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
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");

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
  function gearMarkup() {
    const vb = "0 0 " + GEAR_D + " " + GEAR_D;
    const face = (z) => '<svg viewBox="' + vb + '" style="transform:translateZ(' + z + 'px)" aria-hidden="true" focusable="false"><path d="' + GEAR_PATH + '" fill="var(--primitive-black)"/></svg>';
    return wallsMarkup(polyPoints(GEAR_PATH), GEAR_THICK, "var(--primitive-black-deep)") + face(-GEAR_THICK / 2) + face(GEAR_THICK / 2);
  }
  function coinMarkup(o) {
    const img = '<img src="' + o.src + '" alt="" draggable="false">';
    // The leaf image has clear space around the coin, so its rim sits at the coin's own edge, not the image's.
    return wallsMarkup(circlePoints(o.r, (o.face || 1) * o.r, 28), COIN_THICK, "var(--primitive-grey-dark)") + img + img;
  }

  objs.forEach((o) => {
    if (o.kind === "strip") return;
    const el = document.createElement("div");
    el.className = "plan-obj" + (o.kind === "ball" ? " plan-obj--ball" : "");
    el.dataset.i = o.i;
    el.style.width = el.style.height = o.d + "px";
    if (o.kind === "coin") { el.innerHTML = coinMarkup(o); o.faces = el.querySelectorAll("img"); }
    if (o.kind === "gear") el.innerHTML = gearMarkup();
    $("level-" + (o.H === HOOPS.grey ? "grey" : "dotted")).appendChild(el);
    o.el = el;
  });
  document.querySelectorAll("[data-lv]").forEach((el) => FLOORS[+el.dataset.lv].els.push(el));
  const stripFront = document.querySelector("#stripFront path"), stripBack = document.querySelector("#stripBack path");
  [$("stripFront"), $("stripBack")].forEach((el) => { el.dataset.i = strip.i; });

  function stripPath() {
    const H = strip.H, c = thetaOf(strip), a = c - stripHalf, b = c + stripHalf;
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
    stripFront.setAttribute("d", front);
    stripBack.setAttribute("d", back);
  }

  function render() {
    for (const f of FLOORS) { const v = "translateY(" + f.y.toFixed(2) + "px)"; for (const el of f.els) el.style.transform = v; }
    for (const o of objs) {
      if (o.kind === "strip") { stripPath(); continue; }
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
      if (o.kind === "gear") {
        // A flat bead threaded on the wire: the wire lies in its plane, so it swings with the hoop exactly as a coin does,
        // and its own turn is about the wire from inside that pose. Yaw is measured from home, on the far side.
        const yaw = coinYaw(th) - coinYaw(o.home / H.rx);
        if (o.ang !== 0 || Math.abs(Math.sin(yaw)) > 0.0005 || Math.cos(yaw) < 0) {
          // The wire's slope on screen, held to its value at the flat zone's edge so it stays small near the sides.
          const slope = Math.atan((H.ry / H.rx) * cosT / Math.max(Math.abs(sinT), FLAT) * -Math.sign(sinT || 1));
          const phi = slope * Math.cos(yaw);
          t += " perspective(900px) rotateY(" + (-yaw).toFixed(4) + "rad) rotate(" + phi.toFixed(4) + "rad) rotateX(" + o.ang.toFixed(4) + "rad) rotate(" + (-phi).toFixed(4) + "rad)";
        }
      }
      o.el.style.transform = t;
      o.el.style.zIndex = Math.round(y * 10);
    }
  }

  // ---------- Pointer ----------
  let drag = null, targetS = 0, grabX = 0, grabY = 0, ptrX = 0, ptrY = 0;
  let raf = 0, last = 0, acc = 0;
  const toStage = (e) => {
    const r = stage.getBoundingClientRect(), k = r.width / 228;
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
    const o = drag, H = o.H, x = ptrX - grabX, y = ptrY - grabY - (H.dy || 0), cur = thetaOf(o);
    let [t, d] = nearest(H, o.oy, cur, 0.9, 36, x, y);
    [t, d] = nearest(H, o.oy, t, 0.05, 10, x, y);
    const [g, gd] = nearest(H, o.oy, cur, Math.PI, 120, x, y);
    if (Math.sqrt(gd) + 8 < Math.sqrt(d)) t = g;
    targetS = t * H.rx;
  }
  function press(o, e, el) {
    drag = o;
    drag.v = 0;
    stage.classList.add("plan-stage--held");
    e.target.setPointerCapture(e.pointerId);
    const [px, py] = toStage(e), th = thetaOf(o);
    ptrX = px; ptrY = py;
    grabX = px - (o.H.cx + o.H.rx * Math.cos(th));
    grabY = py - (o.H.cy + o.H.ry * Math.sin(th) + o.oy + (o.H.dy || 0));
    targetS = o.s;
    e.preventDefault();
    start();
  }
  stage.addEventListener("pointerdown", (e) => {
    const disc = e.target.closest("[data-grip]");
    if (disc) {
      grip = disc.dataset.grip === "top" ? 0 : FLOORS.length - 1;
      gripFrom = toStage(e)[1] - FLOORS[grip].y;
      gripTo = FLOORS[grip].y;
      stage.classList.add("plan-stage--held");
      e.target.setPointerCapture(e.pointerId);
      e.preventDefault();
      start();
      return;
    }
    const el = e.target.closest(".plan-obj, .plan-strip");
    if (el) press(objs[+el.dataset.i], e, el);
  });
  stage.addEventListener("pointermove", (e) => {
    if (drag) { [ptrX, ptrY] = toStage(e); return; }
    if (grip === null) return;
    // Inward only, and it tightens as it goes: the pull gives less and less, and stops at SQUEEZE_MAX.
    const pull = Math.max(0, (toStage(e)[1] - gripFrom) * (grip === 0 ? 1 : -1));
    gripTo = (grip === 0 ? 1 : -1) * SQUEEZE_MAX * (1 - Math.exp(-pull / SQUEEZE_MAX));
  });
  function release() {
    if (grip !== null) {
      grip = null;
      stage.classList.remove("plan-stage--held");
      if (reduced.matches) { FLOORS.forEach((f) => { f.y = 0; f.v = 0; }); }
      return;
    }
    if (!drag) return;
    drag.v = reduced.matches ? 0 : clamp(drag.v, -CAP, CAP);
    stage.classList.remove("plan-stage--held");
    drag = null;
  }
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);

  function atRest() {
    if (drag || grip !== null) return false;
    if (P.drift > 0 && !reduced.matches) return false;
    for (const f of FLOORS) if (Math.abs(f.y) >= 0.02 || Math.abs(f.v) >= 0.2) return false;
    for (const f of FLOORS) { f.y = 0; f.v = 0; }
    for (const o of objs) {
      if (Math.abs(o.v) >= 0.05 || o.om !== 0) return false;
      o.v = 0;
    }
    return true;
  }
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.05) dt = 0.05;
    acc += dt;
    if (drag) aim();
    const h = 1 / 240;
    while (acc >= h) {
      step(h);
      if (reduced.matches) for (const o of objs) { if (o !== drag) o.v = 0; o.om = 0; o.ang = 0; }
      acc -= h;
    }
    render();
    raf = atRest() ? 0 : requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); } }

  // ---------- Controls ----------
  function readSliders() {
    const g = $("glide").value / 100;
    P.mu = 7 * (1 - g) * (1 - g) + 0.35;
    P.e = $("bounce").value / 100;
    P.depth = $("depth").value / 100;
    P.drift = +$("drift").value;
    $("o-drift").textContent = $("drift").value + " px/s";
    const sp = 0.5 + 1.0 * ($("stiff").value / 100), z = 0.6 - 0.5 * ($("wobble").value / 100);
    SP.K = 27000 * sp * sp; SP.anchor = 1200 * sp * sp;
    SP.damp = 2 * z * 15.5 * sp;
    SP.rub = 30 * sp;
    $("o-stiff").textContent = $("stiff").value;
    $("o-wobble").textContent = $("wobble").value;
    $("o-glide").textContent = $("glide").value;
    $("o-bounce").textContent = P.e.toFixed(2);
    $("o-depth").textContent = $("depth").value + "%";
    render();
    start();
  }
  ["glide", "bounce", "depth", "drift", "stiff", "wobble"].forEach((id) => $(id).addEventListener("input", readSliders));
  function seg(id, fn) {
    const box = $(id);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      fn(b.dataset.v);
    });
  }
  let size = 1;
  function fit() {
    const k = Math.min(size, $("stageBox").clientWidth / 228);
    stage.style.transform = "scale(" + k + ")";
    stage.style.marginRight = 228 * (k - 1) + "px";
    stage.style.marginBottom = 188 * (k - 1) + "px";
  }
  window.addEventListener("resize", fit);
  seg("size", (v) => { size = +v; fit(); });
  seg("aster", (v) => { P.spin = v === "spin" ? 1 : 0; for (const o of objs) { o.ang = 0; o.om = 0; } render(); });
  $("reset").addEventListener("click", () => {
    drag = null; grip = null; driftOn = 0;
    for (const f of FLOORS) { f.y = 0; f.v = 0; }
    for (const o of objs) { o.s = o.home; o.v = 0; o.ang = 0; o.om = 0; o.roll = 0; o.lastX = o.H.cx + o.H.rx * Math.cos(thetaOf(o)); }
    render();
    start();
  });

  // The last moment of the build: the discs arrive from inside the stack and overshoot their places. The real transition
  // will hand over to this same chain when it lands.
  $("landing").addEventListener("click", () => {
    if (reduced.matches) return;
    FLOORS.forEach((f) => { const u = (f.home - 16) / 153; f.y = 18 * (1 - 2 * u); f.v = 0; });
    start();
  });

  fit();
  readSliders();
})();
</script>
```
