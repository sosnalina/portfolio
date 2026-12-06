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

- Months share the width, `space-group-small` apart; 108 tall by default, labels included. On the Category page and Manage your spending: 220 tall, labels included (Hadar, 6 Dec).
- **Top padding `space-group-small`** (Hadar, 6 Dec): the tallest bar or line sits 16 below the chart's top edge, so a line at the top value is never cut.
- Lines: 3 thick, dots (dash 1 · gap 8, round caps), 80% opacity. Constants from Figma.
- **Values, not pixels:** pass money values; the chart scales them to its height. Lines and bars use the same scale.
- **Scale starts above 0** (Hadar, 5 Dec): the baseline is a round number below the lowest value (bars and lines), not 0, so month-to-month differences show. E.g. months 450–520 → baseline 400. Labels under the bars stay the month names; no numbers on the chart. Rule in code: the largest multiple of half the top value's order of magnitude (50 for 520) at or below the lowest value minus half the spread; `min` overrides it.
- **Height-flexible:** set `height` (e.g. taller on Budget setup); bars stay on the baseline, lines keep their value. No separate component per height (Hadar, 30 Nov).
- `lines: false` where no reference lines are shown (Budget setup).
- Paired below with Data blocks (Count 2) carrying the same values (red / accent amounts).
- Figma: `Spending chart` 442:2805 (Budget, Lines, Amount line) in file `5236h2a4WjPQrrlsatu4Oc`.

## Behaviour
- **Not interactive** (Hadar, 4 Dec): no month can be selected.
- **On Manage your spending a black line follows the slider** (Hadar, 5 Dec; replaces 4 Dec, "doesn't follow the slider"): `amount`, solid, 2 thick, `color-text-primary-black`, the same length as the dotted lines. The customer finds her sweet spot between the red line and the black one. The red and blue lines are averages of past months and stay put; no Planned line, no Freed up. The scale ignores `amount`: past the chart's edge the line stops at the edge.
- Redraws when its inputs change (another category, a new amount).
