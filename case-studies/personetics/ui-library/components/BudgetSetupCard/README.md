# Budget setup card

The card on Budget setup: the Amount slider and what the amount means at the top, settings pinned to the bottom.

| Part | Look | Spacing |
|---|---|---|
| Card | `color-surface-item`, `radius-item-large`, `shadow-item` | padding `space-group-large`; top and settings pushed apart (space-between) |
| Top | Amount slider → Feedback, centred in the space left | slider → feedback `space-group-xlarge` |
| Feedback | icon (24, `color-text-primary-black`) + title `text-heading-h3`; body `text-body`, `color-text-semi-black` | icon → title `space-item-large`; title → body `space-group-small`; top and bottom `space-item-xlarge` |
| Settings | divider (1px, `color-text-muted` at 60% opacity; every divider, Hadar 4 Dec), then the Notify row: label `text-item-title`, `color-text-semi-black` + Toggle | divider → row `space-group-large` |

- **Zone:** Normal (Blue / Check: check icon, slider Normal) / Off (Red / Info: info icon, slider Off). Which one shows depends on the feedback zone (Behaviour).
- **Height:** fills the height the screen leaves it (`height: 100%` of its container).
- Title and body change with the zone. Copy per zone: Story 1 content doc, Manage your spending. Slot limits: content guide.
- Figma: `Budget setup card` 447:2915 (Zone). Figma has the Notify label in semi black.

## Behaviour
- **Feedback zones** (Hadar, 6 Dec; replaces the 3-state rule and the 30 Nov "stretchy but fine stay Normal" note). 5 zones, lowest to highest. The block updates live while she drags (icon, title, body; the slider's zone with it).

| Zone | Where | Variant |
|---|---|---|
| 1 | Extreme low, below the blue line (Avg. lowest spend) | Red / Info (Zone Off) |
| 2 | Lower end, tighter than usual, near the lower threshold | Blue / Check (Zone Normal) |
| 3 | Middle, between the blue and red lines; a new watch starts here, halfway | Blue / Check (Zone Normal) |
| 4 | Upper range, near the upper threshold | Blue / Check (Zone Normal) |
| 5 | Extreme high, above the red line (Avg. highest spend) | Red / Info (Zone Off) |

- **Feedback change** (Hadar, 7 Dec, approved on a playable comparison): when the zone changes, the old block (icon, title, body) fades out and rises 4px, 120ms; the new one fades in and rises 6px into place, 200ms after 60ms; ease-out. A new zone while one is still changing: the latest wins. Reduced motion: fades only. Code: `motion.updateBudgetCard(card, {value, label, zone, title, body, dragging})`, which updates the card in place.

- **Zone boundaries** (Hadar, 7 Dec; replaces the open item and the placeholder thirds). Zone 1 = strictly below the blue line, zone 5 = strictly above the red line (each takes 15% of the slider's track: Amount slider README, Range ends). Between the lines: **zone 3, Steady ground = the middle 50% of the band**, centred on the halfway start; zones 2 and 4 = the outer quarter on each side. Each zone includes its lower edge. In numbers, band = highest − lowest: zone 2 from lowest, zone 3 from lowest + 0.25 × band, zone 4 from lowest + 0.75 × band, up to highest.
- Notify: a real Toggle.
