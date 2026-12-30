# Personetics UI

The component library for the Personetics (Engage) mocks in Hadar's portfolio case study. **This library is the source of truth** for how every component looks, behaves and is used; Figma is no longer used (Hadar, 4 Dec). Behaviour lives in each component's README ("Behaviour") and, for whole screens, in "Screens and flows" below. The customer's story (which insight when, her data) lives in the story's content doc, not here.

## Spacing

Spacing follows **how closely two things belong together**, never direction. One token holds for vertical and horizontal alike.

### Levels, from inside out
| Token | Figma | Value | Separates |
|---|---|---|---|
| `space-item-small` | space/item/small | 2 | Two lines that read as one unit (merchant name ↔ account) |
| `space-item-large` | space/item/large | 6 | Groups of lines inside an element (date ↔ merchant group) |
| `space-item-xlarge` | space/item/xlarge | 10 | An icon and its label in one row (Tracker card: icon → name); a pill's side padding (Today pill) |
| `space-group-small` | space/group/small | 16 | Space within a group: an item's padding, the gap between its main parts, title → content, and item → item (row → row, block → block), back button → header text |
| `space-group-large` | space/group/large | 24 | Between a group and what follows it inside the same component (tile → pager, headline → body) |
| `space-group-xlarge` | space/group/xlarge | 40 | Between a unit and a related but separate layer inside the same component (data blocks → bars + picker) |

The scale grows from here as new levels are needed (section → section, screen edge). No value is added before a component needs it.

### Rules
1. **Components use tokens only.** No raw numbers. A number with no token says nothing about which job it does, so it drifts.
2. **Pick by relationship.** For any gap, ask which level the two things share; the token for that level is the answer.
3. **Inner ≤ outer.** A gap inside an element is never larger than the gap around it.
4. **No two tokens hold the same value.** A level has a small and a large step; a new value is a new step, not a copy.
5. **Exceptions are named and written down.** The same exception twice becomes a token.

## Radius and shadow

Named by role, like spacing. Values taken from Transaction row in Figma.

| Token | Figma | Value | Use |
|---|---|---|---|
| `radius-item-large` | radius/item/large | 10 | Corners of an item: rows, tiles, blocks, bars |
| `radius-item-small` | radius/item/small | 6 | Corners of small things: month tabs, tab bar |
| `radius-pill` | radius/pill | 999 | Fully rounded ends: pills and dots (Pager) |
| `radius-screen` | radius/screen | 35 | The phone screen's corners: Page, Button / Floating (bottom) |
| `shadow-item` | effect style shadow/item | x 1 · y 5 · blur 40 · spread 8 · #6E7588 at 7% | The lift under an item: rows, cards |
| `shadow-selected` | effect style shadow/selected | x 0 · y 1 · blur 4 · #4E9FFF at 20% | The selected tab |

In Figma the shadow is an effect style whose five parts are variables (shadow/item/color, x, y, blur, spread), so the style and its parts change together.

## Typography

Figtree throughout (Google Fonts). A text style is named by the **job** the text does, never by the component it sits in. Headings are their own group: a heading names a whole section, everything else describes one item. Two styles with the same values stay separate only if their jobs differ (an account name is not a section title).

Every style's description (here and in Figma) says where it is used, and is updated with each new component. Line heights 120%, except `text-body` at 140% (running text) and `text-item-meta` at 112%.

| Style | Figma | Size / weight | Used in |
|---|---|---|---|
| `text-heading-insight-header` | text/heading/insight-header | 22 Bold, Auto | Insight (header, above the H1) |
| `text-heading-h1` | text/heading/h1 | 33 SemiBold | Insight (headline) |
| `text-heading-h3` | text/heading/h3 | 18 Bold, +1% | Transaction table (title); Teaser text (header) |
| `text-body` | text/body | 20 Regular, 140% | Insight (body) |
| `text-teaser-body` | text/teaser/body | 18 Regular | Teaser text (body) |
| `text-item-title-large` | text/item/title-large | 18 Bold, +1% | Account tile (account name) |
| `text-item-title` | text/item/title | 16 Medium | Transaction row (merchant name) |
| `text-item-meta` | text/item/meta | 14 Medium, 112% | Transaction row (date, account); Account tile (number, aggregate label); Data block (label); Teaser text (date); Bar compare, Mini bar chart (labels) |
| `text-item-amount-large` | text/item/amount/large | 20 SemiBold, +6% | Transaction row (amount); Account tile (aggregate amount) |
| `text-item-amount-small` | text/item/amount/small | 16 SemiBold, +1% | Data block (amount) |
| `text-button-label` | text/button/label | 22 SemiBold, 100% | Button (label) |

Dashboard styles are for one component each, so they are named `text-dashboard-…`:

| Style | Figma | Size / weight | Used in |
|---|---|---|---|
| `text-dashboard-tracker-name` | text/dashboard/tracker-name | 16 SemiBold | Tracker card (name) |
| `text-dashboard-tracker-headline` | text/dashboard/tracker-headline | 18 Medium, 125% | Tracker card (headline, 3 lines) |
| `text-dashboard-calendar-weekday` | text/dashboard/calendar-weekday | 12 Bold, 14px | Look ahead calendar (weekday letters) |
| `text-dashboard-calendar-date` | text/dashboard/calendar-date | 10 Bold, 12px | Look ahead calendar (date in a day cell) |
| `text-dashboard-calendar-legend` | text/dashboard/calendar-legend | 10 Regular, 12px | Look ahead calendar (legend) |
| `text-dashboard-balance-value` | text/dashboard/balance-value | 14 SemiBold, Auto | Balance monitor (amount after a label) |
| `text-dashboard-chart-pill` | text/dashboard/chart-pill | 11 Medium, Auto | Dashboard charts (Today pill) |
| `text-dashboard-category-tag` | text/dashboard/category-tag | 18 Medium, 120%, letter spacing 0.4px | Category tag (label) — added 30 Nov; 0.4px since 5 Dec |

Letter spacing (+1%, +6%) is extra space between letters as a share of the font size.

## Colour

One colour family per piece; everything else greyscale. `red` marks only the active state and the next stop on the eye path.

UI colours, from the components in Figma (Colour collection):

The two blacks are named by colour (primary black, semi black) at Hadar's request (26 Nov), an exception to naming by job.

| Token | Figma | Value | Use |
|---|---|---|---|
| `color-text-primary-black` | color/text/primary-black | #23303b | Main text; the Nav's selected tab |
| `color-text-semi-black` | color/text/semi-black | #6d6d6d | Text lighter than primary black but bolder than muted: Teaser text body, Hero block body |
| `color-text-muted` | color/text/muted | #a4a9ae | Secondary text; inactive pager dot at 25%; the Nav's unselected icons |
| `color-accent` | color/accent | #456efe | Payment date, aggregate amount, active pager dot |
| `color-surface-item` | color/surface/item | #ffffff | Item background |
| `color-surface-Rusted` | color/surface/Rusted | #f2f2f2 | Month picker background; Setting row: icon box |
| `color-light-red` | color/light-red | #f7d5d2 | Look ahead calendar: range band behind a run of days; Amount slider fill in Zone Off |
| `color-light-blue` | color/light-blue | #e3e9ff | Tracker card: icon box; Category row (watched): icon box |
| `red` | red | #e5071a | Avg. highest spend (Hadar, 6 Dec: one meaning per colour): Spending chart Highest line; red Data block amounts; Amount slider ring in Zone Off. In the app since 30 Nov (Hadar chose it over the screens' #d72f20) |

Illustrations (the card image) keep their own colours and are never bound to UI tokens: changing the accent must not repaint the artwork.

## Components

Added as each is designed in Figma, named exactly as in the spec (`claude/personetics-ui-library.md`). Plain DOM builders on `window.PersoneticsUI`; styles in `components/bundle.css`, tokens only.

Grouped by where they live, one word each: **System** (the app frame on every screen: status bar, page header, back button, pager, nav, buttons, toggle, progress bar, icon assets, keyboard, setting row and list, page, and the device screens: lock screen and push notification), **Shared** (content pieces used by more than one surface: bars, data blocks, teaser visuals), **Inbox**, **Insight**, **Dashboard**.

| Component | Figma | Builds with |
|---|---|---|
| Transaction row | Transaction table/Transaction row | `PersoneticsUI.TransactionRow({date, showDate, merchant, account, amount, logoSrc})` (date off for month summaries) |
| Transaction table | Transaction table | `PersoneticsUI.TransactionTable({title, rows})` |
| Account tile | Account tile | `PersoneticsUI.AccountTile({name, number, aggregateLabel, aggregateAmount, visualSrc})` |
| Pager | Pager | `PersoneticsUI.Pager({count, active})` |
| Account selector | Account selector | `PersoneticsUI.AccountSelector({accounts, active})` |
| Data block | Data block | `PersoneticsUI.DataBlock({amount, label, icon, iconSrc})` |
| Data blocks | Data blocks | `PersoneticsUI.DataBlocks({blocks, icon})` (1–3, lines between) |
| Hero block | Hero block | `PersoneticsUI.HeroBlock({headline, body})` (body optional) |
| Back button | Back button | `PersoneticsUI.BackButton({onClick, label})` |
| Page header | Page header | `PersoneticsUI.PageHeader({title, back, cancel, onBack, onCancel})` (was Insight header; Cancel on/off) |
| Month tab | Month tab | `PersoneticsUI.MonthTab({month, active})` |
| Month picker | Month picker | `PersoneticsUI.MonthPicker({months, active, onChange})` (2–6) |
| Bar | Bar | `PersoneticsUI.Bar({style, height})` |
| Bar chart | Bar chart | `PersoneticsUI.BarChart({type, data, active, onChange, dataBlocks})` (single or double, 2–6 months, optional data blocks above) |
| Teaser text | Teaser text | `PersoneticsUI.TeaserText({date, header, body})` |
| Bar compare | Bar compare | `PersoneticsUI.BarCompare({rows})` (2 bars) |
| Mini bar chart | Mini bar chart | `PersoneticsUI.MiniBarChart({data})` (5 months) |
| Teaser image | Teaser image | `PersoneticsUI.TeaserImage({src})` |
| Inbox teaser | Inbox teaser | `PersoneticsUI.InboxTeaser({layout, date, header, body, visual, imageSrc})` (one or two column) |
| Dashboard teaser | Dashboard teaser | `PersoneticsUI.DashboardTeaser({date, header, body, visual})` (Teaser text + visual, no card; 8 Dec) |
| Dashboard insights box | Dashboard insights box | `PersoneticsUI.DashboardInsightsBox({title, teasers, active})` (top of the main dashboard: status bar on grey, title, teaser gallery, Pager; 8 Dec) |
| Status bar | iPhone X (or newer) | `PersoneticsUI.StatusBar()` (device artwork, not tokenized) |
| Push notification | Push notification | `PersoneticsUI.PushNotification({title, time, body})` (iOS artwork, copied as drawn; text in Inter; title fixed; 8 Dec) |
| Lock screen | Lock screen | `PersoneticsUI.LockScreen({wallpaperSrc, notification})` (iOS artwork, 428 × 926, radius-screen; where a push lands; 8 Dec) |
| Look ahead / Calendar day | Look ahead / Calendar day | `PersoneticsUI.LookAheadCalendarDay({date, state, event, range})` |
| Look ahead / Visual | Look ahead / Visual | `PersoneticsUI.LookAheadVisual({weeks, legend})` (the calendar with its legend, for the Tracker card) |
| Balance monitor / Visual | Balance monitor / Visual | `PersoneticsUI.BalanceMonitorVisual({balance, committed})` (chart copied as drawn; for the Tracker card) |
| Tracker card | Tracker card | `PersoneticsUI.TrackerCard({name, headline, visual, icon, iconSvg})` (dashboard; visual 250 × 204; the icon follows the name) |
| Button | Button | `PersoneticsUI.Button({label, style, disabled, onClick})` (Filled or Outline, Disabled grey; pages that don't scroll) |
| Button / Floating | Button / Floating | `PersoneticsUI.ButtonFloating({label, style, onClick})` (pages that scroll; the page pins it) |
| Nav | Nav | `PersoneticsUI.Nav()` (host-app artwork, copied as drawn; icon and label colours on tokens; dashboards only; scroll behaviour in its README) |
| Icons | chevron, Category icon/…, Tracker icon/… | `PersoneticsUI.Icon({name, size})` (chevron, plus, the six categories, the trackers, the settings; colour from the parent) |
| Icon button | Icon button | `PersoneticsUI.IconButton({size, icon, label, onClick})` (Large 36 plus, Small 17 chevron) |
| Progress bar | Progress bar | `PersoneticsUI.ProgressBar({value})` (spent of budget, 5 week markers) |
| Toggle | Toggle | `PersoneticsUI.Toggle({on, onChange})` |
| Chart / Month | Chart / Month | `PersoneticsUI.ChartMonth({month, barHeight, freedUp})` |
| Spending chart | Spending chart | `PersoneticsUI.SpendingChart({months, highest, lowest, planned, amount, lines, height})` |
| Tracker insight box | Tracker insight box | `PersoneticsUI.TrackerInsightBox({header, body, arrow, visual, bottomPadding})` |
| Category row | Category row | `PersoneticsUI.CategoryRow({state, category, amount, progress, meta, onAdd})` (always 120 tall) |
| Category list | Category list | `PersoneticsUI.CategoryList({title, rows})` |
| Category tag | Category tag | `PersoneticsUI.CategoryTag({category, budget, selected})` |
| Amount slider | Amount slider | `PersoneticsUI.AmountSlider({value, label, zone, dragging})` (static; behaviour not decided) |
| Budget setup card | Budget setup card | `PersoneticsUI.BudgetSetupCard({zone, slider, title, body, notify})` |
| Page | Page | `PersoneticsUI.Page({title, back, cancel, content, bottom, button, editable, editing})` (the phone screen: 428 × 926, radius-screen; bottom none / button / buttonKeyboard / floating / nav; editable = view and edit mode on one page) |
| Edit swap | – | `PersoneticsUI.EditSwap({view, edit, editing})` (the lower content of an editable Page: list ↔ Budget setup card) |
| Motion | – | `PersoneticsUI.motion` (the approved transitions: drill-down, hide on scroll, the edit swap, the button morph; Page README, Behaviour) |
| Amount input | Amount input | `PersoneticsUI.AmountInput({state, amount, label, onReset})` (fits / above / below; Pocket money setup) |
| Setting row | Setting row | `PersoneticsUI.SettingRow({title, meta, icon, on, onChange})` |
| Setting list | Setting list | `PersoneticsUI.SettingList({rows})` |
| Keyboard | NumericKeyboard | `PersoneticsUI.Keyboard({onKey})` (iOS artwork, copied as drawn, 428 × 290; with `onKey` its keys are tappable) |
| Intro slide | Intro slide | `PersoneticsUI.IntroSlide({headline, body, image, active, count, onSkip, onCancel})` (screen 428 × 926) |
| Setup step | Setup step | `PersoneticsUI.SetupStep({headline, body, content, keyboard, onKey, buttonLabel, buttonDisabled, onNext, onBack, onCancel})` (screen 428 × 926; headline fixed at 163; `screen._pui` = slot, button, keyboard) |
| Toast | Toast | `PersoneticsUI.Toast({icon, title, meta})`, shown with `motion.toastThenMove` / `motion.showToast` (a short confirmation out of the Dynamic Island; 29 Dec) |

## Screens and flows

Generic screens built from the components: which components each screen uses, in which state, and where each tap leads. They work the same for every category and customer; a story only picks the content and the state (Hadar, 4 Dec).

**One home per fact.** What a component does on its own (its states, what it responds to, its labels) lives only in its README. This section names the component and its state, never restates its rules. A change is made in one place.

**Back and Cancel** (Hadar, 4 Dec): Back goes one step back. A page in edit mode has Cancel instead of Back: it is the same page, not a step forward. Cancel leaves edit mode without saving.

| Screen | Made of | Mode and where things lead |
|---|---|---|
| **Insight (full)** | Page (bottom: floating) · Page header · Hero block · Bar chart with Data blocks · Transaction table · Button / Floating | Opens from its push or its teaser. Scrolls; no Nav. The Bar chart drives the data blocks and the table. One button: the insight's action (October: opens Manage your spending) |
| **Dashboard** (main, 8 Dec) | Status bar and Dashboard insights box on top · section title "Trackers" (`text-heading-h3`) · Tracker cards in a row (16 apart, 24 from the sides; Look ahead, Balance monitor) · Nav | Not a Page: no Page header; the insights box is the top. **Five trackers; the ones not designed yet (Pocket money, Goals) stand as empty Tracker cards: placeholder name and headline, no visual, so the card's grey placeholder block shows** (Hadar, 8 Dec). Static in the library: the teaser swipe, the tracker row's scroll and where each card leads are not decided yet. |
| **Push notification** (8 Dec) | Lock screen with one Push notification | Where a program's push lands (Pocket money). Static: what a tap opens and its entrance transition come later. |
| **Spending watch** (tracker dashboard) | Page (bottom: nav) · Tracker insight box · Category list | Opens from the Spending watch Tracker card. One Tracker insight box on top, always. A tap anywhere on a Category row: a watched category opens its Category page; one that isn't watched opens Manage your spending directly, and so does the button at the bottom (Hadar, 29 Dec; was: the Category page, not set, first) |
| **Category page** — one page, two states | Page (bottom: floating) · Page header "[Category] spending" with Back · Spending chart (220 tall) · Data blocks · Transaction table (rows with icon and date off) · Button / Floating | View mode: Back to the dashboard. No Category tags (Hadar, 6 Dec): the customer picked the category on the dashboard, and switching in place served no decision on this page. The state follows the category. **Not set: out of the flow since 29 Dec** (Hadar: an extra tap), kept as drawn: Spending chart and Data blocks in their new-budget set-up (Spending chart README), month-summary rows, one per chart month (6), so the page scrolls behind the floating button (Hadar, 5 Dec), button Filled "Set up spending watch". **Set:** Spending chart and Data blocks in their category-page set-up, transactions, button Outline "Edit spending watch" (Hadar, 6 Dec: the category is in the title; "Set" is kept for the button that actually saves). The button opens Manage your spending on the same category |
| **Manage your spending** | Page (bottom: button) · Page header "[Category] spending" with Cancel · Spending chart (220 tall, with the slider's black line) · Data blocks · Budget setup card · Button "Set at $[amount]/month" (Hadar, 6 Dec; was "/Monthly") | Edit mode of the same category: Cancel, no Back. Opens from a category that isn't watched, from the Category page's button and from an insight's action. Doesn't scroll. "Set at…" saves and shows a toast (Toast README), then the page moves: a new watch lands on the Spending watch dashboard, an edit on the Category page (Hadar, 29 Dec). No confirmation screen |
| **Pocket money intro** (3 slides) | Intro slide | A horizontal gallery: swipe to the next or previous slide, no vertical scroll (Hadar, 8 Dec). Swiping on from slide 3, or Skip on any slide, opens setup step 1. Back: the previous slide (none on slide 1). Cancel: back to where the flow was opened from (Dana's story: the insight) |
| **Pocket money setup** (2 steps) | Setup step with Amount input (1) / Setting list (2) | **Step 1:** opens with the content in place, then the keyboard (Hadar, 8 Dec). The amount opens at our recommendation, state fits. Typing (Hadar, 8 Dec): a digit adds to the end, delete removes the last one; no leading 0; any amount can be typed. State from the amount: fits / above / below the normal (thresholds from the customer's data); **over the ceiling** (more than she ever has in the account) shows the above look with its own label and disables Next; empty disables Next. "Reset to normal" puts the recommendation back. Next → step 2. **Step 2:** Setting rows with real Toggles. Next: Setup 3 (confirm) is not designed yet. Back: one step back (step 1 → slide 3). Cancel: as on the intro |

**Pocket money: motion** (Hadar, 8 Dec, approved on two playable comparisons in chat; values chosen by eye; round 2 replaced round 1 after the browser walk: the keyboard felt lazy and left a dead moment). **Built into the library:** `motion.slide`, `motion.attachSwipe`; the keyboard and the pager follow on their own.
- **Screen to screen** (Next, Skip, Back, slide 3 → step 1): both screens move together, the whole width, 280ms ease-in-out (`cubic-bezier(0.77, 0, 0.175, 1)`); the old screen fades out as it leaves (same curve). Forward: the new screen comes from the right; Back: from the left. The status bar stays still. Cancel: no motion yet (it returns to where the flow opened, which isn't built).
- **Swipe** (intro slides, and slide 3 → step 1): the screen follows the finger, the next one beside it, the old one fading by how far it has moved; on release past 50px it glides the rest, 300ms ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`); under 50px it glides back. Past slide 1 (or past the last screen) the drag stops at 15% of the width. Between slides the pager stays still and follows the finger (Pager README).
- **Keyboard** (step 1): 220ms, standard ease-out `cubic-bezier(0.2, 0, 0, 1)`, rising and dropping; the button moves with it. It overlaps the screen move by 30%: **arriving** at step 1 the screen comes in without the keyboard, which starts rising when the move is 70% done (on a swipe, 70% of the glide); **leaving** step 1 (Next, Back) the keyboard drops first and the screen starts moving when the drop is 70% done.
- **One motion at a time per phone box:** `motion.busy(box)` / `motion.whenIdle(box)`. Busy runs from the start of a move (or a drag) to its very end, the keyboard rise included. A host that must replace the screen while busy waits for `whenIdle`, then applies its latest state.
- **Toggle:** Toggle README.
- No reduced-motion variant (Hadar, Oct 2026: none in new motion work).

**Category page ↔ Manage your spending: the edit swap** (Hadar, 6 Dec; proposal B, "rises from the button"). **Built into the library (7 Dec):** one `Page({editable: true, bottom: "floating"})` whose content ends with `EditSwap({view: the transaction list, edit: the Budget setup card})`, a Spending chart with both `planned` and `amount` and `edit`, and `motion.enterEdit(page, swap, chart, label)` / `motion.exitEdit(page, swap, chart, label, filled)`. The caller keeps the app state the reference keeps around them (busy, the category, renderRow). **First save on a not-set category** (not in the reference; Claude, 7 Dec, for Hadar to judge): before `exitEdit`, the hidden list becomes the transactions and the chart gets `planned` (Freed up at 0, so it fades in with `chartOut`); the Data blocks go from 2 to 3 at once, with no motion. The code below stays as the approved reference. Approved reference: artifact "Spending watch transitions", https://claude.ai/artifact/6dFLBkFjPtssasoAvhSaWg, version `1796553862-7a01`, proposal B (Hadar, 6 Dec; A rejected). The code below is pasted verbatim from it. **Port it, don't re-derive it; where prose and code disagree, the code wins.**

- Only the lower content swaps; the chart and the Data blocks stay. The header, the button and the scroll follow their READMEs (Page header, Button, Page).
- **In:** the transaction list `translateY` 0 → 40px and fades out, 150ms; the edit card `translateY` 100% → 0, 300ms ease-out, fully opaque by 50%.
- **Cancel / Set:** the card 0 → 100% and fades, 200ms; the list 40px → 0 and fades in, 250ms after 50ms.
- **The chart, at the same time:** the red and blue dotted lines do **not** change (no fade, no move, no redraw). The Freed up hatch fades out, 120ms ease-out; the Amount line fades in, 200ms ease-out after 100ms. The reverse on exit. A not-set category has no hatch: only the Amount line fades.
- UI motion (user-triggered), 300ms ceiling. Curves: ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for entering and leaving; ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)` for moving on screen. Reduced motion: transforms dropped, fades kept (`anim()` does this).
- Port notes: `slow` / `--slow` is the prototype's slow-motion switch: port at 1. In `swapIn` / `swapOut` port the B branch only (A rejected). In the prototype `pline` is the Amount line and `.hatch` the Freed up hatch.

```js
function swapIn(mode,list,card){
  card.style.display='flex';
  const jobs= mode==='A'
    ? [anim(list,[{opacity:1},{opacity:0}],120),
       anim(card,[{opacity:0,transform:'scale(0.95)'},{opacity:1,transform:'scale(1)'}],200,EO,100)]
    : [anim(list,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(40px)'}],150),
       anim(card,[{opacity:0,transform:'translateY(100%)'},{opacity:1,offset:.5},{opacity:1,transform:'translateY(0)'}],300)];
  return Promise.all(jobs).then(()=>{list.style.display='none';});
}
function swapOut(mode,list,card){
  list.style.display='';
  const jobs= mode==='A'
    ? [anim(card,[{opacity:1},{opacity:0}],120),
       anim(list,[{opacity:0,transform:'scale(0.95)'},{opacity:1,transform:'scale(1)'}],200,EO,100)]
    : [anim(card,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(100%)'}],200),
       anim(list,[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'translateY(0)'}],250,EO,50)];
  return Promise.all(jobs).then(()=>{card.style.display='none';});
}
```

```js
    // Chart in edit: hatching out fast, planned line in, alongside the swap. Reverse on exit.
    const chartIn=()=>Promise.all([...chart.querySelectorAll('.hatch')].map(x=>anim(x,[{opacity:1},{opacity:0}],120)).concat(anim(pline,[{opacity:0},{opacity:1}],200,EO,100)));
    const chartOut=()=>Promise.all([...chart.querySelectorAll('.hatch')].map(x=>anim(x,[{opacity:0},{opacity:1}],200,EO,100)).concat(anim(pline,[{opacity:1},{opacity:0}],120)));
```

```js
    async function enter(){
      if(busy)return;busy=true;editing=true;p.locked=true;
      p.el.classList.remove('chrome-hidden');p.header.classList.add('editing');
      const s=p.scroller.scrollTop;p.scroller.classList.add('locked');p.scroller.scrollTop=0;
      const jobs=[swapIn(mode,list,card),setBtn(btn,true,`Set at $${c.normal}/month`),chartIn()];
      // Edit doesn't scroll: if scrolled, the content glides back to the top with the swap.
      if(s>0)jobs.push(anim(p.content,[{transform:`translateY(${-s}px)`},{transform:'translateY(0)'}],300,EIO));
      await Promise.all(jobs);busy=false;
    }
    async function exit(saved){
      if(busy)return;busy=true;editing=false;
      if(saved&&!c.watched){c.watched=true;renderRow(c);}
      p.header.classList.remove('editing');
      await Promise.all([swapOut(mode,list,card),setBtn(btn,!c.watched,restLabel()),chartOut()]);
      p.scroller.classList.remove('locked');p.locked=false;busy=false;
    }
```

**Toast:** built 29 Dec (motion approved by Hadar). Its README holds the look, the behaviour and when it shows.

### Open (screens)
- Where the Tracker insight box arrow leads.
- Dashboard (main): the teaser swipe, the Tracker cards row (scroll or swipe), where a teaser and each Tracker card lead.
- Push notification: what a tap opens; the entrance transition.
- Hover and tap feedback on desktop: proposed, not decided (story content doc).
