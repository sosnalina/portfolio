# Icon button

An accent square with one white icon: an action that needs no label.

| Size | Box | Radius | Icon |
|---|---|---|---|
| Large | 36 | `radius-item-large` | `plus`, 26 |
| Small | 17 | `radius-item-small` | `chevron`, 6.72 |

- Fill `color-accent`; icon `color-surface-item`. Box sizes are component constants.
- Swap the icon with `icon` (any Icons asset). A real `<button>`: give it a `label` (its accessible name).
- Used in: Category row, Not watched (Large: watch this category); Tracker insight box (Small, optional arrow).
- Figma: `Icon button` 429:2448 (Size). No swap property there: the nested icon is swapped directly.
