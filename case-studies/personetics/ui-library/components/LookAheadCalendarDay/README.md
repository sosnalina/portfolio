# Look ahead / Calendar day

One day in the Look ahead calendar: the date, and a mark space under it that always exists so dates stay aligned. 30 tall; width shared equally by the week row.

| Option | Values | Look |
|---|---|---|
| State | Default · Today · Muted | Default: `color-surface-Rusted` cell, `color-text-primary-black` date. Today: `color-accent` cell, white date. Muted (past days, other month): `color-text-muted` date |
| Event | None · Income · Expense | Any event: `color-text-primary-black` cell, white date and a + (income) or − (expense) mark. An event beats Muted; Today beats an event's colour |
| Range | None · Start · Middle · End | Tight days: a `color-light-red` band. Start rounds the left, End the right. The band reaches over the 3px gap and 1px into the next cell, so the run reads as one bar. Inside a range, a plain day has no cell: the band shows through |

A run that crosses a week ends the row with End and starts the next row with Start.

Spacing: date → mark `space-item-small`. Raw, on purpose (Hadar, 26 Nov, one-off values): cell gap 3, cell radius 4. Mark 5 × 5.

The date is data, not copy.

- Figma: `Look ahead / Calendar day` 353:2239 (State × Event × Range, 36 variants; Date text property).
