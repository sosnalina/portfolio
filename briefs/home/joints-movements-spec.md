# Joints creatures: movements, not creatures

Decided with Hadar in chat, 9 Dec 2026 (updated 9 Dec night: bank, carve, burst leftovers). Not built yet. Replaces the per-creature walking scripts in `js/home/joints-fall.js` (each creature's `drive()`), once the sandbox (§10) is approved.

Sandbox: https://claude.ai/artifact/TJvwL2SEY9vrfWDfGR6jcM, version 1796832771-6736 (9 Dec, evening). Not approved yet. Once approved, its code goes into the repo unchanged as the reference (working-with-hadar §3.3); where this spec and the code disagree, the code wins.

## Sources
| Element | Source |
|---|---|
| The idea: define movements, not creatures; any body works out how to walk | Hadar, 9 Dec (breaking and rebuilding creatures in the 9 Dec build: they forget how to walk) |
| Pincer = one muscle between two feet; caterpillar = a wave of arches, tail to head | Hadar, 9 Dec |
| Flat worm gets its third stick from a ball in the pile, not from the drawing | Hadar, 9 Dec |
| Any loose piece or ball joins any creature, then the creature re-reads itself | Hadar, 9 Dec |
| Original gaits, muscles, grip (a foot slides only forward) | `briefs/home/joints-creatures-v4.md` (code wins) |
| "Two lowest points become feet, a muscle between them; speed and rhythm random" | Spec §7.1, 8 Dec (user-built structures) |
| Physics rule: muscle, grip, gravity, kick, collision only | Spec §7.1, 9 Dec |
| Goal of §9: no clutter, no conflicting rules, no body stuck lying too long | Hadar, 9 Dec evening |
| Touch rules (§9.1), one turns face to face, the one behind turns, the one in front speeds up | Hadar, 9 Dec evening |
| Lying/fallen out of the touch rule, so a helper can reach it | Hadar, 9 Dec evening |
| Stuck → bursts into parts (§9.2): forward progress under the engine's walk line over 8 s of walking | Hadar, 10 Dec (moving at all is not walking; replaces 15 px in 12 s) |
| Screen edge is an exit, not a wall | Hadar, 9 Dec evening |
| Bank of creature shapes, each with a starting behaviour; after the fall pieces are carved into the bank (§6) | Hadar, 9 Dec night; the rule itself lives in `home-page-spec.md` §7.1 Drawing → creatures |
| After a burst the sticks fall off the screen, the balls stay (§9.2) | Hadar, 9 Dec night |
| Speed-up ×1.3, turn pause 1.2 s, (stall rule: §9.2), retry getting up after 6 s | Sandbox, 9 Dec (×1.6 knocked the heron over: down 46% of 10 min vs 1% at ×1.3) |

## Unresolved — do not build
- **On the page, parked by Hadar (10 Dec), don't work on them yet:**
  - Stalls: 14 in 12 × 10 min harness runs, mostly out of sight. Cause: bodies are solid here, v4 let them pass. Judged by her eye, later. Once step 7 is built, a stall in sight bursts (§9.2).
  - Taking turns when nobody bursts (the backstage rotation, §11.8).
  - גוף 6 (the X) stays down about 1 fall in 4.
  - Older: the caterpillar jumps when it walks into a mock's side.
- **Identical copies (10 Dec, parked by Hadar):** two copies of one bank shape on screen look the same. Direction raised: each copy gets a small seeded difference in tempo and loose-part behaviour. Not decided.
- **Dots instead of sticks (Hadar, 10 Dec, an idea, not locked):** the landing composition is dots only; they fall, bounce, roll, are drawn to each other (a magnetic pull, a force, so still physical), and lines form between them on the floor. How a line forms is undecided. Does not change the bank (§11).
- **Loose parts amounts (§11.6):** built in the sandbox; amounts not yet set by Hadar's eye. Open: whether each bank shape's amounts apply to sticks a visitor adds to it (proposed, not confirmed).
- **Loose parts tip bodies over (test 10 Dec, 135 bodies, 6 s):** walk ranges are safe. Hold 50% + floppiness 70% alone: safe. Sway 25° + nod 35°: 21 fall. Sway 16° + nod 14° with hold 50% + floppiness 70%: 13 fall. Cause: the swinging part pushes a body past what it can carry. Fix the cause (how much a part may swing follows what its body can carry), not the ranges. Not decided. Tried 10 Dec (not published): swing scaled by the part's weight × sideways reach only; falls dropped (21→15, 13→5) but not enough, so the body's own footing has to count too.
- How high the flat worm arches (Hadar picks by eye in the sandbox).
- After how many falls in a row a creature takes smaller steps, and how much smaller (by eye).
- How light a ball is against a creature's joint (§7). One value for all balls; by eye.
- How long a fallen creature waits before kicking itself up (by eye; v4 had 10 s, Hadar 9 Dec: too long).
- Loose parts on the floor: mostly settled 9 Dec night. Sticks no longer stay on the floor (`home-page-spec.md` §7.1; §9.2 here), and a ball in a creature's way is kicked aside (`home-page-spec.md` §7.1 Balls), so the burst cascade (sandbox, 10 min: 3 of 4 burst) loses its cause. Left: the ball weight question above. The sandbox still keeps sticks on the floor; to be updated.
- Edge as exit: built later with the at-most-4-on-screen rule. In the sandbox the edge is still a wall (sandbox only, does not go to the site).

---

## 1. When a creature reads its body
- Only after a change to its structure: a ball or stick joined, a part broken off, rising from the pile.
- After the change it stops: the walking muscle relaxes, posture muscles hold, gravity settles it. When it stands on its feet and is at rest, it reads itself.
- While held by the user: no reading until released.
- While lying (fallen, upside down, being helped): it first gets up to its last standing pose (minus any broken part), then reads.
- **A fall is not a change.** Landing, even upside down, without breaking: it gets up to the pose it stood in and walks as before.
- The decision holds until the next structural change. It never changes mid-walk.
- **Fallen** = any joint other than a foot touching the floor (9 Dec: a heron on its side kept its height and never counted as fallen).
- **Lying** (when reading) uses the same test: more joints on the floor than two legs need.
- Posture muscles hold each upper joint to its nearest foot only, so the distance between the feet stays free for the walking muscle.

## 2. Feet and direction
- Feet are the points touching the floor (or the mock; the mock is a floor) when the body is at rest.
- A foot on the floor can slide forward only, never back (v4 grip). This gives every body its direction.

## 3. Which movement: by feet, then by how the sticks connect
Describe a body by what connects to what first, then by pose.

| Body | Movement | Examples |
|---|---|---|
| All on the floor, a chain of 2 sticks | Arch: a muscle between the two ends contracts, the middle joint rises, front end grips and the back slides forward; then it flattens, back grips, front slides | Flat worm today |
| All on the floor, a chain of 3+ sticks in a line | Wave: small arches travel tail to head, one after another; feet not under an arch grip | Caterpillar |
| Two feet | Pincer: a muscle between the feet. Everything above is held by posture muscles at the angle it had when read | Inchworm, neck, penguin, heron, trotter |
| Three or more feet | Pincers between neighbouring feet, one after another | Spider (v4) |
| All on the floor, not a chain | The two points farthest apart are the feet, pincer between them, the rest rides on top (§7.1, 8 Dec rule) | A structure the user built |
| One stick or one ball alone | Lies still until something is joined to it | |
| Lying, with a joint where three or more sticks meet | Stands up first: the two branches whose ends lie farthest apart become legs, the rest rises above the joint; then reads itself standing (two feet → pincer) | Flat worm with a stick on its middle joint (Hadar, 9 Dec) |

Two feet plus a top bar (a table shape, the trotter) needs no extra rule: the bar is rigid, so the legs swing about its ends like scissors when the feet close and open.

The table decides which movement. Neck and penguin are the same body (an upside-down Y on two feet); what separates them is character (§4).

## 4. Character
Character = tempo, step size, arch height, step shape (e.g. the heron's holds, the squeezer's slow squeeze and quick release), and what the upper parts do.

- **Character acts on posture muscles too.** Every upper part is held at its angle and also moves by character: leans toward the walking direction, sways side to side, or nods once or twice per step. The feet move the creature; the upper body gives it its character.
- Where character comes from, in order:
  0. **Bank creature (9 Dec night; changed 10 Dec, see §11.6: behaviour is drawn at random within the ranges, not chosen per shape):** starts with the behaviour chosen for it in the bank (tempo, step shape, what the upper parts do), applied to its own body. Sticks are all one size, so the bank behaviour is what keeps creatures apart. It is character, not a copy of a v4 creature's exact motion. After a structural change it falls to 2 below.
  1. **Original creature:** its v4 numbers, unchanged. A body identical to an approved one moves exactly as approved; checked by comparing muscle lengths over time before and after the change.
  2. **Changed creature:** keeps its own numbers, scaled to its new size (bigger body slower, longer legs bigger step). Two creatures joined become one body with the character of the bigger one.
  3. **Body built from loose pieces, no origin:** the body decides what it can (size → speed, leg length → step size, upper part leaning forward → lean and nod like the neck, upper part straight over the centre → side sway like the penguin). Tempo and step shape are random (8 Dec rule), seeded so the same body behaves the same on every visit.
- This keeps "no two creatures alike": two identical bodies built from pieces still get different rhythms.

## 5. Joining
- Any ball and any loose stick, including parts broken off another creature, joins any joint of any creature. The creature then stops, settles and reads itself (§1).
- Two creatures joined are one body.
- Replaces the earlier rule that a broken part goes back only to its own creature and that pieces left on the floor can't move.

## 6. The pile
- Replaced 9 Dec night: there is no rehearsal plan. After the fall the pieces are carved into bank shapes (`home-page-spec.md` §7.1 Drawing → creatures). Each gets up into its bank pose and starts with its bank behaviour (§4.0); it reads itself only after a later structural change (§1).

## 7. Getting up
- Muscles act inside the body: they can push it off the floor, never launch it.
- Rocking while lying becomes a muscle. Today `rock()` writes velocity into the body's points; that is the somersault source (spec Unresolved, 9 Dec findings).
- A ball touching a creature moves by weight: the ball is light, the creature heavy. Today a contact splits the overlap half and half, as if a ball weighed as much as a creature.
- The gentle kick stays (it never launched anyone). A creature no gentle kick can lift waits for help.
- A creature that falls again and again takes smaller steps (values: Unresolved).
- **Can't get up (Hadar, 10 Dec; replaces giving up on the page):** a body that has used its two tries bursts (§9.2) and another one comes on. That is fine; nothing more is needed.
- ~~Giving up (Hadar, 9 Dec): a creature that tries to get up twice and fails reads its body as it lies and walks that way (e.g. a trotter on its back crawls). Picked up and put down again, it reads itself afresh.~~ Replaced 10 Dec, above.
- ~~Giving up is not forever: after 6 s moving as it lies, it tries to get up again.~~ Replaced 10 Dec, above. The 6 s now spaces the two tries.
- Getting up from lying (§3, last row) also gets two tries before it reads itself as it lies.

## 8. Picked by eye, not computed
See Unresolved.

## 9. Meeting each other (Hadar, 9 Dec evening)
Goal: no clutter, no rules in conflict, no body stuck lying too long. Creatures have no eyes; they know only what touches them.

### 9.1 Touch
- Applies only between two walking creatures. One that is lying, getting up or failing to get up is out of it, so a helper can reach it (the helper rule stays).
- Bodies are solid: walking creatures no longer pass through each other (v4 let them).
- **Face to face:** only one turns: the smaller; same size → the slower; same tempo → a coin from the creature's own seed.
- **One behind the other:** the one behind turns; the one in front speeds up (×1.3 for 2.5 s).
- **Touched on both sides:** stops and waits until a side clears; the one facing it turns away.
- **After a turn:** no new turn for 1.2 s. A creature that must turn in that time waits instead of pushing, so nothing climbs onto anything.

### 9.2 Stuck
- A creature that is walking in sight and, over 8 s of walking at full strength, makes forward progress under the engine's "walks" line (25 px/s at stick 83, scaled with the stick: 19.6 at 65) bursts (Hadar, 10 Dec: a body that only crawls, in limbo, should burst; replaces under 15 px in 12 s). Starting, stopping and turning don't count; rocking in place adds up to nothing. A body that reads itself after a join and whose best walk is under the line bursts at once. 8 s and the line are start values, by eye. Bursting: every stick becomes a loose stick, every large joint a ball, thrown a little up and outward.
- After a burst the sticks fall off the screen; the balls stay, and creatures are built again from balls (a ball joins by a new stick) (Hadar, 9 Dec night).
- Covers every case: two tangled in each other, lying and not getting up, trapped, walled in by parts.
- **Landing from a height (Hadar, 10 Dec):** a body that lands after falling two thirds of the screen's height or more bursts whole, the same way. A third does not. Measured from the highest its bottom got in the air to where it lands, so it is the landing that counts, not how hard it was thrown. Replaces "a hard landing breaks one part off" (`home-page-spec.md` §7.1): one part off can leave a single stick, which neither walks nor is caught by any burst rule.
- **Can't get up (Hadar, 10 Dec):** a body that has used its two get-up tries bursts (§7).

Still on the QA list: slow arrival at mid-screen.

## 11. Bank and posture (Hadar, 10 Dec)
Bank sandbox: https://claude.ai/artifact/Czup2nFNPn2EBFG9WGD4n5, version 1796893155-bc28 (approved by Hadar 10 Dec; it carries 11.1–11.7).

### 11.1 Movements, not creatures
A body's gait comes from its structure (§3), never from a creature type. The bank exists for two things only: the carve needs shapes to carve into, and character (§4) tells apart bodies that walk the same way.

### 11.2 The bank: three shapes (Hadar: enough)
| Shape | Skeleton | Pose | Gait (§3) |
|---|---|---|---|
| Pincer | chain of 2 | standing, inverted V, 60° at the top, feet one stick apart | pincer |
| Caterpillar | chain of 3 | lying flat | wave, tail to head |
| Trotter | chain of 3 | standing: leg, back, leg; legs 30° from vertical | pincer; the back makes the legs swing like scissors |

- Total sticks in the bank: 8.
- Each shape starts with its sandbox character values (tempo, step, squeeze, hold; Hadar sets them by eye).
- The Y (pincer + a stick on top) is not a bank shape: a pincer plus a stick, so it only appears when a visitor builds it.
- Stick size: 65 × 27, joint 27 × 0.6875 (Hadar, 10 Dec evening: length 83 → 65; thickness, joints, balls, gravity and speeds unchanged; replaces 89.29 × 23.12 in `home-page-spec.md` §7.1). The bank is drawn at 83 and scaled to 65 about its feet; bodies walk about 78% as fast.

### 11.3 Same skeleton, more than one shape: a queue
The carve judges by what connects to what, and a carved creature gets up into its bank pose (§6), so two bank shapes may share a skeleton. Each skeleton keeps a fixed list of its shapes; every carve takes the next one in turn (chain of 3: caterpillar, trotter, caterpillar…). A skeleton with one shape always takes it. Creatures made out of sight take from the same queue. The queue starts over on each visit.

### 11.4 Posture
- Every stick that does not touch the floor holds the angle it had when the body was read (a posture muscle). Without it a trotter's back folds and drops (sandbox, 10 Dec).
- A lying body has no posture muscles: anything lifted from it falls back.
- **Strength limit (Hadar, 10 Dec; replaces "by how many sticks"):** a joint holds the part beyond it by weight times how far it sticks out sideways (a broom held upright is easy, held level is heavy). Straight up or down costs almost nothing; level costs most. What a joint can't hold sinks around the joint until it touches the floor, and then it is a foot. Applies to every held part, new or old. Checks: 1 or 2 sticks level hold, 3 sink; a neck straight up with a head turned level holds. By count alone the neck would sink, so the head could never nod.
- **Height ceiling (Hadar, 10 Dec):** nothing is held above the top of a straight tower of 4 sticks (about 260 px above the floor at 65 px sticks), whatever shape got it there. A part that crosses the line tips sideways, is then too heavy, and sinks to the floor (the rule above). Creatures may overlap the content a little.
- Muscles push, never launch: every joint has a top speed (sandbox, 10 Dec: a fast caterpillar flew without it; the same cause as the 9 Dec somersaults, §7).

### 11.5 Adding and turning parts
- A new stick joins the posture of the body it joins. Standing body: it stays where the visitor let go (subject to 11.4's limit). Lying body: it falls. Then the body reads itself (§1).
- **Angle of a new stick (Hadar, 10 Dec):** a ball joins by a new stick (§9.2; `home-page-spec.md` §7.1 Balls). The stick leaves the joint toward the side the ball came from, length 65 (the stick length), and the ball becomes its tip. A loose part that joins keeps the angle it touched at. In the sandbox, dragging from a joint stands in for the ball.
- Checked: caterpillar + a stick up → falls, a chain of 4, crawls; pincer + a stick on top → stays, a Y; trotter + a neck → stays; trotter + 3 sticks sideways → sinks, the tip becomes a foot; a stick on a lying worm's middle → falls, the body gets up (§3 last row).
- **Turning a part:** a visitor may grab a joint and turn the part beyond it. On release this counts as a structural change (replaces §1 "a fall is not a change" for this case): the body settles and reads itself in the new pose. If it ends lying, it tries to get up twice, then reads itself as it lies (§7).

### 11.7 The body finds how to walk (Hadar, 10 Dec)
- On reading itself, a standing body keeps the stance the visitor left it in if that stance walks (at least 25 px/s for 8 s, no joint other than a foot on the floor). Otherwise it tries, unseen, stances with the feet closer or wider and two muscle orders (one after another, or all together), and takes the best. A standing body may not choose to lie down. Same body, same choice. Replaces case-by-case fixes: legs left straight down, three legs from one joint.
- A stick lying on the floor between two feet makes them one foot (a sole); muscles run between neighbouring soles.
- A lying body that is not a chain gets up on its two outermost points (§3 last row). A lying chain lies straight before it crawls.
- A tip within half a stick of the floor drops to it and becomes a foot.
- A joint inside a closed loop cannot be turned (nothing beyond it can move without breaking the loop).
- Checked in the sandbox, 135 simple bodies (bank shapes + 1 or 2 sticks at every joint in 7 directions, trotters at 6 leg angles, pincers at 5 openings): 133 walk 10 s without falling. The 2 that don't: a stick drawn from a foot down into the floor, under the body; impossible in the game (a ball comes from above). Bank shapes unchanged: pincer 35, caterpillar 140, trotter 71 px/s.

### 11.6 Loose parts (built 10 Dec, amounts not set)
Parts that don't carry the walk get a small set of behaviours, each with its own amount, fixed when the body is built (bank: chosen; visitor-built: from the body's seed, §4): hold, lean, sway with the step (v4 penguin), nod twice a step (v4 neck), look (v4 "curious"), floppiness (lags behind the body like a pendulum: the cartoon follow-through), twitch now and then (§7.1 home spec).
- **How it moves (sandbox, 10 Dec):** each loose stick is a pendulum on its joint. Hold is the spring that pulls it to its angle (pose + lean, sway, nod, look) against gravity and the body's jolts; strength still falls with weight × sideways reach (§11.4). Floppiness softens that spring and its damping, so the part sags, lags and swings. Look turns it to a new seeded angle every few seconds. Twitch is a seeded kick now and then. At hold 100% and floppiness 0 the walk is unchanged: 134 of 135 test bodies walk the same, one is faster, none fall.
- **Test body:** a Y (pincer + neck) with a head stick turned to 90°: at floppiness 100% the head sags about 13° and nods 4°–22° with the steps; the walk speed does not change.
- **Hadar's rules from play (10 Dec):**
  - Sway: never 0 for any shape; 16°–25°.
  - Nod: 14°–35°.
  - Step size and tempo go opposite ways: a small step (around 19%) with a high tempo gives a cute, penguin-like walk.
  - Twitch: stays in the sandbox, not used on the site.
  - Nods per step: not used on the site; always one nod per step.
  - Hold 50%–100%, floppiness 20%–70%: Claude's starting pick (Hadar had no view by eye), to check when creatures are on the page.
  - Bank shapes too get their behaviour at random within these ranges, not chosen per shape (Hadar, 10 Dec). Walk ranges, Claude's starting pick: tempo 0.8–2.2 steps a second; step size follows tempo the opposite way, 45% at the slowest to 19% at the fastest, with a little seeded variation; close-within-step 35%–65%; hold at the ends 0%–25%.

### 11.8 On the page (Hadar, 10 Dec)
Built in `js/home/joints-creatures.js` (commit 13cd4ba), written from the specs, not ported from v4 (the 0f5f726 muscle adapter was rejected: it dropped what the sandbox tuned). The walk is the sandbox engine, `live()` in `js/home/joints-body.js`.
- **Places:** places on screen keep the creatures' floor order and share 10%–90% of the screen by real widths. Bodies are solid: nobody passes another.
- **Out of sight:** nothing is moved while the screen moves. Once the scroll has been still 0.25 s, a creature whose place is on screen and who is wholly off screen is moved, unseen, to just past the edge it was left behind at (it chases the visitor). Several at one edge line up out of sight in place order. It comes in at ×1.3 until wholly on screen, stops a moment, then walks to its place at its own pace. No running to keep up.
- **Caterpillar (Hadar's sandbox values):** tempo drawn 0.8–1.45, never above 1.45 including any speed-up; step 24%, squeeze 50%, hold 10% (126 px/s). Faster breaks the wave.
- **Balls:** hidden on the page for now (`SHOW_BALLS` in `joints-fall.js`), back in step 6.
- **Goal for every floor rule (Hadar, 10 Dec):** no clutter, nobody stuck. Each rule is judged against that goal.
- **Edges (04590b6):** a creature half in at a screen edge waits instead of turning back out. This fixed the come-in, go-out, come-in-again bug.
- **More bodies than floor (8354eae):** Hadar's three new shapes (גוף 4, 5, 6) are in the bank with her slider values: 6 bodies, at most 4 on screen. The rest wait backstage, off the floor, and come on one at a time through a clear edge, only when there is room, nobody is leaving, nobody is running in and the screen is still. Too crowded: whoever can, leaves (Hadar): the one at an end of the row, by its own edge. No goal ever means passing another body. A newcomer stops at the edge and looks first. Peeking removed (Hadar OK'd).
- **Drag, throw, getting up (1d06ddb, steps 2–4; Hadar QA'd 10 Dec, "looks reasonable"):** the held joint is pulled to the hand inside the solver and the body hangs from it. A throw keeps the hand's speed; the speed cap and the grip are off while held or flying. Getting up: at rest, a 0.3 s shock, then a physical kick about a joint on the floor, picked by trial runs of the engine on a copy (4 ms per frame); two tries, 6 s apart.
- **Build steps 5–7 built 10 Dec, not yet QA'd by Hadar:**
  - 7 breaking (§9.2): can't get up after two tries, stuck in sight (too slow, §9.2), or a landing from two thirds of the screen: the body bursts. Sticks fall off the screen, balls stay.
  - 5 helping (§7): a fallen body whose own try failed calls the nearest walking creature beside it (nobody standing between); it walks over and its push is a stronger get-up try.
  - 6 balls: balls on (`SHOW_BALLS`), owned by `joints-creatures.js`: the landing drawing's balls and burst balls. A ball the visitor brings to a joint (held or thrown) joins by a new stick (§11.5); the body reads itself in a worker so the page never stalls, and reaches its new stance by muscles, not placed. A ball a creature walks into is kicked a little into the air and lands on screen; the creature is not moved (§7: start value, a ball is weightless against a creature).
  - **10 Dec evening (05cc147 and after, not yet QA'd):** sticks 65; the stall rule above; the names above the bodies removed. Balls touching a body (Hadar: carrying is fine, only as it would really happen): a ball is pushed out of a stick and loses its speed into it, relative to the stick's speed, so it rests on a body, rides it and falls when nothing holds it; it is never kicked into a stick (a kick under a body pinned it there and dragged it); a ball squeezed between a leg and the floor squirts out sideways; only a ball touched from the side and outside the body's span is kicked. A ball between a walker's legs on the floor is pushed along by the legs. At least 7 balls on screen (Hadar, 10 Dec evening: 7, not 5; the creatures play ball with each other); how they fly in after a scroll, kicks leaving the screen, and the visitor building sticks and bodies from balls: `home-page-spec.md` §7.1 Balls (10 Dec). Built: loose sticks lie and slide on the floor and mock tops, are kicked at an end and turn over, and are pushed aside by a creature's joints; the creature is never moved by them. Known: a stick can lean caught inside a creature's arch; sticks and balls pass through each other.
  - **Joining, 10 Dec night (Hadar; built, not yet QA'd):**
    - Short sticks fixed: a new stick is always 65. If its end would fall under the floor, its angle is lifted until the end lies on the floor (Hadar OK'd).
    - Marks: while a ball is held, it and what it would join if let go now each get a black line 0.7 thick on the stick's inner edge (Hadar's design). One pair at a time: the nearest within reach (almost touching), a creature's joint first, then a stick's end, then a loose ball. The join happens on letting go, not while held. A stick's end: only the end being joined is marked.
    - Growing: the new stick grows from the touch to 65 in 0.25 s (Claude's value) and pushes the brought ball out; the body reads itself only once grown. Applies to ball-to-ball, ball-to-stick-end and ball-to-creature. A ring spreads from the join and fades in 0.5 s (as v4).
    - A loose stick can be picked up by the end nearest the hand and hangs from it (Hadar: she couldn't pick up a stick she built; Claude chose the end).
    - A visitor's second stick grows rigid along the way the ball came; it doesn't fall while growing (fc4ab4f).
    - **Bank, 10 Dec night (Hadar):** two more of her shapes, with her slider values: גוף 7 (the upside-down Y, engine 47 px/s) and גוף 8 (the Y with a bent head, 52 px/s). 8 shapes: צבת, זחל, טרוטר + her 5. Her 4-stick flat worm: not wanted.
    - **Never runs out (Hadar, 10 Dec night):** there is always room for 4 on screen. A burst one is replaced from backstage as before; with nobody left backstage and fewer than 4 (the visitor's own included), a new one is made unseen, of the shape seen longest ago and not on the floor now, and comes in like any other.
    - **Found 10 Dec night:** a visitor can build only worms. A 2-stick body is either flat (a worm, walks) or an L whose two feet sit on one lying stick: it can't walk and goes back to a stick and a ball (engine check, every angle). Hadar: fine for now, the home page is a one-minute delight for a hiring manager, not a building game; two drops already give a living worm.
    - **Parked (Hadar, 10 Dec):** joining while held. The join happens at the touch, the hand keeps holding the body at the joint, and the body reads itself only once let go, in the pose it was set in, so a visitor could stand up a ח (engine check: a standing ח walks 70–85 px/s, a crooked one 22–56). Also raised by Claude, not chosen: a movement for bodies that can't walk (flipping over).
  - Not built in step 6: balls following the scroll and hopping, balls touching each other, creatures built from balls alone, and new creatures when every one has burst (home spec §7.1). Waiting for Hadar. Time estimates are in Claude's own pace (V1 and V2 took 30 min or less each), never padded; risk is said separately (Hadar, 10 Dec).

## 10. Build order
1. Sandbox first: the flat worm, a ball, two loose sticks. Hadar picks the Unresolved values by eye. Checks: two sticks walk as an arch; a ball on the end makes it a caterpillar; ball removed, back to the arch without forgetting how to walk; no trembling, no sliding.
2. Bank sandbox (9 Dec night): Hadar builds about six prototype shapes; together we set each one's starting behaviour. The stick count follows from the bank, and Hadar redraws the static drawing.
3. Air sandbox: the drawing's gentle motion in the air, the visitor playing with it, then the fall, the break and the carve into the bank.
4. Only then into the home page.
