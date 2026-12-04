# Bar chart

A bar chart with its Month picker. The chart's height follows its tallest bar.

| Part | Content | Spacing |
|---|---|---|
| Chart | Optional Data blocks, then Columns + Month picker | padding top `space-group-small`, bottom `space-group-large`; data blocks → columns: `space-group-xlarge`; columns → picker: `space-group-large` |
| Columns | Single: one Bar per month. Double: an In/Out pair per month | column → column: `space-group-small`; side inset `space-item-large`; bars sit on a shared baseline |
| Month picker | same months as the columns | |

- **Type:** `single` (active month Primary) or `double` (In Primary, Out Secondary, side by side).
- **Months:** 2–6; the picker always matches.
- **Data blocks:** optional (1, 2 or 3, icons on or off). They change with the selected month, so they sit inside the chart, above the bars.
- **The consumer provides:** the data, as px heights already scaled to the chart.
- Figma: `Bar chart` (Type, Months). In Figma a bar's height can't be changed inside a placed chart; in code it follows the data.

## Behaviour
- **Interactive** (Hadar, 4 Dec). Clicking a month (its bar or its Month tab) makes it active: the active bar turns Primary, the data blocks above change to that month, and the page's Transaction table below follows (its title names the month, its rows are that month's transactions; content guide, Transaction list title).
- The chart reports the change through `onChange(index)`; the page swaps the data blocks and the table. The chart holds no data of its own.
- Opens on the month given as `active`.
