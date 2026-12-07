# Page header

Top of a page: the page title, with or without the back button. On an insight, the title is the insight header; on the inbox, "Insights"; on the main dashboard, "Money Mind" (no back button).

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Back button (on/off, default on) | Back button | – | back button → title: `space-group-small` |
| Title | `text-heading-insight-header` | `color-text-primary-black` | |
| Cancel (on/off, default off) | `text-button-label` | `color-text-semi-black` | on the right |

- On an insight, the title is the teaser header, word for word (max 28 characters, content guide).
- Sits above the Hero block on an insight, above the teasers on the inbox.
- Cancel: on in flows that can be left (Pocket money intro and setup), label "cancel".
- Was called Insight header. Figma: `Insight header` (rename pending there).

## Behaviour (Hadar, 6 Dec)

**Built into the library (7 Dec):** `editable: true` (Page sets it) renders both the back button and cancel; class `pui-page-header--editing` shows cancel, and `motion.enterEdit` / `exitEdit` toggle it. The CSS is in `bundle.css`. The title slides by the back button's width + the header gap, 43 (the reference's 42 = its 26 back + 16). The code below stays as the approved reference the port was made from.

Approved reference: artifact "Spending watch transitions", https://claude.ai/artifact/6dFLBkFjPtssasoAvhSaWg, version `1796553862-7a01`, proposal B (Hadar, 6 Dec; A rejected). The code below is pasted verbatim from it. **Port it, don't re-derive it; where prose and code disagree, the code wins.**

- **On scroll:** hides and returns with the Nav. Values and code: Page README, Behaviour (Hadar, 6 Dec).
- **Back → Cancel** (entering edit mode): the back button fades out, 150ms; the title slides 42px left, 250ms ease-in-out; cancel fades in, 150ms after 100ms. The reverse on exit.
- **Reduced motion:** the title doesn't slide.
- Port note: `slow` / `--slow` is the prototype's slow-motion switch: port at 1.

```css
.back{width:26px;height:26px;border-radius:7px;background:var(--g1);flex:none;cursor:pointer;position:relative;transition:opacity calc(150ms*var(--slow)) var(--eo)}
.title{margin-left:16px;font-size:21px;font-weight:600;white-space:nowrap;transition:transform calc(250ms*var(--slow)) var(--eio)}
.cancel{margin-left:auto;font-size:20px;color:#777;opacity:0;pointer-events:none;cursor:pointer;transition:opacity calc(150ms*var(--slow)) var(--eo)}
.header.editing .back{opacity:0;pointer-events:none}
.header.editing .title{transform:translateX(-42px)}
.header.editing .cancel{opacity:1;pointer-events:auto;transition-delay:calc(100ms*var(--slow))}
```

