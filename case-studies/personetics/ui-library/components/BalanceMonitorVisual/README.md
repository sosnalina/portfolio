# Balance monitor / Visual

The Balance monitor tracker's visual: two labelled amounts, then a chart of the coming weeks. Fills the Tracker card's visual area, 250 × 204.

**How to read it (locked, Hadar):** the top line is the balance; the lower line is what's committed, the floor; the gap between them is what's left to spend. The committed area is hatched. Left of Today is past (solid lines), right of it the forecast (dotted). Headline it pairs with: "Up to $150 is free after expenses for the next 3 weeks".

| Part | Look |
|---|---|
| Labels | Label `text-item-meta` `color-text-muted`, amount `text-dashboard-balance-value` `color-text-primary-black`. Key → text `space-item-large`; row → row `space-item-small` (Hadar, 26 Nov); side padding `space-group-large` |
| Keys | Balance: a 12 × 3 bar, `color-text-primary-black`. Committed: a hatched 12 square, `color-text-muted` |
| Balance line | `color-text-primary-black`; past 2 solid, forecast 3 dotted |
| Committed line | `color-accent`; past 2 solid, forecast 3 dotted |
| Committed area | Diagonal hatch, `color-text-muted` at 67%, 8 apart |
| Today | Line 2 wide, `color-accent`; dot white with an accent ring; pill `color-accent`, text `text-dashboard-chart-pill` white, padding `space-item-large` / `space-item-xlarge`, `radius-pill` |

The chart is copied as drawn from Figma: a fixed picture, not built from data for now. In the full plan it will be drawn from data (Hadar, 26 Nov). Its stroke widths, dot spacing and hatch are component constants. The amounts are bank data (not copy); the three labels are copy (content guide).

- Open: the forecast may overlap Look ahead's message (option: stop the chart at today). Not decided.
- Figma: `Balance monitor / Visual` 358:18650; in use: `Balance monitor` (Tracker card instance 362:2510).
