# Chart / Month

One month of the Spending chart: a grey bar (Bar, Secondary) standing on the baseline, the month under it.

| Part | Look | Spacing |
|---|---|---|
| Bar | Bar, Secondary; height = the data value | bar → month: `space-item-large` |
| Month | `text-item-meta`, `color-text-muted`, centred | |
| Freed up (on/off) | `color-accent` hatch (2px lines at 47°), `radius-item-large`, from the baseline up to the target line, behind the bar | |

- **Freed up:** the hatch's height is the target line's height, so its top always sits on the line and the bar covers the rest. Only a month that stayed under the plan shows it.
- Bottom-aligned: in a taller chart the bars stay on the baseline. Its width is shared with the other months.
- Used in: Spending chart. Shared because Hadar made it as its own piece.
- Figma: `Chart / Month` 414:2508 (Freed up, Month).
