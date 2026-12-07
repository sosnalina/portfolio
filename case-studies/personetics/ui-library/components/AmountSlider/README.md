# Amount slider

Sets the budget amount: a track with a fill, a knob 5 in from the fill's end, and the amount in a tooltip centred over the knob.

| Part | Look |
|---|---|
| Track | 26 tall, `color-surface-Rusted`, `radius-pill` |
| Fill | width = `value`; `color-accent` (Zone Normal) or `color-light-red` (Zone Off) |
| Knob | 16, `color-surface-item` |
| Tooltip | bubble `color-text-primary-black`, `radius-item-large`, padding `space-item-large`; value `text-item-amount-large`, `color-surface-item`; a pointer under it. 6 from the top of its 50-tall row |

Tooltip row → track: `space-item-large`.

**Knob and tooltip at the ends** (7 Dec, fixed after Hadar saw the knob and the amount leave the track at the low end): the knob travels inside the track, from `5` + half a knob at value 0 to the same distance from the right end at 1, and the fill always reaches the knob plus the 5 inset. The tooltip's pointer always sits over the knob; the bubble stays centred over the knob and only shifts once it would pass the track's end (at most 4px past it), its corners clear of the pointer (Hadar, 7 Dec: it had started shifting from the middle). **Drag:** map the pointer to a value over the knob's travel, not the whole track: value = (x − track left − 13) / (track width − 26), clamped 0..1 (13 = inset 5 + half the 16 knob).

- **Zone Off:** the amount is in feedback zone 1 (below the blue line, Avg. lowest spend) or zone 5 (above the red line, Avg. highest spend) on the Spending chart above it. Zones 2–4 are Zone Normal. The 5 zones and their feedback: Budget setup card README, Behaviour (Hadar, 6 Dec).
- **Dragging:** an 11 ring outside the knob at 15% (`color-accent`; `red` in Off) and a soft shadow (raw, copied as drawn).
- Range ends and zone boundaries: Behaviour, below (Hadar, 7 Dec).
- Figma: `Amount slider` 447:2883 (Zone, Knob). The Budget setup card's placed instance shows a 10 gap (tooltip → track) as an override; the main component's 6 is used here.

## Behaviour
- **Drag only** (Hadar, 4 Dec): the amount can't be typed. The tooltip shows the amount while dragging; the zone and the Budget setup card's feedback follow it live.
- **Start** (Hadar, 6 Dec): a new spending watch starts halfway between Avg. lowest and Avg. highest spend. A watched category starts at its saved budget.
- **Zones** (Hadar, 6 Dec; replaces "Normal = anything between the blue and red lines"): 5 feedback zones, lowest to highest; only zones 1 and 5 turn the slider red (Zone Off). Defined once, in the Budget setup card README, Behaviour.
- **Range ends** (Hadar, 7 Dec; replaces 0 to twice the middle, which gave each red end about 42% of the track): the track runs from a little below the blue line to a little above the red line. Each red end (zones 1 and 5) takes **15%** of the track; the band between the lines (zones 2–4) takes the other 70%. In numbers: track = (highest − lowest) / 0.7; min = lowest − 0.15 × track; max = highest + 0.15 × track. Amounts snap to the step ($10).
- **From the customer's data:** the two lines (Avg. lowest and Avg. highest spend; in the story, Dana's data set). The range and the zones follow them by the proportions here and in the Budget setup card README.
- **Drag motion** (Hadar, 7 Dec, approved on a playable comparison): the knob and the fill follow the finger smoothly; the amount in the tooltip is rounded to the step ($10). On release the knob glides to the rounded amount, 150ms ease-out (cubic). The fill changes blue ↔ red over 200ms, ease-out. Code: `motion.updateBudgetCard` (while dragging, in place, no re-render) and `motion.settleSlider` (on release).
