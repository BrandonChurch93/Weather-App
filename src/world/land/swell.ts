// THE SMALL SWELLS OF THE STORM PIECE'S FACE (approved 13: the wet slab's face is broken into small swells, more of them
// to be seen near the eye). The top's own picture holds the top's normal at each texel; here small slopes are laid over
// it, a few trains of waves of the stage's own metres, each bent a little by a slower one so no train reads as ruled
// lines. Pure sums: the same picture and settings give the same bytes. Nothing here reads a file or a clock.
import type { Steps } from './baked';

/**
 * `slope`: the swells' slope at the near edge (rise over run, all trains together, root of the mean square).
 * `wavesM`: one train a number, its wave's length on the stage, metres (no shorter than a few of the picture's texels).
 * `farShare`: the share of that slope left at the far edge (the slope grows by the square of the way to the near edge).
 * `bend`: how far a train is bent by its slower one, radians. `rows`: the picture's rows a slice.
 */
export interface SwellSet { slope: number; wavesM: readonly number[]; farShare: number; bend: number; rows: number }

const GOLDEN = 2.399963229728653;

/** The swells' two slopes (along x and along z) at a point of the stage, for the whole slope 1. */
export function swellAt(x: number, z: number, set: SwellSet): [number, number] {
  const n = set.wavesM.length, each = n > 0 ? Math.SQRT2 / Math.sqrt(n) : 0;
  let sx = 0, sz = 0;
  for (let i = 0; i < n; i++) {
    const long = set.wavesM[i]!, k = (2 * Math.PI) / long, turn = 0.4 + i * GOLDEN, dx = Math.cos(turn), dz = Math.sin(turn);
    const slow = set.bend * Math.sin(((x * -dz + z * dx) * k) / 3.7 + i * 1.3);
    const s = each * Math.cos(k * (x * dx + z * dz) + i * 1.913 + slow);
    sx += s * dx; sz += s * dz;
  }
  return [sx, sz];
}

/**
 * Lays the swells into a picture of normals (four bytes a texel: the unit normal's x, y, z as 0 to 255 about 127.5, then
 * 255), in slices. `uvOfModel`: the picture's own matrix (a point's x and z to its u and v, 0 to 1; v 1 is the near edge).
 */
export function* swellSteps(normal: Uint8Array, width: number, height: number, uvOfModel: ArrayLike<number>, set: SwellSet): Steps<void> {
  if (!(set.slope > 0) || set.wavesM.length === 0) return;
  const a = uvOfModel[0]!, b = uvOfModel[1]!, c = uvOfModel[2]!, d = uvOfModel[3]!, e = uvOfModel[4]!, f = uvOfModel[5]!, det = a * e - b * d;
  const byte = (x: number): number => Math.round(Math.min(1, Math.max(0, x * 0.5 + 0.5)) * 255);
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height, by = set.slope * (set.farShare + (1 - set.farShare) * v * v);
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width, i = (y * width + x) * 4;
      const px = (e * (u - c) - b * (v - f)) / det, pz = (-d * (u - c) + a * (v - f)) / det;
      const ny = Math.max(1e-3, (normal[i + 1]! / 255) * 2 - 1);
      const [sx, sz] = swellAt(px, pz, set);
      // The top's own slopes (the normal is the up direction less the slopes, made unit), and the swells' over them.
      const gx = -((normal[i]! / 255) * 2 - 1) / ny + sx * by, gz = -((normal[i + 2]! / 255) * 2 - 1) / ny + sz * by, l = Math.hypot(gx, 1, gz);
      normal[i] = byte(-gx / l); normal[i + 1] = byte(1 / l); normal[i + 2] = byte(-gz / l);
    }
    if ((y + 1) % set.rows === 0) yield;
  }
}
