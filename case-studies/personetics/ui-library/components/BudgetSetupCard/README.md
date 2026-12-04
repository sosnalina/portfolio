# Budget setup card

The card on Budget setup: the Amount slider and what the amount means at the top, settings pinned to the bottom.

| Part | Look | Spacing |
|---|---|---|
| Card | `color-surface-item`, `radius-item-large`, `shadow-item` | padding `space-group-large`; top and settings pushed apart (space-between) |
| Top | Amount slider → Feedback, centred in the space left | slider → feedback `space-group-xlarge` |
| Feedback | icon (24, `color-text-primary-black`) + title `text-heading-h3`; body `text-body`, `color-text-semi-black` | icon → title `space-item-large`; title → body `space-group-small`; top and bottom `space-item-xlarge` |
| Settings | divider (1px, `color-text-muted` at 60% opacity; every divider, Hadar 4 Dec), then the Notify row: label `text-item-title`, `color-text-semi-black` + Toggle | divider → row `space-group-large` |

- **Zone:** Normal (check icon, slider Normal) / Off (info icon, slider Off). The two "stretchy but fine" amounts above the usual stay Normal; only the text changes (Hadar, 30 Nov).
- **Height:** fills the height the screen leaves it (`height: 100%` of its container).
- Title and body change with the amount; copy per state goes in the content guide ("Too tight to hold" is a placeholder).
- Figma: `Budget setup card` 447:2915 (Zone). Figma has the Notify label in semi black.

## Behaviour
- The slider drives the feedback live (icon, title, body). Feedback copy per state is not written yet (Hadar, 4 Dec).
- Notify: a real Toggle.
