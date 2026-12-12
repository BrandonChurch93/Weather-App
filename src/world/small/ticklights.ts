// THE POINTS OF LIGHT ROUND THE RING'S MARKS (settings: TICK_LIGHTS; kit/spec/MOTION.md 6.1 and 6.3, Ambient). A first form, Dec 12, 2026, by the
// small things' builder: lights inside the stage's one body of hair marks, sliding from mark to mark once round the ring a loop. Pure: the stage's
// drawer of the marks (src/world/stage/index.ts) is handed the list for each draw; the marks themselves are read and never written.

import type { GlassInnerLight } from '../glass/dress';
import { byNight, ownShareOf } from './ownlight';
import { TICK_LIGHTS } from './settings';

/** A staged mark as far as it is read here: its place, its length (the box's second number) and the bearing it stands at round the ring (`deg`). */
export interface TickMark { at: { position: readonly number[] }; box: readonly number[]; values: Readonly<Record<string, unknown>> }

const FULL_TURN_DEG = 360;

/** The bearing point `point` stands at round the ring at `loop` of the loop, degrees from the top the way a clock's hand goes: once round a loop. */
export function tickLightDeg(point: number, loop: number): number {
  const turn = loop + point / TICK_LIGHTS.points;
  return (turn - Math.floor(turn)) * FULL_TURN_DEG;
}

/**
 * The marks' lights for a draw, in the marks' own space (about the middle mark's place, as the stage's one mesh is made): `marks` the page's
 * marks as they are drawn, `loop` the loop's share, `sunDeg` the sun's height. A point stands on the line from the mark behind it to the mark
 * ahead of it, so it runs on the marks' own outline however the ring is drawn. No marks, or marks with no bearings: no lights.
 */
export function tickLights(marks: readonly TickMark[], loop: number, sunDeg: unknown = null): GlassInnerLight[] {
  const round = marks.filter((mark) => typeof mark.values.deg === 'number').sort((a, b) => (a.values.deg as number) - (b.values.deg as number));
  if (round.length < 2) return [];
  const T = TICK_LIGHTS, middle = marks[marks.length >> 1].at.position, short = Math.min(...round.map((mark) => mark.box[1]));
  const amount = T.amount * ownShareOf(sunDeg) * (1 - byNight(sunDeg) * (1 - T.night)), lights: GlassInnerLight[] = [];
  for (let point = 0; point < T.points; point += 1) {
    const deg = tickLightDeg(point, loop);
    let k = round.findIndex((mark) => (mark.values.deg as number) > deg);
    if (k < 0) k = 0; // past the last mark: between it and the first, across the top
    const ahead = round[k], behind = round[(k + round.length - 1) % round.length];
    const from = (behind.values.deg as number) - (k === 0 && deg < (behind.values.deg as number) ? FULL_TURN_DEG : 0), to = (ahead.values.deg as number) + (k === 0 && deg >= (behind.values.deg as number) ? FULL_TURN_DEG : 0);
    const t = to > from ? (deg - from) / (to - from) : 0, a = behind.at.position, b = ahead.at.position;
    lights.push({ at: [a[0] + (b[0] - a[0]) * t - middle[0], a[1] + (b[1] - a[1]) * t - middle[1], 0], radiusM: short * T.radius, amount });
  }
  return lights;
}
