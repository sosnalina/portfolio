(function () {
  // Landing joints drawing — static (phase 1). Hadar's composition, Figma
  // frame "מסגרת" (2634:5791, 1100 wide, 9 Dec), copied 1:1
  // (home-page-spec §7). The parts lie on the page over that frame.
  //
  // Coordinates are the landing's (1440 × 900): the frame is 1100 × 590 at
  // x 624, y 155, so its first 946px are what a 1440 × 900 window shows.
  //
  // Placement rule (Hadar, 9 Dec). All in the design's own px: the page is
  // scaled to the window as one piece (home-page.js), so the drawing keeps
  // its size relative to the text on every screen.
  // - Vertical: centred on the stage's height, as on the artboard
  //   (155 + 590 / 2 = 450).
  // - Horizontal: its left edge sits 68px after the landing text block.
  // - Right: the drawing runs to 130px past the screen edge, as on the
  //   artboard, so the screen cuts it. Only parts that fit whole up to that
  //   line are drawn; a part crossing it is left out, never sliced. On
  //   wider windows more of the drawing fits, up to its full width (Hadar
  //   caps it at 1100); past that the side margins grow (home-page.css).
  //
  // Hinges: where sticks meet, Figma has the joints a few px apart; Hadar
  // wants them on one point, like a hinge (9 Dec). The shared points below
  // are the midpoint of the Figma joint centres.
  //
  // Stick look (spec §7.1, locked 8 Dec): a fully rounded bar, opaque, no
  // stroke; a joint centred on each end, 0.6875 of the thickness across.
  // Drawing order = Figma layer order, so where two sticks meet, the joint
  // of the stick on top shows.

  var FRAME = { x: 624, y: 155, w: 1100, h: 590 };
  var TEXT_GAP = 68;
  var OVERHANG = 130;
  var STICK_W = 27.128;
  var JOINT_D = 18.651;
  var R = JOINT_D / 2;

  // Landing coordinates (1440 × 900), joint centre to joint centre.
  // group: sticks joined at a hinge share a group id and are drawn whole
  // or not at all.
  // id: the stick's Figma node, so the creature plan (joints-fall.js) can
  // name sticks.
  function stick(x1, y1, x2, y2, color, j1, j2, group, id) {
    return { t: "stick", x1: x1, y1: y1, x2: x2, y2: y2, c: color, j1: j1, j2: j2, group: group, id: id };
  }
  function dot(x, y, color) { return { t: "circle", x: x, y: y, c: color }; }

  var PARTS = [
    stick(663.51, 285.51, 757.66, 338.91, "#ffffff", "#e45d5a", "#99ab84", "a", "2634:5792"),
    stick(785.75, 288.36, 757.66, 338.91, "#393a3d", "#ffffff", "#99ab84", "a", "2634:5795"),
    stick(880.65, 541.65, 972.91, 598.14, "#ffffff", "#e45d5a", "#99ab84", null, "2634:5798"),
    stick(1166.88, 230.88, 1255.64, 292.74, "#fccb5a", "#ffffff", "#456efe", null, "2634:5801"),
    stick(881.75, 214.81, 987.57, 192.32, "#f7cac9", "#ffffff", "#99ab84", null, "2634:5804"),
    stick(1382.56, 292.56, 1490.75, 292.56, "#ffffff", "#e45d5a", "#99ab84", null, "2634:5807"),
    stick(759.39, 671.17, 865.93, 689.96, "#dccebc", "#e45d5a", "#062181", null, "2634:5810"),
    stick(974.97, 432.59, 1080.06, 400.00, "#456efe", "#f7cac9", "#99ab84", "b", "2634:5816"),
    stick(1080.06, 400.00, 1081.80, 343.56, "#393a3d", "#fccb5a", "#99ab84", "b", "2634:5819"),
    stick(900.55, 406.18, 860.18, 444.70, "#fccb5a", "#ffffff", "#cfe8d1", null, "2634:5822"),
    stick(1516.61, 634.41, 1461.41, 642.60, "#ffffff", "#393a3d", "#cfe8d1", null, "2633:32500"),
    stick(1594.16, 378.45, 1551.17, 338.17, "#99ab84", "#ffffff", "#cfe8d1", "c", "2633:32495"),
    stick(1245.83, 665.27, 1282.81, 706.80, "#456efe", "#ffffff", "#cfe8d1", "d", "2634:5826"),
    stick(1245.83, 665.27, 1285.86, 626.36, "#f7cac9", "#ffffff", "#393a3d", "d", "2634:5829"),
    stick(1218.63, 470.82, 1170.83, 520.92, "#dccebc", "#ffffff", "#99ab84", "e", "2634:5833"),
    stick(1260.28, 545.22, 1170.83, 520.92, "#393a3d", "#f7cac9", "#99ab84", "e", "2634:5836"),
    stick(1295.10, 429.24, 1364.33, 346.10, "#e45d5a", "#fccb5a", "#cfe8d1", null, "2634:5839"),
    stick(1548.89, 429.84, 1594.16, 378.45, "#f7cac9", "#ffffff", "#456efe", "c", "2634:5889"),
    stick(1594.16, 378.45, 1612.24, 434.89, "#393a3d", "#ffffff", "#99ab84", "c", "2634:5892"),
    // Added in code, not in Figma (Hadar, 9 Dec): the creatures need 17
    // sticks and a 1440 window shows 16. Placed in the widest free gap.
    stick(710.24, 593.96, 659.76, 666.04, "#456efe", "#ffffff", "#d53753", null, "added-9dec"),
    // Loose circles (joint-sized).
    dot(948.33, 271.33, "#062181"), dot(885.28, 336.50, "#d53753"),
    dot(1446.33, 422.33, "#062181"), dot(1689.33, 545.33, "#d53753"),
    dot(723.61, 421.53, "#dccebc"), dot(1011.26, 478.22, "#fccb5a"),
    dot(1503.63, 510.77, "#393a3d"), dot(1275.33, 377.33, "#99ab84"),
    dot(1049.33, 497.33, "#dccebc"), dot(1118.33, 563.33, "#456efe"),
    dot(1100.33, 655.33, "#e45d5a"), dot(1389.33, 482.33, "#dccebc"),
    dot(1127.79, 314.45, "#99ab84"), dot(1340.33, 260.33, "#393a3d"),
    dot(1227.52, 408.93, "#ffffff"), dot(1410.33, 362.33, "#f7cac9"),
    dot(777.33, 495.33, "#ffffff"), dot(1360.33, 526.33, "#d53753"),
    dot(637.33, 552.33, "#393a3d"), dot(791.33, 546.33, "#456efe"),
    dot(1589.20, 589.20, "#456efe"), dot(1702.87, 226.98, "#062181"),
    dot(1650.41, 189.37, "#d53753"), dot(1700.49, 291.77, "#99ab84"),
    dot(1408.33, 607.33, "#456efe"), dot(1657.08, 308.79, "#456efe"),
    dot(1670.19, 670.81, "#dccebc")
  ];

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  // Rightmost x a part reaches, in landing coordinates.
  function rightEdge(p) {
    return p.t === "stick" ? Math.max(p.x1, p.x2) + STICK_W / 2 : p.x + R;
  }

  function layout(svg) {
    var stage = svg.parentElement;
    var W = stage.offsetWidth;
    var H = stage.offsetHeight;

    var text = document.querySelector(".home-landing__text-block");
    var left = text ? text.offsetLeft + text.offsetWidth + TEXT_GAP : FRAME.x;
    var top = (H - FRAME.h) / 2;
    // The last x (in the drawing's landing coordinates) that may be drawn.
    var limit = Math.min(FRAME.x + FRAME.w, FRAME.x + (W + OVERHANG - left));

    svg.setAttribute("width", W + OVERHANG);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + (W + OVERHANG) + " " + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var g = el("g", { transform: "translate(" + (left - FRAME.x) + " " + (top - FRAME.y) + ")" });
    svg.appendChild(g);

    // A hinged group is left out if any of its sticks crosses the line.
    var cut = {};
    PARTS.forEach(function (p) { if (p.group && rightEdge(p) > limit) cut[p.group] = true; });

    // What was drawn, in the landing stage's design px, for joints-fall.js
    // (phase 2): it takes over from this picture on the first scroll.
    var drawn = [];
    var dx = left - FRAME.x;
    var dy = top - FRAME.y;

    PARTS.forEach(function (p) {
      if (rightEdge(p) > limit || (p.group && cut[p.group])) return;
      drawn.push(p);
      if (p.t === "stick") {
        g.appendChild(el("line", { x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, stroke: p.c, "stroke-width": STICK_W, "stroke-linecap": "round" }));
        g.appendChild(el("circle", { cx: p.x1, cy: p.y1, r: R, fill: p.j1 }));
        g.appendChild(el("circle", { cx: p.x2, cy: p.y2, r: R, fill: p.j2 }));
      } else {
        g.appendChild(el("circle", { cx: p.x, cy: p.y, r: R, fill: p.c }));
      }
    });

    window.homeJoints = { parts: drawn, dx: dx, dy: dy, stickW: STICK_W, jointR: R, svg: svg };
    document.dispatchEvent(new CustomEvent("home:joints"));
  }

  document.addEventListener("DOMContentLoaded", function () {
    var svg = document.querySelector("[data-home-joints]");
    if (!svg || window.matchMedia("(max-width: 600px)").matches) return;
    layout(svg);
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { layout(svg); }, 100); });
  });
})();
