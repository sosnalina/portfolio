(function () {
  // Pain map Spend illustration, interactive seesaw (spec: briefs/personetics/pain-map.md §8). Port of the approved
  // reference "Spend Seesaw", version 4 (§8.9). Real rigid bodies, contacts and a hinge from Matter.js
  // (js/vendor/matter.min.js, 0.19.0). The transition script (pain-map-illustration.js) drives
  // PainMapSpend.attach / enter / leave / reset; this file knows nothing about tabs.
  // A pointer-driven toy, not a scrubbable scene: state comes from the physics step, so the animation standard's
  // "pure function of t" rule does not apply here.
  "use strict";
  var scene = document.querySelector('#pain-map .pain-map__scene[data-tab="spend"]');
  if (!scene || !window.Matter) return;
  const { Engine, Bodies, Body, Composite, Constraint, Vertices, Pair, Sleeping } = Matter;

  // ---------- Units ----------
  // Everything is authored in the Figma artboard's units (228 x 188). The physics runs K times larger,
  // which keeps Matter's contact tolerances small relative to the 0.6-unit lines.
  const K = 4;
  const k = v => v * K;
  const kv = p => ({ x: p.x * K, y: p.y * K });

  // ---------- Tuning (by eye) ----------
  const TUNE = {
    gravity: 5000,          // units / s^2 (on screen the toy is about 2x Figma size)
    spring: 85,             // 1/s^2, the pivot spring that brings a line back to level
    damping: 4.2,           // 1/s, how fast its swing dies out (low = it swings a few times)
    limitSpring: 2500,      // the hard stop past max tilt
    roundFriction: 0.6, roundAir: 0.012, roundBounce: 0.15,
    flatFriction: 0.12, flatAir: 0.01, flatBounce: 0.05,
    spikyFriction: 0.9, spikyAir: 0.01, spikyBounce: 0.1,
    starInertia: 2,         // the star is twice as hard to turn; at 1 it keeps rocking and walking by itself after play
    lineOnAsteriskFriction: 1,
    asteriskFriction: 0.2,
    rollingResistance: 0.006,   // a coin on paper: below about 0.35 deg it stops instead of creeping
    substepMs: 1000 / 240,
  };

  // ---------- Geometry from Figma node 2061:52936 ----------
  const BOTTOM_Y = 115, BOTTOM_W = 0.582, TOP_Y = 51, TOP_W = 0.59;
  const LINE_X0 = 6, LINE_X1 = 224, LINE_CX = 115, LINE_L = 218;
  const B_TOP = BOTTOM_Y - BOTTOM_W / 2;          // 114.709, the bottom line's upper surface
  const T_TOP = TOP_Y - TOP_W / 2, T_BOT = TOP_Y + TOP_W / 2;   // 50.705 / 51.295
  const GEAR_TOP = { x: 114.745, y: 115 };         // bottom line's hinge, on the gear's top

  const ASTERISK_D = "M22.6563 0.0368678L22.6272 7.3249L27.6589 2.33521L34.163 8.89153L29.4362 13.5807L36.1188 13.6074L36.0818 22.8427L28.9149 22.814L33.9348 27.8742L27.3784 34.3783L22.5385 29.4985L22.5121 36.1186L13.2768 36.0817L13.3028 29.5837L8.54754 34.302L2.04342 27.7457L7.10161 22.7268L0.000106209 22.6984L0.0370275 13.4631L6.65709 13.4896L1.96794 8.76282L8.52427 2.25871L13.3924 7.1659L13.421 -5.34555e-05L22.6563 0.0368678Z";
  const STAR_D = "M33.7197 1.13727L33.6637 11.2008L41.8103 5.29225L38.3157 14.7297L47.9918 11.9638L41.4802 19.6369L51.5188 20.3472L42.7756 25.3305L51.9658 29.4314L42.0454 31.1237L49.2788 38.1205L39.3779 36.3179L43.7821 45.3667L35.0948 40.2865L36.1384 50.2959L29.7126 42.5508L27.2699 52.3135L23.8806 42.8377L18.2462 51.1762L18.3022 41.1127L10.1556 47.0212L13.6501 37.5838L3.97401 40.3497L10.4856 32.6766L0.447041 31.9663L9.19029 26.983L7.14636e-05 22.8821L9.92042 21.1897L2.68702 14.1929L12.5879 15.9956L8.18379 6.94678L16.8711 12.027L15.8274 2.01762L22.2532 9.76271L24.6959 -7.64902e-07L28.0852 9.47575L33.7197 1.13727Z";

  function pathPoints(d) {   // absolute M/L/Z paths only
    const pts = [], re = /[ML]\s*(-?[\d.e-]+)[\s,]+(-?[\d.e-]+)/g;
    let m; while ((m = re.exec(d))) pts.push({ x: +m[1], y: +m[2] });
    const a = pts[0], z = pts[pts.length - 1];
    if (Math.hypot(a.x - z.x, a.y - z.y) < 0.01) pts.pop();   // closing point repeats the first
    return pts;
  }
  const rot = (p, c, deg) => { const a = deg * Math.PI / 180, s = Math.sin(a), co = Math.cos(a);
    return { x: c.x + (p.x - c.x) * co - (p.y - c.y) * s, y: c.y + (p.x - c.x) * s + (p.y - c.y) * co }; };
  function bbox(pts) { const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; }
  function tangentFrom(P, C, r, side) {   // tangent line from point P to circle C; side = +1 / -1
    const dx = C.x - P.x, dy = C.y - P.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), b = Math.asin(r / d);
    const t = a + side * b; return { x: Math.cos(t), y: Math.sin(t) };
  }

  // Asterisk (Union 2061:52964): 36.226 box at (95.436, 50.436), drawn rotated -0.229 deg. It sits loose in a bowl in
  // the boat and is the top line's pivot, so its top is lowered by 0.79 to meet the top line's underside.
  const ast0 = pathPoints(ASTERISK_D), astB = bbox(ast0);
  const AST_C = { x: 95.436 + 36.226 / 2, y: 50.436 + 36.226 / 2 };
  const astPlaced = ast0.map(p => rot({ x: p.x - (astB.x0 + astB.x1) / 2 + AST_C.x, y: p.y - (astB.y0 + astB.y1) / 2 + AST_C.y }, AST_C, -0.229));
  const AST_DY = T_BOT - bbox(astPlaced).y0;
  const astPts = astPlaced.map(p => ({ x: p.x, y: p.y + AST_DY }));
  const AST_TRANSFORM = `translate(0 ${AST_DY}) rotate(-0.229 ${AST_C.x} ${AST_C.y}) translate(${AST_C.x - (astB.x0 + astB.x1) / 2} ${AST_C.y - (astB.y0 + astB.y1) / 2})`;

  // Star (Star 3 2061:52959): centred on its 65.512 box at (137, 57), turned 17.183 deg. It rests on the bottom line.
  const star0 = pathPoints(STAR_D), starB = bbox(star0);
  const STAR_C = { x: 137 + 65.512 / 2, y: 57 + 65.512 / 2 };
  const starPlaced = star0.map(p => rot({ x: p.x - (starB.x0 + starB.x1) / 2 + STAR_C.x, y: p.y - (starB.y0 + starB.y1) / 2 + STAR_C.y }, STAR_C, 17.183));
  // Turned 17.183 deg, its two lowest points differ by 0.3, so it would rock onto both. The collision outline
  // lifts the lower point by that 0.3 (inside the line's stroke), so it stands still on two points as drawn.
  const starLow = starPlaced.map((p, i) => [p.y, i]).sort((a, b) => b[0] - a[0]);
  const starRest = starPlaced.map((p, i) => i === starLow[0][1] ? { x: p.x, y: starLow[1][0] } : p);
  const STAR_DY = B_TOP - starLow[1][0], STAR_DX = 0.7;   // 0.7 right: at Figma's spot a tip overlaps the small coin by 0.6
  const starPts = starRest.map(p => ({ x: p.x + STAR_DX, y: p.y + STAR_DY }));
  const STAR_TRANSFORM = `translate(${STAR_DX} ${STAR_DY}) rotate(17.183 ${STAR_C.x} ${STAR_C.y}) translate(${STAR_C.x - (starB.x0 + starB.x1) / 2} ${STAR_C.y - (starB.y0 + starB.y1) / 2})`;

  // Round things (centres from Figma; each dropped by at most 0.4 so it rests exactly on its surface; the static
  // partial draws them at these resting centres).
  const COIN = { x: 109.524, y: T_TOP - 25.024, r: 25.024 };
  const DOT_RED = { x: 78.351, y: T_TOP - 9.311, r: 9.311 };
  const DOT_BLACK = { x: 59.351, y: T_TOP - 9.311, r: 9.311 };
  const SMALL_COIN = { x: 141.19, y: B_TOP - 8.147, r: 8.147 };
  const DOT_BOAT = { x: 66.648, y: 79.647, r: 9.311 };

  // Boat outline (banknote-boat 2061:52960), traced from the Figma render: three peaks, two valleys, flat bottom.
  // The stern is tangent to the small coin.
  const BOW = { x: 30, y: 72 }, MID = { x: 88, y: 69 }, STERN = { x: 150, y: 71 }, BOW_FOOT = { x: 50, y: B_TOP };
  const sternDir = tangentFrom(STERN, SMALL_COIN, SMALL_COIN.r + 0.15, 1);
  const STERN_FOOT = { x: STERN.x + sternDir.x * (B_TOP - STERN.y) / sternDir.y, y: B_TOP };
  // The dot and the asterisk each sit in a shallow bowl in the boat, so when the boat tips they roll or slide
  // a few units downhill and come back. A wider bowl lets them travel further.
  const DOT_BOWL = { r: 38 };    // the dot's lowest point is its bowl's lowest point
  DOT_BOWL.cx = DOT_BOAT.x; DOT_BOWL.cy = DOT_BOAT.y + DOT_BOAT.r + 0.05 - DOT_BOWL.r;
  const astBottom = bbox(astPts).y1, AST_FOOT_HALF = 4.6;   // the asterisk stands on its bottom arm's two corners
  const AST_BOWL = { r: 40 };
  AST_BOWL.cx = AST_C.x; AST_BOWL.cy = astBottom + 0.05 - Math.sqrt(AST_BOWL.r ** 2 - AST_FOOT_HALF ** 2);
  const bowlY = (b, x) => b.cy + Math.sqrt(b.r * b.r - (x - b.cx) ** 2);
  // The boat's top edge, left to right: bow peak, dot bowl, middle peak, asterisk bowl, stern peak.
  const BOAT_TOP = [BOW];
  for (let x = 40; x <= 86.01; x += 2) BOAT_TOP.push({ x, y: bowlY(DOT_BOWL, x) });
  BOAT_TOP.push(MID);
  for (let x = 93; x <= 134.01; x += 2) BOAT_TOP.push({ x, y: bowlY(AST_BOWL, x) });
  BOAT_TOP.push(STERN);
  // Its bottom edge under any x: the bow slope, the flat bottom, the stern slope.
  const boatBottomY = x => x < BOW_FOOT.x ? BOW.y + (x - BOW.x) * (BOW_FOOT.y - BOW.y) / (BOW_FOOT.x - BOW.x)
    : x > STERN_FOOT.x ? STERN_FOOT.y + (x - STERN_FOOT.x) * (STERN.y - STERN_FOOT.y) / (STERN.x - STERN_FOOT.x) : B_TOP;

  // Purse (purse 2061:52963): flat bottom, rounded sides, clasp on top. Traced from the Figma render.
  const PURSE_PTS = [[130.8, T_TOP], [178.4, T_TOP], [179.6, 44], [178, 36], [174.5, 26], [173, 18], [160, 14.5], [157.5, 9.5],
    [151.5, 9.5], [149, 14.5], [137, 18], [135.4, 26], [132.9, 36], [130.9, 44]].map(([x, y]) => ({ x, y }));

  // ---------- Collision groups ----------
  // Invisible stops only ever touch what they are there to stop: the item pegs at each line end stop that
  // line's objects, and the catches under the top line stop the asterisk.
  const ROLE = new Map();   // part id -> role

  const MAX_TILT = 15;   // degrees, Hadar's pick on the reference
  let engine, world, bodies, hover = null;

  function poly(pts, opts) {   // a convex body exactly where its points are (concave outlines use their hull)
    const v = Vertices.hull(pts.map(kv)), c = Vertices.centre(v);
    return Bodies.fromVertices(c.x, c.y, [v], opts, false);
  }
  function rect(x0, y0, x1, y1, opts) { return Bodies.rectangle(k((x0 + x1) / 2), k((y0 + y1) / 2), k(x1 - x0), k(y1 - y0), opts); }
  function tag(part, role) { ROLE.set(part.id, role); return part; }

  function build() {
    ROLE.clear();
    engine = Engine.create({ enableSleeping: true, positionIterations: 30, velocityIterations: 16, constraintIterations: 4 });
    engine.gravity.y = 1; engine.gravity.scale = TUNE.gravity * K / 1e6;
    world = engine.world;

    // Bottom line: beam (its collider reaches down into the gear, which collides with nothing) + end pegs.
    const bBeam = tag(rect(LINE_X0, B_TOP, LINE_X1, B_TOP + 3.3), "beam-bottom");
    const bPegL = tag(rect(LINE_X0, B_TOP - 30, LINE_X0 + 2, B_TOP), "peg-bottom");
    const bPegR = tag(rect(LINE_X1 - 2, B_TOP - 30, LINE_X1, B_TOP), "peg-bottom");
    const bottom = Body.create({ parts: [bBeam, bPegL, bPegR], friction: 1, frictionStatic: 1, restitution: 0 });
    Body.setMass(bottom, 400);
    // A line's turning inertia is set far above its weight: loads barely turn it, so it stays level at rest
    // and swings back after hover, while its weight on what carries it stays light.
    Body.setInertia(bottom, 5e10);
    const hinge = Constraint.create({ pointA: kv(GEAR_TOP), bodyB: bottom,
      pointB: { x: k(GEAR_TOP.x) - bottom.position.x, y: k(GEAR_TOP.y) - bottom.position.y }, stiffness: 1, length: 0 });

    // Boat: one slice per step of its top edge (each slice is convex), one rigid body.
    const xs = BOAT_TOP.map(p => p.x).concat([BOW_FOOT.x, STERN_FOOT.x]).sort((a, b) => a - b)
      .filter((x, i, a) => i === 0 || x - a[i - 1] > 0.01);
    const topAt = x => { for (let i = 0; i < BOAT_TOP.length - 1; i++) { const a = BOAT_TOP[i], b = BOAT_TOP[i + 1];
      if (x >= a.x - 1e-9 && x <= b.x + 1e-9) return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } };
    const hull = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i], x1 = xs[i + 1], pts = [{ x: x0, y: topAt(x0) }, { x: x1, y: topAt(x1) }];
      if (boatBottomY(x1) - topAt(x1) > 0.01) pts.push({ x: x1, y: boatBottomY(x1) });
      if (boatBottomY(x0) - topAt(x0) > 0.01) pts.push({ x: x0, y: boatBottomY(x0) });
      if (pts.length >= 3) hull.push(poly(pts));
    }
    const boat = Body.create({ parts: hull, friction: TUNE.flatFriction, frictionStatic: 0.5,
      frictionAir: TUNE.flatAir, restitution: TUNE.flatBounce });
    Body.setMass(boat, 150);
    // Asterisk: free in its bowl, carrying the top line. Spiky, so it grips the bowl and rocks rather than skates.
    const asterisk = poly(astPts, { friction: TUNE.asteriskFriction, frictionStatic: 0.5, frictionAir: TUNE.flatAir, restitution: 0.05 });
    tag(asterisk, "asterisk");
    Body.setMass(asterisk, 60);

    // Top line: beam + end pegs above + asterisk catches below.
    const tBeam = tag(rect(LINE_X0, T_TOP, LINE_X1, T_BOT), "beam-top");
    // The drawn line is only 0.59 thick. A deeper deck under its top surface, felt only by the objects on the line,
    // stops a dot pressed by the coin from being pushed through it.
    const tDeck = tag(rect(LINE_X0, T_TOP, LINE_X1, T_TOP + 6), "deck-top");
    const tPegL = tag(rect(LINE_X0, T_TOP - 30, LINE_X0 + 2, T_TOP), "peg-top");
    const tPegR = tag(rect(LINE_X1 - 2, T_TOP - 30, LINE_X1, T_TOP), "peg-top");
    // Catches under the top line, touching only the asterisk: the line rests on the asterisk (it isn't pinned) and can
    // slide about 12 units either way before the asterisk meets one.
    const catches = [rect(AST_C.x - 18 - 12 - 4, T_BOT, AST_C.x - 18 - 12, T_BOT + 14), rect(AST_C.x + 18 + 12, T_BOT, AST_C.x + 18 + 12 + 4, T_BOT + 14)];
    const [tCatchL, tCatchR] = catches.map(c => tag(c, "catch"));
    const top = Body.create({ parts: [tBeam, tDeck, tPegL, tPegR, tCatchL, tCatchR], friction: 1, frictionStatic: 1, restitution: 0 });
    Body.setMass(top, 150);
    Body.setInertia(top, 1e9);

    const round = { friction: TUNE.roundFriction, frictionStatic: 1, frictionAir: TUNE.roundAir, restitution: TUNE.roundBounce };
    const coin = Bodies.circle(k(COIN.x), k(COIN.y), k(COIN.r), Object.assign({ density: 0.0016 }, round), 48);   // ~50
    const dotRed = Bodies.circle(k(DOT_RED.x), k(DOT_RED.y), k(DOT_RED.r), Object.assign({ density: 0.0016 }, round), 32);
    const dotBlack = Bodies.circle(k(DOT_BLACK.x), k(DOT_BLACK.y), k(DOT_BLACK.r), Object.assign({ density: 0.0016 }, round), 32);
    const smallCoin = Bodies.circle(k(SMALL_COIN.x), k(SMALL_COIN.y), k(SMALL_COIN.r), Object.assign({ density: 0.004 }, round), 32);
    const dotBoat = Bodies.circle(k(DOT_BOAT.x), k(DOT_BOAT.y), k(DOT_BOAT.r), Object.assign({ density: 0.0016 }, round), 32);
    const purse = poly(PURSE_PTS, { density: 0.0012, friction: TUNE.flatFriction, frictionStatic: 0.5, frictionAir: TUNE.flatAir, restitution: TUNE.flatBounce });

    // Star: the inner polygon plus one triangle per spike, so it tips over its points instead of rolling.
    const n = starPts.length, inner = [], spikes = [];
    const sc = { x: starPts.reduce((s, p) => s + p.x, 0) / n, y: starPts.reduce((s, p) => s + p.y, 0) / n };
    const dist = p => Math.hypot(p.x - sc.x, p.y - sc.y);
    const outerFirst = dist(starPts[0]) > dist(starPts[1]) ? 0 : 1;
    for (let i = 0; i < n; i++) if ((i - outerFirst) % 2 !== 0) inner.push(starPts[i]);
    for (let i = outerFirst; i < n; i += 2) spikes.push(poly([starPts[(i - 1 + n) % n], starPts[i], starPts[(i + 1) % n]]));
    const star = Body.create({ parts: [poly(inner)].concat(spikes), friction: TUNE.spikyFriction, frictionStatic: 1,
      frictionAir: TUNE.spikyAir, restitution: TUNE.spikyBounce });
    Body.setDensity(star, 0.0016);
    Body.setInertia(star, star.inertia * TUNE.starInertia);

    // The frame: the real illustration is 228 x 188, so its four edges are walls nothing can pass.
    const W = 60, wall = { isStatic: true, friction: 0.3, restitution: 0.1 };
    const frame = [rect(-W, -W, 0, 188 + W, wall), rect(228, -W, 228 + W, 188 + W, wall),
      tag(rect(-W, -W, 228 + W, 0, wall), "frame-top"), rect(-W, 188, 228 + W, 188 + W, wall)];
    Composite.add(world, frame);
    const all = [bottom, boat, asterisk, top, coin, dotRed, dotBlack, purse, star, smallCoin, dotBoat];
    Composite.add(world, all.concat([hinge]));

    bodies = { bottom, boat, asterisk, top, coin, dotRed, dotBlack, purse, star, smallCoin, dotBoat };
    rounds = [coin, dotRed, dotBlack, smallCoin, dotBoat];
    // Each line carries a fixed counterweight that balances the drawing exactly as Figma has it, so both
    // lines are level at rest. Anything that moves after that changes the balance, as on a real seesaw.
    const g = engine.gravity.scale;
    const moment = (list, x0) => list.reduce((s, b) => s + b.mass * g * (b.position.x - x0), 0);
    counter.bottom = -moment([bottom, boat, asterisk, top, coin, dotRed, dotBlack, purse, star, smallCoin, dotBoat], k(GEAR_TOP.x));
    counter.top = -moment([top, coin, dotRed, dotBlack, purse], k(AST_C.x));
    for (const key in bodies) { const b = bodies[key]; b.label = key; b.home = { x: b.position.x, y: b.position.y }; }
    topItems = new Set([coin, dotRed, dotBlack, purse]);
    bottomItems = new Set([boat, star, smallCoin]);
  }
  let topItems, bottomItems, rounds = []; const counter = {};

  // Per-pair rules, applied every step right after Matter builds the contact and before it is solved.
  const pairUpdate = Pair.update;
  Pair.update = function (pair, collision, timestamp) {
    pairUpdate(pair, collision, timestamp);
    const a = collision.bodyA, b = collision.bodyB;   // parts
    const ra = ROLE.get(a.id), rb = ROLE.get(b.id);
    const pa = collision.parentA, pb = collision.parentB;
    const other = (role, ownRole, otherPart, otherParent) => {
      if (ownRole === "peg-bottom") return bottomItems.has(otherParent);
      if (ownRole === "peg-top" || ownRole === "deck-top") return topItems.has(otherParent);
      if (ownRole === "catch") return ROLE.get(otherPart.id) === "asterisk";
      return true;
    };
    let ok = true;
    if (ra) ok = ok && other(ra, ra, b, pb);
    if (rb) ok = ok && other(rb, rb, a, pa);
    if (!ok) { pair.isActive = false; return; }
    if ((ra === "beam-top" && rb === "asterisk") || (rb === "beam-top" && ra === "asterisk")) pair.friction = TUNE.lineOnAsteriskFriction;
  };

  // ---------- Hover: the pointer's weight on a line, and the pivot spring ----------
  function lineFrame(line, y, cx) {   // where the line is now: its centre point and unit direction
    const b = bodies[line], a = b.angle, dx = k(cx) - b.home.x, dy = k(y) - b.home.y;
    const c = Math.cos(a), s = Math.sin(a);
    return { o: { x: b.position.x + dx * c - dy * s, y: b.position.y + dx * s + dy * c }, u: { x: c, y: s }, n: { x: -s, y: c } };
  }
  function pickLine(p) {   // p in world units
    for (const [line, y, above, below] of [["top", TOP_Y, 55, 6], ["bottom", BOTTOM_Y, 58, 14]]) {
      const f = lineFrame(line, y, LINE_CX), dx = p.x - f.o.x, dy = p.y - f.o.y;
      const along = (dx * f.u.x + dy * f.u.y) / K, across = (dx * f.n.x + dy * f.n.y) / K;
      if (across >= -above && across <= below && Math.abs(along) <= LINE_L / 2 + 6) return { line, along };
    }
    return null;
  }
  let lastAngle = {};
  function rollingResistance(dt) {   // dt in seconds: a constant drag on rolling, like a coin on paper
    const dv = TUNE.rollingResistance * TUNE.gravity * K * dt / 60;   // in Matter's per-16.7ms velocity units
    for (const b of rounds) {
      const v = Body.getVelocity(b), s = Math.hypot(v.x, v.y);
      const f = s > dv ? (s - dv) / s : 0;
      Body.setVelocity(b, { x: v.x * f, y: v.y * f });
      Body.setAngularVelocity(b, Body.getAngularVelocity(b) * f);
    }
  }
  // If something on the top line is pressed against the frame's top edge, the line can't turn further that way:
  // the frame stops it, as a lid would. Returns +1 / -1 for the blocked turning direction, or 0.
  function topJam() {
    for (const pair of engine.pairs.list) {
      if (!pair.isActive) continue;
      const a = pair.bodyA, b = pair.bodyB;
      const item = ROLE.get(a.id) === "frame-top" ? b.parent : ROLE.get(b.id) === "frame-top" ? a.parent : null;
      if (!item || !topItems.has(item)) continue;
      return Math.sign(bodies.asterisk.position.x - item.position.x) || 1;   // left of the pivot rises when it turns clockwise
    }
    return 0;
  }
  function drive(dt) {   // dt in seconds
    const jam = topJam();
    for (const line of ["bottom", "top"]) {
      const b = bodies[line];
      // Both lines are balanced to gravity, like a scale beam: level means level, whatever carries them.
      const rel = b.angle;
      const prev = lastAngle[line] === undefined ? rel : lastAngle[line];
      const w = (rel - prev) / dt; lastAngle[line] = rel;
      let target = 0;
      if (hover && hover.line === line) target = (MAX_TILT * Math.PI / 180) * Math.max(-1, Math.min(1, hover.along / (LINE_L / 2)));
      if (Math.abs(target - rel) > 1e-4 || Math.abs(w) > 1e-3) Sleeping.set(b, false);
      if (b.isSleeping) { lastAngle[line] = rel; continue; }
      if (line === "top" && jam) {
        if (Math.sign(target - rel) === jam) target = rel;
        if (Math.sign(w) === jam) { Body.setAngularVelocity(b, 0); }
      }
      let alpha = TUNE.spring * (target - rel) - TUNE.damping * w;
      const lim = MAX_TILT * Math.PI / 180, over = Math.abs(rel) - lim;
      if (over > 0) alpha -= Math.sign(rel) * TUNE.limitSpring * over + (Math.sign(w) === Math.sign(rel) ? 6 * w : 0);
      const torque = b.inertia * alpha / 1e6;
      b.torque += torque + counter[line];
    }
  }


  // ---------- DOM: each object moves through an offset wrapper inside its static layer ----------
  // Layer numbers as pain-map-illustration.js numbers them (N = 2 + position in the partial, §8.3). The transition
  // engine keeps its own transform on the layer; this file only ever transforms the wrapper inside it.
  const LAYER = { bottom: 2, top: 3, coin: 5, dotRed: 6, dotBlack: 7, star: 8, boat: 9, smallCoin: 10, dotBoat: 11, purse: 12, asterisk: 13 };
  const SVGNS = "http://www.w3.org/2000/svg";
  let wraps = null, live = false, raf = 0, acc = 0, last = 0;
  let touched = false;   // nothing runs until the pointer first reaches a line, so a landed Spend stays exactly as drawn
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function transformOf(key) {   // the body's move from home, as an SVG transform in artboard units
    const b = bodies[key];
    const x = b.position.x / K, y = b.position.y / K, hx = b.home.x / K, hy = b.home.y / K, deg = b.angle * 180 / Math.PI;
    return "translate(" + x.toFixed(3) + " " + y.toFixed(3) + ") rotate(" + deg.toFixed(3) + ") translate(" + (-hx).toFixed(3) + " " + (-hy).toFixed(3) + ")";
  }
  function lineMove(key) {   // the same move as numbers, in artboard units, for the transition script's pens
    const b = bodies[key];
    return { x: b.position.x / K, y: b.position.y / K, hx: b.home.x / K, hy: b.home.y / K, angle: b.angle };
  }
  function render() {
    if (!wraps) return;
    for (const key in wraps) wraps[key].setAttribute("transform", transformOf(key));
  }
  // The solver never quite lets the stack sleep: at rest it keeps trembling by a fraction of a unit. So "at rest" is
  // measured: after the pointer has left, nothing has moved in two half-second windows. REST_LIMIT_MS is the backstop.
  const REST_WINDOW_MS = 500, REST_MOVE = 0.25 * K, REST_TURN = 0.004, REST_LIMIT_MS = 8000;
  let mark = null, markTime = 0, leftTime = 0, stillWindows = 0;
  function snapshot() {
    const s = {};
    for (const key in bodies) s[key] = { x: bodies[key].position.x, y: bodies[key].position.y, a: bodies[key].angle };
    return s;
  }
  function atRest(now) {
    if (hover) { mark = null; return false; }
    if (!mark) { mark = snapshot(); markTime = leftTime = now; stillWindows = 0; return false; }
    if (now - markTime < REST_WINDOW_MS) return false;
    let still = true;
    for (const key in bodies) {
      const b = bodies[key], m = mark[key];
      if (Math.hypot(b.position.x - m.x, b.position.y - m.y) > REST_MOVE || Math.abs(b.angle - m.a) > REST_TURN) still = false;
    }
    mark = snapshot(); markTime = now;
    stillWindows = still ? stillWindows + 1 : 0;
    return stillWindows >= 2 || now - leftTime > REST_LIMIT_MS;
  }

  // ---------- Loop: fixed sub-steps so the feel doesn't depend on the screen's refresh rate ----------
  function frame(now) {
    acc += Math.min(50, now - last); last = now;
    while (acc >= TUNE.substepMs) {
      drive(TUNE.substepMs / 1000);
      Engine.update(engine, TUNE.substepMs);
      rollingResistance(TUNE.substepMs / 1000);
      acc -= TUNE.substepMs;
    }
    render();
    raf = (!live || atRest(now)) ? 0 : requestAnimationFrame(frame);   // no per-frame work at rest
  }
  function start() {
    if (!hover && !touched) return;
    touched = true;
    if (raf || !live) return;
    acc = 0; last = performance.now(); mark = null;
    raf = requestAnimationFrame(frame);
  }

  // ---------- Input: hover only ----------
  function toWorld(e) {   // the scene box is the 228 x 188 artboard
    const r = scene.getBoundingClientRect(), s = r.width / 228;
    return { x: (e.clientX - r.left) / s * K, y: (e.clientY - r.top) / s * K };
  }
  scene.addEventListener("pointermove", e => {
    if (!live || reduced.matches || !(e.pointerType === "mouse" || e.buttons)) return;
    hover = pickLine(toWorld(e)); start();
  });
  scene.addEventListener("pointerdown", e => { if (!live || reduced.matches) return; hover = pickLine(toWorld(e)); start(); });
  scene.addEventListener("pointerleave", () => { hover = null; start(); });
  scene.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") { hover = null; start(); } });
  scene.addEventListener("pointercancel", () => { hover = null; start(); });

  build();

  window.PainMapSpend = {
    attach: function (layerOf) {           // once, after the transition script has wrapped and measured the layers
      wraps = {};
      for (const key in LAYER) {
        const g = layerOf(LAYER[key]), w = document.createElementNS(SVGNS, "g");
        w.setAttribute("class", "pain-map-spend-offset");
        Array.prototype.slice.call(g.childNodes).forEach(c => { w.appendChild(c); });
        g.appendChild(w);
        wraps[key] = w;
      }
    },
    enter: function () {                   // Spend has settled: run
      live = true;
      render();
      start();
    },
    leave: function () {                   // freeze where everything is; the exit leaves from there
      live = false; hover = null;
      cancelAnimationFrame(raf); raf = 0;
      for (const key in bodies) { Body.setVelocity(bodies[key], { x: 0, y: 0 }); Body.setAngularVelocity(bodies[key], 0); }
      return { bottom: lineMove("bottom"), top: lineMove("top") };   // the pens follow their lines
    },
    reset: function () {                   // after a full exit: everything back home
      lastAngle = {};
      touched = false;
      build();
      render();
    }
  };
})();
