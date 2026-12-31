import { cl } from "./math.js";
import { $, inner, outer, icons, view, still, hv, A3, PITCH } from "./stage.js";
import { steps } from "./steps.js";

// The reader's hand on the cards and icons
export const hand = (() => {
  const fine = matchMedia("(hover:hover)").matches,
    win = $("screen").querySelector(".architecture__screen-window"),
    gi = $("trackers-icons"),
    page = document.documentElement;
  let live = null,
    trk = false,
    card = -1,
    mouse = false,
    p = null;
  const noBack = (e) => {
      if (steps.side() && e.cancelable) e.preventDefault();
    },
    leave = () => {
      if (gi.contains(document.activeElement)) document.activeElement.blur();
    };
  // press on a card: under 6px it is a click, from there on it pulls the row
  const down = (e) => {
    const i = Math.max(inner.indexOf(e.target), outer.indexOf(e.target));
    if (i < 0 || p || e.button || !steps.live()) return;
    leave();
    if (!document.hasFocus()) window.focus(); // in a frame, a press on a card leaves the keyboard with the page around it
    p = { id: e.pointerId, el: e.target, i, x: e.clientX, y: e.clientY, far: false, on: false, at: 0, log: [] };
  };
  const move = (e) => {
    mouse = e.pointerType != "touch";
    if (!p || e.pointerId != p.id) return;
    if (mouse && !e.buttons) return end(e);
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (!p.far && Math.hypot(dx, dy) >= 6) p.far = true;
    if (!p.on) {
      if (!p.far || Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) || !steps.grab()) return;
      p.on = true;
      p.x = e.clientX;
      p.at = e.timeStamp;
      try {
        p.el.setPointerCapture(p.id);
      } catch (_) {}
    }
    p.log.push([e.timeStamp, e.clientX]);
    while (p.log.length > 2 && e.timeStamp - p.log[0][0] > 90) p.log.shift();
    steps.drag(-(e.clientX - p.x) / (view.K * A3.s * PITCH));
  };
  const end = (e) => {
    if (!p || e.pointerId != p.id) return;
    const q = p;
    p = null;
    if (!q.on) {
      if (e.type == "pointerup" && !q.far) steps.go(q.i + 3);
      return;
    }
    const a = q.log[0],
      b = q.log[q.log.length - 1],
      v = e.type == "pointerup" && b[0] > a[0] && e.timeStamp - b[0] < 60 ? (b[1] - a[1]) / (b[0] - a[0]) / view.K : 0;
    steps.drop(Math.abs(v) > 0.35 ? -Math.sign(v) : 0, e.timeStamp - q.at < 300);
  };
  for (const el of [win, $("outside")]) {
    el.addEventListener("pointerdown", down);
    el.addEventListener("mousedown", (e) => {
      if (e.target != el) e.preventDefault();
    });
    el.addEventListener("dragstart", (e) => e.preventDefault());
  }
  addEventListener("pointermove", move);
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
  addEventListener(
    "pointerdown",
    (e) => {
      mouse = e.pointerType != "touch";
    },
    true,
  );
  // a mouse click leaves no focus on the icon, so space goes on scrolling
  gi.addEventListener("mousedown", (e) => {
    e.preventDefault();
    leave();
  });
  icons.forEach((b, i) => b.addEventListener("click", () => steps.go(i + 3)));
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !steps.live()) return;
    const a = icons.indexOf(document.activeElement),
      d = e.key == "ArrowRight" ? 1 : e.key == "ArrowLeft" ? -1 : 0;
    if (d && !e.shiftKey) {
      e.preventDefault();
      if (e.repeat) return;
      steps.go(steps.card() + 3 + d);
      if (a >= 0) icons[steps.card()].focus({ preventScroll: true });
    }
    // space on the icon already chosen has nothing to press, so it scrolls as anywhere else
    else if (e.key == " " && a == steps.card()) {
      e.preventDefault();
      if (!e.repeat) scrollBy({ top: (e.shiftKey ? -0.875 : 0.875) * innerHeight, behavior: "instant" });
    }
  });
  return {
    // brings the page's state in line with the steps: what can be pressed, and which card is the current one
    sync() {
      const l = steps.live(),
        k = steps.onTrk(),
        n = l ? steps.card() : -1;
      if (l !== live) {
        live = l;
        $("composition").classList.toggle("is-live", l);
        gi.inert = !l;
      }
      if (k !== trk) {
        trk = k;
        page.classList.toggle("architecture-on-trackers", k);
        (k ? addEventListener : removeEventListener)("wheel", noBack, { passive: false });
      }
      if (l && n != card) {
        card = n;
        icons.forEach((b, i) => (i == n ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
        for (const s of [inner, outer, icons]) s.forEach((e, i) => e.classList.toggle("is-current", i == n));
      }
    },
    // 150ms in and out. A card picked while bright keeps its light until it is in focus, so it never dips on the way
    hover(dt) {
      if (!fine) return;
      const can = live && mouse && !p?.on,
        go = (a, i, on) => {
          if (i == card && live) {
            if (Math.abs(steps.info().c - 3 - i) < 0.01) a[i] = 0;
            return;
          }
          a[i] = still ? +on : cl(a[i] + (on ? dt : -dt) / 150);
        };
      for (let i = 0; i < 4; i++) {
        go(hv.card, i, can && (inner[i].matches(":hover") || outer[i].matches(":hover")));
        go(hv.ico, i, can && icons[i].matches(":hover"));
      }
    },
  };
})();
