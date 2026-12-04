# Mini bar chart

Teaser visual: five bars, one per month, with the month under each. The last month is the current one.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Month | – | – | month → month: `space-group-small`; bar → label: `space-item-large` |
| Bar | Bar, `radius-item-large` | last primary, others secondary | |
| Label | `text-item-meta` | last `color-text-primary-black`, others `color-text-muted` | |

- 100 high. Bar height is the data value, in px, already scaled (max 78).
- Five months only; other counts get added when a teaser needs them.
- Used in: Inbox teaser; dashboard teasers. Figma: `Mini bar chart` (Months=5).
