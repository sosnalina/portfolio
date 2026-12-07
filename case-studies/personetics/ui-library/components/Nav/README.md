# Nav

The bank app's bottom navigation, shown on dashboards only: the main dashboard and the tracker dashboards (Spending watch, Balance monitor and the others). Not used on insights.

- Host-app artwork, not our design: copied as drawn from Figma. Raw colours and sizes inside it are correct, except two that are on tokens: unselected icons `color-text-muted`; the selected tab's icon and label `color-text-primary-black`.
- A static picture of the bank's nav: the selected tab is fixed, no tab can be switched and nothing is clickable. Decorative: hidden from screen readers.
- 428 × 86, at the bottom of the screen: Page with `bottom: "nav"` places it. Its soft shadow paints 47px past the box.
- **Its bar sits on the same line as a bottom button** (Hadar, 5 Dec): the bar (70 tall, the art's top) takes exactly the place of a Button at the page bottom, top and bottom edges alike. The Page lifts the Nav by `space-group-large` − `space-group-small` (8) and fills the strip under it with white.
- Figma: `Nav` (260:9691).

## Scroll behaviour (Hadar, 26 Nov; pauses removed 6 Dec)

Follows what the person is doing, like Facebook's nav. Nothing changes on a pause (Hadar, 6 Dec):

| Situation | Nav |
|---|---|
| Page opens | Visible |
| Scrolling down (reading) | Slides down, out of the screen |
| Scrolling up (looking for something) | Slides back in |

- Applies only where the page scrolls vertically: the tracker dashboards. The main dashboard does not scroll (its insights and trackers are side-swiping galleries), so there the Nav simply stays put.
- Hides and returns together with the Page header. Values and code: Page README, Behaviour (Hadar, 6 Dec). Built into the library (7 Dec): `motion.hideOnScroll(page)`; the Nav moves its own height plus its 47px shadow, so it leaves the screen fully.
