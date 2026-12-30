# Personetics UI library — repo copy — DONE 2ec599b

> 30 Dec 2026 (Hadar): the artboard and `case-studies/personetics/screens/` specced below (stages 2 to 4) are replaced by `case-studies/personetics/product/`. Its README is the reference. The library copy is version `1798618515-2d23`.

The Personetics UI component library (tokens, components, READMEs, previews, assets) lives in the repo as an unchanged copy of the approved library. The library is the source of truth for how every Personetics component looks, behaves and is used (Hadar, 4 Dec 2026). Figma is no longer used for it.

## Sources
| Element | Source |
|---|---|
| Library files (111) | Artifact "Personetics UI", https://claude.ai/artifact/Nm6irjPsi2PPe7pEvTGcDN, version `1796365059-6d96`, folder `project/` plus its 9 uploaded assets |
| Handoff copy | `~/Developer/personetics-ui-handoff/personetics-ui/` (outside the repo), with `MANIFEST.sha256` beside it |
| Preview host | Build new, specified below |

## Unresolved — do not build
- (none)

## Where it lives
`case-studies/personetics/ui-library/` — the whole library, same folder layout as the handoff copy.

Rules:
- **Verbatim.** Files in `ui-library/` are never edited by hand. They change only by a new copy from the library artifact, checked against a new manifest. They are exempt from the CLAUDE.md token rules (raw hex, px and font names inside them are correct), like the Bill Pay mock exemption.
- **Isolated.** The library's tokens and classes are global (`:root`, `.text-*`) and would collide with the article's `css/tokens.css`. So nothing from `ui-library/` is ever linked from an article page, article CSS or `_includes/`. It is loaded only inside its own documents (iframes), the same way `cockpit-widget.html` is for Bill Pay.
- **Three consumers, later:** the V1 intro (teasers, inbox, insights), the Anatomy section and Dana's story (section 06) each load screens from this one library into their own frame. Not part of this stage.

## Preview host (build new)
`case-studies/personetics/ui-library-preview.html` — a dev page that renders any component's library preview, so the copy can be checked in the browser. Not linked from the site.

- `?c=<ComponentName>` (folder name under `ui-library/components/`): renders that component's `preview.html`.
- No parameter: a plain list of links, one per component folder that has a `preview.html` (47), each linking to `?c=<name>`.
- Rendering: one `<iframe>` whose `srcdoc` is, in order: `<link>` to Figtree (`https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap`, the URL the previews use; the library README sets Figtree throughout, and 10 previews don't load it themselves), `<link>` to `ui-library/tokens.css`, `<link>` to `ui-library/components/bundle.css`, `<script>` loading `ui-library/components/bundle.js`, then the preview file's text. All paths absolute from the site root.
- Asset URLs: previews refer to images as `/_blob/<id>` (the artifact's asset store). Before injecting, replace each `/_blob/<id>` with `/case-studies/personetics/ui-library/assets/<group>/<name>`, looked up in `ui-library/design-system.json` → `assetGroups.<group>.files.<name>.blob`. The preview files themselves stay unchanged.
- Iframe height: the number in the preview's `@dsCard ... height=N` comment when present; otherwise the content's scroll height after load. Width 100%. No other styling; this is a dev page.
- Vanilla JS only, no libraries.

## Eleventy
Add passthrough copies for `case-studies/personetics/ui-library` and `case-studies/personetics/ui-library-preview.html` in `.eleventy.js`. Nothing else in the config changes.

## Stage 2 — Spending watch artboard

A dev page with the four Spending watch screens side by side, built from the Personetics UI library and fully working, so Hadar can judge the screens and the flow in the browser. Stage 2 of the section 06 build plan (stage 1, above, DONE 2ec599b).

### Sources
| Element | Source |
|---|---|
| Every component, its look, states and behaviour | `case-studies/personetics/ui-library/` (verbatim copy). Component READMEs under `components/<Name>/README.md` |
| Which components make each screen, their state, where each tap leads | `case-studies/personetics/ui-library/README.md`, section "Screens and flows" |
| Content on the screens | Hadar's screenshot of the four screens (4 Dec), written out in words under "Content" below |
| Slider range, step, Off threshold | Placeholders, agreed with Hadar 4 Dec (below) |
| Toast | Build new: placeholder, Material Design 3 snackbar pattern (below) |
| Notes and counter | Hadar, 4 Dec (below) |
| Page host, frame | Same mechanism as `case-studies/personetics/ui-library-preview.html` |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything in this spec conflicts with a component's README, the library README or the library's code, the library wins. STOP and report. Do not redesign, flatten or substitute your own markup.

### Rules
- **The library is read-only.** Nothing under `ui-library/` is edited. Screens are built only by calling the `window.PersoneticsUI` builders. Interaction is done in the screen layer: listen on the elements the builders return, and re-render with new props. If a screen needs something a builder can't produce through its props, STOP and report.
- **Isolated.** The artboard page loads the library itself (fonts, `tokens.css`, `components/bundle.css`, `components/bundle.js`), the same way the preview host's iframe does. Nothing from the article (`css/`, `_includes/`, article tokens) is loaded on it, and nothing from it is linked from an article.
- **Screens are built once, reused later.** One file per screen, each a function that takes the shared state and returns the screen element. The section 06 shell will import the same files later.
- **No motion.** Every change is instant.

### Files
| File | What |
|---|---|
| `case-studies/personetics/artboard.html` | The board: notes, counter, the four screens. Not linked from the site |
| `case-studies/personetics/screens/spending-watch.js` | Screen 1 |
| `case-studies/personetics/screens/category-page.js` | Screens 2 and 3 (one page, two states) |
| `case-studies/personetics/screens/manage-your-spending.js` | Screen 4 |
| `case-studies/personetics/screens/state.js` | Shared state and navigation |
| `case-studies/personetics/screens/data.json` | All content (below). No text or number is written in the screen files |
| `.eleventy.js` | Add passthrough copies for `artboard.html` and `screens/`. Nothing else changes |

Asset URLs: resolve `/_blob/<id>` to `ui-library/assets/<group>/<name>` the same way the preview host does.

### The board
- Four phones in one row, left to right: Spending watch, Category page (not set), Category page (set), Manage your spending. Each phone is the library's Page (428 × 926). The row scrolls sideways if the window is narrower. Board background plain grey; no other styling.
- **A note below each phone** (Hadar, 5 Dec; was above), outside it, in plain dev text: the screen's name, then a list of what on it is placeholder or unfinished (taken from "Placeholders" below). Nothing is ever marked on the screen itself: no red, no badges, no outlines for this purpose (Hadar, 4 Dec: marks on the screen get in the way of judging the design).
- **Counter** at the top of the board: total number of note items.
- **Focus:** when a tap leads to another screen, the board scrolls that phone into view and gives it a plain 2px outline around the phone (outside it). The outline moves with the next jump.

### State and navigation
- **One shared state** for the whole board: for each category, watched or not, and its amount. All four screens read it, so a save on Manage your spending shows on the dashboard and on the Category pages.
- The two Category page phones are the same page. Each shows one category; its state follows that category (library README). Phone 2 starts on Transportation (not set), phone 3 starts on Groceries (set).
- Where each tap leads: as in "Screens and flows". On the board:
  - A screen that leads to the Category page goes to phone 2 if the category is not watched, phone 3 if it is, switched to that category.
  - Manage your spending opens on the category it was opened from. Cancel returns to the phone it came from, unchanged. "Set at…" saves the amount, marks the category watched, goes to phone 3 on that category, and shows the toast there.
  - Back on a Category page goes to phone 1.
- Taps with nowhere to go yet do nothing: the Tracker insight box arrow (open in the library), the Back button on the dashboard, the Nav.

### Inside a screen
- The dashboard and the Category page scroll inside the phone, behind the Nav / Button / Floating (Page README). Nav hide-on-scroll is motion: not built.
- The Category tag row scrolls sideways inside the phone (Hadar, 4 Dec). Tags switch the category in place (Category page). On Manage your spending they are Locked.
- **Amount slider:** drag only. Usual = the category's "Avg. normal spend". Range $0 to 2 × usual, step $10. Zone Off below a quarter of usual. The tooltip, the zone, the Budget setup card's feedback and the button label ("Set at $[amount]/Monthly") follow the drag live. Placeholders (Hadar, 4 Dec), listed in the note.
- Notify: a real Toggle.
- The Spending chart is not interactive (its README).

### Toast (placeholder)
Build new, vanilla, no package. Material Design 3 snackbar: one line of text, inside the phone, above its bottom control, `space-group-small` from the sides, dark surface, light text, shows for 4 s then disappears. Instant in and out. Text: "[Category] watch set". Hadar designs the real one later.

### Content (`data.json`)
From Hadar's screenshot (4 Dec). Figures per category: Pre-flight answers, item 6.

**Spending watch (phone 1).** Header: back + "Spending watch". Tracker insight box: header "Dining is your second biggest spending. We can watch it too", body "Set your dining spending watch", arrow on; visual: the spending bar with Groceries (watched) and Dining (not watched) labels. Category list title "Top spending categories". Rows: Groceries, watched, $800, meta "$180 left • $40 per week"; Dining, not watched, "Normally around $300"; Transportation, not watched, "Normally around $600". Bottom: Nav.

**Category page, not set (phone 2), Transportation.** Header: back + "Spending watch". Tags: Transportation (selected), Groceries, Dining. Spending chart in its not-set set-up, 6 months. Data blocks: $745.00 "Avg. highest spend", $600.00 "Avg. normal spend". Month rows: September "20% above your average" $567.00; August "Over your usual early on" $1.00; July "Right at your usual" $1.00; June "Under your usual" $1.00. Button / Floating, Filled: "Set Transportation watch".

**Category page, set (phone 3), Groceries.** Same header and tags, Groceries selected. Spending chart in its category-page set-up. Data blocks: $800.00 "Planned spend", $35.56 "Avg. freed up". Transactions: Netflix, Visa gold ****1234, $1.00, four rows, date and logo off. Button / Floating, Outline: "Update Groceries".

**Manage your spending (phone 4).** Header: "Manage your spending", "cancel". Tags Locked. Spending chart and Data blocks follow the SpendingChart README for the mode: "New budget" when the category is not watched, "Edit a budget" (Planned + Normal, "Planned spend · Avg. normal spend") when it is. Budget setup card: slider start per Pre-flight answers, item 15 (Transportation: $600); Normal feedback title "Fits your normal", body "Mid-month may be tight. Hold big buys till after the 26th"; Off feedback title "Too tight to hold" (library placeholder), body "Placeholder feedback for an amount below a quarter of your usual"; Notify row "Notify when something is off track", on. Button: "Set at $[amount]/Monthly", following the slider.

All UI copy: no period at the end of a line.

### Placeholders (go in the notes)
- Phone 1: all amounts and the Transportation row's meta; Tracker insight box copy not final.
- Phone 2: all amounts and chart values; the month rows; the table title.
- Phone 3: all amounts and chart values; the transaction rows.
- Phone 4: all amounts; slider range, step and Off threshold; Off feedback copy; "Fits your normal" body; copy for amounts above usual not written.
- Toast: placeholder design and text.

### Pre-flight answers (4 Dec, stage 2 pre-flight, items 1–16)
These settle the pre-flight list. Where a line above disagrees, this section wins.

**Library gaps, done in the screen layer (allowed for these items only, each listed in its phone's note as "done outside the library"):**
1. Locked tags: apply the CategoryTag README's Locked rule in the screen layer: every tag but the selected one at 50% opacity and `pointer-events: none`.
2. Tag row: a plain flex row in the screen layer, `space-group-small` between tags (the gap the CategoryTag preview uses), scrolls sideways (Hadar, 4 Dec; supersedes the README's open line).
4. Transaction rows on both Category page states: date off, and remove the logo element the builder returns (the library has no logo-off prop yet).
5. Tracker insight box visual on phone 1: not built. Pass an empty placeholder of the visual's size, no fill, no text. Note: "Story visual, not built".

**Content (all placeholders, all in the notes):**
6. Each category has its own figures in `data.json`. "Avg. normal spend" = the "Normally around" amount on phone 1 (Transportation $600, Dining $300). Groceries: normal $760. "Avg. highest spend" = normal × 1.24, rounded to the dollar. Six months per chart, labels Jun Jul Aug Sep Oct Nov. Bar values for Transportation: 540, 610, 745, 567, 590, 620; other categories scale these by their normal / 600. Phone 3 (Groceries, set at $800): Planned spend $800.00, Avg. freed up $35.56.
7. Phone 1 Groceries progress: $620 spent of $800 (matches "$180 left").
8. After a save: the row on phone 1 becomes watched with the saved amount, $0 spent, progress empty, meta "$[amount] left • $[amount ÷ 4, to the dollar] per week". Phone 3 for that category: Planned spend = the saved amount, Avg. freed up $0.00, the same four Netflix rows.
9. Transaction table titles: phone 3 "Recent charges:" (the library's title for past transactions). Phone 2 "Your past months" (placeholder).
10. Data block icons: off on every screen.
11. Page spacing (library Page README, artifact version `1796383979-f95f`, added 4 Dec; the repo copy gets it at the next recopy): the page is one vertical stack, every part, header and content groups alike, `space-group-large` apart; padding `space-group-large` on the sides and bottom, 0 on top. Not a placeholder, not in the notes.
12. Toast: surface `color-text-primary-black`, text `color-surface-item` in `text-item-title`, corners `radius-item-large`, padding `space-group-small`.
13. Covered by 6: Dining's Category page and slider use its own $300.

**Decisions:**
14. Phone 4 starts on Transportation, opened from phone 2.
15. Slider start: a not-watched category starts at its usual; a watched one at its saved amount.
16. Amounts above usual stay Zone Normal (BudgetSetupCard README); feedback title "Fits your normal", body "Placeholder feedback for an amount above your usual".


### Library update 1 (4 Dec, after the stage 2 build)
Source: library artifact version `1796384552-0726`. Handoff copy: `~/Developer/personetics-ui-handoff/update-2026-12-04/` (6 files, `MANIFEST.sha256` beside them, paths relative to `ui-library/`).
- **Data block:** new prop `amountColor: "accent" | "red"` (default accent). On the artboard, "Avg. highest spend" and "Planned spend" pass `"red"`; every other block stays accent.
- **Page README:** the page-spacing line (Pre-flight answers, item 11). No Page code changes: the body's `space-group-large` top padding under the status bar is the same 24 as Figma's gap after the status bar.

### Stage 2 — open after first look (4 Dec)
- Tag row shows a visible scrollbar (Hadar). Fix: the row keeps scrolling sideways, no scrollbar shown. Not built yet. **Moved to Fix round 1, B.**
- Manage your spending: the Planned line and "Planned spend" follow the slider while dragging (Claude Code's decision). Hadar to decide. **Resolved (Hadar, 4 Dec): see Fix round 1, A.**
- Hadar's full visual review of the artboard: not done yet.

#### Fix round 1 (Hadar, 4 Dec)

**A. Manage your spending — chart** (`manage-your-spending.js` and whatever it calls)
Decision (Hadar, 4 Dec; now in the library artifact's Spending chart README, version `1796408631-dbcd`; the repo library copy is older and still says otherwise — this section wins until the next library copy):
- The Spending chart on Manage your spending always renders the "Not set" variant: plain grey bars (Chart / Month, Freed up off), each month at its own spend; two dotted lines: Highest (red, avg. highest spend) and Normal (color-accent, avg. normal spend).
- No Planned line. No Freed up hatch. This applies whether the budget is set or not.
- The Data blocks below the chart: Avg. highest spend (red) · Avg. normal spend (accent), same values as the two lines.
- Dragging the Amount slider changes nothing in the chart or the data blocks: no line moves, no bar rescales. The chart's scale is fixed from the months and the two averages only; the slider value is never an input to the chart.
- The slider itself, its tooltip and the Budget setup card feedback keep working as now.
- Do not change the Category page (set or not set). Its Freed up hatch stays as built for now; Hadar is deciding it separately.

**B. Scrollbars inside the phones**
- Hide every visible scrollbar inside the phone screens on the artboard (the tag row and any other scroller), in all four phones. Scrolling itself keeps working (trackpad, wheel, drag).
- Use `scrollbar-width: none` plus `::-webkit-scrollbar { display: none }` scoped to the artboard screens' scroll containers. Do not edit the library copy files.

**C. Tag row edges (all four phones)**
Source: Hadar's screenshots, 4 Dec. Built: the tag row is clipped at the page's inner side padding, giving a hard cut inside the screen. Wanted: the row runs edge to edge of the phone screen. Its scroll container has no side padding and no side margin of its own beyond the screen; the first tag's left edge sits at the page's normal side padding (same value the rest of the page content uses), and the same inset follows the last tag; tags that scroll out are clipped by the screen's own edge, left and right. Achieve this inside the screen code (e.g. negative side margin on the scroller equal to the page side padding, with matching inner padding). Do not edit the library copy files.

**D. Investigation (report only, no changes)**
Symptom (Hadar, 4 Dec): on the artboard, fonts look the wrong weight (e.g. tag labels like "Transportation" look bold/heavy), spacing is off, Transaction rows are the wrong height, and Data blocks look wrong. The same components look correct in `case-studies/personetics/ui-library-preview.html` on localhost.
Known prior case in this project: fonts were not loaded properly and the browser fell back to random/synthesized weights. Check that first, then check everything else; do not stop at the first finding.
Compare the artboard page against the preview page for:
1. Fonts: which `@font-face` rules apply on each page, whether every font file loads (network status, no 404), the computed font-family and font-weight on a tag label, a Transaction row title and amount, and a Data block amount. Report whether any weight is synthesized or a fallback family is used.
2. Stylesheets: the full list of CSS files loaded on each page, in order. Flag any site or article CSS (tokens, base, reset, typography) loaded on the artboard but not on the preview, and any rule from it that wins on those elements.
3. Box: computed height, padding and line-height of one Transaction row on each page.
Measure inside the page, not from screenshots. Report findings only. No fix proposed, no code changed for D.

#### Fix round 2 (Hadar, 4 Dec)

**E. Library update into the repo** (copy only; never edit library files by hand)
Source folder: `~/Developer/personetics-ui-handoff/update-2026-12-04b/` (library artifact version `1796409771-0af0`). It holds 3 files and `MANIFEST.sha256`.
1. Verify the source: in that folder run `shasum -a 256 -c MANIFEST.sha256`. All 3 must be OK, otherwise STOP.
2. Copy each file, unchanged, to the same relative path under `case-studies/personetics/ui-library/`: `components/SpendingChart/README.md`, `components/TransactionRow/README.md`, `components/bundle.css`.
3. Verify the copies: from `case-studies/personetics/ui-library/` run `shasum -a 256 -c ~/Developer/personetics-ui-handoff/update-2026-12-04b/MANIFEST.sha256`. All 3 must be OK.
4. Full check against the whole library: `shasum -a 256 -c ~/Developer/personetics-ui-handoff/update-2026-12-04b/library-manifest-0af0.txt` from the same folder. Expect 102 OK. Report any that are not.

What this brings (Hadar, 4 Dec): Transaction row now has a fixed height (`--transaction-row-height: 90.5px`, the full row with logo and date); hiding the logo or the date never changes the height, and the remaining content centres vertically. Every Transaction row on every screen of the artboard must be the same height. Check this and report the measured row height on each screen that shows rows.

**F. Category page — no title above the rows** (`category-page.js`)
Decision (Hadar, 4 Dec; library TransactionRow README, "Category page"): on the Category page, both set and not set, the rows sit as plain Transaction rows with no title above them. Remove the "Recent charges:" title (set) and the "Your past months" title (not set). The rows keep the table's row-to-row gap (`space-group-small`).
If the library's TransactionTable can't render without its title, render the TransactionRow items in a plain stack with that gap inside the screen code. Do not edit library files. Leave `transactionsTitle` and `monthRowsTitle` in `data.json` in place and report them as unused.

**G. Placeholder averages** (`data.json`)
Decision (Hadar, 4 Dec): the "highest" line currently sits on the tallest bar (Transportation highest 744 vs Aug 745), which reads as clipped. Lower the placeholder averages so they read as averages. Rule: highest = the mean of the category's two highest months, rounded; normal = the mean of its other four months, rounded.
**Superseded (Hadar, 4 Dec, after pre-flight): highest only, normal unchanged.** "normal" also drives the phone 1 "Normally around" copy, the slider start, range and Off threshold, so every "normal" stays as it is (Transportation 600, Groceries 760, Dining 300). Only "highest" changes. Set exactly:
- Transportation: highest 683
- Groceries: highest 865
- Dining: highest 342

"highest" is read only by the Spending chart's red line and the red Data block ("Avg. highest spend"). Change only these three numbers. Do not change normal, months, planned, spent, freedUp or any copy. These remain placeholders (the real values come from Dana's data later).

**Clipping check (report only):** on Manage your spending, for each of the three categories: the six bar values, the two line values, the chart's top value (the scale's maximum), and whether any bar, line or hatch is clipped by its container (overflow). No change for this step.

#### Fix round 3 (4 Dec)

1. Library update: copy `update-2026-12-04c` (library artifact version `1796414367-7d3c`) into `ui-library/`, check 102/102 against `library-manifest-7d3c.txt`. Library update cd45 (Hadar, 4 Dec): dividers (Budget setup card, Data blocks) color-text-muted at 60%.
2. Font loading: make sure Figtree weights 400, 500, 600 and 700 all load on the artboard and the ui-library preview page.
3. Category row, Not watched: Library update 96a3 (Hadar, 4 Dec): Not watched row has no shadow, border only; with the shadow it read as filled.
4. Remove the stale "The table title" line from the note beside the second phone.

#### Fix round 4 (Hadar, 5 Dec) — DONE 41da069

1. Notes go below the phones. Built: each column is name, note list, phone, so a longer note pushes its phone down and the phones start at different heights. Wanted: each column is phone, then name, then note list. The top edges of all four phones sit on one line. Change only the order in `artboard.html` (`col.append`) and any spacing needed so the name sits clear of the phone. Nothing inside the phones changes.

## Stage 3, gate A — Flow phone (Hadar, 5 Dec) — DONE a1719a3

One more phone on the artboard that plays the Spending watch flow end to end (setting a budget), with the screens swapping inside it. It exists so screen-to-screen transitions can be built and judged later (gate C) before the section 06 shell. Tied to this flow only. No motion in this gate.

### Sources
| Element | Source |
|---|---|
| The screens, their content, state and navigation | Existing `screens/*.js` and `screens/state.js`, unchanged. Duplicate nothing, call the same functions |
| Phone size, frame, toast, slider drag | Existing board phones in `artboard.html`: same `board__phone` box, same `toast()` mechanism, same `attachSliderDrag()` |
| Placement, divider | Hadar, 5 Dec: left of the row, separated by a line |
| Shared state, board follows | Claude's call, 5 Dec (below) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or the existing screen files, they win. STOP and report. Do not redesign.

### Layout
- The flow phone sits left of the board row, outside it. Then a vertical line, then the row. Gaps on both sides of the line: `space-group-xlarge`.
- Line: 1px, `color-text-muted` at 60% (the library's divider), full height of the phone.
- The row keeps scrolling sideways on its own; the flow phone and the line stay where they are.
- The flow phone's top edge sits on the same line as the board phones' top edges.
- Below it, like the board columns: a name, "Spending watch flow". No note list. It does not add to the counter.

### Behaviour
- Change only `artboard.html`. `screens/*.js`, `state.js` and `ui-library/` are not edited. If the flow phone can't be built without editing them, STOP and report.
- **One state.** The flow phone uses the same state and actions as the board. It shows one screen at a time, one of the board's screen ids 1–4, and starts on 1 (Spending watch).
- The host connected to `state.js` serves both:
  - `render(ids)`: re-render those board phones as now, and the flow phone too if its current screen is in `ids`. Keep its scroll positions the same way.
  - `focus(id)`: as now on the board (outline + scroll the row), and the flow phone switches to screen `id`.
  - `toast(id, text)`: shows in the flow phone when it is on screen `id`, and on the board phone as now.
- So a tap in either place moves both: the flow phone swaps screens, and the board outlines and scrolls to the same screen.
- The slider works inside the flow phone: call `attachSliderDrag()` on it too.
- Taps with nowhere to go stay dead, as on the board.

### Done
Hadar walks the flow in the flow phone: dashboard → category (set or not set) → Manage your spending → Set at… (toast) or Cancel → Back. Every tap lands on the right screen, the board follows, and nothing on the board phones breaks. Out of scope: motion, the real toast, new screens, the Freed up hatch.


## Stage 2, fix round 5 (Hadar, 5 Dec) — DONE 11578ec

### Sources
| Element | Source |
|---|---|
| Nav bar on the button line, Spending chart scale, black slider line, tag letter spacing | Library artifact version `1796454425-b48d` (Nav, SpendingChart, CategoryTag READMEs, `bundle.js`, `bundle.css`, `tokens.json`, `tokens.css`). Handoff copy: `~/Developer/personetics-ui-handoff/update-2026-12-05/` (9 files, `MANIFEST.sha256`, `library-manifest-b48d.txt`) |
| Tag row: selected tag first | Library CategoryTag README, Behaviour (Hadar, 5 Dec) |
| Month rows: one per chart month | Library README, Screens and flows, Category page (Hadar, 5 Dec) |
| Black line value | The slider's current amount on phone 4 |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign.

### 1. Library update (copy only; never edit library files by hand)
1. In `~/Developer/personetics-ui-handoff/update-2026-12-05/` run `shasum -a 256 -c MANIFEST.sha256`. All 9 must be OK, otherwise STOP.
2. Copy each of the 9 files, unchanged, to the same relative path under `case-studies/personetics/ui-library/`.
3. From `case-studies/personetics/ui-library/` run `shasum -a 256 -c ~/Developer/personetics-ui-handoff/update-2026-12-05/MANIFEST.sha256`: 9 OK.
4. From the same folder run `shasum -a 256 -c ~/Developer/personetics-ui-handoff/update-2026-12-05/library-manifest-b48d.txt`: expect 102 OK.

The Nav lift, the chart scale (baseline above 0) and the tag letter spacing arrive with the copy. Nothing to build for them.

### 2. Black line on Manage your spending (phone 4)
Pass `amount` to its `SpendingChart`: the slider's current amount, the same value the tooltip shows. It follows the drag live. Phone 4 only.

### 3. Tag row: selected tag first (`tagRow`, all screens that use it)
- After the row is in the page, set its horizontal scroll so the selected tag's left edge sits at the page's side padding, lined up with the Back button's left edge.
- Every tag, the last one too, can reach that place: the row ends with enough empty space (e.g. a spacer after the last tag, sized from the row's width and the last tag's width).
- On every render: page load, a tag tap (the new tag moves there), and Manage your spending (Locked).
- Jump, no motion. Pre-flight answer 2 (flex row, gap, edge to edge, no scroll bar) stays as it is.

### 4. Month rows on phone 2 (Category page, not set)
- One row per chart month, 6, newest first: November, October, September, August, July, June. So the page scrolls behind the floating button.
- Amount: that category's value for that month, the same number as its bar. The rows follow the category on a tag switch.
- The line under each month: the existing text in `data.json` for September to June, unchanged. November and October: placeholder text, as long as the longest existing line, listed in phone 2's note.

### Done
Hadar checks on the artboard: the Nav bar on phone 1 sits on the same top line as the bottom button on phones 2 to 4; tag letters slightly apart; chart bars clearly different heights, month names under them; on phone 4 the black line moves with the slider; phone 2 has six month rows and scrolls behind its button; a tag tap moves the new tag to first place, lined up with Back. Out of scope: motion (gate B), the Freed up hatch, real copy.

## Stage 2, fix round 6 (Hadar, 6 Dec) — DONE 11578ec

Builds on fix round 5, which is built and not committed yet. Both are QA'd and committed together.

### Sources
| Element | Source |
|---|---|
| No Category tags on the Category page and Manage your spending; titles; buttons; chart 220 tall | Library README "Screens and flows" and SpendingChart README, artifact version `1796547876-2f95` (Hadar, 6 Dec). Mirrored in the Story 1 content doc. Figma `5236h2a4WjPQrrlsatu4Oc` matches |
| Chart top padding 16 | Library `bundle.js` / `bundle.css`, same version. Arrives with the copy |
| Handoff copy | `~/Developer/personetics-ui-handoff/update-2026-12-06/` (6 files, `MANIFEST.sha256`, `library-manifest-2f95.txt`) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign.

### 1. Library update (copy only; never edit library files by hand)
Same four steps as fix round 5, step 1, with the folder `update-2026-12-06`: 6 OK before the copy, 6 OK after, then `library-manifest-2f95.txt` from `case-studies/personetics/ui-library/`: expect 102 OK.

### 2. No tag row
- Category page (both states) and Manage your spending: no tag row. Remove it from both screens.
- Remove `tagRow`, `alignSelected` and anything only they use (e.g. a category-switch action, the `.screen-tag-row` rules and scroll-keeping in `artboard.html`). No dead code. Report what you removed.
- Notes: remove every "Tag row" and "Locked tags" line from the phone notes. Pre-flight answers 1 and 2 no longer apply.

### 3. Titles and buttons (`data.json`)
| Slot | Text |
|---|---|
| Category page title (both states) | `{category} spending`, e.g. "Transportation spending" |
| Manage your spending title | `{category} spending` (with cancel, as now) |
| Category page button, not set (Filled) | Set up spending watch |
| Category page button, set (Outline) | Edit spending watch |
| Manage your spending button | `Set at {amount}/month` (was `/Monthly`) |

The category name is the category as written in the tags today (Transportation, Groceries, Dining). Use the existing `fill()`.

### 4. Chart height
Category page (both states) and Manage your spending: `SpendingChart` with `height: 220` (month names included). The 16 top padding comes from the library.

### Done
Hadar checks on the artboard and the flow phone: no tags on phones 2 to 4; titles "[Category] spending"; buttons "Set up spending watch" / "Edit spending watch" / "Set at $…/month"; the chart clearly taller, with room above the tallest bar or line; the flow still walks end to end. Out of scope: motion (gate B), the Freed up hatch, real copy.

## Stage 2, fix round 7 (Hadar, 6 Dec) — DONE 11578ec

Builds on fix rounds 5 and 6 (built, not committed).

### Sources
| Element | Source |
|---|---|
| Whole Category row is the tap target, both states | Library CategoryRow README, Behaviour, and README "Screens and flows", Spending watch row; artifact version `1796548780-7e89` (Hadar, 6 Dec) |
| Handoff copy | `~/Developer/personetics-ui-handoff/update-2026-12-06b/` (2 files, `MANIFEST.sha256`) |
| Scroll symptom | Hadar, 6 Dec: in the browser only phone 2 (Category page, not set) scrolls; phone 1 (Spending watch) and phone 3 (Category page, set) do not |

### Unresolved — do not build
- Why phones 1 and 3 don't scroll: cause unknown. Step 3 below investigates only.

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign.

### 1. Library update (copy only)
In `update-2026-12-06b/`: `shasum -a 256 -c MANIFEST.sha256` → 2 OK, else STOP. Copy the 2 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/` run the same manifest: 2 OK.

### 2. Whole row opens the Category page (phone 1, and the flow phone)
A not-watched Category row responds to a tap anywhere on the row, as a watched row already does. The + stays visible. One tap = one navigation (a tap on the + must not fire twice).

### 3. Scroll: investigate only, no change
For phones 1, 2 and 3 on the board and for the flow phone on the same screens, report for the page's scroll container: its `clientHeight`, its `scrollHeight`, the natural height of the content inside it (sum of the children plus gaps and padding), and its computed `overflow-y`. Then report, without fixing, why phones 1 and 3 don't scroll: content shorter than the screen, or content taller but not scrollable (and what stops it). Consider the whole chain: Page body, Page content, the screen's stack, `artboard.html`.

### Done
Hadar taps anywhere on a not-watched row on phone 1 (and in the flow phone) and lands on the Category page, not set, on that category. The scroll report is read before any scroll fix is specced.

## Stage 2, fix round 8 (Hadar, 6 Dec) — DONE 11578ec

Builds on fix rounds 5 to 7 (built, not committed).

### Sources
| Element | Source |
|---|---|
| Scroll cause | Fix round 7, step 3 report: `.pui-page__content` (`flex: 1 1 auto; min-height: 0`) shrinks to what the body leaves, the stack overflows it, and the body's scroll area misses the overflow and the bottom clearance |
| Fix | Library `bundle.css` and Page README, artifact version `1796549756-3207`: on `floating` and `nav` pages, `.pui-page__content` is `flex: none` |
| Handoff copy | `~/Developer/personetics-ui-handoff/update-2026-12-06c/` (2 files, `MANIFEST.sha256`, `library-manifest-3207.txt`) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign.

### 1. Library update (copy only)
In `update-2026-12-06c/`: `shasum -a 256 -c MANIFEST.sha256` → 2 OK, else STOP. Copy the 2 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/`: the same manifest → 2 OK, then `library-manifest-3207.txt` → 102 OK.

### 2. Check, no other change
Nothing in the screens or `artboard.html` changes. Measure again as in fix round 7, step 3, for phones 1 to 3 and the flow phone: `clientHeight`, `scrollHeight`. Expected: `scrollHeight` > `clientHeight` on phones 1, 2 and 3, and at the end of the scroll the last row sits fully above the Nav (phone 1) or the floating button (phones 2 and 3). Manage your spending (phone 4, bottom button, doesn't scroll) is unchanged. If any of this fails, STOP and report; do not fix in the screen layer.

### Done
Hadar scrolls phones 1, 2 and 3 (and the flow phone on those screens) to the end, and the last row is fully visible above the bottom control.

## Stage 2, fix round 9 (Hadar, 6 Dec) — DONE 8c4f16f

Spending chart colour logic: one meaning per colour on every budget screen. Red = Avg. highest spend, blue (accent) = Avg. lowest spend. "Avg. normal spend" is renamed "Avg. lowest spend". The customer's budget is her normal and sits between the two lines.

### Sources
| Element | Source |
|---|---|
| Lines (100%, white halo), Freed up hatch (semi-black, 1.5), `normal` → `lowest`, Set state = both lines + Freed up up to the budget (no Planned line, no `budget` prop), Data block `amountColor: "black"` | Library artifact version `1796552232-32a4`: `bundle.js`, `bundle.css`, `index.d.ts`, SpendingChart, ChartMonth and DataBlock READMEs, main README, `tokens.json` (usage notes only), `design-system.json`. Figma `5236h2a4WjPQrrlsatu4Oc` matches (Category page – set 409:19750; viewing copy 581:4056) |
| Which marks and data blocks each screen shows | Library SpendingChart README, table "Which marks each screen shows" (Hadar, 6 Dec) |
| Handoff copy | `~/Developer/personetics-ui-handoff/update-2026-12-06d/` (10 files, `MANIFEST.sha256`, `library-manifest-32a4.txt`) |
| Avg. lowest spend values | Placeholder (Claude, 6 Dec): each category's lowest chart month. Transportation 540, Groceries 684, Dining 270. Listed in the notes |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign.

### 1. Library update (copy only; never edit library files by hand)
In `update-2026-12-06d/`: `shasum -a 256 -c MANIFEST.sha256` → 10 OK, else STOP. Copy the 10 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/`: the same manifest → 10 OK, then `library-manifest-32a4.txt` → 102 OK.

The halo, line opacity and hatch colour arrive with the copy. Nothing to build for them.

### 2. Data (`data.json`)
- Each category gets `"lowest"`: Transportation 540, Groceries 684, Dining 270. `normal` stays, used only for the dashboard row meta ("Normally around …").
- Labels:

| Key | Value |
|---|---|
| `categoryPage.blocksNotSet` | `["Avg. highest spend", "Avg. lowest spend"]` |
| `categoryPage.blocksSet` | `["Avg. highest spend", "Avg. lowest spend", "Freed since watching"]` |
| `manage.blocksNew` | `["Avg. highest spend", "Avg. lowest spend"]` |
| `manage.blocksEdit` | `["Avg. highest spend", "Avg. lowest spend", "Freed since watching"]` |

- Notes: add "Avg. lowest spend values (placeholder: the category's lowest month)" to the notes of phones 2, 3 and 4. The counter follows.

### 3. Screens
Every `SpendingChart` call drops `budget` and passes `lowest: c.lowest` (never `normal`). Blocks with `icon: false`, as now.

| Screen | Chart | Data blocks, left to right |
|---|---|---|
| Category page, not set (phone 2) | `highest`, `lowest` | Avg. highest spend (`red`) · Avg. lowest spend (accent) |
| Category page, set (phone 3) | `highest`, `lowest`, `planned: c.planned` (turns on Freed up; no line for it) | Avg. highest spend (`red`) · Avg. lowest spend (accent) · Freed since watching (`amountColor: "black"`, value `c.freedUp`) |
| Manage your spending, category not watched (first time) | `highest`, `lowest`, `amount` (slider) | `blocksNew`: same two as phone 2 |
| Manage your spending, category watched (editing) | `highest`, `lowest`, `amount`; **no `planned`** (no Freed up while the slider moves) | `blocksEdit`: same three as phone 3 |

- Manage picks first time / editing by `c.watched` (it changes only on "Set at…", as now).
- **Slider usual = halfway between Avg. highest and Avg. lowest** (Hadar, 6 Dec), rounded to the slider step ($10): Transportation 610, Groceries 770, Dining 310. Compute it in `state.js` from `highest` and `lowest`; don't store it. It replaces `normal` everywhere on Manage your spending: the start for a not-watched category (a watched one still starts at its saved amount), the range ($0 to 2 × usual), the Off threshold (below a quarter of usual) and the above / normal feedback. Replaces fix round 1's "Usual = Avg. normal spend" and pre-flight answer 15's "its usual".
- Update the header comments in `category-page.js` and `manage-your-spending.js` to match. Remove nothing else.

### Done
Hadar checks on the artboard and the flow phone: phone 3 shows the red and blue dotted lines on white halos, semi-black hatch on the months under the budget, no budget line, and three data blocks (red · blue · black "Freed since watching"); phone 2 and Manage (from a not-set category) show two blocks, "Avg. lowest spend" in blue; Manage opened with "Edit spending watch" shows three blocks and no hatch; the blue line sits below the usual; Manage on a not-set category opens with the slider halfway between the red and blue lines (Transportation $610). Out of scope: motion (gate B), real data and copy.

## Stage 2, fix round 10 (Hadar, 6 Dec) — DONE 8c4f16f

Builds on fix round 9 (built, not committed). Both are QA'd and committed together.

### Sources
| Element | Source |
|---|---|
| Freed up hatch drawn smooth | Hadar, 6 Dec: the diagonal lines look broken. Cause: a CSS repeating gradient with hard stops renders thin diagonal lines jagged. Fix in the library `bundle.css`, artifact version `1796553064-955a`: the hatch is an SVG pattern used as a mask over `color-text-semi-black` |
| Handoff copy | `~/Developer/personetics-ui-handoff/update-2026-12-06e/` (2 files, `MANIFEST.sha256`, `library-manifest-955a.txt`) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign.

### 1. Library update (copy only)
In `update-2026-12-06e/`: `shasum -a 256 -c MANIFEST.sha256` → 2 OK, else STOP. Copy the 2 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/`: the same manifest → 2 OK, then `library-manifest-955a.txt` → 102 OK.

### 2. No other change
Nothing in the screens or `artboard.html` changes.

### Done
Hadar looks at the hatch on phone 3: straight, even diagonal lines, nothing broken.

## Stage 3, gate B — transitions and slider feedback (Hadar, 6 Dec) (§1, §3, §4; §2 superseded by B2) — DONE caae178

Two things, one gate: (1) the approved transitions, ported into the flow phone and the board; (2) the 5-zone feedback under the slider on Manage your spending.

**Split (7 Dec).** Pre-flight (7 Dec) found the library can't carry the reference code yet: no two-mode Page, Button has no fill / label layers, Page header has no editing mode and sits inside the scroll, the chart can't hold the hatch and the Amount line together, helpers missing from the pasted code. So: **run §1, §3 and §4 now (the slider feedback)**. **§2 (transitions) waits** for a library update and its own spec section. Do not build §2 from this section.

Zone edges (placeholder): zone 1 = strictly below `lowest`, zone 5 = strictly above `highest`; each third includes its lower edge.

### Sources
| Element | Source |
|---|---|
| Library update | Library artifact version `1796638937-da15`. Handoff copy: `~/Developer/personetics-ui-handoff/update-2026-12-07/` (8 files, `MANIFEST.sha256`, `library-manifest-da15.txt`). Changed since 955a: main README (Screens and flows: the edit swap), Page, Page header, Button, Nav, Amount slider, Budget setup card READMEs, `design-system.json`. No code file changed |
| Every transition: values and code | The approved reference, pasted verbatim into the READMEs (artifact "Spending watch transitions" `1796553862-7a01`, proposal B). `anim()`, drill-down `push()`/`pop()`, `hideOnScroll()` and its CSS: `ui-library/components/Page/README.md`, Behaviour. Back → Cancel CSS: `PageHeader/README.md`, Behaviour. `setBtn()`: `Button/README.md`, Behaviour. The edit swap `swapIn()`/`swapOut()`, `chartIn()`/`chartOut()`, `enter()`/`exit()`: `ui-library/README.md`, Screens and flows. **Port this code. Do not re-derive any behaviour from the prose. Where prose and code disagree, the code wins.** Port only the B branch; `slow` = 1 |
| 5 feedback zones, variant per zone, live while dragging | `BudgetSetupCard/README.md`, Behaviour (Hadar, 6 Dec). Replaces the 3-state rule (Off below a quarter, above usual stays Normal) |
| Feedback copy, 5 titles and bodies | Story 1 content doc, "Manage your spending: feedback under the slider" (Hadar, 6 Dec), written out under "Data" below |
| Zone boundaries between the lines | Placeholder (Claude, 7 Dec; open in the README, waits for Dana's data) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not redesign, flatten or substitute your own mechanism.

### 1. Library update (copy only; never edit library files by hand)
In `update-2026-12-07/`: `shasum -a 256 -c MANIFEST.sha256` → 8 OK, else STOP. Copy the 8 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/`: the same manifest → 8 OK, then `library-manifest-da15.txt` → 102 OK.

### 2. Where each transition runs — superseded by "Stage 3, gate B2" below (7 Dec)
`ui-library/` stays read-only. The motion lives in the screen layer: `artboard.html` and `screens/*.js` may change.

| Transition | Flow phone | Board phones |
|---|---|---|
| Drill-down: dashboard row → Category page (push); Back → dashboard (pop) | Yes | No: jumps stay instant, with the focus outline |
| Edit swap: Category page → Manage your spending (`enter()`); Cancel and "Set at…" back (`exit()`) | Yes | No: instant |
| Inside the edit swap: Back → Cancel (Page header), Button / Floating ↔ Button morph (`setBtn()`), hatch out / Amount line in (`chartIn()`/`chartOut()`), scroll glide to 0 | Yes | – |
| Page header + Nav hide on scroll | Yes, on scrolling screens | Yes, on phones 1–3 |

- In the flow phone, Category page and Manage your spending are **one page in two modes** (library README, Screens and flows): the chart and the Data blocks stay; only the lower content (transaction list ↔ Budget setup card), the header and the button change. Not a page swap.
- After "Set at…" the toast shows when `exit(true)` has finished.
- A tap from either side still moves both (gate A). The flow phone animates whenever its screen changes; the board stays instant.
- Anything the reference does not cover (e.g. a first save on a not-set category: Data blocks go from 2 to 3, month rows become transactions): list it in pre-flight. Do not invent a motion for it.

### 3. Slider feedback: 5 zones
Replace the 3-state logic in `manage-your-spending.js`. Zone, by the slider amount:

| Zone | Amount (placeholder boundaries) | Card `zone` |
|---|---|---|
| 1 | below `lowest` | `off` |
| 2 | `lowest` up to the lower third of the band between `lowest` and `highest` | `normal` |
| 3 | the middle third (the start, halfway, sits here) | `normal` |
| 4 | the upper third, up to `highest` | `normal` |
| 5 | above `highest` | `off` |

The card's icon, title and body and the slider's zone follow the drag live. Range ($0 to 2 × usual) and step stay as now.

### 4. Data (`data.json`)
- `manage.feedback` becomes five entries, zone 1 to 5 (no period at the end):

| Zone | title | body |
|---|---|---|
| 1 | Hard to hold | Leaves almost no room compared to usual spend |
| 2 | A tight squeeze | Could free up cash for other expenses, yet leaves little margin |
| 3 | Steady ground | Matches what you usually spend, keeping the month in balance |
| 4 | Room to breathe | Above what you usually spend, trading margin for less cash |
| 5 | Too wide to guide | Higher than you usually spend, letting spending drift with no cap |

- Remove `offBelowShareOfUsual` if nothing else uses it.
- Manage your spending notes: remove "Off feedback copy", "\"Fits your normal\" body", "Copy for amounts above usual not written". Change "Slider range, step and Off threshold" to "Slider range and step". Add "Zone boundaries between the lines (placeholder: thirds)". The counter follows.

### Done
Hadar walks the flow phone: a row slides its Category page in, Back slides it out; "Set up / Edit spending watch" swaps the list for the edit card with the header, button and chart changing together, and Cancel / "Set at…" reverse it; header and Nav hide on scroll down and return on scroll up. On Manage (flow phone and phone 4), dragging walks the feedback through all 5 zones, red only below the blue line and above the red line. Number: no transition over 300ms. Out of scope: slider drag motion, board jumps (instant), the real toast, real zone boundaries, gate C.

## Stage 3, gate B, fix round 1 — slider proportions (Hadar, 7 Dec) — DONE caae178

Hadar in the browser: the red zones took almost half the slider each, so the sweet spot was hard to hit, and $280 on Dining read as "A tight squeeze". She picked new proportions on a playable comparison (7 Dec).

### Sources
| Element | Source |
|---|---|
| Range ends, zone boundaries | Library `1796640551-b118`: Amount slider README (Behaviour, Range ends) and Budget setup card README (Behaviour, Zone boundaries). Each red end = 15% of the track; Steady ground = the middle 50% of the band between the lines; zones 2 and 4 = the outer quarters; each zone includes its lower edge |
| Library update | Handoff `~/Developer/personetics-ui-handoff/update-2026-12-07c/` (12 files, `MANIFEST.sha256`, `library-manifest-b118.txt`). The two READMEs above, plus the library motion for gate B2 (`bundle.js`, `bundle.css`, `index.d.ts` and READMEs: static look unchanged) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report.

### 1. Library update (copy only)
In `update-2026-12-07c/`: `shasum -a 256 -c MANIFEST.sha256` → 12 OK, else STOP. Copy the 12 files unchanged to the same paths under `ui-library/`. From `ui-library/`: the same manifest → 12 OK, then `library-manifest-b118.txt` → 102 OK.

### 2. Range and zones (`state.js`, `manage-your-spending.js`, `data.json`)
- Slider range per category, from the README formula: track = (highest − lowest) / 0.7; min = lowest − 0.15 × track; max = highest + 0.15 × track. Replaces $0 to 2 × usual (`rangeTimesUsual`; remove it if nothing else uses it). Round the two ends outward to the step: min down, max up to the nearest $10 (Dining $250 to $360), so the knob reaches both ends and every amount is on the step. The slider's position = (amount − min) / (max − min); the drag maps back the same way and snaps to the step ($10), clamped to min..max. Replace `sliderMax` / `rangeTimesUsual` with a per-category min and max. Drop the "Slider range and step" note: the step isn't a placeholder, and the range follows the lines, which have their own note.
- Zones: 1 below lowest; 2 from lowest; 3 from lowest + 0.25 × band; 4 from lowest + 0.75 × band; 5 above highest (band = highest − lowest). Replaces the thirds.
- The start stays halfway (zone 3). Notes: remove "Zone boundaries between the lines (placeholder: thirds)"; remove "Slider range and step" too if nothing in it is a placeholder any more. The counter follows.
- Nothing else changes. `PersoneticsUI.motion` arrives with the copy; nothing uses it yet.

### Done
On Manage (phone 4 and the flow phone), Dining (lowest $270, highest $342): the track runs $250 to $360 (each red end about 15% of it); Steady ground $290 to $320 (the band's middle half, $288–$324, on the $10 step), "A tight squeeze" $270 to $280, "Room to breathe" $330 to $340. Dragging past either line turns it red. Every phone looks as before otherwise.

## Stage 3, gate B, fix round 2 — slider ends (Hadar, 7 Dec) — DONE caae178

Hadar in the browser (Transportation): at the low end ($500) the knob and the amount tooltip left the track and the card; the fill disappeared. Cause, in the library: the knob sat at value × width minus its size, so at 0 it was off the track (Claude's bug, now fixed in the library). The zones are right as built: $530 is below the blue line ($540), so red; $540 is "A tight squeeze".

### Sources
| Element | Source |
|---|---|
| Knob travel, fill, tooltip at the ends, drag mapping | Library `1796641360-c722`, Amount slider README ("Knob and tooltip at the ends"); `bundle.js` and `bundle.css`. Handoff `~/Developer/personetics-ui-handoff/update-2026-12-07d/` (4 files, `MANIFEST.sha256`, `library-manifest-c722.txt`) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report.

### 1. Library update (copy only)
In `update-2026-12-07d/`: `shasum -a 256 -c MANIFEST.sha256` → 4 OK, else STOP. Copy the 4 files unchanged under `ui-library/`. From `ui-library/`: the same manifest → 4 OK, then `library-manifest-c722.txt` → 102 OK.

### 2. Drag (`manage-your-spending.js`, `attachSliderDrag`)
Map the pointer over the knob's travel, as the README says: share = (x − track left − 13) / (track width − 26), clamped 0..1; then amount = min + share × (max − min), snapped to $10 and clamped, as now. Nothing else changes.

### Done
On Manage (phone 4 and the flow phone), drag to both ends of each category: the knob stays inside the track, the fill always reaches it, the amount bubble stays over the track with its pointer on the knob, and the far left reaches the lowest amount, the far right the highest.

## Stage 3, gate B, fix round 3 — smooth drag, feedback motion (Hadar, 7 Dec) — DONE caae178

Hadar in the browser: the knob jumps step by step ($10 ≈ 14px), and the feedback text just swaps. She approved the fix on a playable comparison (7 Dec): the knob follows the finger smoothly, the amount rounds to $10, the knob glides to it on release; the feedback crossfades on a zone change.

### Sources
| Element | Source |
|---|---|
| Drag motion, feedback crossfade, fill colour change | Library `1796641982-50d0`: Amount slider README (Behaviour, Drag motion), Budget setup card README (Feedback change); `motion.updateBudgetCard`, `motion.settleSlider` in `bundle.js`. Handoff `~/Developer/personetics-ui-handoff/update-2026-12-07e/` (6 files, `MANIFEST.sha256`, `library-manifest-50d0.txt`). Static look unchanged (Claude checked against `c722`, 7 Dec) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Write no motion of your own.

### 1. Library update (copy only)
In `update-2026-12-07e/`: `shasum -a 256 -c MANIFEST.sha256` → 6 OK, else STOP. Copy the 6 files unchanged under `ui-library/`. From `ui-library/`: the same manifest → 6 OK, then `library-manifest-50d0.txt` → 102 OK.

### 2. Drag (`attachSliderDrag`, `state.js` actions)
- While dragging, nothing re-renders the page. On each move, on every phone that shows Manage your spending (phone 4, and the flow phone when it does): `motion.updateBudgetCard(card, {value, label, zone, title, body, dragging: true})` with `value` the continuous share (the knob follows the finger, no snapping), `label` and the zone, title and body from the amount rounded to $10 (as now). When the rounded amount changes: update the state's amount, the button label with `motion.setButton(button, true, "Set at $[amount]/month", true)`, and the chart's Amount line (replace the chart element in place; nothing else).
- On release: `motion.settleSlider(card, the rounded amount's share)`, then the state as now (dragging off). A re-render after the glide has ended is fine.
- The drag mapping over the knob's travel (fix round 2) stays.

### Done
On Manage (phone 4 and the flow phone): the knob slides smoothly under the finger, the bubble shows round $10 amounts, the knob settles onto the amount on release; crossing a zone, the feedback fades and rises into the new text and the fill fades between blue and red. Nothing else changes.

## Stage 3, gate B, fix round 4 — tooltip stays centred (Hadar, 7 Dec) — DONE caae178

Hadar in the browser: the amount bubble shifted off the knob from the middle of the range, long before it needed to. Fixed in the library (`bundle.css` only): the bubble stays centred over the knob and shifts only at the track's ends.

| Element | Source |
|---|---|
| Tooltip position | Library `1796643190-38f2`, Amount slider README ("Knob and tooltip at the ends"). Handoff `~/Developer/personetics-ui-handoff/update-2026-12-07f/` (3 files, `MANIFEST.sha256`, `library-manifest-38f2.txt`) |

**Conflict clause.** If anything conflicts with the library, the library wins. STOP and report.

### 1. Library update (copy only)
In `update-2026-12-07f/`: `shasum -a 256 -c MANIFEST.sha256` → 3 OK, else STOP. Copy the 3 files unchanged under `ui-library/`. From `ui-library/`: the same manifest → 3 OK, then `library-manifest-38f2.txt` → 102 OK. Nothing else changes.

### Done
Dragging on Manage: the bubble stays centred over the knob through the middle; only near either end it shifts to stay over the track, its pointer still on the knob.

## Stage 3, gate B2 — transitions (Hadar, 6 Dec; library motion, 7 Dec) — DONE 3763f9d

The approved transitions in the flow phone, plus hide on scroll everywhere. Gate B's pre-flight (7 Dec) found the library couldn't carry the reference, so the motion is now **built into the library** (`PersoneticsUI.motion`). This gate only wires the screens to it.

### Sources
| Element | Source |
|---|---|
| Library | Version `1796647704-701f` (motion since `36f8`; bf18 fixes edit mode on a floating Page, 7 Dec; 701f: a Page keeps its layers, so a page underneath can't paint over it, 7 Dec), handoff `update-2026-12-07h` |
| Every motion: values, curves, order | Inside the library: `motion.push` / `pop`, `hideOnScroll`, `enterEdit` / `exitEdit` (they call `swapIn` / `swapOut`, `setButton`, `chartIn` / `chartOut`). Ported from the approved reference ("Spending watch transitions" 1796553862-7a01, proposal B). **Call them. Never write a motion in the screen layer** |
| Editable page: `Page({editable, editing})`, `EditSwap`, SpendingChart `edit`, `page._pui` | `ui-library/components/index.d.ts`; Page README; library README, Screens and flows |
| First save on a not-set category | Library README, Screens and flows (Claude, 7 Dec) |
| Static look | Unchanged by the library update (Claude checked the new bundle against the old one, 7 Dec) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not edit `ui-library/`; do not write your own motion.

### 1. Library update (copy only)
Copy `components/bundle.css` and `design-system.json` from `~/Developer/personetics-ui-handoff/update-2026-12-07h/` (its MANIFEST.sha256 → 2 OK first). Then from `ui-library/`, `shasum -a 256 -c ~/Developer/personetics-ui-handoff/update-2026-12-07h/library-manifest-701f.txt` → 102 OK, else STOP. On Manage the slider drag already updates the card in place (fix round 3): keep it.

### 2. Board phones (1–4)
- Unchanged, except: every page that scrolls (`bottom` "floating" or "nav") gets `PersoneticsUI.motion.hideOnScroll(page)` after each render.
- Jumps between board phones stay instant, with the focus outline.

### 3. The flow phone
- The flow phone box clips its pages: `overflow: hidden`, corners `radius-screen` (it is the `container` for `push` / `pop`).
- **Screens 2, 3 and 4 are one page here:** `Page({editable: true, editing, bottom: "floating", button})`. Content, top to bottom: the Spending chart with both `planned` (set categories) and `amount`, and `edit` = editing; the Data blocks; last, `EditSwap({view: the Category page's list, edit: the Budget setup card, editing})`. Header title and the view-mode button as the Category page has them now; edit mode's button label "Set at $[amount]/month". The board's screen files stay as they are; add what the flow phone needs without changing what they build for the board.
- **Transitions, by the screen the flow phone leaves and the one it goes to** (one place, in the host's `focus()`, so a tap on the board or in the flow phone does the same):

| From → to | Call |
|---|---|
| 1 → 2 or 3 | build the editable page in view mode, `motion.push(flowPhone, dashboardPage, page)` |
| 2 or 3 → 1 | `motion.pop(flowPhone, page, dashboardPage)` |
| 2 or 3 → 4 | `motion.enterEdit(page, swap, chart, "Set at $[amount]/month")` |
| 4 → 2 or 3 (Cancel, "Set at…") | `motion.exitEdit(page, swap, chart, viewLabel, filled)`: `filled` true if the category is not watched, false if it is |
| anything else | instant, as now |

- **First save on a not-set category:** before `exitEdit`, replace the EditSwap's view content with the transactions, rebuild the chart with `planned` (and `edit: true`), switch the Data blocks to three. The button goes to Outline "Edit spending watch".
- **No whole-page re-render in the flow phone** while it shows the editable page: a state change (slider drag, Notify) replaces only the chart, the Data blocks and the Budget setup card inside their places, and the button label with `motion.setButton(button, true, label, true)`. Nothing is re-rendered while a motion is running; apply the state when it ends.
- `hideOnScroll` on the dashboard page and the editable page.
- The flow phone's toast shows after `exitEdit` has finished.
- The slider drag keeps working in the flow phone (`attachSliderDrag`).

### 4. Pre-flight answers (Claude, 7 Dec)

1. Flow phone shows a different category than the one the tap is for (2/3 → 4 from another board phone, or 4 → 4 with a category change): no motion. Rebuild the flow phone's page for the target category and state instantly. The transitions table applies only when the category stays the same.
2. Saving a category that is already set (3 → 4 → 3): same as the first save — rebuild the chart (new planned, Freed back to $0) and the Data blocks before exitEdit, so the hatch comes in with the motion.
3. Cancel: reset the slider amount after exitEdit has finished, not before.
4. The dashboard page under the editable page (after push): when state changes it, rebuild it in place while it is hidden, so it is current before pop. The "no whole-page re-render" rule is for the visible editable page only.
5. Hidden header/Nav after a re-render: not kept. A re-render builds a new page and calls hideOnScroll(page) on it again; the header and Nav show until the next scroll down. Do not copy pui-page--chrome-hidden or any scroll state from the old page (Claude, 7 Dec: the library's hideOnScroll takes no start state).
Code fixes (no design choice): stack(..., true) for the editable page only, so the library's edit-mode rule (.pui-page--editing .pui-page__content > *) is not overridden by an inline flex:none. attachSliderDrag acts only on phones where the Budget setup card is visible (not the flow phone's hidden card in view mode).

### Done
Hadar walks the flow phone: a row slides its Category page in, Back slides it out; "Set up / Edit spending watch" swaps the list for the edit card with the header (Back → cancel), the button and the chart (hatch out, black line in) changing together; Cancel and "Set at…" reverse it; header and Nav hide on scroll down and return on scroll up, on the board too. No transition over 300ms. Out of scope: slider drag motion, board jumps (instant), the real toast, gate C.


## Stage 4, gate A — Pocket money flow phone, no motion (Hadar, 8 Dec) — DONE ba4ecf1

A second flow phone on the artboard that plays the Pocket money intro and setup end to end: 3 intro slides, setup step 1 (amount + keyboard), setup step 2 (setting rows). No motion in this gate: every change is instant. Motion is gate B.

### Sources
| Element | Source |
|---|---|
| Library | Version `1796705671-2b3a`, handoff `~/Developer/personetics-ui-handoff/update-2026-12-08a/` (12 files, `MANIFEST.sha256`, `library-manifest-2b3a.txt`). New: Button `disabled`; Keyboard `onKey` (tappable keys); SetupStep `onKey`, `buttonDisabled`, `screen._pui` |
| Screens, where each tap leads, the typing rule | Library README, Screens and flows: "Pocket money intro" and "Pocket money setup" (Hadar, 8 Dec). Components: IntroSlide, SetupStep, AmountInput, SettingList, Keyboard, Button READMEs |
| Copy (final) | Content guide, "Pocket money — intro and setup" (Hadar, 2 Dec), written out under "Data" below |
| Amounts, thresholds, labels for above / below / over the ceiling | Placeholders (Hadar, 8 Dec: copy later; thresholds come from Dana's data), under "Data" below |
| Phone box, name below, notes, counter | Existing `artboard.html`: same `board__phone` box, same note list and counter as the board columns |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library, its READMEs or the existing screen files, they win. STOP and report. Do not edit `ui-library/`; do not redesign.

### 1. Library update (copy only; never edit library files by hand)
In `update-2026-12-08a/`: `shasum -a 256 -c MANIFEST.sha256` → 12 OK, else STOP. Copy the 12 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/`: the same manifest → 12 OK, then `library-manifest-2b3a.txt` → 102 OK. The Spending watch board and flow phone must look and work exactly as before (the changes only add options).

### 2. Files
| File | What |
|---|---|
| `screens/pocket-money.js` | Build new. The Pocket money screens and their own small state (current screen, amount, toggles). Exports a function that mounts the flow into a phone box. Built only from `window.PersoneticsUI` builders; no text or number written in it |
| `screens/data.json` | Add a `pocketMoney` key (below). Nothing else in the file changes |
| `artboard.html` | Mount the second flow phone. The Spending watch flow and board are not changed |

`state.js`, the Spending watch screen files and `ui-library/` are not edited. Pocket money state is separate from the Spending watch state.

### 3. Layout
- Order left to right: Spending watch flow phone, **Pocket money flow phone**, the divider, the row. Same gap between the two flow phones as the row's phones (`space-group-xlarge`); same top line.
- Same `board__phone board__phone--flow` box. Below it, like a board column: the name "Pocket money flow" and a note list (`pocketMoney.notes`). These notes add to the counter.

### 4. Behaviour (library README, Screens and flows, is the rule; this is how to wire it)
- **Screens:** `slide1`–`slide3` = `IntroSlide({headline, body, active, count: 3, onSkip, onBack, onCancel})`, image empty (placeholder outline). `step1` = `SetupStep({keyboard: true, content: AmountInput(...), onKey, buttonDisabled, onNext, onBack, onCancel})`. `step2` = `SetupStep({content: SettingList({rows}), onNext, onBack, onCancel})`. Opens on `slide1`.
- **Swipe (slides only):** a horizontal pointer drag on the slide (mouse or touch, pointer events) of at least 50px: leftward → next, rightward → previous. Leftward on `slide3` → `step1`. Rightward on `slide1` does nothing. Vertical drags do nothing; the slides never scroll.
- **Skip** (any slide) → `step1`. **Next** on `step1` → `step2`. **Next** on `step2`: nothing (Setup 3 is not designed).
- **Back:** one step back (`step2` → `step1` → `slide3` → `slide2` → `slide1`); on `slide1` nothing.
- **Cancel** (any screen): back to `slide1` and reset the state (amount and toggles to their starting values). Placeholder until the insight that opens the flow is built; listed in the notes.
- **Typing on `step1`** (keys from `onKey`):
  - A digit adds to the end of the amount. No leading 0: a "0" on an empty amount is ignored. Stop accepting digits at 7. This is a layout guard only and does not contradict the library's "any amount can be typed", which means the amount is not capped at the ceiling (Claude, 8 Dec, pre-flight 2).
  - `"del"` removes the last digit. Empty shows the currency sign alone.
  - The amount is shown as `$` + the number with thousands commas (e.g. `$1,250`).
  - State from the amount (placeholders, `pocketMoney.amount`): **empty** → the Amount input keeps the state and label of the last non-empty amount (look and label together, never mixed), Next disabled (Claude, 8 Dec, pre-flight 1). Below `fitsFrom` → `below`. `fitsFrom` to `fitsTo` → `fits`. Above `fitsTo` up to `ceiling` → `above`. Above `ceiling` → `above` look with the `over` label, Next disabled. Next is enabled in every other case.
  - "Reset to normal" → the amount back to `recommended`, state `fits`.
  - Change in place: replace the Amount input inside `screen._pui.slot`, set `screen._pui.button.disabled`. Do not rebuild the screen on each key.
- **`step2`:** the three Setting rows, real Toggles, all on at start. A toggle changes in place.
- The keyboard shows from the start in this gate (it rises in gate B).

### 5. Data (`data.json`, key `pocketMoney`)
```json
"pocketMoney": {
  "title": "Pocket money",
  "slides": [
    { "headline": "A little put aside, yours for when you need it", "body": "Small amounts you won't miss build you a quiet cushion for a tight week or a surprise expense" },
    { "headline": "Moves only what's genuinely free to spare", "body": "Reads what came in, went out, and what's ahead first. Always leaves a margin and never overdraws your account" },
    { "headline": "Cent by cent, it adds up. Always on your terms", "body": "You can pause, stop or withdraw whenever you want. It runs on its own and lets you know when it skips a month" }
  ],
  "step1": {
    "headline": "Your balance stays safe. You draw the line",
    "body": "Upcoming expenses always come first, and your account never dips below this",
    "labels": { "fits": "Fits your normal", "above": "Above your normal", "below": "Below your normal", "over": "More than you have" }
  },
  "amount": { "recommended": 25, "fitsFrom": 20, "fitsTo": 40, "ceiling": 800, "maxDigits": 7 },
  "step2": {
    "headline": "Ways to build your cushion",
    "body": "Every bit counts, however you choose to grow it, we'll keep an eye on the rest",
    "rows": [
      { "title": "Autopilot", "meta": "Learns your pattern and tucks away what you won't feel", "on": true },
      { "title": "Loose cents", "meta": "Card payments round up to the next dollar. The extra goes in", "on": true },
      { "title": "Spending watch bonus", "meta": "Under your watched amount? The difference is saved for you", "on": true }
    ]
  },
  "notes": [
    "Intro images: empty placeholders",
    "Amounts: recommended $25, fits $20–$40, ceiling $800 (placeholders until Dana's data)",
    "Labels for above, below and over the ceiling: placeholder copy",
    "Setting row icons: placeholder (Groceries)",
    "Cancel returns to slide 1 (placeholder until the insight that opens the flow is built)",
    "Next on step 2 does nothing: Setup 3 (confirm) not designed"
  ]
}
```
Slide bodies: the content guide ends them with a period; UI copy takes no final period (Hadar, 1 Dec), so they are written without it.

### Done
Hadar walks the Pocket money flow phone: swipes through the 3 slides (and back), Skip from any slide, step 1 opens at $25 "Fits your normal" with the keyboard; typing walks the states below / fits / above / over the ceiling, Next is at 50% and dead when empty or over $800, "Reset to normal" brings back $25; Next to step 2, toggles switch; Back and Cancel land as above. The Spending watch flow and board are unchanged. Out of scope: motion (gate B), Setup 3, the push screen, real images and copy for the placeholders.

## Stage 4, gate A, fix round 1 — slide footer off the screen (8 Dec) — DONE ba4ecf1

Claude Code's gate A report: on every intro slide, Skip and the Pager sat below the phone. Cause, in the library (Claude's bug): since 7 Dec the Page header sits over the body, but Intro slide and Setup step still put it inside the body too, so both screens sat 51px low. Fixed in the library: they now share Page's structure. Checked by Claude in a render with Figtree: slide footer ends at 902 (page 926), Setup step headline at 163.

| Element | Source |
|---|---|
| Library | Version `1796710377-676d`, handoff `~/Developer/personetics-ui-handoff/update-2026-12-08b/` (2 files: `components/bundle.js`, `design-system.json`; `MANIFEST.sha256`, `library-manifest-676d.txt`) |

**Conflict clause.** If anything here conflicts with the library, the library wins. STOP and report.

### 1. Library update (copy only)
In `update-2026-12-08b/`: `shasum -a 256 -c MANIFEST.sha256` → 2 OK, else STOP. Copy the 2 files unchanged under `ui-library/`. From `ui-library/`: the same manifest → 2 OK, then `library-manifest-676d.txt` → 102 OK. Nothing else changes.

### Done
Every intro slide shows the Pager and Skip inside the phone, 24 above its bottom edge. On step 1 and step 2 the headline sits higher than before (163 from the top). Spending watch flow and board unchanged.

## Stage 4, gate A, fix round 2 — Pocket money gets its own board row (Hadar, 8 Dec) — DONE ba4ecf1

Hadar in the browser: she expected the Pocket money flow phone to come with its screens laid open, like Spending watch, in a new row under it. Claude's spec put only a flow phone beside the Spending watch one. Fix: a second board row, same structure as the first. Still no motion.

### Sources
| Element | Source |
|---|---|
| Row structure, phone box, divider, focus outline, notes, counter | The existing Spending watch row in `artboard.html` (Stage 2; Stage 3 gate A). Duplicate its mechanism; do not invent a new one |
| Screens, state, behaviour | `screens/pocket-money.js` as built in gate A, unchanged in behaviour |
| Notes per phone | Below |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or the existing files, they win. STOP and report. Do not edit `ui-library/`; no motion.

### 1. Layout
- The Pocket money flow phone moves out of the first row. The Spending watch row is back exactly as it was before gate A (flow phone, divider, its row of 4).
- **A second row under it**, same grid: the Pocket money flow phone on the left (name "Pocket money flow", no notes, not counted, like "Spending watch flow"), the divider, then a row of 5 phones: Slide 1, Slide 2, Slide 3, Setup step 1, Setup step 2. Each with its name and note list below, like the first row. The row scrolls sideways on its own. Gap between the two rows: `space-group-xlarge`.
- One counter at the top for both rows.

### 2. One state, both places (same as Spending watch)
- The flow phone and the 5 board phones share the Pocket money state (screen, amount, toggles). A tap, swipe or key in either moves both: the flow phone switches to the target screen; the row scrolls to the target phone and gives it the focus outline (the outline mechanism the first row uses, applied within the second row).
- Each board phone always shows its own screen. A slide phone shows its slide with the Pager on that slide.
- Swipe on a board slide phone: same rule as in the flow phone, the target is the next or previous slide phone (or Setup step 1).
- Typing on the board's Setup step 1 updates the flow phone's step 1 too, and the reverse, in place.
- Cancel (any phone): reset the state, the flow phone goes to slide 1, focus goes to the Slide 1 phone.

### 3. Notes (`pocketMoney.notes` becomes one list per board phone; the flat list is removed)
- Slide 1: "Intro image: empty placeholder"; "Cancel returns to slide 1 (placeholder until the insight that opens the flow is built)"
- Slide 2: "Intro image: empty placeholder"
- Slide 3: "Intro image: empty placeholder"
- Setup step 1: "Amounts: recommended $25, fits $20–$40, ceiling $800 (placeholders until Dana's data)"; "Labels for above, below and over the ceiling: placeholder copy"
- Setup step 2: "Setting row icons: placeholder (Groceries)"; "Next does nothing: Setup 3 (confirm) not designed"

### Done
Two rows. The first is the Spending watch row exactly as before. The second: Pocket money flow phone, divider, the 5 screens open side by side with their notes. Any tap, swipe or key in one place moves the other. Counter: 14 + 8 = 22.

## Stage 4, gate B — Pocket money motion (Hadar, 8 Dec) — DONE a861ed7

Motion in the Pocket money flow phone. Approved by Hadar on a playable comparison in chat (8 Dec) and **built into the library** (`PersoneticsUI.motion.slide`, `motion.attachSwipe`; the keyboard and pager follow inside them; Toggle by CSS). This gate copies the library and wires the flow phone to it.

### Sources
| Element | Source |
|---|---|
| Library | Version `1796727344-f3dd`, handoff `~/Developer/personetics-ui-handoff/update-2026-12-08c/` (9 files, `MANIFEST.sha256`, `library-manifest-f3dd.txt`). f3dd adds `motion.busy` / `motion.whenIdle` (pre-flight 1–2) |
| Every motion: values, curves, order | Inside the library. Library README, Screens and flows, "Pocket money: motion"; Toggle, Pager, Intro slide, Setup step READMEs; `index.d.ts` (`motion.slide`, `motion.attachSwipe`, `motion.busy`, `motion.whenIdle`, `_pui`). **Call them. Never write a motion in the screen layer** |
| Toggle on/off | Library CSS only: every Toggle gets it from the copy. Nothing to wire |
| Flow phone box | Existing `board__phone board__phone--flow` (position relative, corners `radius-screen`, overflow hidden): already the container the library needs |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library or its READMEs, the library wins. STOP and report. Do not edit `ui-library/`; do not write your own motion.

### 1. Library update (copy only)
In `update-2026-12-08c/`: `shasum -a 256 -c MANIFEST.sha256` → 9 OK, else STOP. Copy the 9 files unchanged to the same paths under `case-studies/personetics/ui-library/`. From `ui-library/`: the same manifest → 9 OK, then `library-manifest-f3dd.txt` → 102 OK. Spending watch board and flow phone must work exactly as before (the update only adds helpers and the Toggle transition).

### 2. Flow phone (Pocket money only)
- **Screen changes go through one place, the host's `pmFocus(id)`** (as Spending watch gate B2): if the flow phone shows another screen, call `motion.slide(pmFlow.phone, pmFlow.phone.firstChild, <new flow screen for id>, dir)`; `dir` = 1 if `id` is later in `ORDER` than the current screen, else −1. Covers Next, Skip (slide → step 1, one width), Back, slide 3 → step 1, and taps on the board phones.
- **Cancel: no motion** (instant, as now): it returns to where the flow opened, which isn't built. `pocket-money.js` passes an instant flag with Cancel's focus (`host.focus("slide1", {instant: true})`), so `pmFocus` tells it from Back to slide 1, which slides. If busy, the instant replace waits for `whenIdle` like any other.
- **Swipe in the flow phone:** the flow phone's slides use `motion.attachSwipe(slide, {container: pmFlow.phone, get, commit})` instead of the gate A swipe. `get(dir)`: a new flow-phone screen for the neighbour in `ORDER` (slide 3 → step 1 included), `null` past slide 1. `commit(dir, to)`: set `pmFlow.screen` to that screen's id and move the board focus (outline + scroll) **without replacing the flow phone's screen**. Every flow-phone slide built for `get` gets the same `attachSwipe`, so the next swipe works.
- **While a motion runs** (`motion.busy(pmFlow.phone)`): nothing replaces or changes the flow phone's screen. `pmFocus`, `pmRender` and `pmAmount` keep only the latest target / change and apply it after `motion.whenIdle(pmFlow.phone)` resolves (one pending apply at a time; check `busy` again before applying). Never read `_puiBusy`.
- **Board phones: unchanged.** They keep the gate A swipe and instant jumps with the focus outline.
- Typing and "Reset to normal" stay in place (`pmAmount`), no motion.

### 3. Pre-flight answers (Claude, 8 Dec)
- Back slides back (reverse direction); Skip slides forward like Next. The status bar stays still while screens move (library). Board jumps stay instant, as in Spending watch.
- Claude Code's pre-flight (8 Dec), answered: (1) busy is now public: `motion.busy` / `motion.whenIdle`; (2) `whenIdle` resolves after every swipe, landed or glided back, and after `slide` only once the keyboard has risen, so a pending apply never lands mid-motion; (3) Cancel's instant flag: yes, as in §2; (4) typing while busy: `pmAmount` waits for `whenIdle`, then updates the step 1 screen the flow phone shows (in place, as now). Board phones update at once, as now.
- `pocket.screen(id)` takes an option so flow-phone slides skip the gate A swipe and get `attachSwipe`; board phones unchanged.

### Done
Hadar walks the Pocket money flow phone: a swipe follows her finger, past 50px the slide glides in (300ms), under it glides back; the pager pill follows the finger; Skip, Back, Next and slide 3 → step 1 move both screens together (400ms); step 1 lands without the keyboard, then the keyboard rises and pushes Next up; Next on step 1 drops the keyboard first, then step 2 slides in; every Toggle slides on/off (250ms). Out of scope: board phone motion (instant), Cancel motion, the push screen, Setup 3.

## Stage 4, gate B, fix round 1 — keyboard and screen move, round 2 (Hadar, 8 Dec) — DONE a861ed7

Hadar in the browser: the keyboard felt lazy, and it left a dead moment before and after the screen move. She picked new values on a second playable comparison in chat. All of it is inside the library; **this round is copy only, no wiring change.**

| Element | Source |
|---|---|
| Library | Version `1796732281-e03b`, handoff `~/Developer/personetics-ui-handoff/update-2026-12-08d/` (3 files: `components/bundle.js`, `README.md`, `design-system.json`; `MANIFEST.sha256`, `library-manifest-e03b.txt`) |
| Values | Library README, Screens and flows, "Pocket money: motion": screens 280ms, the old screen fades as it leaves (also on a swipe); keyboard 220ms `cubic-bezier(0.2, 0, 0, 1)`, overlapping the screen move by 30% both ways |

**Conflict clause.** If anything here conflicts with the library, the library wins. STOP and report. Do not edit `ui-library/`; do not write your own motion.

### 1. Library update (copy only)
In `update-2026-12-08d/`: `shasum -a 256 -c MANIFEST.sha256` → 3 OK, else STOP. Copy the 3 files unchanged under `ui-library/`. From `ui-library/`: the same manifest → 3 OK, then `library-manifest-e03b.txt` → 102 OK. Nothing else changes.

### Done
Hadar walks the Pocket money flow phone: no dead moment around the keyboard; it moves quicker (220ms) and overlaps the screen move; screens move in 280ms with the old one fading out, on a swipe too. Everything else as gate B.

## Library update — Dashboard top and the push screen, static (Hadar, 8 Dec) — DONE 9050cea

Four new components in the library, static. **Copy only: no artboard or flow-phone wiring this round.**

### Sources
| Element | Source |
|---|---|
| Library | Version `1796743330-2c27`, handoff `~/Developer/personetics-ui-handoff/update-2026-12-08e/` (15 files: 5 changed, 9 new text files, 1 image; `MANIFEST.sha256`, `library-manifest-2c27.txt`, 111 lines). Versions 5114, 677a, e36d between e03b and this one changed no file (checked against `library-manifest-e03b.txt`) |
| New components | `DashboardTeaser`, `DashboardInsightsBox` (Dashboard); `PushNotification`, `LockScreen` (System). Their READMEs, `index.d.ts`, library README (component table; Screens and flows: rows "Dashboard" and "Push notification"; Open) |
| Wallpaper | `assets/Wallpapers/lock-screen-wallpaper.jpg` (new asset group `Wallpapers` in `design-system.json`, blob `27e3f047853d8c8cbc7ed3009cfa2294`). The LockScreen preview refers to it as `/_blob/27e3f047853d8c8cbc7ed3009cfa2294`; the preview host resolves it like the debit card |
| Fonts | PushNotification and LockScreen previews load Inter 400/500 themselves (Google Fonts link in the preview). Notification text is Inter (Hadar, 8 Dec: Apple's SF Pro may not be embedded) |

### Unresolved — do not build
- (none)

**Conflict clause.** If anything here conflicts with the library, the library wins. STOP and report. Do not edit `ui-library/`.

### 1. Library update (copy only)
In `update-2026-12-08e/`: `shasum -a 256 -c MANIFEST.sha256` → 15 OK, else STOP. Copy the 15 files unchanged to the same paths under `case-studies/personetics/ui-library/` (new folders: `components/DashboardTeaser/`, `components/DashboardInsightsBox/`, `components/PushNotification/`, `components/LockScreen/`, `assets/Wallpapers/`). From `ui-library/`: the same manifest → 15 OK, then `library-manifest-2c27.txt` → 111 OK. Nothing else changes: Spending watch and Pocket money rows work exactly as before.

### 2. Preview host
`ui-library-preview.html` keeps a hard-coded list of component folders (a static page can't read a directory). Add the 4 new names to that list, in the list's own order; 47 → 51. Nothing else in the page changes.

### Done
Hadar opens the preview host: Dashboard teaser (date blue, illustration right, on grey), Dashboard insights box (status bar on the grey, Money Mind, teaser, pager, bottom corners 35), Push notification (frosted card, Inter, 3 lines), Lock screen (photo at 20%, clock in Inter, notification at the bottom), each as in the library. Out of scope: Dashboard and Push notification screens on the artboard, any motion, Setup 3.

---
### Artboard — main Dashboard and Push notification cases (static) — DONE 0bafc56
Hadar, 8 Dec. Static cases only: no flow, no taps that lead anywhere, no motion. Flow phones unchanged.

**Changed after the build (Hadar, 8 Dec):** both cases sit in their own third row (full width, no flow phone), not at the start of the Spending watch and Pocket money rows. Fix on the way: the artboard's case-name rule also hit the insights box title (+24); scoped to direct children.

**Done means (agreed with Hadar, 8 Dec)**
- She looks at: two new cases on the artboard, each with its note below. **Main Dashboard** = the first case of the Spending watch row, before the Spending watch case. **Push notification** = the first case of the Pocket money row, before slide 1.
- The number: 5 Tracker cards, in this order: Look ahead, Balance monitor, Spending watch, Pocket money, Goals (Hadar, 8 Dec).
- Out of scope: where any tap leads; teaser swipe; tracker row scroll; push entrance; any motion; flow-phone changes; library changes.

**Sources**
| Element | Source |
|---|---|
| Both screens' composition | Library README (repo copy), "Screens and flows": rows "Dashboard (main, 8 Dec)" and "Push notification (8 Dec)" |
| Dashboard insights box (status bar on grey, title, teaser gallery, Pager) | `DashboardInsightsBox`, README + preview.html in the repo copy. Duplicate the preview's call, including its teaser visual SVG and its two teasers |
| "Trackers" section title | `text-heading-h3`, primary black, 24 from the sides, 24 below the insights box (README Dashboard row; Figma Dashboard 259:9292: title at y 404, box ends at 380) |
| Tracker row | `TrackerCard` × 5, 16 apart, 24 from the left, 24 below the title; the row is wider than the screen and is clipped at the right edge (static, no scroll) |
| Look ahead card / Balance monitor card | Duplicate the `TrackerCard` + `LookAheadVisual` / `BalanceMonitorVisual` calls from their preview.html files in the repo copy |
| Spending watch card | If a Spending watch Tracker card already exists anywhere in the artboard code, duplicate it. Otherwise build it the same way as Pocket money and Goals, and list it in the note |
| Pocket money / Goals cards | `TrackerCard` with name and headline as placeholders, no visual (the card's grey placeholder block shows) — README Dashboard row |
| Nav | `Nav()` at the bottom, as on the Spending watch case |
| Push notification screen | `LockScreen({wallpaperSrc, notification})`; duplicate the call in LockScreen/preview.html, with `wallpaperSrc` pointing to the repo copy's `assets/Wallpapers/lock-screen-wallpaper.jpg` |
| Copy | From the repo's content copy if it has these screens. Otherwise the copy in the preview files named above. Every copy or data point that isn't from the content copy is a placeholder, listed in the case's note and counted by the counter at the top |

**Rules carried from the artboard (4–5 Dec):** notes sit below the phones, so every phone starts on the same top line; placeholders are listed in the note, never marked on the screen; screens come from the library repo copy, no edits inside `ui-library/`; existing jumps between cases keep working after the new cases shift positions.
---
