# Setup step

One screen of Pocket money setup, built on Page (428 × 926, `radius-screen`): headline and body, the step's content, a button at the bottom, and the keyboard when the step takes an amount.

| Part | Style | Colour | Spacing |
|---|---|---|---|
| Status bar | Status bar | | |
| Page header | Page header, Cancel on | | screen padding `space-group-large`; header → content `space-group-large` |
| Content | | | top padding `space-group-xlarge`; title block → step content `space-group-xlarge` |
| Headline | `text-heading-h1` | `color-text-primary-black` | headline → body `space-group-small` |
| Body | `text-body` | `color-text-semi-black` | |
| Step content | an element: Amount input (step 1), Setting list (step 2) | | |
| Button | Button, Filled, "Next" | | pinned to the bottom; button → keyboard `space-group-large` |
| Keyboard | Keyboard (on/off) | | |

- **The headline sits at the same place on every step, keyboard on or off: 163 from the top** (status bar 48 + 24 + header 27 + 24 + 40). Content is top-anchored; the button takes the bottom.
- Screen background and corners come from Page.
- Figma: `Setup step` 483:3397 (Keyboard, Headline, Body; Step content = instance swap: Amount input / Setting list; Hadar may make it a Slot).

## Behaviour
- `onKey` gets the keyboard's taps; `buttonDisabled` turns the button to Disabled (Button README). The screen keeps its parts on `screen._pui` (`slot`, `button`, `keyboard`, `status`) so the page can change the amount and the button in place without rebuilding the screen.
- **Keyboard motion (Hadar, 8 Dec):** the keyboard rises after the screen lands and pushes the button up with it; it drops before the screen leaves. `motion.slide` and `motion.attachSwipe` do this on their own; values in the library README, Screens and flows, "Pocket money: motion". `motion.keyboardIn` / `keyboardOut` / `keyboardSet` exist for other callers.
- Where Next, Back and Cancel lead, and the typing rule: library README, Screens and flows, Pocket money.
