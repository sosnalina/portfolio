# Amount input

The minimum balance to keep in Pocket money setup (step 1), with feedback on the amount under it.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Field | 65 tall (component constant), `radius-item-small`, 1px border inside | `color-surface-item`, border `color-accent` | sides `space-group-large`; amount → caret `space-item-large` |
| Amount | raw: Figtree Bold 28 / 146.5% (no text style near) | `color-accent` | |
| Caret | 1 × 35 | `color-accent` | |
| Feedback row | icon 24 + label, "Reset to normal" on the right | label `color-text-primary-black` | field → feedback `space-group-large`; icon → label `space-item-large` |
| Label | `text-heading-h3` | `color-text-primary-black` | |
| Reset to normal | raw: Figtree Medium 18 / 100% (no text style near) | `color-accent` | |

| State | Icon | Reset to normal |
|---|---|---|
| fits | check-verified | – |
| above | info-hexagon | shown |
| below | info-hexagon | shown |

- "Reset to normal" puts back our recommendation. Labels for above / below are placeholders until the content guide has them.
- Static: typing, the keyboard and the rule for which state shows are the page's job.
- Figma: `Amount input` 483:3270 (State Fits / Above / Below).

## Behaviour
- Open: whether the reader can type an amount, or the amount is fixed and the keyboard is a picture. Which amounts show Above / Below waits on the customer's data.
