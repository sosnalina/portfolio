# Nav

The bank app's bottom navigation, shown on dashboards only: the main dashboard and the tracker dashboards (Spending watch, Balance monitor and the others). Not used on insights.

- Host-app artwork, not our design: copied as drawn from Figma. Raw colours and sizes inside it are correct, except two that are on tokens: unselected icons `color-text-muted`; the selected tab's icon and label `color-text-primary-black`.
- A static picture of the bank's nav: the selected tab is fixed, no tab can be switched and nothing is clickable. Decorative: hidden from screen readers.
- 428 × 86, at the bottom of the screen: Page with `bottom: "nav"` places it. Its soft shadow paints 47px past the box.
- Figma: `Nav` (260:9691).

## Scroll behaviour (Hadar, 26 Nov)

Follows what the person is doing, like Facebook's nav:

| Situation | Nav |
|---|---|
| Page opens | Visible |
| Scrolling down (reading) | Slides down, out of the screen |
| Pause after scrolling down | Stays hidden |
| Scrolling up (looking for something) | Slides back in |
| Pause after scrolling up (reading again) | Slides out again |

- Applies only where the page scrolls vertically: the tracker dashboards. The main dashboard does not scroll (its insights and trackers are side-swiping galleries), so there the Nav simply stays put.
- The pause length, easing and duration are **not set yet**. They are decided as motion values, against the animation planning standard, before this is built. This component builds the still state only.
