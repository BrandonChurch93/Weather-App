// THE HAND-OVER OF THE CHOSEN PLACE'S WEATHER (kit/FAULTS.md row 610; the lead's D1525, D1550 and D1556; LAB ONLY).
// Between Now and Places the stage carries one thing with two names, Now's sculpture and the body inside the chosen
// place's jar (src/motion/stageMove.ts, `chosenBetween`). The two were two parts that changed hands in one frame at
// the half of the way, so the sculpture was gone in one frame. Here are the numbers by which the sculpture's own draw
// is kept on the jar's side of the half and thins there: how far it is there, and where on its way it stands.
// Numbers only: no drawing and no import but the jars' settings, so the stage reads it as it reads its own.
import { JARS } from './settings';

const smooth = (from: number, to: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

/**
 * The share of the jar's side of the way (0 at the half, 1 on the jar's seat) at which the carried thing's near edge
 * meets the wall of its own jar: the way left there is half the jar's width and half the thing's. `awayM`: how far the
 * thing's middle is from the jar's axis at the half. 0 or under: it is at the wall by the half already (the iPhone's
 * two by two: SEEN Dec 13, 2026).
 */
export function handMeets(awayM: number, jarWideM: number, wideM: number): number {
  return awayM > 0 ? 1 - (jarWideM / 2 + wideM / 2) / awayM : 0;
}

/** What the stage is told of the carried thing on the jar's side of the half. */
export interface Handed {
  /** How far the sculpture is there, 1 whole to 0 gone. At 0 the thing is the jar's body alone. */
  cover: number;
  /** Where it stands, as a share of the jar's side of the way: never past the wall. */
  stands: number;
}
/**
 * The sculpture on the jar's side of the half, by `glass`, the share of that side gone (0 at the half, 1 on the seat; the same both
 * ways). It slows from `JARS.hand.slowFrom` of the way to its stop and stands still `JARS.hand.before` of the way to the wall, so
 * no frame shows it crossing the jar's glass (D1525), and it thins to nothing there while the jar's own weather forms inside by the
 * stage's `form` (kit/spec/MOTION.md 9.3: the rest of the new "arrives by `form`"). It is gone by its stop where the jar's own
 * weather is seen from the first of its forming (an icon), and over `JARS.hand.cloudBy` where it is a body of vapour, seen late
 * (`cloud`: the storm's and the fog's. MEASURED Dec 13, 2026 on the iPad under thunderstorm: that body seen from 0.6 of its forming,
 * frame 156 of 240, and the jar stood empty from frame 140), so the arriving one starts before the leaving one is gone (D1550).
 * Where the stage has it at the wall by the half (the iPhone's two by two) it is brought inside the wall and thins there.
 */
export function handOver(glass: number, awayM: number, jarWideM: number, wideM: number, cloud = false): Handed {
  const L = JARS.hand, stop = L.before * handMeets(awayM, jarWideM, wideM), g = Math.min(1, Math.max(0, glass));
  // At the wall by the half already (the stage's carry: SEEN across the wall at frames 116 and 120 on the iPhone, on main too): it is brought inside the wall
  // over the least share, where the jar is the wider of the two (the lead's D1550 (c): the body inside the jar's wall), stands there until the stage's carry
  // passes that place, and thins inside the jar as the jar's own weather forms about it.
  if (stop <= L.least) {
    const inside = jarWideM > wideM && awayM > 0 ? Math.max(0, 1 - (jarWideM - wideM) / 2 / awayM) : 0;
    return { cover: cloud ? 1 - smooth(L.cloudBy[0], L.cloudBy[1], g) : 1 - smooth(0, L.inside, g), stands: Math.max(g, inside * smooth(0, L.least, g)) };
  }
  const from = stop * L.slowFrom, stands = g <= from ? g : stop - (stop - from) * Math.exp(-(g - from) / (stop - from));
  return { cover: cloud ? 1 - smooth(L.cloudBy[0], L.cloudBy[1], g) : 1 - smooth(0, stop, g), stands };
}
