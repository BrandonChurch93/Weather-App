// The snow flake's body: a closed mesh for the glass's dress (src/world/glass/dress.ts). Six arms in one plane, each a
// long ridged body (a four-sided point at each end and four-sided rings between) with pairs of lobes, and a six-sided plate at the
// middle. The pieces run into each other at the plate and where a barb leaves its arm; each is closed, its faces flat
// and turned outward. The small snow between the flakes is round grains; the driven flake is the shutter's fleck, a
// flat round body turned to the eye whose normals are a ball's, so its own cover at the outline (the dress's
// `edgeCoverPx`) fades it from its middle to nothing at its edge.
import { SNOW } from './settings';
import { labNum } from './lab';

export interface FlakeMesh { positions: Float32Array; normals: Float32Array; indices: Uint16Array; radius: number; piece?: Float32Array }

type P = [number, number, number];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P, b: P): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * One body from `from` to `to` in the flake's plane: a point at its root, a point at its tip, and between them its rings, each
 * [the share of its length, times its half width]. A ring is four corners: the two edges in the flake's plane and the two ridges
 * off it, `halfThick` through. Its triangles, each turned so its outer side looks away from the body's own line.
 */
export function ringed(from: readonly [number, number], to: readonly [number, number], halfWide: number, halfThick: number, list: readonly (readonly [number, number])[]): P[][] {
  const along: [number, number] = [to[0] - from[0], to[1] - from[1]], length = Math.hypot(along[0], along[1]);
  const side: [number, number] = [-along[1] / length, along[0] / length];
  const rings = list.map(([share, wide]): P[] => {
    const middle: [number, number] = [from[0] + along[0] * share, from[1] + along[1] * share];
    return [[middle[0] + side[0] * halfWide * wide, middle[1] + side[1] * halfWide * wide, 0], [middle[0], middle[1], halfThick * Math.min(wide, 1)], [middle[0] - side[0] * halfWide * wide, middle[1] - side[1] * halfWide * wide, 0], [middle[0], middle[1], -halfThick * Math.min(wide, 1)]];
  });
  const root: P = [from[0], from[1], 0], tip: P = [to[0], to[1], 0], out: P[][] = [], axis: P = [along[0] / length, along[1] / length, 0], last = rings.length - 1;
  const push = (A: P, B: P, C: P): void => {
    const middle: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3], rel = sub(middle, root), t = dot(rel, axis);
    out.push(dot(cross(sub(B, A), sub(C, A)), [rel[0] - axis[0] * t, rel[1] - axis[1] * t, rel[2]]) >= 0 ? [A, B, C] : [A, C, B]);
  };
  for (let i = 0; i < 4; i++) { push(root, rings[0]![i]!, rings[0]![(i + 1) % 4]!); push(tip, rings[last]![i]!, rings[last]![(i + 1) % 4]!); }
  for (let r = 0; r < last; r++) for (let i = 0; i < 4; i++) {
    const A = rings[r]![i]!, B = rings[r]![(i + 1) % 4]!, C = rings[r + 1]![i]!, D = rings[r + 1]![(i + 1) % 4]!;
    push(A, B, C); push(B, D, C);
  }
  return out;
}
/** The triangles of one flake `sizeM` tip to tip, with its barbs or without. */
export function flakeTriangles(sizeM: number, barbs: boolean): P[][] {
  const shape = SNOW.shape, reach = sizeM / 2, out: P[][] = [];
  for (let arm = 0; arm < shape.arms; arm++) {
    const angle = (arm / shape.arms) * 2 * Math.PI, dir: [number, number] = [Math.cos(angle), Math.sin(angle)];
    out.push(...ringed([0, 0], [dir[0] * reach, dir[1] * reach], (shape.wide * labNum('labarm') * sizeM) / 2, (shape.thick * labNum('labthick') * sizeM) / 2, shape.rings)); // LAB, labarm=<k>: the arm and its lobes so many times as wide
    if (!barbs) continue;
    for (const [at, long] of shape.barbs) {
      for (const way of [-1, 1]) {
        const turned = angle + way * shape.barbDeg * (Math.PI / 180), root: [number, number] = [dir[0] * reach * at, dir[1] * reach * at];
        out.push(...ringed(root, [root[0] + Math.cos(turned) * long * sizeM, root[1] + Math.sin(turned) * long * sizeM], (shape.barbWide * labNum('labarm') * sizeM) / 2, (shape.thick * labNum('labthick') * sizeM) / 2, shape.barbRings));
      }
    }
  }
  if (barbs) out.push(...hubTriangles(sizeM));
  return out;
}

/** The plate at a large flake's middle: six sides in the flake's plane, a low point to each face, closed. */
export function hubTriangles(sizeM: number): P[][] {
  const shape = SNOW.shape, r = shape.hub * labNum('labhub') * sizeM, t = (shape.thick * labNum('labthick') * sizeM) / 2, out: P[][] = [];
  for (let i = 0; i < shape.arms; i++) {
    const a0 = ((i + 0.5) / shape.arms) * 2 * Math.PI, a1 = ((i + 1.5) / shape.arms) * 2 * Math.PI;
    const a: P = [Math.cos(a0) * r, Math.sin(a0) * r, 0], b: P = [Math.cos(a1) * r, Math.sin(a1) * r, 0];
    out.push([[0, 0, t], a, b], [[0, 0, -t], b, a]);
  }
  return out;
}

/** A grain of snow: a round body `sizeM` across, twenty faces each split `SNOW.shape.grainSplit` times into four, every corner on the ball, each face flat and turned outward. */
export function grainTriangles(sizeM: number): P[][] {
  const g = (1 + Math.sqrt(5)) / 2, onBall = (p: P): P => { const k = sizeM / 2 / Math.hypot(p[0], p[1], p[2]); return [p[0] * k, p[1] * k, p[2] * k]; };
  const v: P[] = ([[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]] as P[]).map(onBall);
  const faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  let out: P[][] = faces.map(([a, b, c]) => [v[a!]!, v[b!]!, v[c!]!]);
  const half = (a: P, b: P): P => onBall([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  for (let split = 0; split < SNOW.shape.grainSplit; split++) out = out.flatMap(([A, B, C]) => { const ab = half(A!, B!), bc = half(B!, C!), ca = half(C!, A!); return [[A!, ab, ca], [ab, B!, bc], [ca, bc, C!], [ab, bc, ca]]; });
  return out.map(([A, B, C]) => {
    const middle: P = [(A![0] + B![0] + C![0]) / 3, (A![1] + B![1] + C![1]) / 3, (A![2] + B![2] + C![2]) / 3];
    return dot(cross(sub(B!, A!), sub(C!, A!)), middle) >= 0 ? [A!, B!, C!] : [A!, C!, B!];
  });
}

/**
 * The driven flake's fleck: a flat body `sizeM` across in its own x and y, `SNOW.driving.sides` sides, a face
 * to +z and one to -z. Its outline is round, made blunt by `SNOW.driving.blunt` (2: a circle; over 2 its sides
 * flatten and its ends stay round, so stretched along its path it is an oval with blunt ends and never a dart).
 * Each corner carries the normal a ball has there (the middle looks along z, the edge looks outward in the plane),
 * so turned to the eye its turn from the sight falls evenly from the middle to the edge however it is stretched in
 * its plane. Its triangles, each corner with its normal.
 */
export function fleckTriangles(sizeM: number): { at: P; normal: P }[][] {
  const sides = SNOW.driving.sides, out: { at: P; normal: P }[][] = [];
  const blunt = (v: number): number => Math.sign(v) * Math.abs(v) ** (2 / SNOW.driving.blunt);
  const rim = (i: number): { at: P; normal: P } => { const a = (i / sides) * 2 * Math.PI; return { at: [(blunt(Math.cos(a)) * sizeM) / 2, (blunt(Math.sin(a)) * sizeM) / 2, 0], normal: [Math.cos(a), Math.sin(a), 0] }; };
  for (let i = 0; i < sides; i++) {
    out.push([{ at: [0, 0, 0], normal: [0, 0, 1] }, rim(i), rim(i + 1)], [{ at: [0, 0, 0], normal: [0, 0, -1] }, rim(i + 1), rim(i)]);
  }
  return out;
}

/** `pieces` flakes of one size as one mesh of pieces (GlassMesh.piece): each stands at its own place when drawn. */
export function flakesMesh(sizeM: number, make: 'large' | 'small' | 'fleck', pieces: number, ball = false): FlakeMesh {
  const fleck = make === 'fleck' ? fleckTriangles(sizeM) : null;
  const triangles: P[][] = fleck ? fleck.map((triangle) => triangle.map((corner) => corner.at)) : make === 'small' ? grainTriangles(sizeM) : flakeTriangles(sizeM, true), each = triangles.length * 3;
  const positions = new Float32Array(each * 3 * pieces), normals = new Float32Array(each * 3 * pieces), piece = new Float32Array(each * pieces), indices = new Uint16Array(each * pieces);
  if (each * pieces > 65535) throw new Error(`flakesMesh: ${each * pieces} corners are more than one mesh holds`);
  for (let p = 0; p < pieces; p++) {
    triangles.forEach((triangle, t) => {
      // A large flake's corners carry a ridge's normals: each of its triangles has one corner off the flake's plane (the ridge, which looks along z), and its other two look outward in the plane from under it.
      // A grain that asks (`ball`) carries the ball's. So the dress's own cover (`edgeCoverPx`) fades every outline, however the flake is turned.
      const top = make === 'large' ? triangle.find((corner) => corner[2] !== 0)! : null, flat = cross(sub(triangle[1]!, triangle[0]!), sub(triangle[2]!, triangle[0]!));
      const tops = make === 'large' ? triangle.filter((one) => one[2] !== 0) : [];
      triangle.forEach((corner, c) => {
        // A triangle between two rings may hold two ridges: an edge's corner then looks outward across the line of the two.
        let across: P | null = null;
        if (tops.length === 2 && corner[2] === 0) { const line = sub(tops[1]!, tops[0]!), rel = sub(corner, tops[0]!), k = (rel[0] * line[0] + rel[1] * line[1]) / (line[0] * line[0] + line[1] * line[1]); across = [rel[0] - line[0] * k, rel[1] - line[1] * k, 0]; }
        const i = p * each + t * 3 + c, n: P = top ? (corner[2] !== 0 ? [0, 0, corner[2]] : across ?? [corner[0] - top[0], corner[1] - top[1], 0]) : ball ? corner : flat, length = Math.hypot(n[0], n[1], n[2]);
        positions.set(corner, i * 3);
        // LAB, labout=<k>: a large flake's corner looks also outward along its arm (from the flake's middle, in its plane) by k, so the arms that point to the sun of light() take it.
        const out = make === 'large' ? labNum('labout', 0) : 0, far = Math.hypot(corner[0], corner[1]) || 1, lean: P = [n[0] / length + (out * corner[0]) / far, n[1] / length + (out * corner[1]) / far, n[2] / length], leanLength = Math.hypot(lean[0], lean[1], lean[2]);
        normals.set(fleck ? fleck[t]![c]!.normal : [lean[0] / leanLength, lean[1] / leanLength, lean[2] / leanLength], i * 3);
        piece[i] = p; indices[i] = i;
      });
    });
  }
  return { positions, normals, indices, radius: ((fleck ? SNOW.driving.wide : make === 'small' ? SNOW.shape.grain : SNOW.shape.wide) * sizeM) / 2, piece };
}
