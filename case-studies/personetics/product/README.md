# Personetics product

The product inside the article: building blocks for its phone screens. Structure and behaviour only. No customer's data lives here.

| Folder | Holds |
|---|---|
| `screens/` | One file per screen: `screen(data, options)` returns a DOM element, 428 × 926. It shows what it is given, reports taps through `options`, and never loads anything, knows who the customer is, or decides where a tap leads |
| `flows/` | Which screen a tap leads to, inside one phone box. `dashboards.js` (`dashboardFlow`, `spendingWatchFlow`), `saving-goal-setup.js`, `pocket-money-setup.js` |
| `content/` | `sample.json`: placeholder content, the shape of a content set. `anatomy-draft.json`: a draft for Look ahead in Anatomy |

Styles the library doesn't have: `css/widgets/personetics/product/`. Images: `assets/personetics/product/`. Components, tokens and motion come from `../ui-library`.

The product runs inside its own document (an iframe), like the library: the library's tokens and classes are global and would collide with the article's. One exception: the Architecture scene opens the four dashboards inside the article itself (`js/personetics/architecture/dashboards.js`). It loads the library after the page and undoes the article's reset there, and the names were checked against the article's: none collide.

## Content sets

A content set is one moment of the app: every screen that can be reached from the phone at that moment, not only the one being shown. The reader can wander off, so everything there has to agree. Its keys are the screens' names, as in `sample.json`.

A screen doesn't know where its set came from. Two sources are expected (Hadar, 30 Dec):

- **Dana's story** gets data rules of its own, built when the story is settled: one list of transactions over several months, and for each stop a date. Amounts, charts and lists are computed from it, headlines are written per stop. The result is a content set per stop.
- **Anatomy** shows a small piece of the product with fixed content, written by hand. It doesn't have to be Dana.

Text and amounts never go into `screens/` or `flows/`. What stays in code: the rules that format an amount, a date or a percent, and the names of categories and trackers, which are also their keys in the library.

## Using it

The page loads, in this order: Figtree 300 to 800, Inter 400 and 500 (the push), `ui-library/tokens.css`, `ui-library/components/bundle.css`, the files in `css/widgets/personetics/product/`, and `ui-library/components/bundle.js` as a classic script. The phone box is 428 × 926, `position: relative`, `overflow: hidden`, corners `radius-screen`.

```js
import { dashboardFlow } from "/case-studies/personetics/product/flows/dashboards.js";
dashboardFlow(phone, contentSet);                       // the main dashboard and everything behind it
phone.append(savingGoalSetupFlow(phone, contentSet["saving-goal-setup"], { onLeave, onDone }).open());
```

- `{ interactive: false }` on a screen makes it a still picture (Anatomy).
- Two copies on one page don't share anything: no ids, no global state.

## Not here yet

- The logos of Dana's merchants: a row takes its own `logoSrc`.
- The way into the two setups, and what the dashboard shows after Done. Both belong to the story.
- A watch set in Spending watch doesn't change its tile on the main dashboard yet.

These screens replace the artboard and `../screens/` of 8 Dec (Hadar, 30 Dec). Both are in the history, last at 2b07a94.
