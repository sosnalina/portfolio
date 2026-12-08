# Dashboard teaser

The V2 teaser on the main dashboard: Teaser text and a visual side by side, with no card. It sits on the Dashboard insights box (Hadar, 8 Dec: the dashboard's teaser drawn as plain frames became this template).

| Part | Holds | Spacing |
|---|---|---|
| Text | Teaser text (date in `color-accent`, header, body) | fills the width the visual leaves |
| Visual | the teaser's illustration, 117.18 × 166 | text → visual `space-group-xlarge` |

- Height 166 (the visual's). No background: the box's grey shows through.
- The consumer builds the visual and passes it in; empty shows a dashed outline. The illustration keeps its own colours (never bound to UI tokens).
- Header and body limits: content guide (Feed teaser column, same Teaser text).
- Figma: `Dashboard teaser` 613:4089 (Dashboard section). Visual is the frame to convert to a Slot.
