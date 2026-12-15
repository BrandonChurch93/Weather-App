// The stage's shapes, made in code: each a closed mesh, outward normals, counter-clockwise faces, in metres about the
// middle of its box. Each is handed whole to the one glass (src/world/glass/dress.ts).
import type { GlassMesh } from '../glass/dress';
import type { WorldObject } from '../../core/frame';
import { ringMesh } from '../family/geometry';
import { taperTube } from '../small/geometry';
import { ARCH, ARROW, DROP, RIBBON, RING, ROD, STAR } from './settings';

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
 * Small forms in one plane, each made about its own middle by `form`, turned in the plane by its mark's own turn and set at its
 * place about the middle mark's: the lists of one mesh, each vertex with its own form's radius.
 */
function placed(marks: readonly Pick<WorldObject, 'at' | 'box' | 'values'>[], form: (mark: Pick<WorldObject, 'at' | 'box' | 'values'>) => GlassMesh) {
  const [x, y] = marks[marks.length >> 1].at.position;
  const positions: number[] = [], normals: number[] = [], indices: number[] = [], radius: number[] = [];
  for (const mark of marks) {
    const bar = form(mark), turn = (mark.at.rotation[2] * Math.PI) / 180;
    const c = Math.cos(turn), s = Math.sin(turn), px = mark.at.position[0] - x, py = mark.at.position[1] - y, base = positions.length / 3;
    for (let v = 0; v < bar.positions.length; v += 3) {
      const [ax, ay, az] = bar.positions.subarray(v, v + 3), [nx, ny, nz] = bar.normals.subarray(v, v + 3);
      positions.push(px + ax * c - ay * s, py + ax * s + ay * c, az);
      normals.push(nx * c - ny * s, nx * s + ny * c, nz);
      radius.push(typeof bar.radius === 'number' ? bar.radius : bar.radius[v / 3]);
    }
    for (const index of bar.indices) indices.push(base + index);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: new Float32Array(radius) };
}

/**
 * Small marks in one plane as ONE mesh (one draw): each staged box a plain round bar of its own width and length at the least
 * count (`ROD.markSides` faces round it, no rounding: a hair 2 px wide shows no sides), turned in the plane by its own turn
 * and set at its place about the middle mark's.
 */
export function marksMesh(marks: readonly Pick<WorldObject, 'at' | 'box' | 'values'>[]): GlassMesh {
  return { ...placed(marks, (mark) => taperMesh(mark.box[0] / 2, mark.box[1], 1, ROD.markSides)), radius: marks[0].box[0] / 2 };
}

/**
 * The arch's tick marks as ONE mesh about the middle mark's place (LAB, cell arch, turn 6; ./settings.ts, `ARCH.sliver`): each a
 * small sliver of glass along its staged box's length, round about its own line. It is as wide as its box at the outer end and
 * round there (`dome`: the joints of the end, each how far from the end and how wide, in half widths; the last comes to the
 * end's point), and runs in a straight taper to the width its mark carries for the inner end (the value `ARCH.innerValue`).
 * By the small icons' `taperTube`, read only.
 */
export function sliversMesh(marks: readonly Pick<WorldObject, 'at' | 'box' | 'values'>[]): GlassMesh {
  return placed(marks, (mark) => {
    const half = mark.box[0] / 2, end = mark.box[1] / 2, inner = Number(mark.values[ARCH.innerValue]) / 2;
    const joints: [number, number][] = [[inner - end, inner], ...ARCH.sliver.dome.map(([back, wide]): [number, number] => [end - back * half, wide * half])];
    const body = taperTube(joints.map(([along]): [number, number] => [0, along]), (u) => joints[Math.round(u * (joints.length - 1))][1], ARCH.sliver.sides, 1);
    // Row 490: the normals turn about the mark's own length (`ARCH.sliver.leanDeg`), most where the face looks straight out and not at all at the
    // outline, so none looks behind the mark (one that did caught the low sun as a warm point): the glass's bright line is broad on one side and
    // thin on the other, and the form is as it was. A mark that lies has its normals turned toward the eye as well (`ARCH.sliver.lieFlat`, by how far
    // it lies from upright): its outline's bright lines thin away, so on the bright sky by the legs it is a dark quiet capsule and no white bar (D915).
    const lean = (ARCH.sliver.leanDeg * Math.PI) / 180, keep = 1 - ARCH.sliver.lieFlat * Math.abs(Math.sin((mark.at.rotation[2] * Math.PI) / 180));
    for (let v = 0; v < body.normals.length; v += 3) {
      const nx = body.normals[v], nz = body.normals[v + 2], round = Math.hypot(nx, nz), to = Math.atan2(nx, nz) + (round > 0 ? lean * (nz / round) : 0);
      const flat = Math.abs(to) <= Math.PI / 2 ? to * keep : Math.sign(to) * (Math.PI - (Math.PI - Math.abs(to)) * keep); body.normals[v] = round * Math.sin(flat); body.normals[v + 2] = round * Math.cos(flat);
    }
    return body;
  });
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

/** The cubic through four values, a share `t` of the way from the second to the third; its slope at each of those two is its two neighbours'. */
const smooth = (a: number, b: number, c: number, d: number, t: number): number => ((-t * t * t + 2 * t * t - t) * a + (3 * t * t * t - 5 * t * t + 2) * b + (-3 * t * t * t + 4 * t * t + t) * c + (t * t * t - t * t) * d) / 2;

/**
 * Tonight's ribbon as ONE mesh about the middle piece's place (./settings.ts, `RIBBON`): the stage hands the tube's pieces,
 * each a length along the line (its box's first number) turned about the depth axis; their joints are the line. The tube
 * (the small icons' `taperTube`, by import) runs through the joints on a smooth line: between two joints `RIBBON.steps` rings
 * stand on the cubic through them (`smooth`). Its radius at a joint is half the thickness of the two pieces that meet there
 * (their boxes' second number), and runs between joints on the same cubic: pieces of one thickness make a tube of one radius.
 */
export function ribbonBody(pieces: readonly WorldObject[]): GlassMesh {
  const RAD = Math.PI / 180, middle = pieces[pieces.length >> 1].at.position, last = pieces.length;
  const end = (piece: WorldObject, side: number): [number, number] => {
    const turn = piece.at.rotation[2] * RAD, half = (piece.box[0] / 2) * side;
    return [piece.at.position[0] + Math.cos(turn) * half - middle[0], piece.at.position[1] + Math.sin(turn) * half - middle[1]];
  };
  const near = (k: number) => Math.min(last, Math.max(0, k));
  const joints: [number, number][] = [end(pieces[0], -1), ...pieces.map((piece) => end(piece, 1))];
  const halves = joints.map((_, k) => (pieces[Math.max(0, k - 1)].box[1] + pieces[Math.min(last - 1, k)].box[1]) / 4);
  const path: [number, number][] = [];
  for (let k = 0; k < last; k++) {
    for (let step = 0; step < RIBBON.steps; step++) path.push([0, 1].map((n) => smooth(joints[near(k - 1)][n], joints[k][n], joints[k + 1][n], joints[near(k + 2)][n], step / RIBBON.steps)) as [number, number]);
  }
  path.push(joints[last]);
  const halfAt = (share: number): number => {
    const k = Math.min(last - 1, Math.floor(share * last));
    return smooth(halves[near(k - 1)], halves[k], halves[k + 1], halves[near(k + 2)], share * last - k);
  };
  return taperTube(path, halfAt, RIBBON.sides, RIBBON.round);
}

/**
 * The Sun's arch as ONE mesh about the middle object's place (LAB, cell arch; ./settings.ts, `ARCH`): the tube through the
 * pieces (`ribbonBody`) and the tick marks (`sliversMesh`; the objects that carry the value `ARCH.tickValue`), two lists
 * joined, each vertex with the radius of its own body.
 */
export function archBody(all: readonly WorldObject[], only?: 'tube' | 'marks'): GlassMesh {
  const origin = all[all.length >> 1].at.position;
  const ticks = all.filter((one) => typeof one.values[ARCH.tickValue] === 'number'), pieces = all.filter((one) => typeof one.values[ARCH.tickValue] !== 'number');
  const about = (place: readonly [number, number, number]): [number, number] => [place[0] - origin[0], place[1] - origin[1]];
  // `only` (row 490, the marks' own dress): the tube alone or the marks alone, each about the same origin, so two draws stand where the one did.
  return joined([...(only !== 'marks' ? [[ribbonBody(pieces), about(pieces[pieces.length >> 1].at.position)] as const] : []), ...(ticks.length && only !== 'tube' ? [[sliversMesh(ticks), about(ticks[ticks.length >> 1].at.position)] as const] : [])]);
}

/** Meshes joined into ONE (one draw), each shifted in its plane by its own two numbers, each vertex with the radius of its own body. */
export function joined(list: readonly (readonly [GlassMesh, readonly [number, number]])[]): GlassMesh {
  const positions: number[] = [], normals: number[] = [], indices: number[] = [], radius: number[] = [];
  for (const [mesh, shift] of list) {
    const base = radius.length;
    for (let v = 0; v < mesh.positions.length; v += 3) {
      positions.push(mesh.positions[v] + shift[0], mesh.positions[v + 1] + shift[1], mesh.positions[v + 2]);
      normals.push(mesh.normals[v], mesh.normals[v + 1], mesh.normals[v + 2]);
      radius.push(typeof mesh.radius === 'number' ? mesh.radius : mesh.radius[v / 3]);
    }
    for (const index of mesh.indices) indices.push(base + index);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: new Float32Array(radius) };
}

/**
 * The drop's outline as a profile about the middle of its box (LAB, cell humidity; ./settings.ts, `DROP`): from the floor's pole
 * to the cap's, `DROP.steps` rings between two stations on the cubic through them whose slope at a station is its two neighbours'.
 */
export function dropProfile(box: readonly [number, number, number]): ProfilePoint[] {
  const stations = DROP.outline, at = (k: number) => stations[Math.min(stations.length - 1, Math.max(0, k))];
  const points: ProfilePoint[] = [];
  for (let k = 0; k < stations.length - 1; k += 1) {
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    for (let step = 0; step < DROP.steps; step += 1) {
      const t = step / DROP.steps, t2 = t * t, t3 = t2 * t;
      const [up, half] = [0, 1].map((n) => ((-t3 + 2 * t2 - t) * a[n] + (3 * t3 - 5 * t2 + 2) * b[n] + (-3 * t3 + 4 * t2 + t) * c[n] + (t3 - t2) * d[n]) / 2);
      if (k > 0 || step > 0) points.push([Math.max(0, half) * box[0], (up - 0.5) * box[1]]);
      else points.push([0, (up - 0.5) * box[1]]);
    }
  }
  points.push([0, (stations[stations.length - 1][0] - 0.5) * box[1]]);
  return points;
}

/** The drop's two bodies' profiles, cut at the water's top (`level`: a share of the box's height from its lowest point): [the water's, the air's]. */
export function dropCut(box: readonly [number, number, number], level: number): [ProfilePoint[], ProfilePoint[]] {
  const profile = dropProfile(box), edge = DROP.edgeShare * box[1];
  const low = profile[0][1] + 2 * edge, high = profile[profile.length - 1][1] - 2 * edge;
  const y = Math.min(high, Math.max(low, (level - 0.5) * box[1]));
  const halfAt = (height: number): number => {
    for (let k = 1; k < profile.length; k += 1) if (profile[k][1] >= height) { const a = profile[k - 1], b = profile[k]; return a[0] + ((b[0] - a[0]) * (height - a[1])) / (b[1] - a[1] || 1); }
    return 0;
  };
  const rim: ProfilePoint = [Math.max(edge / 2, halfAt(y) - edge), y];
  return [
    [...profile.filter((point) => point[1] < y - edge), [halfAt(y - edge), y - edge], rim, [0, y]],
    [[0, y], rim, [halfAt(y + edge), y + edge], ...profile.filter((point) => point[1] > y + edge)],
  ];
}

/** The level a drop's staged object carries (`DROP.levelValue`); the box's middle where it carries none. */
const levelOf = (drop: Pick<WorldObject, 'values'>): number => { const level = drop.values[DROP.levelValue]; return typeof level === 'number' ? level : 0.5; };

/**
 * A plain round bar that lies level along a path of points in space (two, or more: short lengths, one after another, so that the
 * bar follows a curved wall), `sides` faces round it, flat ends: a hair on a curved wall.
 */
export function barMesh(path: readonly (readonly [number, number, number])[], radiusM: number, sides: number): GlassMesh {
  const last = path.length - 1, positions: number[] = [], normals: number[] = [], indices: number[] = [];
  // The bar's level direction at a joint: from the joint before it to the one after.
  const along = (k: number): [number, number] => {
    const a = path[Math.max(0, k - 1)], b = path[Math.min(last, k + 1)], length = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    return [(b[0] - a[0]) / length, (b[2] - a[2]) / length];
  };
  // Round the bar at each joint: the upright first, then the level line square to the bar (the bar's direction crossed with the upright).
  for (let k = 0; k <= last; k += 1) {
    const [wx, wz] = along(k), at = path[k];
    for (let j = 0; j < sides; j += 1) {
      const t = (TURN * j) / sides, up = Math.cos(t), side = Math.sin(t);
      positions.push(at[0] - wz * side * radiusM, at[1] + up * radiusM, at[2] + wx * side * radiusM); normals.push(-wz * side, up, wx * side);
    }
  }
  const [ax, az] = along(0), [bx, bz] = along(last), ends = (last + 1) * sides;
  positions.push(path[0][0], path[0][1], path[0][2], path[last][0], path[last][1], path[last][2]); normals.push(-ax, 0, -az, bx, 0, bz);
  for (let j = 0; j < sides; j += 1) {
    const j1 = (j + 1) % sides;
    for (let k = 0; k < last; k += 1) indices.push(k * sides + j, k * sides + j1, (k + 1) * sides + j, k * sides + j1, (k + 1) * sides + j1, (k + 1) * sides + j);
    indices.push(ends, j1, j, ends + 1, last * sides + j, last * sides + j1);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: radiusM };
}

/**
 * The drop's LEAN (`DROP.outline`, each station's third number): a body about the box's middle with every point moved sideways
 * by its height's own centre, the stations' centres joined by straight lines (the box's width times the share; under the first
 * station and over the last, theirs). The picture's drop is not upright: its middle stands further left the higher it is.
 */
function leaned(mesh: GlassMesh, box: readonly [number, number, number]): GlassMesh {
  const stations = DROP.outline, last = stations.length - 1;
  for (let v = 0; v < mesh.positions.length; v += 3) {
    const height = mesh.positions[v + 1] / box[1] + 0.5;
    let k = 1;
    while (k < last && stations[k][0] < height) k += 1;
    const a = stations[k - 1], b = stations[k], t = Math.min(1, Math.max(0, (height - a[0]) / (b[0] - a[0])));
    mesh.positions[v] += (a[2] + (b[2] - a[2]) * t) * box[0];
  }
  return mesh;
}

/**
 * THE WATER INSIDE the drop (LAB, cell humidity, turn 6; ./settings.ts, `DROP.wall`, `DROP.meniscus`): its profile about the box's
 * middle. Its outline is the drop's set in along the outline's own normal by the wall of that height; its top stands at the level
 * (`level`: a share of the box's height from its lowest point) and rises to the wall as a meniscus.
 */
export function dropInside(box: readonly [number, number, number], level: number): ProfilePoint[] {
  const profile = dropProfile(box), last = profile.length - 1, edge = DROP.edgeShare * box[1];
  const wallAt = (height: number): number => {
    const stations = DROP.wall, end = stations.length - 1;
    let k = 1;
    while (k < end && stations[k][0] < height) k += 1;
    const a = stations[k - 1], b = stations[k], t = Math.min(1, Math.max(0, (height - a[0]) / (b[0] - a[0])));
    return (a[1] + (b[1] - a[1]) * t) * box[0];
  };
  // Each point moved in along the outline's normal there (square to the line through its two neighbours).
  const inner: ProfilePoint[] = profile.map((point, k) => {
    const a = profile[Math.max(0, k - 1)], b = profile[Math.min(last, k + 1)], length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, wall = wallAt(point[1] / box[1] + 0.5);
    return [k === 0 ? 0 : point[0] - (wall * (b[1] - a[1])) / length, point[1] + (wall * (b[0] - a[0])) / length];
  });
  const halfAt = (height: number): number => {
    for (let k = 1; k < inner.length; k += 1) if (inner[k][1] >= height) { const a = inner[k - 1], b = inner[k]; return a[0] + ((b[0] - a[0]) * (height - a[1])) / (b[1] - a[1] || 1); }
    return 0;
  };
  const rise = DROP.meniscus.riseShare * box[1], reach = DROP.meniscus.reachShare * box[0];
  const y = Math.min(profile[last][1] - 2 * edge - rise, Math.max(inner[0][1] + 2 * edge, (level - 0.5) * box[1])), crest = y + rise;
  const rim = halfAt(crest) - edge;
  const top: ProfilePoint[] = [];
  for (let n = 1; n <= DROP.meniscus.steps; n += 1) { const t = n / DROP.meniscus.steps; top.push([rim - reach * t, y + rise * (1 - t) * (1 - t)]); }
  return [inner[0], ...inner.filter((point, k) => k > 0 && point[0] > 0 && point[1] > inner[0][1] && point[1] < crest - edge), [halfAt(crest - edge), crest - edge], [rim, crest], ...top, [0, y]];
}

/** THE WATER in the drop (turn 6: the body inside the shell, `dropInside`): ONE mesh about the box's middle. */
export function dropWater(drops: readonly WorldObject[]): GlassMesh {
  return leaned(turned(dropInside(drops[0].box, levelOf(drops[0])), DROP.sides, drops[0].box[0] / 2), drops[0].box);
}

/** THE BEAD that hangs under the drop and THE GAUGE MARKS on its wall (`DROP.marks`): ONE mesh about the box's middle (turn 6: a body of their own, drawn last). */
export function dropTrim(drops: readonly WorldObject[]): GlassMesh {
  const box = drops[0].box, bead = DROP.beadShare * box[1], marks = DROP.marks, profile = dropProfile(box);
  const ball: ProfilePoint[] = [];
  for (let k = 0; k <= DROP.beadSteps; k += 1) { const t = (Math.PI * k) / DROP.beadSteps; ball.push([k === 0 || k === DROP.beadSteps ? 0 : bead * Math.sin(t), -bead * Math.cos(t)]); }
  const hairs: (readonly [GlassMesh, readonly [number, number]])[] = [];
  for (let k = 0; k < marks.count; k += 1) {
    const y = (marks.from + ((marks.to - marks.from) * k) / (marks.count - 1) - 0.5) * box[1];
    let half = 0;
    for (let n = 1; n < profile.length; n += 1) if (profile[n][1] >= y) { const a = profile[n - 1], b = profile[n]; half = a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1); break; }
    // On the body's face toward the eye (+z), from the left: each end stands on the round of the body at its height.
    const from = marks.inShare * box[0] - half, to = Math.min(0, from + (k % marks.longEach === 0 ? marks.longShare : marks.shortShare) * box[0]);
    const onFace = (x: number): [number, number, number] => [x, y, Math.sqrt(Math.max(0, half * half - x * x))];
    // TURN 5: in short lengths (`pieceShare`), each joint on the face, so the hair lies on the round its whole length.
    const pieces = Math.max(1, Math.ceil((to - from) / (marks.pieceShare * box[0])));
    if (to > from) hairs.push([barMesh(Array.from({ length: pieces + 1 }, (_, n) => onFace(from + ((to - from) * n) / pieces)), marks.hairShare * box[0], marks.sides), [0, 0]]);
  }
  return leaned(joined([[turned(ball, DROP.sides, bead), [0, bead - box[1] / 2]], ...hairs]), box);
}

/** THE SHELL of the drop (turn 6: the WHOLE drop, floor to cap): ONE mesh about the box's middle. */
export function dropAir(drops: readonly WorldObject[]): GlassMesh {
  return leaned(turned(dropProfile(drops[0].box), DROP.sides, drops[0].box[0] / 2), drops[0].box);
}

/**
 * A FLAT BARBED BLADE in one plane as ONE closed mesh about the middle of its box `[wide, long, deep]` (LAB, rows 277 and 204; the
 * head of Wind's arrow and the barb at its tail): the tip at the top, a barb at each lower corner, a notch between them `notch` of
 * the length up, and a ridge from the notch to the tip, `deep` thick at the notch, before and behind. Fourteen flat pieces, each with
 * corners of its own: on each side of the ridge, before and behind, a face and a thin wedge along the outline (`ARROW.head.edge` of
 * the way from the barb to the ridge's foot), and the notch's wall in three. A piece's normals are not its plane's: a face's turn
 * across it as a round body's would (`round`: off the ridge at the ridge's foot, out of the outline at the wedge's inner line, toward
 * the tip at the tip), so what is seen through it bends; a wedge's turn out of the plane toward the outline (`turn`), so the glass's
 * rim lights the outline as a line.
 */
export function bladeMesh(wide: number, long: number, deep: number, notch: number = ARROW.head.notch): GlassMesh {
  const H = ARROW.head, tip = [0, long / 2, 0], ny = long * notch - long / 2;
  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  const unit = (x: number, y: number, z: number): number[] => { const length = Math.hypot(x, y, z) || 1; return [x / length, y / length, z / length]; };
  const piece = (a: readonly number[], b: readonly number[], c: readonly number[], n: readonly (readonly number[])[]): void => {
    const base = positions.length / 3;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const own = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    // Wound so the piece's own plane faces the way its first normal does.
    const turned = own[0] * n[0][0] + own[1] * n[0][1] + own[2] * n[0][2] < 0;
    for (const [point, normal] of turned ? [[a, n[0]], [c, n[2]], [b, n[1]]] : [[a, n[0]], [b, n[1]], [c, n[2]]]) { positions.push(point[0], point[1], point[2]); normals.push(normal[0], normal[1], normal[2]); }
    indices.push(base, base + 1, base + 2);
  };
  for (const hand of [1, -1]) {
    const barb = [(hand * wide) / 2, -long / 2, 0];
    // Out of the outline's edge (barb to tip) in the blade's plane, and out of the notch's wall (toward the tail and the middle line).
    const out = unit(hand * long, wide / 2, 0), wall = unit(-hand * (ny + long / 2), -wide / 2, 0);
    const inset = (side: number): number[] => [barb[0] * (1 - H.edge), barb[1] + (ny - barb[1]) * H.edge, (side * deep * H.edge) / 2];
    for (const side of [1, -1]) {
      const ridge = [0, ny, (side * deep) / 2], edgeIn = inset(side);
      piece(ridge, edgeIn, tip, [unit(hand * H.round.ridge, 0, side), unit(out[0] * H.round.edge, out[1] * H.round.edge, side), unit(0, H.round.tip, side)]);
      piece(edgeIn, barb, tip, [unit(out[0], out[1], side * H.turn[0]), unit(out[0], out[1], side * H.turn[1]), unit(out[0], out[1], side * H.turn[1])]);
    }
    piece([0, ny, deep / 2], [0, ny, -deep / 2], inset(-1), [wall, wall, wall]);
    piece([0, ny, deep / 2], inset(-1), inset(1), [wall, wall, wall]);
    piece(inset(1), inset(-1), barb, [wall, wall, wall]);
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: deep / 2 };
}

/**
 * WIND'S ARROW'S TWO BODIES (LAB, rows 277 and 204; ./settings.ts, `ARROW`), each ONE mesh about the middle of its staged box. The
 * head (the box with a tip): the barbed blade as wide and as long as the box, with a stub of the shaft from its foot into its
 * notch. The shaft (the other): a rod that narrows from its tail to the head, a round boss at the hub (`hubAt`: its height as a
 * share of the shaft's, from the tail; a lens, its axis toward the eye) and one small blade at the tail.
 */
export function arrowBody(box: readonly [number, number, number], head: boolean, hubAt: number, sides: number): GlassMesh {
  const [wide, long, deep] = box;
  if (head) {
    const stub = long * ARROW.head.notch;
    return joined([[bladeMesh(wide, long, deep * ARROW.head.deep), [0, 0]], [taperMesh((deep / 2) * ARROW.shaft.tip, stub, 1, sides), [0, stub / 2 - long / 2]]]);
  }
  const S = ARROW.shaft, B = ARROW.boss, T = ARROW.tail, half = (wide * B.deep) / 2, radius = (wide * B.wide) / 2;
  const profile: ProfilePoint[] = [[0, -half]];
  for (let k = 1; k < B.steps; k += 1) { const t = (Math.PI * k) / B.steps; profile.push([radius * Math.sin(t), -half * Math.cos(t)]); }
  profile.push([0, half]);
  const boss = turned(profile, B.sides, half);
  // The lens's axis from upright to toward the eye: a quarter turn about the east.
  for (const list of [boss.positions, boss.normals]) for (let v = 0; v < list.length; v += 3) { const y = list[v + 1]; list[v + 1] = -list[v + 2]; list[v + 2] = y; }
  const barb = wide * T.long;
  return joined([[taperMesh((wide / 2) * S.foot, long, S.tip / S.foot, sides), [0, 0]], [boss, [0, long * (hubAt - 0.5)]], [bladeMesh(wide * T.wide, barb, wide * T.deep), [0, barb / 2 - long / 2 + wide * T.at]]]);
}
