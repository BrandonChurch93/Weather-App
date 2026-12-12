// THE WIND'S NEW HOUR IN 2 BEATS (settings: WIND_HOUR in ../instruments.settings.ts; kit/spec/MOTION.md 6.1, Numbers and data: "A new hour's values are
// reached in 2 beats"). A first form of the small things' builder, Dec 12, 2026, DECIDED BY THAT BUILDER. Pure: the runtime (src/capture/drawn.ts), which
// alone knows one frame from the last, holds the heading last seen and turns the arrow and the figure from the old heading to the new the shorter way.

import type { WorldObject } from '../../core/frame';
import { BEATS_PER_BAR } from '../../core/settings';
import { WIND_HOUR } from '../instruments.settings';

const RAD = Math.PI / 180;
/** The ids of the Wind page's arrow (its shaft, its head) and of its figure of streams (./index.ts). */
export const ARROW_ID = 'wind.arrow';
export const ARROW_HEAD_ID = 'wind.arrow.head';
export const FIGURE_ID = 'wind.figure';

/** What the runtime holds from frame to frame: `deg`, the heading last seen; `fromDeg`, where the arrow stood when the heading last changed; `atBars`, when that was, or null while no change is told. */
export interface WindHeld { deg: number; fromDeg: number; atBars: number | null }

/** The shorter way from `from` to `to`, degrees: more than -180 and no more than 180. */
export const shorterWay = (from: number, to: number): number => { const way = (((to - from) % 360) + 540) % 360 - 180; return way === -180 ? 180 : way; };

/** The heading the frame's arrow is said by (its value `towardDeg`: no swing in it), or null where the frame has no arrow or the arrow no heading. */
export function windTowardDeg(objects: readonly WorldObject[]): number | null {
  const arrow = objects.find((one) => one.id === ARROW_ID);
  return arrow && typeof arrow.values.towardDeg === 'number' ? arrow.values.towardDeg : null;
}

/**
 * What is held after a frame whose arrow's heading is `towardDeg` (null: no arrow, so nothing is held). The first sight of an arrow tells no change. A
 * heading `least` degrees or more from the one held tells a change at `motionBars`, from where the arrow is drawn now (in the middle of an earlier
 * change: from there, so it never jumps). `quiet` (a move runs, reduced motion, a still): the new heading is taken and no change told.
 */
export function windHeld(held: WindHeld | null, towardDeg: number | null, motionBars: number, quiet: boolean): WindHeld | null {
  if (towardDeg === null) return null;
  if (held === null || quiet) return { deg: towardDeg, fromDeg: towardDeg, atBars: null };
  if (Math.abs(shorterWay(held.deg, towardDeg)) < WIND_HOUR.least) return held.deg === towardDeg ? held : { ...held, deg: towardDeg };
  return { deg: towardDeg, fromDeg: held.deg + windTurnDeg(held, motionBars), atBars: motionBars };
}

/**
 * The arrow's turn off its NEW heading at `motionBars` in a change held (degrees, east of the heading positive): on the frame of the change it stands
 * where it stood, and it goes the shorter way to the new heading, slow off and slow in, reaching it `beats` later with no pass beyond it. No change
 * held, or one over: 0.
 */
export function windTurnDeg(held: WindHeld | null, motionBars: number): number {
  if (held === null || held.atBars === null) return 0;
  const since = (motionBars - held.atBars) * BEATS_PER_BAR;
  if (!(since >= 0) || since >= WIND_HOUR.beats) return 0;
  return -shorterWay(held.fromDeg, held.deg) * 0.5 * (1 + Math.cos(Math.PI * (since / WIND_HOUR.beats)));
}

/**
 * The frame's objects with the arrow and the figure turned `more` degrees about the hub (east of the heading positive). The arrow's shaft and head are
 * turned about the hub, which stands half a head's length on from the shaft's middle along the arrow (./index.ts, `along`); the figure, which stands
 * about the hub, is turned where it stands. The values they carry stay the heading; `hourDeg` says the turn. 0, or no arrow: the objects themselves.
 */
export function windTurned(objects: readonly WorldObject[], more: number): readonly WorldObject[] {
  const shaft = objects.find((one) => one.id === ARROW_ID), head = objects.find((one) => one.id === ARROW_HEAD_ID);
  if (more === 0 || !shaft || !head) return objects;
  const drawn = -shaft.at.rotation[2], next = drawn + more, back = head.box[1] / 2;
  const hubX = shaft.at.position[0] + Math.sin(drawn * RAD) * back, hubY = shaft.at.position[1] + Math.cos(drawn * RAD) * back;
  const about = (one: WorldObject): WorldObject => {
    const [x, y, z] = one.at.position, [rx, ry] = one.at.rotation, far = Math.hypot(x - hubX, y - hubY) * (Math.sin(drawn * RAD) * (x - hubX) + Math.cos(drawn * RAD) * (y - hubY) < 0 ? -1 : 1);
    return { ...one, at: { ...one.at, position: [hubX + Math.sin(next * RAD) * far, hubY + Math.cos(next * RAD) * far, z], rotation: [rx, ry, -next] }, values: { ...one.values, hourDeg: more } };
  };
  return objects.map((one) => {
    if (one.id === ARROW_ID || one.id === ARROW_HEAD_ID) return about(one);
    if (one.id === FIGURE_ID) { const [rx, ry, rz] = one.at.rotation; return { ...one, at: { ...one.at, rotation: [rx, ry, rz - more] }, values: { ...one.values, hourDeg: more } }; }
    return one;
  });
}
