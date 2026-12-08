(function () {
  // STATIC SIMULATION of the landing joints layout (Hadar, 8 Dec) — to judge
  // the "list of structures that fills the space" idea before the Matter.js
  // scene. No physics, no motion.
  //
  // The rule being tested:
  // - The scene is a list of structures, not one fixed picture. A structure
  //   (sticks + joints, or a small cluster of circles) is placed whole or
  //   not at all; its own geometry never changes.
  // - Area: from 620px (Figma "Joints area" left edge, relative to a 1440
  //   frame — i.e. a fixed gap after the text block) to 88px past the right
  //   screen edge; 100px from the top and bottom.
  // - Size comes from height: the drawing fits between the top bar's bottom
  //   edge and 100px above the screen bottom, scale capped at 1.25 with no
  //   floor (Hadar, 8 Dec QA: it must not rise to the top bar).
  // - Width (Hadar, 8 Dec QA): kept at the width of the first QA fix (see
  //   layout()), still anchored right and cut by the screen edge.
  // - Hadar's drawing (Figma 2591:31427, 784 × 701) is the anchor block,
  //   pinned to the right so its right edge is cut by the screen exactly as
  //   on the artboard. On narrow screens, structures whose left edge falls
  //   left of the area are dropped. On wide screens, the free space on the
  //   left is filled from the extension list, column by column, until the
  //   next structure no longer fits.
  // - The extension list repeats structures from the drawing, mirrored, only
  //   because nothing else is drawn yet. Hadar draws the real ones.
  //
  // Geometry is traced from the drawing, in its own 784 × 701 coordinates.
  // Stick and joint look: Hadar's stick, Figma 2612:31457 (8 Dec).

  var WORLD_W = 784;
  var WORLD_H = 701;
  var AREA_LEFT = 620;
  var OVERHANG = 88;
  var EDGE = 100;
  var SCALE_MAX = 1.25;
  var WIDTH_FACTOR = 0.8;
  var COLUMN_GAP = 40;

  var C = {
    stickGreen: "#a6d6b6", stickBeige: "#d6c8b5", stickGreige: "#bdbbad",
    stickMint: "#b3d2b0", stickSage: "#a0b998", stickOlive: "#99ab84",
    blue: "#4b70d2", red: "#e63425", yellow: "#f2c844", white: "#ffffff",
    black: "#191814", green: "#82bb94", redBrown: "#c5604f", crimson: "#d53753",
    grey: "#9ba3b4", beige: "#e6d5a1",
    // Joint colour where the drawing has none: the grey of Hadar's stick
    // (Figma 2612:31457).
    jointGrey: "#d9d9d9"
  };

  // A stick carries a joint at each end, centred on the end (Hadar's stick,
  // Figma 2612:31457): a joint per stick, so where two sticks meet, the
  // joint of the stick drawn last shows.
  function stick(x1, y1, x2, y2, color, j1, j2) {
    return { t: "stick", x1: x1, y1: y1, x2: x2, y2: y2, c: color, j1: j1 || C.jointGrey, j2: j2 || C.jointGrey };
  }
  function dot(x, y, color) { return { t: "circle", x: x, y: y, c: color }; }

  // Structures traced from the drawing (anchor block). The drawing's black
  // lines and dotted marks are left out (Hadar, 8 Dec). Joint colours come
  // from the drawing's circle nearest each stick end.
  var STRUCTURES = [
    { id: "v-pair", parts: [stick(248, 186, 293, 82, C.stickBeige, C.red, C.yellow),
      stick(112, 98, 262, 184, C.stickGreen, C.blue, C.red)] },
    { id: "long-bar", parts: [stick(418, 93, 672, 93, C.stickBeige, C.blue, C.white)] },
    { id: "cross", parts: [stick(330, 268, 522, 210, C.stickGreige, C.white),
      stick(507, 170, 507, 232, C.stickMint, C.red), dot(507, 214, C.yellow)] },
    { id: "upright", parts: [stick(591, 255, 591, 360, C.stickSage, C.green, C.black)] },
    { id: "slope", parts: [stick(280, 428, 422, 520, C.stickOlive, C.grey, C.red)] },
    { id: "c1", parts: [dot(249, 29, C.crimson), dot(249, 14, C.black)] },
    { id: "c2", parts: [dot(170, 182, C.red)] },
    { id: "c3", parts: [dot(419, 146, C.beige), dot(419, 128, C.grey)] },
    { id: "c4", parts: [dot(418, 188, C.crimson)] },
    { id: "c5", parts: [dot(168, 267, C.green), dot(168, 280, C.crimson)] },
    { id: "c6", parts: [dot(648, 146, C.redBrown)] },
    { id: "c7", parts: [dot(755, 11, C.green)] },
    { id: "c8", parts: [dot(719, 68, C.beige), dot(720, 49, C.yellow)] },
    { id: "c9", parts: [dot(757, 181, C.green), dot(757, 199, C.yellow)] },
    { id: "c10", parts: [dot(430, 336, C.beige), dot(419, 348, C.grey)] },
    { id: "c11", parts: [dot(386, 377, C.blue)] },
    { id: "c12", parts: [dot(85, 430, C.yellow)] },
    { id: "c13", parts: [dot(591, 434, C.white)] },
    { id: "c14", parts: [dot(677, 452, C.beige), dot(678, 436, C.grey)] },
    { id: "c15", parts: [dot(420, 571, C.beige), dot(420, 554, C.blue)] },
    { id: "c16", parts: [dot(169, 569, C.grey)] },
    { id: "c17", parts: [dot(167, 603, C.grey)] },
    { id: "c18", parts: [dot(337, 601, C.white)] }
  ];

  // Extension list for wide screens, in order: structures reused, mirrored,
  // stacked into columns. Each column = ids top to bottom.
  var EXTENSION_COLUMNS = [
    ["slope", "c11", "v-pair"],
    ["upright", "c5", "c12", "cross"],
    ["long-bar", "c10"],
    ["v-pair", "c3", "slope"]
  ];

  // Hadar's stick (Figma 2612:31457): 25.841 thick, fully rounded, opaque,
  // no stroke; joints 17.766 across (0.6875 of the thickness). Loose
  // circles take the joint size (Hadar, 8 Dec).
  var STICK_W = 25.841;
  var R = 17.766 / 2;

  function bbox(s) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    s.parts.forEach(function (p) {
      var h = STICK_W / 2;
      var xs = p.t === "circle" ? [p.x - R, p.x + R] : [Math.min(p.x1, p.x2) - h, Math.max(p.x1, p.x2) + h];
      var ys = p.t === "circle" ? [p.y - R, p.y + R] : [Math.min(p.y1, p.y2) - h, Math.max(p.y1, p.y2) + h];
      x0 = Math.min(x0, xs[0]); x1 = Math.max(x1, xs[1]);
      y0 = Math.min(y0, ys[0]); y1 = Math.max(y1, ys[1]);
    });
    return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0 };
  }

  var byId = {};
  STRUCTURES.forEach(function (s) { s.box = bbox(s); byId[s.id] = s; });

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  // Draw one structure into group g; (ox, oy) moves it, mirror flips it
  // around its own box.
  function draw(g, s, ox, oy, mirror) {
    var b = s.box;
    function X(x) { return ox + (mirror ? b.x1 - (x - b.x0) : x); }
    function Y(y) { return oy + y; }
    s.parts.forEach(function (p) {
      if (p.t === "stick") {
        g.appendChild(el("line", { x1: X(p.x1), y1: Y(p.y1), x2: X(p.x2), y2: Y(p.y2), stroke: p.c, "stroke-width": STICK_W, "stroke-linecap": "round" }));
        g.appendChild(el("circle", { cx: X(p.x1), cy: Y(p.y1), r: R, fill: p.j1 }));
        g.appendChild(el("circle", { cx: X(p.x2), cy: Y(p.y2), r: R, fill: p.j2 }));
      } else if (p.t === "circle") {
        g.appendChild(el("circle", { cx: X(p.x), cy: Y(p.y), r: R, fill: p.c }));
      }
    });
  }

  // Place structures for a given scale and area. Returns placements with
  // their world-space left/right edges, plus the world → screen offset.
  // nearest: add a column when that brings the drawn width closer to the
  // area's width, even if it overshoots the left edge a little.
  function plan(W, s, areaLeft, areaRight, nearest) {
    var tx = areaRight - WORLD_W * s;
    var worldLeft = (areaLeft - tx) / s;
    var placed = [];
    function place(st, ox, oy, mirror) {
      placed.push({ st: st, ox: ox, oy: oy, mirror: mirror, x0: ox + st.box.x0, x1: ox + st.box.x1 });
    }

    // 1. Anchor block: keep every structure that fits whole.
    STRUCTURES.forEach(function (st) {
      if (st.box.x0 >= worldLeft) place(st, 0, 0, false);
    });

    // 2. Extension: fill leftwards, one column at a time, while a whole
    //    column fits. Columns are mirrored so repeats read less as copies.
    var anchorLeft = Math.min.apply(null, STRUCTURES.map(function (st) { return st.box.x0; }));
    var cursor = anchorLeft - COLUMN_GAP;
    for (var c = 0; c < EXTENSION_COLUMNS.length; c++) {
      var ids = EXTENSION_COLUMNS[c];
      var colW = Math.max.apply(null, ids.map(function (id) { return byId[id].box.w; }));
      var over = worldLeft - (cursor - colW);
      if (over > (nearest ? colW / 2 : 0)) break;
      var totalH = ids.reduce(function (sum, id) { return sum + byId[id].box.h; }, 0);
      var gap = (WORLD_H - totalH) / (ids.length + 1);
      var y = gap;
      ids.forEach(function (id) {
        var st = byId[id];
        var ox = cursor - colW + (colW - st.box.w) / 2 - st.box.x0;
        place(st, ox, y - st.box.y0, true);
        y += st.box.h + gap;
      });
      cursor -= colW + COLUMN_GAP;
    }
    return { placed: placed, tx: tx };
  }

  function extent(placed) {
    return {
      left: Math.min.apply(null, placed.map(function (q) { return q.x0; })),
      right: Math.max.apply(null, placed.map(function (q) { return q.x1; }))
    };
  }

  function layout(svg) {
    var W = window.innerWidth;
    var H = window.innerHeight;
    var right = W + OVERHANG;

    // Width (Hadar, 8 Dec QA): the drawing keeps the width it had after the
    // first QA fix — the 100px/100px band scale, with every structure that
    // reached past WIDTH_FACTOR of the drawn width dropped. Measured here
    // as a dry run, in screen px.
    var s0 = Math.min(SCALE_MAX, (H - 2 * EDGE) / WORLD_H);
    var dry = plan(W, s0, AREA_LEFT, right).placed;
    var full = extent(dry);
    var limit = full.left + WIDTH_FACTOR * (full.right - full.left);
    var kept = dry.filter(function (q) { return q.x1 <= limit; });
    var width = (extent(kept).right - full.left) * s0;

    // Height (Hadar, 8 Dec QA): the drawing starts below the top bar's
    // bottom edge, never at its height, and ends 100px above the bottom.
    var topBar = document.querySelector(".top-bar");
    var bandTop = Math.max(EDGE, topBar ? topBar.getBoundingClientRect().bottom : EDGE);
    var bandH = H - bandTop - EDGE;
    var s = Math.min(SCALE_MAX, bandH / WORLD_H);

    // Final layout: anchored right and cut by the screen edge as before
    // (88px spill), filling leftwards only as far as that width allows.
    var result = plan(W, s, right - width, right, true);

    svg.setAttribute("width", W + OVERHANG);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + (W + OVERHANG) + " " + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var g = el("g", {});
    var ty = bandTop + (bandH - WORLD_H * s) / 2;
    g.setAttribute("transform", "translate(" + result.tx + " " + ty + ") scale(" + s + ")");
    svg.appendChild(g);
    result.placed.forEach(function (q) { draw(g, q.st, q.ox, q.oy, q.mirror); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var svg = document.querySelector("[data-home-joints]");
    if (!svg || window.matchMedia("(max-width: 600px)").matches) return;
    layout(svg);
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { layout(svg); }, 100); });
    // The weather row shows only once Open-Meteo answers; the top bar then
    // grows, so the band below it changes.
    var weather = document.querySelector("[data-top-bar='weather']");
    if (weather) new MutationObserver(function () { layout(svg); }).observe(weather, { attributes: true, attributeFilter: ["hidden"] });
  });
})();
