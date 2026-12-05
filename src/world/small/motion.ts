// The small things' motion: every value a formula of the frame's motion time (laws M3, M5), one clear motion each
// (MOTION 4.5 and 5), each icon from its own seeded start in the loop.
import { hashName } from '../shared/seed';
import { MOTION } from '../shared/motion';
import { DROPS } from '../family/settings';
import { BOLT_GLOW, FINEST_PX, FOG, GAUGE, GLYPH_TRAVEL_MOST, RING, STARS, SUNSET, TEAR, WIND } from './settings';

const TURN = 2 * Math.PI;
export const fract = (x: number): number => x - Math.floor(x);

/** An icon's own start in the loop, 0 to 1, from the seed and its id: a row of icons never pulses together. */
export const startOf = (seed: number, id: string): number => hashName(seed, `small:${id}`) / 4294967296;

/** Where in the loop an icon stands, 0 to 1. */
export const loopOf = (motionBars: number, start: number): number => fract(motionBars / MOTION.loopBars + start);

/** A thing that crosses `passes` times a loop: where it is on its way (0 to 1) and how much of it is there (it swells in and out at the ends). */
export function crossing(loop: number, passes: number, lag = 0): { along: number; size: number } {
  const along = fract(passes * loop - lag);
  return { along, size: Math.sqrt(Math.max(0, Math.sin(Math.PI * along))) };
}

/** The passes a loop of the light in the wind ribbons, by the wind (MOTION 4.4 `ribbons`). */
export function ribbonPasses(windMph: number | null): number {
  if (windMph === null) return WIND.noWindPasses;
  return WIND.passes.find((step) => windMph <= step.upToMph)!.passes;
}

/** A fog bar's slide, share of the span: each bar opposite to its neighbour, once a loop (MOTION 4.4 `bars`). */
export const barSlide = (index: number, loop: number): number => (index % 2 ? -1 : 1) * FOG.slide * Math.sin(TURN * loop);

/** A star's size against its rest: each a fifth of a loop after the last (MOTION 4.4 `stars`). */
export const starSwell = (index: number, loop: number): number => 1 + STARS.swell * Math.sin(TURN * (loop - index * STARS.apart));

/** The gauge needle's swing, degrees, for a glyph drawn `px` wide: the kit's ±2 degrees, or what carries the tip 1.5 CSS px, never past 8% of the glyph. */
export function needleSwingDeg(px: number): number {
  const tipPx = GAUGE.needle * px;
  const least = (Math.asin(Math.min(1, FINEST_PX / 2 / tipPx)) * 360) / TURN;
  const most = (Math.asin(Math.min(1, (GLYPH_TRAVEL_MOST * px) / 2 / tipPx)) * 360) / TURN;
  return Math.min(Math.max(GAUGE.quiverDeg, least), Math.max(most, GAUGE.quiverDeg));
}
/** The needle's turn from its mark, degrees. */
export const needleDeg = (loop: number, px: number): number => needleSwingDeg(px) * Math.sin(TURN * loop * ((MOTION.loopBars * MOTION.beatsPerBar) / GAUGE.beatsPerQuiver));

/** How far the sunset's arrow has sunk, as a share of the glyph's width (0 to 1.5 px down and back, once per 4 beats). */
export function arrowSink(loop: number, px: number): number {
  const cycles = (MOTION.loopBars * MOTION.beatsPerBar) / SUNSET.beatsPerSink;
  return (-(SUNSET.sinkPx / px) * (1 - Math.cos(TURN * loop * cycles))) / 2;
}

/** A falling thing with no plate under it (MOTION 4.2): 0 under the cloud to 1 at the end of the fall; it fades over the last fifth. */
export const fadeAtFoot = (fall: number): number => (fall < 0.8 ? 1 : Math.max(0, (1 - fall) / 0.2));

/** The size of the bolt's glow against its full size: it swells and falls once per 2 beats and never goes out. */
export const boltGlow = (loop: number): number => BOLT_GLOW.rest + BOLT_GLOW.swell * (0.5 - 0.5 * Math.cos(TURN * loop * ((MOTION.loopBars * MOTION.beatsPerBar) / BOLT_GLOW.beatsPerSwell)));

/** A lane's drop at the small size (MOTION 4.4 `drops`: fall and fade, no bead): it comes in under the cloud over the first `appear` of its cycle and falls, ever faster, for the rest; the lanes a third of a cycle apart. The family's count of cycles a loop. */
export function tearAt(lane: number, loop: number): { fall: number; size: number } {
  const u = fract(DROPS.cycles * loop - lane * TEAR.apart);
  if (u < TEAR.appear) { const x = u / TEAR.appear; return { fall: 0, size: x * x * (3 - 2 * x) }; }
  const f = (u - TEAR.appear) / (1 - TEAR.appear);
  return { fall: f * f, size: 1 };
}

/** The NOW mark's light against its rest: fullest on beat 1 of every bar and back to rest by the bar's middle (MOTION 7.1: its light swells on beat 1 of every bar, by `RING.mark.swell`). */
export const markSwell = (motionBars: number): number => 1 + RING.mark.swell * (0.5 + 0.5 * Math.cos(TURN * motionBars));
/** Where the ring's running light stands, in turns clockwise from the top: once round the tick marks per loop (MOTION 7.1, Ambient). */
export const runnerTurn = (motionBars: number): number => fract(motionBars / MOTION.loopBars);
