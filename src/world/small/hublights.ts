// THE RINGS OF LIGHT ON PRESSURE'S HUB (settings: HUB_RINGS; kit/spec/MOTION.md 6.3, Supporting). A first form, Dec 12, 2026, by the small things'
// builder: one ring of light inside the stage's ribbed disc, travelling outward when the pressure rises, inward when it falls, standing and swelling
// when it is steady. Pure: the stage's drawer of the hub (src/world/stage/index.ts) is handed the list for each draw; the disc is never written.

import type { GlassInnerLight } from '../glass/dress';
import { GLASS } from '../glass/settings';
import { byNight, ownShareOf } from './ownlight';
import { HUB_RINGS } from './settings';

const smooth = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** Two soft ends laid this many soft radii short of a corner add up to one whole light there, not two. */
const CORNER_SHORT = 0.83;

/** The ring for a draw: `at` its radius as a share of the disc's and `light` the share of its light, by the way the pressure goes (1 rising, -1 falling, else steady) at `loop` of the loop. With reduced motion it swells in place whatever the way. */
export function hubRing(way: unknown, loop: number, reduced = false): { at: number; light: number } {
  const H = HUB_RINGS, turn = 2 * Math.PI * loop;
  if (reduced || (way !== 1 && way !== -1)) return { at: H.stand * (1 + H.breathe * Math.sin(turn)), light: 1 - H.swell * 0.5 * (1 - Math.sin(turn)) };
  const run = H.rings * loop, s = run - Math.floor(run), along = way === 1 ? s : 1 - s;
  return { at: H.from + (H.to - H.from) * along, light: smooth(s / H.ends) * smooth((1 - s) / H.ends) };
}

/**
 * The hub's lights for a draw, in the hub's own space (about the middle of its box `[wide, high, deep]`: a disc `high` across, turned about the
 * upright until it is `wide` wide, as the stage makes it): the ring's eight sides, each a band along the ring, and `sunDeg` the sun's height.
 * None while the ring is not `shown` (settings: HUB_RINGS.shown, the lead's ruling of Dec 12, 2026).
 */
export function hubLights(box: readonly number[], way: unknown, loop: number, reduced = false, sunDeg: unknown = null, shown: boolean = HUB_RINGS.shown): GlassInnerLight[] {
  if (!shown) return [];
  const H = HUB_RINGS, [wide, high] = box, R = high / 2, squash = high > 0 ? wide / high : 1, sides = GLASS.innerMost;
  const ring = hubRing(way, loop, reduced), r = ring.at * R, soft = H.radius * R;
  const amount = H.amount * ring.light * ownShareOf(sunDeg) * (1 - byNight(sunDeg) * (1 - H.night));
  const half = Math.max(0, r * Math.tan(Math.PI / sides) - CORNER_SHORT * soft), lights: GlassInnerLight[] = [];
  for (let side = 0; side < sides; side += 1) {
    const a = (2 * Math.PI * (side + 0.5)) / sides, c = Math.cos(a), s = Math.sin(a);
    lights.push({ at: [r * c * squash, r * s, 0], along: [-s * half * squash, c * half, 0], radiusM: soft, amount });
  }
  return lights;
}
