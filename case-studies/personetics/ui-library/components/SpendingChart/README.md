# Spending chart

Six months of spending in one category (Chart / Month × 6), with dotted reference lines drawn across the bars. A line's height is its value.

**One meaning per colour, on every screen** (Hadar, 6 Dec): red = Avg. highest spend, accent (blue) = Avg. lowest spend. The customer's own budget is her normal and sits between the two. ("Avg. normal spend" is renamed "Avg. lowest spend" everywhere.)

| Mark | Look | Meaning |
|---|---|---|
| Highest line | `red`, dotted | Avg. highest spend |
| Lowest line | `color-accent`, dotted | Avg. lowest spend |
| Freed up (Chart / Month) | `color-text-semi-black` hatch, from the bar top up to the budget's height | A month under the budget. Same height in every month: it marks the budget, so the budget has no line of its own |
| Amount line | solid, 2 thick, `color-text-primary-black` | The slider's amount on Manage your spending |

Which marks each screen shows (Hadar, 6 Dec):

| Screen | The decision on it | Chart | Data blocks below |
|---|---|---|---|
| Category page · not set | Is this category worth watching | Highest + Lowest | Count 2: Avg. highest spend (red) · Avg. lowest spend (accent) |
| Category page · set | How the budget is going | Highest + Lowest, Freed up on the months under the budget (`planned`); months over it: plain bar | Count 3: Avg. highest spend (red) · Avg. lowest spend (accent) · Freed since watching (primary black; cumulative since the budget was set) |
| Manage your spending · first time (from Category page · not set) | Find the sweet spot between her highest and her lowest | Highest + Lowest + Amount line | Count 2, same as Category page · not set |
| Manage your spending · editing (from Category page · set, "Edit spending watch") | The budget isn't working: where to move it | Highest + Lowest + Amount line; **no Freed up** (the black line marks the budget while the slider moves) | Count 3, same as Category page · set |
| Budget setup | – | `lines: false` | – |

Each Data block's colour is the legend for one mark in the chart (Hadar, 6 Dec).

- Months share the width, `space-group-small` apart; 108 tall by default, labels included. On the Category page and Manage your spending: 220 tall, labels included (Hadar, 6 Dec).
- **Top padding `space-group-small`** (Hadar, 6 Dec): the tallest bar or line sits 16 below the chart's top edge, so a line at the top value is never cut.
- **Dotted lines:** 3 thick, dots (dash 1 · gap 8, round caps), 100% opacity (Hadar, 6 Dec; was 80%). Each sits on a **solid white halo**: 6 thick, round caps, `color-surface-item` at 50%, same length, same centre, under the line (so the dots stay visible over the hatch). Constants from Figma. The amount line has no halo.
- **Values, not pixels:** pass money values; the chart scales them to its height. Lines, bars and the budget's hatch use the same scale.
- **Scale starts above 0** (Hadar, 5 Dec): the baseline is a round number below the lowest value (bars, lines and budget), not 0, so month-to-month differences show. E.g. months 450–520 → baseline 400. Labels under the bars stay the month names; no numbers on the chart. Rule in code: the largest multiple of half the top value's order of magnitude (50 for 520) at or below the lowest value minus half the spread; `min` overrides it.
- **Height-flexible:** set `height` (e.g. taller on Budget setup); bars stay on the baseline, lines keep their value. No separate component per height (Hadar, 30 Nov).
- `lines: false` where no reference lines are shown (Budget setup).
- Code: `SpendingChart({months, highest, lowest, planned, amount, max, min, lines, height})`. `planned` turns on Freed up; nothing else draws a line for it.
- Figma: `Spending chart` 442:2805, variant Budget = Not set (Lines, Amount line), with Chart / Month's Freed up on for the set state (Category page – set 409:19750; viewing copy with real bar heights 581:4056). The Budget = Set variant (442:2767, Planned line) is superseded (6 Dec).

## Behaviour
- **Not interactive** (Hadar, 4 Dec): no month can be selected.
- **On Manage your spending a black line follows the slider** (Hadar, 5 Dec): `amount`, the same length as the dotted lines. The red and blue lines are averages of past months and stay put; no Freed up. The scale ignores `amount`: past the chart's edge the line stops at the edge.
- Redraws when its inputs change (another category, a new amount).
- **Edit swap** (7 Dec): on the editable Category page the chart carries both `planned` and `amount`, with `edit: false` (Freed up shows, Amount line at 0) or `edit: true` (the reverse). `motion.chartIn` / `chartOut` fade one for the other; the red and blue lines don't change (library README, Screens and flows).
