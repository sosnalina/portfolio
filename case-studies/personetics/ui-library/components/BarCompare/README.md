# Bar compare

Teaser visual: two labelled horizontal bars, compared. The first is the current value, the second the reference (e.g. this month vs average).

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Row | – | – | row → row: `space-item-large`; label → bar: `space-group-small` |
| Label | `text-item-meta`, 75 wide | first `color-text-primary-black`, second `color-text-muted` | |
| Bar | Bar, 37 high, `radius-item-large` | first primary, second secondary | |

- Bar length is the data value, in px, already scaled. 80 high in all.
- Used in: Inbox teaser; dashboard teasers. Figma: `Bar compare`.
