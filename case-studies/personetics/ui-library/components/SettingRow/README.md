# Setting row

One saving setting with an on/off switch, in Pocket money setup (step 2). The Category row (Watched) card with a Toggle.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Card | `radius-item-large`, `shadow-item` | `color-surface-item` | padding `space-group-large`; icon → text → toggle `space-group-large` |
| Icon box | 43 × 43, `radius-item-small` (as Category row) | `color-surface-Rusted`, icon `color-accent` (Hadar, 16 Dec; was `color-light-blue`) | |
| Title | `text-item-title` | `color-text-primary-black` | title → meta `space-item-xlarge` |
| Meta | `text-item-meta`, wraps | `color-text-semi-black` | |
| Toggle | Toggle | | |

- Height follows the text (not fixed like Category row's 120).
- The icon follows the title: Set and forget, Loose cents and Spending watch bonus each have their own (Hadar, 16 Dec). Pass `icon` to use another; a setting without one shows Groceries as a placeholder.
- Figma: `Setting row` 482:3238 (Title, Meta; Toggle exposed).
