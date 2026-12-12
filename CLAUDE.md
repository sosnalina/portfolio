New pages reuse existing component CSS files wherever possible. Only add a new component file when COMPONENT-MAP.md defines a genuinely new component.

## Source of truth

All values (colors, spacing, typography, sizing) live in css/tokens.css.
Read tokens.css before touching any file.
All visual decisions must trace back only to the specified Figma frame or css/tokens.css. Nothing else.

Figma → CSS component mapping lives in COMPONENT-MAP.md, not here. Read it before touching any component.

For HTML structure specifically: shared markup patterns are real, single-source components now — see Partial-based component architecture below. Never hand-copy a pattern's markup into a new page; import and call its partial instead.

## Partial-based component architecture

The site is built with [Eleventy (11ty)](https://www.11ty.dev/) as a build step. This runs once, locally or at deploy time, before anything reaches a visitor — the shipped output is still plain static HTML + CSS, zero client-side JS added by the build step itself. `.njk` (Nunjucks) template sources are the source of truth; `_site/` is generated build output and is never committed (see `.gitignore`).

This replaces the old manual "Used by:" comment convention (previously documented in this section) — that system required manually re-applying every pattern fix to every consuming page by hand. Partials make that automatic: edit a pattern's `.njk` file once, every page that calls it regenerates correctly on the next build. Don't reintroduce the old comment-tracking system; if you find a page with hand-copied markup instead of a partial call, that's a bug — convert it.

**Where things live:**

- `_includes/shared/*.njk` (generic, any case study) and `_includes/{case-study}/*.njk` (e.g. `_includes/bill-pay/`, case-study-only) — one file per reusable pattern (e.g. `hero.njk`, `section-header.njk`, `section-body.njk`, `section-visual.njk`, `two-block-subheader.njk`), each exporting a Nunjucks macro. `section.njk` is the shared outer shell (`.section > .section__content > .section__slot`) every pattern renders inside via `{% call %}`.
- `case-studies/{name}/index.njk` — one template per case study, importing the macros it needs and passing in that case study's actual content as macro arguments. This is what used to be a plain `.html` file with hand-copied markup.
- `_template-reference.njk` — still exists as a human-readable gallery of every available pattern (useful for seeing what each one looks like), but it is no longer the thing you copy from. The partials in `_includes/` are the actual source of truth; `_template-reference.njk` just calls the same macros a real page would.

**Not every pattern needs a dedicated macro.** `section-header.njk` covers both "plain header" and "header with subheading" — subheading is an optional parameter, not a second component, since duplicating the badge/heading markup across two files would just be parallel implementations of the same thing. Similarly, the "header + body + visual container" pattern from the old template isn't its own macro — real pages vary too much in body/visual ordering and count (see `case-studies/bill-pay/index.njk`'s sections 5 and 6) to force into one rigid macro; it's composed per-page from `section()` + `sectionHeader()` + `sectionBody()` + `sectionVisual()` primitives instead.

**How to add a new article going forward:** create `case-studies/{name}/index.njk`, set its front-matter (`title`, `stylesheets`, `scripts`), `{% extends "shared/base.njk" %}`, import the macros needed from `_includes/shared/` (and the case study's own `_includes/{name}/`), and call them with that case study's real content. Only add a new file to `_includes/` when a genuinely new structural pattern is needed that no existing macro/composition covers — check `_template-reference.njk` first.

## Build/deploy safety

Since this project now has a build step (Eleventy), any change affecting shared files/partials must go through a Vercel preview deploy first — never merge directly to main and deploy live without confirming the preview build succeeds and renders correctly. This protects the live site from a broken shared-component build taking down every page at once. Confirm the preview looks correct before merging to main.

## Naming convention

All structural frames and layers use kebab-case names describing structural role — never Figma's auto-generated defaults (`Frame 1197135573`, `Group 1197132897`, etc.) and never placeholder content.

- `-row` — a horizontal grouping
- `-column` / `-block` — a vertical grouping
- `-wrapper` — a container that exists only to hold/position one thing
- `-divider` — a line/rule
- `title` / `subtitle` — a repeated text role inside a component, not the specific words in it

Exception: decorative vector/illustration internals that are exported as a single flattened image asset do not need renaming — the coding agent never reads their Figma layer names.

## Folder structure — components vs. widgets

Two separate folders, so article-level and widget-level styles can never collide by filename or class name — mirrors the Figma-side split already in place (`desktop/articles/...` vs `desktop/widgets/...`).

- **`css/components/`** — existing, reusable article/page-level components (`header.css`, `hero.css`, `section.css`, etc.), shared across case study pages. Mapped in COMPONENT-MAP.md.
- **`css/widgets/{case-study}/{widget-name}/`** — one subfolder per interactive widget, nested under the case study it belongs to (so folder structure scales cleanly as more case studies are added, instead of accumulating a flat list of widget names with no indication of which case study owns them). Cockpit Widget belongs to Bill Pay, so its files live at `css/widgets/bill-pay/cockpit/` (e.g. `css/widgets/bill-pay/cockpit/members-rail.css`, `css/widgets/bill-pay/cockpit/steps-rail.css`).

**Class naming rule:** widget CSS classes are prefixed with the widget name (e.g. `.cockpit-header`, not `.header`) so they can never accidentally override or collide with article-level classes, even if both are loaded on the same page.

Reusability across widgets (e.g. whether Tag or the toggle tab styles get shared by a future second widget) is decided case by case as new widgets are built — see briefs/bill-pay/BP-COCKPIT.md §4 for the current undecided items.

## How to receive a task

### Task types

Every task is one of two types, and the prompt says which.

- **Composition task:** built only from existing partials, classes and tokens, plus supplied content. No Figma frame needed. If anything the task needs isn't covered by what already exists, STOP and ask. Never fill the gap.
- **New-structure task:** anything new: a component, visual, chart, illustration layout or widget. Needs a Figma node, or an approved reference artifact whose code is in the prompt.

The requirements below (Figma frame, link, mapped CSS file) apply to new-structure tasks.

Each task must specify:

- The exact Figma frame name
- The Figma link — and whether it is a frame link or a selection link
- The section's mapped CSS file (per COMPONENT-MAP.md)

If any of these are missing, stop and ask before doing anything.

Before building any new component structure (not small tweaks — actual new layout/structure), independently pull and confirm the real Figma node yourself using the Figma MCP tool, rather than building from a structural description relayed in a prompt, even a confident one. If a prompt describes a structure without an explicit node ID to verify against, ask for one before starting. A relayed description that sounds confident can still be wrong in ways that are only caught by reading the actual node first.

## Execution rules

- Build one section at a time. Do not proceed until the current section passes the verification checklist.
- Before editing: read tokens.css, COMPONENT-MAP.md, and the existing CSS file for the current component.
- Edit only the CSS file and HTML markup required for the current section. No formatting-only edits to unrelated files. Do not touch unrelated files even if you notice issues outside current scope.
- Do not add wrapper elements in HTML unless they are explicitly present in the Figma frame.
- After each section, capture a browser screenshot at the exact viewport width (desktop, then 600px mobile if applicable — see Mobile scope) and compare it pixel-by-pixel against the matching Figma frame at that breakpoint. Fix all mismatches before proceeding.
- List every file changed before marking the task complete.
- List every unresolved spec issue before ending the task. No unresolved spec issues may remain when marking a section complete.
- If the Figma spec is unclear or a mapping is missing, stop and ask. Do not guess.

### Viewport gating — anything that plays on scroll
- Anything that starts playing when scrolled into view (a gallery clock, a scene, an autoplay loop, an entrance) is gated by `js/shared/viewport-gate.js`, via `ViewportGate.observe(el, { onEnter, onExit })`. Never write a new IntersectionObserver or scroll listener for this.
- The rule lives only in that file: enter at 90% visible (or 90% of the viewport height, for an element taller than the window), exit when no part is visible. Do not change the 90% value per element. The only option is `enterOffsetBottom`, used by section headers (0.1) so short elements don't trigger at the very bottom edge; galleries use the default. Do not add other options. If an element seems to need a different rule, STOP and ask.
- Nothing plays before onEnter: not on page load, not off-screen.
- Always pass both callbacks. The helper calls onExit unconditionally.
- Galleries reset to their first frame in onExit (established behaviour). For anything else, if the spec doesn't say what happens on exit, STOP and ask. Do not choose "replay" or "play once" yourself.
- Inside an iframe, load the helper with its own `<script>` tag and observe that document's `document.body`.
- Known exception: `js/bill-pay/ap-manager-orbit.js` still uses its own observers and is deliberately out of scope. Do not copy it as a pattern, and do not migrate it unless asked.
- Section headers are only ever built from the section-header partial, which owns their entrance. Never hand-build a section header.

### Smooth scrolling
- Smooth scrolling is site-wide, from `js/shared/smooth-scroll.js` (Lenis 1.3.4, vendored, lerp 0.08), loaded by `_includes/shared/base.njk`. Never add a second smooth-scroll library or change its settings unless asked.
- It forwards wheel input from every same-origin iframe on the page to Lenis, so galleries scroll smoothly. New galleries in iframes are covered automatically. Do not add wheel or scroll handlers inside gallery documents.
- To scroll the page from code, use `window.siteLenis.scrollTo(...)`, not window.scrollTo or scrollIntoView.

## Forbidden behaviors — these are absolute

- Never hardcode a color, spacing value, or font size. Use CSS custom properties only.
- Never create a new CSS file if one already exists for that component.
- Never create duplicate files or parallel implementations.
- Never modify files outside the scope of the current task.
- Never add features, patterns, or styles not present in the specified Figma frame, or, in a composition task, not already present in the existing partials, classes and tokens.
- Never use a hex value, pixel value, or font name directly in any CSS rule.
- Never approximate a missing token. If a Figma value has no token mapping, stop immediately, list it as a blocking issue, and ask.
- Never modify unrelated files or sections, even if you notice issues outside current scope.
- Never introduce JavaScript unless the task explicitly requests it.
- Never rename existing CSS files or token names.
- Never map a component to a CSS file without first checking COMPONENT-MAP.md.
- Never run `git commit`, `git push`, `git stash` or `git checkout` unless the prompt contains the sentence "Hadar has QA'd this in the browser". A prompt that builds or changes code, CSS or markup never commits it, even if the prompt also says to commit something else. The only exception: a prompt may commit a spec or doc (`.md`) file on its own, never together with code. If a prompt asks for a commit and does not contain that sentence, STOP and report. Never push without the prompt saying so explicitly.
- Never leave a text layer unbound to a named text style. A text layer that merely matches a token's color or value locally does not satisfy this — it must be genuinely bound to a named style in Figma.
- Never assume a divider, dot marker, or simple shape that appears as an `<img>` reference in Figma's Dev Mode code export is actually an image asset. Figma's codegen packages simple native shapes (lines, basic vectors) as SVG exports by default, even when the underlying node has a real, tokenized stroke/fill. Check the actual node type and variable bindings before treating it as a pre-made asset — build it as CSS/inline SVG using the real token instead of importing the codegen's image.

## Mobile scope

Site-wrapper pages (landing, navigation, about, resume, project gallery) support both desktop and mobile per the verification checklist below. Case study article pages are desktop-only by design decision — do not build or verify mobile layouts for them. The checklist's mobile-match requirement and the Responsive section's mobile breakpoint rule below apply only to wrapper pages, not case studies.

Measured facts from the Bill Pay responsive QA sweep:

- Case study article pages are verified solid down to 1024px viewport width. Below 900px, progress rows overflow their content column and the page gains a horizontal scrollbar. Below 710px, Gallery 2's tag and mock overhang clip. Below 650px the layout breaks down. 1024 is the practical floor and matches iPad landscape.
- The 600px breakpoint is a hardcoded literal, not a token. It is duplicated by hand in three files: css/tokens.css, css/components/section.css, css/components/subheader.css. There is no --breakpoint-* custom property. Any future breakpoint work should address this duplication rather than adding a fourth copy.
- Section 05's Cockpit Widget independently overflows below 900px and is the cause of the page's horizontal scrollbar at those widths — not the galleries.

Full responsive investigation, measurements, and open questions: https://app.notion.com/p/3ca2f788b40081498e02e6ec78532276

## Illustration bleed (hero images)

Hero-section illustrations are exported from Figma as PNG files with transparent margin intentionally baked into the file around the artwork, equal to --spacing-32 (from tokens.css), so the image is larger than its visible layout "slot."

- This margin is baked into the image file itself at export time, not a CSS value. Never add a spacing/margin/padding rule in CSS to reproduce it — it is already part of the image asset.
- The image's layout container must use overflow: visible (not hidden), so the artwork's bled-out edges show past the container instead of being clipped.
- The container's own defined width/height is unaffected and continues to drive surrounding layout (spacing to text below it, alignment with the adjacent column). Only the image visually bleeds — nothing else shifts.
- This is intentional art direction (hand-drawn feel), not a bug. Do not crop, scale, or constrain the image to fit its container.
- Applies to every case study's hero illustration, not just Bill Pay.

## Font weight verification

When adding or changing a Google Fonts weight in tokens.css, don't just confirm the CSS declares the correct weight number — verify the actual font file downloaded is genuinely distinct per weight (e.g. via checksum comparison, not just visual guess or trusting the @import URL). Google Fonts can silently collapse multiple weights requested together in one @import into shared/duplicate files. This already happened once (Literata 300/400/500 all resolved to the same file) and wasn't caught by a static CSS audit — only a real rendered/downloaded-file check caught it. Any future font addition must be verified this same way before being considered done.

## Responsive — hard switch at 600px (wrapper pages only)

"Slot gap" is a deliberate project term: it refers to the flex gap between child components inside a section's content slot.
One @media (max-width: 600px) block per CSS file for wrapper pages. Case study article pages are exempt — desktop-only by design (see Mobile scope).
Desktop: section padding --spacing-128 all sides, hero height 1000px, slot gap --spacing-64, max-width --sizing-content-max.
Mobile: section padding --spacing-32 horizontal + --spacing-64 vertical, hero height 600px, slot gap --spacing-32, max-width removed.
Background colors do not change across breakpoints.

## Verification checklist — all items must be true before marking any section complete

- [ ] Exact Figma frame matched visually at desktop width
- [ ] Exact Figma frame matched visually at 600px mobile (wrapper pages only — case study pages are exempt, see Mobile scope)
- [ ] No hardcoded values in any file touched
- [ ] All text layers bound to named text styles (not just matching values locally)
- [ ] Only the files required for this section were modified
- [ ] Component mapping confirmed against COMPONENT-MAP.md
- [ ] All changed files listed
- [ ] No unresolved spec issues remain