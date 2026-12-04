# Icons

The icon assets: `chevron`, `plus` and one `Category icon` per spending category (Groceries, Dining, Transportation, Utilities, Entertainment, Healthcare). Line icons on a 24 grid (chevron 8 × 8), exported from Figma as drawn and never redrawn.

- **Colour is set by the component that uses the icon** (the stroke follows the text colour around it): Back button (chevron, flipped, `color-accent`), Icon button (white), Category row (`color-accent` watched, `color-text-semi-black` not watched), Category tag (white or `color-accent`).
- **Size:** the stroke scales with the box, as in Figma (a 24 icon drawn at 20 has a 1.67 stroke).
- Build one with `Icon({name, size})`; components use them internally. `PersoneticsUI.categories` lists the six names.
- The Budget setup card's two feedback icons (`check-verified`, `info-hexagon`) live in the same set.
- Figma: `chevron` 429:2406, `Category icon/…` 431:2501–2515 (System section).
