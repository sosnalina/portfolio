# Data block

One figure with its label, optionally with an icon above it. No background: in Data blocks, vertical lines separate the blocks.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Block | – | – | padding: 0 top and bottom, `space-item-large` left and right; icon → text: `space-group-small` |
| Icon (optional) | – | – | 26 × 26 |
| Amount | `text-item-amount-small` | `color-accent`, `red` or `color-text-primary-black` | amount ↔ label: `space-item-small` |
| Label | `text-item-meta` | `color-text-primary-black` | |

- **Icon on/off:** Figma's `Icon` property; in code `icon: true | false`.
- **Amount colour:** `amountColor: "accent" | "red" | "black"` (default accent). Under a Spending chart each block's colour is the legend for one mark in the chart (Hadar, 6 Dec): red = Avg. highest spend, accent = Avg. lowest spend, black (`color-text-primary-black`) = Freed since watching (the hatch). Spending chart README.
- No top or bottom padding: the container around it (Data blocks, Bar chart) sets the vertical spacing.
- **The consumer provides:** the icon (merchant logo or category icon) and every string already formatted. Until an icon is provided, a grey placeholder square shows, as in Figma.
- Figma: `Data block`.
