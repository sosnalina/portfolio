// Letters keyboard, in the look of the library's numeric one (same ground, keys, shadow, rows and home indicator).
// onKey(character | "del" | "done").
import { el } from "./parts.js";
const ABC = ["qwertyuiop", "asdfghjkl", "zxcvbnm"], NUM = ["1234567890", "-/:;()$&@\"", ".,?!'"];
// What this keyboard can write. The computer's keyboard may write the same and nothing else: no Hebrew, no accents.
export const canType = c => c === " " || [...ABC, ...NUM].join("").includes(c.toLowerCase());
const DEL = "M353.381 185.025C353.088 184.732 353.088 184.257 353.381 183.964C353.674 183.672 354.149 183.672 354.442 183.964L356.917 186.439L359.392 183.964C359.684 183.672 360.159 183.672 360.452 183.964C360.745 184.257 360.745 184.732 360.452 185.025L357.977 187.5L360.452 189.975C360.745 190.268 360.745 190.743 360.452 191.036C360.159 191.328 359.684 191.328 359.392 191.036L356.917 188.561L354.442 191.036C354.149 191.328 353.674 191.328 353.381 191.036C353.088 190.743 353.088 190.268 353.381 189.975L355.856 187.5L353.381 185.025Z M350.288 179.879L342.667 187.5L350.288 195.121C350.851 195.684 351.614 196 352.409 196H362.667C364.324 196 365.667 194.657 365.667 193V182C365.667 180.343 364.324 179 362.667 179H352.409C351.614 179 350.851 179.316 350.288 179.879ZM362.667 194.7H352.409C351.958 194.7 351.526 194.521 351.207 194.202L344.505 187.5L351.207 180.798C351.526 180.479 351.958 180.3 352.409 180.3H362.667C363.606 180.3 364.367 181.061 364.367 182V193C364.367 193.939 363.606 194.7 362.667 194.7Z";

export function lettersKeyboard({ onKey }) {
  const board = el("div", "pui-letters"), keys = el("div", "pui-letters__keys");
  board.append(keys, el("span", "pui-letters__home"));
  let numbers = false, upper = false;
  const key = (label, x, y, w, run, cls, name) => {
    const b = el("button", "pui-letters__key" + (cls ? " pui-letters__key--" + cls : "")); b.type = "button";
    if (label.startsWith("<")) b.innerHTML = label; else b.textContent = label;
    if (name) b.setAttribute("aria-label", name);
    Object.assign(b.style, { left: x + "px", top: y + "px", width: w + "px" });
    b.addEventListener("click", run); keys.append(b); return b;
  };
  function draw() {
    keys.replaceChildren();
    const rows = numbers ? NUM : ABC, W = 36.8, G = 6, L = 3;
    rows.slice(0, 2).forEach((row, r) => { const x0 = (428 - row.length * W - (row.length - 1) * G) / 2; [...row].forEach((c, i) => letter(c, x0 + i * (W + G), 6 + r * 53, W)); });
    const third = rows[2], w3 = numbers ? 50 : W, x3 = (428 - third.length * w3 - (third.length - 1) * G) / 2;
    [...third].forEach((c, i) => letter(c, x3 + i * (w3 + G), 112, w3));
    if (!numbers) key('<svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M10 1.2L18.2 9.4H14V16.6H6V9.4H1.8Z"' + (upper ? ' fill="currentColor"' : "") + "/></svg>", L, 112, 48, () => { upper = !upper; draw(); }, "side", "Shift").setAttribute("aria-pressed", upper);
    key(`<svg width="23" height="17" viewBox="342.667 179 23 17" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${DEL}"/></svg>`, 428 - L - 48, 112, 48, () => onKey("del"), "side", "Delete");
    key(numbers ? "ABC" : "123", L, 165, 100, () => { numbers = !numbers; draw(); }, "word");
    key("space", L + 106, 165, 210, () => onKey(" "), "space");
    key("done", 428 - L - 100, 165, 100, () => onKey("done"), "word");
  }
  function letter(c, x, y, w) { const ch = upper && !numbers ? c.toUpperCase() : c; key(ch, x, y, w, () => { onKey(ch); if (upper) { upper = false; draw(); } }); }
  // A tap must not take the focus off the screen, which listens to the computer's keyboard
  board.addEventListener("pointerdown", e => e.preventDefault());
  draw();
  return board;
}
