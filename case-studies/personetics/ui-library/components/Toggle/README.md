# Toggle

An on/off switch, 38 × 20, `radius-pill`.

| State | Track | Knob |
|---|---|---|
| On | `color-accent` | right |
| Off | `color-text-muted` | left |

- Knob 16, `color-surface-item`, 2 in from the edge. Its drop shadow is raw, copied as drawn (two layers: 0 1 2 and 0 4 4, #101828 at 6% and 10%).
- A real switch (`role="switch"`): clicking flips it and calls `onChange`.
- Used in: Budget setup card (Notify row); Setting row.
- Figma: `Toggle` 445:2796 (State).
