# Inbox teaser

The teaser card in the inbox (feed). Teaser text plus one visual; height hugs the content.

| Layout | Holds | Spacing |
|---|---|---|
| One column | Teaser text, then a visual below | padding `space-group-large`; text → visual `space-group-xlarge` |
| Two column | Teaser text left, Teaser image right | padding top/bottom `space-group-xlarge`, sides `space-group-large`; text → image `space-group-xlarge` |

Card: `color-surface-item`, `radius-item-large`, `shadow-item`.

**Visuals (one column):** Bar compare · Data blocks (max 2 in a teaser) · Mini bar chart. The consumer builds the visual and passes it in. The visuals are shared with dashboard teasers.

- Header and body limits: content guide (Feed teaser column).
- Figma: `Inbox teaser` (Layout; Visual and Image swap properties).
