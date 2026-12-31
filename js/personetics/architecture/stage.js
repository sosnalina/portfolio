// The scene's elements, its measures and the small drawing helpers
import { cl, seg, out } from "./math.js";
const found = {};
export const root = document.querySelector(".architecture");
export const $ = (name) => (found[name] ??= root.querySelector(".architecture__" + name));
const all = (selector) => [...root.querySelectorAll(selector)];
// the same four cards three times: inside the phone, past its edge, and in the closing
export const inner = all(".architecture__screen .architecture__card"),
  outer = all(".architecture__outside .architecture__card"),
  built = all(".architecture__closing-cards .architecture__card"),
  icons = all(".architecture__icon"),
  lineEls = all(".architecture__pause-line");
icons.forEach((e, i) => (e.style.left = i * 34 + "px"));
export const op = (e, o) => {
    e.style.opacity = o;
    e.style.visibility = o < 0.002 ? "hidden" : "";
  },
  tr = (e, x, y, s) => {
    e.style.transform = `translate3d(${x}px,${y}px,0)` + (s != null ? ` scale(${s})` : "");
  };
export const dash = (e, t) => {
  e.style.strokeDashoffset = 1 - t;
  e.style.strokeDasharray = "1 1";
  e.style.visibility = t < 0.002 ? "hidden" : "";
};
export const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const lines = (el, t, n = el.children.length) =>
  [...el.children].forEach((c, i) => {
    const k = out(seg(t, i * 0.13, i * 0.13 + 1 - 0.13 * (n - 1)));
    c.style.opacity = k;
    tr(c, 0, 8 * (1 - k));
  });
// The three resting places of the phone: whole, Insights, Trackers
export const A1 = { x: 617, y: 155, s: 0.5165 },
  A2 = { x: 522, y: 228, s: 1 },
  A3 = { x: 581, y: 128, s: 0.6945 };
// where the row stands for card k, and back. The last card has a shorter way to go
export const PITCH = 248.6,
  rowAt = (k) => k - Math.max(0, k - 2) * 0.489,
  kAt = (r) => (r > 2 ? 2 + (r - 2) / 0.511 : r);
// hover, 0 to 1, for cards and icons
export const hv = { card: [0, 0, 0, 0], ico: [0, 0, 0, 0] };

// The scene is drawn on 1440 x 857 and scaled to the window. K: the scale. H: the window's height on that drawing.
// lead: the scroll position where the article ends at the window's bottom edge, and the scene may begin. copy: height of the copied article
export const view = { K: 1, H: 857, lead: 0, copy: 0 };
const track = root.parentElement,
  article = track.querySelector(":scope > .section");

export function measure(height) {
  const w = document.documentElement.clientWidth,
    h = innerHeight,
    k = Math.min(w / 1440, h / 857);
  view.K = k;
  view.H = h / k;
  $("stage").style.transform = `translate(${(w - 1440 * k) / 2}px,${(h - 857 * k) / 2}px) scale(${k})`;
  root.style.height = height + "px";
  // the article stands still at its end while the page scrolls on under the scene
  track.style.setProperty("--architecture-article-top", h - article.offsetHeight + "px");
  view.lead = Math.max(0, root.getBoundingClientRect().top + scrollY - h);
}

// The page that closes into the phone is the article itself: a copy of the section before the scene, taken when the closing starts, and of
// as many sections before it as the window shows
export function copyArticle() {
  const holder = $("closing-article"),
    copies = [];
  view.copy = 0;
  let from = article;
  for (
    let e = article;
    e && view.copy < innerHeight;
    e = e.previousElementSibling || (e === article ? track.previousElementSibling : null)
  ) {
    from = e;
    view.copy += e.offsetHeight;
    const copy = e.cloneNode(true);
    for (const n of [copy, ...copy.querySelectorAll("[id]")]) n.removeAttribute("id");
    copies.unshift(copy);
  }
  // the badge numbers are a CSS counter, so the copy starts its own from where the first copied section stands
  const headers = [...document.querySelectorAll("main .section-header")].filter((h) => !holder.contains(h)),
    before = headers.filter((h) => from.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_PRECEDING).length;
  holder.style.counterReset = `section-header ${before}`;
  holder.style.width = document.documentElement.clientWidth + "px";
  holder.replaceChildren(...copies);
}
