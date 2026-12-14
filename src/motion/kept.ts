// THE HAND-OVER OF THE CHOSEN PLACE'S WEATHER (kit/FAULTS.md row 610; the lead's D1525, D1550, D1556 and D1590; LAB ONLY; LAND's lines in KEEPER's rows).
// Between Now and Places the stage carries one thing with two names, Now's sculpture and the body inside the chosen
// place's jar (src/motion/stageMove.ts, `chosenBetween`). The two were two parts that changed hands in one frame at
// the half of the way, so the sculpture was gone in one frame. Here are the numbers by which the sculpture's own draw
// is kept on the jar's side of the half and thins there: how far it is there, and where on its way it stands.
// Numbers only, and the stage's own: no drawing and no import but the motion's settings (KEEPER's term 1 of Dec 14, 2026: nothing of
// src/world is read in src/motion).
import { HANDED, KEPT } from './settings';

const smooth = (from: number, to: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

const unit = (x: number): number => Math.min(1, Math.max(0, x));

/**
 * The share of the jar's side of the way (0 at the half, 1 on the jar's seat) at which the carried thing's near edge
 * meets the wall of its own jar: the way left there is half the jar's width and half the thing's own there. `awayM`:
 * how far the thing's middle is from the jar's axis at the half; `wideM` its width at the half, `seatWideM` on the
 * seat (it is sized along its way). 0 or under: it is at the wall by the half already (the iPhone's two by two: SEEN
 * Dec 13, 2026).
 */
export function handMeets(awayM: number, jarWideM: number, wideM: number, seatWideM = wideM): number {
  const by = awayM + (seatWideM - wideM) / 2;
  return awayM > 0 && by > 0 ? (awayM - jarWideM / 2 - wideM / 2) / by : 0;
}
/** The share of that side at which its far edge is inside the wall too: the way left is half the jar's width less half its own. 1 where it is never narrower than its jar. */
export function handInside(awayM: number, jarWideM: number, wideM: number, seatWideM = wideM): number {
  const by = awayM - (seatWideM - wideM) / 2;
  return awayM > 0 && by > 0 ? unit((awayM - jarWideM / 2 + wideM / 2) / by) : 0;
}

/** A way from 0 to 1 by the share of its time gone, at an even pace but for its two ends: the pace rises evenly over the first `soft` of the time and falls evenly over the last. Its fastest is 1 / (1 - soft) of the even pace. */
function evenWay(time: number, soft: number): number {
  const x = unit(time), a = soft, most = 1 / (1 - a);
  if (x < a) return (most * x * x) / (2 * a);
  if (x > 1 - a) return 1 - (most * (1 - x) * (1 - x)) / (2 * a);
  return most * (x - a / 2);
}
/** The stage's way on a jar's side of a move by the share of that side's TIME gone: its `swell` over the whole move, read from the half (0 at the half, 1 at the end). */
export const wayOfTime = (time: number): number => { const t = unit(time); return 1.5 * t - 0.5 * t * t * t; };
/** The share of that side's time at which that share of its way is gone. Found by halving, 50 times: the way only rises. */
export function timeOfWay(glass: number): number {
  const g = unit(glass);
  let lo = 0, hi = 1;
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (wayOfTime(mid) < g) lo = mid; else hi = mid; }
  return hi;
}
/**
 * LAB (the lead's D1713 item 2): how much of the thing kept in a jar is there, for the jar: 1 whole, falling to 0 as it thins inside (`cloud`: over `cloudBy`, else `iconBy`).
 * Not what it loses at the wall (`through`): this is the ONE number the jar's own things are staged by, at 1 less it, and only from where it is under 1.
 */
export function keptInJar(glass: number, cloud = false): number {
  const by = cloud ? KEPT.cloudBy : KEPT.iconBy, from = timeOfWay(by[0]), to = timeOfWay(by[1]);
  return to <= from ? (glass < by[1] ? 1 : 0) : 1 - evenWay((timeOfWay(glass) - from) / (to - from), KEPT.thinSoft);
}
/**
 * LAB (the lead's D1693 c and D1713 item 5, the glass's own way down): the way down of a glass that was held up, by the share of its time gone. Its pace rises evenly over the
 * first `KEPT.soft` of the time, is even through the middle and falls evenly over the last `soft`: it leaves the hold and lands with no run, and its fastest frame is
 * 1 / (1 - soft) of its even pace (the `swell` it had was 1.5 of it, and over the stage's own way, fastest at the start: MEASURED Dec 14, 2026 on the iPhone, 0.0172 m into frame 169 of 240).
 */
export function heldDown(time: number): number {
  return evenWay(time, KEPT.soft);
}
/**
 * LAB (the lead's D1713 items 2 and 5): the lift of a jar that keeps a thing, 1 whole up and clear to 0 on its plate, by `time`, the share of the jar's side of the move's TIME
 * gone (0 at the half, 1 at the end; frames are even in it, not in the way). Whole until the thing is inside its width (`heldTo`, a time), then down by `heldDown`, at rest by
 * `KEPT.downBy`: before the thing in it begins to thin (`iconBy`, `cloudBy`), so the jar is at rest and empty but for that thing when its own things come.
 */
export function heldLift(time: number, heldTo: number): number {
  const t = unit(time), left = KEPT.downBy - heldTo;
  if (t <= heldTo) return 1;
  return left <= 0 ? 0 : 1 - heldDown((t - heldTo) / left);
}

/** LAB (the lead's D1662 a): the word under which every object of a jar carries the kept share of the frame (`values`): how much of the thing kept in the jar is there, 0 to 1. Absent: nothing is kept. */
export const KEPT_SHARE = 'kept';

/** LAB (the lead's D1758): the word under which a jar's own body of vapour (its `.cloud`) carries how far it has risen while a thing is kept in the jar (`values`). Absent: no thing is kept, or it has not begun. */
export const RISE_SHARE = 'rise';
/** That number at `glass` of the jar's side of the way gone: 0 to `KEPT.riseFrom` of that side's TIME, 1 at its end, even in time between but for its two soft ends. */
export function riseInJar(glass: number): number {
  return evenWay((timeOfWay(glass) - KEPT.riseFrom) / (1 - KEPT.riseFrom), KEPT.thinSoft);
}

/** LAB (the lead's D1662 d): the word under which a thing carried under two names of two parts carries how far it is handed on (`values`; ./settings.ts, `HANDED`). Absent: it is whole in its own part. */
export const HANDED_SHARE = 'handed';
/** LAB (the lead's D1794, 2; LAND's line): the word the leaving sculpture bears while the two bodies cross as vapour: how far the Map's own body has come, 0 to 1. Its drawer reads it to draw the sculpture over the land behind it (src/world/pipeline.ts). */
export const CROSSING_SHARE = 'crossing';
/** That number by the beats from the frame the name changes (under 0 before it, over 0 after): 1 on that frame, 0 from `HANDED.beats` either side of it, even in time between. */
export function handedShare(beatsFromHands: number): number {
  return 1 - evenWay(Math.abs(beatsFromHands) / HANDED.beats, HANDED.soft);
}
/**
 * LAB (the lead's D1794, way B for a thing under two names of two parts): how far the ARRIVING name's body is there, by the beats from the frame the name changes:
 * 0 from `HANDED.cross` beats before it, a half on it, 1 from as many after it, even in time between. The leaving name's is 1 less it: the two sum to 1 on every frame.
 */
export function crossShare(beatsFromHands: number): number {
  return evenWay((beatsFromHands + HANDED.cross) / (2 * HANDED.cross), HANDED.soft);
}
/** LAB (D1794, 2): how far each glass of the pair is clear by the beats from that frame: 0 while the two cross (`HANDED.cross` each side), 1 from `HANDED.beats` either side, even in time between. */
export function clearShare(beatsFromHands: number): number {
  return evenWay((Math.abs(beatsFromHands) - HANDED.cross) / (HANDED.beats - HANDED.cross), HANDED.soft);
}

/** What the stage is told of the carried thing on the jar's side of the half. */
export interface Handed {
  /** How far the sculpture is there, 1 whole to 0 gone. At 0 the thing is the jar's body alone. */
  cover: number;
  /** Where it stands, as a share of the jar's side of the way: 1 on the jar's seat. */
  stands: number;
}
/** Where the kept thing stands at `glass` of the jar's side gone (0 at the half, 1 on the seat): it leaves the half at the stage's pace and is on the seat by `KEPT.seatBy`. */
const standsAt = (glass: number): number => { const g = unit(glass); return g + (1 - g) * smooth(0, KEPT.seatBy, g); };
/**
 * LAB (the lead's D1636; offered to the stage, which alone says how its glass lifts): the share of the jar's side of the way (0 at the half, 1 on
 * the seat) by which the kept thing's far edge is inside its jar's wall, so its whole width is within the glass. A thing that comes into a bell from
 * outside passes its glass somewhere (SEEN Dec 14, 2026, Now to Places under rain: frames 125 to 131 of 240 on the iPhone, 131 to 139 on the iPad);
 * glass held clear until this share shows none of it. Found by halving, 60 times: `standsAt` only rises.
 */
export function keptInsideBy(awayM: number, jarWideM: number, wideM: number, seatWideM = wideM): number {
  const inside = handInside(awayM, jarWideM, wideM, seatWideM);
  if (inside <= 0) return 0;
  let lo = 0, hi = 1;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (standsAt(mid) < inside) lo = mid; else hi = mid; }
  return hi;
}

/**
 * The sculpture on the jar's side of the half, by `glass`, the share of that side gone (0 at the half, 1 on the seat; the same both
 * ways). It ends in the jar's seat (the lead's D1590 and KEEPER's reading of D1421 (b): the form that stopped short of the wall and
 * thinned there read as two things, one beside the jar and one in it): it leaves the half at the stage's own pace, with no step, and
 * is on the seat by `KEPT.seatBy`, sized to the jar's own body as the stage sizes it. It is whole to `lead` before its near edge
 * meets the wall, thins to `through` of itself while it lies across the wall, and inside thins to nothing as the jar's own weather
 * forms about it by the stage's `form` (kit/spec/MOTION.md 9.3): over `iconBy` where that weather is seen from the first of its
 * forming (an icon), over `cloudBy` where it is a body of vapour, seen late (`cloud`: the storm's and the fog's. MEASURED Dec 13, 2026
 * on the iPad under thunderstorm: that body seen from 0.6 of its forming, frame 156 of 240), so the arriving one starts before the
 * leaving one is gone (D1550). Where the stage has it at the wall by the half (the iPhone's two by two) it thins from the half.
 * WRONG STILL: a thinned body does lie across the jar's glass for some frames (D1525 (a) asks for none).
 */
export function handOver(glass: number, awayM: number, jarWideM: number, wideM: number, cloud = false, seatWideM = wideM): Handed {
  const L = KEPT, g = unit(glass);
  const stands = standsAt(g);
  const meets = handMeets(awayM, jarWideM, wideM, seatWideM), inside = handInside(awayM, jarWideM, wideM, seatWideM), from = Math.max(meets - L.lead, 0);
  const across = inside <= from ? 0 : smooth(from, inside, stands);
  return { cover: (1 - (1 - L.through) * across) * keptInJar(g, cloud), stands };
}
