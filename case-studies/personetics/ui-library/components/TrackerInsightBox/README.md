# Tracker insight box

The one insight on top of a tracker page: a header, a one-line body with an arrow, and a visual below.

| Part | Style | Spacing |
|---|---|---|
| Box | `color-surface-Rusted`, `radius-item-large` | padding `space-group-large`; text → visual `space-group-large` |
| Header | `text-heading-h3`, `color-text-primary-black` | header → body row `space-item-xlarge` (Hadar kept 10, 30 Nov) |
| Body | `text-teaser-body`, `color-text-semi-black` | body → arrow `space-item-xlarge` |
| Arrow (on/off) | Icon button, Small | |
| Visual (optional) | any element; fills the width | |

- **Visual** is a Slot in Figma: pass any element. The one on Spending watch (Dana's Groceries / Dining picture) is a one-off for the portfolio story, not part of this component.
- **Bottom padding** on (default) or off: off lets the visual run to the bottom edge (e.g. a line chart).
- Copy: header and body in the content guide (rows to come; the Figma text is placeholder).
- Figma: `Tracker insight box` 438:2742 (On) and `Tracker insight box/Off` 438:2735.

## Behaviour
- The arrow (when on) responds to a tap; where it leads: README, Screens and flows (open).
