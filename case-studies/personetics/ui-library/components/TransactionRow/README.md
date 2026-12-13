# Transaction row

One transaction in a list: merchant logo, payment date, merchant name, paying account and amount.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Row | fixed height (the full row's height as built, 90.5), width fills; content centred vertically | `color-surface-item`, `radius-item-large`, `shadow-item` | padding, and logo → details → amount: `space-group-small` |
| Payment date | `text-item-meta` | `color-accent` | date ↔ merchant group: `space-item-large` |
| Merchant name | `text-item-title` | `color-text-primary-black` | merchant ↔ account: `space-item-medium` (4, Hadar 4 Dec; was 2) |
| Payment account | `text-item-meta` | `color-text-semi-black` (was muted; Figma 30 Nov) | |
| Amount | `text-item-amount-large` | `color-text-primary-black` | right-aligned |

- **Date on/off** (`showDate`, default on). Off for month summaries on a category page: month (name line) · how it compared (account line) · total (amount), e.g. "October · 20% above your average · $420" (30 Nov).
- **The consumer provides:** the logo image and every string already formatted (date, masked account, amount with currency).
- The logo's side (51) is a component constant, `--transaction-row-logo-size`, not a spacing token.
- **Fixed height** (Hadar, 4 Dec): every row in every list is the same height, a component constant, `--transaction-row-height`. Hiding the logo or the date never changes it; what's left centres vertically. The value is the full row (logo + date) as built, 90.5; Figma's is 88 (auto layout: padding 16, gap 16, left-centre). Consistency matters, not the 2.5px.
- **Category page:** the month rows sit as plain rows, no Transaction table title (Hadar, 4 Dec).
- Figma: `Transaction table/Transaction row`.
