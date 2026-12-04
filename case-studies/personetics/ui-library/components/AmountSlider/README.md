# Amount slider

Sets the budget amount: a track with a fill, a knob 5 in from the fill's end, and the amount in a tooltip centred over the knob.

| Part | Look |
|---|---|
| Track | 26 tall, `color-surface-Rusted`, `radius-pill` |
| Fill | width = `value`; `color-accent` (Zone Normal) or `color-light-red` (Zone Off) |
| Knob | 16, `color-surface-item` |
| Tooltip | bubble `color-text-primary-black`, `radius-item-large`, padding `space-item-large`; value `text-item-amount-large`, `color-surface-item`; a pointer under it. 6 from the top of its 50-tall row |

Tooltip row → track: `space-item-large`.

- **Zone Off:** the amount left the reasonable range around the usual (e.g. below a quarter); the Budget setup card's feedback changes with it.
- **Dragging:** an 11 ring outside the knob at 15% (`color-accent`; `red` in Off) and a soft shadow (raw, copied as drawn).
- **Static for now.** Range, step, live dragging and the amount where the zone turns Off are behaviour, not decided yet.
- Figma: `Amount slider` 447:2883 (Zone, Knob). The Budget setup card's placed instance shows a 10 gap (tooltip → track) as an override; the main component's 6 is used here.

## Behaviour
- **Drag only** (Hadar, 4 Dec): the amount can't be typed. The tooltip shows the amount while dragging; the zone and the Budget setup card's feedback follow it live.
- **Waiting on data:** range, step, and the amount where the zone turns Off come from the customer's own spending (in the story: Dana's data set).
- **Motion, not specced** (decide against the animation planning standard): how the number changes while dragging; how the fill changes from blue to red and back.
