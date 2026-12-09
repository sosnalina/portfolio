(function () {
  // Home page scroll behaviour (home-page-spec §2, §3.2, §5–§6).
  //
  // 1. Whole-screen colour: at any moment the screen is one colour,
  //    interpolated between section colours by horizontal scroll position.
  //    PORTED from the approved reference (spec §6, 8 Dec) — hex(), ease()
  //    and the body of bgAt() are copied unchanged; the only changes are
  //    that the colour table is read from the sections' own custom
  //    properties instead of a literal array, and that the same mixing runs
  //    a second time over the accent table for the nav's wavy underline
  //    (Hadar, 8 Dec: the underline's colour changes the same way).
  // 2. Landing grid opacity = max(0, 1 - progress × 1.6) (spec §6).
  // 3. Nav: active item and its click targets.
  // 4. Keyboard arrows scroll, smoothly, through Lenis.
  // 5. Scale: the whole page is scaled to the window (see applyScale).

  // ---- Approved reference (spec §6), unchanged ----
  function hex(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
  let spanF=0.7; // locked
  function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
  // x = horizontal scroll offset in px. Sections are no longer all one
  // viewport wide (spec §2, §7, 8 Dec QA), so p — "how many sections in" —
  // is read from the sections' real start positions (progress()). This is
  // the only change to the reference; with equal widths it gives x/W.
  function mixAt(x,count,rgb){
    const p=progress(x),i=Math.min(Math.floor(p),count-2),f=p-i;
    const a=(1-spanF)/2;let t=(f-a)/spanF;t=Math.max(0,Math.min(1,t));t=ease(t);
    return 'rgb('+rgb[i].map((v,k)=>Math.round(v+(rgb[i+1][k]-v)*t)).join(',')+')';
  }
  // ---- end of reference ----

  var KEY_STEP_PX = 120;

  // Section start positions along the scroll axis, plus the track's end.
  // Refreshed on load, resize and when the landing changes width.
  var starts = [];

  function progress(x) {
    var n = starts.length - 1;
    if (n < 1) return 0;
    for (var i = 0; i < n - 1 && x >= starts[i + 1]; i++);
    return i + Math.max(0, Math.min(1, (x - starts[i]) / (starts[i + 1] - starts[i])));
  }

  function readColour(el, prop) {
    var v = getComputedStyle(el).getPropertyValue(prop).trim();
    // Accept #rgb / #rrggbb as written in tokens.css.
    if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    return hex(v);
  }

  // ---- Scale (Hadar, 9 Dec) ----
  // The page is designed at 1440 × 900 and scaled as one piece to the
  // window, by whichever side runs out first, so a big screen shows the
  // laptop picture, larger. CSS does the rest from --home-scale
  // (home-page.css). Phones (≤ 600px) are not scaled.
  var BASE_W = 1440;
  var BASE_H = 900;

  function applyScale() {
    var s = window.matchMedia("(max-width: 600px)").matches ? 1 :
      Math.min(window.innerWidth / BASE_W, window.innerHeight / BASE_H);
    document.body.style.setProperty("--home-scale", s);
    return s;
  }
  window.homeScale = applyScale;

  document.addEventListener("DOMContentLoaded", function () {
    applyScale();
    window.addEventListener("resize", applyScale);
    var root = document.documentElement;
    var sections = Array.prototype.slice.call(document.querySelectorAll("[data-home-section]"));
    if (sections.length < 2) return;

    var backdrop = document.querySelector(".home-backdrop");
    var grid = document.querySelector(".home-landing__grid");
    var nav = document.querySelector(".home-nav");
    var bgTable = sections.map(function (s) { return readColour(s, "--home-section-bg"); });
    var accentTable = sections.map(function (s) { return readColour(s, "--home-section-accent"); });
    var count = sections.length;
    var horizontal = root.dataset.scrollAxis === "horizontal" &&
      window.matchMedia("(min-width: 601px)").matches;

    function scrollPos() {
      return horizontal ? window.scrollX : window.scrollY;
    }

    function measure() {
      starts = sections.map(function (s) { return horizontal ? s.offsetLeft : s.offsetTop; });
      var last = sections[count - 1];
      starts.push(horizontal ? last.offsetLeft + last.offsetWidth : last.offsetTop + last.offsetHeight);
    }

    function render() {
      var x = Math.max(0, scrollPos());
      var p = progress(x);
      backdrop.style.setProperty("--home-backdrop-color", mixAt(x, count, bgTable));
      nav.style.setProperty("--home-nav-accent", mixAt(x, count, accentTable));
      if (grid) grid.style.setProperty("--home-grid-opacity", Math.max(0, 1 - p * 1.6));
      // Previously becomes active once it is more than half in view.
      var onPreviously = p > count - 1.5;
      nav.classList.toggle("home-nav--previously-active", onPreviously);
    }

    function refresh() { measure(); render(); }
    window.addEventListener("scroll", render, { passive: true });
    window.addEventListener("resize", refresh);
    document.addEventListener("home:layout", refresh);
    refresh();

    // ---- Nav clicks ----
    function scrollToSection(el) {
      if (window.siteLenis) window.siteLenis.scrollTo(el);
      else el.scrollIntoView({ behavior: "smooth", inline: "start", block: "start" });
    }

    var firstDossier = document.querySelector('[data-home-section="dossier"]');
    var previously = document.querySelector('[data-home-section="previously"]');
    document.querySelectorAll("[data-home-nav]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        var target = link.dataset.homeNav === "previously" ? previously : firstDossier;
        if (!target) return;
        e.preventDefault();
        scrollToSection(target);
      });
    });

    // ---- Dossier links (dossier.njk: role="link", not <a>) ----
    // A click that ended a creature drag (joints-fall.js) doesn't navigate.
    document.querySelectorAll(".dossier-unit[data-href]").forEach(function (unit) {
      function open(newTab) {
        if (newTab) window.open(unit.dataset.href, "_blank", "noopener");
        else window.location.href = unit.dataset.href;
      }
      unit.addEventListener("click", function (e) {
        if (window.homeFallDragged) return;
        open(e.metaKey || e.ctrlKey);
      });
      unit.addEventListener("auxclick", function (e) { if (e.button === 1) open(true); });
      unit.addEventListener("keydown", function (e) { if (e.key === "Enter") open(false); });
    });

    // ---- Keyboard (spec §2: arrows also scroll, smooth) ----
    if (!horizontal) return;
    window.addEventListener("keydown", function (e) {
      if (!window.siteLenis || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      var lenis = window.siteLenis;
      var delta = 0;
      switch (e.key) {
        case "ArrowRight": case "ArrowDown": delta = KEY_STEP_PX; break;
        case "ArrowLeft": case "ArrowUp": delta = -KEY_STEP_PX; break;
        case "PageDown": case " ": delta = window.innerWidth; break;
        case "PageUp": delta = -window.innerWidth; break;
        case "Home": lenis.scrollTo(0); e.preventDefault(); return;
        case "End": lenis.scrollTo(lenis.limit); e.preventDefault(); return;
        default: return;
      }
      e.preventDefault();
      lenis.scrollTo(lenis.targetScroll + delta);
    });
  });
})();
