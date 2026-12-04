# Pager

Shows which card of a carousel is in view: the active page as a pill, the rest as dots.

| Part | Colour | Shape | Spacing |
|---|---|---|---|
| Active page | `color-accent` | 20 × 8, `radius-pill` | page ↔ page: `space-item-large` |
| Other pages | `color-text-muted` at 25% | 8 × 8, `radius-pill` | |

- Dot size (8) and active length (20) are component constants, not tokens.
- Decorative: hidden from screen readers; the carousel itself announces position.
- Figma: `Pager`.
