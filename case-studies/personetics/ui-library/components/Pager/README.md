# Pager

Shows which card of a carousel is in view: the active page as a pill, the rest as dots.

| Part | Colour | Shape | Spacing |
|---|---|---|---|
| Active page | `color-accent` | 20 × 8, `radius-pill` | page ↔ page: `space-item-large` |
| Other pages | `color-text-muted` at 25% | 8 × 8, `radius-pill` | |

- Dot size (8) and active length (20) are component constants, not tokens.
- Decorative: hidden from screen readers; the carousel itself announces position.
- **Swipe (Hadar, 8 Dec, approved on a playable comparison):** between intro slides the pager stays still and follows the finger: the pill shrinks to a dot while the next dot grows into the pill, and the colour moves with it (accent ↔ muted 25%), by how far the screen has moved. `motion.setPager(pager, x)` draws it at any position x between pages; `motion.slide` and `motion.attachSwipe` use it.
- Figma: `Pager`.
