# Account tile

One account in the Account selector: account visual, name, masked number, and an aggregate that follows the insight.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Tile | – | `color-surface-item`, `radius-item-large`, `shadow-item` | padding, and identity → aggregate: `space-group-small` |
| Account visual | – | – | visual → names: `space-group-small` |
| Account name | `text-item-title-large` | `color-text-primary-black` | name ↔ number: `space-item-small` |
| Account number | `text-item-meta` | `color-text-muted` | |
| Aggregate label | `text-item-meta` | `color-text-muted` | label ↔ amount: `space-item-large` |
| Aggregate amount | `text-item-amount-large` | `color-accent` | |

- **The consumer provides:** the visual (card image or account icon) and every string already formatted. The aggregate's label follows the insight (total purchases, charge amount, refund).
- The visual's size (83 × 51) is a component constant, not a token.
- Figma: `Account tile`.
