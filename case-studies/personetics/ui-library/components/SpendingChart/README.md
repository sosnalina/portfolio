# Spending chart

Six months of spending in one category (Chart / Month × 6), with dotted reference lines drawn across the bars. A line's height is its value.

| Budget | Lines | Months |
|---|---|---|
| Not set | Highest (`red`, avg. highest spend), Normal (`color-accent`, avg. normal spend) | plain |
| Set | Planned (`red`, the budget) | under the plan: Freed up |

Which lines each screen shows (Hadar, 2 Dec):

| Screen | The decision on it | Chart | Data blocks below |
|---|---|---|---|
| New budget (Budget setup, Manage budget · not set) | Find the sweet spot between her highest and her usual | Not set: Highest + Normal | Avg. highest spend (red) · Avg. normal spend (accent) |
| Edit a budget (Manage budget · set) | The budget isn't working: where to move it | Not set: Highest + Normal, same as a new budget (Hadar, 4 Dec) | Avg. highest spend (red) · Avg. normal spend (accent) |
| Category page · set | How the budget is going | Set: Planned only | Planned spend (red) · Avg. freed up (accent) |

- Months share the width, `space-group-small` apart; 108 tall by default, labels included.
- Lines: 3 thick, dots (dash 1 · gap 8, round caps), 80% opacity. Constants from Figma.
- **Values, not pixels:** pass money values; the chart scales them to its height. Lines and bars use the same scale.
- **Height-flexible:** set `height` (e.g. taller on Budget setup); bars stay on the baseline, lines keep their value. No separate component per height (Hadar, 30 Nov).
- `lines: false` where no reference lines are shown (Budget setup).
- Paired below with Data blocks (Count 2) carrying the same values (red / accent amounts).
- Figma: `Spending chart` 442:2805 (Budget, Lines).

## Behaviour
- **Not interactive** (Hadar, 4 Dec): no month can be selected.
- **On Manage budget the chart doesn't follow the slider** (Hadar, 4 Dec): its lines are averages of past months and stay put; no Planned line, no Freed up. A black line for the budget itself may be added later: not decided, not built.
- Redraws when its inputs change (another category, a new amount).
