# Toast

A short confirmation of something the customer just did. It comes out of the Dynamic Island, sits over the page header and goes back in.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Toast | 380 × 70, corners 20, shadow 0 / 8 / 32 at 28% (component constants, as drawn) | `color-text-primary-black` | 8 under the status bar; `space-group-large` from the sides; padding 14, right `space-group-small`; icon → text 14 |
| Icon box | 42 × 42, `radius-item-large`; icon 24 | `color-surface-item`, icon `color-accent` | |
| Title | `text-item-title-large`, letter spacing 0 | `color-surface-item` | title ↔ line: `space-item-small` |
| Line | `text-item-title` | `color-surface-item` | |

- `PersoneticsUI.Toast({icon, title, meta})`. `icon`: an Icon name (the category). Title and line: one line each, never cut; the content guide holds the length.
- `motion.showToast(phoneBox, toast)` shows it, `motion.hideToast(phoneBox)` sends it away. `phoneBox`: the box that holds the pages (position relative), the same one `motion.push` takes.
- **When:** a new watch lands on the Spending watch dashboard ("Spending watch is on", placeholder copy); an edit lands on the Category page ("Spending watch updated").
- Figma: `Toast` 972:18833.

## Behaviour

- **Confirm, then move** (Hadar, 29 Dec). `motion.toastThenMove(phoneBox, toast, move, button)`: at the tap the button turns disabled, the toast comes in (400ms), rests for a 200ms beat, and then `move` changes the page under it (`motion.pop` for a new watch, `motion.exitEdit` for an edit). The page takes no taps in between.
- **It belongs to the phone, not to a page.** It waits for a running page change (`motion.whenIdle`), and stays put when pages change under it.
- **One path for everything.** 0 is at rest, 1 is tucked behind the island: 64px up, 2.5px left (the island's centre), scale 0.26, smaller than the island. The entrance, the exit and the finger all move along it, so an interrupted toast carries on from where it is. The words and the shadow are gone from 0.6 on.
- **In:** 400ms, `cubic-bezier(0.23, 1, 0.32, 1)`. No bounce.
- **Out by itself:** 4s after landing, 250ms, `cubic-bezier(0.77, 0, 0.175, 1)`.
- **Finger:** up follows it 1:1. Let go past 32px, or faster than 0.3px/ms: it leaves, 200ms ease-out. Otherwise it returns, 200ms ease-out. Pulled down it gives 15% and returns. It never leaves while held; after a hold it stays 1.5s more.
- **A second toast** keeps the same toast in place and changes its words: old out 120ms, new in 160ms after 80ms (the Button label's crossfade). The time starts again.
- The island stays in front of it and nothing in the status bar moves. The rest of the page stays tappable; what the toast covers (Back) is reachable once it leaves.
- Read out politely through a `role="status"` line.
- No reduced-motion variant (Hadar, Oct 2026).
