// Every duration and distance of the Architecture scene, as approved (31 Dec). One home: no other file holds a time
// The fold, position 6 to 7, in milliseconds. time: until the star stands. back: the same picture backwards, on a shorter clock. calm: with
// reduced motion. side, move, blue: [start, length] of the text beside the
// phone, the shape and the background. screen: when the phone's own screen starts to leave, a little early as its first moments are too slow to see. The text has a clock of its own, which runs on after the star has landed
export const TF = {
  time: 960,
  back: 740,
  calm: 400,
  side: [0, 280],
  screen: -40,
  pace: 1.75,
  move: [215, 745],
  star: [580, 110],
  blue: [170, 790],
  text: { start: 960, wait: 200, gap: 70, line: 450, rise: 14, leave: 150 },
};
TF.text.end = TF.text.wait + 4 * TF.text.gap + TF.text.line;
// Reading, in pixels of scroll: each line, how much it overlaps the one before, the rest after the last one. smooth: in ms.
// The last line needs no more scrolling once it has begun (last): "look closer." lights up, then "Here's one.", then the highlight
// draws. That is a clock in ms, [start, length] each. back: how much faster it runs backwards, when the reader scrolls up again
export const RD = {
  line: 110,
  over: 25,
  dwell: 160,
  smooth: 90,
  closer: [0, 250],
  here: [250, 200],
  draw: [450, 500],
  back: 2.5,
};
RD.lit = 5 * RD.line;
RD.last = 4 * RD.line - RD.over;
RD.end = RD.lit + RD.dwell;
RD.time = RD.draw[0] + RD.draw[1];
// The closing. The white page snaps shut into the phone, width and height by equal ratios, so it is phone-like
// early and never a tall column. The article shrinks with it and is gone by the middle. Then the screen is built from its
// own parts, each entering from the edge it belongs to. Going back is simpler: one fade, the page opens, the article returns.
// All times in milliseconds, [start, length]
export const T7 = {
  snap: [0, 460],
  fade: [0, 200],
  top: [340, 250],
  art: [400, 240],
  head: [475, 180],
  card: [510, 260],
  gap: 25,
  nav: [605, 230],
  word: [690, 260],
  back: { fade: [0, 110], open: [50, 400], art: [290, 190] },
};
// The stops. time: the three timed steps, in ms. back0: the way back into the article. at: where the page rests at each stop, in window
// heights past the end of the article. free: the first tracker card, from which the cards move freely
export const PLAN = { time: [950, 1500, 1700], back0: 490, at: [0, 1, 2, 3, 3.55, 4.1, 4.65, 5.2], free: 3 };
