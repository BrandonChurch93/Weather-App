// The glass of Hurricane (MOTION 3.20; the rows `hurricane-spiral` and `hurricane-eye`): two like arms of clear glass
// that wind out from the middle and trail to a point, and a clear ring for the eye between them, ONE mesh and one draw
// a pass. Each arm is a flat blade swept along a spiral (the small icons' own maker, `taperTube`, read and not
// changed): a point at its root, widest a little before half its way, a point at its tip; the second is the first
// turned half a turn about the eye and made a little shallower. The ring is the family's own (`ringMesh`). The glass
// is rigid: it hovers and turns as every sculpture does (the kit: "the glass stays; the cloud moves").
// First make: clear glass in the wind sculpture's dress, face on to the eye. It lacks the picture's white bands along
// the arms, its rags and its wisps in the eye (the vapour's), the dish of the arms and the bubbles in the glass.
import type { GlassDressOptions, GlassMesh } from './dress';
import { merge, ringMesh } from '../family/geometry';
import { taperTube } from '../small/geometry';

export const HURRICANE = {
  // Read on picture Hurricane at half size (the spiral's box 237 to 1135 by 60 to 647, the eye's middle 705, 372), in
  // shares of the box's width. The eye's middle from the box's; the ring's radius to its tube's middle and the tube's.
  eye: [0.021, -0.021], ring: 0.0835, tube: 0.022,
  // An arm's middle line: the turn it starts at and ends at, degrees counterclockwise from the right as the eye sees
  // it (it winds out clockwise: the upper arm from the lower left over the top to its tip at the right); its distance
  // from the eye at its root, how much farther its tip stands and the power of the way that grows by.
  from: 215, to: 7, root: 0.18, out: 0.3, power: 3.2,
  // The lower arm's height for the upper's: the picture's is the shallower (0.306 of the width under the eye against
  // 0.347 over it), and the two stand in the scene's box only so.
  lowTall: 0.88,
  // Its half width: the most, the power of the way the bell is taken at (under 1: widest before half way) and the
  // bell's own power; the least clear ground between its inner edge and the eye's middle (it never crosses the ring).
  half: 0.115, early: 0.8, bell: 0.9, clear: 0.122,
  // How thick it is for its width (the blade's section is that much of a round one).
  flat: 0.34,
  // The points of an arm's run and its sides, the ring's steps and its tube's, at high, medium and low.
  cut: { high: [48, 24, 64, 20], medium: [32, 16, 40, 14], low: [20, 12, 24, 10] },
  // The dress: the wind sculpture's (./streams.ts): clear solid glass that takes next to nothing of the light on its
  // way through, what is behind it read close behind it, a broad light on the side turned to the sun, its forming named.
  dress: { name: 'hurricane', body: 'solid', grade: 'full', absorbPerM: [0.12, 0.06, 0.04], reachM: 0.3, rimLit: 0.6, arrival: { thin: 2 } } as GlassDressOptions,
} as const;

/** The two arms and the eye's ring as one mesh for a box `widthM` wide, cut for a level. */
export function hurricaneMesh(widthM: number, level: keyof typeof HURRICANE.cut): GlassMesh {
  const H = HURRICANE, [run, sides, steps, tubeSteps] = H.cut[level], ex = widthM * H.eye[0], ey = widthM * H.eye[1];
  const far = (u: number) => H.root + H.out * u ** H.power;
  const half = (u: number) => widthM * Math.max(0, Math.min(H.half * Math.sin(Math.PI * u ** H.early) ** H.bell, far(u) - H.clear));
  const arm = (way: 1 | -1) => taperTube(Array.from({ length: run }, (_, k): [number, number] => {
    const u = k / (run - 1), a = ((H.from + (H.to - H.from) * u) * Math.PI) / 180, r = widthM * far(u);
    return [ex + way * r * Math.cos(a), ey + way * r * Math.sin(a)];
  }), half, sides, H.flat);
  const lower = arm(-1);
  for (let v = 0; v < lower.positions.length; v += 3) {
    lower.positions[v + 1] = ey + (lower.positions[v + 1] - ey) * H.lowTall;
    const nx = lower.normals[v], ny = lower.normals[v + 1] / H.lowTall, nz = lower.normals[v + 2], l = Math.hypot(nx, ny, nz) || 1;
    lower.normals[v] = nx / l; lower.normals[v + 1] = ny / l; lower.normals[v + 2] = nz / l;
  }
  const ring = ringMesh(widthM * H.ring, widthM * H.tube, steps, tubeSteps);
  for (let v = 0; v < ring.positions.length; v += 3) { ring.positions[v] += ex; ring.positions[v + 1] += ey; }
  return merge([arm(1), lower, ring]);
}
