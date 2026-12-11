// The stage's shapes, made in code: each a closed mesh, outward normals, counter-clockwise faces, in metres about the
// middle of its box. Each is handed whole to the one glass (src/world/glass/dress.ts).
import type { GlassMesh } from '../glass/dress';
import type { WorldObject } from '../../core/frame';
import { ringMesh } from '../family/geometry';
import { tube } from '../small/geometry';
import { RIBBON, RING, ROD, STAR } from './settings';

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
 * A CUT star of `STAR.points` points in one plane as ONE mesh about its middle (the Moon's glass stars): the long points up,
 * down and to the two sides, a short one between each two. `halfWideM`: half the star's width, the reach of a side point.
 * The outline (the points' tips and the valleys where two points' sides meet) lies in the star's plane; the heart is lifted to
 * the star's own depth, before and behind, so each point's middle line is a ridge from the heart to its tip. Each of a point's
 * four facets (two sides of the ridge, before and behind) is flat pieces that meet at the tip, every piece with corners of
 * its own: a thin wedge along the outline, the face, a small face at the heart, and on the ridge's lit side a thin wedge along
 * the ridge (`STAR.line`, `STAR.face`, `STAR.heart`). The pieces carry normals that are not their own planes': the glass's rim
 * lights a wedge as a thin line and lies on a face as a pale veil that turns across it. The mesh's radius is the heart's depth.
 */
export function starBody(halfWideM: number): GlassMesh {
  const deepM = halfWideM * STAR.wide * STAR.deep, line = STAR.line;
  const arm = (k: number) => { const long = k % 2 === 0; return { reach: halfWideM * (!long ? STAR.diagonal : k === 0 ? STAR.up : k * 2 === STAR.points ? STAR.down : 1), wide: halfWideM * (long ? STAR.wide : STAR.wideDiagonal), turn: (k * TURN) / STAR.points }; };
  const at = (x: number, y: number, turn: number): [number, number] => { const c = Math.cos(turn), s = Math.sin(turn); return [x * c - y * s, x * s + y * c]; };
  const tips: [number, number][] = [], valleys: [number, number][] = [];
  for (let k = 0; k < STAR.points; k += 1) {
    const a = arm(k), b = arm((k + 1) % STAR.points);
    const ta = at(0, a.reach, a.turn), tb = at(0, b.reach, b.turn), p = at(-a.wide, 0, a.turn), q = at(b.wide, 0, b.turn);
    // Where the side of this point meets the side of the next: p + t (ta - p) = q + u (tb - q).
    const dx = ta[0] - p[0], dy = ta[1] - p[1], ex = tb[0] - q[0], ey = tb[1] - q[1], det = ex * dy - dx * ey || 1;
    const t = (ex * (q[1] - p[1]) - ey * (q[0] - p[0])) / det;
    tips.push(ta); valleys.push([p[0] + t * dx, p[1] + t * dy]);
  }
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  // One flat piece, wound to face `side` (before or behind). `normal`: one for the piece, or three, one a corner (a, b, c), so a
  // piece may turn across itself; the piece's own plane's where none is given.
  const cut = (side: number, a: readonly number[], b: readonly number[], c: readonly number[], normal?: readonly number[] | readonly (readonly number[])[]): void => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const turned = nz * side < 0, length = Math.hypot(nx, ny, nz) || 1, base = positions.length / 3;
    if (turned) { nx = -nx; ny = -ny; nz = -nz; }
    const own = [nx / length, ny / length, nz / length];
    const three = (normal && typeof normal[0] !== 'number' ? normal : [normal ?? own, normal ?? own, normal ?? own]) as readonly (readonly number[])[];
    const corners: [readonly number[], readonly number[]][] = turned ? [[a, three[0]], [c, three[2]], [b, three[1]]] : [[a, three[0]], [b, three[1]], [c, three[2]]];
    for (const [point, n] of corners) { positions.push(point[0], point[1], point[2]); normals.push(n[0], n[1], n[2]); }
    indices.push(base, base + 1, base + 2);
  };
  const mix = (a: readonly number[], b: readonly number[], share: number): number[] => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
  const unit = (x: number, y: number, z: number): number[] => { const length = Math.hypot(x, y, z) || 1; return [x / length, y / length, z / length]; };
  for (let k = 0; k < STAR.points; k += 1) {
    const before = valleys[(k + STAR.points - 1) % STAR.points], after = valleys[k], tip = tips[k], reach = Math.hypot(tip[0], tip[1]) || 1;
    const t = [tip[0], tip[1], 0], ux = tip[0] / reach, uy = tip[1] / reach;
    for (const side of [1, -1]) {
      const heart = [0, 0, side * deepM];
      for (const valley of [before, after]) {
        const v = [valley[0], valley[1], 0], along = valley[0] * ux + valley[1] * uy;
        // Away from the point's middle line, in the star's plane.
        const away = unit(valley[0] - along * ux, valley[1] - along * uy, 0);
        // Out of the outline's edge (valley to tip), in the star's plane, on the side away from the middle line.
        const ex = tip[0] - valley[0], ey = tip[1] - valley[1], sign = ey * away[0] - ex * away[1] > 0 ? 1 : -1;
        const out = unit(sign * ey, -sign * ex, 0);
        const edgeIn = mix(v, heart, line.edge), ridgeOut = mix(heart, v, line.ridge);
        const lit = away[0] * line.light[0] + away[1] * line.light[1] > 0;
        // The ridge's wedge, on its lit side only: one side of each ridge is a lit line and the other is not.
        if (lit) cut(side, heart, ridgeOut, t, unit(away[0], away[1], side * line.graze));
        // The face between the two lines: it leans by `STAR.face` at the ridge's line and at the outline's, the tip between the two.
        const [near, far] = lit ? STAR.face.lit : STAR.face.shade;
        cut(side, ridgeOut, edgeIn, t, [unit(away[0], away[1], side * near), unit(away[0], away[1], side * far), unit(away[0], away[1], (side * (near + far)) / 2)]);
        // A small face at the heart with the facet's own plane, lifted a hair off it: the heart's own light has a face to stand on.
        const lift = side * deepM * STAR.heart.lift, raised = [0, 0, heart[2] + lift], toValley = mix(heart, v, STAR.heart.share), toTip = mix(heart, t, STAR.heart.share);
        toValley[2] += lift; toTip[2] += lift;
        cut(side, raised, toValley, toTip);
        // The outline's wedge: its normal turns from `line.turn[0]` out of the star's plane at its inner line to `line.turn[1]` at the outline.
        cut(side, edgeIn, v, t, [unit(out[0], out[1], side * line.turn[0]), unit(out[0], out[1], side * line.turn[1]), unit(out[0], out[1], side * line.turn[1])]);
      }
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: deepM };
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

/**
 * Tonight's ribbon as ONE mesh about the middle piece's place (./settings.ts, `RIBBON`): the stage hands the tube's pieces,
 * each a length along the line (its box's first number) turned about the depth axis; their joints are the line. The tube
 * (the small icons' `tube`, by import) runs through the joints on a smooth line: between two joints `RIBBON.steps` rings
 * stand on the cubic through them whose slope at a joint is its two neighbours'. Its radius is half the pieces' thickness.
 */
export function ribbonBody(pieces: readonly WorldObject[]): GlassMesh {
  const RAD = Math.PI / 180, middle = pieces[pieces.length >> 1].at.position;
  const end = (piece: WorldObject, side: number): [number, number] => {
    const turn = piece.at.rotation[2] * RAD, half = (piece.box[0] / 2) * side;
    return [piece.at.position[0] + Math.cos(turn) * half - middle[0], piece.at.position[1] + Math.sin(turn) * half - middle[1]];
  };
  const joints: [number, number][] = [end(pieces[0], -1), ...pieces.map((piece) => end(piece, 1))];
  const path: [number, number][] = [];
  const at = (k: number) => joints[Math.min(joints.length - 1, Math.max(0, k))];
  for (let k = 0; k < joints.length - 1; k++) {
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    for (let step = 0; step < RIBBON.steps; step++) {
      const t = step / RIBBON.steps, t2 = t * t, t3 = t2 * t;
      path.push([0, 1].map((n) => ((-t3 + 2 * t2 - t) * a[n] + (3 * t3 - 5 * t2 + 2) * b[n] + (-3 * t3 + 4 * t2 + t) * c[n] + (t3 - t2) * d[n]) / 2) as [number, number]);
    }
  }
  path.push(joints[joints.length - 1]);
  return tube(path, pieces[0].box[1] / 2, RIBBON.sides);
}
