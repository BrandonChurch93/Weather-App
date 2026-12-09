// The stage's shapes, made in code: each a closed mesh, outward normals, counter-clockwise faces, in metres about the
// middle of its box. Each is handed whole to the one glass (src/world/glass/dress.ts).
import type { GlassMesh } from '../glass/dress';
import type { WorldObject } from '../../core/frame';
import { ringMesh } from '../family/geometry';
import { RING, ROD, STAR } from './settings';

const TURN = 2 * Math.PI;
const QUARTER = Math.PI / 2;

/** A point of a profile: its radius from the upright axis and its height, metres. */
export type ProfilePoint = readonly [radius: number, height: number];

/**
 * A profile turned about the upright axis into a closed mesh. The profile runs from the lower pole (radius 0) outward and
 * up to the upper pole (radius 0); every point between them has a radius over 0. A ring's normal is square to the line
 * through its two neighbours, so a profile that turns a corner over several points is smooth there.
 */
export function turned(profile: readonly ProfilePoint[], sides: number, fitM: number): GlassMesh {
  const n = profile.length;
  const positions: number[] = [], normals: number[] = [], indices: number[] = [], first: number[] = [];
  for (let k = 0; k < n; k += 1) {
    const [r, y] = profile[k];
    first.push(positions.length / 3);
    if (k === 0 || k === n - 1) { positions.push(0, y, 0); normals.push(0, k === 0 ? -1 : 1, 0); continue; }
    const a = profile[k - 1], b = profile[k + 1];
    const dr = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dr, dy) || 1;
    const out = dy / length, up = -dr / length;
    for (let j = 0; j < sides; j += 1) {
      const t = (TURN * j) / sides, c = Math.cos(t), s = Math.sin(t);
      positions.push(r * c, y, r * s); normals.push(out * c, up, out * s);
    }
  }
  for (let k = 0; k < n - 1; k += 1) {
    const low = k === 0, top = k + 1 === n - 1;
    for (let j = 0; j < sides; j += 1) {
      const j1 = (j + 1) % sides;
      const a = low ? first[0] : first[k] + j, b = low ? first[0] : first[k] + j1;
      const c = top ? first[n - 1] : first[k + 1] + j, d = top ? first[n - 1] : first[k + 1] + j1;
      if (!top) indices.push(b, c, d);
      if (!low) indices.push(a, c, b);
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: fitM };
}

/** How finely a rod is made: the faces round it, the points along a rounding and along a collar's bulge. */
export type RodShape = { readonly sides: number; readonly roundSteps: number; readonly collarSteps: number };

/**
 * The rod's profile about the middle of its box: a foot with a rounded edge, the straight rod with a collar at each mark,
 * and a flat top with a rounded edge (`round`: the rounding as a share of the radius; 1, a whole dome). `marks` are heights as shares of the rod's height from its foot, rising; a collar is
 * centred on its mark and held inside the rod's two ends.
 */
export function rodProfile(radiusM: number, heightM: number, marks: readonly number[], shape: RodShape = ROD, round: number = ROD.topRoundShare): ProfilePoint[] {
  const low = -heightM / 2, high = heightM / 2;
  const foot = radiusM * ROD.footRoundShare, top = radiusM * round;
  const out = radiusM * ROD.collarOutShare, tall = radiusM * ROD.collarTallShare;
  const points: ProfilePoint[] = [[0, low]];
  for (let k = 0; k <= shape.roundSteps; k += 1) {
    const t = (QUARTER * k) / shape.roundSteps;
    points.push([radiusM - foot + foot * Math.sin(t), low + foot - foot * Math.cos(t)]);
  }
  let reached = low + foot;
  for (const mark of marks) {
    const middle = Math.min(high - top - tall / 2, Math.max(reached + tall / 2, low + heightM * mark));
    if (middle - tall / 2 < reached) continue; // no room left for this collar under the top
    for (let k = 0; k <= shape.collarSteps; k += 1) {
      const t = (Math.PI * k) / shape.collarSteps;
      const y = middle - (tall / 2) * Math.cos(t);
      if (y > reached || k > 0) points.push([radiusM + out * Math.sin(t), y]);
    }
    reached = middle + tall / 2;
  }
  // A whole dome (`round` 1) ends in the upper pole itself: its last ring would have no radius, and is left out.
  for (let k = 0; k <= shape.roundSteps - (round < 1 ? 0 : 1); k += 1) {
    const t = (QUARTER * k) / shape.roundSteps;
    const y = high - top + top * Math.sin(t);
    if (y > reached || k > 0) points.push([radiusM - top + top * Math.cos(t), y]);
  }
  points.push([0, high]);
  return points;
}

/** The rod as one closed mesh, in metres about the middle of its box. */
export function rodMesh(radiusM: number, heightM: number, marks: readonly number[], shape: RodShape = ROD, round?: number): GlassMesh {
  return turned(rodProfile(radiusM, heightM, marks, shape, round), shape.sides, radiusM);
}

/**
 * A rod that narrows to its top, in metres about the middle of its box: a flat foot of `radiusM` whose edge is rounded as
 * the rod's foot is, and a flat top of `tip` times that radius (0: a point, a cone). The needle of an instrument and the
 * head of its arrow.
 */
export function taperMesh(radiusM: number, heightM: number, tip: number, sides: number): GlassMesh {
  const high = heightM / 2, foot = radiusM * ROD.footRoundShare, top: ProfilePoint[] = tip > 0 ? [[radiusM * tip, high]] : [];
  return turned([[0, -high], [radiusM - foot, -high], [radiusM, foot - high], ...top, [0, high]], sides, radiusM);
}

/**
 * Small marks in one plane as ONE mesh (one draw): each staged box a plain round bar of its own width and length at the least
 * count (`ROD.markSides` faces round it, no rounding: a hair 2 px wide shows no sides), turned in the plane by its own turn
 * and set at its place about the middle mark's.
 */
export function marksMesh(marks: readonly Pick<WorldObject, 'at' | 'box'>[]): GlassMesh {
  const [x, y] = marks[marks.length >> 1].at.position;
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  for (const mark of marks) {
    const bar = taperMesh(mark.box[0] / 2, mark.box[1], 1, ROD.markSides), turn = (mark.at.rotation[2] * Math.PI) / 180;
    const c = Math.cos(turn), s = Math.sin(turn), px = mark.at.position[0] - x, py = mark.at.position[1] - y, base = positions.length / 3;
    for (let v = 0; v < bar.positions.length; v += 3) {
      const [ax, ay, az] = bar.positions.subarray(v, v + 3), [nx, ny, nz] = bar.normals.subarray(v, v + 3);
      positions.push(px + ax * c - ay * s, py + ax * s + ay * c, az);
      normals.push(nx * c - ny * s, nx * s + ny * c, nz);
    }
    for (const index of bar.indices) indices.push(base + index);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: marks[0].box[0] / 2 };
}

/**
 * A star of `STAR.points` points in one plane as ONE mesh about its middle (the Moon's glass stars): each point a cone
 * (`taperMesh`) from the middle out, flattened toward the eye by `STAR.deep`; the long ones up, down and to the two sides,
 * a short one between each two. `halfWideM`: half the star's width, the reach of a side point. The points stand through
 * one another at the middle. The mesh's radius is a long point's at its root.
 */
export function starBody(halfWideM: number): GlassMesh {
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  for (let k = 0; k < STAR.points; k += 1) {
    const long = k % 2 === 0, reach = halfWideM * (!long ? STAR.diagonal : k === 0 ? STAR.up : k * 2 === STAR.points ? STAR.down : 1);
    const point = taperMesh(halfWideM * (long ? STAR.wide : STAR.wideDiagonal), reach, 0, STAR.sides), turn = (k * TURN) / STAR.points;
    const c = Math.cos(turn), s = Math.sin(turn), base = positions.length / 3;
    for (let v = 0; v < point.positions.length; v += 3) {
      // The cone stands on its foot at the star's middle; a flattened body's normal is the round one's with its depth divided back.
      const ax = point.positions[v], ay = point.positions[v + 1] + reach / 2, az = point.positions[v + 2] * STAR.deep;
      const nx = point.normals[v], ny = point.normals[v + 1], nz = point.normals[v + 2] / STAR.deep, length = Math.hypot(nx, ny, nz) || 1;
      positions.push(ax * c - ay * s, ax * s + ay * c, az);
      normals.push((nx * c - ny * s) / length, (nx * s + ny * c) / length, nz / length);
    }
    for (const index of point.indices) indices.push(base + index);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: halfWideM * STAR.wide * STAR.deep };
}

export const triangles = (mesh: GlassMesh): number => mesh.indices.length / 3;

/**
 * The instrument ring as ONE mesh about the middle of its box `[wide, high, deep]`: a round hoop (the family's ring, by
 * import) with a pointed mark out of it and one into it at each quarter (`taperMesh`, a cone), nine closed bodies in one
 * list, the whole turned about the upright until the circle is as wide as the box (the right side nearer the eye, as the
 * pictures have it: approved 04 and 06). The points stand outside the box: the stage's box is the ring without its pointed marks.
 */
export function ringBody(box: readonly [number, number, number]): GlassMesh {
  const [wide, high] = box, tubeM = (high * RING.tubeShare) / 2, R = high / 2 - tubeM, P = RING.point, long = high * P.lengthShare;
  const cos = Math.min(1, wide / high), sin = Math.sqrt(1 - cos * cos);
  const positions: number[] = [], normals: number[] = [], indices: number[] = [], radius: number[] = [];
  // One mesh into the lists: its upright laid along (px, py) in the ring's plane, its middle `at` along that, fitted by `fit`.
  const add = (mesh: GlassMesh, px: number, py: number, at: number, fit: number) => {
    const base = radius.length;
    for (let v = 0; v < mesh.positions.length; v += 3) {
      for (const [from, into, shift] of [[mesh.positions, positions, at], [mesh.normals, normals, 0]] as const) {
        const x = from[v] * py + from[v + 1] * px + px * shift, z = from[v + 2];
        into.push(x * cos - z * sin, from[v + 1] * py - from[v] * px + py * shift, z * cos + x * sin);
      }
      radius.push(fit);
    }
    for (const index of mesh.indices) indices.push(base + index);
  };
  add(ringMesh(R, tubeM, RING.sides, RING.tubeSides), 0, 1, 0, tubeM);
  for (let q = 0; q < 4; q += 1) for (const out of [1, -1]) {
    const foot = high * P.radiusShare[out > 0 ? 0 : 1];
    add(taperMesh(foot, long, 0, P.sides), Math.sin(QUARTER * q) * out, Math.cos(QUARTER * q) * out, out * R + tubeM * P.seatShare + long / 2, foot);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: new Float32Array(radius) };
}
