# Personetics — Pain map (visual spec)

Section 04 (Mind the gap / Discovery & Problem Definition), between body paragraphs 1 and 2.
Scope doc: `briefs/personetics/personetics-build-scope.md`. This file holds every value for this visual, static and motion. The scope doc only links here.

Status (29 Oct 2026): phase 1 built and QA'd by Hadar (commit d63dc6d). Phase 2 (drawer motion + close control) specced and approved in a playable reference, below (§3). Phase 2 build not started. Phase 2b (illustration transition on tab switch) specced and approved in a playable reference: §6. Save's interaction: §7. Spend's interaction (2 Nov): §8. Plan's interaction (5 Nov): §9. Still open: §4.

> **Conflict rule.** If any number in this spec conflicts with the existing layout or code, the existing source wins. STOP and report. Do not redesign, flatten or substitute your own markup.
>
> **One exception:** where §1.6, §1.7, §1.11 and §3 replace something phase 1 built (the circle button, the fixed 21px padding, instant open/close, no close control), this spec wins over the built phase-1 code. That is the point of phase 2.

---

## 0. Definition of done

### Phase 1 — static + tab toggle (done)
- **What Hadar looks at:** `/case-studies/personetics/`, section 04: the pain map, overlaid against Figma. All 3 tabs, every row opened.
- **Motion included:** only the tab toggle's existing movement, duplicated from the Bill Pay cockpit widget. Tab content swaps instantly.
- **Numbers that matter:** block 800 × 654; right column 540 × 526 in every state; no scrollbar anywhere, inside or outside the block.
- **Out of scope:** illustrations (the three inline SVGs, static; their motion is phase 2), row hover state, commit.

### Phase 2 — row open/close motion
- **What Hadar looks at:** `/case-studies/personetics/`, section 04, side by side with the approved reference (artifact "Pain Map Drawer", `https://claude.ai/artifact/8pD6yYdLc6H3cbZaKUqJ4L`, version 7) and overlaid against Figma frame `open` (node `2004:51829`) and the open row (node `2004:51870`). Every tab; every row opened and closed; the 5-quote row in the third tab; tab switching with a row open.
- **Behaviour she checks:**
  - Opening a row: the drawer grows from the header downward, the number and title scale up while moving into place, the quotes appear one after another, the plus turns into a minus. Other rows shrink at the same time. One continuous motion.
  - Clicking anywhere in the open row (header or quotes) closes it, by the reverse motion; the quotes are gone before the drawer shuts on them.
  - Opening another row while one is open: the open one closes and the new one opens at the same time.
  - Switching tabs: all rows closed, nothing animates inside the block (the toggle's pill still moves).
- **Numbers that matter:** drawer 200 ms, `cubic-bezier(0, 0, 0.58, 1)`; plus/minus turn 110 ms; quotes 300 ms fade + 8px rise, first quote starts 60 ms in, 60 ms between quotes; closing quotes fade 150 ms, no stagger. Row paddings per §3.4. Right column stays 540 × 526 in every frame of the motion.
- **Out of scope:** illustrations and their animation, tab-content transition, row hover state, commit (Hadar QAs first).

### Phase 2b — illustration transition on tab switch
See §6.0.

---

## 1. Static

Build type: **new structure, with one duplicated part** (the tab toggle, §1.3). Everything else is built new from this spec. Pattern: a macro `painMap(data)` in `_includes/personetics/pain-map.njk`, CSS in `css/widgets/personetics/pain-map/pain-map.css`, JS in `js/personetics/pain-map.js`.

### Sources
| Element | Source |
|---|---|
| Whole block | Figma file `3XG9JnADI2psNR3B7TwQdx`, page "Perso illustration new", 800 × 654. **Use frame `open` (`2004:51829`) and the open row (`2004:51870`).** Frame `closed` (`2003:51642`) is stale: it still shows the old circle button. Do not use it. |
| Tab toggle | **Duplicate** the Bill Pay cockpit widget toggle (its markup, JS and existing movement). Change only what §1.3 lists. Pre-flight names the exact source file. |
| Text | Text sync from the Pain Map Workbench (§2). Never typed by hand. Figma copy is placeholder only. |
| Illustrations | The grey placeholder is replaced by three inline SVGs, `_includes/personetics/pain-map-illustration-spend.svg`, `-plan.svg`, `-save.svg` (228 × 188; photos from `assets/personetics/pain-map/`). Motion still phase 2 (§4). |
| Plus / minus toggle | Hadar's two SVGs (28–29 Oct), paths unchanged, inlined, `fill="currentColor"`, colour `--primitive-blue-dark`. The paths are in the reference code (§3.8), in `toggleIcon()`. They replace `_includes/personetics/pain-map-plus.svg` (the old 32 × 32 circle, Figma node `2004:52189`, which is deleted). |
| Behaviour | Hadar, 28–29 Oct. |

### Unresolved — do not build
- (none)

### 1.1 Block layout (top to bottom)
Vertical stack, gap **25px** between each item, width 800:
1. **Headline** — Literata Medium 500, 18px, line-height 1.3, letter-spacing −0.396px (Figma style `desktop/widgets/cockpit/header`), `--primitive-black`. One line. Text from the sync.
2. **Rule** — full 800 width, 1px, `--primitive-grey-dark`.
3. **Tab toggle** — §1.3.
4. **Main** — 800 × 526: left column 260 + right column 540. §1.5–1.6.

Resulting positions (from Figma): rule at y 48, toggle at y 73, main at y 128, block height 654.

### 1.2 Rules (lines)
All rules 1px, `--primitive-grey-dark`.
- Under the headline: 800 wide. Never moves.
- Top of main (under the tabs): 800 wide, rendered as **one continuous line**. (Figma splits it into a 260 piece and a 540 piece; how it's built is free, it must look like one line.) Never moves.
- Bottom of main: 800 wide, one continuous line. Never moves.
- Vertical divider between left and right column: full 526 height.
- Row dividers: right column only, 540 wide, between rows. They move with the rows during the motion.

### 1.3 Tab toggle (duplicate, change only these)
- 3 tabs instead of 2, in order **Spend, Plan, Save**. On load: **Spend** selected.
- Track: white (`--primitive-white`), height 30, radius 14.087, each tab 110 wide → track 330 wide. Left-aligned to the block.
- Selected pill: 110 × 32, radius 14.087, horizontal padding 18.783, fill **`--primitive-blue-dark`** (Hadar, 28 Oct; Figma's #880000 is unlinked and replaced by the token), text `--primitive-white`.
- Unselected text: `--primitive-grey-dark`.
- Tab text: Literata SemiBold 600, 12px, line-height 1.3 (Figma style `desktop/hero/note`), centred.
- Keep the cockpit toggle's existing movement as it is. Any value in this list that differs from the cockpit source: this list wins (it's Figma). Any value not in this list: copy from the source. **Phase 2 does not touch the toggle.**

### 1.4 Illustration
- The grey placeholder is replaced by the three inline SVGs, one per tab: `_includes/personetics/pain-map-illustration-spend.svg`, `-plan.svg`, `-save.svg`, included in each left panel by tab id. Inline (not `<img>`) because the colours are CSS variables.
- Each SVG is 228 × 188, `display: block`, in the unchanged 228 × 188 box. The `<image>` hrefs point at `/assets/personetics/pain-map/*.png`.
- Same box in every tab. Motion: §6.

### 1.5 Left column (260 wide)
- Content: placeholder box → 32px gap → number → 16px gap → label. Right padding 32 (content 228 wide).
- **Top is fixed:** content starts **79.5px** below the top of main, in every tab. (79.5 = Figma's centred position with a 2-line label.) Image, number and label start at the same position in every tab. Content is top-aligned, never centred.
- Number: Literata Bold 700, 58px, line-height 1.16, letter-spacing 2.32px, `--primitive-black`. One line.
- Label: Literata Light 300, 26px, line-height 1.22, `--primitive-black`. Meant to be up to 2 lines. A 3rd line is allowed and grows downward only. Anything past the bottom of main is clipped and reported (§1.8).
- Number and label follow the **tab only**; opening rows never changes them.

### 1.6 Right column (540 × 526, fixed in every state) — replaced in phase 2
- **2 or 3 rows per tab**, from the sync. Rows separated by row dividers (§1.2).
- Row width 540 always; a row never changes the column's size.
- At most one row open.
- **Padding rule (replaces the phase-1 "21px fixed / closed rows share the rest").** Every row, open or closed, has the same top and bottom padding `p`. `p` is whatever is left of the 526px after the contents are placed: `p = (526 − Σ contents) / (2 × n)`, `n` = number of rows. Contents: a closed row's content is **59.44px** (number 27 + 12 gap + title 20.44, as drawn in Figma); the open row's content is its header **71.36px** (40 number + 8 gap + 23.36 title) plus its quotes block. Row height = content + 2p. So `p` shrinks as the open row's text grows. Figma check values for a 3-row tab: all closed ≈ 58 (Figma 58.17), four quotes open 25.67, five quotes open ≈ 21. A difference above 0.5px from Figma is reported.
- **Max open content = 282px** (header + quotes; the Figma `open` frame with 5 quotes). The quotes block is shortened to `282 − header` if its natural height is larger; the rest is clipped and reported (§1.8), never scrolled. Same 282 limit for 2-row tabs.
- The mechanism for all of this is in §3.4 and the reference code.

**Row, both states** (one heading, two sizes)
- One heading made of number + title, laid out once at the **open size** (number Literata Bold 700 40px / line-height 1; 8px gap; title Literata Regular 400 16px / line-height 1.46, one line). When the row is closed they are drawn scaled down from their top-left corner: number × 0.675 (= 27px), title × 0.875 (= 14px) and lifted 9px so the closed gap is 12px. They are never re-laid-out at the small size. This is what makes the scale-up smooth (§3.2).
- Text frame: fills the width left by the toggle icon (475.96px = 540 − 16.04 − 48 gap). Horizontal padding 32 on both sides when closed; 32 on the left only when open (title room is therefore 411.96 closed, 443.96 open, measured at the open size).
- Toggle icon: 16.04 wide, flush to the right edge, 48px gap from the text frame. Colour `--primitive-blue-dark`.
- The whole closed row is clickable (cursor pointer). An open row is clickable anywhere (header and quotes), cursor pointer over the whole row (Hadar, 29 Oct).
- No other hover change (open item, §4).

**Quotes** (inside the drawer)
- 19px below the header (the drawer's top padding), horizontal padding 32 (content 476 wide).
- One paragraph per quote, Literata Light Italic 300, **12px, line-height 17.5px** (Hadar, 28 Oct, for readability; Figma has 11/16), `--primitive-black`, **12px between paragraphs** (Figma; Hadar, 29 Oct), exactly as synced. *The reference artifact uses 11/16; the build uses 12/17.5.*

### 1.7 Behaviour — replaced in phase 2
- Clicking a closed row opens it and closes any other open row, in one motion (§3).
- Clicking anywhere in the open row (header, quotes, padding) closes it. The minus is the visible cue.
- Switching tabs resets to the zero state: all rows closed, **instantly with no animation** (the toggle's pill still moves). Coming back to a tab also shows it all closed.
- Load state: Spend selected, all rows closed, no animation.
- Accessibility (Claude's call): the toggle is a `tablist`; each row's header is a `button` with `aria-expanded`; keyboard Enter/Space opens or closes a row; visible focus ring using the project's existing focus style. The plus/minus icons are `aria-hidden`.

### 1.8 Overflow — clip and report, never scroll
- The block never scrolls, inside or outside. Every part clips at its own box (`overflow: hidden`). One exception (29 Oct): the block root `.pain-map` itself does not clip, because the tab pill's overshoot (§1.3, `cubic-bezier(0.34, 1.56, 0.64, 1)`) reaches 21.5px left of the block edge when switching to Spend and must stay visible. Every other part keeps its own clip, so the root clip was redundant for them.
- Nothing about overflow is ever shown on the page.
- Overflow is reported in Claude Code's report, in the build prompt and in every pain map text sync. Checks, per tab:
  - headline wraps or is cut;
  - left number wraps; left label runs past the bottom of main;
  - any row number or title is wider than its room (title room 411.96 closed / 443.96 open, measured at the open size, as in the reference);
  - any open row's natural content (header + quotes) is taller than 282px (open each row to check).
- `pain-map.js` exports one function (`PainMap.checkOverflow`) that runs these checks on the rendered page and returns a list of findings. It opens each row to measure, and leaves the page closed afterwards. Claude Code runs it on the rendered page. If it cannot render the page, the report says so; it never reports "no overflow" without having measured.

### 1.9 Fonts and tokens
- Literata weights used: 300 roman, 300 italic, 400, 500, 600, 700. Pre-flight checks `tokens.css`; any missing weight gets its own `@import` line, following the file's one-weight-per-import rule.
- Text tokens for each style above go in `tokens.css` with the other `--text-*` tokens (the existing `--text-pain-map-*` set stays; the open-size number and title tokens are now used for both states). Colours and spacing only from existing tokens.
- The pain map uses its own font family, "Literata Optical": self-hosted variable Literata (opsz + wght) in `assets/fonts/literata-optical/`, with `font-optical-sizing: auto` and antialiased smoothing on `.pain-map`. Reason: Figma renders Literata with automatic optical size; the site's static files don't, and looked heavier (Hadar confirmed by side-by-side, 28 Oct). Pain map only (Hadar, 28 Oct). Headline uses `--text-pain-map-headline`, not the shared `--text-widget-header`. The font files are ~400 KB each: trim before launch.
- Case study pages are desktop-only (`CLAUDE.md`). No mobile layout.

### 1.10 Placement
- At the `[[VISUAL:painmap]]` marker in section 04, between body paragraphs 1 and 2 (in the article workbench since 28 Oct). Gap above and below = the content column's existing `gap: var(--spacing-64)`. No extra margin.
- Pre-flight confirms the marker is in `briefs/personetics/article-text.md` at that position. If not: STOP and report.

### 1.11 What phase 2 changes in the built phase-1 code
1. **Markup** (`pain-map.njk`): each row becomes one `button` header (number + title in a text frame, plus the toggle icon) followed by the quotes drawer. The separate "closed" and "open" blocks, and the second copy of number and title, go away. `pain-map-plus.svg` is deleted; the toggle icon is two inline SVGs (§3.8, `toggleIcon()`), in the macro, no JS-built markup.
2. **CSS** (`pain-map.css`): the row section is rewritten per §3.8. `flex: 1 1 0` rows and `max-height: calc(282px + 42px)` go; row heights are set by JS. Everything outside the rows (block, headline, tab toggle, left column, rules, font-face) is untouched.
3. **JS** (`pain-map.js`): `layout()` (§3.8) replaces the instant open/close; the click handler gets the close rule; `checkOverflow` is updated for the new structure (one number, one title, the drawer).
4. **Tokens**: no new colour or spacing tokens expected. Motion values are CSS custom properties at the top of `pain-map.css` (or existing motion tokens if `tokens.css` already has the identical values; pre-flight says which).

---

## 2. Text — from the Pain Map Workbench

Contract: text sync v2 (scope doc §1). Summary of what this visual needs:

**Source:** artifact "Pain Map Workbench", `https://claude.ai/code/artifact/f696ee9c-3532-4d3b-8fb5-7f3f7f893081`. Read by Portfolio only, never by Claude Code. Rule (Hadar, 28 Oct): **the website takes exactly what the workbench's design frame shows.**

Per tab (`spend`, `plan`, `save`), from the database:
- **Left number and label:** the `headlines` doc for that tab with `inDesign: true` (else the first not set to `false`). Number = `size`. Label = `mine` if filled, else `text`.
- **Rows:** `clusters` for that tab, ordered by `order`, excluding `inDesign: false`. Title = `title`. Number = `size` of the item named by the cluster's `leadId` (ignore the cluster's own `size`, which is stale). No lead → STOP and ask Hadar.
- **Quotes:** `items` with `cluster` = that row, `kind: "quote"`, excluding `inDesign: false`, ordered by `order`. Text = `mine` if filled, else `raw`.
- **Ignored:** sources, base, calculation, flags, other numbers and notes, merged items, the "Behaviors" count.
- **Block headline** (above the tabs): the workbench has none. Until Hadar supplies it, the sync writes `headline headline` (Figma placeholder).
- A tab with fewer than 2 or more than 3 rows: STOP and ask Hadar.

**Written into** `briefs/personetics/article-text.md`, inside `# 04`, as its own block after the section's `## visual:` blocks:
```
## pain-map
headline: <block headline>

### tab: spend
number: <left number>
label: <left label>

#### row
number: <row number>
title: <row title>
quote: <quote text, one per line>
quote: <…>

#### row
…

### tab: plan
…
```
- `## pain-map` runs to the next `## visual:` or `# NN` or end of file.
- One `quote:` line per quote. Text copied exactly; no typography changes.
- `_data/personeticsText.js` parses it into the section's `painMap: { headline, tabs: [{ id, number, label, rows: [{ number, title, quotes: [...] }] }] }`, HTML-escapes as it does for the rest, and fails the build on anything it can't parse.
- **Order matters:** today's parser fails on a `## pain-map` block. The first pain-map block is written in the same build prompt that adds its parser, never by a sync before it.

---

## 3. Motion — phase 2 (row open/close)

### 3.1 Purpose and feel
Opening a row should read as one drawer sliding open under its header, with the row's number and title growing into the open size as they settle, the evidence (quotes) arriving after the space exists, and the plus turning into the minus that closes it. Quiet, quick, no bounce. The drawer's direction and curve come from the 21st.dev reference `text-reveal-faqs` (ruixen.ui, Radix accordion: height 0 → content height, 0.2s ease-out, top-anchored, no fade). Only the drawer motion is taken from that reference; its layout and its blur text reveal are not used.

### 3.2 Beats
All beats start on the same click. Times in ms from the click (open), 5-quote row.

| Beat | What moves | Start | Duration | Curve |
|---|---|---|---|---|
| Drawer | open row's height, quotes drawer height, every row's top padding, closed rows' height | 0 | 200 | `cubic-bezier(0, 0, 0.58, 1)` (reference CSS `ease-out`) |
| Number | scale 0.675 → 1 (origin top-left) | 0 | 200 | same |
| Title | scale 0.875 → 1, translateY −9px → 0 (origin top-left) | 0 | 200 | same |
| Toggle icon ride | icon container down 5.96px (centres it on the taller header) | 0 | 200 | same |
| Plus → minus | plus rotates 0 → 90° and fades out; minus rotates −90° → 0 and fades in; each about its own centre | 0 | **110** | rotation: drawer curve; fade: linear |
| Quotes in | per quote: opacity 0 → 1 and rise 8px → 0 | 60 + i × 60 (i = quote index from 0) | 300 | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Quotes out (close) | opacity 1 → 0 and fall 0 → 8px | 0, all together | 150 | opacity linear, movement `cubic-bezier(0.23, 1, 0.32, 1)` |
| Close, the rest | everything above in reverse on the drawer curve | 0 | 200 (icon 110) | same |

- **Derived total:** a 5-quote open ends at 60 + 4 × 60 + 300 = **600 ms**; a 1-quote open at 360 ms. The drawer itself is done at 200 ms, so the last quotes land after the space has finished opening.
- **Cascade:** the quotes in an opening drawer arrive in sequence (one after another, document order, 60 ms apart). That is the only cascade. Everything else is simultaneous.
- **Switching rows:** the open row closes and the new one opens on the same click; both run their own beats at once, on the same curve, so the total height never changes.
- **Paint order:** geometric. Nothing is raised above its neighbours; rows clip their own contents.
- **Tab switch:** all rows closed with no animation. The pill's own movement is unchanged.

### 3.3 Reduced motion
`prefers-reduced-motion: reduce`: movement is removed, the crossfades stay. Height, padding, scale, translate, rotation and rise are instant (duration 0, delays 0, no stagger). Opacity changes stay: plus/minus crossfade 110 ms linear, quotes fade 150 ms linear (open and close, no delay). The reduced-motion rules must win over the open-state rules (check specificity). *This differs from the reference code's reduced-motion block, which zeroes everything; use this section's rule, not the reference's.*

### 3.4 How the layout works (so nothing re-flows during the motion)
- JS computes target pixel heights in one function, `layout(openIdx)` (`-1` = all closed), and writes them as inline styles: each row's `height`, each row inner's `padding-top`, the quotes drawer's `height`. CSS transitions do all the motion; JS runs no per-frame code.
- Measurements for the open row: `headOpen` = the header's `offsetHeight` (with the row already marked open, so the 71.36px open size), `natural` = the quotes block's inner height, `qh = min(natural, max(0, 282 − headOpen))`.
- `p = (526 − contents) / (2n)` as in §1.6. Row height = content + 2p. `padding-top = p`; the bottom padding is the remainder inside the fixed row height.
- Initial render and tab switch add a `no-anim` class (`transition: none` on everything), build and lay out the rows, force a reflow (`void el.offsetWidth`), then remove the class.
- The number/title scale values live in CSS custom properties on the row (`--ns`, `--ts`, `--ty`, `--iy`), flipped by the open modifier; the scale itself is a plain CSS transform transition.

### 3.5 Exceptions to the animation standard, stated
- **Layout properties are animated** (height, padding-top). Normally banned; accepted here because the effect is the drawer itself, the column is a fixed 540 × 526 with `overflow: hidden`, and the reference does the same.
- **Plain CSS transitions on a user click**, not a scripted pure-function-of-time animation. The standard's scripted-timeline rules do not apply; the beats table is the spec.

### 3.6 Not in this phase
Illustrations and their animation (§6); tab-content transition; row hover state; the headline and left column (they never move).

### 3.7 Approved values still carrying an assumption
- Quote rise **8px** is Claude's default, not drawn in Figma. Hadar saw it in the reference and did not change it. Confirm in browser.
- Scaled number/title are 0.44px different from a true 27px / 14px layout in places (sub-pixel; accepted).

### 3.8 Reference code — port this, do not re-derive
Source: artifact "Pain Map Drawer", version 7, approved by Hadar 29 Oct. **Port this. Code wins over any prose above; if the two disagree, STOP and report.** Only the pain map is pasted (not the test strip, the placeholder data, the page chrome, or the tab toggle).

**What changes in the port (and nothing else):**
- Class names: reference → built BEM, `pain-map-row` family. `.row` → `.pain-map-row`; `.row__inner` → `.pain-map-row__inner`; `.row__head` → `.pain-map-row__head`; `.row__text` → `.pain-map-row__text`; `.row__num` → `.pain-map-row__number`; `.row__title` → `.pain-map-row__title`; `.tg` → `.pain-map-row__toggle`, its svgs `.pain-map-row__toggle-plus` / `-minus`; `.quotes` → `.pain-map-row__quotes`, `.quotes__in` → `.pain-map-row__quotes-inner`, its `p` → `.pain-map-row__quote`; `.is-open` → the existing open modifier `.pain-map-row--open` (pre-flight confirms its name). Pre-flight confirms the other existing names.
- Tokens: reference colour and font variables (`--primitive-*`, `--serif`) → the built tokens (`--primitive-blue-dark`, `--primitive-grey-dark`, `--primitive-black`, the `--text-pain-map-*` set, "Literata Optical"). Spacing numbers that match an existing spacing token use the token (32 → `--spacing-32`, 8 → `--spacing-8`, 48 → `--spacing-48` if it exists); the rest (19, 21.24, 16.04, 5.96, 59.44 …) are Figma-derived values and stay literal with a comment saying where they come from.
- Quote font: **12px / 17.5px** (the reference has 11 / 16). Quote gap: **12px** (the reference has 8px, `margin: 0 0 8px`). The quote margins must actually show on the page: the first build had them overridden by another rule; verify in the browser that three quotes are 12px apart.
- Click: the row listener closes an open row on a click anywhere in it (reference only closes from `.row__head`). The open row's cursor is pointer over the whole row (reference has `cursor: default` there).
- Reduced-motion block: replaced by §3.3.
- `--idur` is **110ms** (reference file now says 110; this note exists because earlier versions said 120).
- Motion variables (`--dur`, `--ease`, `--ease-out`, `--idur`, `--rise`, `--k`) live on `.pain-map` instead of `:root`, and `--k` (the test strip's slow-motion multiplier) is removed: replace `calc(X * var(--k))` with `X`.
- Markup: written in Nunjucks in the macro; the plus/minus SVGs are inline in the template (paths exactly as in `toggleIcon()`), not JS-built. The quotes' `--i` index is written inline per quote (`style="--i: 0"`, etc.) by the macro.
- Not ported: the `instant-size` / `instant-text` test classes, the `.lab` strip, the `applyMotion` function, the placeholder `TABS` data (real data comes from the macro), the page `body`/`.page`/`.note` styles, `PRESETS`.
- `render()` becomes the tab-switch handler's reset (rows are rendered by the macro; on tab switch: add `no-anim`, close all, `layout(-1)`, reflow, remove `no-anim`).
- Constants: `MAIN_H = 526` and `MAX_OPEN = 282` (the existing `OPEN_CONTENT_MAX`); `CLOSED_VISUAL` stays derived (27 + 12 + 16 × 1.46 × 14/16).
- `PainMap.checkOverflow` is updated per §1.8 for the new structure.

**CSS (reference, pain-map rows):**

```css
:root {  /* motion values, as in the reference */
  --dur: 200ms;
  --ease: cubic-bezier(0, 0, 0.58, 1);
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --k: 1;
  --rise: 8px;
  --idur: 110ms;
}

/* Rows: height, top padding and the quotes drawer animate together on one curve. */
.row { box-sizing: border-box; overflow: hidden; cursor: pointer; transition: height var(--dur) var(--ease); }
.row + .row { border-top: 1px solid var(--primitive-grey-dark); }
.row.is-open { cursor: default; }
.row__inner { box-sizing: border-box; padding: 21px 0; transition: padding-top var(--dur) var(--ease); }
.row__head {
  display: flex; align-items: center; gap: 48px; width: 100%; margin: 0; padding: 0; border: 0; background: none;
  font: inherit; color: inherit; text-align: left; cursor: inherit;
}
.row__head:focus-visible { outline: 2px solid var(--primitive-blue-dark); outline-offset: -2px; }
/* Figma 2004:51870: the text frame fills what the icon leaves (540 - 16.04 - 48 gap = 475.96);
   closed it keeps 32 on both sides, open only 32 on the left. */
.row__text { box-sizing: border-box; flex: 1 1 auto; min-width: 0; padding: 0 32px; }
.row.is-open .row__text { padding-right: 0; }
/* Number and title are always laid out at their open size (40px / 16px) and scaled down
   when closed: 27/40 = 0.675, 14/16 = 0.875. Both scale from the top-left, and the title also
   rides 9px up (closed gap 12 vs open gap 8, minus the shrunk number: 48 - 39). Opening
   transitions all three to identity on the drawer's curve, so nothing re-flows. */
.row { --ns: 0.675; --ts: 0.875; --ty: -9px; --iy: 0px; }
.row.is-open { --ns: 1; --ts: 1; --ty: 0px; --iy: 5.96px; }
.row__num {
  display: block; font: 700 40px/1 var(--serif);
  transform-origin: 0 0; transform: scale(var(--ns));
  transition: transform var(--dur) var(--ease);
}
.row__title {
  display: block; margin-top: 8px; font: 400 16px/1.46 var(--serif); white-space: nowrap; overflow: hidden;
  transform-origin: 0 0; transform: translateY(var(--ty)) scale(var(--ts));
  transition: transform var(--dur) var(--ease);
}
/* Plus / minus toggle, flush right. Closed it is centred on the 59.44px visual text block
   (21.24 + 8.485 = 29.72); open it is centred on the 71.36px header, so it rides down 5.96px.
   Two stacked icons (Hadar's SVGs, unchanged): the plus turns 90 degrees and fades out while the
   minus turns in from -90 degrees. Each rotates about its own centre. */
.tg {
  position: relative; flex: none; align-self: flex-start; width: 16.04px; height: 16.97px; margin-top: 21.24px;
  color: var(--primitive-blue-dark);
  transform: translateY(var(--iy));
  transition: transform var(--dur) var(--ease);
}
/* The turn and crossfade have their own, shorter duration (--idur); the icon's ride down with the row stays on the drawer's. */
.tg svg { position: absolute; left: 0; overflow: visible; transition: transform calc(var(--idur) * var(--k)) var(--ease), opacity calc(var(--idur) * var(--k)) linear; }
.tg__plus { top: 0; transform-origin: 8.02px 8.485px; }
.tg__minus { top: 7.04px; transform-origin: 8.02px 1.446px; opacity: 0; transform: rotate(-90deg); }
.row.is-open .tg__plus { opacity: 0; transform: rotate(90deg); }
.row.is-open .tg__minus { opacity: 1; transform: none; }
.row.is-open .row__head { cursor: pointer; }
.pm.instant-size .row__num, .pm.instant-size .row__title { transition: none; }

.quotes { height: 0; overflow: hidden; transition: height var(--dur) var(--ease); }
.quotes__in { padding: 19px 32px 0; }
/* Quotes arrive one after another once the drawer is opening: fade + rise, strong ease-out,
   60 ms head start and 60 ms between quotes (--i is the quote's index). Closing is a quick
   fade with no stagger so the text is gone before the drawer shuts on it. */
.quotes__in p {
  margin: 0 0 8px; font: italic 300 11px/16px var(--serif);
  opacity: 0; transform: translateY(var(--rise));
  transition: opacity calc(150ms * var(--k)) linear, transform calc(150ms * var(--k)) var(--ease-out);
}
.quotes__in p:last-child { margin-bottom: 0; }
.row.is-open .quotes__in p {
  opacity: 1; transform: none;
  transition:
    opacity calc(300ms * var(--k)) var(--ease-out) calc((60ms + var(--i) * 60ms) * var(--k)),
    transform calc(300ms * var(--k)) var(--ease-out) calc((60ms + var(--i) * 60ms) * var(--k));
}
.pm.instant-text .quotes__in p { opacity: 1; transform: none; transition: none; }

.pm.no-anim *, .pm.no-anim *::before, .pm.no-anim *::after { transition: none !important; }

@media (prefers-reduced-motion: reduce) {
  .pm *, .pm *::before, .pm *::after { transition-duration: 0s !important; transition-delay: 0s !important; }
}
```

**Markup produced per row (reference `buildRow`, DOM shape to match):**

```
.row
  .row__inner
    button.row__head [aria-expanded]
      span.row__text
        span.row__num
        span.row__title
      span.tg [aria-hidden]
        svg.tg__plus
        svg.tg__minus
    .quotes
      .quotes__in
        p [--i]  (one per quote)
```

**JS (reference):**

```js
  var MAIN_H = 526, MAX_OPEN = 282;
  var CLOSED_VISUAL = 27 + 12 + 16 * 1.46 * (14 / 16); // closed text block as drawn: 59.44px

  // Hadar's two SVGs, paths unchanged; fill follows the token through currentColor.
  function toggleIcon() {
    return '<span class="tg" aria-hidden="true">' +
      '<svg class="tg__plus" width="17" height="17" viewBox="0 0 17 17" fill="none" focusable="false">' +
      '<path d="M7.9048 16.9664C7.07425 16.9664 6.40096 16.2931 6.40096 15.4626V11.7171C6.40096 10.6126 5.50553 9.71712 4.40096 9.71712H1.446C0.647397 9.71712 0 9.06972 0 8.27112C0 7.47252 0.647396 6.82512 1.446 6.82512H4.40096C5.50553 6.82512 6.40096 5.92969 6.40096 4.82512V1.50384C6.40096 0.673293 7.07425 0 7.9048 0C8.73535 0 9.40864 0.673293 9.40864 1.50384V4.82512C9.40864 5.92969 10.3041 6.82512 11.4086 6.82512H14.595C15.3936 6.82512 16.041 7.47252 16.041 8.27112C16.041 9.06972 15.3936 9.71712 14.595 9.71712H11.4086C10.3041 9.71712 9.40864 10.6126 9.40864 11.7171V15.4626C9.40864 16.2931 8.73535 16.9664 7.9048 16.9664Z" fill="currentColor"/></svg>' +
      '<svg class="tg__minus" width="17" height="3" viewBox="0 0 17 3" fill="none" focusable="false">' +
      '<path d="M6.40096 2.892H1.446C0.647397 2.892 0 2.2446 0 1.446C0 0.647396 0.647396 0 1.446 0H6.40096H9.40864H14.595C15.3936 0 16.041 0.647396 16.041 1.446C16.041 2.2446 15.3936 2.892 14.595 2.892H9.40864H6.40096Z" fill="currentColor"/></svg>' +
      '</span>';
  }

  function buildRow(data, i) {
    var row = document.createElement("div");
    row.className = "row";
    var inner = document.createElement("div");
    inner.className = "row__inner";
    var head = document.createElement("button");
    head.type = "button";
    head.className = "row__head";
    head.setAttribute("aria-expanded", "false");
    var text = document.createElement("span");
    text.className = "row__text";
    var num = document.createElement("span");
    num.className = "row__num";
    num.textContent = data.num;
    var title = document.createElement("span");
    title.className = "row__title";
    title.textContent = data.title;
    text.appendChild(num);
    text.appendChild(title);
    head.appendChild(text);
    head.insertAdjacentHTML("beforeend", toggleIcon());
    var quotes = document.createElement("div");
    quotes.className = "quotes";
    var qin = document.createElement("div");
    qin.className = "quotes__in";
    data.quotes.forEach(function (q, qi) {
      var p = document.createElement("p");
      p.style.setProperty("--i", qi);
      p.textContent = q;
      qin.appendChild(p);
    });
    quotes.appendChild(qin);
    inner.appendChild(head);
    inner.appendChild(quotes);
    row.appendChild(inner);
    // Closed row: anywhere opens it. Open row: only the header (number, title, minus) closes it.
    row.addEventListener("click", function (e) {
      if (!row.classList.contains("is-open")) layout(i);
      else if (e.target.closest(".row__head")) layout(-1);
    });
    return row;
  }

  // Sets every row's target height, top padding and drawer height. CSS transitions do the motion.
  function layout(openIdx) {
    rows.forEach(function (r, i) {
      var open = i === openIdx;
      r.classList.toggle("is-open", open);
      r.querySelector(".row__head").setAttribute("aria-expanded", open ? "true" : "false");
    });
    var n = rows.length, qh = 0, co = 0;
    if (openIdx >= 0) {
      var r0 = rows[openIdx];
      var headOpen = r0.querySelector(".row__head").offsetHeight;
      var natural = r0.querySelector(".quotes__in").offsetHeight;
      qh = Math.min(natural, Math.max(0, MAX_OPEN - headOpen)); // clipped past 282, never scrolls
      co = headOpen + qh;
    }
    // Every row gets the same top and bottom padding; it is whatever is left of the 526px once the
    // contents are placed, so it shrinks as the open row's text grows (all closed: 58.17, four
    // quotes: 25.67, five quotes: 21).
    var contents = openIdx >= 0 ? co + (n - 1) * CLOSED_VISUAL : n * CLOSED_VISUAL;
    var pad = (MAIN_H - contents) / (2 * n);
    rows.forEach(function (r, i) {
      var open = i === openIdx;
      r.style.height = ((open ? co : CLOSED_VISUAL) + 2 * pad) + "px";
      r.querySelector(".row__inner").style.paddingTop = pad + "px";
      r.querySelector(".quotes").style.height = (open ? qh : 0) + "px";
    });
  }

  function render() {
    var t = TABS[tabIdx];
    pm.classList.add("no-anim");
    document.getElementById("leftNum").textContent = t.num;
    document.getElementById("leftLabel").textContent = t.label;
    right.textContent = "";
    rows = t.rows.map(buildRow);
    rows.forEach(function (r) { right.appendChild(r); });
    layout(-1);
    void pm.offsetWidth; // commit the no-transition state before re-enabling
    pm.classList.remove("no-anim");
  }
```

### 3.10 Decisions from the build pre-flight (29 Oct)
- **Row divider:** keep the built `box-shadow: inset 0 1px` (no layout cost). Do not switch to the reference's `border-top`; the padding maths in §1.6 assumes the divider takes no height.
- **Tab panels:** the page has one panel per tab and a hidden panel measures 0. Keep a current-panel `rows` list; on tab switch unhide the new panel, then run the reset (`no-anim`, `layout(-1)`, reflow, remove `no-anim`). Measure only in a visible panel.
- **Click handler:** on the row element, as in the reference (the whole closed row is clickable). Remove the old per-button handler.
- **Focus:** remove the old "move focus to the open block" handling; the header button stays in place, so focus stays on it.
- **`checkOverflow`:** title and number are `nowrap`, so compare `scrollWidth` to the room (title 411.96 closed / 443.96 open; number to its text frame), not line counts.
- **Motion values:** six local custom properties at the top of `pain-map.css` (`--dur`, `--ease`, `--ease-out`, `--idur`, `--rise`, plus stagger step/head start). No reuse of `--ease-section-header-entrance`; `tokens.css` has no duration tokens.
- **48px header gap:** literal with a Figma comment; no new token. Unused `--text-pain-map-row-number` / `-row-title` stay in `tokens.css` for now.
- **Names:** `__head`, `__toggle`, `__toggle-plus`, `__toggle-minus`, `__quotes-inner`; `OPEN_CONTENT_MAX` renamed `MAX_OPEN`. Keep `aria-controls` from the header to the drawer id.
- All-closed padding computes to 57.95 vs Figma 58.17 (0.22px): within the 0.5px limit.

### 3.11 Quote gap and the 282px limit (29 Oct)
Quotes block room = 282 − 71.36 header − 19 top gap = 191.64px. At 12px / 17.5px a quote of up to ~160 characters wraps to 2 lines. With the 12px gap, a 5-quote row fits if its quotes total 8 lines or fewer (4 × 12 + 8 × 17.5 = 188); beyond that the last quote clips. A clip is a safety net, never an accepted outcome: `checkOverflow` reports it and the text is trimmed.

### 3.9 Checklist for the build (Claude Code reports each as pass / fail / not measured)
- [ ] Right column is exactly 540 × 526 in every frame: all closed, each row open, mid-motion. No scrollbar anywhere.
- [ ] Row padding values within 0.5px of §1.6's check values (all closed, four quotes, five quotes).
- [ ] Number 40px / title 16px when open; scaled to 27px / 14px visual when closed.
- [ ] Beats table matches: 200 / 110 / 300, stagger 60 + 60, close 150 (read from the computed styles).
- [ ] Closed row: click anywhere opens. Open row: a click anywhere in it closes it.
- [ ] Tab switch resets with no animation; load state all closed.
- [ ] Reduced motion per §3.3.
- [ ] `PainMap.checkOverflow()` run on the rendered page, findings reported.
- [ ] No hardcoded colours or spacing outside the Figma-derived literals, which are commented.

---

## 4. Open — do not build now
- **Row hover state** — Hadar wants one, not designed yet. **Raise before motion is closed.**
- Tab-content transition (the toggle's own movement already ships in phase 1).
- Illustration animation: the tab-switch transition is specced in §6; the Save illustration's interaction is specced in §7. Spend's interaction is specced in §8. Plan's interaction is specced in §9. Coins turning on Save (§7.8): undecided.
- Figma frame `closed` (`2003:51642`) still shows the old circle button; update it to the plus or delete it so it cannot mislead.

## 5. Open — content, decide later (Hadar, 28 Oct)
- **Source caption.** The article workbench's note on this visual: the caption must say the numbers come from public studies, not the partner banks' own research. Not in Figma. Not built.
- **Block headline** (above the tabs): placeholder until Hadar supplies it (§2).

---

## 6. Illustration transition on tab switch (phase 2b, 29 Oct 2026)

Status: specced and approved by Hadar in a playable reference. Build not started. Commit this spec before building.

> **Conflict rule.** Same as the top of this file: if any number here conflicts with the existing layout or code, the existing source wins. STOP and report.

### 6.0 Definition of done
- **What Hadar looks at:** `/case-studies/personetics/`, section 04, next to the approved reference: artifact "Pain Map Transition", `https://claude.ai/artifact/XeYZJSEUBGKMkVWsf3AmQj`, version 9, speed slider at 1.20. She switches between every pair of tabs in both directions, switches again in the middle of a move, and clicks the tab that is already selected.
- **The numbers that matter** (playback speed 1.2×, derived from the beats below): arriving takes Plan 646 ms, Save 763 ms, Spend 812 ms; leaving takes 1 / 1.4 of that. A build more than 15% off is a defect: report it, do not tune it. The settled illustration equals the static one in §1.4 (same look as the static partial), and every position in the block is unchanged.
- **Out of scope:** the number, label and rows still swap instantly on click, exactly as in phase 1 (their transition is a separate open item); row motion; hover; commit (Hadar QAs first).

### 6.1 Purpose (animation-planning-standard §1)
State indication and delight. The illustration shows which tab is active. Every illustration is born from and returns to the same seed, so any tab can hand over to any other.

### 6.2 What happens
Times below are at 1.0×, the reference's own clock. The page plays everything 1.2× faster (§6.9, item 6).

**The seed:** a black circle, radius 5, at the illustration's centre (114, 94). Every illustration starts from it and ends in it.

**Leaving a tab** plays the arrival of that tab backwards from the current moment, 1.4× faster, down to the seed. **Arriving** plays forwards from the seed. Switching again mid-move reverses from wherever the motion is.

| Tab | Beats (ms, 1.0×) | Total (1.0×) |
|---|---|---|
| Plan | 0–300 the black ellipse (layer 4) grows from the seed circle to its own width, 0–200 to its own height. 180–600 it travels down to its place at the bottom. The other rings leave the seed's shape one after another (start 190 + 35 × n, n = order by distance from the centre, 380 each) and open to their own shape and place, fading in over the first 30%. When the dotted ring is 75% in place, the red ellipse (layer 2) appears on it and rises to the top (340). Items pop on their rings from scale 0, each at its own seeded time, with a spin. | 775 |
| Save | 0–240 the seed splits in two (liquid), 130–380 each splits again, giving four dots. Each dot stretches into its line like liquid: it gets thinner as it gets longer, no shrink step (starts 380, 405, 430, 455; 300 each). Items pop on their lines at seeded times. | 915 |
| Spend | 0–240 the seed splits and the halves fly apart: one to the left end of the lower line, one to the right end of the upper line. 200 and 230 (360 each) each draws its line back across the artboard as a pen, shrinking to hairline thickness and vanishing at the far end. When both lines have crossed the middle of the artboard, the scalloped ring (layer 4) spins in (300). 160 ms later the other objects pop in between the lines, the boat first. | 974 |

At 1.2×: 646, 763 and 812 ms. Totals are derived, not fixed.

### 6.3 Behaviour
- Load state: Spend selected, its illustration settled. No entrance at load, nothing waits on `ViewportGate`.
- The transition starts only from a click on a tab button. `setTab` and `checkOverflow` run without starting it.
- Clicking the selected tab does nothing.
- The animation loop runs only while something moves and stops once the target scene is settled.
- Everything outside the illustration behaves as in phase 1 (§1.7, phase 2 row motion).

### 6.4 Reduced motion (standard §8)
The illustration tells which tab is active, so it still changes. No splits, drawing, travel, spin or pop. On a tab click: the illustration fades out over 75 ms, swaps to the target's settled state, fades in over 75 ms, linear.

### 6.5 Exceptions to the animation standard, stated
- **Elements pop from scale 0.** Hadar's call. The standard says never scale(0) on an entrance.
- **Not transform/opacity only:** the dots and pens are SVG attributes, Spend's lines are revealed by `stroke-dashoffset`, and the splits use an SVG filter (metaball, the same technique as the problem statement). All of it sits on small elements and runs under 1 s. The filter is removed once its blur reaches 0.
- **Duration is above the UI ceiling** (standard §0, 300 ms). Hadar set the speed by eye on the reference.
- **Leaving is the arrival played backwards**, so exits ease in. Accepted.
- **User-triggered, not a scripted narrative scene**, but every frame is still a pure function of `(scene, t)`: no accumulated state.

### 6.6 Paint order (standard §7a)
Static, fixed DOM order, valid because it never changes during the motion: Plan keeps the partial's own order. Save: the four dots (which become the lines) first, then all items, so the lines are always behind the objects. Spend: the two lines, then the two pens, then the items.

### 6.7 Markup and CSS (Claude's call; layout positions do not change)
- One illustration stage replaces the three per-panel illustrations. `.pain-map__left` becomes `display: flex; flex-direction: column; gap: var(--spacing-32); box-sizing: border-box; padding: 79.5px var(--spacing-32) 0 0` (the values `.pain-map__left-panel` has today). `.pain-map__left-panel` keeps only `.pain-map__left-text` and loses its height, padding and gap.
- `.pain-map__illustration` (228 × 188, `position: relative`) contains three `.pain-map__scene` boxes, one per tab (`data-tab`), each `position: absolute; inset: 0` and holding that tab's existing SVG partial. Without JS only the Spend scene is visible.
- A zero-size, absolutely positioned `<svg>` inside `.pain-map__illustration` holds the one metaball filter (`filterUnits="userSpaceOnUse" x="0" y="0" width="228" height="188"`). It is not `display: none`, because a filter inside a `display: none` SVG does not apply.
- The filter, from the approved reference, version 9:
  ```html
  <filter id="goo" filterUnits="userSpaceOnUse" x="0" y="0" width="228" height="188" color-interpolation-filters="sRGB">
    <feGaussianBlur id="gooBlur" in="SourceGraphic" stdDeviation="2.5" result="b"></feGaussianBlur>
    <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"></feColorMatrix>
  </filter>
  ```
  `stdDeviation` 2.5 is the initial attribute only. If the §6.8 engine code sets `stdDeviation` per frame, the code wins. Do not reuse the problem statement's filter (800 × 302, `stdDeviation` 6). In the port the ids carry the `pain-map-` prefix (§6.9, item 8).
- The three partials stay plain static SVG, unchanged. The script prepares them at init (§6.9).
- New file `js/personetics/pain-map-illustration.js`, loaded from the Personetics page the way `pain-map.js` is. It listens to the tab buttons' clicks itself.

### 6.8 Reference code (approved, version 9): port this, do not re-derive
Where the prose and the code disagree, the code wins. This is the engine from the playable page. The page's own controls (speed, shrink, rapid switching, scrub, readout) are not ported.

```js
// ---------- Easing: project tokens (animation-planning-standard §2) ----------
function bezier(x1, y1, x2, y2) {
  const f = (a, b, t) => 3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
  return function (x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 28; i++) { t = (lo + hi) / 2; if (f(x1, x2, t) < x) lo = t; else hi = t; }
    return f(y1, y2, t);
  };
}
const EASE_OUT = bezier(0.23, 1, 0.32, 1);          // entering / exiting
const EASE_IO = bezier(0.77, 0, 0.175, 1);          // moving / morphing on screen
const POP = bezier(0.175, 0.885, 0.32, 1.275);      // entrance overshoot
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const seg = (t, start, dur, ease) => ease(clamp((t - start) / dur));
const lerp = (a, b, k) => a + (b - a) * k;
const $ = id => document.getElementById(id);

const CX = 114, CY = 94, SEED_R = 5;
let shrinkR = 5;                 // dot radius just before it stretches into a line
const EXIT_FACTOR = 1.4;           // exits play 1.4x faster than entrances
// Seeded, never Math.random(): a scrub must reproduce the same frame.
const JITTER = [0, 70, 25, 100, 45, 85, 10, 60, 110, 35, 90, 15, 55, 95, 30, 75, 5, 65];

const root = $("stage");
const sceneEls = { plan: $("scene-plan"), save: $("scene-save"), spend: $("scene-spend") };
function bboxOf(g) { const b = g.getBBox(); return { cx: b.x + b.width / 2, cy: b.y + b.height / 2, w: b.width, h: b.height }; }
const pe = scene => Array.prototype.slice.call(sceneEls[scene].querySelectorAll(".pe")).map(g => Object.assign({ g, i: +g.dataset.i }, bboxOf(g)));

// Non-scaling strokes are measured in screen pixels, so their weight follows the stage's display scale (2x here, 1x on the page).
const strokeEls = Array.prototype.slice.call(document.querySelectorAll("[vector-effect]")).map(el => ({
  el, w: parseFloat((el.getAttribute("style").match(/stroke-width:([\d.]+)/) || [0, 1])[1]),
  dash: (el.getAttribute("stroke-dasharray") || "").split(/[\s,]+/).filter(Boolean).map(Number)
}));
function applyStrokeScale() {
  const k = root.getBoundingClientRect().width / 228;
  strokeEls.forEach(s => {
    s.el.style.strokeWidth = (s.w * k).toFixed(3);
    if (s.dash.length) s.el.style.strokeDasharray = s.dash.map(v => (v * k).toFixed(3)).join(" ");
  });
}
applyStrokeScale(); window.addEventListener("resize", applyStrokeScale);

// ---------- PLAN: the black bottom ellipse is the seed. It starts as the small circle, grows to its own shape,
// then travels down to the bottom of the stack while the other five rings peel off the same spot. ----------
const PLAN_BLACK = 4, PLAN_RED = 2, PLAN_DOTTED = 9;                                             // layer 4 = the black ellipse at the bottom
const PLAN_RING_LINES = [2, 3, 4, 5, 7, 9];
const PLAN_ITEM_PARENT = { 6: 3, 8: 5, 10: 9, 11: 7, 12: 3, 13: 9 };   // item layer -> the ring it sits on
const PLAN_ROT = { 6: -40, 8: 25, 10: 90, 11: 30, 12: 0, 13: -30 };

function makePlan() {
  const all = pe("plan");
  const rings = all.filter(e => PLAN_RING_LINES.includes(e.i));
  const items = all.filter(e => PLAN_ITEM_PARENT[e.i]);
  const black = rings.find(r => r.i === PLAN_BLACK);
  const red = rings.find(r => r.i === PLAN_RED), dotted = rings.find(r => r.i === PLAN_DOTTED);
  const others = rings.filter(r => r !== black && r !== red).sort((a, b) => Math.abs(a.cy - CY) - Math.abs(b.cy - CY));
  black.start = 180; black.dur = 420;
  others.forEach((r, n) => { r.start = 190 + 35 * n; r.dur = 380; });
  // The red ellipse is born on the dotted ring (same colour, same shape) once that ring is nearly in place, then rises to the top.
  let tRed = 0;
  while (seg(tRed, dotted.start, dotted.dur, EASE_OUT) < 0.75) tRed++;
  red.start = tRed + 40; red.dur = 340; red.fadeStart = tRed;
  items.forEach((it, n) => {
    it.ring = rings.find(r => r.i === PLAN_ITEM_PARENT[it.i]);
    it.start = it.ring.start + 170 + JITTER[n];
    it.dur = 260;
  });
  const T = Math.max.apply(null, rings.map(r => r.start + r.dur).concat(items.map(i => i.start + i.dur)));
  const bRx = black.w / 2, bRy = black.h / 2;
  function render(t) {
    // The black ellipse's current shape: circle r5 -> its own width, then its own height.
    const sxB = lerp(SEED_R / bRx, 1, seg(t, 0, 300, EASE_IO)), syB = lerp(SEED_R / bRy, 1, seg(t, 0, 200, EASE_OUT));
    black.k = seg(t, black.start, black.dur, EASE_OUT);
    black.g.setAttribute("transform", `translate(${black.cx} ${lerp(CY, black.cy, black.k)}) scale(${sxB} ${syB}) translate(${-black.cx} ${-black.cy})`);
    others.forEach(r => {
      r.k = seg(t, r.start, r.dur, EASE_OUT);
      // Each ring leaves the seed's own shape, then opens to its own.
      const Y = lerp(CY, r.cy, r.k), sx = lerp(sxB, 1, r.k), sy = lerp(syB * bRy / (r.h / 2), 1, r.k);
      r.g.setAttribute("transform", `translate(${r.cx} ${Y}) scale(${sx} ${sy}) translate(${-r.cx} ${-r.cy})`);
      r.g.style.opacity = clamp(r.k / 0.3);
    });
    red.k = seg(t, red.start, red.dur, EASE_OUT);
    red.g.setAttribute("transform", `translate(${red.cx} ${lerp(dotted.cy, red.cy, red.k)}) scale(1 ${lerp((dotted.h / 2) / (red.h / 2), 1, red.k)}) translate(${-red.cx} ${-red.cy})`);
    red.g.style.opacity = seg(t, red.fadeStart, 80, x => x);
    items.forEach(it => {
      const s = seg(t, it.start, it.dur, POP), rot = PLAN_ROT[it.i] * (1 - seg(t, it.start, it.dur, EASE_OUT));
      const dy = (1 - it.ring.k) * (CY - it.ring.cy);
      it.g.setAttribute("transform", `translate(0 ${dy}) translate(${it.cx} ${it.cy}) rotate(${rot}) scale(${Math.max(s, 0.0001)}) translate(${-it.cx} ${-it.cy})`);
      it.g.style.opacity = s > 0.001 ? 1 : 0;
    });
  }
  return { T, render };
}

// ---------- SAVE: seed circle splits 1 -> 2 -> 4 (liquid), each dot stretches into its line, items pop ----------
const SAVE_LINES = [68.75, 119.75, 18.75, 170.75];     // centre of each hairline; first two are the inner pair
function makeSave() {
  const items = pe("save");
  const dots = Array.prototype.slice.call(document.querySelectorAll(".sd"));
  const lineStart = [380, 405, 430, 455];
  items.forEach((it, n) => {
    let best = 0;
    SAVE_LINES.forEach((y, li) => { if (Math.abs(y - it.cy) < Math.abs(SAVE_LINES[best] - it.cy)) best = li; });
    it.line = best;
    it.start = lineStart[best] + 120 + JITTER[n % JITTER.length];
    it.dur = 240;
    it.rot = it.g.querySelector("image") ? (n % 2 ? 25 : -25) : it.g.querySelector("circle") ? 0 : (n % 2 ? 90 : -90);
  });
  const T = Math.max.apply(null, items.map(i => i.start + i.dur).concat(lineStart.map(s => s + 300)));
  const goo = $("gooBlur"), dotsG = $("save-dots");
  function render(t) {
    const s1 = seg(t, 0, 240, EASE_IO), s2 = seg(t, 130, 250, EASE_IO);
    const yA = lerp(CY, SAVE_LINES[0], s1), yB = lerp(CY, SAVE_LINES[1], s1);
    const ys = [yA, yB, lerp(yA, SAVE_LINES[2], s2), lerp(yB, SAVE_LINES[3], s2)];   // inner A, inner B, outer A, outer B
    const gooK = 1 - seg(t, 240, 90, x => x);
    const r = lerp(SEED_R, shrinkR, seg(t, 300, 140, EASE_IO));   // dots get smaller first
    dots.forEach((d, i) => {
      const hk = seg(t, lineStart[i], 300, EASE_OUT);
      const w = lerp(2 * r, 228, hk);
      const h = Math.max(0.5, (4 * r * r) / w);   // stretches like liquid: the thinner, the longer, no pause
      d.setAttribute("x", CX - w / 2); d.setAttribute("y", ys[i] - h / 2);
      d.setAttribute("width", w); d.setAttribute("height", h); d.setAttribute("rx", h / 2);
      d.style.fill = `color-mix(in srgb, #6b6c72 ${(hk * 100).toFixed(1)}%, #393a3d)`;
    });
    if (gooK > 0.02) { goo.setAttribute("stdDeviation", (SEED_R * 0.5 * gooK).toFixed(2)); dotsG.setAttribute("filter", "url(#goo)"); }
    else dotsG.removeAttribute("filter");
    items.forEach(it => {
      const s = seg(t, it.start, it.dur, POP), rot = it.rot * (1 - seg(t, it.start, it.dur, EASE_OUT));
      it.g.setAttribute("transform", `translate(${it.cx} ${it.cy}) rotate(${rot}) scale(${Math.max(s, 0.0001)}) translate(${-it.cx} ${-it.cy})`);
      it.g.style.opacity = s > 0.001 ? 1 : 0;
    });
  }
  return { T, render };
}

// ---------- SPEND: the seed splits in two and the halves fly apart, one to the left end of the lower line and one to the
// right end of the upper line. Each draws its line back across the artboard as a pen (as in the problem-statement entrance),
// shrinking to hairline as it goes. When both lines have crossed the middle, the scalloped ring pops in; once it is nearly
// in place the rest of the objects pop in between the lines. ----------
const SPEND_LINES = [   // origin = where the pen starts, (ux, uy) = unit direction it draws in, from the Figma line transforms
  { i: 2, ox: 5, oy: 94.6499023, ux: 0.9874613285, uy: 0.1578612030, len: 218.134369, rev: false },   // lower line: drawn left to right
  { i: 3, ox: 225.9348, oy: 41.2487, ux: -0.9963000417, uy: 0.0859434158, len: 221.729202, rev: true }  // upper line: drawn right to left
];
const SPEND_RING = 4;                                                       // layer 4 = the scalloped ring
const SPEND_DELAY = [60, 0, 110, 80, 40, 100, 70, 30, 90, 50, 20, 120];     // seeded
function makeSpend() {
  const all = pe("spend");
  const lines = SPEND_LINES.map(L => Object.assign({ el: all.find(e => e.i === L.i).g.querySelector("line") }, L));
  lines.forEach(L => L.el.setAttribute("stroke-dasharray", `${L.len} ${L.len}`));
  const penStart = [200, 230], penDur = 360;
  const penX = (t, n) => {
    const L = SPEND_LINES[n];
    return lerp(CX, L.ox, seg(t, 0, 240, EASE_IO)) + L.ux * L.len * seg(t, penStart[n], penDur, EASE_IO);
  };
  // The ring starts when both pens have crossed x = 114 (the middle of the artboard).
  let crossed = [null, null];
  for (let ms = 0; ms <= 1000 && (crossed[0] === null || crossed[1] === null); ms++) {
    if (crossed[0] === null && ms >= penStart[0] && penX(ms, 0) >= CX) crossed[0] = ms;
    if (crossed[1] === null && ms >= penStart[1] && penX(ms, 1) <= CX) crossed[1] = ms;
  }
  const ringStart = Math.max(crossed[0], crossed[1]), ringDur = 300, restBase = ringStart + 160;   // the rest start as the ring nears its place
  const items = all.filter(e => e.i > 3);
  items.forEach((it, n) => {
    const boat = it.i === 9, ring = it.i === SPEND_RING;
    it.start = ring ? ringStart : restBase + (boat ? 0 : 40 + SPEND_DELAY[n % SPEND_DELAY.length]);
    it.dur = ring ? ringDur : boat ? 320 : 260;
    const hasImg = !!it.g.querySelector("image"), hasCircle = !!it.g.querySelector("circle");
    it.rot = ring ? -100 : boat ? -8 : hasImg ? (n % 2 ? 22 : -22) : hasCircle ? 0 : (n % 2 ? 100 : -100);
  });
  const pens = Array.prototype.slice.call(document.querySelectorAll(".sp"));
  const T = Math.max.apply(null, items.map(i => i.start + i.dur).concat(penStart.map(s => s + penDur)));
  const goo = $("gooBlur"), pensG = $("spend-pens");
  function render(t) {
    const s = seg(t, 0, 240, EASE_IO);
    lines.forEach((L, n) => {
      const k = seg(t, penStart[n], penDur, EASE_IO);
      L.el.setAttribute("stroke-dashoffset", ((L.rev ? -1 : 1) * L.len * (1 - k)).toFixed(2));
      L.el.parentNode.style.opacity = k > 0 ? 1 : 0;
      pens[n].setAttribute("cx", lerp(CX, L.ox, s) + L.ux * L.len * k);
      pens[n].setAttribute("cy", lerp(CY, L.oy, s) + L.uy * L.len * k);
      pens[n].setAttribute("r", lerp(SEED_R, 0.3, k));
      pens[n].style.opacity = k >= 0.999 ? 0 : 1;
    });
    const gooK = 1 - seg(t, 100, 130, x => x);
    if (gooK > 0.02) { goo.setAttribute("stdDeviation", (SEED_R * 0.5 * gooK).toFixed(2)); pensG.setAttribute("filter", "url(#goo)"); }
    else pensG.removeAttribute("filter");
    items.forEach(it => {
      const p = seg(t, it.start, it.dur, POP), rot = it.rot * (1 - seg(t, it.start, it.dur, EASE_OUT));
      it.g.setAttribute("transform", `translate(${it.cx} ${it.cy}) rotate(${rot}) scale(${Math.max(p, 0.0001)}) translate(${-it.cx} ${-it.cy})`);
      it.g.style.opacity = p > 0.001 ? 1 : 0;
    });
  }
  return { T, render, ringStart };
}

// All scenes are measured while visible, then one is shown at a time.
const SCENES = { plan: makePlan(), save: makeSave(), spend: makeSpend() };
function show(scene) { for (const k in sceneEls) sceneEls[k].style.display = k === scene ? "" : "none"; }

// ---------- Driver: any tab to any tab ----------
// State is (scene, t). Not on the target tab: run t back to 0 (the seed, identical in every scene), swap, run forward.
// Switching again mid-move just reverses t from wherever it is, so interruptions are continuous.
let scene = "plan", t = SCENES.plan.T, target = "plan", speed = 1, scrubbing = false, last = performance.now();
function draw() { show(scene); SCENES[scene].render(t); }
function frame(now) {
  const dt = Math.min(64, now - last) * speed; last = now;
  if (!scrubbing) {
    if (scene !== target) { t -= dt * EXIT_FACTOR; if (t <= 0) { scene = target; t = 0; } }
    else t = Math.min(SCENES[scene].T, t + dt);
    draw();
  }
  readout();
  requestAnimationFrame(frame);
}
```

### 6.9 What changes in the port (everything else is copied)
1. **Layers.** At init, wrap each element child of each partial's `<svg>` in `<g class="pe" data-i="N">`, with N = 2 + the child's position (0-based) among the SVG's element children. This reproduces the layer numbers used above: Plan 2–13, Save 2–… , Spend 2–13 (§8.3). Do this before measuring.
2. **Scenes.** `sceneEls.plan/save/spend` = the three `.pain-map__scene` boxes; `root` = `.pain-map__illustration`. All three are visible while the engine measures bounding boxes (once, at init, with no transforms applied); then only the active one is shown.
3. **Plan strokes.** Set `vector-effect="non-scaling-stroke"` on the shapes inside layers 3, 5, 7 and 9 (the stroked rings). Keep `applyStrokeScale`; on the page the display scale is 1.
4. **Save lines.** Remove the partial's four hairline layers (2–5). Insert a `<g class="pe-free">` of four `<rect>` dots *before* the remaining layers; the reference's `.sd` becomes `.pain-map-save-dot`, `#save-dots` becomes an element with a class, not an id. In the port, the layer numbers used by Save's items are unaffected because items are located by position, not number.
5. **Spend lines and pens.** Layers 2 and 3 get their dash reveal from the engine. Insert two `<circle>` pens in a group after layer 3 and before layer 4; `.sp` becomes `.pain-map-spend-pen`.
6. **Playback speed.** `speed = 1.2` as a named constant `PLAYBACK`. Remove `scrubbing`, `readout`, the shrink slider (`shrinkR` becomes the constant 5) and the demo's `scene = "plan"` start: the start scene is `spend`, settled (`t = T`).
7. **Loop.** `frame` is started by a click and cancels itself when `scene === target` and `t >= T`.
8. **Tokens.** No hex values: the dot and pen fill is `var(--primitive-black)`; the stretch colour is `color-mix(in srgb, var(--primitive-grey-dark) X%, var(--primitive-black))`. Ids and classes carry the `pain-map-` prefix (for example `pain-map-goo`, `pain-map-goo-blur`).
9. **Tab clicks.** `setTarget(id)` is called from the tab buttons' click listener only. Reduced motion follows §6.4.
10. **Seekable and seeded.** Keep every position a pure function of `(scene, t)`, and the `JITTER`, `SPEND_DELAY`, `PLAN_ROT` arrays as given. No `Math.random()`.

### 6.10 Checklist for the build (Claude Code reports each as pass / fail / not measured)
- Settled Plan, Save and Spend look the same as the static partials (compare each at 1× in the browser, not across a screenshot).
- Measured in the page: each scene's arrival total at 1.2× (§6.0) and the 15% rule.
- Every pair of tabs, both directions, plays through the seed; no frame shows a hard cut.
- Switching mid-move reverses smoothly; the same tab does nothing.
- Save's lines are behind the objects in every frame; Spend's ring starts after both lines cross the middle.
- No hex value in any file touched; no `Math.random()`; ids and classes prefixed.
- Reduced motion: fade 75 + 75 ms, no other motion.
- `PainMap.checkOverflow()` still returns the same findings as before (it must not start a transition).
- Phase 1 and the row motion behave exactly as before.

## 7. Save illustration, interactive (phase 3a, 29 Oct 2026)

Scope: the **Save** illustration only (the abacus). Plan and Spend get their own sections later. Everything in this section was designed and approved in the reference mock, and the mock's code is pasted in §7.9 and wins over any prose here.

### 7.0 Definition of done
- **What Hadar looks at:** `/case-studies/personetics/`, section 04, Save tab, next to the approved reference: artifact "Save Abacus", `https://claude.ai/artifact/WErqQksHdw9Z2U1VnqJtDm`, version 5, sliders at their defaults (Glide 45, Bounce 55, Spin 100), size 1×. She drags, flings and pushes beads, then switches tabs (also while a bead is mid-glide and while one is held) and comes back.
- **Looks right when:** the settled Save looks the same as before (§6, §1.4), the three white beads included (§7.12); in the page a bead behaves the same as in the reference at the same size; no two beads ever visibly overlap or leave their wire; a bead at rest is as sharp as the static drawing.
- **Out of scope:** coins turning (parked, §7.8), Plan and Spend interactions, keyboard control, sound, the sliders and the size buttons of the mock (they were only for tuning).

### 7.1 Purpose (animation-planning-standard §1)
The Save illustration is an abacus: four wires with beads. Once it has landed it should behave like the real object, so the reader can play with it. A bead slides only along its own wire, glides on after a fling, spins like a bead on a rod, bumps its neighbours and the ends of the wire, and never passes through anything. It is a toy, not information: nothing here is needed to understand the case study.

### 7.2 What is on screen
- **Wires:** the four horizontal wires of the static illustration, same positions: y = 18.75, 68.75, 119.75, 170.75 in the 228 × 188 box (the wire is drawn 0.5 thick, centred on these). The wires stay the transition's own SVG lines.
- **White dots are beads (Hadar, 29 Oct; replaces the earlier wire-gap reading):** the static drawing has three white dots (at translate (49,10), (202,61), (132,163), fill `--primitive-white`). They are beads like the other dots (#14–16 below): same mechanism, same transition, nothing new. They are the only layers in the Save partial whose fill is `var(--primitive-white)`. See §7.12.
- **Beads (17):** the objects in the static drawing. They keep their left-to-right order on their wire for ever.

| # | Shape | Fill | Wire (0 = top) | Home x (centre) | Size |
|---|---|---|---|---|---|
| 0 | asterisk | black | 0 | 112 | 36 × 36 |
| 1 | dot | red | 0 | 155.5 | 16 × 16 |
| 2 | dot | red dark | 0 | 172.5 | 16 × 16 |
| 3 | coin leaf | n/a | 1 | 27 | 29.26 diameter, rotated 14.5421° |
| 4 | asterisk | red | 1 | 68 | 36 × 36 |
| 5 | coin woman | n/a | 1 | 184.5 | 35 diameter |
| 6 | star8 | black | 2 | 31 | 36 × 36 |
| 7 | dot | red dark | 2 | 92.625 | 16 × 16 |
| 8 | coin leaf | n/a | 2 | 111.375 | 19.5 diameter, rotated 14.5421° |
| 9 | burst | red | 2 | 162 | 39.39 × 40 |
| 10 | dot | red dark | 3 | 23 | 16 × 16 |
| 11 | coin building | n/a | 3 | 68 | 24 diameter |
| 12 | dot | black | 3 | 156 | 16 × 16 |
| 13 | star8 | red | 3 | 200 | 36 × 36 |
| 14 | dot | white | 0 | 57 | 16 × 16 |
| 15 | dot | white | 1 | 210.5 | 16 × 16 |
| 16 | dot | white | 3 | 139.5 | 16 × 16 |

- **Eight home positions differ from the static drawing** (design change, flagged): in the static drawing these touch or overlap by up to 2 px, and real collisions need them apart. #1 moves 156 → 155.5, #2 172 → 172.5, #7 94 → 92.625, #8 110 → 111.375, #5 184.5 → 184, #12 156 → 156.5, #15 210 → 210.5, #16 140 → 139.5 (the code computes this itself in `settleHomes()`; these numbers are the result, to check against). Nothing moves by more than 1.4 px.
- **Colours:** black `--primitive-black`, blue `--primitive-blue`, blue dark `--primitive-blue-dark`, white `--primitive-white` (the same as the static drawing; the mock's `--shape-*` names are mock-only).
- **Coins:** the real images `coin-leaf.png`, `coin-woman.png`, `coin-building.png` from `assets/personetics/pain-map/` (the mock draws stand-ins, which are not to be ported). They do not turn (§7.8).

### 7.3 The solid (what a bead is)
A bead is a thin solid, not a flat picture, so it reads as an object when it turns.
- Container `transform-style: preserve-3d`, with the front face and the back face (each the same SVG shape) at `translateZ(+2px)` and `translateZ(-2px)`: thickness `THICK` = 4 px.
- One wall per edge of the outline, standing between the faces: an `<i>` of width edge length + 0.5, height 4 px, `rotateZ(edge angle) rotateX(90deg)` about its middle. The outline is read from the shape's own path data (only `M L H V Z`); a dot is a 28-sided polygon. Wall counts as built in the reference: asterisk 24, star8 16, burst 36, dot 28.
- **Edge colours (Hadar's call):** blue beads get blue dark; blue dark beads get a deeper blue; black beads get a deeper black. Hex values are `#092EB2` (= `--primitive-blue-dark`, already a token), `#062181` (blue replaced red, Hadar 4 Dec) and `#222325`. The last two are new: add them to `css/tokens.css` as primitives named `--primitive-blue-deeper` (`#062181`) and `--primitive-black-deep` (`#222325`); no hex anywhere else, and use them through `var()`. White beads get `--primitive-grey-medium` (existing token, one step darker than white, same rule as the others; Claude's call, Hadar to judge in QA).
- **Turning:** the bead rotates about the horizontal axis through its centre, which lies on the wire (`rotateX`), with `perspective(900px)` on the bead's own transform. It does **not** turn about a vertical axis. A bead at rest is face-on and unrotated (angle reset to 0) so the browser draws it as sharp as the static drawing.
- Painting: the 17 beads sit above the wires (§7.7).

### 7.4 Behaviour
1. **Drag.** Pressing a bead picks it up (pointer capture); it follows the pointer horizontally on its wire only, keeping the offset from where it was grabbed. It can travel as far as it can with every neighbour stacked against the wire's ends. It cannot leave the wire or pass a neighbour; pushed against a neighbour, it pushes it.
2. **Fling.** On release the bead keeps the pointer's speed (smoothed, capped at ±1200 px/s) and glides, slowing with friction.
3. **Glide and bounce.** Friction constant `mu` 2.4675 (= Glide 45 in the mock), restitution `e` 0.55 (Bounce 55). Below 25 px/s relative speed a contact does not bounce. Wire ends bounce the same way.
4. **Collisions.** Beads on a wire are a chain: neighbours exchange impulse weighted by mass (`m` = `max(0.5, (r/8)²)`, so bigger beads are heavier). Collision radius = drawn radius + 0.5 px (`GAP` 1 px), which also covers the small growth of a bead turning in perspective. After every step an exact position fix guarantees no overlap and nothing past an end.
5. **Spin.** A held bead turns as soon as it moves (a clear base turn plus more the faster the drag). A free bead turns only when gliding faster than about 60 px/s (full effect from 180 px/s). Collisions kick the spin of both beads, in opposite directions, the lighter one more. Spin decays; below 1.2 rad/s a bead eases to the nearest face-on pose, so it never stops edge-on. Maximum 40 rad/s. Spin gain `spin` = 1 (Spin 100).
6. **Time step.** Fixed 1/240 s steps with an accumulator, frame time capped at 0.05 s, so behaviour does not depend on the screen's refresh rate.
7. **Click without drag:** the bead does nothing special (it may flick slightly with the pointer's residual speed, which is 0 for a still click).
8. **Idle:** when no bead is held and every bead has stopped and is face-on, the loop stops (no per-frame work at rest). It restarts on the next press.

### 7.5 Joining the tab-switch transition (§6)
The transition engine keeps driving everything except the settled, interactive state.
- **Settled Save = interactive.** When Save has finished arriving (`scene === "save"` and `t >= T`), hide the 17 SVG item layers (`visibility: hidden`, they keep their boxes) and show the bead layer, at the same positions. The wires are the transition's own lines and stay. This swap must be invisible: a bead at home looks like its static item.
- **Mapping SVG item to bead:** by position. The item layer whose centre is within 3 px of the bead's home x and wire y (using the original home, before the 0.5–1.4 px shifts of §7.2) is the bead's item.
- **Leaving.** When the reader clicks another tab while Save is settled: (a) release any held bead and zero all velocities and spins, freezing the simulation; (b) show the SVG items again, each carrying the offset of its bead: a horizontal shift `dx = bead x − item's home x`, and, for beads that are not coins, a vertical squash `scale(1, cos(angle))` about the wire's y (this reproduces the turning bead's outline; the back face looks identical to the front); (c) hide the bead layer; (d) the transition then plays exactly as in §6, the items leaving from where they are. Apply the offset on a wrapper `<g>` *inside* the item's `.pe` layer, so the engine's own transform on the `.pe` layer is untouched and §6.8 needs no change.
- **Coming back mid-exit.** The engine reverses smoothly (§6.3). The offsets stay as they were, so items return to where the reader left them, and when Save is settled again the beads continue from those positions (angle eased to face-on by the normal rule).
- **After a full exit** (`t` reaches 0 for Save): clear all offsets and reset every bead to its home (positions, velocity, spin, angle). The next arrival is the normal §6 arrival from home.
- **Interface between the two scripts:** a small global `PainMapSave` exported by the new file, with `enter()` (settled: show and run), `leave()` (freeze, return `[{ item index, dx, angle }]`) and `reset()` (after a full exit). The transition script calls them; the new file does not know about tabs. Load the new file before `pain-map-illustration.js`.
- A tab click while another scene is the target never touches the beads (they are hidden and frozen).
- **Reduced-motion path** (§6.4 swaps scenes without the frame loop): leaving Save calls `leave()` then `reset()` at once and applies no offsets (there is no exit motion to carry them); arriving at Save calls `enter()` after the swap and fade-in.

### 7.6 Reduced motion (standard §8)
The transition keeps its 75 + 75 ms fade (§6.4). The beads remain draggable (direct manipulation by the reader is not motion on its own). Under `prefers-reduced-motion: reduce`: no glide after release (velocity 0), no spin at any time (angle stays 0), no bounce; a bead still stops against a neighbour, and a held bead still pushes its neighbours. This is Claude's call; Hadar to confirm.

### 7.7 Markup and CSS (Claude's call; layout positions do not change)
- Inside the Save `.pain-map__scene` (228 × 188), add one `.pain-map__save-beads` layer: `position: absolute; inset: 0; width: 228px; height: 188px`, `visibility: hidden` until Save is settled, above the SVG, `aria-hidden="true"`. Each bead is a `.pain-map__save-bead`: `position: absolute; left: 0; top: 0; cursor: grab; will-change: transform; transform-style: preserve-3d; touch-action: pan-y` (the page still scrolls vertically from a bead; a horizontal drag moves the bead). `cursor: grabbing` while held. `user-select: none`.
- Pointer events on the layer: `pointerdown` on a bead starts a drag; `pointermove` and `pointerup`/`pointercancel` on the same layer (pointer capture on the bead). At display scale 1 the pointer's x inside the layer is `clientX − layer.getBoundingClientRect().left`.
- The mock's controls, size buttons, zoom and `applyZoom` are not ported (display scale is 1).
- The beads are decorative: the illustration stays `aria-hidden`; there is no keyboard control (§7.8).
- New file `js/personetics/pain-map-save.js`, loaded from the Personetics page before `pain-map-illustration.js`. Bead CSS goes with the widget's existing CSS.
- Ids and classes carry the `pain-map-` prefix. Edge and shape colours are tokens; no hex in any file touched.

### 7.8 Not in this phase
- **Coins turning.** They are images; how they should turn is undecided, so they do not turn. When decided it is one change in `spinStep` and `render`.
- Plan and Spend interactions.
- Keyboard and screen-reader control of the beads.
- Sliders for Glide, Bounce and Spin (the numbers in §7.4 are final unless Hadar changes them by eye).

### 7.9 Reference code (approved, version 5): port this, do not re-derive
The first block is the simulation. It touches no DOM and must be ported unchanged except for what §7.10 lists. The second block is the mock's page script (shapes, solid construction, pointer handling, render, loop, controls). Where it differs from §7.4–7.7, the code wins.

Hash of the first block (sha256, exactly the text between the fence lines): `2474601c25477e13dc826bfd976b976167a8e29ff5fc03fffcbb89fc8c40e7a2`

```js
const W = 228, H = 188;
const WIRE_Y = [18.75, 68.75, 119.75, 170.75];
const GAP = 1; // px of clear space kept between neighbours, covers the small growth of a flipping shape in perspective
const P = { mu: 2.5, e: 0.55, spin: 1 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const LEAF_ROT = (14.5421 * Math.PI) / 180;

// Home positions are the centres of the objects in the static Save illustration.
const SPECS = [
  { shape: "asterisk", fill: "black", wire: 0, x: 112 },
  { shape: "dot", fill: "red", wire: 0, x: 156 },
  { shape: "dot", fill: "redDark", wire: 0, x: 172 },
  { shape: "coinLeaf", wire: 1, x: 27, d: 29.26, rot0: LEAF_ROT },
  { shape: "asterisk", fill: "red", wire: 1, x: 68 },
  { shape: "coinWoman", wire: 1, x: 184.5, d: 35, rot0: 0 },
  { shape: "star8", fill: "black", wire: 2, x: 31 },
  { shape: "dot", fill: "redDark", wire: 2, x: 94 },
  { shape: "coinLeaf", wire: 2, x: 110, d: 19.5, rot0: LEAF_ROT },
  { shape: "burst", fill: "red", wire: 2, x: 162 },
  { shape: "dot", fill: "redDark", wire: 3, x: 23 },
  { shape: "coinBuilding", wire: 3, x: 68, d: 24, rot0: 0 },
  { shape: "dot", fill: "black", wire: 3, x: 156 },
  { shape: "star8", fill: "red", wire: 3, x: 200 },
];
const SIZE = { asterisk: [36, 36], star8: [36, 36], burst: [39.39, 40], dot: [16, 16] };

function makeBead(s, i) {
  const coin = s.shape.indexOf("coin") === 0;
  const w = coin ? s.d : SIZE[s.shape][0];
  const h = coin ? s.d : SIZE[s.shape][1];
  const r = w / 2;
  return {
    i, shape: s.shape, fill: s.fill, wire: s.wire, home: s.x, coin, w, h, r,
    rc: r + GAP / 2, m: Math.max(0.5, (r / 8) * (r / 8)),
    x: s.x, y: WIRE_Y[s.wire], vx: 0, ang: 0, om: 0, rot0: s.rot0 || 0,
  };
}
const beads = SPECS.map(makeBead);
// Beads cannot pass each other on a wire, so each wire keeps one fixed left-to-right order.
const wires = WIRE_Y.map((_, wi) => beads.filter((b) => b.wire === wi).sort((a, b) => a.home - b.home));

// A few beads in the static illustration touch or overlap (by up to about 2px). With real collisions
// each pair starts GAP apart instead: every overlapping pair is spread evenly, and that becomes home.
function settleHomes() {
  const moved = [];
  for (const arr of wires) {
    for (let it = 0; it < 80; it++) {
      for (let i = 0; i < arr.length - 1; i++) {
        const a = arr[i], b = arr[i + 1];
        const ov = a.x + a.rc - (b.x - b.rc);
        if (ov > 0) { a.x -= ov / 2; b.x += ov / 2; }
      }
    }
    for (const b of arr) {
      if (Math.abs(b.x - b.home) > 0.01) moved.push({ i: b.i, wire: b.wire, from: b.home, to: b.x });
      b.home = b.x;
    }
  }
  return moved;
}
const movedHomes = settleHomes();

function resetBeads() {
  beads.forEach((b) => { b.x = b.home; b.vx = 0; b.ang = 0; b.om = 0; });
}

function kick(b, v, share) { b.om = clamp(b.om + (P.spin * v * 0.5 * share) / b.rc, -40, 40); }

function walls(arr, drag) {
  for (const b of arr) {
    if (b === drag) continue;
    if (b.x - b.rc < 0) {
      b.x = b.rc;
      if (b.vx < 0) { const v = -b.vx; b.vx = v > 25 ? P.e * v : 0; kick(b, -v, 0.5); }
    } else if (b.x + b.rc > W) {
      b.x = W - b.rc;
      if (b.vx > 0) { const v = b.vx; b.vx = v > 25 ? -P.e * v : 0; kick(b, v, 0.5); }
    }
  }
}

function pair(a, b, drag, impulse) {
  const ov = a.x + a.rc - (b.x - b.rc);
  if (ov <= 0) return;
  const aFix = a === drag, bFix = b === drag;
  if (aFix) b.x += ov;
  else if (bFix) a.x -= ov;
  else { const t = a.m + b.m; a.x -= (ov * b.m) / t; b.x += (ov * a.m) / t; }
  if (!impulse) return;
  const rel = a.vx - b.vx;
  if (rel <= 0) return;
  const iA = aFix ? 0 : 1 / a.m, iB = bFix ? 0 : 1 / b.m;
  const e = rel > 25 ? P.e : 0;
  const j = ((1 + e) * rel) / (iA + iB);
  a.vx -= j * iA;
  b.vx += j * iB;
  // Two bodies meeting spin in opposite directions, the lighter one more.
  if (!aFix) kick(a, rel, iA / (iA + iB));
  if (!bFix) kick(b, -rel, iB / (iA + iB));
}

// Exact position fix at the end of every step. Order on a wire never changes, so one sweep
// left to right (push right) and one right to left (push left) leaves no overlap and nothing
// past an end. The dragged bead is the one thing that never moves here.
function project(arr, drag) {
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    const b = arr[i];
    if (b === drag) continue;
    const lo = i === 0 ? b.rc : arr[i - 1].x + arr[i - 1].rc + b.rc;
    if (b.x < lo) b.x = lo;
  }
  for (let i = n - 1; i >= 0; i--) {
    const b = arr[i];
    if (b === drag) continue;
    const hi = i === n - 1 ? W - b.rc : arr[i + 1].x - arr[i + 1].rc - b.rc;
    if (b.x > hi) b.x = hi;
  }
}

function spinStep(b, dt, drag) {
  // Coins are images: how they should turn is still undecided, so they do not turn.
  if (b.coin) { b.om = 0; b.ang = 0; return; }
  const sp = Math.abs(b.vx);
  // A bead you are dragging turns at any speed. One gliding free turns only once it moves fast enough.
  const held = b === drag;
  if (held) {
    // Held: a clear base turn the moment it moves, plus more the faster you drag.
    const target = Math.sign(b.vx) * ((sp / b.rc) * 0.8 + 2.5) * P.spin;
    b.om += (target - b.om) * (1 - Math.exp(-dt * 12)) * smooth01(sp / 12);
  } else {
    const g = smooth01((sp - 60) / 120);
    if (g > 0) {
      const target = (Math.sign(b.vx) * sp / b.rc) * 0.35 * P.spin;
      b.om += (target - b.om) * (1 - Math.exp(-dt * 10)) * g;
    }
  }
  b.om *= Math.exp(-1.3 * dt);
  b.om = clamp(b.om, -40, 40);
  // A flipped shape that stops edge-on would vanish: ease it to the nearest face-on pose.
  if (!b.coin && b !== drag && Math.abs(b.om) < 1.2) {
    b.om *= Math.exp(-8 * dt);
    b.ang += (Math.round(b.ang / Math.PI) * Math.PI - b.ang) * (1 - Math.exp(-12 * dt));
  }
  b.ang += b.om * dt;
  // At rest it is face-on, and the front and back look identical, so reset to the pose the browser draws sharpest.
  if (!b.coin && b !== drag && Math.abs(b.om) < 0.02 && Math.abs(b.ang - Math.round(b.ang / Math.PI) * Math.PI) < 0.003) { b.ang = 0; b.om = 0; }
}

function stepWire(arr, dt, drag, target) {
  const n = arr.length;
  for (const b of arr) {
    if (b === drag) continue;
    b.x += b.vx * dt;
    b.vx *= Math.exp(-P.mu * dt);
    if (Math.abs(b.vx) < 3) b.vx *= Math.exp(-12 * dt);
  }
  if (drag) {
    const i = arr.indexOf(drag);
    let L = drag.rc, R = W - drag.rc;
    for (let j = 0; j < i; j++) L += 2 * arr[j].rc;
    for (let j = i + 1; j < n; j++) R -= 2 * arr[j].rc;
    drag.x = clamp(target, L, R); // the most it can travel with every neighbour stacked against the wall
  }
  for (let it = 0; it < 4; it++) {
    walls(arr, drag);
    for (let i = 0; i < n - 1; i++) pair(arr[i], arr[i + 1], drag, it === 0);
    for (let i = n - 2; i >= 0; i--) pair(arr[i], arr[i + 1], drag, false);
  }
  project(arr, drag);
  for (const b of arr) spinStep(b, dt, drag);
}

function stepAll(dt, drag, target) {
  for (let wi = 0; wi < wires.length; wi++) stepWire(wires[wi], dt, drag && drag.wire === wi ? drag : null, target);
}
```

```js
// ---------- Shapes ----------
const PATHS = {
  asterisk: "M22.5146 0V7.27246L27.5146 2.27246L34.0303 8.78809L29.333 13.4854H36V22.6992H28.8496L33.8789 27.7285L27.3633 34.2441L22.5146 29.3955V36H13.2998V29.5186L8.57422 34.2441L2.05859 27.7285L7.08789 22.6992H0V13.4854H6.60449L1.90723 8.78809L8.42285 2.27246L13.2998 7.14941V0H22.5146Z",
  star8: "M18 0L22.0779 8.15514L30.7279 5.27208L27.8449 13.9221L36 18L27.8449 22.0779L30.7279 30.7279L22.0779 27.8449L18 36L13.9221 27.8449L5.27208 30.7279L8.15514 22.0779L0 18L8.15514 13.9221L5.27208 5.27208L13.9221 8.15514L18 0Z",
  burst: "M19.696 0L20.7796 13.8548L26.5364 1.20615L22.816 14.596L32.5518 4.67911L24.4762 15.989L37.0166 10L25.5597 17.8658L39.3922 16.527L25.936 20L39.3922 23.473L25.5597 22.1342L37.0166 30L24.4762 24.011L32.5518 35.3209L22.816 25.404L26.5364 38.7939L20.7796 26.1452L19.696 40L18.6125 26.1452L12.8556 38.7939L16.576 25.404L6.84029 35.3209L14.9159 24.011L2.37554 30L13.8324 22.1342L-0.000110626 23.473L13.456 20L-0.000110626 16.527L13.8324 17.8658L2.37554 10L14.9159 15.989L6.84029 4.67911L16.576 14.596L12.8556 1.20615L18.6125 13.8548L19.696 0Z",
};
const FILL = { black: "var(--shape-black)", red: "var(--shape-red)", redDark: "var(--shape-red-dark)" };
const EDGE = { black: "var(--edge-black)", red: "var(--edge-red)", redDark: "var(--edge-red-dark)" };
const THICK = 4; // px between the front and back face

// Outline of a shape as points, read from its path (these paths use only M, L, H, V and Z).
function polyPoints(d) {
  const pts = [];
  let x = 0, y = 0, m;
  const re = /([MLHVZ])([^MLHVZ]*)/g;
  while ((m = re.exec(d))) {
    const n = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
    if (m[1] === "M" || m[1] === "L") { x = n[0]; y = n[1]; pts.push([x, y]); }
    else if (m[1] === "H") { x = n[0]; pts.push([x, y]); }
    else if (m[1] === "V") { y = n[0]; pts.push([x, y]); }
  }
  return pts;
}
function circlePoints(cx, cy, r, seg) {
  const pts = [];
  for (let k = 0; k < seg; k++) pts.push([cx + r * Math.cos((k / seg) * Math.PI * 2), cy + r * Math.sin((k / seg) * Math.PI * 2)]);
  return pts;
}

// Stand-in coins: silver discs with a simple engraved mark so a turn is easy to read.
function coinMark(shape) {
  const g = '<g fill="#7f838a">';
  if (shape === "coinLeaf") {
    let p = "";
    for (let k = 0; k < 5; k++) p += '<ellipse cx="50" cy="31" rx="6.5" ry="' + (k === 0 ? 17 : 13) + '" transform="rotate(' + k * 72 + ' 50 50)"/>';
    return g + p + '<circle cx="50" cy="50" r="5" fill="#b9bcc1"/></g>';
  }
  if (shape === "coinWoman") return g + '<circle cx="48" cy="38" r="13"/><path d="M20 80 Q48 50 78 80 Z"/></g>';
  return g + '<path d="M20 44 L50 24 L80 44 Z"/><rect x="24" y="48" width="52" height="5"/><rect x="28" y="56" width="6" height="16"/><rect x="41" y="56" width="6" height="16"/><rect x="54" y="56" width="6" height="16"/><rect x="67" y="56" width="6" height="16"/><rect x="20" y="75" width="60" height="6"/></g>';
}
function beadMarkup(b) {
  if (b.coin) {
    const id = "cg" + b.i;
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><radialGradient id="' + id + '" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#f3f4f5"/><stop offset=".6" stop-color="#c8cacf"/><stop offset="1" stop-color="#9a9da3"/></radialGradient></defs><circle cx="50" cy="50" r="48.5" fill="url(#' + id + ')" stroke="#7d8086" stroke-width="2"/><circle cx="50" cy="50" r="42" fill="none" stroke="#8a8d93" stroke-width="1.4" stroke-dasharray="1.6 3.2"/>' + coinMark(b.shape) + "</svg>";
  }
  // A solid: the shape on the front and back, and a wall along every edge between them.
  const vb = b.shape === "dot" ? "0 0 16 16" : b.shape === "burst" ? "0 0 39.3922 40" : "0 0 36 36";
  const inner = b.shape === "dot"
    ? '<circle cx="8" cy="8" r="8" fill="' + FILL[b.fill] + '"/>'
    : '<path d="' + PATHS[b.shape] + '" fill="' + FILL[b.fill] + '"/>';
  const face = (z) => '<svg viewBox="' + vb + '" style="transform:translateZ(' + z + 'px)" aria-hidden="true" focusable="false">' + inner + "</svg>";
  const pts = b.shape === "dot" ? circlePoints(8, 8, 8, 28) : polyPoints(PATHS[b.shape]);
  let walls = "";
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
    if (len < 0.01) continue;
    const wl = len + 0.5; // a hair longer than the edge so no seam shows at the corners
    walls += '<i class="wall" style="left:' + ((p[0] + q[0]) / 2 - wl / 2).toFixed(3) + "px;top:" + ((p[1] + q[1]) / 2 - THICK / 2).toFixed(3) + "px;width:" + wl.toFixed(3) + "px;height:" + THICK + "px;background:" + EDGE[b.fill] + ";transform:rotateZ(" + Math.atan2(dy, dx).toFixed(5) + "rad) rotateX(90deg)\"></i>";
  }
  return walls + face(-THICK / 2) + face(THICK / 2);
}

// ---------- Page ----------
const stage = document.getElementById("stage");
const outer = document.getElementById("outer");
beads.forEach((b) => {
  const el = document.createElement("div");
  el.className = "bead";
  el.dataset.i = b.i;
  el.style.width = b.w + "px";
  el.style.height = b.h + "px";
  el.innerHTML = beadMarkup(b);
  stage.appendChild(el);
  b.el = el;
});

let zoom = 1, scale = 1;
function applyZoom() {
  const room = outer.parentElement.parentElement.clientWidth - 58; // stage box padding + border
  scale = Math.max(0.5, Math.min(zoom, room / W));
  outer.style.width = W * scale + "px";
  outer.style.height = H * scale + "px";
  stage.style.transform = "scale(" + scale + ")";
}
window.addEventListener("resize", applyZoom);

let drag = null, target = 0, grab = 0, pv = 0, lastX = 0, lastT = 0;
const toStageX = (e) => (e.clientX - outer.getBoundingClientRect().left) / scale;
stage.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".bead");
  if (!el) return;
  const b = beads[+el.dataset.i];
  drag = b;
  el.classList.add("drag");
  el.setPointerCapture(e.pointerId);
  const px = toStageX(e);
  grab = px - b.x; target = b.x; pv = 0; lastX = px; lastT = e.timeStamp;
  e.preventDefault();
});
stage.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const px = toStageX(e);
  target = px - grab;
  const dtm = (e.timeStamp - lastT) / 1000;
  if (dtm > 0.002) { pv += ((px - lastX) / dtm - pv) * 0.4; lastX = px; lastT = e.timeStamp; }
});
function release() {
  if (!drag) return;
  drag.vx = clamp(pv, -1200, 1200);
  drag.el.classList.remove("drag");
  drag = null;
}
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", release);

function render() {
  for (const b of beads) {
    const tx = b.x - b.w / 2, ty = b.y - b.h / 2;
    let t = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)";
    // Coins turn flat. Everything else flips around the wire (the horizontal axis through its centre).
    if (b.coin) t += " rotate(" + (b.rot0 + b.ang).toFixed(4) + "rad)";
    else t += " perspective(900px) rotateX(" + b.ang.toFixed(4) + "rad)";
    b.el.style.transform = t;
  }
}

let last = performance.now(), acc = 0;
function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.05) dt = 0.05;
  acc += dt;
  if (drag && now - lastT > 60) pv *= Math.exp(-dt * 25); // a held-still pointer carries no speed
  const h = 1 / 240;
  while (acc >= h) {
    if (drag) drag.vx = pv;
    stepAll(h, drag, target);
    acc -= h;
  }
  render();
  requestAnimationFrame(frame);
}

// ---------- Controls ----------
const $ = (id) => document.getElementById(id);
function readSliders() {
  const g = $("glide").value / 100;
  P.mu = 7 * (1 - g) * (1 - g) + 0.35;
  P.e = $("bounce").value / 100;
  P.spin = $("spin").value / 100;
  $("o-glide").textContent = $("glide").value;
  $("o-bounce").textContent = (P.e).toFixed(2);
  $("o-spin").textContent = P.spin.toFixed(2) + "×";
}
["glide", "bounce", "spin"].forEach((id) => $(id).addEventListener("input", readSliders));
document.querySelectorAll('input[name="zoom"]').forEach((r) => r.addEventListener("change", () => { if (r.checked) { zoom = +r.value; applyZoom(); } }));
$("reset").addEventListener("click", resetBeads);

readSliders();
applyZoom();
render();
requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
```

### 7.10 What changes in the port (everything else is copied)
1. **Constants:** `P.mu` = 2.4675, `P.e` = 0.55, `P.spin` = 1 (the slider defaults). Delete `readSliders`, the slider and zoom listeners, `applyZoom`, `zoom`, `scale` and `$("reset")`; `toStageX` uses scale 1. Keep `resetBeads` (called by `PainMapSave.reset()`).
2. **Coins:** delete `coinMark` and the coin branch of `beadMarkup`; a coin bead is an `<img>` of the real PNG at `w × h`, with `rot0` as a CSS rotation (the leaf coins keep 14.5421°). `spinStep` keeps its early return for coins.
3. **Tokens:** `--shape-*` becomes the primitives of §7.2; `--edge-*` becomes the tokens of §7.3. In the mock these are `var()` strings inside inline styles on walls and faces; keep them as `var()`, never hex.
4. **Names:** every class and id carries the `pain-map-` prefix; the stage, the wires SVG and the `.drag` class are replaced by §7.7.
5. **Where it runs:** beads are created inside the Save scene (§7.7), not a standalone page; `requestAnimationFrame` starts on press or on `enter()` and stops at rest (§7.4 item 8).
6. **Touch:** `touch-action: pan-y` instead of `none`; a `pointercancel` releases the bead as in the code.
7. **Reduced motion:** §7.6.
8. **Transition hooks:** `PainMapSave.enter/leave/reset` (§7.5). Nothing else in the sim changes.

### 7.11 Checklist for the build (Claude Code reports each as pass / fail / not measured)
- Settled Save, before touching anything, looks the same as the static partial (compare at 1×), white dots included.
- Every bead drags along its own wire only, never off it, never past a neighbour; fling, glide and bounce feel like the reference side by side.
- A held bead spins as soon as it moves; a fast fling spins on its own; no bead rests edge-on.
- No frame shows two beads overlapping or a bead cut by a wire end (watch pushes against both ends, and two beads pushed together).
- A bead at rest is as sharp as the static drawing.
- Switch tab while a bead is mid-glide, while one is held, and while one is mid-spin: the items leave from where the beads were, with no jump at the first frame beyond the squash of a turning bead; the transition times are unchanged (§6.0).
- Switch tab and back before the exit finishes: the beads are where she left them. Switch away, wait, come back: the beads are at home.
- Reduced motion: §7.6.
- No hex in any file touched; no `Math.random()`; ids and classes prefixed; `tokens.css` has exactly two new lines.
- Phase 1, the row motion and §6 behave as before (Plan and Spend unchanged).
- The three white beads (§7.12): visible during the §6 arrival and exit like every other item; drag, fling, spin and collide like the other dots; edge `--primitive-grey-medium` shows when one turns.

### 7.12 White beads (29 Oct 2026, after the first §7 build)
The first build read the three white dots as wire gaps and hid them. Hadar: they are beads. Same mechanism as the other dots; nothing new is designed.
- `js/personetics/pain-map-save.js`: append three entries to the end of `SPECS` (append, so bead indices 0–13 do not change): `{ shape: "dot", fill: "white", wire: 0, x: 57 }`, `{ shape: "dot", fill: "white", wire: 1, x: 210 }`, `{ shape: "dot", fill: "white", wire: 3, x: 140 }` (original centres from the static partial; `settleHomes()` produces the shifts in §7.2). Add `white: "var(--primitive-white)"` to `FILL` and `white: "var(--primitive-grey-medium)"` to `EDGE`.
- `js/personetics/pain-map-illustration.js`: delete the loop that sets the white layers to `visibility: hidden`, and drop the white filter from `saveLayers` (use `pe("save")` as is). The white layers were always in the engine, so §6 timings, `JITTER` indices and spin directions do not change; they now simply show, so they arrive and leave with the same motion as every other item.
- `css/tokens.css`: no change.
- The reference artifact (v5) has no white beads; this section extends it.

### 7.13 Landing throw and discovery hints (phase 3b, 29 Oct 2026)
Approved by Hadar in the reference artifact "Save Landing", `https://claude.ai/artifact/6sJk44nQNodYAnPFxYzzqV`, version 2. The diffs in §7.13.6 are that artifact's code, minus its replay button. Port them exactly; do not re-derive.

#### 7.13.0 Definition of done
- **What Hadar looks at:** `/case-studies/personetics/`, section 04, next to the reference artifact. She switches to Save several times (also mid-landing, and back before the exit finishes), hovers across beads, and leaves the mouse off the illustration to see the idle fidget.
- **Looks right when:** the arrival lands each object at its Figma landing spot (§7.13.2), and each bead is thrown home the moment it lands; on row 2 the woman coin hits the red asterisk and bounces right with the white bead; every bead ends exactly at its §7.2 home; a hover is a light touch (a tiny push and a small tilt that swing back), never a slide away; the idle fidget plays as in the reference; everything else in §6 and §7 is unchanged.
- **Out of scope:** reduced-motion handling for the new motion (Hadar: no reduced-motion work in new motion; the existing §7.6 `calm()` still applies), coin turning (§7.8), touch-screen hover.

#### 7.13.1 Purpose (animation-planning-standard §1)
The abacus is an Easter egg. A reader who never touches it would not know the beads move. Three hints, each built only from the §7.4 physics:
1. **Landing throw:** Save arrives as if someone threw the beads: they land off home and slide, collide and spin into place.
2. **Hover touch:** a cursor passing over a bead touches it lightly, much lighter than a drag.
3. **Idle fidget:** if the illustration is in view and untouched, one bead taps its neighbour, at most twice.

#### 7.13.2 Landing positions (Figma `2060:52873`, "Save" landing frame)
Centres x, by bead index (same order as `SPECS`); every bead keeps its wire and its left-to-right order. Overlaps of up to 1 px are spread apart by the same rule as `settleHomes()` (`settleLand()`).

| # | Bead | Landing x | Home x (§7.2) |
|---|---|---|---|
| 0 | asterisk black | 152 | 112 |
| 1 | dot red | 185 | 155.5 |
| 2 | dot red dark | 208 | 172.5 |
| 3 | coin leaf | 27 | 27 |
| 4 | asterisk red | 68 | 68 |
| 5 | coin woman | 103.5 | 184 |
| 6 | star8 black | 31 | 31 |
| 7 | dot red dark | 94 | 92.625 |
| 8 | coin leaf small | 148 | 111.375 |
| 9 | burst red | 196 | 162 |
| 10 | dot red dark | 111 | 23 |
| 11 | coin building | 137 | 68 |
| 12 | dot black | 173 | 156.5 |
| 13 | star8 red | 200 | 200 |
| 14 | dot white | 118 | 57 |
| 15 | dot white | 132 | 210.5 |
| 16 | dot white | 157 | 139.5 |

#### 7.13.3 Behaviour
- **Arrival:** when Save starts arriving from the seed (`t = 0`), every bead is pinned at its landing spot (pinned beads are fixed obstacles in collisions) and every SVG item pops in there, carried by the §7.5 offset wrapper. The §6 timings do not change.
- **Hand-over per bead:** the moment an item's pop ends (`t >= start + dur` of that item in `makeSave()`), its SVG layer is hidden and its bead is shown, unpinned and thrown. The swap is invisible (the item is at scale 1, rotation 0, at the bead's position).
- **Throw:** velocity toward home = `(home − x) × 9 × 0.55`, capped at ±900 px/s. Exception, authored: #5 (woman coin) is thrown **left** at 260 px/s into #4, and bounces right.
- **Pull home:** while landing, each bead has a damped spring to its home on top of the normal friction: `ω` 9 rad/s, damping ratio 0.45 (the friction `mu` counts toward the damping). Collisions and spin are the normal §7.4 ones. When every bead is unpinned, within 0.3 px of home and slower than 2 px/s, all snap to home and the pull switches off.
- **Interaction:** beads are grabbable from the §7.5 hand-over at `t = T`, as before. Grabbing any bead switches every pull off (landing and touch): the reader takes over.
- **Hover touch** (mouse and pen only, no button pressed, never while dragging): the bead the cursor enters gets +30 px/s in the cursor's direction and, unless it is a coin, a tilt around its wire: `0.45 × sin(13 t) × e^(−6 t)` rad added to its angle. Every bead on that wire is anchored at its current x with the same spring as the landing, and they all snap back to their anchors when within 0.2 px and slower than 1.5 px/s. A hover during landing only adds the push (the landing pull brings it home).
- **Idle fidget:** only while Save is live, the illustration is at least 60% in view and nothing has been touched since Save settled. 4 s after settling, #16 (white, row 4) is touched rightwards at 140 px/s into #12; 8 s later, if still untouched, #7 (red dark, row 3) is touched rightwards at 150 px/s into #8. Then never again until the next arrival. Each is a touch as above (push, tilt, anchors). Any hover or grab cancels the rest.
- **Leaving mid-landing:** as §7.5: freeze, items show with their beads' offsets; beads not yet landed stay pinned and hidden. Returning before the full exit continues the landing (already-landed beads are not thrown again; the pull still brings them home). After a full exit, `reset()` clears everything.
- **Loop:** the frame loop keeps running while any pull, anchor or tilt is active, and stops at rest as in §7.4 item 8.

#### 7.13.4 Files
Only `js/personetics/pain-map-save.js` and `js/personetics/pain-map-illustration.js`, by the diffs below. No CSS, no tokens, no markup.

#### 7.13.5 Checklist (Claude Code reports each as pass / fail / not measured)
- Both diffs apply cleanly to HEAD with `git apply --check`; `node --check` passes on both files.
- The arrival lands every item at its §7.13.2 spot, and every bead ends exactly at its §7.2 home (positions read from the bead transforms after 3 s).
- Hover: a bead moves at most ~2 px and returns exactly to where it was; dragging still works as before.
- Idle fidget fires at ~4 s and ~12 s after settling with no pointer over the illustration, and not at all after a hover.
- No hex, no `Math.random()`; Plan and Spend unchanged.

#### 7.13.6 Diffs (apply exactly)
```diff
--- a/js/personetics/pain-map-save.js
+++ b/js/personetics/pain-map-save.js
@@ -73,6 +73,24 @@
   }
   const movedHomes = settleHomes();
 
+  // ---------- Landing (§7.13): on arrival each bead lands off home, then is thrown home ----------
+  // Landing centres from Figma 2060:52873, by bead index (same order as SPECS).
+  const LAND = [152, 185, 208, 27, 68, 103.5, 31, 94, 148, 196, 111, 137, 173, 200, 118, 132, 157];
+  const THROW = { 5: -1 };   // authored: the woman coin is thrown left, into the red asterisk; every other bead toward home
+  const LP = { w: 9, z: 0.45, throwK: 0.55, throwMax: 900, hit: 260 };
+  // Hints (§7.13). A touch is much lighter than a drag: a small push that the bead's own spring brings back,
+  // plus a small tilt around the wire that swings back to face-on.
+  const TOUCH = { v: 30, tilt: 0.45, tiltW: 13, tiltDecay: 6 };
+  // Idle fidget: while the illustration is in view and untouched, one bead taps its neighbour. At most twice.
+  const FIDGET = [{ bead: 16, v: 140, at: 4000 }, { bead: 7, v: 150, at: 12000 }];
+  (function settleLand() {
+    beads.forEach((b) => { b.land = LAND[b.i]; });
+    for (const arr of wires) for (let it = 0; it < 80; it++) for (let i = 0; i < arr.length - 1; i++) {
+      const a = arr[i], c = arr[i + 1], ov = a.land + a.rc - (c.land - c.rc);
+      if (ov > 0) { a.land -= ov / 2; c.land += ov / 2; }
+    }
+  })();
+
   function resetBeads() {
     beads.forEach((b) => { b.x = b.home; b.vx = 0; b.ang = 0; b.om = 0; });
   }
@@ -81,7 +99,7 @@
 
   function walls(arr, drag) {
     for (const b of arr) {
-      if (b === drag) continue;
+      if (b === drag || b.pinned) continue;
       if (b.x - b.rc < 0) {
         b.x = b.rc;
         if (b.vx < 0) { const v = -b.vx; b.vx = v > 25 ? P.e * v : 0; kick(b, -v, 0.5); }
@@ -95,7 +113,8 @@
   function pair(a, b, drag, impulse) {
     const ov = a.x + a.rc - (b.x - b.rc);
     if (ov <= 0) return;
-    const aFix = a === drag, bFix = b === drag;
+    const aFix = a === drag || a.pinned, bFix = b === drag || b.pinned;
+    if (aFix && bFix) return;
     if (aFix) b.x += ov;
     else if (bFix) a.x -= ov;
     else { const t = a.m + b.m; a.x -= (ov * b.m) / t; b.x += (ov * a.m) / t; }
@@ -119,13 +138,13 @@
     const n = arr.length;
     for (let i = 0; i < n; i++) {
       const b = arr[i];
-      if (b === drag) continue;
+      if (b === drag || b.pinned) continue;
       const lo = i === 0 ? b.rc : arr[i - 1].x + arr[i - 1].rc + b.rc;
       if (b.x < lo) b.x = lo;
     }
     for (let i = n - 1; i >= 0; i--) {
       const b = arr[i];
-      if (b === drag) continue;
+      if (b === drag || b.pinned) continue;
       const hi = i === n - 1 ? W - b.rc : arr[i + 1].x - arr[i + 1].rc - b.rc;
       if (b.x > hi) b.x = hi;
     }
@@ -163,7 +182,10 @@
   function stepWire(arr, dt, drag, target) {
     const n = arr.length;
     for (const b of arr) {
-      if (b === drag) continue;
+      if (b === drag || b.pinned) continue;
+      // Landing: a damped pull home on top of the normal friction, so every bead ends exactly home.
+      if (b.homing) b.vx += (-LP.w * LP.w * (b.x - b.home) - (2 * LP.z * LP.w - P.mu) * b.vx) * dt;
+      else if (b.anchor != null) b.vx += (-LP.w * LP.w * (b.x - b.anchor) - (2 * LP.z * LP.w - P.mu) * b.vx) * dt;
       b.x += b.vx * dt;
       b.vx *= Math.exp(-P.mu * dt);
       if (Math.abs(b.vx) < 3) b.vx *= Math.exp(-12 * dt);
@@ -262,6 +284,8 @@
     const el = e.target.closest(".pain-map__save-bead");
     if (!el || !live) return;
     const b = beads[+el.dataset.i];
+    beads.forEach((o) => { o.homing = false; o.anchor = null; });   // the reader takes over: no pull back
+    touched = true;
     drag = b;
     el.classList.add("pain-map__save-bead--held");
     el.setPointerCapture(e.pointerId);
@@ -286,13 +310,39 @@
   layer.addEventListener("pointerup", release);
   layer.addEventListener("pointercancel", release);
 
-  function render() {
+  // ---------- Hints (§7.13) ----------
+  let touched = false, inView = false, idleT = 0, fidgetN = 0, fidgetTimer = 0;
+  layer.addEventListener("pointerover", (e) => {   // the cursor brushes a bead: a light touch, never while dragging
+    if (!live || drag || e.pointerType === "touch" || e.buttons) return;
+    const el = e.target.closest(".pain-map__save-bead");
+    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
+    const b = beads[+el.dataset.i];
+    const dir = toLayerX(e) < b.x ? 1 : -1;   // pushed the way the cursor came in
+    touch(b, dir, TOUCH.v, performance.now());
+    touched = true;
+  });
+  function scheduleFidget() {
+    clearTimeout(fidgetTimer);
+    if (!live || touched || !inView || fidgetN >= FIDGET.length) return;
+    const f = FIDGET[fidgetN];
+    fidgetTimer = setTimeout(() => {
+      if (!live || touched || !inView || drag) return;
+      fidgetN++;
+      const b = beads[f.bead];
+      touch(b, 1, f.v, performance.now());
+      scheduleFidget();
+    }, f.at - (fidgetN ? FIDGET[fidgetN - 1].at : 0));
+  }
+  new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) scheduleFidget(); else clearTimeout(fidgetTimer); }, { threshold: 0.6 }).observe(scene);
+
+  function render(now) {
+    now = now || performance.now();
     for (const b of beads) {
       const tx = b.x - b.w / 2, ty = b.y - b.h / 2;
       let t = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)";
       // Coins do not turn (§7.8). Everything else flips around the wire (the horizontal axis through its centre).
       if (b.coin) t += " rotate(" + b.rot0.toFixed(4) + "rad)";
-      else t += " perspective(900px) rotateX(" + b.ang.toFixed(4) + "rad)";
+      else t += " perspective(900px) rotateX(" + (b.ang + wobble(b, now)).toFixed(4) + "rad)";
       b.el.style.transform = t;
     }
   }
@@ -301,8 +351,35 @@
   function calm() {
     for (const b of beads) { if (b !== drag) b.vx = 0; b.om = 0; b.ang = 0; }
   }
+  function finishLanding() {
+    if (!beads.some((b) => b.homing)) return;
+    if (beads.every((b) => !b.pinned && (!b.homing || (Math.abs(b.x - b.home) < 0.3 && Math.abs(b.vx) < 2))))
+      beads.forEach((b) => { if (b.homing) { b.x = b.home; b.vx = 0; } b.homing = false; });
+  }
+  function finishTouches() {
+    for (const arr of wires) {
+      if (!arr.some((b) => b.anchor != null)) continue;
+      if (arr.every((b) => b.anchor == null || (Math.abs(b.x - b.anchor) < 0.2 && Math.abs(b.vx) < 1.5)))
+        arr.forEach((b) => { if (b.anchor != null) { b.x = b.anchor; b.vx = 0; b.anchor = null; } });
+    }
+  }
+  function wobble(b, now) {
+    if (b.wob == null) return 0;
+    const t = (now - b.wob.t0) / 1000;
+    const a = b.wob.amp * Math.exp(-TOUCH.tiltDecay * t) * Math.sin(TOUCH.tiltW * t);
+    if (t > 0.2 && Math.abs(b.wob.amp) * Math.exp(-TOUCH.tiltDecay * t) < 0.004) { b.wob = null; return 0; }
+    return a;
+  }
+  function touch(b, dir, v, now) {   // light push + tilt; every bead on the wire springs back to where it was
+    if (!b.homing) wires[b.wire].forEach((o) => { if (o.anchor == null) o.anchor = o.x; });
+    b.vx += dir * v;
+    if (!b.coin) b.wob = { t0: now, amp: dir * TOUCH.tilt };
+    start();
+  }
   function atRest() {
     if (drag) return false;
+    if (beads.some((b) => b.anchor != null || b.wob != null)) return false;
+    if (beads.some((b) => b.homing && !b.pinned)) return false;
     for (const b of beads) {
       if (Math.abs(b.vx) >= 0.05 || b.om !== 0 || b.ang !== 0) return false;
       b.vx = 0;
@@ -323,7 +400,9 @@
       if (reduced.matches) calm();
       acc -= h;
     }
-    render();
+    finishLanding();
+    finishTouches();
+    render(now);
     raf = atRest() ? 0 : requestAnimationFrame(frame); // §7.4 item 8: no per-frame work at rest
   }
   function start() {
@@ -338,6 +417,29 @@
     enter: function () {                   // Save has settled: show the beads and run
       live = true;
       layer.classList.add("pain-map__save-beads--live");
+      beads.forEach((b) => { b.el.style.visibility = ""; });
+      render();
+      start();
+      fidgetN = 0; touched = false; scheduleFidget();
+    },
+    prepareLanding: function () {           // arrival starts: every bead waits, pinned, at its landing spot
+      beads.forEach((b) => {
+        b.x = b.land; b.vx = 0; b.ang = 0; b.om = 0;
+        b.pinned = true; b.homing = true; b.landed = false;
+        b.el.style.visibility = "hidden";
+      });
+      layer.classList.add("pain-map__save-beads--live");
+      render();
+      return beads.map((b) => ({ item: b.i, dx: b.x - ORIGINAL[b.i].x, angle: 0 }));
+    },
+    land: function (i) {                    // the item has popped in: the bead takes over and is thrown
+      const b = beads[i];
+      if (!b.landed) {
+        b.landed = true; b.pinned = false;
+        b.vx = THROW[i] ? THROW[i] * LP.hit : clamp((b.home - b.x) * LP.w * LP.throwK, -LP.throwMax, LP.throwMax);
+      }
+      b.el.style.visibility = "";
+      layer.classList.add("pain-map__save-beads--live");
       render();
       start();
     },
@@ -348,13 +450,15 @@
         drag = null;
       }
       live = false;
+      clearTimeout(fidgetTimer);
       cancelAnimationFrame(raf); raf = 0;
-      beads.forEach((b) => { b.vx = 0; b.om = 0; });
+      beads.forEach((b) => { b.vx = 0; b.om = 0; if (!b.landed) b.el.style.visibility = "hidden"; });
       layer.classList.remove("pain-map__save-beads--live");
       return beads.map((b) => ({ item: b.i, dx: b.x - ORIGINAL[b.i].x, angle: b.ang }));
     },
     reset: function () {                   // after a full exit: every bead back home
       resetBeads();
+      beads.forEach((b) => { b.pinned = false; b.homing = false; b.landed = false; b.anchor = null; b.wob = null; b.el.style.visibility = ""; });
       render();
     }
   };
```

```diff
--- a/js/personetics/pain-map-illustration.js
+++ b/js/personetics/pain-map-illustration.js
@@ -196,7 +196,7 @@
         it.g.style.opacity = s > 0.001 ? 1 : 0;
       });
     }
-    return { T: T, render: render };
+    return { T: T, render: render, items: items };
   }
 
   // ---------- SPEND: the seed splits in two and the halves fly apart, one to the left end of the lower line and one to the
@@ -279,7 +279,8 @@
       wrap.setAttribute("class", "pain-map-save-offset");
       arr(best.it.g.childNodes).forEach(function (c) { wrap.appendChild(c); });
       best.it.g.appendChild(wrap);
-      saveMap[bi] = { g: best.it.g, wrap: wrap };
+      var src = SCENES.save.items.filter(function (x) { return x.g === best.it.g; })[0];
+      saveMap[bi] = { g: best.it.g, wrap: wrap, landT: src.start + src.dur };
     });
   }
   function saveItemsHidden(hidden) { saveMap.forEach(function (m) { m.g.style.visibility = hidden ? "hidden" : ""; }); }
@@ -293,10 +294,21 @@
     });
   }
   function saveClearOffsets() { saveMap.forEach(function (m) { m.wrap.removeAttribute("transform"); }); }
+  var saveHanded = [];   // §7.13: which beads have taken over from their item during this arrival
+  function saveArrive() { saveHanded = []; saveClearOffsets(); saveOffsets(PMS.prepareLanding()); }
+  function saveHandOver() {
+    saveMap.forEach(function (m, bi) {
+      if (!m || saveHanded[bi] || t < m.landT) return;
+      saveHanded[bi] = true;
+      m.g.style.visibility = "hidden";
+      PMS.land(bi);
+    });
+  }
   function saveEnter() { saveItemsHidden(true); PMS.enter(); saveLive = true; }
   function saveLeave(withOffsets) {
     var list = PMS.leave();
     saveLive = false;
+    saveHanded = [];
     saveItemsHidden(false);
     if (withOffsets) saveOffsets(list);
   }
@@ -314,10 +326,12 @@
       if (t <= 0) {
         if (PMS && scene === "save") { saveClearOffsets(); PMS.reset(); }   // §7.5: after a full exit the beads are home
         scene = target; t = 0;
+        if (PMS && scene === "save") saveArrive();
       }
     }
     else t = Math.min(SCENES[scene].T, t + dt);
     draw();
+    if (PMS && scene === "save" && target === "save") saveHandOver();
     raf = (scene === target && t >= SCENES[scene].T) ? 0 : requestAnimationFrame(frame);
     if (!raf && PMS && scene === "save" && !saveLive) saveEnter();   // Save has settled: hand over to the beads
   }
```


## 8. Spend illustration, interactive (phase 3c, 2 Nov 2026) — DONE (`55be360`)

Scope: the **Spend** illustration only (the stacked seesaw). Plan's interaction is not designed. Designed and approved in the reference, then ported and tested against the real page. The finished files are in §8.10–§8.12: copy them, do not re-derive.

> **Conflict rule.** If a number here conflicts with the existing layout or code, the existing source wins. STOP and report. **One exception:** §8.11 and §8.12 replace the Spend partial and the `SPEND_LINES` values of §6.8. That is the point of this phase.

### 8.0 Definition of done
- **What Hadar looks at:** `/case-studies/personetics/`, section 04, Spend tab, next to the approved reference (artifact "Spend Seesaw", version 4). She hovers near each end of both lines, leaves, switches tabs mid-tilt and comes back.
- **The numbers that matter:** max tilt 15°. Spend's arrival stays 812 ms at 1.2× (measured 817), a build more than 15% off is a defect. Plan and Save timings do not change (§6.0).
- **Looks right when:** the landed Spend is exactly the drawing in §8.11 until the pointer first reaches a line; hovering behaves like the reference; nothing leaves the 228 × 188 frame; leaving mid-tilt exits from where things are, with no jump; coming back after a full exit starts from home.
- **Out of scope:** Plan's interaction, drag or click on Spend's objects, the reference's sliders and its pinned mode, commit (Hadar QAs first).

### 8.1 Sources
| Element | Source |
|---|---|
| Behaviour, physics, geometry | Approved reference, version 4: `briefs/personetics/spend-seesaw-reference.md` |
| Static drawing | Figma node `2061:52936`, file `3XG9JnADI2psNR3B7TwQdx`, as carried by the reference; written out in §8.11 |
| Images | `assets/personetics/pain-map/`: `banknote-boat.png` and `purse.png` (Hadar's level re-exports, in the working tree, uncommitted: do not overwrite them), `coin-leaf.png` (the coin and the small coin) |
| Physics library | Matter.js 0.19.0, `build/matter.min.js` from the npm package `matter-js@0.19.0`. Build new file `js/vendor/matter.min.js`, unmodified: 80,807 bytes, sha256 `bdf68e297d6c4ec85b8dd693b8781d99db0090449c9a3ba69948eede08c9275a` |
| Tab-switch transition | **Duplicate nothing:** `js/personetics/pain-map-illustration.js` is edited by the diff in §8.12 |
| Decisions | Hadar, 29 Oct to 2 Nov |

### Unresolved — do not build
- (none)

### 8.2 Purpose (animation-planning-standard §1)
Delight. Spend's illustration is a stack of two seesaws. Once it has landed it behaves like the real object, so the reader can play with it. It is a toy, not information: nothing here is needed to understand the case study.

### 8.3 What is on screen
Layer numbers are the §6.9 numbers (N = 2 + position in the partial). They keep every §6 index valid. Spend now has 12 layers; the old second small coin (`coin-woman.png`) is gone, so §6.9 item 1's "Spend 2–14" becomes 2–13.

| Layer | Object | Behaviour |
|---|---|---|
| 2 | Bottom line, y 115, x 6 to 224 | Hinged on the gear's top at (114.745, 115) |
| 3 | Top line, y 51, x 6 to 224 | Rests on the asterisk, not pinned. Catches under it allow about 12 units of slide |
| 4 | Gear (`SPEND_RING`) | Static, collides with nothing |
| 5 | Coin | Rolls on the top line |
| 6, 7 | Red dot, black dot | Roll on the top line |
| 8 | Star | Tumbles on the bottom line |
| 9 | Boat | Slides on the bottom line |
| 10 | Small coin | Rolls on the bottom line |
| 11 | White dot | Sits loose in a shallow bowl in the boat, rolls a few units when the boat tips |
| 12 | Purse | Slides on the top line |
| 13 | Asterisk | Sits loose in a shallow bowl in the boat, slides a few units when the boat tips, carries the top line |

Paint order (standard §7a): static, the partial's own order, then §6.6.

### 8.4 Behaviour
1. **Hover only.** The pointer's weight tips the line it is over, more toward the end, up to 15°. A spring swings it back to level when the pointer leaves. Touch: a press acts as hover.
2. Both lines balance to gravity: what moved changes the balance, as on a real seesaw. After play a line can rest about 0.35° off level (the reference does the same).
3. Invisible stops at each line's ends touch only that line's objects.
4. **The frame is a hard boundary:** walls on all four edges of 228 × 188. If an object on the top line is pressed against the top edge, the line cannot turn further that way.
5. **Not a pure function of `t`.** A pointer-driven toy: state comes from the physics step, so the seekability rule (standard §0) does not apply. Fixed 1/240 s steps, frame time capped at 50 ms.
6. No curves, durations or magnitudes other than the reference's `TUNE` block, which Hadar set by eye.

### 8.5 Known small shifts from Figma
Asterisk 0.79 lower, star 0.7 right and 0.42 up, purse 0.5 lower (it floats above the line in Figma), round objects up to 0.37 lower, so each rests on its surface. §8.11 already draws them there.

### 8.6 Joining the tab-switch transition (§6)
- **Settled Spend = live.** At load and whenever Spend finishes arriving, the transition script calls `PainMapSpend.enter()`.
- **Leaving.** A tab click while live calls `leave()`, which freezes the toy and returns where each line was left. Objects keep their offset wrappers (`.pain-map-spend-offset`, inside the `.pe` layer, so §6's own transforms are untouched) and the exit plays as in §6 from those positions. The pens ride their tilted lines; that tilt fades as they fly back, so both reach the seed exactly and §6's swap stays seamless.
- **Back mid-exit:** the toy continues from where it was left.
- **After a full exit:** `reset()` rebuilds everything at home.
- **Reduced motion:** `leave()` then `reset()` at once, `enter()` after the fade-in.
- The toy file knows nothing about tabs. Load order: `matter.min.js`, `pain-map-spend.js`, `pain-map-illustration.js`.

### 8.7 Reduced motion (standard §8)
Decorative, so a full stop: the toy stays still and ignores the pointer. The tab transition keeps its 75 + 75 ms fade (§6.4).

### 8.8 Differences between the port (§8.10) and the reference
Everything else is copied. The first group is the port itself; the second was found by testing the real page.
- Removed: the sliders, the pinned mode (`MAX_TILT` is the constant 15, the top line is always resting), the test hooks, the SVG rendering.
- Added: the DOM wrappers, `PainMapSpend { attach, enter, leave, reset }`, hover input on the Spend scene box. The small coin needs no clip: `coin-leaf.png` has its own transparent edge.
- **Nothing runs until the pointer first reaches a line** (`touched`). In the reference the stack settles by itself at load: the star tips 11.5° and the top line slides 1.75 units. On the page that would move the landed drawing with nobody touching it.
- **Rest is measured, not read from the physics library** (`atRest`). In the reference the stack never sleeps after play and keeps trembling by up to 0.3 units. The port stops once nothing has moved through two half-second windows, with an 8 s backstop, so there is no per-frame work at rest. `Sleeping` stays on, as in the reference.
- **The star is twice as hard to turn** (`TUNE.starInertia`, 2 Nov, after Hadar's QA). On a level line with nothing touching it, the star kept rocking and walking by itself for up to 8 s after the pointer left, until the backstop froze it. At 2 it stops within 3 s in all 37 simulated hovers (median 1.3 s); it already stayed still before the pointer reached a line.

### 8.9 Approved reference: the behaviour to match
`briefs/personetics/spend-seesaw-reference.md`, version 4. Hadar judges against the artifact itself. Port is done: §8.10 wins, do not re-derive from the reference, and do not re-tune `TUNE`.

### 8.10 `js/personetics/pain-map-spend.js` (new file, copy exactly)
```js
(function () {
  // Pain map Spend illustration, interactive seesaw (spec: briefs/personetics/pain-map.md §8). Port of the approved
  // reference "Spend Seesaw", version 4 (§8.9). Real rigid bodies, contacts and a hinge from Matter.js
  // (js/vendor/matter.min.js, 0.19.0). The transition script (pain-map-illustration.js) drives
  // PainMapSpend.attach / enter / leave / reset; this file knows nothing about tabs.
  // A pointer-driven toy, not a scrubbable scene: state comes from the physics step, so the animation standard's
  // "pure function of t" rule does not apply here.
  "use strict";
  var scene = document.querySelector('#pain-map .pain-map__scene[data-tab="spend"]');
  if (!scene || !window.Matter) return;
  const { Engine, Bodies, Body, Composite, Constraint, Vertices, Pair, Sleeping } = Matter;

  // ---------- Units ----------
  // Everything is authored in the Figma artboard's units (228 x 188). The physics runs K times larger,
  // which keeps Matter's contact tolerances small relative to the 0.6-unit lines.
  const K = 4;
  const k = v => v * K;
  const kv = p => ({ x: p.x * K, y: p.y * K });

  // ---------- Tuning (by eye) ----------
  const TUNE = {
    gravity: 5000,          // units / s^2 (on screen the toy is about 2x Figma size)
    spring: 85,             // 1/s^2, the pivot spring that brings a line back to level
    damping: 4.2,           // 1/s, how fast its swing dies out (low = it swings a few times)
    limitSpring: 2500,      // the hard stop past max tilt
    roundFriction: 0.6, roundAir: 0.012, roundBounce: 0.15,
    flatFriction: 0.12, flatAir: 0.01, flatBounce: 0.05,
    spikyFriction: 0.9, spikyAir: 0.01, spikyBounce: 0.1,
    starInertia: 2,         // the star is twice as hard to turn; at 1 it keeps rocking and walking by itself after play
    lineOnAsteriskFriction: 1,
    asteriskFriction: 0.2,
    rollingResistance: 0.006,   // a coin on paper: below about 0.35 deg it stops instead of creeping
    substepMs: 1000 / 240,
  };

  // ---------- Geometry from Figma node 2061:52936 ----------
  const BOTTOM_Y = 115, BOTTOM_W = 0.582, TOP_Y = 51, TOP_W = 0.59;
  const LINE_X0 = 6, LINE_X1 = 224, LINE_CX = 115, LINE_L = 218;
  const B_TOP = BOTTOM_Y - BOTTOM_W / 2;          // 114.709, the bottom line's upper surface
  const T_TOP = TOP_Y - TOP_W / 2, T_BOT = TOP_Y + TOP_W / 2;   // 50.705 / 51.295
  const GEAR_TOP = { x: 114.745, y: 115 };         // bottom line's hinge, on the gear's top

  const ASTERISK_D = "M22.6563 0.0368678L22.6272 7.3249L27.6589 2.33521L34.163 8.89153L29.4362 13.5807L36.1188 13.6074L36.0818 22.8427L28.9149 22.814L33.9348 27.8742L27.3784 34.3783L22.5385 29.4985L22.5121 36.1186L13.2768 36.0817L13.3028 29.5837L8.54754 34.302L2.04342 27.7457L7.10161 22.7268L0.000106209 22.6984L0.0370275 13.4631L6.65709 13.4896L1.96794 8.76282L8.52427 2.25871L13.3924 7.1659L13.421 -5.34555e-05L22.6563 0.0368678Z";
  const STAR_D = "M33.7197 1.13727L33.6637 11.2008L41.8103 5.29225L38.3157 14.7297L47.9918 11.9638L41.4802 19.6369L51.5188 20.3472L42.7756 25.3305L51.9658 29.4314L42.0454 31.1237L49.2788 38.1205L39.3779 36.3179L43.7821 45.3667L35.0948 40.2865L36.1384 50.2959L29.7126 42.5508L27.2699 52.3135L23.8806 42.8377L18.2462 51.1762L18.3022 41.1127L10.1556 47.0212L13.6501 37.5838L3.97401 40.3497L10.4856 32.6766L0.447041 31.9663L9.19029 26.983L7.14636e-05 22.8821L9.92042 21.1897L2.68702 14.1929L12.5879 15.9956L8.18379 6.94678L16.8711 12.027L15.8274 2.01762L22.2532 9.76271L24.6959 -7.64902e-07L28.0852 9.47575L33.7197 1.13727Z";

  function pathPoints(d) {   // absolute M/L/Z paths only
    const pts = [], re = /[ML]\s*(-?[\d.e-]+)[\s,]+(-?[\d.e-]+)/g;
    let m; while ((m = re.exec(d))) pts.push({ x: +m[1], y: +m[2] });
    const a = pts[0], z = pts[pts.length - 1];
    if (Math.hypot(a.x - z.x, a.y - z.y) < 0.01) pts.pop();   // closing point repeats the first
    return pts;
  }
  const rot = (p, c, deg) => { const a = deg * Math.PI / 180, s = Math.sin(a), co = Math.cos(a);
    return { x: c.x + (p.x - c.x) * co - (p.y - c.y) * s, y: c.y + (p.x - c.x) * s + (p.y - c.y) * co }; };
  function bbox(pts) { const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; }
  function tangentFrom(P, C, r, side) {   // tangent line from point P to circle C; side = +1 / -1
    const dx = C.x - P.x, dy = C.y - P.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), b = Math.asin(r / d);
    const t = a + side * b; return { x: Math.cos(t), y: Math.sin(t) };
  }

  // Asterisk (Union 2061:52964): 36.226 box at (95.436, 50.436), drawn rotated -0.229 deg. It sits loose in a bowl in
  // the boat and is the top line's pivot, so its top is lowered by 0.79 to meet the top line's underside.
  const ast0 = pathPoints(ASTERISK_D), astB = bbox(ast0);
  const AST_C = { x: 95.436 + 36.226 / 2, y: 50.436 + 36.226 / 2 };
  const astPlaced = ast0.map(p => rot({ x: p.x - (astB.x0 + astB.x1) / 2 + AST_C.x, y: p.y - (astB.y0 + astB.y1) / 2 + AST_C.y }, AST_C, -0.229));
  const AST_DY = T_BOT - bbox(astPlaced).y0;
  const astPts = astPlaced.map(p => ({ x: p.x, y: p.y + AST_DY }));
  const AST_TRANSFORM = `translate(0 ${AST_DY}) rotate(-0.229 ${AST_C.x} ${AST_C.y}) translate(${AST_C.x - (astB.x0 + astB.x1) / 2} ${AST_C.y - (astB.y0 + astB.y1) / 2})`;

  // Star (Star 3 2061:52959): centred on its 65.512 box at (137, 57), turned 17.183 deg. It rests on the bottom line.
  const star0 = pathPoints(STAR_D), starB = bbox(star0);
  const STAR_C = { x: 137 + 65.512 / 2, y: 57 + 65.512 / 2 };
  const starPlaced = star0.map(p => rot({ x: p.x - (starB.x0 + starB.x1) / 2 + STAR_C.x, y: p.y - (starB.y0 + starB.y1) / 2 + STAR_C.y }, STAR_C, 17.183));
  // Turned 17.183 deg, its two lowest points differ by 0.3, so it would rock onto both. The collision outline
  // lifts the lower point by that 0.3 (inside the line's stroke), so it stands still on two points as drawn.
  const starLow = starPlaced.map((p, i) => [p.y, i]).sort((a, b) => b[0] - a[0]);
  const starRest = starPlaced.map((p, i) => i === starLow[0][1] ? { x: p.x, y: starLow[1][0] } : p);
  const STAR_DY = B_TOP - starLow[1][0], STAR_DX = 0.7;   // 0.7 right: at Figma's spot a tip overlaps the small coin by 0.6
  const starPts = starRest.map(p => ({ x: p.x + STAR_DX, y: p.y + STAR_DY }));
  const STAR_TRANSFORM = `translate(${STAR_DX} ${STAR_DY}) rotate(17.183 ${STAR_C.x} ${STAR_C.y}) translate(${STAR_C.x - (starB.x0 + starB.x1) / 2} ${STAR_C.y - (starB.y0 + starB.y1) / 2})`;

  // Round things (centres from Figma; each dropped by at most 0.4 so it rests exactly on its surface; the static
  // partial draws them at these resting centres).
  const COIN = { x: 109.524, y: T_TOP - 25.024, r: 25.024 };
  const DOT_RED = { x: 78.351, y: T_TOP - 9.311, r: 9.311 };
  const DOT_BLACK = { x: 59.351, y: T_TOP - 9.311, r: 9.311 };
  const SMALL_COIN = { x: 141.19, y: B_TOP - 8.147, r: 8.147 };
  const DOT_BOAT = { x: 66.648, y: 79.647, r: 9.311 };

  // Boat outline (banknote-boat 2061:52960), traced from the Figma render: three peaks, two valleys, flat bottom.
  // The stern is tangent to the small coin.
  const BOW = { x: 30, y: 72 }, MID = { x: 88, y: 69 }, STERN = { x: 150, y: 71 }, BOW_FOOT = { x: 50, y: B_TOP };
  const sternDir = tangentFrom(STERN, SMALL_COIN, SMALL_COIN.r + 0.15, 1);
  const STERN_FOOT = { x: STERN.x + sternDir.x * (B_TOP - STERN.y) / sternDir.y, y: B_TOP };
  // The dot and the asterisk each sit in a shallow bowl in the boat, so when the boat tips they roll or slide
  // a few units downhill and come back. A wider bowl lets them travel further.
  const DOT_BOWL = { r: 38 };    // the dot's lowest point is its bowl's lowest point
  DOT_BOWL.cx = DOT_BOAT.x; DOT_BOWL.cy = DOT_BOAT.y + DOT_BOAT.r + 0.05 - DOT_BOWL.r;
  const astBottom = bbox(astPts).y1, AST_FOOT_HALF = 4.6;   // the asterisk stands on its bottom arm's two corners
  const AST_BOWL = { r: 40 };
  AST_BOWL.cx = AST_C.x; AST_BOWL.cy = astBottom + 0.05 - Math.sqrt(AST_BOWL.r ** 2 - AST_FOOT_HALF ** 2);
  const bowlY = (b, x) => b.cy + Math.sqrt(b.r * b.r - (x - b.cx) ** 2);
  // The boat's top edge, left to right: bow peak, dot bowl, middle peak, asterisk bowl, stern peak.
  const BOAT_TOP = [BOW];
  for (let x = 40; x <= 86.01; x += 2) BOAT_TOP.push({ x, y: bowlY(DOT_BOWL, x) });
  BOAT_TOP.push(MID);
  for (let x = 93; x <= 134.01; x += 2) BOAT_TOP.push({ x, y: bowlY(AST_BOWL, x) });
  BOAT_TOP.push(STERN);
  // Its bottom edge under any x: the bow slope, the flat bottom, the stern slope.
  const boatBottomY = x => x < BOW_FOOT.x ? BOW.y + (x - BOW.x) * (BOW_FOOT.y - BOW.y) / (BOW_FOOT.x - BOW.x)
    : x > STERN_FOOT.x ? STERN_FOOT.y + (x - STERN_FOOT.x) * (STERN.y - STERN_FOOT.y) / (STERN.x - STERN_FOOT.x) : B_TOP;

  // Purse (purse 2061:52963): flat bottom, rounded sides, clasp on top. Traced from the Figma render.
  const PURSE_PTS = [[130.8, T_TOP], [178.4, T_TOP], [179.6, 44], [178, 36], [174.5, 26], [173, 18], [160, 14.5], [157.5, 9.5],
    [151.5, 9.5], [149, 14.5], [137, 18], [135.4, 26], [132.9, 36], [130.9, 44]].map(([x, y]) => ({ x, y }));

  // ---------- Collision groups ----------
  // Invisible stops only ever touch what they are there to stop: the item pegs at each line end stop that
  // line's objects, and the catches under the top line stop the asterisk.
  const ROLE = new Map();   // part id -> role

  const MAX_TILT = 15;   // degrees, Hadar's pick on the reference
  let engine, world, bodies, hover = null;

  function poly(pts, opts) {   // a convex body exactly where its points are (concave outlines use their hull)
    const v = Vertices.hull(pts.map(kv)), c = Vertices.centre(v);
    return Bodies.fromVertices(c.x, c.y, [v], opts, false);
  }
  function rect(x0, y0, x1, y1, opts) { return Bodies.rectangle(k((x0 + x1) / 2), k((y0 + y1) / 2), k(x1 - x0), k(y1 - y0), opts); }
  function tag(part, role) { ROLE.set(part.id, role); return part; }

  function build() {
    ROLE.clear();
    engine = Engine.create({ enableSleeping: true, positionIterations: 30, velocityIterations: 16, constraintIterations: 4 });
    engine.gravity.y = 1; engine.gravity.scale = TUNE.gravity * K / 1e6;
    world = engine.world;

    // Bottom line: beam (its collider reaches down into the gear, which collides with nothing) + end pegs.
    const bBeam = tag(rect(LINE_X0, B_TOP, LINE_X1, B_TOP + 3.3), "beam-bottom");
    const bPegL = tag(rect(LINE_X0, B_TOP - 30, LINE_X0 + 2, B_TOP), "peg-bottom");
    const bPegR = tag(rect(LINE_X1 - 2, B_TOP - 30, LINE_X1, B_TOP), "peg-bottom");
    const bottom = Body.create({ parts: [bBeam, bPegL, bPegR], friction: 1, frictionStatic: 1, restitution: 0 });
    Body.setMass(bottom, 400);
    // A line's turning inertia is set far above its weight: loads barely turn it, so it stays level at rest
    // and swings back after hover, while its weight on what carries it stays light.
    Body.setInertia(bottom, 5e10);
    const hinge = Constraint.create({ pointA: kv(GEAR_TOP), bodyB: bottom,
      pointB: { x: k(GEAR_TOP.x) - bottom.position.x, y: k(GEAR_TOP.y) - bottom.position.y }, stiffness: 1, length: 0 });

    // Boat: one slice per step of its top edge (each slice is convex), one rigid body.
    const xs = BOAT_TOP.map(p => p.x).concat([BOW_FOOT.x, STERN_FOOT.x]).sort((a, b) => a - b)
      .filter((x, i, a) => i === 0 || x - a[i - 1] > 0.01);
    const topAt = x => { for (let i = 0; i < BOAT_TOP.length - 1; i++) { const a = BOAT_TOP[i], b = BOAT_TOP[i + 1];
      if (x >= a.x - 1e-9 && x <= b.x + 1e-9) return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } };
    const hull = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i], x1 = xs[i + 1], pts = [{ x: x0, y: topAt(x0) }, { x: x1, y: topAt(x1) }];
      if (boatBottomY(x1) - topAt(x1) > 0.01) pts.push({ x: x1, y: boatBottomY(x1) });
      if (boatBottomY(x0) - topAt(x0) > 0.01) pts.push({ x: x0, y: boatBottomY(x0) });
      if (pts.length >= 3) hull.push(poly(pts));
    }
    const boat = Body.create({ parts: hull, friction: TUNE.flatFriction, frictionStatic: 0.5,
      frictionAir: TUNE.flatAir, restitution: TUNE.flatBounce });
    Body.setMass(boat, 150);
    // Asterisk: free in its bowl, carrying the top line. Spiky, so it grips the bowl and rocks rather than skates.
    const asterisk = poly(astPts, { friction: TUNE.asteriskFriction, frictionStatic: 0.5, frictionAir: TUNE.flatAir, restitution: 0.05 });
    tag(asterisk, "asterisk");
    Body.setMass(asterisk, 60);

    // Top line: beam + end pegs above + asterisk catches below.
    const tBeam = tag(rect(LINE_X0, T_TOP, LINE_X1, T_BOT), "beam-top");
    // The drawn line is only 0.59 thick. A deeper deck under its top surface, felt only by the objects on the line,
    // stops a dot pressed by the coin from being pushed through it.
    const tDeck = tag(rect(LINE_X0, T_TOP, LINE_X1, T_TOP + 6), "deck-top");
    const tPegL = tag(rect(LINE_X0, T_TOP - 30, LINE_X0 + 2, T_TOP), "peg-top");
    const tPegR = tag(rect(LINE_X1 - 2, T_TOP - 30, LINE_X1, T_TOP), "peg-top");
    // Catches under the top line, touching only the asterisk: the line rests on the asterisk (it isn't pinned) and can
    // slide about 12 units either way before the asterisk meets one.
    const catches = [rect(AST_C.x - 18 - 12 - 4, T_BOT, AST_C.x - 18 - 12, T_BOT + 14), rect(AST_C.x + 18 + 12, T_BOT, AST_C.x + 18 + 12 + 4, T_BOT + 14)];
    const [tCatchL, tCatchR] = catches.map(c => tag(c, "catch"));
    const top = Body.create({ parts: [tBeam, tDeck, tPegL, tPegR, tCatchL, tCatchR], friction: 1, frictionStatic: 1, restitution: 0 });
    Body.setMass(top, 150);
    Body.setInertia(top, 1e9);

    const round = { friction: TUNE.roundFriction, frictionStatic: 1, frictionAir: TUNE.roundAir, restitution: TUNE.roundBounce };
    const coin = Bodies.circle(k(COIN.x), k(COIN.y), k(COIN.r), Object.assign({ density: 0.0016 }, round), 48);   // ~50
    const dotRed = Bodies.circle(k(DOT_RED.x), k(DOT_RED.y), k(DOT_RED.r), Object.assign({ density: 0.0016 }, round), 32);
    const dotBlack = Bodies.circle(k(DOT_BLACK.x), k(DOT_BLACK.y), k(DOT_BLACK.r), Object.assign({ density: 0.0016 }, round), 32);
    const smallCoin = Bodies.circle(k(SMALL_COIN.x), k(SMALL_COIN.y), k(SMALL_COIN.r), Object.assign({ density: 0.004 }, round), 32);
    const dotBoat = Bodies.circle(k(DOT_BOAT.x), k(DOT_BOAT.y), k(DOT_BOAT.r), Object.assign({ density: 0.0016 }, round), 32);
    const purse = poly(PURSE_PTS, { density: 0.0012, friction: TUNE.flatFriction, frictionStatic: 0.5, frictionAir: TUNE.flatAir, restitution: TUNE.flatBounce });

    // Star: the inner polygon plus one triangle per spike, so it tips over its points instead of rolling.
    const n = starPts.length, inner = [], spikes = [];
    const sc = { x: starPts.reduce((s, p) => s + p.x, 0) / n, y: starPts.reduce((s, p) => s + p.y, 0) / n };
    const dist = p => Math.hypot(p.x - sc.x, p.y - sc.y);
    const outerFirst = dist(starPts[0]) > dist(starPts[1]) ? 0 : 1;
    for (let i = 0; i < n; i++) if ((i - outerFirst) % 2 !== 0) inner.push(starPts[i]);
    for (let i = outerFirst; i < n; i += 2) spikes.push(poly([starPts[(i - 1 + n) % n], starPts[i], starPts[(i + 1) % n]]));
    const star = Body.create({ parts: [poly(inner)].concat(spikes), friction: TUNE.spikyFriction, frictionStatic: 1,
      frictionAir: TUNE.spikyAir, restitution: TUNE.spikyBounce });
    Body.setDensity(star, 0.0016);
    Body.setInertia(star, star.inertia * TUNE.starInertia);

    // The frame: the real illustration is 228 x 188, so its four edges are walls nothing can pass.
    const W = 60, wall = { isStatic: true, friction: 0.3, restitution: 0.1 };
    const frame = [rect(-W, -W, 0, 188 + W, wall), rect(228, -W, 228 + W, 188 + W, wall),
      tag(rect(-W, -W, 228 + W, 0, wall), "frame-top"), rect(-W, 188, 228 + W, 188 + W, wall)];
    Composite.add(world, frame);
    const all = [bottom, boat, asterisk, top, coin, dotRed, dotBlack, purse, star, smallCoin, dotBoat];
    Composite.add(world, all.concat([hinge]));

    bodies = { bottom, boat, asterisk, top, coin, dotRed, dotBlack, purse, star, smallCoin, dotBoat };
    rounds = [coin, dotRed, dotBlack, smallCoin, dotBoat];
    // Each line carries a fixed counterweight that balances the drawing exactly as Figma has it, so both
    // lines are level at rest. Anything that moves after that changes the balance, as on a real seesaw.
    const g = engine.gravity.scale;
    const moment = (list, x0) => list.reduce((s, b) => s + b.mass * g * (b.position.x - x0), 0);
    counter.bottom = -moment([bottom, boat, asterisk, top, coin, dotRed, dotBlack, purse, star, smallCoin, dotBoat], k(GEAR_TOP.x));
    counter.top = -moment([top, coin, dotRed, dotBlack, purse], k(AST_C.x));
    for (const key in bodies) { const b = bodies[key]; b.label = key; b.home = { x: b.position.x, y: b.position.y }; }
    topItems = new Set([coin, dotRed, dotBlack, purse]);
    bottomItems = new Set([boat, star, smallCoin]);
  }
  let topItems, bottomItems, rounds = []; const counter = {};

  // Per-pair rules, applied every step right after Matter builds the contact and before it is solved.
  const pairUpdate = Pair.update;
  Pair.update = function (pair, collision, timestamp) {
    pairUpdate(pair, collision, timestamp);
    const a = collision.bodyA, b = collision.bodyB;   // parts
    const ra = ROLE.get(a.id), rb = ROLE.get(b.id);
    const pa = collision.parentA, pb = collision.parentB;
    const other = (role, ownRole, otherPart, otherParent) => {
      if (ownRole === "peg-bottom") return bottomItems.has(otherParent);
      if (ownRole === "peg-top" || ownRole === "deck-top") return topItems.has(otherParent);
      if (ownRole === "catch") return ROLE.get(otherPart.id) === "asterisk";
      return true;
    };
    let ok = true;
    if (ra) ok = ok && other(ra, ra, b, pb);
    if (rb) ok = ok && other(rb, rb, a, pa);
    if (!ok) { pair.isActive = false; return; }
    if ((ra === "beam-top" && rb === "asterisk") || (rb === "beam-top" && ra === "asterisk")) pair.friction = TUNE.lineOnAsteriskFriction;
  };

  // ---------- Hover: the pointer's weight on a line, and the pivot spring ----------
  function lineFrame(line, y, cx) {   // where the line is now: its centre point and unit direction
    const b = bodies[line], a = b.angle, dx = k(cx) - b.home.x, dy = k(y) - b.home.y;
    const c = Math.cos(a), s = Math.sin(a);
    return { o: { x: b.position.x + dx * c - dy * s, y: b.position.y + dx * s + dy * c }, u: { x: c, y: s }, n: { x: -s, y: c } };
  }
  function pickLine(p) {   // p in world units
    for (const [line, y, above, below] of [["top", TOP_Y, 55, 6], ["bottom", BOTTOM_Y, 58, 14]]) {
      const f = lineFrame(line, y, LINE_CX), dx = p.x - f.o.x, dy = p.y - f.o.y;
      const along = (dx * f.u.x + dy * f.u.y) / K, across = (dx * f.n.x + dy * f.n.y) / K;
      if (across >= -above && across <= below && Math.abs(along) <= LINE_L / 2 + 6) return { line, along };
    }
    return null;
  }
  let lastAngle = {};
  function rollingResistance(dt) {   // dt in seconds: a constant drag on rolling, like a coin on paper
    const dv = TUNE.rollingResistance * TUNE.gravity * K * dt / 60;   // in Matter's per-16.7ms velocity units
    for (const b of rounds) {
      const v = Body.getVelocity(b), s = Math.hypot(v.x, v.y);
      const f = s > dv ? (s - dv) / s : 0;
      Body.setVelocity(b, { x: v.x * f, y: v.y * f });
      Body.setAngularVelocity(b, Body.getAngularVelocity(b) * f);
    }
  }
  // If something on the top line is pressed against the frame's top edge, the line can't turn further that way:
  // the frame stops it, as a lid would. Returns +1 / -1 for the blocked turning direction, or 0.
  function topJam() {
    for (const pair of engine.pairs.list) {
      if (!pair.isActive) continue;
      const a = pair.bodyA, b = pair.bodyB;
      const item = ROLE.get(a.id) === "frame-top" ? b.parent : ROLE.get(b.id) === "frame-top" ? a.parent : null;
      if (!item || !topItems.has(item)) continue;
      return Math.sign(bodies.asterisk.position.x - item.position.x) || 1;   // left of the pivot rises when it turns clockwise
    }
    return 0;
  }
  function drive(dt) {   // dt in seconds
    const jam = topJam();
    for (const line of ["bottom", "top"]) {
      const b = bodies[line];
      // Both lines are balanced to gravity, like a scale beam: level means level, whatever carries them.
      const rel = b.angle;
      const prev = lastAngle[line] === undefined ? rel : lastAngle[line];
      const w = (rel - prev) / dt; lastAngle[line] = rel;
      let target = 0;
      if (hover && hover.line === line) target = (MAX_TILT * Math.PI / 180) * Math.max(-1, Math.min(1, hover.along / (LINE_L / 2)));
      if (Math.abs(target - rel) > 1e-4 || Math.abs(w) > 1e-3) Sleeping.set(b, false);
      if (b.isSleeping) { lastAngle[line] = rel; continue; }
      if (line === "top" && jam) {
        if (Math.sign(target - rel) === jam) target = rel;
        if (Math.sign(w) === jam) { Body.setAngularVelocity(b, 0); }
      }
      let alpha = TUNE.spring * (target - rel) - TUNE.damping * w;
      const lim = MAX_TILT * Math.PI / 180, over = Math.abs(rel) - lim;
      if (over > 0) alpha -= Math.sign(rel) * TUNE.limitSpring * over + (Math.sign(w) === Math.sign(rel) ? 6 * w : 0);
      const torque = b.inertia * alpha / 1e6;
      b.torque += torque + counter[line];
    }
  }


  // ---------- DOM: each object moves through an offset wrapper inside its static layer ----------
  // Layer numbers as pain-map-illustration.js numbers them (N = 2 + position in the partial, §8.3). The transition
  // engine keeps its own transform on the layer; this file only ever transforms the wrapper inside it.
  const LAYER = { bottom: 2, top: 3, coin: 5, dotRed: 6, dotBlack: 7, star: 8, boat: 9, smallCoin: 10, dotBoat: 11, purse: 12, asterisk: 13 };
  const SVGNS = "http://www.w3.org/2000/svg";
  let wraps = null, live = false, raf = 0, acc = 0, last = 0;
  let touched = false;   // nothing runs until the pointer first reaches a line, so a landed Spend stays exactly as drawn
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function transformOf(key) {   // the body's move from home, as an SVG transform in artboard units
    const b = bodies[key];
    const x = b.position.x / K, y = b.position.y / K, hx = b.home.x / K, hy = b.home.y / K, deg = b.angle * 180 / Math.PI;
    return "translate(" + x.toFixed(3) + " " + y.toFixed(3) + ") rotate(" + deg.toFixed(3) + ") translate(" + (-hx).toFixed(3) + " " + (-hy).toFixed(3) + ")";
  }
  function lineMove(key) {   // the same move as numbers, in artboard units, for the transition script's pens
    const b = bodies[key];
    return { x: b.position.x / K, y: b.position.y / K, hx: b.home.x / K, hy: b.home.y / K, angle: b.angle };
  }
  function render() {
    if (!wraps) return;
    for (const key in wraps) wraps[key].setAttribute("transform", transformOf(key));
  }
  // The solver never quite lets the stack sleep: at rest it keeps trembling by a fraction of a unit. So "at rest" is
  // measured: after the pointer has left, nothing has moved in two half-second windows. REST_LIMIT_MS is the backstop.
  const REST_WINDOW_MS = 500, REST_MOVE = 0.25 * K, REST_TURN = 0.004, REST_LIMIT_MS = 8000;
  let mark = null, markTime = 0, leftTime = 0, stillWindows = 0;
  function snapshot() {
    const s = {};
    for (const key in bodies) s[key] = { x: bodies[key].position.x, y: bodies[key].position.y, a: bodies[key].angle };
    return s;
  }
  function atRest(now) {
    if (hover) { mark = null; return false; }
    if (!mark) { mark = snapshot(); markTime = leftTime = now; stillWindows = 0; return false; }
    if (now - markTime < REST_WINDOW_MS) return false;
    let still = true;
    for (const key in bodies) {
      const b = bodies[key], m = mark[key];
      if (Math.hypot(b.position.x - m.x, b.position.y - m.y) > REST_MOVE || Math.abs(b.angle - m.a) > REST_TURN) still = false;
    }
    mark = snapshot(); markTime = now;
    stillWindows = still ? stillWindows + 1 : 0;
    return stillWindows >= 2 || now - leftTime > REST_LIMIT_MS;
  }

  // ---------- Loop: fixed sub-steps so the feel doesn't depend on the screen's refresh rate ----------
  function frame(now) {
    acc += Math.min(50, now - last); last = now;
    while (acc >= TUNE.substepMs) {
      drive(TUNE.substepMs / 1000);
      Engine.update(engine, TUNE.substepMs);
      rollingResistance(TUNE.substepMs / 1000);
      acc -= TUNE.substepMs;
    }
    render();
    raf = (!live || atRest(now)) ? 0 : requestAnimationFrame(frame);   // no per-frame work at rest
  }
  function start() {
    if (!hover && !touched) return;
    touched = true;
    if (raf || !live) return;
    acc = 0; last = performance.now(); mark = null;
    raf = requestAnimationFrame(frame);
  }

  // ---------- Input: hover only ----------
  function toWorld(e) {   // the scene box is the 228 x 188 artboard
    const r = scene.getBoundingClientRect(), s = r.width / 228;
    return { x: (e.clientX - r.left) / s * K, y: (e.clientY - r.top) / s * K };
  }
  scene.addEventListener("pointermove", e => {
    if (!live || reduced.matches || !(e.pointerType === "mouse" || e.buttons)) return;
    hover = pickLine(toWorld(e)); start();
  });
  scene.addEventListener("pointerdown", e => { if (!live || reduced.matches) return; hover = pickLine(toWorld(e)); start(); });
  scene.addEventListener("pointerleave", () => { hover = null; start(); });
  scene.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") { hover = null; start(); } });
  scene.addEventListener("pointercancel", () => { hover = null; start(); });

  build();

  window.PainMapSpend = {
    attach: function (layerOf) {           // once, after the transition script has wrapped and measured the layers
      wraps = {};
      for (const key in LAYER) {
        const g = layerOf(LAYER[key]), w = document.createElementNS(SVGNS, "g");
        w.setAttribute("class", "pain-map-spend-offset");
        Array.prototype.slice.call(g.childNodes).forEach(c => { w.appendChild(c); });
        g.appendChild(w);
        wraps[key] = w;
      }
    },
    enter: function () {                   // Spend has settled: run
      live = true;
      render();
      start();
    },
    leave: function () {                   // freeze where everything is; the exit leaves from there
      live = false; hover = null;
      cancelAnimationFrame(raf); raf = 0;
      for (const key in bodies) { Body.setVelocity(bodies[key], { x: 0, y: 0 }); Body.setAngularVelocity(bodies[key], 0); }
      return { bottom: lineMove("bottom"), top: lineMove("top") };   // the pens follow their lines
    },
    reset: function () {                   // after a full exit: everything back home
      lastAngle = {};
      touched = false;
      build();
      render();
    }
  };
})();
```

### 8.11 `_includes/personetics/pain-map-illustration-spend.svg` (replace the whole file, copy exactly)
```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 228 188" width="228" height="188" fill="none" aria-hidden="true" focusable="false">
<line x1="6" y1="115" x2="224" y2="115" style="fill:none;stroke:var(--primitive-grey-dark);stroke-width:0.581964"/>
<line x1="6" y1="51" x2="224" y2="51" style="fill:none;stroke:var(--primitive-grey-dark);stroke-width:0.589937"/>
<g transform="translate(78 114.509)"><path d="M36.9639 0C39.9837 -1.50597e-07 42.4314 2.44803 42.4316 5.46777V9.30176L43.8643 5.84375C45.0199 3.05381 48.2178 1.72923 51.0078 2.88477C53.7977 4.04038 55.1231 7.23837 53.9678 10.0283L52.5195 13.5225L55.1973 10.8457C57.3326 8.71032 60.7952 8.71038 62.9307 10.8457C65.0661 12.9811 65.0661 16.4437 62.9307 18.5791L60.9414 20.5674L63.4658 19.5225C66.2559 18.3668 69.4547 19.6914 70.6104 22.4814C71.766 25.2714 70.4412 28.4702 67.6514 29.626L64.1924 31.0586H68.0225C71.0424 31.0586 73.4911 33.5065 73.4912 36.5264C73.4912 39.5463 71.0424 41.9941 68.0225 41.9941H64.2666L67.8174 43.4648C70.6073 44.6205 71.9319 47.8184 70.7764 50.6084C69.6207 53.3983 66.4228 54.7237 63.6328 53.5684L59.8545 52.0029L62.9307 55.0791C65.0659 57.2145 65.0658 60.6761 62.9307 62.8115C60.7952 64.9469 57.3327 64.9469 55.1973 62.8115L51.8281 59.4424L53.5645 63.6338C54.72 66.4238 53.3955 69.6227 50.6055 70.7783C47.8154 71.934 44.6166 70.6084 43.4609 67.8184L42.4316 65.333V68.0234C42.4314 71.0432 39.9837 73.4912 36.9639 73.4912C33.9441 73.4911 31.4963 71.0431 31.4961 68.0234V64.2783L30.0283 67.8223C28.8725 70.6119 25.6746 71.9366 22.8848 70.7812C20.0947 69.6256 18.7692 66.4268 19.9248 63.6367L21.376 60.1318L18.6973 62.8115C16.5618 64.9469 13.1002 64.9469 10.9648 62.8115C8.82954 60.6761 8.8295 57.2145 10.9648 55.0791L14.333 51.71L9.85742 53.5645C7.06754 54.7199 3.86962 53.3952 2.71387 50.6055C1.55819 47.8154 2.88279 44.6166 5.67285 43.4609L9.21387 41.9941H5.46777C2.44796 41.994 -1.32002e-07 39.5462 0 36.5264C6.68742e-05 33.5066 2.448 31.0587 5.46777 31.0586H9.28809L5.83887 29.6299C3.04905 28.4742 1.72445 25.2753 2.87988 22.4854C4.03555 19.6953 7.23438 18.3698 10.0244 19.5254L13.2451 20.8594L10.9648 18.5791C8.82942 16.4437 8.82942 12.9811 10.9648 10.8457C13.1002 8.71058 16.5619 8.71066 18.6973 10.8457L20.6855 12.834L19.5225 10.0254C18.3668 7.23535 19.6914 4.03656 22.4814 2.88086C25.2715 1.72518 28.4703 3.05076 29.626 5.84082L31.4961 10.3555V5.46777C31.4963 2.44809 33.9441 8.69883e-05 36.9639 0ZM36.7451 13.9541C24.1579 13.9542 13.9541 24.1589 13.9541 36.7461C13.9543 49.3331 24.1581 59.537 36.7451 59.5371C49.3322 59.5371 59.5359 49.3332 59.5361 36.7461C59.5361 24.1589 49.3323 13.9541 36.7451 13.9541Z" fill-rule="evenodd" style="fill:var(--primitive-blue-dark)"/></g>
<image href="/assets/personetics/pain-map/coin-leaf.png" x="79" y="-4.825" width="61.012" height="61.012"/>
<circle cx="78.351" cy="41.394" r="9.311" style="fill:var(--primitive-blue)"/>
<circle cx="59.351" cy="41.394" r="9.311" style="fill:var(--primitive-black)"/>
<g transform="translate(0.7 -0.416472) rotate(17.183 169.756 89.756) translate(143.773064 63.599250)"><path d="M33.7197 1.13727L33.6637 11.2008L41.8103 5.29225L38.3157 14.7297L47.9918 11.9638L41.4802 19.6369L51.5188 20.3472L42.7756 25.3305L51.9658 29.4314L42.0454 31.1237L49.2788 38.1205L39.3779 36.3179L43.7821 45.3667L35.0948 40.2865L36.1384 50.2959L29.7126 42.5508L27.2699 52.3135L23.8806 42.8377L18.2462 51.1762L18.3022 41.1127L10.1556 47.0212L13.6501 37.5838L3.97401 40.3497L10.4856 32.6766L0.447041 31.9663L9.19029 26.983L7.14636e-05 22.8821L9.92042 21.1897L2.68702 14.1929L12.5879 15.9956L8.18379 6.94678L16.8711 12.027L15.8274 2.01762L22.2532 9.76271L24.6959 -7.64902e-07L28.0852 9.47575L33.7197 1.13727Z" style="fill:var(--primitive-blue)"/></g>
<image href="/assets/personetics/pain-map/banknote-boat.png" x="27" y="68" width="126" height="55" preserveAspectRatio="none"/>
<image href="/assets/personetics/pain-map/coin-leaf.png" x="131.19" y="96.562" width="20" height="20"/>
<circle cx="66.648" cy="79.647" r="9.311" style="fill:var(--primitive-white)"/>
<image href="/assets/personetics/pain-map/purse.png" x="128" y="8.5" width="53.236" height="45.12" preserveAspectRatio="none"/>
<g transform="translate(0 0.786644) rotate(-0.229 113.549 68.549) translate(95.489547 50.489727)"><path d="M22.6563 0.0368678L22.6272 7.3249L27.6589 2.33521L34.163 8.89153L29.4362 13.5807L36.1188 13.6074L36.0818 22.8427L28.9149 22.814L33.9348 27.8742L27.3784 34.3783L22.5385 29.4985L22.5121 36.1186L13.2768 36.0817L13.3028 29.5837L8.54754 34.302L2.04342 27.7457L7.10161 22.7268L0.000106209 22.6984L0.0370275 13.4631L6.65709 13.4896L1.96794 8.76282L8.52427 2.25871L13.3924 7.1659L13.421 -5.34555e-05L22.6563 0.0368678Z" style="fill:var(--primitive-black)"/></g>
</svg>
```

### 8.12 Integration diff (apply exactly)
```diff
--- a/case-studies/personetics/index.njk	2026-11-02 13:58:21.620976477 +0200
+++ b/case-studies/personetics/index.njk	2026-11-02 13:58:21.626231962 +0200
@@ -17,6 +17,8 @@
   - ../../js/personetics/danny-figure.js
   - ../../js/personetics/pain-map.js
   - ../../js/personetics/pain-map-save.js
+  - ../../js/vendor/matter.min.js
+  - ../../js/personetics/pain-map-spend.js
   - ../../js/personetics/pain-map-illustration.js
 ---
 {% extends "shared/base.njk" %}
--- a/js/personetics/pain-map-illustration.js	2026-11-02 13:58:21.619039397 +0200
+++ b/js/personetics/pain-map-illustration.js	2026-11-02 13:58:21.623035448 +0200
@@ -204,11 +204,12 @@
   // When both lines have crossed the middle, the scalloped ring pops in; once it is nearly in place the rest of the
   // objects pop in between the lines. ----------
   var SPEND_LINES = [   // origin = where the pen starts, (ux, uy) = unit direction it draws in, from the Figma line transforms
-    { i: 2, ox: 5, oy: 94.6499023, ux: 0.9874613285, uy: 0.1578612030, len: 218.134369, rev: false },   // lower line: drawn left to right
-    { i: 3, ox: 225.9348, oy: 41.2487, ux: -0.9963000417, uy: 0.0859434158, len: 221.729202, rev: true }  // upper line: drawn right to left
+    { i: 2, ox: 6, oy: 115, ux: 1, uy: 0, len: 218, rev: false },   // lower line: drawn left to right
+    { i: 3, ox: 224, oy: 51, ux: -1, uy: 0, len: 218, rev: true }  // upper line: drawn right to left
   ];
   var SPEND_RING = 4;                                                       // layer 4 = the scalloped ring
   var SPEND_DELAY = [60, 0, 110, 80, 40, 100, 70, 30, 90, 50, 20, 120];     // seeded
+  var spendMoves = null;   // §8.6: where the toy left each line when the reader left Spend; null at home
   function makeSpend() {
     var all = pe("spend");
     var lines = SPEND_LINES.map(function (L) {
@@ -242,8 +243,15 @@
         var k = seg(t, penStart[n], penDur, EASE_IO);
         L.el.setAttribute("stroke-dashoffset", ((L.rev ? -1 : 1) * L.len * (1 - k)).toFixed(2));
         L.el.parentNode.style.opacity = k > 0 ? 1 : 0;
-        spendPens[n].setAttribute("cx", lerp(CX, L.ox, s) + L.ux * L.len * k);
-        spendPens[n].setAttribute("cy", lerp(CY, L.oy, s) + L.uy * L.len * k);
+        var px = lerp(CX, L.ox, s) + L.ux * L.len * k, py = lerp(CY, L.oy, s) + L.uy * L.len * k;
+        var mv = spendMoves && (n === 0 ? spendMoves.bottom : spendMoves.top);
+        if (mv) {   // the pen rides its line where the toy left it, and that move fades out on the way to the seed
+          var ca = Math.cos(mv.angle), sa = Math.sin(mv.angle), dx = px - mv.hx, dy = py - mv.hy;
+          px = lerp(px, mv.x + dx * ca - dy * sa, s);
+          py = lerp(py, mv.y + dx * sa + dy * ca, s);
+        }
+        spendPens[n].setAttribute("cx", px);
+        spendPens[n].setAttribute("cy", py);
         spendPens[n].setAttribute("r", lerp(SEED_R, 0.3, k));
         spendPens[n].style.opacity = k >= 0.999 ? 0 : 1;
       });
@@ -312,6 +320,11 @@
     saveItemsHidden(false);
     if (withOffsets) saveOffsets(list);
   }
+  // ---------- Spend: interactive seesaw (spec §8). The toy lives in pain-map-spend.js; this file only hands over. ----------
+  var PMP = window.PainMapSpend;
+  var spendLive = false;   // true while the toy runs (Spend settled)
+  if (PMP) PMP.attach(function (i) { return layer("spend", i); });
+  function spendEnter() { spendMoves = null; PMP.enter(); spendLive = true; }
   function show(scene) { for (var k in sceneEls) sceneEls[k].style.display = k === scene ? "block" : "none"; }
 
   // ---------- Driver: any tab to any tab ----------
@@ -325,6 +338,7 @@
       t -= dt * EXIT_FACTOR;
       if (t <= 0) {
         if (PMS && scene === "save") { saveClearOffsets(); PMS.reset(); }   // §7.5: after a full exit the beads are home
+        if (PMP && scene === "spend") { PMP.reset(); spendMoves = null; }   // §8.6: after a full exit the toy is home
         scene = target; t = 0;
         if (PMS && scene === "save") saveArrive();
       }
@@ -334,6 +348,7 @@
     if (PMS && scene === "save" && target === "save") saveHandOver();
     raf = (scene === target && t >= SCENES[scene].T) ? 0 : requestAnimationFrame(frame);
     if (!raf && PMS && scene === "save" && !saveLive) saveEnter();   // Save has settled: hand over to the beads
+    if (!raf && PMP && scene === "spend" && !spendLive) spendEnter();   // Spend has settled: hand over to the toy
   }
 
   function setTarget(id) {
@@ -344,6 +359,10 @@
       if (reduced) { saveLeave(false); PMS.reset(); saveClearOffsets(); }   // §7.5: no exit motion, so no offsets
       else saveLeave(true);
     }
+    if (spendLive) {
+      spendMoves = PMP.leave(); spendLive = false;
+      if (reduced) { PMP.reset(); spendMoves = null; }   // §8.6: no exit motion, so nothing to carry
+    }
     if (reduced) {
       // §6.4: the illustration still changes, with a fade out, swap, fade in; no other motion.
       clearTimeout(fadeTimer); clearTimeout(enterTimer);
@@ -352,7 +371,10 @@
       fadeTimer = setTimeout(function () {
         scene = target; t = SCENES[scene].T; draw();
         stage.style.opacity = 1;
-        enterTimer = setTimeout(function () { if (PMS && scene === "save" && target === "save" && !saveLive) saveEnter(); }, FADE_MS);
+        enterTimer = setTimeout(function () {
+          if (PMS && scene === "save" && target === "save" && !saveLive) saveEnter();
+          if (PMP && scene === "spend" && target === "spend" && !spendLive) spendEnter();
+        }, FADE_MS);
       }, FADE_MS);
       return;
     }
@@ -360,6 +382,7 @@
   }
 
   draw();   // load state: Spend, settled; no entrance, nothing waits on ViewportGate
+  if (PMP) spendEnter();
   arr(document.querySelectorAll("#pain-map .pain-map-toggle__tab")).forEach(function (b) {
     b.addEventListener("click", function () { setTarget(b.getAttribute("data-tab")); });
   });
```

### 8.13 Checklist (Claude Code reports each as pass / fail / not measured)
- `js/vendor/matter.min.js`: 80,807 bytes, sha256 as in §8.1; not added to `package.json`.
- `pain-map-spend.js` and the partial are byte-identical to §8.10 and §8.11.
- `banknote-boat.png` and `purse.png` untouched.
- Load: no console error; the landed Spend's offset wrappers are all identity (rotate 0) until the pointer reaches a line.
- Measured in the page: arrivals Plan 646, Save 763, Spend 812 ms, within 15% (§6.0).
- All tab pairs both ways, also mid-move, go through the seed with no hard cut.
- Hover each end of both lines: tilt up to 15°, level again after leaving (within about 0.4°).
- Save's abacus (§7) and `PainMap.checkOverflow()` behave as before.
- No hex in any file touched; no `Math.random()`; ids and classes prefixed.


## 9. Plan illustration, interactive (phase 3d, 5 Nov 2026) — DONE (a30012f)

Scope: the **Plan** illustration only (the stack of hoops). Designed and approved in the reference, then ported and tested against a build of the real page. The finished files are in `briefs/personetics/plan-orbits-reference.md`: extract them, do not re-derive.

> **Conflict rule.** If a number here conflicts with the existing layout or code, the existing source wins. STOP and report. **Two exceptions:** the patch changes the strip and the asterisk in the Plan partial (§9.5), and the paint order of §6.6 for Plan (§9.6). That is the point of this phase.

### 9.0 Definition of done
- **What Hadar looks at:** `/case-studies/personetics/`, section 04, Plan tab, next to the approved reference (artifact "Plan Orbits", version 14, button "Arrival fixed"). She lands on the tab, plays with every object and both discs, leaves the tab mid-play and mid-squeeze, and comes back.
- **The numbers that matter:** Plan's arrival stays 646 ms at 1.2×, a build more than 15% off is a defect (§6.0). Landing bounce: the discs go about 6 px past their places (5.8 measured on the page). Objects reach the hand-over at about 220 px/s. Squeeze: at most 24 px. Drift: 10 px/s on the dotted hoop.
- **Looks right when:** the hand-over from the transition to the toy shows no jump; no disc stops before its bounce; objects appear already moving, never posed, and ease from fast down to their drift with no stop; nothing passes through anything; a higher hoop always covers a lower one; leaving exits from where everything is, with no jump; coming back after a full exit starts from the drawing and bounces again.
- **Out of scope:** the hover touch and idle fidget from Save (§7.13), since the bounce and the drift are the hint here; coins' real reverse sides; keyboard control; the reference's sliders and buttons; commit (Hadar QAs first).

### 9.1 Sources
| Element | Source |
|---|---|
| Behaviour, physics, geometry | Approved reference, version 11: `briefs/personetics/plan-orbits-reference.md` |
| Static drawing, hoop positions | `_includes/personetics/pain-map-illustration-plan.svg` |
| Images | `assets/personetics/pain-map/`: `coin-woman.png`, `coin-leaf.png`, `coin-building.png` |
| Simulation | **Duplicate:** friction, impulse exchange, spin and fixed time step from `js/personetics/pain-map-save.js`, bent into a closed loop |
| Tab-switch transition | **Duplicate nothing:** `js/personetics/pain-map-illustration.js` is edited by the patch |
| Decisions | Hadar, 5 Nov |

### Unresolved — do not build
- (none)

### 9.2 Purpose (animation-planning-standard §1)
Delight. Plan's illustration is a stack of hoops. Once it has landed it is alive: objects travel their hoops, and the reader can play with them and squeeze the stack. It is a toy, not information.

### 9.3 What is on screen
Layer numbers are the §6.9 numbers. There are six floors, top to bottom.

| Floor | Layer | Hoop or disc | Objects on it |
|---|---|---|---|
| 0 | 2 | Red disc | none |
| 1 | 9 | Dotted hoop (centre 114, 59; radii 96, 14) | Building coin (13), asterisk (10) |
| 2 | 5 | Black hoop (114, 73; 95, 13) | Paper strip (8) |
| 3 | 7 | Dark-red ring | none |
| 4 | 3 | Thin grey hoop (114, 129; 96, 19) | Woman coin (6), leaf coin (11), black ball (12) |
| 5 | 4 | Black disc | none |

The leaf coin sits on the grey hoop, not on the dark-red ring. §6.8's `PLAN_ITEM_PARENT` pairs it with layer 7 for the arrival only, and that stays.

### 9.4 Behaviour
1. **Hoops are real circles seen at an angle.** An object's position is an arc length on its circle, so it looks slower at the sides and faster at the front.
2. **Drag.** Pressing an object picks it up. It follows the pointer along its own hoop and never leaves it. If the far side of the hoop is clearly nearer the pointer, it goes round to it.
3. **Fling.** On release it keeps the pointer's speed (smoothed, capped at ±1200 px/s) and glides. Friction `mu` 2.4675, restitution `e` 0.55: the same as Save.
4. **Bump.** Objects on a hoop keep their order and exchange impulse by mass, as on Save. Contact is judged on the screen, on the sizes actually drawn, so objects never visibly overlap, at the sides included. 1 px gap.
5. **Depth.** Objects are up to 12% larger at the front and smaller at the back, normalised so an object at home is its drawn size.
6. **Each object moves as its material:**
   - **Ball:** looks the same all the way round, only its size changes.
   - **Paper strip:** curves along the hoop, narrows at the sides, and shows its dark-red inner face at the back. The hoop's line passes in front of the inner face and behind the outer face.
   - **Coins:** stiff discs. They roll by how far they move across the screen, like Spend's coin. They stay round for most of the hoop, then turn as one piece near each side, down to a 2 px metal rim at the very side, and show their other face at the back. The drawing shows them round at rest, which is why the whole turn happens near the sides. Both faces use the same picture. They do not bend.
   - **Asterisk:** a bead threaded on the wire. One rotation at a time: on the front and back it spins about the wire, near the sides its spin settles flat and the hoop carries it round. Spin speed is Save's asterisk.
7. **Drift.** Untouched, everything travels its hoop: dotted +10 px/s, grey +11.2, black −8.8 (the opposite way). There is no ease-in: the landing leaves everything travelling faster than drift (§9.4.9), and friction brings it down. A fling or bump adds to it, and friction brings the object back to drift speed, never to zero. Linear. Deliberately far below the 65 px/s baseline of standard §6: Hadar set it by eye. Because of it, objects sit in their drawn places only at the moment of landing.
8. **Squeeze.** Press the red disc and drag down, or the black disc and drag up. The floors between close up like a sandwich, each gap by the same share, and the far floors answer slightly later. Inward only. The pull tightens as it goes and stops at 24 px, which brings the red disc's edge a third of the way into the dotted hoop's height. On release it bounces back once. It is a chain of six springs: spring speed 60, spring bounce 70 in the reference.
9. **Landing bounce and push (version 14).** The arrival's ring travel is unchanged. Each disc starts its bounce at the moment its own travel has slowed to 60 px/s, so it never stops first: the bounces start one after another during the arrival, not together at the end. The bounce goes about 6 px past home and comes back once, and whatever is left of it at hand-over finishes on the toy, so a disc can be grabbed straight away. Curve in the port: `LAND`. Objects are already travelling when they appear: they pop in 180 ms instead of 260, where they are on the hoop at that moment, fastest as they appear. Their speed is one curve, the toy's friction run backwards from the hand-over, reaching 220 px/s at hand-over times their share (woman coin 1, leaf coin 0.8, ball 1.25, asterisk 1, top coin 0.9, strip 0.7), in the hoop's own direction. They then keep that speed on the toy and friction brings them to their drift.
10. **Not a pure function of `t`.** A pointer-driven toy, so the seekability rule (standard §0) does not apply. Fixed 1/240 s steps, frame time capped at 50 ms. No `Math.random()`.
11. **Out of view:** untouched and scrolled away, it does no per-frame work.

### 9.5 Known small shifts from the drawing
The patch edits the Plan partial so the settled drawing and the toy are the same picture, with no jump at hand-over.
- **Asterisk** 0.98 px lower: its centre is now on the wire, so it spins about the wire.
- **Strip** redrawn as the toy's own shape at home: up to half a pixel at its edges.

### 9.6 Joining the tab-switch transition (§6)
- **Settled Plan = live.** Whenever Plan finishes arriving, the transition script calls `PainMapPlan.enter(ago)`, then hides the partial's SVG. The toy is a full copy of the drawing, built from the partial's own layers.
- **First arrival after a full exit:** §9.4.9. During it, the transition script adds `PainMapPlan.land(floor, u)` to each ring and calls `PainMapPlan.arrive(u)` every frame, which puts each object on its offset wrapper and returns where it is, so the pop centres there. Plan's `T` still uses the items' 260 ms, so the arrival stays 646 ms; only the pop is quicker.
- **Leaving.** A tab click while live calls `leave()`, which freezes the toy and writes where each thing is onto an offset wrapper (`.pain-map-plan-offset`) inside its `.pe` layer, so §6's own transforms are untouched, and the transition script shows the SVG again. The exit plays as in §6 from those positions, including a squeezed stack, a turned coin and the strip's current shape.
- **Back mid-exit:** the toy continues from where it was left, with no second bounce.
- **After a full exit:** `reset()` puts everything home.
- **Paint order (standard §7a): static, by the stack.** Lowest floor first, so a higher hoop covers everything on a lower one. Inside a floor, objects sort by screen height, nearest in front. The partial's SVG takes the same order at init, with the red disc first because the arrival needs it there and nothing ever reaches it. This replaces "Plan keeps the partial's own order" in §6.6. The settled picture does not change, and small overlaps during the arrival may.
- The toy file knows nothing about tabs. Load order: `pain-map-spend.js`, `pain-map-plan.js`, `pain-map-illustration.js`.

### 9.7 Reduced motion (standard §8)
Decorative, so a full stop, as §8.7: the toy never starts and the static drawing stays. The tab transition keeps its 75 + 75 ms fade (§6.4).

### 9.8 Approved reference: the behaviour to match
`briefs/personetics/plan-orbits-reference.md`, version 11, plus the landing patch from version 14. Port is done: the port wins, do not re-derive from the reference, and do not re-tune its values.

### 9.9 Differences between the port and the reference
Everything else is copied.
- **Removed:** the sliders and buttons. Their values are constants: Glide 45, Bounce 55, Depth 12, Drift 10, Spring speed 60, Spring bounce 70.
- **Added:** `PainMapPlan { attach, land, arrive, enter, leave, reset }`, the toy's DOM built from the partial's layers, the offset wrappers, the out-of-view stop. Classes are prefixed `pain-map-plan-`.
- **Landing:** the reference plays the arrival on the toy's own layers. The page plays it on the partial's SVG, so the objects move through the offset wrappers until hand-over. The reference's arrival buttons and Landing push slider are not ported: push is the constant 220.
- **Reduced motion:** a full stop (§9.7), where the reference kept the drag.
- Tested against a build of the real page: hand-over matches to the pixel apart from coin edges, landing peak 6.49 px, all tab pairs, leaving mid-squeeze, back mid-exit, reduced motion, no console errors.

### 9.10 Checklist (Claude Code reports each as pass / fail / not measured)
- After the landing patch, `js/personetics/pain-map-plan.js` sha256 is `1da1e78e5ef77dfa3d36873de809af79cf05270ba8dbd90a0867849a1d2d2d9c` and `js/personetics/pain-map-illustration.js` is `49ad64928e5deceb9a16fedd3d0162813bcdc2ddc0399dbafed090a4eb44407d`.
- `git apply` of the patch reports no error, and this build changes only the new file and the four patched files.
- Load: no console error; Spend, Save and their toys behave as before; `PainMap.checkOverflow()` is clean.
- Measured in the page: arrivals Plan 646, Save 763, Spend 812 ms, within 15% (§6.0).
- All tab pairs both ways, also mid-move, go through the seed with no hard cut.
- No hex in any file touched; no `Math.random()`; ids and classes prefixed.
