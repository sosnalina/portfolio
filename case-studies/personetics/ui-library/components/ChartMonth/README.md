# Chart / Month

One month of the Spending chart: a grey bar (Bar, Secondary) standing on the baseline, the month under it.

| Part | Look | Spacing |
|---|---|---|
| Bar | Bar, Secondary; height = the data value | bar → month: `space-item-large` |
| Month | `text-item-meta`, `color-text-muted`, centred | |
| Freed up (on/off) | `color-text-semi-black` hatch (1.5px lines at 47°; Hadar, 6 Dec, was accent 2px), `radius-item-large`, from the baseline up to the budget's height, behind the bar | |

- **Freed up:** the hatch's height is the budget's height, so the bar covers the lower part and the hatch shows from the bar top up to the budget. Only a month that stayed under the budget shows it. The same height in every month: it marks the budget, which has no line of its own.
- Bottom-aligned: in a taller chart the bars stay on the baseline. Its width is shared with the other months.
- Used in: Spending chart. Shared because Hadar made it as its own piece.
- Figma: `Chart / Month` 414:2508 (Freed up, Month).
