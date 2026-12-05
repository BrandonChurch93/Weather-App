// The family's motion: every value a formula of the frame's motion time, so any frame is drawn alone and the loop
// closes (laws M3, M5). The loop is MOTION.loopBars of motion time, as the world's pipeline reads it.
import { MOTION } from '../shared/motion';
import { CLOUD, DROPS, ICON, PLATE, SUN, BOLT } from './settings';

const TURN = 2 * Math.PI;
const fract = (x: number) => x - Math.floor(x);

/** Where in the loop a motion time stands, 0 to 1. */
export const loopAt = (motionBars: number): number => fract(motionBars / MOTION.loopBars);

/** The plate's rise in metres and its tip in degrees (MOTION 2.5). `upwindSteps`: how many plates lie between it and the upwind end of the row. */
export function plateMove(upwindSteps: number, loop: number, widthM: number, reduced: boolean): { liftM: number; tipDeg: number } {
  const k = reduced ? PLATE.reducedShare : 1;
  const at = TURN * (PLATE.cycles * loop - upwindSteps * PLATE.lagShare);
  return { liftM: k * PLATE.riseShare * widthM * Math.sin(at), tipDeg: k * PLATE.tipDeg * Math.sin(at + TURN * PLATE.tipLead) };
}

/** How many plates lie between plate `index` and the upwind end: the swell comes from the side the wind's across-screen part comes from (MOTION 2.5). */
export function upwindSteps(index: number, count: number, windFromDeg: number | null, headingDeg: number): number {
  // With no wind given the swell comes from the left end, as in the wind kinds.
  const toRight = windFromDeg === null || Math.sin(((windFromDeg + 180 - headingDeg) * Math.PI) / 180) >= 0;
  return toRight ? index : count - 1 - index;
}

/** The icon's `hover` in metres: a wave that crosses the row left to right (MOTION 7.2). None at small size and none under reduced motion. */
export function hoverLift(index: number, loop: number, heightM: number, small: boolean, reduced: boolean): number {
  if (small || reduced) return 0;
  return ICON.hoverShare * heightM * Math.sin(TURN * (ICON.hoverCycles * loop - index * ICON.hoverLagShare));
}

/** The rays' turn in radians: one ray spacing a loop, so the last frame meets the first. */
export const raysTurn = (loop: number): number => (TURN / SUN.rays) * SUN.turnsPerLoop * loop;

/** The cloud's slide across the sun, as a share of the span (I03). */
export const cloudSlide = (loop: number): number => CLOUD.slideShare * Math.sin(TURN * CLOUD.slideCycles * loop);

/** Where the pulse of light stands on the bolt, 0 at its top to 1 at its tip. */
export const boltPulse = (loop: number): number => fract(BOLT.pulsesPerLoop * loop);

/**
 * One drop of a lane (METHOD part 11: drops that fall and return). `fall` is 0 under the cloud and 1 on the plate;
 * `size` is its share of full size. It swells under the cloud, falls ever faster, lies on the plate and sinks into the
 * bead of water there, and is back under the cloud as the next cycle starts.
 */
export function dropAt(lane: number, loop: number): { fall: number; size: number } {
  const u = fract(DROPS.cycles * loop - DROPS.lanes[lane].start);
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (u < DROPS.swellShare) return { fall: 0, size: ease(u / DROPS.swellShare) };
  // It hangs, whole, under the cloud: the picture's pose.
  if (u < DROPS.swellShare + DROPS.holdShare) return { fall: 0, size: 1 };
  const f = (u - DROPS.swellShare - DROPS.holdShare) / DROPS.fallShare;
  if (f < 1) return { fall: f * f, size: 1 };
  const rest = (u - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare) / (1 - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare);
  return { fall: 1, size: 1 - ease(rest) };
}

/** The height of a drop's middle, metres: its foot is on `plateTopY` when `fall` is 1 and its top under `cloudFootY` when 0. */
export function dropMiddleY(state: { fall: number; size: number }, cloudFootY: number, plateTopY: number, heightM: number): number {
  const h = heightM * state.size;
  const hung = cloudFootY - h / 2, landed = plateTopY + h / 2;
  return hung + (landed - hung) * state.fall;
}
