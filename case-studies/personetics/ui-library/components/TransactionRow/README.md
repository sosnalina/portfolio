# Transaction row

One transaction in a list: merchant logo, payment date, merchant name, paying account and amount.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Row | – | `color-surface-item`, `radius-item-large`, `shadow-item` | padding, and logo → details → amount: `space-group-small` |
| Payment date | `text-item-meta` | `color-accent` | date ↔ merchant group: `space-item-large` |
| Merchant name | `text-item-title` | `color-text-primary-black` | merchant ↔ account: `space-item-small` |
| Payment account | `text-item-meta` | `color-text-semi-black` (was muted; Figma 30 Nov) | |
| Amount | `text-item-amount-large` | `color-text-primary-black` | right-aligned |

- **Date on/off** (`showDate`, default on). Off for month summaries on a category page: month (name line) · how it compared (account line) · total (amount), e.g. "October · 20% above your average · $420" (30 Nov).
- **The consumer provides:** the logo image and every string already formatted (date, masked account, amount with currency).
- The logo's side (51) is a component constant, `--transaction-row-logo-size`, not a spacing token.
- Figma: `Transaction table/Transaction row`.
