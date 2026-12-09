# Home page — spec

Rolling spec. Holds only Hadar's decisions and sourced values. Positions locked 8 Dec are marked as such; the rest of the template design is not locked yet.

## Preview
- Branch preview (always the latest push to `feature/home-page`): https://portfolio-git-feature-home-page-sosnalina1.vercel.app (Hadar confirmed it opens, 8 Dec).

## Sources
| Element | Source |
|---|---|
| Landing concept, joints, byline, Dossiers, Previously panel | Hadar, chat "מפרקים אינטראקטיביים בפורטפוליו", 7 Dec |
| Horizontal scroll, fixed layer, weather, colour change, progress | Hadar, chat 8 Dec |
| Behaviour reference | patrickheng.com (behaviour only, not look) |
| Layout update | Hadar, artboard `2591:26647`, 9 Dec: nav and top bar on one top line, headline centred, Bill Pay unit re-laid. Where 9 Dec and 8 Dec disagree, 9 Dec wins. |
| Landing composition | Figma frame "מסגרת" `2624:31508` on the artboard (Hadar, 9 Dec): the drawing, copied 1:1. |
| Templates | Figma `3XG9JnADI2psNR3B7TwQdx`, page Main: Top bar `2590:3008`. Hadar's working artboard `2591:26647` (8 Dec) is current: Template / Landing `2591:30681`, Template / Work `2591:28215` (Bill Pay), `2591:28981` (Personetics), `2591:29758` (CP). The older templates `2590:3018` / `2590:3162` are superseded. |
| Joints placeholder picture | Figma `2591:31427` ("image 16") |
| Section and accent colours | Hadar, 8 Dec, and the artboard `2591:26647` |
| Landing text block | Figma `2585:25990` |
| Bill Pay panel parts | Figma Frame 23 `2572:13048`: orbit `2581:23483`, blob `2581:23678`, mock `2577:19024`, text `2581:19581` |
| Background colour behaviour | Approved demo, 8 Dec — code in §6 |

## Unresolved — do not build
- Dossier panel text: what it says (direction last discussed: the business stakes, in a VP's words; needs `bill-pay-brief.md`). No question format, nothing that competes with the article title or subtitle.
- Final section colours. Known: landing `#F2F2F2`; Bill Pay = the Bill Pay green token (`--primitive-accent-green`); Personetics `#F2F2F2` on the artboard; CP `#F9F3DC` is temporary and gets no token (Hadar, 8 Dec). Previously: no colour yet.
- Chat button in the top bar: undecided.
- Weather icon set: Hadar designs the icons. States to draw: §3.1, "Weather icon states".
- Background grid spacing: 22.5px in Figma vs the 20px source file.
- Previously titles: Syte and Uxpert titles in Figma differ from the CV.
- Previously bio text in Figma frame 18 is placeholder copied from someone else's portfolio.
- Minimum viewport height (work unit collides with nav below ~700px at current sizes).
- **The added stick is in code only.** `joints-layout.js` has one stick (blue, 659,666 → 710,594 on the artboard) that is not in Figma frame `2634:5791` (Hadar, 9 Dec: Claude picks the place). Figma needs it, or the code drops it.
- **9 Dec QA, still to fix (Hadar):** creatures somersault into the air while getting up from the pile (see below); they get stuck in each other on the way; the flat worm should walk like a caterpillar (arching), not slide flat, and must not tremble when it meets another; a worm given a ball stops walking, slides and heads the wrong way; the trotter trembles; creatures are slow to reach mid-screen. Penguin and neck walk well.
- **Somersault, findings so far (9 Dec, not fixed):** no launch follows a get-up kick. Launches follow (a) v4 rocking while lying, including after the muscles are at full strength, and (b) a ball touching a creature that is lying or rising. Tried and not enough: no rocking while muscles tense; balls pass a creature until it first stands. Next: rethink the approach, not a third patch.
- **Mouse at rest (Claude's proposal, not approved):** after ~1.5 s of a still pointer, creatures stop watching it and go about their own life: slow walks, pauses, kicking balls in their way.
- The site is circular (Hadar, 8 Dec): after the last section the scroll returns to the landing. What happens to the creatures when they arrive back at the empty grid is not decided yet; to be taken into account while building.

---

## 1. Who it's for
VP Product / VP Product Design hiring for a PM–designer hybrid role, arriving from a CV link. Judges in seconds. Genre: editorial (NYT-style), not a studio.

## 2. Structure and scroll
- One page that scrolls **horizontally only**: the mouse wheel (vertical delta) moves the page right. Keyboard arrows also scroll. Smooth.
- Order: **Landing → Dossiers (one section per case study) → Previously**. Case studies: Bill Pay, Personetics, CP (count not final).
- Clicking a dossier opens its case study, which is the existing article page. The dossier is not a plain link (Hadar, 9 Dec): the browser's link preview at the bottom of the window hid the creatures.
- **Previously** in the nav auto-scrolls right to the Previously section from anywhere.
- Each section is one viewport wide; content unit centred horizontally.
- **Between projects (Hadar, 8 Dec QA):** the distance between consecutive dossier units (Bill Pay → Personetics, Personetics → CP) is **50px less** than in the 8 Dec build, so while scrolling the next project enters sooner. A project's edge may show at rest; Hadar is fine with that. CP → Previously is unchanged.
- **Scale (Hadar, 9 Dec):** the page is designed at 1440 × 900 and scaled as one piece (text, nav, drawing, units) to the browser window, by whichever side runs out first. A big screen shows the laptop picture, larger. Screen size and window proportion are two separate questions: scale answers size; the rules below answer proportion.
- **Wider-than-design windows (Hadar, 9 Dec):** extra width first shows more of the landing drawing, up to the drawing's 1100 cap; past that, nav, headline and top bar move in from both sides by the same amount.
- Mobile: everything becomes vertical scroll.

## 3. Fixed layer (never scrolls)
### 3.1 Top bar — component `Top bar` (`2590:3008`)
- One line (Hadar, 9 Dec): `HERZLIYA / [temperature + weather icon] / [local time] / [date]`, Literata, uppercase, letter-spaced.
- Time and date: Hadar's local time, computed in the browser for `Asia/Jerusalem` (`Intl.DateTimeFormat`), no external service.
- Weather: Open-Meteo, current temperature and WMO weather code for Herzliya's coordinates; no API key. Code → icon mapping (icons by Hadar).
- If the weather request fails, is blocked or is slow: the weather part and its separator are not shown. Never an empty value or "Loading".
- Position (Hadar, 9 Dec; replaces 8 Dec): top right. Its right edge sits as far from the right screen edge as the nav and headline sit from the left (140px), and its text line is aligned with the nav's text line, 100px from the top.

#### Weather icon states
Open-Meteo returns one WMO code for "now". Each code maps to one state; `js/home/top-bar.js` (`WMO_STATES`) sets it on the icon as `data-weather-state`. Icon size: 12 × 12px (Figma `2590:3017`). Any other code shows the placeholder circle.

| # | State | WMO codes | Meaning |
|---|---|---|---|
| 1 | `clear` | 0 | Clear sky |
| 2 | `mainly-clear` | 1 | Mainly clear |
| 3 | `partly-cloudy` | 2 | Partly cloudy |
| 4 | `overcast` | 3 | Overcast |
| 5 | `fog` | 45, 48 | Fog |
| 6 | `drizzle` | 51, 53, 55 | Drizzle |
| 7 | `freezing-drizzle` | 56, 57 | Freezing drizzle |
| 8 | `rain` | 61, 63, 65 | Rain |
| 9 | `freezing-rain` | 66, 67 | Freezing rain |
| 10 | `snow` | 71, 73, 75, 77 | Snow |
| 11 | `showers` | 80, 81, 82 | Rain showers |
| 12 | `snow-showers` | 85, 86 | Snow showers |
| 13 | `thunderstorm` | 95 | Thunderstorm |
| 14 | `thunderstorm-hail` | 96, 99 | Thunderstorm with hail |

Realistic in Herzliya: 1–4, 6, 8, 11, 13. States 7, 9, 10, 12 and 14 could share one icon; Hadar's call.

### 3.2 Nav
- Two items: **Dossiers**, **Previously**. Literata Medium Italic 15px, `#393A3D`. Existing Figma group `2572:13041`.
- The red wavy underline marks the active item: Dossiers while on landing and dossiers, Previously while on the Previously section. The wavy underline is deliberate.
- Fixed, so it's reachable from every point of the scroll.
- Position (Hadar, 9 Dec; replaces 8 Dec): top left, 100px from the top; the wavy underline starts at 140px, the headline's left edge.
- The wavy underline's colour changes with scroll in exactly the same way as the background (§6): each section has its own underline colour (Hadar, 8 Dec).

### 3.3 Progress indicator
- Purpose: hint that the page scrolls, without an arrow or scroll icon.
- Must **not** count works ("1 of 3" would show there are few).
- **Removed for now** (Hadar, 8 Dec: she didn't like the thin line). It will be designed and added later.

## 4. Content band
- All scrolling content lives in the band between the top bar and the nav; both stay pinned to their edges at any window height.
- Landing joints may spill right into the next section.

## 5. Background
- Each section has its own colour. Hard colour cuts (rejected: crude) and gradients (rejected) are not used.
- **Scroll-driven colour change**: at any moment the whole screen is one colour, interpolating between section colours by scroll position. See §6.
- Landing has the 20px grid; it fades out as the landing scrolls away.

## 6. Approved reference — background colour (8 Dec)
Port this function. Do not re-derive the behaviour from the prose. Where prose and code disagree, the code wins.
- Locked: colour change takes **70% of a section** (`spanF = 0.7`): the colour holds for the first and last 15% of the way between sections and changes over the middle 70%, ease-in-out.
- Grid opacity = `max(0, 1 - progress * 1.6)`.
- `cols` below are placeholders except `#F2F2F2`.

```js
const cols=['#F2F2F2','#D6E8D3','#F4EEDC','#DFE6EF','#F2F2F2']; // landing, Bill Pay, Personetics, CP, Previously — placeholders
function hex(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
const rgb=cols.map(hex);
let spanF=0.7; // locked
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
// x = horizontal scroll offset in px, W = section width (viewport width)
function bgAt(x,W,count){
  const p=x/W,i=Math.min(Math.floor(p),count-2),f=p-i;
  const a=(1-spanF)/2;let t=(f-a)/spanF;t=Math.max(0,Math.min(1,t));t=ease(t);
  return 'rgb('+rgb[i].map((v,k)=>Math.round(v+(rgb[i+1][k]-v)*t)).join(',')+')';
}
// grid: opacity = Math.max(0, 1 - (x/W)*1.6)
```

## 7. Landing
- **Text block (locked):** headline "Notes on problem framing, product decisions, and building things that scale" — Literata Regular 26px, line height 146%. Byline "Hadar Sosna · Product & UX Specialist" — Literata Light 18px, 152%. Spacing between them as in `2585:25990`. Name appears as an author byline, not a logo.
- Position (Hadar, 9 Dec; replaces 8 Dec): left, on the 140px line. The **headline** is centred on the screen's height; the byline sits 32px below it (Figma `2624:31608`).
- Text styles exactly as in Figma `2591:30810` (Hadar, 8 Dec). Figma now has the byline at Literata Light **16px**, 152%, letter-spacing 0.5px (this spec said 18px before).
- **Joints drawing (Hadar, 9 Dec; replaces the 8 Dec picture and layout rule):** the composition in frame `2624:31508`, copied 1:1: 946 × 590 at x 624, y 155 on the 1440 × 900 landing, so it is centred on the screen's height and cut by the right screen edge. Joints of sticks that meet sit exactly on one point, like a hinge (Hadar: Figma is not precise there). Smaller screens: the drawing shrinks to fit the height (Hadar, 8 Dec: smaller is fine).
- **Joints:** coloured sticks and circle joints on the right. Hadar draws them. The user drags a free stick end to a point and a new joint forms there. The scene carries a cue that invites touch, as in Bill Pay and Personetics. Joints may spill into the next section. Physics: see §7.1 (the approved reference uses a small custom solver, not Matter.js).

### 7.1 Joints creatures (Hadar, 8 Dec; behaviour approved)
Approved reference: `briefs/home/joints-creatures-reference.md` (code wins over this prose). Next step: the creatures' visual character (not started).
- **How creatures walk (Hadar, 9 Dec):** movements, not creatures. Rules live in `briefs/home/joints-movements-spec.md`; not built yet.
- **One motif across the whole scroll** (reference: the balls on patrickheng.com). Without it the horizontal scroll reads like a slide deck.
- **Arc:** the scroll tells the headline. The landing drawing breaks apart when the scroll starts and its pieces fall to the floor (problem framing); the pieces become creatures that walk along with the scroll (building); by Previously they join into a bigger structure (that scale). The ending is not built yet.
- **Creatures:** 2–3 sticks each, read as a creature the way a cloud reads as an elephant. Not complex machines or vehicles (Fantastic Contraption: behaviour reference only). Motion half machine, half animal: walks, stops, twitches a joint, not repetitive.
- **Scroll:** they walk with the scroll. A creature left behind runs in, stops for a moment, then goes back to its normal pace; latecomers arrive one after another.
- **The fall must be seen (Hadar, 8 Dec):** the drawing has to give enough sticks for the creatures and enough scroll length for the visitor to watch the pieces fall.
- **Balls:** loose balls fall from the landing composition when the scroll starts, then roll on the floor with the scroll. Dragging a ball onto a creature's joint attaches it as a new joint and limb.
- **Throwing:** the user can throw creatures; they can land on the mock. A hard landing breaks one part off; dragging it back to its own creature puts it back.
- **Meeting, not tangling:** creatures may meet but must not get stuck in each other.
- **Falling:** a fallen creature is helped up by another creature; if nobody helps within 10 seconds, it gets up on its own.
- **Drawing → creatures (Hadar, 9 Dec; decided; replaces the 8 Dec direction below).** The creatures are made of the drawing's own sticks, never brought in from the screen edge.
  - The drawing has 17 sticks at 1440 (16 from Figma plus one added, see Unresolved): exactly what the six creatures need. No stick breaks.
  - The pieces fall one after another; in the air they pass through each other; on the floor they lie side by side.
  - While a stick falls it changes, smoothly, to the length and thickness its creature needs (longer or shorter; Hadar: fine if it can't be seen).
  - After landing the pile lies still for a moment (shock). Then ends that lie on each other join into joints; what was joined in the drawing stays joined.
  - The creatures get up from the pile: muscles tense, then a kick; the flat worm is up first and helps; whoever doesn't make it is helped by another. By the time Bill Pay's right edge reaches the screen edge all should be up. Only balls are left on the floor.
  - Sticks no creature needs (wide windows) drop out below the screen (Hadar, 9 Dec, knowingly against the physics rule).
  - Getting up: gentle kicks only, no somersault; muscles tense slowly. A creature no gentle kick can lift waits for help (Hadar, 9 Dec QA).
  - Balls: at least 4 on screen at any time; one left behind is kicked in from the edge behind the visitor and lands on screen (Hadar, 9 Dec).
  - How it is done (code): the fall is rehearsed off screen before it happens, to choose which stick becomes which creature part and to give each piece a small sideways push as the drawing breaks, so the ends that must join land on each other.
- **From drawing to creature (Hadar, 8 Dec; direction, not locked; superseded 9 Dec above).** The problem: sticks in the static drawing are long, creatures need short ones, and making every static stick short means too many sticks.
  - Users can join sticks in the static drawing, with no limit on count (balls on joints add limbs too, no cap). Whatever the user built must survive the fall: a joint the user made is never undone.
  - Options kept:
    - **Break:** a long stick breaks at marked points on landing (like the two dots on the long beige stick). The piece holding a user-made joint stays attached, the rest fall loose.
    - **Shrink (Hadar):** sticks shorten as they fall. Keeps user structures whole. Risk: magic inside an otherwise physical scene.
    - **Fold:** a lone stick folds at its marked points into a 2–3 stick creature, like a folding ruler. Not for sticks the user joined (3 long sticks would become 9).
  - Working rule: an untouched lone stick folds; a stick the user joined shrinks or breaks.
  - **Gait for user-built structures:** on landing, the two lowest points become feet and an invisible muscle between them contracts and extends (the gait of the first creature in the reference). Everything else rides along and sways. Speed and rhythm per creature are random. After a fall, feet are picked again.
- **Stick and joint look (Hadar, Figma, 8 Dec; locked).** Landing stick `2612:31457`, creature `2612:31468`.
  - Stick: a fully rounded bar, opaque fill, no stroke. Landing sticks (frame `2624:31508`, 9 Dec): 27.13 thick; lengths 135.31, 119.68, 96.33, 84.53, 82.94. Creature sticks 23.12 thick, 89.29 long.
  - Joint: a circle centred on each end of the stick, inside it, 0.6875 of the stick's thickness across (17.77 on the landing, 15.89 on the creature).
  - Every stick carries its own two joints. Where two sticks meet, the joint of the stick on top shows.
  - Loose circles in the static drawing are joint-sized.
  - No black lines or dotted marks in the static drawing.
  - Colours (frame `2624:31508`, 9 Dec): sticks white `#FFFFFF`, dark `#393A3D`, yellow `#FCCB5A`, pink `#F7CAC9`, beige `#DCCEBC`, blue `#456EFE`, red `#E45D5A`; joints and loose circles add sage `#99AB84`, navy `#062181`, crimson `#D53753`, light green `#CFE8D1`.
  - No stick in the Bill Pay green (Hadar, 9 Dec): it would vanish on the Bill Pay section.
- **Wide windows (Hadar, 9 Dec):** sticks keep their size relative to the text, no gap between headline and drawing, the right edge stays cut, the drawing never covers the text. The drawing starts 68px after the text block and runs to 130px past the screen edge; only parts that fit whole up to that line are drawn, never sliced. Its full width is capped at **1100** (Hadar is composing it in Figma, frame `2634:5791`, 9 Dec).
- **Creature cap (Hadar, 9 Dec):** 6 creatures, one of them with 4 sticks. Pieces beyond it fall to the floor, break apart and stay behind: they can't move. At most 10 loose pieces stay on the floor; the rest vanish. 5 balls vanish in the fall.
- **The fall (Hadar, 9 Dec, QA of the first build):** the drawing comes apart only when Bill Pay starts to show at the right edge. Pieces fall one after another, not all at once: one first, the rest after it, about a second in all. No shaking before the fall (the static drawing will get its own motion later).
- **Creatures (Hadar, 9 Dec, QA):** no two alike in shape or movement. A worm stays a worm (never stands up). A creature left behind reaches the screen quickly when the visitor moves between projects. Interaction as in the approved reference: drag, join, throw, a hard landing breaks a part off, standing on the mock and falling off it.
- **Every motion is physical (Hadar, 9 Dec):** muscle, grip, gravity, kick, collision. Nothing is pushed or pulled into place; anything that looks animated is a defect.
- **Creature candidates (Hadar, 9 Dec):** from the 9 in `briefs/home/joints-creatures-v4.md` (code wins) she kept six: 9 penguin, 6 flat worm, 5 trotter, 7 heron, 1 inchworm, 4 neck. A temporary picker on the page switches each on or off.
- **How many on screen (Hadar, 9 Dec):** at most 4 at once, and fewer when the floor is busy. The limit is free floor, not a count: everything on the floor in view (creatures let in, fallen pieces, balls) takes width. A newcomer comes in only if the free share minus its own width is at least the threshold; otherwise it peeks in from the edge, looks, and walks out, and tries again later. When something frees up (a visitor takes a creature apart, a ball is thrown aside), the next one comes in. Too crowded → the last one in walks out. Creatures enter and leave only by walking across the screen edge. The threshold is a slider in the temporary picker (start 35%); Hadar sets it by eye.
- **Extra sticks (Hadar, 9 Dec):** fall into a real heap on the landing and stay behind; creatures that meet the heap climb over it (like Lemmings).
- **Balls (Hadar, 9 Dec):** a ball in a creature's way is kicked into the air and lands somewhere on screen. When the visitor has used every ball, one flies in from those left behind.
- **Balls (Hadar, 9 Dec, QA):** while they follow the scroll they hop a little now and then, not only roll.
- **Creature set (Hadar, 9 Dec, Bill Pay floor sketch on the artboard):** about 5 creatures, one more is possible. Some fall as they are; some sticks shorten so they can join another piece. Not all creatures alike. Each has its own way of moving; at least one moves like a worm.
- **Dossier panels are teasers** (Hadar, 8 Dec): the creatures moving across them is fine; the reading happens in the article.
- **Joints layout on any screen size** (Hadar, 8 Dec). The problem: the text pinned left and the joints pinned right left a wide empty gap in the middle on wide screens.
  - The scene is a list of structures, not one fixed picture. A structure (sticks with their joints, or a small cluster of circles) is placed whole or not at all; its own geometry never changes.
  - The scene stays cut by the right screen edge, to hint that the page continues. This matters to Hadar (8 Dec QA).
  - **Width (Hadar, 8 Dec, second QA; replaces the first QA's narrower width):** the right edge stays where it is, cut by the screen edge. The drawing fills leftwards, towards the headline, up to 100px after the landing text block: more drawing, not the same drawing moved. Landing section stays one viewport wide.
  - Wider screens fit more structures and smaller ones fit fewer, so the free space is filled without stretching anything.
  - Resizing the window rebuilds the scene from scratch; joints the user made are reset. Hadar is fine with that. **Only before the fall** (Hadar, 9 Dec): after the drawing has fallen, a resize keeps everything where it is.
  - Superseded 9 Dec by the composition frame (§7 "Joints drawing"); the extension columns are gone.
- Background grid locked (see Unresolved for its spacing).

## 8. Dossier sections
- One unit per case study: image and text read as one piece (the illustration overflows behind the mock). Unit **centred in the section, horizontally and vertically** (Hadar, 8 Dec).
- Two templates in total: Landing (once) and Work (repeated per case study, only content and colour change) (Hadar, 8 Dec).
- Text column (Hadar, 9 Dec; the template for every case study): label, headline, body, role, one column 405 wide, 32px between each. Text styles exactly as in Figma `2591:28329`.
- Bill Pay unit (Figma `2591:28223`, 9 Dec): mock 414.28 × 287.69 at (-18, 63) in the unit, text column at (475.24, 63); mock and text share top and height; the unit is centred on the screen, both axes.
- Texts that don't exist yet are placeholders: "Headline" and lorem ipsum, including the role on Personetics and CP (Hadar, 8 Dec).
- **Bill Pay:** the article's opening mock, unchanged. The orbit and the blob are removed (Hadar, 8 Dec: no longer needed). Label "QuickBooks Bill Pay · Intuit"; "Role: Principal product designer".
- Bill Pay placement (Hadar, 8 Dec): the opening mock is shrunk and placed where the Figma screen is.
- Personetics and CP: no images yet, the visual is plain white (Hadar, 8 Dec).
- Personetics will likely follow the same image-and-text unit.
- Panel text: see Unresolved.

## 9. Previously
- Nav label "Previously" replaces "About". No heading on the section itself.
- List of roles, including Mentor and Haaretz (seven roles).
- "Full CV" link downloads the CV version that matches the password the visitor entered (PM, design or hybrid).

## 10. Responsive
- Figma templates use constraints: top bar pinned top-left, nav pinned bottom-left, landing text pinned to the nav, work unit centred. Resizing the frame height shows the behaviour.
- Below the minimum height (see Unresolved) the layout needs a rule.