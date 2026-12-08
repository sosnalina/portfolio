document.addEventListener("DOMContentLoaded", function () {
  // The home page scrolls sideways (home-page-spec §2): it opts in with
  // <html data-scroll-axis="horizontal">, and the vertical wheel then moves
  // the page right. Below 600px the home page stacks vertically, so it
  // keeps the default. Every other page is unchanged.
  var horizontal = document.documentElement.dataset.scrollAxis === "horizontal" &&
    window.matchMedia("(min-width: 601px)").matches;
  var lenis = new Lenis(horizontal
    ? { lerp: 0.08, autoRaf: true, orientation: "horizontal", gestureOrientation: "both" }
    : { lerp: 0.08, autoRaf: true });
  window.siteLenis = lenis;

  // Galleries are same-origin iframes, and an iframe swallows wheel events,
  // so scrolling over one would fall back to native, jumpy scroll. Forward
  // each iframe's wheel input to the page's Lenis instead. Re-hook on every
  // iframe load, because the walkthrough reloads its iframe.
  function hook(f) {
    try {
      var w = f.contentWindow;
      if (!w || w.__wheelHooked) return;
      w.__wheelHooked = true;
      w.addEventListener("wheel", function (e) {
        e.preventDefault();
        var k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
        lenis.scrollTo(lenis.targetScroll + e.deltaY * k);
      }, { passive: false });
    } catch (err) {}
  }
  document.querySelectorAll("iframe").forEach(function (f) {
    hook(f);
    f.addEventListener("load", function () { hook(f); });
  });
});
