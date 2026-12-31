# Section 06 and its design principles block (static)

Conflict clause: if a number here conflicts with the Figma node's own layout, the source wins, except where "Differs from Figma" says otherwise. STOP and report.

## Sources
| Element | Source |
|---|---|
| Section shell, header, body text | `section()`, `sectionHeader()`, `sectionBody()` from `_includes/shared/`, unchanged |
| Heading, subheading, body, principle texts | Engage Skeleton Workbench, section s6b, through `article-text.md` (Hadar, 31 Dec: workbench wins over Figma) |
| Block headline and side text | Figma, temporary placeholder text |
| Block layout and type values | Figma 3XG9JnADI2psNR3B7TwQdx, node I2518:27404;39:123;2518:27374 |
| Three illustrations | Hadar, 31 Dec, as SVG: `assets/personetics/design-principles/`. They replace the images in Figma |
| White background, 05 beige | Hadar, 31 Dec |
| Third title "Guarded freedom" | Hadar, 31 Dec: as in Figma, so it fits one line. The workbench still says "Your choice, our safeguards" |

## Differs from Figma, on purpose
- Badge shows 06 (CSS counter), not 03, in the white-section colour (`--primitive-blue-dark`).
- Subheading is "Principles & Execution", not "Product Strategy".
- The three illustrations are new, not the images in the frame.

## Section
- White. Section 05 before it is beige (Hadar, 31 Dec), because the problem statement closing 04 will become a dark section of its own.
- Order: header, body text, principles block, body text, with the slot gap between them.
- `[[VISUAL:dashboard]]` at the end opens the Architecture scroll scene (`COMPONENT-MAP.md`).

## Principles block
800px wide. Two parts, 45px apart:
1. Headline: Literata 500, 16/16.5, `--primitive-black`.
2. A row, items at the top, space between:
   - Side text, 158px wide: Literata 400, 14.729/21.424, `--primitive-grey-dark`.
   - Columns, 565px wide: three equal columns, 14px apart, equally tall.

Each column, top to bottom: illustration 179 × 163 on `--primitive-beige` · 20px · title (Literata 500, 17.407/1.27, black) · 10px · description (Literata 300, 14.729/21.424, black) · at least 26px · tag at the bottom left (black, padding 5 / 13 / 7, radius 6.267, text Literata 600, 13.28/15, white, capitals optically centred).

Titles fit one line. The tags share one bottom line. Expected size: 800 × about 394 (Figma: 395).

## Motion
None in this block. The section header keeps its existing entrance.
