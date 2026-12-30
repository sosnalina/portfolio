# Tracker card

The card every dashboard tracker sits in: icon and name, a headline, then the tracker's visual. 250 wide; 366 tall with the 3-line headline and a 204 visual.

| Part | Holds | Style |
|---|---|---|
| Title row | Icon box (26, `color-light-blue`, `radius-item-small`, glyph `color-accent`) + tracker name | `text-dashboard-tracker-name`, `color-accent` |
| Headline | The tracker's message, up to 3 lines (space for 3 always kept) | `text-dashboard-tracker-headline`, `color-text-primary-black` |
| Visual | The tracker's visual, 250 × 204, edge to edge (no side or bottom padding) | passed in |

Spacing: padding `space-group-large` top and sides, none at the bottom; header → visual `space-group-large`; title row → headline `space-group-small`; icon → name `space-item-xlarge`. Card: `color-surface-item`, `radius-item-large`, `shadow-item`.

Raw, on purpose: icon box padding 5 (one-off, raw in Figma too).

**Trackers:** Look ahead, Balance monitor. The consumer builds the visual and passes it in; without one a beige block holds the place (Figma: Tracker visual / Placeholder).

- **Icon:** follows the tracker's name. Look ahead, Spending watch, Saving goal and Pocket money have their own (Hadar, 16 Dec); any other name shows the template icon. Pass `icon` to use another asset.
- Content (Hadar, 26 Nov): the name is fixed per tracker. The headline is always exactly 3 lines, never fewer or more. Limits: content guide.
- Figma: `Tracker card` 260:9867 (Icon and Visual instance-swap properties).

## Behaviour
- The card responds to a tap; where it leads: README, Screens and flows.
