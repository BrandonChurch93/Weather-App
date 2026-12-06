// The short-lived lights of the weather itself: lightning (kit/03-METHOD.md, One sky, one light: light the weather
// makes is entered in light() so that everything else receives it; kit/spec/MOTION.md 3.8 and 2.1).
//
// A flash is one running event of the frame (`lightning.glow` or `lightning.strike`, the runtime's, timed by the one
// seeded timetable of the screen: src/motion/events.ts). This file turns it into light: where it stands inside the
// cloud, its colour, and its strength at the frame's instant: 2 or 3 strokes at 100%, 70% and 45%, each full on the
// frame it begins and gone 0.1 s later, then an afterglow that fades over one beat. It is a formula of the frame, the
// seed and the event's own start alone: no clock, nothing kept from one frame to the next.
//
// The pipeline enters the lights in light() at the frame's start, at the head of the stated order (./near.ts), so the
// vapour, the glass's lines, the sea and the rain receive them through light() and from nowhere else. With no event
// running there is no light and nothing is entered: such a frame is drawn as it was.
import type { WorldEvent, WorldFrame } from '../../core/frame';
import { hashSeed, hashToUnit } from '../../core/random';
import type { NearLight } from './bodies';

/**
 * The lightning's numbers.
 * - `strokes`: each stroke's share of the full light, in order (MOTION 3.8); a flash has `least` of them or all, by
 *   the seed; `apartS`: the least and the most between two strokes, shown seconds (the planner's ruling for M10: 0.10
 *   to 0.12 s, a flash inside 0.35 s); `fadeS`: a stroke is full on the frame it begins and gone this long after.
 * - `afterglow`: its share of the full light as the last stroke ends, and the beats it fades over. A starting number.
 * - `heart`: the spot the cloud lights from (the glow, and a strike's glow first). `at`: its middle, shares of the
 *   body's width (across, toward the eye) and height (up) from the body's middle, read on the picture (Showcase
 *   Thunderstorm: the white heart stands a little under and right of the body's middle); `spread`: how far a flash's
 *   own seeded spot may stand from it, the same shares; `radius`: the ball's radius, a share of the width.
 * - `foot`: a strike's second light, where its channel meets the water: across as the heart, at `up` metres over
 *   the water; its radius a share of the width; its share of the heart's colour.
 * - `rgb`: the full light's linear colour at the ball's surface, before exposure, fit at the sun height `fitSunDeg`
 *   (deep night). The channel is blue white and the picture's heart violet white. At another sun height it is given
 *   so that light times exposure stays what it was fit at, `most` times at the most. Starting numbers, by eye.
 */
export const LIGHTNING = {
  glow: 'lightning.glow',
  strike: 'lightning.strike',
  strokes: [1, 0.7, 0.45] as readonly number[],
  least: 2,
  apartS: [0.1, 0.12] as const,
  fadeS: 0.1,
  afterglow: { share: 0.12, beats: 1 },
  heart: { at: [0.02, -0.06, 0] as const, spread: [0.1, 0.06, 0.04] as const, radius: 0.09 },
  foot: { upM: 0.02, radius: 0.03, share: 0.6 },
  rgb: [2.1, 1.75, 2.8] as const,
  fitSunDeg: -18,
  most: 4,
} as const;

/** One stroke of a flash: when it begins, shown seconds after the event's start, and its share of the full light. */
export interface Stroke { atS: number; share: number }

/** The strokes of the flash that starts at `startBars`: 2 or 3 by the seed, 0.10 to 0.12 s apart. The same start and seed give the same strokes. */
export function strokesOf(seed: number, name: string, startBars: number): Stroke[] {
  const own = hashSeed(seed, `${name}:strokes`), key = Math.round(startBars * 1024);
  const all = LIGHTNING.strokes.length, count = LIGHTNING.least + Math.floor(hashToUnit(own, key, 0) * (all - LIGHTNING.least + 1));
  const strokes: Stroke[] = [];
  let atS = 0;
  for (let k = 0; k < Math.min(all, count); k++) {
    if (k > 0) atS += LIGHTNING.apartS[0] + (LIGHTNING.apartS[1] - LIGHTNING.apartS[0]) * hashToUnit(own, key, k);
    strokes.push({ atS, share: LIGHTNING.strokes[k] });
  }
  return strokes;
}

/** The flash's share of the full light, `sinceS` shown seconds after its start: its strokes, then the afterglow over `afterS`. 0 before it and after it. */
export function flashShare(strokes: readonly Stroke[], sinceS: number, afterS: number): number {
  if (sinceS < 0 || strokes.length === 0) return 0;
  let share = 0;
  for (const stroke of strokes) {
    const d = sinceS - stroke.atS;
    if (d >= 0 && d < LIGHTNING.fadeS) share = Math.max(share, stroke.share * (1 - d / LIGHTNING.fadeS));
  }
  const first = strokes[0], last = strokes[strokes.length - 1];
  // The afterglow rises with the first stroke and fades from the last stroke's end, by a square (fast at first).
  const glowS = sinceS - (last.atS + LIGHTNING.fadeS);
  const after = sinceS < first.atS ? 0 : glowS <= 0 ? 1 : Math.max(0, 1 - glowS / Math.max(afterS, 1e-6));
  return Math.max(share, LIGHTNING.afterglow.share * after * after);
}

/** One flash of a frame: the event it is, its share of the full light now, how long it has run, its strokes, and its seeded spot (shares of the heart's spread, -1 to 1). */
export interface Flash { name: string; share: number; sinceS: number; strokes: Stroke[]; spot: [number, number, number]; startBars: number }

/** The frame's flashes, from its running events. `beatS`: a beat in shown seconds. None where no event of lightning runs. */
export function flashesOf(frame: Pick<WorldFrame, 'events' | 'motionBars'>, seed: number, beatsPerBar: number, beatS: number): Flash[] {
  const flashes: Flash[] = [];
  for (const event of (frame.events ?? []) as readonly WorldEvent[]) {
    if ((event.name !== LIGHTNING.glow && event.name !== LIGHTNING.strike) || event.waiting) continue;
    const sinceS = (frame.motionBars - event.startBars) * beatsPerBar * beatS;
    const strokes = strokesOf(seed, event.name, event.startBars);
    const share = flashShare(strokes, sinceS, LIGHTNING.afterglow.beats * beatS) * Math.max(0, event.strength);
    const own = hashSeed(seed, `${event.name}:spot`), key = Math.round(event.startBars * 1024);
    flashes.push({ name: event.name, share, sinceS, strokes, startBars: event.startBars, spot: [hashToUnit(own, key, 0) * 2 - 1, hashToUnit(own, key, 1) * 2 - 1, hashToUnit(own, key, 2) * 2 - 1] });
  }
  return flashes;
}

/** Where the cloud stands, for its lights: its body's middle in the world, its width and height, and the water's height. Metres. */
export interface FlashBody { middle: readonly [number, number, number]; widthM: number; heightM: number; waterY: number }

/**
 * The frame's lightning as light() takes it: the heart's ball for each flash that gives light now, and for a strike
 * its foot's. `exposureShare`: what the hour's exposure leaves of the fitted light (`lightningShare`). The list is
 * empty where no flash gives light, and then nothing is entered.
 */
export function lightningLights(flashes: readonly Flash[], body: FlashBody, exposureShare = 1): NearLight[] {
  const lights: NearLight[] = [], h = LIGHTNING.heart, f = LIGHTNING.foot;
  for (const flash of flashes) {
    const k = flash.share * exposureShare;
    if (k <= 0) continue;
    const x = body.middle[0] + (h.at[0] + h.spread[0] * flash.spot[0]) * body.widthM;
    const y = body.middle[1] + (h.at[1] + h.spread[1] * flash.spot[1]) * body.heightM;
    const z = body.middle[2] + (h.at[2] + h.spread[2] * flash.spot[2]) * body.widthM;
    lights.push({ centreM: [x, y, z], radiusM: h.radius * body.widthM, colour: [LIGHTNING.rgb[0] * k, LIGHTNING.rgb[1] * k, LIGHTNING.rgb[2] * k] });
    if (flash.name === LIGHTNING.strike) lights.push({ centreM: [x, body.waterY + f.upM, z], radiusM: f.radius * body.widthM, colour: [LIGHTNING.rgb[0] * k * f.share, LIGHTNING.rgb[1] * k * f.share, LIGHTNING.rgb[2] * k * f.share] });
  }
  return lights;
}

/** The share of its fitted light the lightning shows at a sun height, by the exposure at the fit's height over the exposure now (`exposureOf`, the sky's): never more than `most`. */
export function lightningShare(exposureAtFit: number, exposureNow: number): number {
  return Math.min(LIGHTNING.most, exposureAtFit / Math.max(exposureNow, 1e-9));
}
