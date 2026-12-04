# Month picker

Lets the reader move between months under a chart: 2 to 6 Month tabs sharing the width, one active.

| Part | Colour | Spacing |
|---|---|---|
| Bar | `color-surface-Rusted`, corners `radius-item-small` | padding `space-item-large`; tab → tab `space-group-small` |
| Tabs | Month tab × 2–6 | equal widths |

- **The consumer provides:** the month labels, the active index, and what happens on change.
- Figma: `Month picker` (Months = 2–6).

## Behaviour
- Clicking a tab makes it active and calls `onChange(index)`. Under a Bar chart it moves together with the bars: clicking a bar or a tab is the same action (Hadar, 4 Dec).
