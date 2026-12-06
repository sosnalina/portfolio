# Page

The phone screen every mock is built on: 428 × 926, corners `radius-screen`. Status bar on top, Page header, the content, and one choice at the bottom.

The page is one vertical stack: every part, header and content groups alike, `space-group-large` apart; padding `space-group-large` on the sides and bottom, 0 on top (Hadar, 4 Dec; Figma `Page` auto layout).

| Part | Style | Spacing |
|---|---|---|
| Screen | `color-surface-item`, corners `radius-screen` (35), clips its content | |
| Status bar | Status bar | |
| Page header | Page header (back, Cancel, title as its own options) | padding `space-group-large` on all sides |
| Content | the page's element (fills the height) | header → content `space-group-large` |
| Bottom | one of the options below | content → button, button → keyboard `space-group-large` |

| Bottom | When | What |
|---|---|---|
| `none` | nothing at the bottom (insight) | – |
| `button` | the page doesn't scroll (Budget setup) | Button in the layout, pinned to the bottom |
| `buttonKeyboard` | the step takes typing (Setup step 1) | Button, and the Keyboard under it |
| `floating` | the page scrolls (Category page) | Button / Floating over the bottom; content scrolls behind it |
| `nav` | a scrolling dashboard (Spending watch) | Nav over the bottom; content scrolls behind it |

- Nav and the floating button never appear together (Hadar, 2 Dec).
- On `floating` and `nav` pages the content keeps its natural height, so the whole content and the bottom clearance scroll (6 Dec; a shrinking content box had stopped the dashboard and the Category page, set, from scrolling).
- Behaviour: the Nav hides on scroll down and comes back on scroll up (Nav README). Not built yet: its pause, easing and duration are open motion values. Page builds the still state; the keyboard is static.
- Templates built on it: Intro slide, Setup step.
- Figma: `Page` 523:3719 (Bottom). Content is the frame to convert to a Slot.
