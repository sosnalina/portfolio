# Dashboard insights box

The top of the main dashboard: the program's title, a gallery of Dashboard teasers, and the Pager, on grey.

| Part | Style | Spacing |
|---|---|---|
| Box | `color-surface-Rusted`; bottom corners `radius-screen` (Hadar, 8 Dec: was 26.5 raw) | padding `space-group-large`; between parts `space-group-xlarge` |
| Status bar | Status bar, on the grey | the grey runs behind it (48) |
| Title | `text-heading-insight-header`, `color-text-primary-black` ("Money Mind") | |
| Gallery | Dashboard teasers, one shown at a time | |
| Pager | Pager, centred; only with 2+ teasers | its box is 12 tall, as in Figma |

- 428 wide (fills the screen); 380 tall with one row of teaser: status bar 48 + box 332.
- Static: `active` picks the teaser shown. The swipe between teasers is not built yet (a motion round).
- `box._pui` = status, gallery, pager, active.
- Figma: `Dashboard insights box` 613:4109 (Dashboard section). Used on `Dashboard` 259:9292.
