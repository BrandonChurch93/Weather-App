// The family's motion: every value a formula of the frame's motion time, so any frame is drawn alone and the loop
// closes (laws M3, M5). The loop is MOTION.loopBars of motion time, as the world's pipeline reads it.
import { MOTION } from '../shared/motion';
import { CLOUD, CRYSTAL, DROPS, ICON, MERCURY, MOON, PLATE, SUN, BOLT, BURSTS } from './settings';

const TURN = 2 * Math.PI;
const fract = (x: number) => x - Math.floor(x);

/** Where in the loop a motion time stands, 0 to 1. */
export const loopAt = (motionBars: number): number => fract(motionBars / MOTION.loopBars);

/** The plate's rise in metres and its tip in degrees (MOTION 2.5). `upwindSteps`: how many plates lie between it and the upwind end of the row. */
export function plateMove(upwindSteps: number, loop: number, widthM: number, reduced: boolean, windMph: number | null = null): { liftM: number; tipDeg: number } {
  const k = reduced ? PLATE.reducedShare : 1;
  const at = TURN * (PLATE.cycles * loop - upwindSteps * PLATE.lagShare);
  const sea = seaShare(windMph);
  return { liftM: k * (PLATE.riseShare + (PLATE.riseShareMost - PLATE.riseShare) * sea) * widthM * Math.sin(at), tipDeg: k * (PLATE.tipDeg + (PLATE.tipDegMost - PLATE.tipDeg) * sea) * Math.sin(at + TURN * PLATE.tipLead) };
}

/** MOTION 2.2's wave height, trough to crest, millimetres, for a wind in mph: straight between the ends of each row of its table. No wind given: the quiet sea. */
export function seaHeightMm(windMph: number | null): number {
  if (windMph === null || !(windMph > 0)) return 0;
  const rows = PLATE.seaRows;
  for (let r = 0; r < rows.length; r++) {
    const [fromMph, toMph, fromMm, toMm] = rows[r];
    if (windMph <= toMph || r === rows.length - 1) {
      if (windMph < fromMph) return r === 0 ? fromMm : rows[r - 1][3] + (fromMm - rows[r - 1][3]) * ((windMph - rows[r - 1][1]) / (fromMph - rows[r - 1][1]));
      return fromMm + (toMm - fromMm) * Math.min((windMph - fromMph) / (toMph - fromMph), 1);
    }
  }
  return 0;
}

/** How far the sea state stands between the quiet sea (2 mm, MOTION 2.5's 1.5% and 0.8 degrees) and the roughest (100 mm, 4% and 2 degrees): straight in the wave height (the stager's reading, the lead's D127 item 5). */
export const seaShare = (windMph: number | null): number => Math.min(Math.max((seaHeightMm(windMph) - PLATE.seaQuietMm) / (PLATE.seaMostMm - PLATE.seaQuietMm), 0), 1);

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

/** Sunny's core breathes: the fire's level, times this, `SUN.breath` either way, one cycle a loop, so the last frame meets the first (MOTION 3.1). */
export const coreBreath = (loop: number): number => 1 + SUN.breath * Math.sin(TURN * loop);

/** The rays' turn in radians: one ray spacing a loop, so the last frame meets the first. `rays`: how many the sun has (unsaid: the icon's). */
export const raysTurn = (loop: number, rays: number = SUN.rays): number => (TURN / rays) * SUN.turnsPerLoop * loop;

/** `cold`'s crystal turns in its own plane, one arm spacing a loop (kit/spec/MOTION.md 3.18: 60 degrees a loop), so the loop's end is its start. It starts `CRYSTAL.startShare` of a spacing on, so an arm
 * stands upright a quarter of the way through the loop: frame 600, where the unit is judged, is 2.5 bars of the 2 bar loop (the lead's word of Dec 6, 2026, 5:48 PM MT: an arm upright at frame 600). Radians. */
export const crystalTurn = (loop: number): number => (TURN / CRYSTAL.arms) * (CRYSTAL.startShare + CRYSTAL.turnsPerLoop * loop);

/** The cloud's slide across the sun, as a share of the span (I03). */
export const cloudSlide = (loop: number): number => CLOUD.slideShare * Math.sin(TURN * CLOUD.slideCycles * loop);

/** Where the moon's gleam stands on the way from horn to horn (0 to 1), from well before the first horn to well past the last, once a loop: at the loop's two ends it is off the moon. */
export const moonGleam = (loop: number): number => { const off = 2.5 * MOON.gleam.width; return fract(loop) * (1 + 2 * off) - off; };

/** Where the pulse of light stands on the bolt, 0 at its top to 1 at its tip. */
export const boltPulse = (loop: number): number => fract(BOLT.pulsesPerLoop * loop);
/**
 * The bolt's light at a share of the loop (settings: BOLT.pulse; MOTION 4.4, `bolt`): where it stands on the bolt (0 its top, 1 its tip; null: the whole bolt, from its middle) and how strong it is, 0 to 1.
 * Medium: it crawls, strongest in the bolt's middle and `low` at its two ends, so the step from the tip back to the top is no jump. Small: it stands and swells once a crawl. Reduced motion: once a loop.
 */
export function boltLight(loop: number, small: boolean, reduced: boolean): { at: number | null; level: number } {
  const low = BOLT.pulse.low, swell = (turns: number): number => low + (1 - low) * (0.5 - 0.5 * Math.cos(TURN * turns));
  if (reduced) return { at: null, level: swell(loop) };
  if (small) return { at: null, level: swell(BOLT.pulsesPerLoop * loop) };
  const at = boltPulse(loop);
  return { at, level: low + (1 - low) * Math.sin(Math.PI * at) };
}

/**
 * One drop of a lane (METHOD part 11: drops that fall and return). `fall` is 0 under the cloud and 1 on the plate;
 * `size` is its share of full size. It swells under the cloud, falls ever faster, lies on the plate and sinks into the
 * bead of water there, and is back under the cloud as the next cycle starts. `lanes`: the icon's own lanes (group 2, `RAINS`); left out, I12's.
 */
export function dropAt(lane: number, loop: number, lanes: readonly { start: number }[] = DROPS.lanes): { fall: number; size: number } {
  const u = fract(DROPS.cycles * loop - lanes[lane].start);
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (u < DROPS.swellShare) return { fall: 0, size: ease(u / DROPS.swellShare) };
  // It hangs, whole, under the cloud: the picture's pose.
  if (u < DROPS.swellShare + DROPS.holdShare) return { fall: 0, size: 1 };
  const f = (u - DROPS.swellShare - DROPS.holdShare) / DROPS.fallShare;
  if (f < 1) return { fall: f * f, size: 1 };
  const rest = (u - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare) / (1 - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare);
  return { fall: 1, size: 1 - ease(rest) };
}

/**
 * True where a lane of a showers icon rains at `bars` of the piece (settings: BURSTS): the first lane always; another only the drop it let go inside a burst, for that drop's whole cycle.
 * The drop's cycle is `dropAt`'s own (DROPS.cycles a loop, the lane's `start` into it), so a drop is whole from its swelling to its sinking or is not there at all.
 */
export function laneRains(lane: number, bars: number, lanes: readonly { start: number }[] = DROPS.lanes): boolean {
  if (lane === 0) return true;
  const cycleBars = MOTION.loopBars / DROPS.cycles, born = (Math.floor(bars / cycleBars - lanes[lane].start + 1e-9) + lanes[lane].start) * cycleBars, at = fract(born / BURSTS.everyBars) * BURSTS.everyBars;
  return BURSTS.at.some((from) => at >= from - 1e-9 && at < from + BURSTS.bars - 1e-9);
}

/** The height of a drop's middle, metres: its foot is on `plateTopY` when `fall` is 1 and its top under `cloudFootY` when 0. */
export function dropMiddleY(state: { fall: number; size: number }, cloudFootY: number, plateTopY: number, heightM: number): number {
  const h = heightM * state.size;
  const hung = cloudFootY - h / 2, landed = plateTopY + h / 2;
  return hung + (landed - hung) * state.fall;
}

/**
 * The thermometer's level under the event `mercury.set` (`MERCURY`): with no such event in the frame, the level as it stands; held off by a cue, the bulb (0); running, the climb from the bulb
 * to `pastShare` past the level over the climb's beats, then back to the level over the settle's. Each part eases in and out, so the liquid is still at the bulb, at its most and at its rest.
 */
export function mercuryLevel(level: number, events: readonly { name: string; share: number; waiting?: boolean }[] | undefined): number {
  const run = events?.find((one) => one.name === MERCURY.event);
  if (!run) return level;
  if (run.waiting) return 0;
  const ease = (u: number) => u * u * (3 - 2 * u);
  const share = Math.min(1, Math.max(0, run.share)), climb = MERCURY.climbBeats / (MERCURY.climbBeats + MERCURY.settleBeats), most = Math.min(1, level * (1 + MERCURY.pastShare));
  return share < climb ? most * ease(share / climb) : most - (most - level) * ease((share - climb) / (1 - climb));
}
