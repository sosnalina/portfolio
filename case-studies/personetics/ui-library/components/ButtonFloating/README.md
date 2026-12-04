# Button / Floating

A Button on a white fade, for pages that scroll (Hadar, 26 Nov). It floats at the bottom of the screen and the content scrolls behind it, so it takes more room than the button itself: 428 × 122.

| Part | Look |
|---|---|
| Fade | Top to bottom: transparent white at 0% → `color-surface-item` at 43.27% (the transparent stop is unbound in Figma too) |
| Padding | Sides and bottom `space-group-large`, the same as the page padding, so the button sits in the same place as a Button on a page that doesn't scroll (Hadar, 2 Dec; was `space-group-small`); top 0 |
| Button | A Button that fills the width, in either Style (not a copy: a change to Button shows here too) |
| Corners | The bottom corners follow the phone screen: `radius-screen` (35; was raw until 2 Dec) |

Pinning it to the bottom (position: fixed or sticky) is the page's job.

- **Style:** Filled or Outline, as Button (30 Nov). Which style and label each screen uses: README, Screens and flows.
- Figma: `Button / Floating` 442:2758 (Style).

