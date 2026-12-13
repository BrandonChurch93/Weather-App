// THE POINTS OF LIGHT ALONG THE SUN'S ARCH (settings: ARCH_LIGHTS; kit/spec/MOTION.md 6.4, Ambient). A first form, Dec 12, 2026, by the small things'
// builder: lights inside the stage's one body of the arch, running along its tick marks outward from the sun both ways, once a loop. Pure: the
// stage's drawer of the arch (src/world/stage/index.ts) is handed the list for each draw; the arch and its marks are read and never written.

import type { GlassInnerLight } from '../glass/dress';
import { byNight, ownShareOf } from './ownlight';
import { ARCH_LIGHTS } from './settings';

/** A staged thing of the arch as far as it is read here: its place, its turn in the arch's plane, its box (a mark's second number is its length) and its values (a mark carries `tick`). */
export interface ArchThing { at: { position: readonly number[]; rotation: readonly number[] }; box: readonly number[]; values: Readonly<Record<string, unknown>> }

const smooth = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** The arch's tick marks in their order along the arch, from the left foot over the top to the right foot: by the bearing each stands at, and on a leg (all at one bearing) by height. */
export function archTicks<T extends ArchThing>(all: readonly T[]): T[] {
  const deg = (mark: T): number => -mark.at.rotation[2];
  return all.filter((one) => typeof one.values.tick === 'number').sort((a, b) => deg(a) - deg(b) || (deg(a) < 0 ? a.at.position[1] - b.at.position[1] : b.at.position[1] - a.at.position[1]));
}

/** Where the sun stands along the marks' line, in marks from the first (a whole number: at a mark; between two: on the line from one to the next): the place on that line nearest it, so the sun's small hover moves it smoothly and never by a jump from mark to mark. */
export function archSunAt(ticks: readonly ArchThing[], sun: readonly number[]): number {
  let from = 0, least = Infinity;
  for (let k = 0; k < ticks.length - 1; k += 1) {
    const a = ticks[k].at.position, b = ticks[k + 1].at.position, dx = b[0] - a[0], dy = b[1] - a[1], long = dx * dx + dy * dy;
    const t = long > 0 ? Math.min(1, Math.max(0, ((sun[0] - a[0]) * dx + (sun[1] - a[1]) * dy) / long)) : 0;
    const far = Math.hypot(a[0] + dx * t - sun[0], a[1] + dy * t - sun[1]);
    if (far < least) { least = far; from = k + t; }
  }
  return from;
}

/** Where point `point` of `each` stands on its way from the sun to a foot at `loop` of the loop, 0 to 1: once a loop. */
export function archLightShare(point: number, each: number, loop: number): number {
  const at = loop + point / each;
  return at - Math.floor(at);
}

/**
 * The arch's lights for a draw, in the arch's own space (about the middle object's place, as the stage's one mesh is made): `all` the arch's
 * staged things as they are drawn, `sun` where the sun stands on the arch (none, by night: the points start at the left foot, where it will rise), `loop` the loop's share, `sunDeg` the sun's height.
 */
export function archLights(all: readonly ArchThing[], sun: readonly number[] | null | undefined, loop: number, reduced = false, sunDeg: unknown = null): GlassInnerLight[] {
  const ticks = archTicks(all);
  if (ticks.length < 2) return [];
  const A = ARCH_LIGHTS, origin = all[all.length >> 1].at.position, each = reduced ? A.reduced : A.each;
  // No sun on the arch (night): it rests under the water at the foot it will rise from, the first mark's, and the points go from there over the whole arch.
  const from = sun ? archSunAt(ticks, sun) : 0;
  const short = Math.min(...ticks.map((mark) => mark.box[1]));
  const whole = A.amount * ownShareOf(sunDeg) * (1 - byNight(sunDeg) * (1 - A.night)), lights: GlassInnerLight[] = [];
  for (const to of [0, ticks.length - 1]) {
    if (Math.abs(to - from) < 1e-9) continue; // the sun stands over a foot: nothing to run along on that side
    for (let point = 0; point < each; point += 1) {
      const s = archLightShare(point, each, loop), at = from + (to - from) * s, k = Math.min(ticks.length - 2, Math.floor(at)), t = at - k;
      const a = ticks[k].at.position, b = ticks[k + 1].at.position;
      lights.push({ at: [a[0] + (b[0] - a[0]) * t - origin[0], a[1] + (b[1] - a[1]) * t - origin[1], 0], radiusM: short * A.radius, amount: whole * smooth(s / A.ends) * smooth((1 - s) / A.ends) });
    }
  }
  return lights;
}

/**
 * THE SUN'S GLOW BY NIGHT (settings: ARCH_LIGHTS.glow; MOTION 6.4: outside sunrise to sunset the sun rests just under the water at a foot "as a glow beneath the surface"): one
 * standing light in the leg's glass at the water line (`waterY`, the world's height of the resting water) under the first mark, the foot the sun will rise from, rising and
 * falling by `breath` once a loop. None while a sun stands on the arch.
 */
export function archGlow(all: readonly ArchThing[], sun: readonly number[] | null | undefined, loop: number, sunDeg: unknown = null, waterY = 0): GlassInnerLight[] {
  const ticks = archTicks(all);
  if (sun || ticks.length < 2) return [];
  const G = ARCH_LIGHTS.glow, origin = all[all.length >> 1].at.position, short = Math.min(...ticks.map((mark) => mark.box[1]));
  // The leg the first mark stands by: of the arch's pieces (the things that are no mark) on the first mark's side, the lowest; its middle line is where the glow stands.
  const first = ticks[0].at.position, side = Math.sign(first[0] - origin[0]) || -1;
  const legs = all.filter((one) => typeof one.values.tick !== 'number' && Math.sign(one.at.position[0] - origin[0]) === side).sort((a, b) => a.at.position[1] - b.at.position[1]);
  const x = legs.length ? legs[0].at.position[0] : first[0];
  return [{ at: [x - origin[0], waterY - origin[1], 0], radiusM: short * G.radius, amount: G.amount * ownShareOf(sunDeg) * (1 + G.breath * Math.sin(Math.PI * 2 * loop)) }];
}

/** All the arch's lights of its own for a draw: by night the glow at the foot first, then the running points (never more than the glass's most). */
export function archInner(all: readonly ArchThing[], sun: readonly number[] | null | undefined, loop: number, reduced = false, sunDeg: unknown = null): GlassInnerLight[] {
  return [...archGlow(all, sun, loop, sunDeg), ...archLights(all, sun, loop, reduced, sunDeg)];
}
