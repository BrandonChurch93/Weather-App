// PRESSURE ALIVE (kit/spec/MOTION.md 6.3). Lines of the small things' builder, Dec 12, 2026. Pure: the needle's quiver about its mark (settings:
// NEEDLE_QUIVER in ../instruments.settings.ts), by which the Pressure scene turns the needle's box, and the way the pressure is going, which the
// scene hands the hub for the rings of light on its ribs (src/world/small/hublights.ts).

import { BEATS_PER_BAR } from '../../core/settings';
import { TREND_STEP_INHG } from '../../data/units';
import type { WorldArrival, WorldObject } from '../../core/frame';
import { NEEDLE_FADE, NEEDLE_QUIVER, NEEDLE_TAP } from '../instruments.settings';

const HUNDRED = 100;
const RAD = Math.PI / 180;
/** The needle's id on the Pressure page (./index.ts). */
export const NEEDLE_ID = 'pressure.needle';

/** The needle's turn off its mark at `motionBars`, degrees (to the right positive): a whole quiver every `beats` beats, so a whole count a loop and a mean of nothing; 0 with reduced motion. */
export function needleQuiverDeg(motionBars: number, reduced = false): number {
  return reduced ? 0 : NEEDLE_QUIVER.deg * Math.sin((2 * Math.PI * motionBars * BEATS_PER_BAR) / NEEDLE_QUIVER.beats);
}

/** The way the pressure is going by its change over the past 3 hours, inches (R20's word, by the same rule: the change in whole hundredths against the step): 1 rising, -1 falling, 0 steady or not told. */
export function trendWay(changeInHg: unknown): -1 | 0 | 1 {
  if (typeof changeInHg !== 'number' || !Number.isFinite(changeInHg)) return 0;
  const count = Math.round(changeInHg * HUNDRED), step = Math.round(TREND_STEP_INHG * HUNDRED);
  return count >= step ? 1 : count <= -step ? -1 : 0;
}

/**
 * The needle's tap (settings: NEEDLE_TAP), degrees past its mark, `sinceBeats` after the page arrived: 0 on the frame of arrival, `deg` at the share `out`
 * of its length, 0 again at its end and after, with no step at either end and no second swing ("settles back once"). Null, a time before the arrival and
 * reduced motion: 0.
 */
export function needleTapDeg(sinceBeats: number | null, reduced = false): number {
  if (reduced || sinceBeats === null || !(sinceBeats > 0) || sinceBeats >= NEEDLE_TAP.beats) return 0;
  const share = sinceBeats / NEEDLE_TAP.beats;
  // Out: a quarter turn of a sine, quick off the mark. Home: half a cosine, slow into the mark.
  if (share <= NEEDLE_TAP.out) return NEEDLE_TAP.deg * Math.sin((Math.PI / 2) * (share / NEEDLE_TAP.out));
  return NEEDLE_TAP.deg * 0.5 * (1 + Math.cos(Math.PI * ((share - NEEDLE_TAP.out) / (1 - NEEDLE_TAP.out))));
}

/**
 * The frame's objects with the needle turned `tapDeg` more about its foot, away from straight up (a needle that stands right of up goes on to the right;
 * one straight up or left of up goes on to the left, so the tap is seen against the mark LOW to HIGH either way). The needle's box is turned about the
 * ring's middle, where its foot stands (./index.ts, `radial`), so the foot stays and the middle goes round it. 0: the objects themselves. The value `deg`
 * stays the mark; `tapDeg` says the tap. For the runtime (src/capture/drawn.ts), which alone knows when the page arrived.
 */
export function needleTapped(objects: readonly WorldObject[], tapDeg: number): readonly WorldObject[] {
  const mark = needleMarkDeg(objects);
  return mark === null ? objects : needleTurned(objects, (mark > 0 ? 1 : -1) * tapDeg);
}

/** The mark the frame's needle is said by (its value `deg`, the formula's angle: no quiver, no tap in it), or null where the frame has no needle. */
export function needleMarkDeg(objects: readonly WorldObject[]): number | null {
  const needle = objects.find((one) => one.id === NEEDLE_ID);
  return needle && typeof needle.values.deg === 'number' ? needle.values.deg : null;
}

/** The frame's objects with the needle turned `more` degrees about its foot (to the right positive), as `needleTapped` says; 0: the objects themselves. */
export function needleTurned(objects: readonly WorldObject[], more: number): readonly WorldObject[] {
  if (more === 0 || !objects.some((one) => one.id === NEEDLE_ID)) return objects;
  return objects.map((one) => {
    if (one.id !== NEEDLE_ID) return one;
    const [x, y, z] = one.at.position, [rx, ry, rz] = one.at.rotation;
    const drawn = -rz, half = one.box[1] / 2;
    const footX = x - Math.sin(drawn * RAD) * half, footY = y - Math.cos(drawn * RAD) * half, next = drawn + more;
    return { ...one, at: { ...one.at, position: [footX + Math.sin(next * RAD) * half, footY + Math.cos(next * RAD) * half, z], rotation: [rx, ry, -next] }, values: { ...one.values, tapDeg: more } };
  });
}

/**
 * THE TAP WHEN THE READING CHANGES ON THE PAGE (kit/spec/MOTION.md 6.3: "each time the reading changes (new data, or a new time shown) ...; 2 beats; the
 * needle passes its new mark by 3 degrees and settles back once"). A first form of the small things' builder, Dec 12, 2026, DECIDED BY THAT BUILDER.
 * What the runtime holds from frame to frame: `deg`, the mark last seen; `fromDeg`, where the needle stood when the mark last changed; `atBars`, when
 * that was, or null while no change is told.
 */
export interface NeedleHeld { deg: number; fromDeg: number; atBars: number | null; going?: readonly NeedleGoing[] }
/** With reduced motion: a needle still on the dial when the mark last changed, at its mark `deg`, seen by `seen` (0 to 1) on that frame. */
export interface NeedleGoing { deg: number; seen: number }

/**
 * What is held after a frame whose needle's mark is `markDeg` (null: no needle, so nothing is held). The first sight of a needle tells no change (the
 * arrival's tap is its own). A mark `least` degrees or more from the one held tells a change at `motionBars`, from where the needle is drawn now (in
 * the middle of an earlier change: from there, so it never jumps). `quiet` (a move runs, reduced motion, a still): the new mark is taken and no change told.
 */
export function needleHeld(held: NeedleHeld | null, markDeg: number | null, motionBars: number, quiet: boolean, reduced = false): NeedleHeld | null {
  if (markDeg === null) return null;
  if (held === null || quiet) return { deg: markDeg, fromDeg: markDeg, atBars: null };
  if (Math.abs(markDeg - held.deg) < NEEDLE_TAP.least) return held.deg === markDeg ? held : { ...held, deg: markDeg };
  // With reduced motion the needle never stands off a mark (it fades from mark to mark, `needleFaded`): the change is from the dial as it is seen now.
  if (reduced) return { deg: markDeg, fromDeg: held.deg, atBars: motionBars, going: needleSeen(held, motionBars) };
  return { deg: markDeg, fromDeg: held.deg + needleChangeDeg(held, motionBars), atBars: motionBars };
}

/**
 * With reduced motion: the needles on the dial at `motionBars` and how far each is seen, the one on the mark held first. At rest one, whole. In a fade
 * (the lead's term of Dec 12, 2026, 5:28 PM MT: "a change mid-fade starts from the present state") the coming one by the cross's `comes` and every going
 * one by what it was seen by at the change less the cross's `goes` (`needleCross`), so that a change told then begins from exactly this and nothing
 * steps. A needle seen under `NEEDLE_FADE.gone` is left out. They no longer add up to one needle: the old one holds while the new one comes (D805).
 */
export function needleSeen(held: NeedleHeld, motionBars: number): readonly NeedleGoing[] {
  const cross = needleCross(held, motionBars);
  if (cross === null) return [{ deg: held.deg, seen: 1 }];
  const going = (held.going ?? [{ deg: held.fromDeg, seen: 1 }]).map((one) => ({ deg: one.deg, seen: one.seen * (1 - cross.goes) })).filter((one) => one.seen >= NEEDLE_FADE.gone);
  return [{ deg: held.deg, seen: cross.comes }, ...going];
}

/**
 * THE UNEVEN CROSS of the fade (settings: NEEDLE_FADE, `holds`, `comes`, `quick`; the lead's ruling D805 of Dec 12, 2026, 9:20 PM MT) at `motionBars`
 * in a change held: `comes`, how far the needle on the new mark is seen (0 until the share `comes` of the beat, 1 `quick` later); `goes`, how far every
 * needle that stood on the dial at the change has gone (0 until `holds`, 1 at the beat's end). Both eased, no step at either end. Null as `needleFadeShare`.
 */
export function needleCross(held: NeedleHeld | null, motionBars: number): { comes: number; goes: number } | null {
  if (held === null || held.atBars === null) return null;
  const since = ((motionBars - held.atBars) * BEATS_PER_BAR) / NEEDLE_FADE.beats;
  if (!(since >= 0) || since >= 1) return null;
  const eased = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  return { comes: eased((since - NEEDLE_FADE.comes) / NEEDLE_FADE.quick), goes: eased((since - NEEDLE_FADE.holds) / (1 - NEEDLE_FADE.holds)) };
}

/**
 * The needle's turn off its NEW mark at `motionBars` in a change held (degrees, to the right positive): on the frame of the change it stands where it
 * stood (`fromDeg - deg`), at the share `out` of the tap's length it is `deg` degrees PAST the new mark the way it came, and at the tap's end and after
 * it is on the mark; no step at either end, one pass and one settling. No change held, or one over: 0.
 */
export function needleChangeDeg(held: NeedleHeld | null, motionBars: number): number {
  if (held === null || held.atBars === null) return 0;
  const since = (motionBars - held.atBars) * BEATS_PER_BAR;
  if (!(since >= 0) || since >= NEEDLE_TAP.beats) return 0;
  const share = since / NEEDLE_TAP.beats, start = held.fromDeg - held.deg, past = (start < 0 ? 1 : -1) * NEEDLE_TAP.deg;
  if (share <= NEEDLE_TAP.out) return start + (past - start) * Math.sin((Math.PI / 2) * (share / NEEDLE_TAP.out));
  return past * 0.5 * (1 + Math.cos(Math.PI * ((share - NEEDLE_TAP.out) / (1 - NEEDLE_TAP.out))));
}

/**
 * THE CHANGE WITH REDUCED MOTION (kit/spec/MOTION.md 6.3, Reduced motion: "`needle.tap` becomes a 1-beat fade to the new angle"; settings: NEEDLE_FADE).
 * A first form of the small things' builder, Dec 12, 2026, DECIDED BY THAT BUILDER. How far the fade of a change held has come at `motionBars`: 0 on
 * the frame of the change, 1 at its end, eased with no step at either end; null with no change held, before it, and once it is over.
 */
export function needleFadeShare(held: NeedleHeld | null, motionBars: number): number | null {
  if (held === null || held.atBars === null) return null;
  const since = (motionBars - held.atBars) * BEATS_PER_BAR;
  if (!(since >= 0) || since >= NEEDLE_FADE.beats) return null;
  const share = since / NEEDLE_FADE.beats;
  return share * share * (3 - 2 * share);
}

/** The id of a needle that goes in a fade: the needle as it stood on a mark before (./index.ts makes none; only `needleFaded` does). A second and third going at once: `.1`, `.2` after it. */
export const NEEDLE_WAS_ID = 'pressure.needle.was';

/**
 * The frame's objects in a fade at `motionBars`: the needle on its new mark, and AFTER it in the list a needle on each mark that is going
 * (`needleSeen`), each seen by its share (the uneven cross: the stronger of them is always near a whole needle), and nothing moves. Each carries the arrival the stage's rods
 * are drawn by (`way: 'fade'`, whole glass, the opacity). No needle in the frame, or no fade running: the objects themselves.
 */
export function needleFaded(objects: readonly WorldObject[], held: NeedleHeld, motionBars: number): readonly WorldObject[] {
  const now = objects.find((one) => one.id === NEEDLE_ID), share = needleFadeShare(held, motionBars);
  if (!now || share === null) return objects;
  const [coming, ...going] = needleSeen(held, motionBars);
  const fade = (opacity: number): WorldArrival => ({ way: 'fade', share, vapour: 1, glass: 1, opacity, weatherBorn: false });
  const out: WorldObject[] = objects.map((one) => (one.id === NEEDLE_ID ? { ...one, arrival: fade(coming!.seen) } : one));
  going.forEach((one, at) => {
    const was = needleTurned(objects, one.deg - held.deg).find((each) => each.id === NEEDLE_ID)!;
    out.push({ ...was, id: at === 0 ? NEEDLE_WAS_ID : `${NEEDLE_WAS_ID}.${at}`, arrival: fade(one.seen), values: { ...was.values, deg: one.deg, tapDeg: 0 } });
  });
  return out;
}
