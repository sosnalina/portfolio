# Category tag

Switches between categories at the top of a category page. One tag per category, in a row.

| Budget | Selected | Not selected |
|---|---|---|
| Set (filled) | `color-accent` fill; icon and label `color-surface-item` | `color-surface-Rusted` fill; label `color-text-semi-black` |
| Not set (outlined) | 1px `color-accent` border; icon and label `color-accent` | 1px `color-text-muted` border; label `color-text-semi-black` |

- Only the selected tag shows its category icon (20), icon → label `space-item-xlarge`.
- 47 tall (raw, one-off, Hadar 30 Nov); width hugs the label; sides `space-group-small`; `radius-item-large`. Borders sit inside the box.
- Label `text-dashboard-category-tag`: the category name, fixed.
- Figma: `Category tag` 442:2751 (Budget, Selected).

## Behaviour
- The row holds every category (Hadar, 4 Dec). One tag selected at a time.
- Clicking a tag selects it and calls `onChange`; what the page does then: README, Screens and flows.
- **Locked** (Hadar, 4 Dec): the selected tag stays as it is; every other tag at 50% opacity and doesn't respond.
- Open: the row is wider than the screen (the last tag is cut at the edge); whether it scrolls sideways is not written down yet.
