# Intro slide

One screen of the Pocket money intro (3 slides), built on Page (428 × 926, `radius-screen`). Only the image, headline and body change.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Status bar | Status bar | | |
| Page header | Page header, Cancel on | | screen padding `space-group-large`; header → image `space-group-large` |
| Image | fixed 380 × 497 (component constant) | | image → text `space-group-xlarge` |
| Headline | `text-heading-h1`, 2 lines | `color-text-primary-black` | headline → body `space-group-small` |
| Body | `text-body`, 3 lines | `color-text-semi-black` | text → footer: `space-group-small` + `space-group-large` |
| Footer | Pager (left) + Skip (`text-button-label`, `color-accent`) | | |

- Headline and body are final copy (no content-guide row): fixed length.
- Screen background and corners come from Page.
- Image: pass an element; empty shows a placeholder outline. In Figma the image becomes a Slot.
- Figma: `Intro slide` 483:3349 (Headline, Body). Figma's Pager has no active option; code takes `active`.

## Behaviour
- How the slides advance, and where Skip, Back and Cancel lead: library README, Screens and flows, Pocket money.
- Motion (8 Dec): `motion.attachSwipe` (swipe) and `motion.slide` (Skip, Back); values in the library README, Screens and flows, "Pocket money: motion". The screen keeps `screen._pui` = `status`, `pager`, `active` for them.
