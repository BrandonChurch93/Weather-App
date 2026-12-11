// PRESSURE'S HUB (approved 06 Pressure: the ribbed glass disc at the needle's foot, in the middle of the ring). A FIRST FORM:
// one closed body turned from a profile (./geometry.ts, `turned`), a flat round disc whose two faces carry rings of ribs
// about a small boss, laid in the ring's plane and turned about the upright as the ring is (`ringBody`). It is drawn as the
// page's one body by the marks' drawer (./index.ts, `createMarksDrawer`), in the ring's own dress.

import type { GlassMesh } from '../glass/dress';
import { turned, type ProfilePoint } from './geometry';

/**
 * The hub's make. `ribs`: the rings of ribs on a face, and `ribDeep`, a rib's height as a share of the disc's thickness.
 * `boss`: the round boss in the middle of a face, its radius as a share of the disc's and its height as a share of the
 * disc's thickness. `edgeShare`: the rounding of the rim as a share of the thickness. `sides`: the faces round it.
 * READ BY EYE on approved 06 at half size: about eight rings between the boss and the rim, the boss about a seventh of the disc.
 */
export const HUB = { ribs: 8, ribDeep: 0.22, ribSteps: 4, boss: { radius: 0.14, high: 0.5, steps: 5 }, edgeShare: 0.5, edgeSteps: 5, sides: 64 } as const;

/** The profile of half the hub's face from the middle outward: the boss, then the ribs, heights over the flat face. */
function faceRise(share: number, thickM: number): number {
  if (share < HUB.boss.radius) return thickM * HUB.boss.high * Math.cos((Math.PI / 2) * (share / HUB.boss.radius)) ** 0.5;
  const along = (share - HUB.boss.radius) / (1 - HUB.boss.radius);
  return thickM * HUB.ribDeep * 0.5 * (1 - Math.cos(2 * Math.PI * HUB.ribs * along));
}

/**
 * The hub as ONE closed mesh about the middle of its box `[wide, high, deep]`: a disc `high` across and `deep` thick over its
 * flat faces, its axis toward the eye, the whole turned about the upright until the circle is as wide as the box (as the
 * ring is: the right side nearer the eye).
 */
export function hubBody(box: readonly [number, number, number]): GlassMesh {
  const [wide, high, deep] = box, R = high / 2, half = deep / 2, edge = deep * HUB.edgeShare;
  const flat = R - edge, steps = HUB.boss.steps + HUB.ribs * HUB.ribSteps;
  // One face from the middle out, as shares of the flat radius; the boss's points are closer together than the ribs'.
  const shares: number[] = [];
  for (let k = 1; k <= HUB.boss.steps; k += 1) shares.push((HUB.boss.radius * k) / HUB.boss.steps);
  for (let k = 1; k <= HUB.ribs * HUB.ribSteps; k += 1) shares.push(HUB.boss.radius + ((1 - HUB.boss.radius) * k) / (HUB.ribs * HUB.ribSteps));
  const profile: ProfilePoint[] = [[0, -half - faceRise(0, deep)]];
  for (let k = 0; k < steps; k += 1) profile.push([flat * shares[k], -half - faceRise(shares[k], deep)]);
  // The rim: a round edge from the lower face to the upper.
  for (let k = 1; k < HUB.edgeSteps; k += 1) {
    const t = (Math.PI * k) / HUB.edgeSteps;
    profile.push([flat + edge * Math.sin(t), -half * Math.cos(t)]);
  }
  for (let k = steps - 1; k >= 0; k -= 1) profile.push([flat * shares[k], half + faceRise(shares[k], deep)]);
  profile.push([0, half + faceRise(0, deep)]);
  const mesh = turned(profile, HUB.sides, half);
  // The axis from upright to toward the eye (a quarter turn about the east), then the ring's turn about the upright.
  const cos = Math.min(1, wide / high), sin = Math.sqrt(1 - cos * cos);
  for (const list of [mesh.positions, mesh.normals]) {
    for (let v = 0; v < list.length; v += 3) {
      const x = list[v], y = -list[v + 2], z = list[v + 1];
      list[v] = x * cos - z * sin; list[v + 1] = y; list[v + 2] = z * cos + x * sin;
    }
  }
  return mesh;
}
