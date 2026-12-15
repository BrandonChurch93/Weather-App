// PRESSURE'S HUB (approved 06 Pressure: the ribbed glass disc at the needle's foot, in the middle of the ring). A SECOND FORM
// (Dec 13, 2026; the lead's D1052 item 3 and D1067 item 5): one closed body turned from a profile (./geometry.ts, `turned`),
// a flat round disc whose FRONT face carries rings of ribs about a stepped boss and whose back is flat past its boss, laid in
// the ring's plane and turned about the upright as the ring is (`ringBody`). It is drawn as the page's one body by the marks'
// drawer (./index.ts, `createMarksDrawer`), in the ring's dress with the hub's own words over it (`HUB.dress`).

import type { GlassMesh } from '../glass/dress';
import { turned, type ProfilePoint } from './geometry';

/**
 * The hub's make. `ribs`: the rings of ribs on the front face; `ribDeep`, a rib's height as a share of the disc's
 * thickness; `ribSteps`, the points of the profile across one rib. `boss`: the round boss in the middle of a face, its
 * radius as a share of the disc's, its height as a share of the disc's thickness and its points; `shoulder`, the share
 * of its radius that rounds down to the face; `button`, a smaller boss on it (its radius a share of the boss's, its
 * height a share of the boss's). `edgeShare`: the rounding of the rim as a share of the thickness. `sides`: the faces
 * round it. `dress`: the words the hub wears over the ring's dress (the glass's own words, no text of the stage's):
 * the bright lines' amount and their power, the sheen, ONE pale line colour on the side toward the sun and on the
 * side turned from it, the leaving ray landed a metre on (`reachM`) and no colour of the glass's own (`absorbPerM`).
 * LAB TRIALS K83 TO K85, Dec 15, 2026 (Desktop and iPhone at 1 to 1 beside approved 06): at `rim` 2.4 with the sheen
 * the hub is a pale white plate; at 1.2 it is still a plate; at 0.7 with no sheen, the reach and no colour the disc is
 * clear with thin rings and a bright band across it, the nearest of the three to the picture. Thin lines by `rimThin`
 * 2.5 broke the rings into dots with dark wedges.
 * READ BY EYE on approved 06 at 1 to 1 on three sizes: 12 to 15 fine pale rings between the boss and a plain band at
 * the rim, the boss about a fifth of the disc with a smaller round on it.
 * MEASURED BY CELLS, Dec 13, 2026 (the Pressure page at rest, Desktop and iPhone at 1 to 1 and at 4x):
 * - the rings a visitor sees are the FRONT face's alone (front flat and back ribbed: no ring is seen), so the back
 *   carries none and the body is 9,504 triangles where the first form's was 9,984;
 * - at `ribDeep` 0.3 and under the bright line is thinner than a pixel and breaks into dots at the left and right;
 *   at 0.5 it is a band all round. The faces round it (128 against 64), the sheen (0 against 4) and the two faces
 *   together (back flat) each changed nothing in the dots;
 * - five points a rib bring the dots back; six hold.
 * LACKS, by eye beside the picture: the rings break into dots at the left and right; a dark crescent stands on the
 * upper rim; the disc is seen face on where the picture's is turned and shows its thickness; the boss reads a white C.
 */
export const HUB = {
  ribs: 13, ribDeep: 0.5, ribSteps: 6,
  boss: { radius: 0.22, high: 0.7, steps: 8, shoulder: 0.3, button: { radius: 0.42, high: 0.6 } },
  edgeShare: 0.5, edgeSteps: 5, sides: 48,
  dress: { rim: 0.7, rimThin: 1.15, sheen: 0, reachM: 1, absorbPerM: [0, 0, 0], rimTint: [1.25, 1.1, 1.05], rimFar: { rgb: [1.25, 1.1, 1.05], share: 1 } },
} as const;

/** The profile of half the hub's face from the middle outward: the boss, then the ribs, heights over the flat face. */
function faceRise(share: number, thickM: number): number {
  // The boss is stepped: a round plate with a rounded shoulder and a smaller button on it.
  const tier = (u: number): number => (u < 1 - HUB.boss.shoulder ? 1 : Math.cos(((Math.PI / 2) * (u - (1 - HUB.boss.shoulder))) / HUB.boss.shoulder) ** 0.5);
  if (share < HUB.boss.radius) { const u = share / HUB.boss.radius; return thickM * HUB.boss.high * (tier(u) + (u < HUB.boss.button.radius ? HUB.boss.button.high * tier(u / HUB.boss.button.radius) : 0)); }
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
  // The back face: its boss, then flat to the rim (no ring of the back's is seen: `HUB`).
  for (let k = 0; k < HUB.boss.steps; k += 1) profile.push([flat * shares[k], -half - faceRise(shares[k], deep)]);
  profile.push([flat, -half]);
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
