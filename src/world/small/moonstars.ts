// THE MOON'S STARS ALIVE (settings: MOON_TWINKLE; kit/spec/MOTION.md 6.5). A first form, Dec 12, 2026, by the small things' builder: the stars inside the Moon
// screen's ball ride the ball's own `hover`, and one star at a time takes a `twinkle`. Pure: the stage's drawer of the stars (src/world/stage/index.ts) reads
// these for each draw; the stars' bodies and their cores' turns are the stage's and are not written here.

import { BEATS_PER_BAR } from '../../core/settings';
import type { GlassInnerLight } from '../glass/dress';
import { MOON_SHIFT, MOON_TWINKLE } from './settings';

/**
 * How far star `index` of `count` stands in a `twinkle` at `motionBars` (0: none; 1: its peak). The twinkles stand on fixed beats: the first at `atBeat`, then
 * `perSchedule` evenly through each schedule of `scheduleBars`, each `beats` long, a rise and a fall; the stars take them in turn, one at a time. None under reduced motion.
 */
export function starTwinkle(motionBars: number, index: number, count: number, reduced = false): number {
  const T = MOON_TWINKLE;
  if (reduced || count < 1) return 0;
  const every = (T.scheduleBars * BEATS_PER_BAR) / T.perSchedule, beat = motionBars * BEATS_PER_BAR - T.atBeat;
  if (beat < 0) return 0;
  const turn = Math.floor(beat / every), into = (beat - turn * every) / T.beats;
  if (into >= 1 || turn % count !== index) return 0;
  return Math.sin(Math.PI * into) ** 2;
}

/** The light a twinkle adds round a star's heart, in the star's own space: none at level 0. `wideM`: the star's staged width. */
export function twinkleFlare(wideM: number, level: number): GlassInnerLight[] {
  return level > 0 ? [{ at: [0, 0, 0], radiusM: wideM * MOON_TWINKLE.radius, amount: MOON_TWINKLE.amount * level }] : [];
}

/**
 * How far across (metres, to the right as seen) star `index` of `count` slides at `loop` of the loop as the ball of width `ballM` turns (settings: MOON_SHIFT): its own depth in the
 * ball times the sine of the ball's turn, a quarter loop behind the hover. The stars stand at depths of their own, so they shift against each other. None with reduced motion.
 */
export function starShift(index: number, count: number, loop: number, ballM: number, reduced = false): number {
  if (reduced || count < 1) return 0;
  const S = MOON_SHIFT, depth = ballM * (S.depth[0] + (S.depth[1] - S.depth[0]) * (count > 1 ? index / (count - 1) : 0.5));
  return depth * Math.sin(((S.deg * Math.PI) / 180) * Math.sin(Math.PI * 2 * (loop - S.behind)));
}
