# Button

A full-width button with a one-line label, in two styles. For pages that do not scroll: it sits inside the layout like any other block (Hadar, 26 Nov). On pages that scroll, use Button / Floating.

| Style | Look |
|---|---|
| Filled (default) | `color-accent` box, label `color-surface-item`. The page's main action |
| Outline | `color-surface-item` box, 2px `color-accent` border inside, label `color-accent`. A second action, on a page that already has its own (e.g. Update a set budget) (30 Nov) |

| Part | Look |
|---|---|
| Box | 70 tall, fills its container's width (396 in the Figma master); radius 23 (raw: no radius token matches) |
| Padding | Sides `space-group-large` (24, Hadar 26 Nov); top and bottom 0; label centred both ways |
| Label | `text-button-label`, centred, one line. Never cut or wrapped: copy over the content guide's max (29) doesn't fit and gets shortened (Hadar, 26 Nov) |

- Figma: `Button` 442:2754 (Style; Label text property).
