# Category tag

Switches between categories at the top of a category page. One tag per category, in a row.

**Not used on the Category page or Manage your spending since 6 Dec** (Hadar): the category is named in the page title instead. Kept in the library; the rules below hold wherever it is used next.

| Budget | Selected | Not selected |
|---|---|---|
| Set (filled) | `color-accent` fill; icon and label `color-surface-item` | `color-surface-Rusted` fill; label `color-text-semi-black` |
| Not set (outlined) | 1px `color-accent` border; icon and label `color-accent` | 1px `color-text-muted` border; label `color-text-semi-black` |

- Only the selected tag shows its category icon (20), icon → label `space-item-xlarge`.
- 47 tall (raw, one-off, Hadar 30 Nov); width hugs the label; sides `space-group-small`; `radius-item-large`. Borders sit inside the box.
- Label `text-dashboard-category-tag`: the category name, fixed. Letter spacing 0.4px (Hadar, 5 Dec; was 0).
- Figma: `Category tag` 442:2751 (Budget, Selected).

## Behaviour
- The row holds every category (Hadar, 4 Dec). One tag selected at a time.
- Clicking a tag selects it and calls `onChange`; what the page does then: README, Screens and flows.
- **Locked** (Hadar, 4 Dec): the selected tag stays as it is; every other tag at 50% opacity and doesn't respond.
- **The row scrolls sideways** (Hadar, 5 Dec): no scroll bar. It runs to the screen's edges, so tags scrolled past are cut by the screen, not by the page padding.
- **The selected tag always sits first** (Hadar, 5 Dec): its left edge lines up with the Back button's left edge. The page opens that way, and a tap on another tag moves the new one there. The next tag shows after it, or is cut at the screen edge. Every tag, the last one too, can reach that place: the row ends with enough empty space. First build: the row jumps there; the motion is decided with the other in-place changes.
