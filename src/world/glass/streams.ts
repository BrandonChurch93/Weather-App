// The wind sculpture of Windy and Dust (MOTION 3.16 and 3.15; METHOD part 10; the rows `windy-streams` and
// `dust-streams`): three streams of clear glass with tails at the left and curled ends at the right, ONE mesh and one
// draw a pass. Each stream is a round tube swept along a flat path (the small icons' own maker, `taperTube`, read and
// not changed): a tail, one soft bend, then a curl of three quarters of a turn, taller than it is wide. The tube is a thin
// blade at the tail, round where the curl begins, swells on the curl's far side and ends in a blunt tip. The glass is rigid: it does not bend or
// wave (the kit's check); it hovers and turns as the sculpture does, and what runs along it is the vapour's.
// First make: clear glass in the small bodies' dress. It lacks the picture's thick places that travel in the glass and
// its bubbles. Dust's glass is Windy's: the picture's brown is the far wall's, the heap's and the vapour's.
import type { GlassDressOptions, GlassMesh } from './dress';
import { merge } from '../family/geometry';
import { taperTube } from '../small/geometry';

export const STREAMS = {
  // Each stream, in shares of the box's width from the box's middle (x to the right, y up): its tail, the point its
  // run bends toward, where the curl begins, the curl's radius there and at its tip and how narrow it is across (a
  // share of its height), whether it winds up, the tube's radius where the curl begins, how much of a blade its tail
  // is (so many times wider and as many times thinner toward the tail), and how far it stands toward the eye. Read on
  // picture Windy at half size (its box 253 to 1098 by 109 to 572): the top stream winds up, the two under it down.
  three: [
    { tail: [-0.464, 0.163], bend: [-0.279, 0.012], end: [0.342, 0.094], r0: 0.073, r1: 0.078, narrow: 0.85, up: true, tube: 0.025, blade: 0.5, z: 0 },
    { tail: [-0.498, 0.086], bend: [-0.087, -0.082], end: [0.402, 0.02], r0: 0.084, r1: 0.09, narrow: 0.7, up: false, tube: 0.025, blade: 1, z: -0.03 },
    { tail: [-0.261, -0.038], bend: [-0.011, -0.15], end: [0.206, -0.095], r0: 0.08, r1: 0.076, narrow: 0.68, up: false, tube: 0.024, blade: 1, z: 0.03 },
  ],
  // The curl's turns; the tip's radius, a share of the widest; how the tube grows along the run (a power of the way);
  // how much the curl swells on its far side before it thins to the tip.
  turns: 0.76, tip: 0.25, grow: 0.4, swell: 0.25,
  // The points of the run and of the curl and the tube's sides, at high, medium and low.
  cut: { high: [24, 32, 16], medium: [16, 24, 12], low: [10, 16, 8] },
  // Picture Dust has the same three a little lower for their width and a little to the right: its height as a share
  // of Windy's, and its shift across as a share of the box's width.
  dust: { tall: 0.93, across: 0.012 },
  // The dress: clear solid glass that takes next to nothing of the light on its way through, what is behind it read
  // close behind it (so the sky is seen through it hardly moved), a broad light on the side turned to the sun, and
  // its forming named (MOTION 9.1).
  dress: { name: 'streams', body: 'solid', grade: 'full', absorbPerM: [0.12, 0.06, 0.04], reachM: 0.3, rimLit: 0.6, arrival: { thin: 2 } } as GlassDressOptions,
} as const;

/** The three streams as one mesh for a box `widthM` wide, cut for a level. */
export function streamsMesh(widthM: number, level: keyof typeof STREAMS.cut): GlassMesh {
  const [run, curl, sides] = STREAMS.cut[level], last = run + curl - 1;
  return merge(STREAMS.three.map((s) => {
    const path: [number, number][] = [], way = s.up ? 1 : -1, lean = Math.atan((s.narrow * (s.end[1] - s.bend[1])) / (s.end[0] - s.bend[0])); // the curl begins along the run's own heading
    const blade = (i: number) => 1 + s.blade * (1 - Math.min(1, i / run)) ** 2;
    for (let k = 0; k < run; k++) { const t = k / run, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; path.push([widthM * (a * s.tail[0] + b * s.bend[0] + c * s.end[0]), widthM * (a * s.tail[1] + b * s.bend[1] + c * s.end[1])]); }
    for (let k = 0; k < curl; k++) {
      const u = k / (curl - 1), at = lean + way * (2 * Math.PI * STREAMS.turns * u - Math.PI / 2), r = widthM * (s.r0 + (s.r1 - s.r0) * u);
      path.push([widthM * s.end[0] + s.narrow * (r * Math.cos(at) - way * widthM * s.r0 * Math.sin(lean)), widthM * s.end[1] + way * widthM * s.r0 * Math.cos(lean) + r * Math.sin(at)]);
    }
    const mesh = taperTube(path, (u) => {
      const i = u * last, v = (i - run) / (curl - 1);
      return widthM * s.tube * (i < run ? Math.max(0.03, (i / run) ** STREAMS.grow) * blade(i) : (1 + STREAMS.swell * Math.sin(Math.PI * v)) * (1 - (1 - STREAMS.tip) * v ** 3));
    }, sides, 1);
    // The blade: toward the tail the section is as many times thinner to the eye as it is wider; its faces turn with it.
    for (let v = 0; v < mesh.radius.length; v++) {
      const thin = 1 / blade(Math.max(0, Math.floor((v - 1) / sides))) ** 2, n = 3 * v, x = mesh.normals[n] * thin, y = mesh.normals[n + 1] * thin, l = Math.hypot(x, y, mesh.normals[n + 2]) || 1;
      mesh.positions[n + 2] = mesh.positions[n + 2] * thin + widthM * s.z; mesh.radius[v] *= thin;
      mesh.normals[n] = x / l; mesh.normals[n + 1] = y / l; mesh.normals[n + 2] /= l;
    }
    return mesh;
  }));
}
