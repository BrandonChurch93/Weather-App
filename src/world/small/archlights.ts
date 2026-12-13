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
 * THE SUN'S GLOW BY NIGHT (settings: ARCH_LIGHTS.glow; MOTION 6.4: outside sunrise to sunset the sun rests just under the water "at the nearer foot as a glow beneath the
 * surface"): a standing light in the leg's glass at the water line (`waterY`, the world's height of the resting water), rising and falling by `breath` once a loop. None while
 * a sun stands on the arch.
 * WHICH FOOT (Dec 12, 2026, DECIDED BY THE SMALL THINGS' BUILDER, ruled YES by the lead, D610, between MOTION's "nearer foot" and SCREENS' "the foot it will rise from"):
 * `riseShare`, the share of the glow that stands at the foot the sun will rise from (the first mark's, the left one); the rest stands at the other foot, where it set. Left out:
 * all of it at the rise foot, as it stood before.
 */
export function archGlow(all: readonly ArchThing[], sun: readonly number[] | null | undefined, loop: number, sunDeg: unknown = null, waterY = 0, riseShare = 1): GlassInnerLight[] {
  const ticks = archTicks(all);
  // A sun held under the water line (the stage's sunk sun by night, agent/stage-sun-sinks, told Dec 12, 2026, 4:13 PM MT) does not stand on the arch: the glow stays.
  if ((sun && !(sun[1] < waterY)) || ticks.length < 2) return [];
  const G = ARCH_LIGHTS.glow, origin = all[all.length >> 1].at.position, short = Math.min(...ticks.map((mark) => mark.box[1]));
  const whole = G.amount * ownShareOf(sunDeg) * (1 + G.breath * Math.sin(Math.PI * 2 * loop)), rise = Math.min(1, Math.max(0, riseShare));
  // The leg a foot's first mark stands by: of the arch's pieces (the things that are no mark) on that mark's side, the lowest; its middle line is where the glow stands.
  const middle = (ticks[0].at.position[0] + ticks[ticks.length - 1].at.position[0]) / 2;
  const at = (mark: ArchThing): number => {
    const side = Math.sign(mark.at.position[0] - middle) || -1;
    const legs = all.filter((one) => typeof one.values.tick !== 'number' && Math.sign(one.at.position[0] - middle) === side).sort((a, b) => a.at.position[1] - b.at.position[1]);
    return legs.length ? legs[0].at.position[0] : mark.at.position[0];
  };
  const lights: GlassInnerLight[] = [];
  for (const [mark, share] of [[ticks[0], rise], [ticks[ticks.length - 1], 1 - rise]] as const) if (share > 0) lights.push({ at: [at(mark) - origin[0], waterY - origin[1], 0], radiusM: short * G.radius, amount: whole * share });
  return lights;
}

/**
 * The share of the night's glow at the foot the sun will rise from, by where the sun stands under the horizon (`sunAzimuthDeg`: its bearing, 0 north, 90 east): 0 while it is
 * west of the line through north and south (it has set and is nearer its setting), 1 while east of it (nearer its rising), and across `ARCH_LIGHTS.glow.cross` (the sine of
 * the bearing's distance from that line, either side) it goes over smoothly, so the glow never jumps from foot to foot. The sine serves both halves of the earth: under the
 * horizon the sun crosses north in the north and south in the south. No bearing: 1 (the rise foot, as before).
 */
export function glowRiseShare(sunAzimuthDeg: unknown): number {
  if (typeof sunAzimuthDeg !== 'number' || !Number.isFinite(sunAzimuthDeg)) return 1;
  return smooth((Math.sin((sunAzimuthDeg * Math.PI) / 180) / ARCH_LIGHTS.glow.cross + 1) / 2);
}

/**
 * WHETHER THE ARCH IS LIT AT ALL (the lead's ruling of Dec 12, 2026, 5:28 PM MT, from the keeper's polar-night sheets; kit/spec/SCREENS.md, Sun: "If there is no sunset
 * or sunrise in the next 24 hours"): with no sunrise and no sunset in reach the arch's lights are off, the glow at the foot with them. Read off the staged sun
 * (src/scenes/sun/index.ts, with the stage's builder's yes of 4:28 PM MT that day): by day it carries the `share` of its day that has passed, by night it is `sunk` (1) at
 * a foot; on a polar night none is staged, and on a polar day (and before any value has come) it stands with no share and not sunk. So: lit with a share or sunk, else off.
 */
export function archLit(sun: { values: Readonly<Record<string, unknown>> } | null | undefined): boolean {
  return Boolean(sun) && (typeof sun!.values.share === 'number' || sun!.values.sunk === 1);
}

/** All the arch's lights of its own for a draw: by night the glow at the foot first, then the running points (never more than the glass's most). `lit` false (`archLit`): none. */
export function archInner(all: readonly ArchThing[], sun: readonly number[] | null | undefined, loop: number, reduced = false, sunDeg: unknown = null, sunAzimuthDeg: unknown = null, lit = true): GlassInnerLight[] {
  return lit ? [...archGlow(all, sun, loop, sunDeg, 0, glowRiseShare(sunAzimuthDeg)), ...archLights(all, sun, loop, reduced, sunDeg)] : [];
}
