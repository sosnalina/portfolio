(function () {
  // Pain map Save illustration, interactive abacus (spec: briefs/personetics/pain-map.md §7). Port of the approved
  // reference, version 5 (§7.9) with the changes in §7.10. The simulation below is the reference's first block, verbatim
  // except P.mu (§7.10 item 1); it touches no DOM. The transition script (pain-map-illustration.js) drives
  // PainMapSave.enter / leave / reset; this file knows nothing about tabs.
  var scene = document.querySelector('#pain-map .pain-map__scene[data-tab="save"]');
  if (!scene) return;

  // ---------- Simulation (§7.9, first block) ----------
  const W = 228, H = 188;
  const WIRE_Y = [18.75, 68.75, 119.75, 170.75];
  const GAP = 1; // px of clear space kept between neighbours, covers the small growth of a flipping shape in perspective
  const P = { mu: 2.4675, e: 0.55, spin: 1 };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const LEAF_ROT = (14.5421 * Math.PI) / 180;

  // Home positions are the centres of the objects in the static Save illustration.
  const SPECS = [
    { shape: "asterisk", fill: "black", wire: 0, x: 112 },
    { shape: "dot", fill: "red", wire: 0, x: 156 },
    { shape: "dot", fill: "redDark", wire: 0, x: 172 },
    { shape: "coinLeaf", wire: 1, x: 27, d: 29.26, rot0: LEAF_ROT },
    { shape: "asterisk", fill: "red", wire: 1, x: 68 },
    { shape: "coinWoman", wire: 1, x: 184.5, d: 35, rot0: 0 },
    { shape: "star8", fill: "black", wire: 2, x: 31 },
    { shape: "dot", fill: "redDark", wire: 2, x: 94 },
    { shape: "coinLeaf", wire: 2, x: 110, d: 19.5, rot0: LEAF_ROT },
    { shape: "burst", fill: "red", wire: 2, x: 162 },
    { shape: "dot", fill: "redDark", wire: 3, x: 23 },
    { shape: "coinBuilding", wire: 3, x: 68, d: 24, rot0: 0 },
    { shape: "dot", fill: "black", wire: 3, x: 156 },
    { shape: "star8", fill: "red", wire: 3, x: 200 },
    { shape: "dot", fill: "white", wire: 0, x: 57 },
    { shape: "dot", fill: "white", wire: 1, x: 210 },
    { shape: "dot", fill: "white", wire: 3, x: 140 },
  ];
  const SIZE = { asterisk: [36, 36], star8: [36, 36], burst: [39.39, 40], dot: [16, 16] };

  function makeBead(s, i) {
    const coin = s.shape.indexOf("coin") === 0;
    const w = coin ? s.d : SIZE[s.shape][0];
    const h = coin ? s.d : SIZE[s.shape][1];
    const r = w / 2;
    return {
      i, shape: s.shape, fill: s.fill, wire: s.wire, home: s.x, coin, w, h, r,
      rc: r + GAP / 2, m: Math.max(0.5, (r / 8) * (r / 8)),
      x: s.x, y: WIRE_Y[s.wire], vx: 0, ang: 0, om: 0, rot0: s.rot0 || 0,
    };
  }
  const beads = SPECS.map(makeBead);
  // Beads cannot pass each other on a wire, so each wire keeps one fixed left-to-right order.
  const wires = WIRE_Y.map((_, wi) => beads.filter((b) => b.wire === wi).sort((a, b) => a.home - b.home));

  // A few beads in the static illustration touch or overlap (by up to about 2px). With real collisions
  // each pair starts GAP apart instead: every overlapping pair is spread evenly, and that becomes home.
  function settleHomes() {
    const moved = [];
    for (const arr of wires) {
      for (let it = 0; it < 80; it++) {
        for (let i = 0; i < arr.length - 1; i++) {
          const a = arr[i], b = arr[i + 1];
          const ov = a.x + a.rc - (b.x - b.rc);
          if (ov > 0) { a.x -= ov / 2; b.x += ov / 2; }
        }
      }
      for (const b of arr) {
        if (Math.abs(b.x - b.home) > 0.01) moved.push({ i: b.i, wire: b.wire, from: b.home, to: b.x });
        b.home = b.x;
      }
    }
    return moved;
  }
  const movedHomes = settleHomes();

  // ---------- Landing (§7.13): on arrival each bead lands off home, then is thrown home ----------
  // Landing centres from Figma 2060:52873, by bead index (same order as SPECS).
  const LAND = [152, 185, 208, 27, 68, 103.5, 31, 94, 148, 196, 111, 137, 173, 200, 118, 132, 157];
  const THROW = { 5: -1 };   // authored: the woman coin is thrown left, into the red asterisk; every other bead toward home
  const LP = { w: 9, z: 0.45, throwK: 0.55, throwMax: 900, hit: 260 };
  // Hints (§7.13). A touch is much lighter than a drag: a small push that the bead's own spring brings back,
  // plus a small tilt around the wire that swings back to face-on.
  const TOUCH = { v: 30, tilt: 0.45, tiltW: 13, tiltDecay: 6 };
  // Idle fidget: while the illustration is in view and untouched, one bead taps its neighbour. At most twice.
  const FIDGET = [{ bead: 16, v: 140, at: 4000 }, { bead: 7, v: 150, at: 12000 }];
  (function settleLand() {
    beads.forEach((b) => { b.land = LAND[b.i]; });
    for (const arr of wires) for (let it = 0; it < 80; it++) for (let i = 0; i < arr.length - 1; i++) {
      const a = arr[i], c = arr[i + 1], ov = a.land + a.rc - (c.land - c.rc);
      if (ov > 0) { a.land -= ov / 2; c.land += ov / 2; }
    }
  })();

  function resetBeads() {
    beads.forEach((b) => { b.x = b.home; b.vx = 0; b.ang = 0; b.om = 0; });
  }

  function kick(b, v, share) { b.om = clamp(b.om + (P.spin * v * 0.5 * share) / b.rc, -40, 40); }

  function walls(arr, drag) {
    for (const b of arr) {
      if (b === drag || b.pinned) continue;
      if (b.x - b.rc < 0) {
        b.x = b.rc;
        if (b.vx < 0) { const v = -b.vx; b.vx = v > 25 ? P.e * v : 0; kick(b, -v, 0.5); }
      } else if (b.x + b.rc > W) {
        b.x = W - b.rc;
        if (b.vx > 0) { const v = b.vx; b.vx = v > 25 ? -P.e * v : 0; kick(b, v, 0.5); }
      }
    }
  }

  function pair(a, b, drag, impulse) {
    const ov = a.x + a.rc - (b.x - b.rc);
    if (ov <= 0) return;
    const aFix = a === drag || a.pinned, bFix = b === drag || b.pinned;
    if (aFix && bFix) return;
    if (aFix) b.x += ov;
    else if (bFix) a.x -= ov;
    else { const t = a.m + b.m; a.x -= (ov * b.m) / t; b.x += (ov * a.m) / t; }
    if (!impulse) return;
    const rel = a.vx - b.vx;
    if (rel <= 0) return;
    const iA = aFix ? 0 : 1 / a.m, iB = bFix ? 0 : 1 / b.m;
    const e = rel > 25 ? P.e : 0;
    const j = ((1 + e) * rel) / (iA + iB);
    a.vx -= j * iA;
    b.vx += j * iB;
    // Two bodies meeting spin in opposite directions, the lighter one more.
    if (!aFix) kick(a, rel, iA / (iA + iB));
    if (!bFix) kick(b, -rel, iB / (iA + iB));
  }

  // Exact position fix at the end of every step. Order on a wire never changes, so one sweep
  // left to right (push right) and one right to left (push left) leaves no overlap and nothing
  // past an end. The dragged bead is the one thing that never moves here.
  function project(arr, drag) {
    const n = arr.length;
    for (let i = 0; i < n; i++) {
      const b = arr[i];
      if (b === drag || b.pinned) continue;
      const lo = i === 0 ? b.rc : arr[i - 1].x + arr[i - 1].rc + b.rc;
      if (b.x < lo) b.x = lo;
    }
    for (let i = n - 1; i >= 0; i--) {
      const b = arr[i];
      if (b === drag || b.pinned) continue;
      const hi = i === n - 1 ? W - b.rc : arr[i + 1].x - arr[i + 1].rc - b.rc;
      if (b.x > hi) b.x = hi;
    }
  }

  function spinStep(b, dt, drag) {
    // Coins are images: how they should turn is still undecided, so they do not turn.
    if (b.coin) { b.om = 0; b.ang = 0; return; }
    const sp = Math.abs(b.vx);
    // A bead you are dragging turns at any speed. One gliding free turns only once it moves fast enough.
    const held = b === drag;
    if (held) {
      // Held: a clear base turn the moment it moves, plus more the faster you drag.
      const target = Math.sign(b.vx) * ((sp / b.rc) * 0.8 + 2.5) * P.spin;
      b.om += (target - b.om) * (1 - Math.exp(-dt * 12)) * smooth01(sp / 12);
    } else {
      const g = smooth01((sp - 60) / 120);
      if (g > 0) {
        const target = (Math.sign(b.vx) * sp / b.rc) * 0.35 * P.spin;
        b.om += (target - b.om) * (1 - Math.exp(-dt * 10)) * g;
      }
    }
    b.om *= Math.exp(-1.3 * dt);
    b.om = clamp(b.om, -40, 40);
    // A flipped shape that stops edge-on would vanish: ease it to the nearest face-on pose.
    if (!b.coin && b !== drag && Math.abs(b.om) < 1.2) {
      b.om *= Math.exp(-8 * dt);
      b.ang += (Math.round(b.ang / Math.PI) * Math.PI - b.ang) * (1 - Math.exp(-12 * dt));
    }
    b.ang += b.om * dt;
    // At rest it is face-on, and the front and back look identical, so reset to the pose the browser draws sharpest.
    if (!b.coin && b !== drag && Math.abs(b.om) < 0.02 && Math.abs(b.ang - Math.round(b.ang / Math.PI) * Math.PI) < 0.003) { b.ang = 0; b.om = 0; }
  }

  function stepWire(arr, dt, drag, target) {
    const n = arr.length;
    for (const b of arr) {
      if (b === drag || b.pinned) continue;
      // Landing: a damped pull home on top of the normal friction, so every bead ends exactly home.
      if (b.homing) b.vx += (-LP.w * LP.w * (b.x - b.home) - (2 * LP.z * LP.w - P.mu) * b.vx) * dt;
      else if (b.anchor != null) b.vx += (-LP.w * LP.w * (b.x - b.anchor) - (2 * LP.z * LP.w - P.mu) * b.vx) * dt;
      b.x += b.vx * dt;
      b.vx *= Math.exp(-P.mu * dt);
      if (Math.abs(b.vx) < 3) b.vx *= Math.exp(-12 * dt);
    }
    if (drag) {
      const i = arr.indexOf(drag);
      let L = drag.rc, R = W - drag.rc;
      for (let j = 0; j < i; j++) L += 2 * arr[j].rc;
      for (let j = i + 1; j < n; j++) R -= 2 * arr[j].rc;
      drag.x = clamp(target, L, R); // the most it can travel with every neighbour stacked against the wall
    }
    for (let it = 0; it < 4; it++) {
      walls(arr, drag);
      for (let i = 0; i < n - 1; i++) pair(arr[i], arr[i + 1], drag, it === 0);
      for (let i = n - 2; i >= 0; i--) pair(arr[i], arr[i + 1], drag, false);
    }
    project(arr, drag);
    for (const b of arr) spinStep(b, dt, drag);
  }

  function stepAll(dt, drag, target) {
    for (let wi = 0; wi < wires.length; wi++) stepWire(wires[wi], dt, drag && drag.wire === wi ? drag : null, target);
  }

  // ---------- Shapes (§7.9, second block) ----------
  const PATHS = {
    asterisk: "M22.5146 0V7.27246L27.5146 2.27246L34.0303 8.78809L29.333 13.4854H36V22.6992H28.8496L33.8789 27.7285L27.3633 34.2441L22.5146 29.3955V36H13.2998V29.5186L8.57422 34.2441L2.05859 27.7285L7.08789 22.6992H0V13.4854H6.60449L1.90723 8.78809L8.42285 2.27246L13.2998 7.14941V0H22.5146Z",
    star8: "M18 0L22.0779 8.15514L30.7279 5.27208L27.8449 13.9221L36 18L27.8449 22.0779L30.7279 30.7279L22.0779 27.8449L18 36L13.9221 27.8449L5.27208 30.7279L8.15514 22.0779L0 18L8.15514 13.9221L5.27208 5.27208L13.9221 8.15514L18 0Z",
    burst: "M19.696 0L20.7796 13.8548L26.5364 1.20615L22.816 14.596L32.5518 4.67911L24.4762 15.989L37.0166 10L25.5597 17.8658L39.3922 16.527L25.936 20L39.3922 23.473L25.5597 22.1342L37.0166 30L24.4762 24.011L32.5518 35.3209L22.816 25.404L26.5364 38.7939L20.7796 26.1452L19.696 40L18.6125 26.1452L12.8556 38.7939L16.576 25.404L6.84029 35.3209L14.9159 24.011L2.37554 30L13.8324 22.1342L-0.000110626 23.473L13.456 20L-0.000110626 16.527L13.8324 17.8658L2.37554 10L14.9159 15.989L6.84029 4.67911L16.576 14.596L12.8556 1.20615L18.6125 13.8548L19.696 0Z",
  };
  const FILL = { black: "var(--primitive-black)", red: "var(--primitive-blue)", redDark: "var(--primitive-blue-dark)", white: "var(--primitive-white)" };
  const EDGE = { black: "var(--primitive-black-deep)", red: "var(--primitive-blue-dark)", redDark: "var(--primitive-blue-deeper)", white: "var(--primitive-grey-medium)" };
  const COIN_SRC = { coinLeaf: "/assets/personetics/pain-map/coin-leaf.png", coinWoman: "/assets/personetics/pain-map/coin-woman.png", coinBuilding: "/assets/personetics/pain-map/coin-building.png" };
  const THICK = 4; // px between the front and back face

  // Outline of a shape as points, read from its path (these paths use only M, L, H, V and Z).
  function polyPoints(d) {
    const pts = [];
    let x = 0, y = 0, m;
    const re = /([MLHVZ])([^MLHVZ]*)/g;
    while ((m = re.exec(d))) {
      const n = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
      if (m[1] === "M" || m[1] === "L") { x = n[0]; y = n[1]; pts.push([x, y]); }
      else if (m[1] === "H") { x = n[0]; pts.push([x, y]); }
      else if (m[1] === "V") { y = n[0]; pts.push([x, y]); }
    }
    return pts;
  }
  function circlePoints(cx, cy, r, seg) {
    const pts = [];
    for (let k = 0; k < seg; k++) pts.push([cx + r * Math.cos((k / seg) * Math.PI * 2), cy + r * Math.sin((k / seg) * Math.PI * 2)]);
    return pts;
  }
  function beadMarkup(b) {
    if (b.coin) return '<img src="' + COIN_SRC[b.shape] + '" alt="" draggable="false">';
    // A solid: the shape on the front and back, and a wall along every edge between them.
    const vb = b.shape === "dot" ? "0 0 16 16" : b.shape === "burst" ? "0 0 39.3922 40" : "0 0 36 36";
    const inner = b.shape === "dot"
      ? '<circle cx="8" cy="8" r="8" fill="' + FILL[b.fill] + '"/>'
      : '<path d="' + PATHS[b.shape] + '" fill="' + FILL[b.fill] + '"/>';
    const face = (z) => '<svg viewBox="' + vb + '" style="transform:translateZ(' + z + 'px)" aria-hidden="true" focusable="false">' + inner + "</svg>";
    const pts = b.shape === "dot" ? circlePoints(8, 8, 8, 28) : polyPoints(PATHS[b.shape]);
    let wallsHtml = "";
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      if (len < 0.01) continue;
      const wl = len + 0.5; // a hair longer than the edge so no seam shows at the corners
      wallsHtml += '<i style="left:' + ((p[0] + q[0]) / 2 - wl / 2).toFixed(3) + "px;top:" + ((p[1] + q[1]) / 2 - THICK / 2).toFixed(3) + "px;width:" + wl.toFixed(3) + "px;height:" + THICK + "px;background:" + EDGE[b.fill] + ";transform:rotateZ(" + Math.atan2(dy, dx).toFixed(5) + "rad) rotateX(90deg)\"></i>";
    }
    return wallsHtml + face(-THICK / 2) + face(THICK / 2);
  }

  // ---------- Page ----------
  const ORIGINAL = SPECS.map((s) => ({ x: s.x, y: WIRE_Y[s.wire], coin: s.shape.indexOf("coin") === 0 })); // static drawing, before settleHomes()
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const layer = document.createElement("div");
  layer.className = "pain-map__save-beads";
  layer.setAttribute("aria-hidden", "true");
  scene.appendChild(layer);
  beads.forEach((b) => {
    const el = document.createElement("div");
    el.className = "pain-map__save-bead";
    el.dataset.i = b.i;
    el.style.width = b.w + "px";
    el.style.height = b.h + "px";
    el.innerHTML = beadMarkup(b);
    layer.appendChild(el);
    b.el = el;
  });

  let drag = null, target = 0, grab = 0, pv = 0, lastX = 0, lastT = 0;
  let live = false, raf = 0, last = 0, acc = 0;
  const toLayerX = (e) => e.clientX - layer.getBoundingClientRect().left;
  layer.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".pain-map__save-bead");
    if (!el || !live) return;
    const b = beads[+el.dataset.i];
    beads.forEach((o) => { o.homing = false; o.anchor = null; });   // the reader takes over: no pull back
    touched = true;
    drag = b;
    el.classList.add("pain-map__save-bead--held");
    el.setPointerCapture(e.pointerId);
    const px = toLayerX(e);
    grab = px - b.x; target = b.x; pv = 0; lastX = px; lastT = e.timeStamp;
    e.preventDefault();
    start();
  });
  layer.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const px = toLayerX(e);
    target = px - grab;
    const dtm = (e.timeStamp - lastT) / 1000;
    if (dtm > 0.002) { pv += ((px - lastX) / dtm - pv) * 0.4; lastX = px; lastT = e.timeStamp; }
  });
  function release() {
    if (!drag) return;
    drag.vx = reduced.matches ? 0 : clamp(pv, -1200, 1200); // §7.6: no glide under reduced motion
    drag.el.classList.remove("pain-map__save-bead--held");
    drag = null;
  }
  layer.addEventListener("pointerup", release);
  layer.addEventListener("pointercancel", release);

  // ---------- Hints (§7.13) ----------
  let touched = false, inView = false, idleT = 0, fidgetN = 0, fidgetTimer = 0;
  layer.addEventListener("pointerover", (e) => {   // the cursor brushes a bead: a light touch, never while dragging
    if (!live || drag || e.pointerType === "touch" || e.buttons) return;
    const el = e.target.closest(".pain-map__save-bead");
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    const b = beads[+el.dataset.i];
    const dir = toLayerX(e) < b.x ? 1 : -1;   // pushed the way the cursor came in
    touch(b, dir, TOUCH.v, performance.now());
    touched = true;
  });
  function scheduleFidget() {
    clearTimeout(fidgetTimer);
    if (!live || touched || !inView || fidgetN >= FIDGET.length) return;
    const f = FIDGET[fidgetN];
    fidgetTimer = setTimeout(() => {
      if (!live || touched || !inView || drag) return;
      fidgetN++;
      const b = beads[f.bead];
      touch(b, 1, f.v, performance.now());
      scheduleFidget();
    }, f.at - (fidgetN ? FIDGET[fidgetN - 1].at : 0));
  }
  new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) scheduleFidget(); else clearTimeout(fidgetTimer); }, { threshold: 0.6 }).observe(scene);

  function render(now) {
    now = now || performance.now();
    for (const b of beads) {
      const tx = b.x - b.w / 2, ty = b.y - b.h / 2;
      let t = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)";
      // Coins do not turn (§7.8). Everything else flips around the wire (the horizontal axis through its centre).
      if (b.coin) t += " rotate(" + b.rot0.toFixed(4) + "rad)";
      else t += " perspective(900px) rotateX(" + (b.ang + wobble(b, now)).toFixed(4) + "rad)";
      b.el.style.transform = t;
    }
  }

  // §7.6: under reduced motion nothing glides, bounces or turns; a bead still stops against a neighbour.
  function calm() {
    for (const b of beads) { if (b !== drag) b.vx = 0; b.om = 0; b.ang = 0; }
  }
  function finishLanding() {
    if (!beads.some((b) => b.homing)) return;
    if (beads.every((b) => !b.pinned && (!b.homing || (Math.abs(b.x - b.home) < 0.3 && Math.abs(b.vx) < 2))))
      beads.forEach((b) => { if (b.homing) { b.x = b.home; b.vx = 0; } b.homing = false; });
  }
  function finishTouches() {
    for (const arr of wires) {
      if (!arr.some((b) => b.anchor != null)) continue;
      if (arr.every((b) => b.anchor == null || (Math.abs(b.x - b.anchor) < 0.2 && Math.abs(b.vx) < 1.5)))
        arr.forEach((b) => { if (b.anchor != null) { b.x = b.anchor; b.vx = 0; b.anchor = null; } });
    }
  }
  function wobble(b, now) {
    if (b.wob == null) return 0;
    const t = (now - b.wob.t0) / 1000;
    const a = b.wob.amp * Math.exp(-TOUCH.tiltDecay * t) * Math.sin(TOUCH.tiltW * t);
    if (t > 0.2 && Math.abs(b.wob.amp) * Math.exp(-TOUCH.tiltDecay * t) < 0.004) { b.wob = null; return 0; }
    return a;
  }
  function touch(b, dir, v, now) {   // light push + tilt; every bead on the wire springs back to where it was
    if (!b.homing) wires[b.wire].forEach((o) => { if (o.anchor == null) o.anchor = o.x; });
    b.vx += dir * v;
    if (!b.coin) b.wob = { t0: now, amp: dir * TOUCH.tilt };
    start();
  }
  function atRest() {
    if (drag) return false;
    if (beads.some((b) => b.anchor != null || b.wob != null)) return false;
    if (beads.some((b) => b.homing && !b.pinned)) return false;
    for (const b of beads) {
      if (Math.abs(b.vx) >= 0.05 || b.om !== 0 || b.ang !== 0) return false;
      b.vx = 0;
    }
    return true;
  }

  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.05) dt = 0.05;
    acc += dt;
    if (drag && now - lastT > 60) pv *= Math.exp(-dt * 25); // a held-still pointer carries no speed
    const h = 1 / 240;
    while (acc >= h) {
      if (drag) drag.vx = pv;
      stepAll(h, drag, target);
      if (reduced.matches) calm();
      acc -= h;
    }
    finishLanding();
    finishTouches();
    render(now);
    raf = atRest() ? 0 : requestAnimationFrame(frame); // §7.4 item 8: no per-frame work at rest
  }
  function start() {
    if (raf) return;
    last = performance.now(); acc = 0;
    raf = requestAnimationFrame(frame);
  }

  // ---------- Interface for the transition script (§7.5) ----------
  window.PainMapSave = {
    homes: ORIGINAL,                       // static centres of the 17 items: { x, y, coin }, by bead index
    enter: function () {                   // Save has settled: show the beads and run
      live = true;
      layer.classList.add("pain-map__save-beads--live");
      beads.forEach((b) => { b.el.style.visibility = ""; });
      render();
      start();
      fidgetN = 0; touched = false; scheduleFidget();
    },
    prepareLanding: function () {           // arrival starts: every bead waits, pinned, at its landing spot
      beads.forEach((b) => {
        b.x = b.land; b.vx = 0; b.ang = 0; b.om = 0;
        b.pinned = true; b.homing = true; b.landed = false;
        b.el.style.visibility = "hidden";
      });
      layer.classList.add("pain-map__save-beads--live");
      render();
      return beads.map((b) => ({ item: b.i, dx: b.x - ORIGINAL[b.i].x, angle: 0 }));
    },
    land: function (i) {                    // the item has popped in: the bead takes over and is thrown
      const b = beads[i];
      if (!b.landed) {
        b.landed = true; b.pinned = false;
        b.vx = THROW[i] ? THROW[i] * LP.hit : clamp((b.home - b.x) * LP.w * LP.throwK, -LP.throwMax, LP.throwMax);
      }
      b.el.style.visibility = "";
      layer.classList.add("pain-map__save-beads--live");
      render();
      start();
    },
    leave: function () {                   // freeze, hide, and report where every bead is
      if (drag) {
        try { drag.el.releasePointerCapture(0); } catch (err) { /* capture already gone */ }
        drag.el.classList.remove("pain-map__save-bead--held");
        drag = null;
      }
      live = false;
      clearTimeout(fidgetTimer);
      cancelAnimationFrame(raf); raf = 0;
      beads.forEach((b) => { b.vx = 0; b.om = 0; if (!b.landed) b.el.style.visibility = "hidden"; });
      layer.classList.remove("pain-map__save-beads--live");
      return beads.map((b) => ({ item: b.i, dx: b.x - ORIGINAL[b.i].x, angle: b.ang }));
    },
    reset: function () {                   // after a full exit: every bead back home
      resetBeads();
      beads.forEach((b) => { b.pinned = false; b.homing = false; b.landed = false; b.anchor = null; b.wob = null; b.el.style.visibility = ""; });
      render();
    }
  };
  render();
})();
