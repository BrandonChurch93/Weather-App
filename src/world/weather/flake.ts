// The snow flake's body: a closed mesh for the glass's dress (src/world/glass/dress.ts). Six arms in one plane, each a
// long ridged crystal (two four-sided points joined at a waist), the large flake's with two pairs of barbs. The pieces
// run into each other at the hub and where a barb leaves its arm; each is closed, its faces flat and turned outward.
import { SNOW } from './settings';

export interface FlakeMesh { positions: Float32Array; normals: Float32Array; indices: Uint16Array; radius: number; piece?: Float32Array }

type P = [number, number, number];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P, b: P): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** One crystal from `from` to `to` in the flake's plane: `halfWide` across at its waist, `halfThick` through. Its triangles, each three corners, counter-clockwise seen from outside. */
export function crystal(from: readonly [number, number], to: readonly [number, number], halfWide: number, halfThick: number, waist: number): P[][] {
  const along: [number, number] = [to[0] - from[0], to[1] - from[1]], length = Math.hypot(along[0], along[1]);
  const side: [number, number] = [-along[1] / length, along[0] / length];
  const mid: P = [from[0] + along[0] * waist, from[1] + along[1] * waist, 0];
  const ring: P[] = [
    [mid[0] + side[0] * halfWide, mid[1] + side[1] * halfWide, 0], [mid[0], mid[1], halfThick],
    [mid[0] - side[0] * halfWide, mid[1] - side[1] * halfWide, 0], [mid[0], mid[1], -halfThick],
  ];
  const out: P[][] = [];
  for (const end of [[from[0], from[1], 0], [to[0], to[1], 0]] as P[]) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i]!, b = ring[(i + 1) % ring.length]!;
      const middle: P = [(end[0] + a[0] + b[0]) / 3, (end[1] + a[1] + b[1]) / 3, (end[2] + a[2] + b[2]) / 3];
      // Turned so its normal looks away from the crystal's own middle.
      out.push(dot(cross(sub(a, end), sub(b, end)), sub(middle, mid)) >= 0 ? [end, a, b] : [end, b, a]);
    }
  }
  return out;
}

/** The triangles of one flake `sizeM` tip to tip, with its barbs or without. */
export function flakeTriangles(sizeM: number, barbs: boolean): P[][] {
  const shape = SNOW.shape, reach = sizeM / 2, out: P[][] = [];
  for (let arm = 0; arm < shape.arms; arm++) {
    const angle = (arm / shape.arms) * 2 * Math.PI, dir: [number, number] = [Math.cos(angle), Math.sin(angle)];
    out.push(...crystal([0, 0], [dir[0] * reach, dir[1] * reach], (shape.wide * sizeM) / 2, (shape.thick * sizeM) / 2, shape.waist));
    if (!barbs) continue;
    for (const [at, long] of shape.barbs) {
      for (const way of [-1, 1]) {
        const turned = angle + way * shape.barbDeg * (Math.PI / 180), root: [number, number] = [dir[0] * reach * at, dir[1] * reach * at];
        out.push(...crystal(root, [root[0] + Math.cos(turned) * long * sizeM, root[1] + Math.sin(turned) * long * sizeM], (shape.barbWide * sizeM) / 2, (shape.thick * sizeM) / 2, shape.waist));
      }
    }
  }
  return out;
}

/** A driven flake as the shutter leaves it: one crystal `sizeM` long along x, `SNOW.driving.wide` of that across and through. */
export function streakTriangles(sizeM: number): P[][] {
  const half = (SNOW.driving.wide * sizeM) / 2;
  return crystal([-sizeM / 2, 0], [sizeM / 2, 0], half, half, 0.5);
}

/** `pieces` flakes of one size as one mesh of pieces (GlassMesh.piece): each stands at its own place when drawn. */
export function flakesMesh(sizeM: number, barbs: boolean, pieces: number, streak = false): FlakeMesh {
  const triangles = streak ? streakTriangles(sizeM) : flakeTriangles(sizeM, barbs), each = triangles.length * 3;
  const positions = new Float32Array(each * 3 * pieces), normals = new Float32Array(each * 3 * pieces), piece = new Float32Array(each * pieces), indices = new Uint16Array(each * pieces);
  if (each * pieces > 65535) throw new Error(`flakesMesh: ${each * pieces} corners are more than one mesh holds`);
  for (let p = 0; p < pieces; p++) {
    triangles.forEach((triangle, t) => {
      const n = cross(sub(triangle[1]!, triangle[0]!), sub(triangle[2]!, triangle[0]!)), length = Math.hypot(n[0], n[1], n[2]);
      triangle.forEach((corner, c) => {
        const i = p * each + t * 3 + c;
        positions.set(corner, i * 3);
        normals.set([n[0] / length, n[1] / length, n[2] / length], i * 3);
        piece[i] = p; indices[i] = i;
      });
    });
  }
  return { positions, normals, indices, radius: (SNOW.shape.wide * sizeM) / 2, piece };
}
