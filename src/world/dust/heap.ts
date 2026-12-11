// The heap's body (MOTION 3.15): a low mound of dust lying on the top stream of the wind sculpture, and the loose grains
// round it. Made in the glass's own frame (src/world/glass/streams.ts: metres from the box's middle, x to the right, y up,
// z toward the eye), from the stream's own numbers, so it lies where the glass is. Pure: numbers in, arrays out.
import { hashToUnit } from '../../core/random';
import { STREAMS } from '../glass/streams';
import { HEAP } from './settings';

const RAD = Math.PI / 180;

export interface HeapMesh {
  positions: Float32Array;
  normals: Float32Array;
  /** For each point: how far along the heap it lies (0 upwind to 1 at the curl) and its height as a share of the greatest. */
  heap: Float32Array;
  indices: Uint16Array;
}

/** The top stream at a share `t` of its run: its middle, the unit normal of its path in the box's plane (up), and its radius in that plane and toward the eye. */
export function streamAt(widthM: number, t: number): { x: number; y: number; nx: number; ny: number; rIn: number; rZ: number; z: number } {
  const s = STREAMS.three[0], a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
  const x = widthM * (a * s.tail[0] + b * s.bend[0] + c * s.end[0]), y = widthM * (a * s.tail[1] + b * s.bend[1] + c * s.end[1]);
  const dx = 2 * (1 - t) * (s.bend[0] - s.tail[0]) + 2 * t * (s.end[0] - s.bend[0]), dy = 2 * (1 - t) * (s.bend[1] - s.tail[1]) + 2 * t * (s.end[1] - s.bend[1]);
  const l = Math.hypot(dx, dy) || 1, blade = 1 + s.blade * (1 - t) ** 2;
  const rIn = widthM * s.tube * Math.max(0.03, t ** STREAMS.grow) * blade;
  return { x, y, nx: -dy / l, ny: dx / l, rIn, rZ: rIn / (blade * blade), z: widthM * s.z };
}

/** The heap's height at a place (u along, v across, both 0 to 1) as a share of its greatest: its outline times its lumps. */
export function heapHeight(seed: number, u: number, v: number): number {
  const H = HEAP, peak = H.rise / (H.rise + H.fall), top = peak ** H.rise * (1 - peak) ** H.fall;
  const along = (Math.max(u, 0) ** H.rise * Math.max(1 - u, 0) ** H.fall) / top;
  const across = Math.max(Math.cos((v - 0.5) * Math.PI), 0) ** H.across;
  // The lumps: a value noise of the seed, smooth between its corners.
  const fx = u * H.lumps[0], fy = v * H.lumps[1], ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), at = (i: number, j: number) => hashToUnit(seed, i, j);
  const lump = (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy;
  return along * across * (H.lumpKeep + (1 - H.lumpKeep) * lump);
}

/** The heap and its grains as one mesh for a box `widthM` wide. */
export function heapMesh(widthM: number, seed: number): HeapMesh {
  const H = HEAP, [nu, nv] = H.cut, G = H.grains;
  const P: number[] = [], N: number[] = [], A: number[] = [], I: number[] = [];
  // A point of the glass's face and the way out of it, at a share of the run and an angle round the tube from its top.
  const face = (t: number, deg: number) => {
    const s = streamAt(widthM, t), c = Math.cos(deg * RAD), k = Math.sin(deg * RAD);
    return { at: [s.x + s.nx * s.rIn * c, s.y + s.ny * s.rIn * c, s.z + s.rZ * k], out: [s.nx * c, s.ny * c, k], r: s.rIn };
  };
  const place = (u: number, v: number): [number, number, number] => {
    const f = face(H.along[0] + (H.along[1] - H.along[0]) * u, (v - 0.5) * 2 * H.roundDeg), lift = heapHeight(seed, u, v) * H.tall * widthM - H.sink * f.r;
    return [f.at[0] + f.out[0] * lift, f.at[1] + f.out[1] * lift, f.at[2] + f.out[2] * lift];
  };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, e = 0.5 / Math.max(nu, nv), p = place(u, v);
    // The normal: across the two ways of the grid, by its neighbours.
    const a0 = place(Math.max(u - e, 0), v), a1 = place(Math.min(u + e, 1), v), b0 = place(u, Math.max(v - e, 0)), b1 = place(u, Math.min(v + e, 1));
    const ax = a1[0] - a0[0], ay = a1[1] - a0[1], az = a1[2] - a0[2], bx = b1[0] - b0[0], by = b1[1] - b0[1], bz = b1[2] - b0[2];
    let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    P.push(...p); N.push(nx, ny, nz); A.push(u, heapHeight(seed, u, v));
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    I.push(a, a + 1, b, b, a + 1, b + 1);
  }
  // The grains: each a small four-sided point standing on the glass's face, more of them near the heap than far from it.
  for (let g = 0; g < G.count; g++) {
    const r = (n: number) => hashToUnit(seed, 1000 + g, n);
    const t = G.along[0] + (G.along[1] - G.along[0]) * r(0) ** 0.6, deg = (r(1) + r(2) - 1) * G.roundDeg, f = face(t, deg);
    const size = widthM * (G.size[0] + (G.size[1] - G.size[0]) * r(3) ** 2), s = streamAt(widthM, t);
    // Two ways along the face: the run's own heading and round the tube.
    const tx = s.ny, ty = -s.nx, c = Math.cos(deg * RAD), k = Math.sin(deg * RAD), wx = -s.nx * k, wy = -s.ny * k, wz = c;
    const first = P.length / 3, u = (t - H.along[0]) / (H.along[1] - H.along[0]);
    const corner = (da: number, db: number, up: number) => {
      P.push(f.at[0] + tx * da * size + wx * db * size + f.out[0] * up * size, f.at[1] + ty * da * size + wy * db * size + f.out[1] * up * size, f.at[2] + wz * db * size + f.out[2] * up * size);
      const l = Math.hypot(da, db, 1) || 1;
      N.push((f.out[0] + tx * da + wx * db) / l, (f.out[1] + ty * da + wy * db) / l, (f.out[2] + wz * db) / l); A.push(u, 0);
    };
    corner(-1, -1, 0); corner(1, -1, 0); corner(1, 1, 0); corner(-1, 1, 0); corner(0, 0, G.tall);
    I.push(first + 1, first, first + 4, first + 2, first + 1, first + 4, first + 3, first + 2, first + 4, first, first + 3, first + 4);
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N), heap: new Float32Array(A), indices: new Uint16Array(I) };
}
