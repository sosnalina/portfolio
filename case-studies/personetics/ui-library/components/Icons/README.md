# Icons

The icon assets: `chevron`, `plus`, one `Category icon` per spending category (Groceries, Dining, Transportation, Utilities, Entertainment, Healthcare), one `Tracker icon` per tracker (Look ahead, Spending watch, Saving goal, Pocket money) and one per Pocket money setting (Set and forget, Loose cents, Spending watch bonus). Line icons on a 24 grid (chevron 8 × 8), exported from Figma as drawn and never redrawn.

- **Colour is set by the component that uses the icon** (the stroke follows the text colour around it): Back button (chevron, flipped, `color-accent`), Icon button (white), Category row (`color-accent` watched, `color-text-semi-black` not watched), Category tag (white or `color-accent`), Tracker card and Setting row (`color-accent`).
- **Size:** the stroke scales with the box, as in Figma (a 24 icon drawn at 20 has a 1.67 stroke).
- Build one with `Icon({name, size})`; components use them internally. `PersoneticsUI.categories`, `trackerIcons` and `settingIcons` list the names.
- The Budget setup card's two feedback icons (`check-verified`, `info-hexagon`) live in the same set.
- Figma: `chevron` 429:2406, `Category icon/…` 431:2501–2515, `Tracker icon/…` 684:6163–6166 (System section); setting icons inside `Setting list` 483:3446.
