# Look ahead / Visual

The Look ahead tracker's visual, the calendar: weekday letters, 4 weeks of Calendar day, and the legend under them. Fills the Tracker card's visual area, 250 × 204. Look ahead is the balance forecast tracker.

Padding: sides `space-group-large`, bottom `space-group-small`, top 0 (the card's header gap sits above). Weekdays → weeks → legend: `space-group-small`. Week ↔ week and day ↔ day: 3 (raw, one-off). Weekday letters `text-dashboard-calendar-weekday`, `color-text-primary-black`, centred over their column.

**Legend** (part of this visual, not its own component): + Income, − Expenses, a light-red swatch for Tight. Items `space-group-small` apart; mark or swatch → label `space-item-large`. Labels `text-dashboard-calendar-legend`, `color-text-primary-black`. Marks are Calendar day's + and − (5 × 5). Swatch 10 × 6, `radius-pill`, `color-light-red`. Labels are fixed (Hadar, 26 Nov).

Build it with `LookAheadVisual({weeks})` and pass it to `TrackerCard({visual})`. Weeks are 4 rows of 7 days; each day takes Calendar day's options.

- Figma: `Look ahead / Visual` 354:2057 (the legend is a separate component there, `Look ahead / Legend` 354:2045); in use: `Look ahead` (Tracker card instance 354:2212).
