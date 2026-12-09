// The cap of snow on the large cloud (MOTION 3.9; the row `snow-cap`). The snow lies where the cloud's own top faces
// look up: a thin body made from the cloud's own mesh, its outer face set out along the normal by a thickness that
// rises with how level the face is, its inner face just inside the glass. It is one closed mesh, drawn through the
// glass's own dress as a solid body filled with a mass by formula (./dress.ts, `milk`), so it is lit by the one sun
// and the sky of light() like every other body: no lamp, no colour of its own. Where light() is dark it is dark.
import type { GlassMesh } from './dress';
import { hashSeed, hashToUnit } from '../../core/random';

export const CAP = {
  // The face's upward tilt (the normal's y) where the snow begins and where it has its whole depth.
  tilt: [0.78, 0.95] as const,
  // The snow's depth where a face is level, and how far its inner face stands inside the glass, metres at the built width.
  deepM: 0.009,
  underM: 0.0015,
  // The lumps: each point's depth is between `grain` and 1 of its place's own, by a seeded field of lumps `lumpM`
  // metres across (a settled, lumpy top, the same from every side).
  grain: 0.3,
  lumpM: 0.008,
  // The dress: the mass's soft radius and what a metre of it takes (as the snow's own frost), the most it covers,
  // its brightness, the fill's shares of the zenith's, the horizon's and the sea's light, the sun's share on the side
  // toward it and the shade on the side turned from it; the bright lines' amount and what is left of the image behind.
  massM: 4,
  perM: 20,
  cover: 0.9,
  bright: 1,
  fill: [8, 60, 0] as const,
  sun: 0.5,
  facet: 0.5,
  rim: 0.3,
  blur: 1,
  // The cap while it forms (the glass's `arrival`; fault 283, the lead's order of Dec 8, 2026, 8:46 PM MT): with the
  // glass's own starting numbers the forming cap stood crisp white over the cloud for three sixteenths of a bar and
  // stepped down to the pale cap at the move's end. Its vapour now carries the light the snow itself shows when it
  // has come: a cover that hides the body's late step, and a fill and a sun set by a strip of the move from Rain to
  // Snow on Desktop so that the cap rises out of the veil in one curve and no bar of its forming stands more than
  // 10 levels in 255 over the cap at the move's end.
  arrival: { cover: 0.5, fill: [2.8, 21, 0], sun: 0.12 },
} as const;

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The snow's depth at a point of the cloud whose normal's y is `up`, metres: nothing under the first tilt, `deepM` from the second. */
export function capDepthM(up: number): number {
  return CAP.deepM * smooth(CAP.tilt[0], CAP.tilt[1], up);
}

/**
 * The cap's mesh from the cloud's own (positions and normals, three numbers a point, three points a face, and each
 * point's lobe radius): the faces with snow on any corner, twice: the outer face set out by the depth, and the same
 * face turned round just inside the glass. Where the depth is nothing the two meet on the cloud's own face, so the
 * body is closed. Null where no face holds snow.
 */
export function capMesh(positions: ArrayLike<number>, normals: ArrayLike<number>, radius: ArrayLike<number>, seed: number): GlassMesh | null {
  const own = hashSeed(seed, 'snow.cap'), points = positions.length / 3;
  // One depth for one place: the field is read at the point's own place, so points of neighbouring faces that share a
  // place agree. It is a lattice of seeded values, eased between its corners.
  const corner = (x: number, y: number, z: number): number => hashToUnit(own, x * 73 + y * 1009, z);
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const lumpAt = (i: number): number => {
    const x = positions[i * 3] / CAP.lumpM, y = positions[i * 3 + 1] / CAP.lumpM, z = positions[i * 3 + 2] / CAP.lumpM;
    const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), fx = ease(x - x0), fy = ease(y - y0), fz = ease(z - z0);
    let sum = 0;
    for (let c = 0; c < 8; c++) {
      const dx = c & 1, dy = (c >> 1) & 1, dz = (c >> 2) & 1;
      sum += corner(x0 + dx, y0 + dy, z0 + dz) * (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy) * (dz ? fz : 1 - fz);
    }
    return CAP.grain + (1 - CAP.grain) * sum;
  };
  const depth = new Float32Array(points);
  for (let i = 0; i < points; i++) depth[i] = capDepthM(normals[i * 3 + 1]) * lumpAt(i);
  const P: number[] = [], N: number[] = [], R: number[] = [], index: number[] = [];
  for (let f = 0; f + 2 < points; f += 3) {
    if (!(depth[f] > 0 || depth[f + 1] > 0 || depth[f + 2] > 0)) continue;
    const base = P.length / 3;
    for (const outer of [true, false]) {
      for (let c = 0; c < 3; c++) {
        const i = f + c, d = outer ? depth[i] : depth[i] > 0 ? -CAP.underM : 0, sign = outer ? 1 : -1;
        P.push(positions[i * 3] + normals[i * 3] * d, positions[i * 3 + 1] + normals[i * 3 + 1] * d, positions[i * 3 + 2] + normals[i * 3 + 2] * d);
        N.push(normals[i * 3] * sign, normals[i * 3 + 1] * sign, normals[i * 3 + 2] * sign);
        R.push(radius[i]);
      }
    }
    index.push(base, base + 1, base + 2, base + 3, base + 5, base + 4);
  }
  if (index.length === 0) return null;
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(index), radius: new Float32Array(R) };
}
