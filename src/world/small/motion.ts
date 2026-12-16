// The small things' motion: every value a formula of the frame's motion time (laws M3, M5), one clear motion each
// (MOTION 4.5 and 5), each icon from its own seeded start in the loop.
import { hashName } from '../shared/seed';
import { MOTION } from '../shared/motion';
import { DROPS } from '../family/settings';
import { dropAt } from '../family/motion';
import { BOLT_GLOW, FINEST_PX, FOG, GAUGE, GLYPH_TRAVEL_MOST, RING, STARS, SUNSET, TEAR, WIND, REDUCED } from './settings';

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

/** Where a band of light that crosses a body once a loop stands on its way across (0 to 1), from `off` of the way before the body to `off` past it: at the loop's two ends it is off the body. */
export const bandAcross = (loop: number, off: number): number => fract(loop) * (1 + 2 * off) - off;

/** The passes a loop of the light in the wind ribbons, by the wind (MOTION 4.4 `ribbons`). */
export function ribbonPasses(windMph: number | null): number {
  if (windMph === null) return WIND.noWindPasses;
  return WIND.passes.find((step) => windMph <= step.upToMph)!.passes;
}

/** A fog bar's slide, share of the span: each bar opposite to its neighbour, once a loop (MOTION 4.4 `bars`). */
export const barSlide = (index: number, loop: number, reduced = false): number => (index % 2 ? -1 : 1) * FOG.slide * (reduced ? REDUCED.barsShare : 1) * Math.sin(TURN * loop);

/** A star's size against its rest: each a fifth of a loop after the last (MOTION 4.4 `stars`). */
export const starSwell = (index: number, loop: number): number => 1 + STARS.swell * Math.sin(TURN * (loop - index * STARS.apart));

/** The gauge needle's swing, degrees, for a glyph drawn `px` wide: the kit's ±2 degrees, or what carries the tip 1.5 CSS px, never past 8% of the glyph. */
export function needleSwingDeg(px: number): number {
  const tipPx = GAUGE.needle * px;
  const least = (Math.asin(Math.min(1, FINEST_PX / 2 / tipPx)) * 360) / TURN;
  const most = (Math.asin(Math.min(1, (GLYPH_TRAVEL_MOST * px) / 2 / tipPx)) * 360) / TURN;
  return Math.min(Math.max(GAUGE.quiverDeg, least), Math.max(most, GAUGE.quiverDeg));
}
/** A glyph's swing, degrees each way, for a glyph drawn `px` wide: the kit's degrees, or what carries its tip (`reach` of the glyph's width from the pivot) 1.5 CSS px, never past 8% of the glyph (MOTION 5). */
export function swingDeg(kitDeg: number, reach: number, px: number): number {
  const tipPx = reach * px, least = (Math.asin(Math.min(1, FINEST_PX / 2 / tipPx)) * 360) / TURN, most = (Math.asin(Math.min(1, (GLYPH_TRAVEL_MOST * px) / 2 / tipPx)) * 360) / TURN;
  return Math.min(Math.max(kitDeg, least), most);
}
/** A wave of `beats` beats: -1 to 1, whole in the loop when `beats` divides the loop's beats. */
export const waveOf = (loop: number, beats: number): number => Math.sin(TURN * loop * ((MOTION.loopBars * MOTION.beatsPerBar) / beats));
/** Which of `count` things has the beat `loop` is in, and how far through that beat it is: one a beat in turn, or one per 2 beats with the reduced-motion word (MOTION 5, `hail`); null in a beat that is no one's. */
export function turnOf(loop: number, count: number, reduced = false): { index: number; along: number } {
  const beat = fract(loop) * MOTION.loopBars * MOTION.beatsPerBar, slot = Math.floor(reduced ? beat / 2 : beat);
  return { index: reduced && Math.floor(beat) % 2 === 1 ? -1 : slot % count, along: beat - Math.floor(beat) };
}
/** The needle's turn from its mark, degrees. */
export const needleDeg = (loop: number, px: number, reduced = false): number => (reduced ? 0 : needleSwingDeg(px)) * Math.sin(TURN * loop * ((MOTION.loopBars * MOTION.beatsPerBar) / GAUGE.beatsPerQuiver));

/** How far the sunset's arrow has sunk, as a share of the glyph's width (0 to 1.5 px down and back, once per 4 beats). */
export function arrowSink(loop: number, px: number, reduced = false): number {
  if (reduced) return 0;
  const cycles = (MOTION.loopBars * MOTION.beatsPerBar) / SUNSET.beatsPerSink;
  return (-(SUNSET.sinkPx / px) * (1 - Math.cos(TURN * loop * cycles))) / 2;
}

/** A falling thing with no plate under it (MOTION 4.2): 0 under the cloud to 1 at the end of the fall; it fades over the last fifth. */
export const fadeAtFoot = (fall: number): number => (fall < 0.8 ? 1 : Math.max(0, (1 - fall) / 0.2));

/** The size of the bolt's glow against its full size: it swells and falls once per 2 beats and never goes out; `half`: half as often (MOTION 7.3: an hour of Tonight that is not the hour now). */
export const boltGlow = (loop: number, reduced = false, half = false): number => BOLT_GLOW.rest + BOLT_GLOW.swell * (0.5 - 0.5 * Math.cos(TURN * loop * (reduced ? 1 : (MOTION.loopBars * MOTION.beatsPerBar) / BOLT_GLOW.beatsPerSwell / (half ? 2 : 1))));

/** A thing coming in or fading is never drawn finer than the finest thing (settings: FINEST_PX, CSS px): `size` 0 to 1 of a thing `acrossPx` wide, held at that floor or over. */
export const floored = (size: number, acrossPx: number): number => (size > 0 ? size + (1 - size) * Math.min(1, FINEST_PX / acrossPx) : 0);

/** A lane's thing at the small size (MOTION 4.4; the hang, settings: TEAR.from's doc): it comes in over the first `appear` of its cycle at its rest place (`rest`: the share of the fall's time already gone there, the first lane's alone, the others rest at the foot; rain's own: TEAR.rest), rests whole, and from `from` falls, ever faster, to the cycle's end; the lanes `apart` of a cycle after one another, the centre first; `lanes`: the list's own spacing and phase (settings: TEAR.list) or a row's own (UNDER). The family's count of cycles a loop times this folder's own (settings: TEAR.times): MOTION 4.4's 8 a lane a loop. */
/** LAB (look-only; settings: TEAR.born): the lanes' turns a beat, and their turns `since` beats after the hour's glass began to clear: `hang` (the share a lane hangs whole) and what has run since, eased onto the loop's own `turns` over `born.over` beats, never back by more than `back` of a turn. One line for `tearAt` and `dropSince`. */
const perBeat = (reduced: boolean): number => lanePeriods(reduced) / (MOTION.loopBars * MOTION.beatsPerBar);
function bornTurns(since: number, turns: number, rate: number, hang: number, back: number): number {
  const s = Math.max(0, since), x = s / TEAR.born.over, ahead = fract(turns - since * rate - hang);
  return hang + s * rate + (ahead > 1 - back ? ahead - 1 : ahead) * x * x * (3 - 2 * x);
}
export function tearAt(lane: number, loop: number, reduced = false, lanes: { apart: number; phase?: number; from?: number; rest?: number } = TEAR, since?: number): { fall: number; size: number } {
  const turns = lanePeriods(reduced) * TEAR.times * loop + (lanes.phase ?? 0);
  let u = fract(turns - lane * lanes.apart);
  // LAB (the lead's D1995 (1), look-only; settings: TEAR.born): `since`, the beats since the hour's glass began to clear (under 0 before it). MOTION 9.1: "The object's own weather starts as the glass clears." Until then every lane rests whole; the first lane's
  // rest begins as the glass does and each lane after it waits whole for its own turn; the lanes' clock is eased onto the loop's own over `over` beats (never back, never stopped), and from there on it is the loop's to the bit.
  if (since !== undefined && since < TEAR.born.over) {
    const raw = bornTurns(since, turns, perBeat(reduced) * TEAR.times, TEAR.appear, 0.5) - lane * lanes.apart;
    u = raw < TEAR.appear ? TEAR.appear : fract(raw);
  }
  const from = lanes.from ?? TEAR.from, x = Math.min(1, u / TEAR.appear), f = Math.max(lane ? 0 : lanes.rest ?? TEAR.rest, (u - from) / (1 - from));
  return { fall: f * f, size: x * x * (3 - 2 * x) };
}

/**
 * LAB (the lead's D2027 (3), look-only; settings: TEAR.born): the medium scale's drop (the family's `dropAt`, its cycle and its shares untouched) on the hour's own clock, as `tearAt` is at the small scale.
 * `since`: the beats since the hour's glass began to clear (the stage's `arrival.clearBeats`), under 0 before it. Until then every lane hangs whole under the cloud (the picture's pose); the first lane's hang begins
 * as the glass does and each lane after it waits whole for its own turn (`DROPS.lanes[n].start`); the lanes' clock is eased onto the loop's own over `over` beats, never back and never stopped (it is slowed by no more
 * than three quarters of its own pace and never so far that a lane's turn has not come by then; the rest of the way is made up ahead), and from there on, or with `since` unset, it is the loop's to the bit.
 */
export function dropSince(lane: number, loop: number, reduced = false, since?: number): { fall: number; size: number } {
  const own = loop * (lanePeriods(reduced) / DROPS.cycles), over = TEAR.born.over;
  if (since === undefined || since >= over) return dropAt(lane, own);
  const start = DROPS.lanes[lane]!.start, hang = DROPS.swellShare, rate = perBeat(reduced);
  const back = Math.max(0, Math.min(0.5, (rate * over) / 2, rate * over - Math.max(...DROPS.lanes.map((one) => one.start)))), raw = bornTurns(since, lanePeriods(reduced) * loop, rate, hang, back) - start;
  return raw < hang ? { fall: 0, size: 1 } : dropAt(lane, (fract(raw) + start) / DROPS.cycles);
}

/** The NOW mark's light against its rest: fullest on beat 1 of every bar and back to rest by the bar's middle (MOTION 7.1: its light swells on beat 1 of every bar, by `RING.mark.swell`). With the frame's reduced-motion word it swells once per loop (7.1, Reduced motion). */
export const markSwell = (motionBars: number, reduced = false): number => 1 + RING.mark.swell * (0.5 + 0.5 * Math.cos(TURN * (reduced ? motionBars / MOTION.loopBars : motionBars)));
/** Where the ring's running light stands, in turns clockwise from the top: once round the tick marks per loop (MOTION 7.1, Ambient). */
export const runnerTurn = (motionBars: number): number => fract(motionBars / MOTION.loopBars);

/** The lanes' cycles a loop: the family's count, and half of it with the reduced-motion word (MOTION 4.4 `drops`: lane period doubles). A whole number, so the loop closes: an odd count stays as it is. */
export const lanePeriods = (reduced: boolean): number => (reduced && DROPS.cycles % 2 === 0 ? DROPS.cycles / 2 : DROPS.cycles);
/** A light that shows once per loop where a thing stands still under the reduced-motion word (MOTION 4.5: the needle's tip, the half sun): 0 at the loop's seam, 1 at its middle. */
export const onceALoop = (loop: number): number => 0.5 - 0.5 * Math.cos(TURN * loop);
/** How many times the NOW mark's light is at its fullest in one loop: one per bar, or one with the reduced-motion word (MOTION 7.1). Counted on the formula itself, at `steps` instants a bar. */
export function swellsALoop(reduced: boolean, steps = 16): number {
  const n = MOTION.loopBars * steps, at = (i: number) => markSwell((((i % n) + n) % n) / steps, reduced);
  let count = 0;
  for (let i = 0; i < n; i++) if (at(i) > at(i - 1) && at(i) >= at(i + 1)) count++;
  return count;
}

/**
 * Tonight's glint (settings: TONIGHT_GLINT; MOTION 7.3 and line 285): how much of it is on, 0 to 1, for the hour whose place in the row is `phase` (i ÷ n) at the frame's `motionBars`.
 * It rises over `riseBeats` to the instant the loop stands at `phase` and fades over `fadeBeats` after it; the loop is the frame's own (no seeded start: the bead is one for the page).
 * With reduced motion it fires in every other loop.
 */
export function tonightGlint(motionBars: number, phase: number, riseBeats: number, fadeBeats: number, reduced = false): number {
  const all = MOTION.loopBars * MOTION.beatsPerBar, beat = fract(motionBars / MOTION.loopBars) * all, at = fract(phase) * all;
  let after = beat - at;
  if (after > all / 2) after -= all; else if (after < -all / 2) after += all;
  // The loop the firing instant lies in: a rise before the loop's start belongs to the loop that begins.
  if (reduced && Math.floor((motionBars - (after * MOTION.loopBars) / all) / MOTION.loopBars + 1e-9) % 2 !== 0) return 0;
  return after <= 0 ? Math.max(0, 1 + after / riseBeats) : Math.max(0, 1 - after / fadeBeats);
}

/**
 * The `hover` of an hour of Tonight, metres up (settings: TONIGHT_NOW; MOTION 7.3, 2.4, 4.4): the icon of `heightM` rises and sinks MOTION.hoverShare of its height either way once a loop,
 * the hour now (`now`) whole and the others by `others`; the hour at `phase` (i ÷ n) of the row starts that share of a loop after the first, so a wave crosses the row. The loop is the
 * frame's own. None at small size and none with reduced motion.
 */
export function tonightHover(motionBars: number, phase: number, heightM: number, now: boolean, others: number, small: boolean, reduced: boolean): number {
  if (small || reduced) return 0;
  return (now ? 1 : others) * MOTION.hoverShare * heightM * Math.sin(TURN * (motionBars / MOTION.loopBars - phase));
}

/**
 * Tonight's glint under the film's cue (settings: TONIGHT_CUE): how much of the star of the hour at place `index` of the row is on, 0 to 1, at the frame's `motionBars`, the cue begun at
 * `startBars`. The star starts `everyBeats` × index beats after the cue's start, rises over `riseBeats` and fades over `fadeBeats`. Pure: the two times in, the share out.
 */
export function tonightCuedGlint(motionBars: number, startBars: number, index: number, everyBeats: number, riseBeats: number, fadeBeats: number): number {
  const after = (motionBars - startBars) * MOTION.beatsPerBar - index * everyBeats - riseBeats;
  if (after < -riseBeats) return 0;
  return after <= 0 ? Math.max(0, 1 + after / riseBeats) : Math.max(0, 1 - after / fadeBeats);
}
