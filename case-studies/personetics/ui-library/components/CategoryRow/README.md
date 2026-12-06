# Category row

One spending category on a budget tracker page. **Always 120 tall, content centred, icon in the same place in both states** (Hadar, 30 Nov): the height is the template, not a gap.

| Part | Watched | Not watched |
|---|---|---|
| Box | `color-surface-item`, `shadow-item` | no fill; 1px `color-text-muted` border inside; no shadow (Hadar, 4 Dec: with it the row read as filled) |
| Icon box | 43, `radius-item-small`, `color-light-blue`, icon `color-accent` | `color-surface-Rusted`, icon `color-text-semi-black` |
| Name | `text-item-title`, `color-text-primary-black` | same |
| Amount | `text-item-title`, `color-text-semi-black`, name ↔ amount `space-item-large` | – |
| Progress bar | spent of budget | – |
| Meta | `text-item-meta`, `color-text-semi-black`, one line | same |
| Action | – | Icon button, Large (watch this category) |

Spacing: padding `space-group-large`; icon → text `space-group-large`; Watched name → bar → meta `space-item-xlarge`; Not watched name → meta `space-item-small`. Corners `radius-item-large`. Text styles match Transaction row.

- Meta: one line; the limit is the box width (content guide: 33 watched, 26 not watched).
- The amount and meta are bank data and copy the consumer formats; the icon comes from `category`.
- Figma: `Category row` 436:2547 (State).

## Behaviour
- Both states respond to a tap on the whole row (Hadar, 6 Dec; was: only the + on a Not watched row). On a Not watched row the + stays as the visible cue; a tap anywhere on the row, the + included, acts once. Where they lead: README, Screens and flows.
