// The slab's mesh (kit/03-METHOD.md part 13): the lower 48 as one closed body. The top is the baked relief raised
// `RELIEF_TIMES`; the edge is the coast, cut straight down, with a bevel; a state line is a groove; a lake is a flat.
//
// The body is made in the stage's own metres THROUGH the function that lays the grid's plane on the stage (a turn, a
// squash north to south, a turn: not an even scale). A point goes through that function; a normal is made from the
// height's slope carried by the inverse transpose of the function's 2 x 2 part. So the body is handed to the glass with
// a model that is a shift alone, and the glass (which takes a normal by the model's own matrix) gets true normals.
// Heights are not squashed: a metre of height is a metre, raised over the land's east to west scale.
import type { GlassMesh } from '../glass/dress';
import { landSamplers, type LandBaked } from './baked';
import { gridOfTexel, type GridRectangle } from './projection';
import { BEVEL, FLAT_RADIUS_M, FOOT_UNDER_M, GROOVE, LAKE, MESH_STEP_TEXELS, RELIEF_TIMES, TOP_PICTURE } from './settings';

/** Lays a point of the grid's plane (cells, x east and y north of the first point) on the stage: metres, x and z. The stage's. */
export type LandLay = (gridX: number, gridY: number) => readonly [number, number];

export interface LandMeshOptions {
  /** The grid's cell, metres on the ground (the data's meta.json). */
  cellMetres: number;
  /** The height of the coast's top over the mesh's own level 0 (the resting water), metres: the stage's slab thickness. */
  wallM: number;
  /** One lattice node every this many texels; the settings' own where none is given. */
  stepTexels?: number;
}

/** The picture on the top, the country's own size: RGBA bytes row by row from the north-west. */
export interface LandPictures {
  width: number; height: number;
  /** The top's unit normal on the stage: x, y, z from -1..1 laid on 0..255 in r, g, b. */
  normal: Uint8Array;
  /** The lines (a state line, the shore's line): 0 none to 255 the line's middle, in r, g and b. */
  lines: Uint8Array;
  /** Nine numbers, row by row: a body's point (x, z, 1) to the picture's (u, v, 1), u and v from 0 to 1. */
  uvOfModel: readonly number[];
}

export interface LandMesh {
  mesh: GlassMesh;
  triangles: number;
  vertices: number;
  /** The mesh's top over level 0 at a grid position, metres (the broad shape, the bevel and the lakes). */
  topAt(gridX: number, gridY: number): number;
  /** The top as the picture on it shows it there (the ridges and the grooves with it), metres over level 0. */
  shownAt(gridX: number, gridY: number): number;
  /** The ground's own height over the sea there, metres, as baked. */
  groundAt(gridX: number, gridY: number): number;
  /** The picture on the top: made when asked. */
  pictures(): LandPictures;
  /** True where a grid position is land of the lower 48. */
  isLand(gridX: number, gridY: number): boolean;
  /** Slab metres to a metre of the ground, east to west. */
  scale: number;
  /** The land's box on the grid, cells. */
  extent: GridRectangle;
  /** The highest point of the top face: its height over level 0 and its grid position. */
  highest: { y: number; gridX: number; gridY: number };
}

const smooth = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

/** The land's box on the grid, from the baked outline: the least and most grid positions a texel of land lies on. */
export function landExtent(baked: LandBaked, rectangle: GridRectangle): GridRectangle {
  const { width, height } = baked.sheet.country;
  const { channel, middle } = baked.sheet.lines.coast;
  let u0 = width, u1 = 0, v0 = height, v1 = 0;
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    if (baked.lines.data[(v * width + u) * 3 + channel]! <= middle) continue;
    if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
  }
  const nw = gridOfTexel(rectangle, width, height, u0, v0), se = gridOfTexel(rectangle, width, height, u1 + 1, v1 + 1);
  return { west: nw.x, east: se.x, south: se.y, north: nw.y };
}

export function buildLandMesh(baked: LandBaked, rectangle: GridRectangle, lay: LandLay, options: LandMeshOptions): LandMesh {
  const W = baked.sheet.country.width, H = baked.sheet.country.height;
  const step = options.stepTexels ?? MESH_STEP_TEXELS;
  const read = landSamplers(baked);

  // The laying function's parts: where the picture's corner falls and what one texel east and one texel south add (its 2 x 2 part
  // on the picture). It is held to be flat (a turn, a squash, a turn, a shift): a fourth point is checked against the three.
  const stageOf = (u: number, v: number): readonly [number, number] => { const g = gridOfTexel(rectangle, W, H, u, v); return lay(g.x, g.y); };
  const o = stageOf(0, 0), ue = stageOf(W, 0), vs = stageOf(0, H), far = stageOf(W, H);
  const m00 = (ue[0] - o[0]) / W, m10 = (ue[1] - o[1]) / W, m01 = (vs[0] - o[0]) / H, m11 = (vs[1] - o[1]) / H;
  const reach = Math.hypot(far[0] - o[0], far[1] - o[1]);
  if (Math.hypot(o[0] + m00 * W + m01 * H - far[0], o[1] + m10 * W + m11 * H - far[1]) > 1e-6 * reach) throw new Error('the land is laid by a function that is not flat: the mesh takes a turn, a squash and a shift');
  const det = m00 * m11 - m01 * m10;
  if (!(Math.abs(det) > 0)) throw new Error('the land is laid by a function with no area');
  const X = (u: number, v: number) => o[0] + m00 * u + m01 * v, Z = (u: number, v: number) => o[1] + m10 * u + m11 * v;
  // Metres on the stage to a texel along the laying's unsquashed line (the greater of the 2 x 2 part's two stretches): the land's
  // own scale. Heights and the widths of the bevel, the grooves and the shores go by it, so none of them is squashed.
  const sum = m00 * m00 + m01 * m01 + m10 * m10 + m11 * m11;
  const texelM = Math.sqrt((sum + Math.sqrt(Math.max(0, sum * sum - 4 * det * det))) / 2);
  const cellsATexel = (rectangle.east - rectangle.west) / W;
  const scale = texelM / (cellsATexel * options.cellMetres);
  const rise = RELIEF_TIMES * scale;

  /** What the coast, a lake and a state line take from the top at a point: the bevel, the lake's sink and the groove, metres. */
  const cut = (coast: number, lake: number, state: number, grooved: boolean): number => {
    const inM = coast * texelM;
    const bevel = inM < BEVEL.widthM ? BEVEL.dropM * (1 - Math.max(0, inM) / BEVEL.widthM) ** 2 : 0;
    const flat = smooth((lake * texelM) / LAKE.shoreM + 0.5);
    const toLine = state * texelM;
    const groove = grooved && toLine < GROOVE.halfWidthM ? GROOVE.depthM * (1 - toLine / GROOVE.halfWidthM) ** 2 * (1 - flat) : 0;
    return bevel + groove + LAKE.sinkM * flat;
  };
  /** The mesh's top over level 0 at a point of the picture: the broad shape, the bevel and the lakes (the grooves are the picture's). */
  const topY = (u: number, v: number): number => options.wallM + read.meshM(u, v) * rise - cut(read.coast(u, v), read.lake(u, v), read.state(u, v), false);
  /** The top as the picture on it carries it: the ridges and the grooves with it. */
  const shownY = (u: number, v: number): number => options.wallM + read.topM(u, v) * rise - cut(read.coast(u, v), read.lake(u, v), read.state(u, v), true);
  /** The top face's normal there: the slope on the picture carried to the stage by the inverse transpose of the 2 x 2 part. */
  const d = step / 2;
  const normalAt = (u: number, v: number, out: number[]): void => {
    const du = (topY(u + d, v) - topY(u - d, v)) / (2 * d), dv = (topY(u, v + d) - topY(u, v - d)) / (2 * d);
    const gx = (m11 * du - m10 * dv) / det, gz = (-m01 * du + m00 * dv) / det;
    const l = Math.hypot(gx, 1, gz);
    out.push(-gx / l, 1 / l, -gz / l);
  };

  // The lattice, and which of its nodes are land. The picture's own rim is never land.
  const nx = Math.floor(W / step) + 1, ny = Math.floor(H / step) + 1;
  const sd = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) sd[j * nx + i] = i === 0 || j === 0 || i === nx - 1 || j === ny - 1 ? -1 : read.coast(i * step, j * step);

  const positions: number[] = [], normals: number[] = [], indices: number[] = [];
  // The top's vertices: a land node, or the point of a lattice edge where the outline crosses it.
  const nodeVertex = new Int32Array(nx * ny).fill(-1), eastEdge = new Int32Array(nx * ny).fill(-1), southEdge = new Int32Array(nx * ny).fill(-1);
  const uvOf: number[] = [];
  let highest = { y: -Infinity, gridX: 0, gridY: 0 };
  const topVertex = (u: number, v: number): number => {
    const y = topY(u, v);
    positions.push(X(u, v), y, Z(u, v));
    normalAt(u, v, normals);
    uvOf.push(u, v);
    if (y > highest.y) { const g = gridOfTexel(rectangle, W, H, u, v); highest = { y, gridX: g.x, gridY: g.y }; }
    return positions.length / 3 - 1;
  };
  const CROSS_LEAST = 0.02;
  const crossing = (a: number, b: number): number => Math.min(1 - CROSS_LEAST, Math.max(CROSS_LEAST, sd[a]! / (sd[a]! - sd[b]!)));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = j * nx + i;
    if (sd[n]! > 0) nodeVertex[n] = topVertex(i * step, j * step);
    if (i + 1 < nx && sd[n]! > 0 !== sd[n + 1]! > 0) eastEdge[n] = topVertex((i + crossing(n, n + 1)) * step, j * step);
    if (j + 1 < ny && sd[n]! > 0 !== sd[n + nx]! > 0) southEdge[n] = topVertex(i * step, (j + crossing(n, n + nx)) * step);
  }
  const topCount = positions.length / 3;

  // Each lattice square's land, walked round its rim (its corners that are land and the crossings between), is one convex shape:
  // a fan of triangles. Two crossings next to each other on the walk are a piece of the outline: a piece of the wall.
  // Walked north-west, north-east, south-east, south-west, the land is on the walk's right on the picture; the stage's side of that
  // follows the laying function's handedness.
  const upIsWalk = det < 0;     // true where the walk's order is counter-clockwise seen from above on the stage
  const cuts: number[] = [];    // pairs of top vertices: a piece of the outline, in the walk's order
  const ring: number[] = [], isCrossing: boolean[] = [];
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const n = j * nx + i;
    ring.length = 0; isCrossing.length = 0;
    const add = (vertex: number, cross: boolean) => { if (vertex >= 0) { ring.push(vertex); isCrossing.push(cross); } };
    add(nodeVertex[n]!, false); add(eastEdge[n]!, true);
    add(nodeVertex[n + 1]!, false); add(southEdge[n + 1]!, true);
    add(nodeVertex[n + nx + 1]!, false); add(eastEdge[n + nx]!, true);
    add(nodeVertex[n + nx]!, false); add(southEdge[n]!, true);
    if (ring.length < 3) continue;
    for (let k = 1; k + 1 < ring.length; k++) {
      if (upIsWalk) indices.push(ring[0]!, ring[k]!, ring[k + 1]!); else indices.push(ring[0]!, ring[k + 1]!, ring[k]!);
    }
    for (let k = 0; k < ring.length; k++) {
      const next = (k + 1) % ring.length;
      if (isCrossing[k] && isCrossing[next]) cuts.push(ring[k]!, ring[next]!);
    }
  }
  const topTriangles = indices.length / 3;

  // The bottom: the top's own vertices at the foot, facing down, each triangle turned over.
  const footY = -FOOT_UNDER_M;
  for (let n = 0; n < topCount; n++) { positions.push(positions[n * 3]!, footY, positions[n * 3 + 2]!); normals.push(0, -1, 0); }
  for (let t = 0; t < topTriangles; t++) indices.push(indices[t * 3]! + topCount, indices[t * 3 + 2]! + topCount, indices[t * 3 + 1]! + topCount);

  // The wall: for each piece of the outline a face from the top's edge (under the bevel) straight down to the foot. A wall vertex
  // takes the mean of its two pieces' outward directions, so the wall turns smoothly round the coast and creases only at the bevel.
  const outward = new Map<number, [number, number]>();
  const pieceOut: number[] = [];
  for (let c = 0; c < cuts.length; c += 2) {
    const a = cuts[c]!, b = cuts[c + 1]!;
    const dx = positions[b * 3]! - positions[a * 3]!, dz = positions[b * 3 + 2]! - positions[a * 3 + 2]!;
    const l = Math.hypot(dx, dz) || 1;
    // The land is on the walk's right on the picture. Seen from above on the stage (x to the right, z toward the eye) the walk runs
    // clockwise where the laying keeps the picture's hand, and the land is still on its right: outward is its left, (dz, -dx).
    const ox = (upIsWalk ? -dz : dz) / l, oz = (upIsWalk ? dx : -dx) / l;
    pieceOut.push(ox, oz);
    for (const vertex of [a, b]) { const sum = outward.get(vertex) ?? [0, 0]; sum[0] += ox; sum[1] += oz; outward.set(vertex, sum); }
  }
  const wallTop = new Map<number, number>();
  for (const [vertex, sum] of outward) {
    const l = Math.hypot(sum[0], sum[1]) || 1;
    wallTop.set(vertex, positions.length / 3);
    positions.push(positions[vertex * 3]!, positions[vertex * 3 + 1]!, positions[vertex * 3 + 2]!, positions[vertex * 3]!, footY, positions[vertex * 3 + 2]!);
    normals.push(sum[0] / l, 0, sum[1] / l, sum[0] / l, 0, sum[1] / l);
  }
  for (let c = 0; c < cuts.length; c += 2) {
    const a = wallTop.get(cuts[c]!)!, b = wallTop.get(cuts[c + 1]!)!;
    // Counter-clockwise seen from outside the land.
    if (upIsWalk) indices.push(a, a + 1, b + 1, a, b + 1, b); else indices.push(a, b + 1, a + 1, a, b, b + 1);
  }

  // The picture on the top (asked of the glass as `slabTop`): at each texel the top's unit normal on the stage, from the top as
  // shown, by the same inverse transpose; and the lines, a state line and the shore's line. Made when first asked for.
  const pictures = (): LandPictures => {
    const { tops, coasts, states, lakes } = read.at;
    const shown = new Float32Array(W * H);
    for (let i = 0; i < shown.length; i++) shown[i] = tops[i]! * rise - cut(coasts[i]!, lakes[i]!, states[i]!, true);
    const normal = new Uint8Array(W * H * 4), lines = new Uint8Array(W * H * 4);
    const byte = (x: number): number => Math.round(Math.min(1, Math.max(0, x * 0.5 + 0.5)) * 255);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, e = y * W + Math.min(W - 1, x + 1), w = y * W + Math.max(0, x - 1), s2 = Math.min(H - 1, y + 1) * W + x, n = Math.max(0, y - 1) * W + x;
      const du = (shown[e]! - shown[w]!) / 2, dv = (shown[s2]! - shown[n]!) / 2;
      const gx = (m11 * du - m10 * dv) / det, gz = (-m01 * du + m00 * dv) / det, l = Math.hypot(gx, 1, gz);
      normal[i * 4] = byte(-gx / l); normal[i * 4 + 1] = byte(1 / l); normal[i * 4 + 2] = byte(-gz / l); normal[i * 4 + 3] = 255;
      const st = states[i]! / TOP_PICTURE.stateTexels, sh = (coasts[i]! - TOP_PICTURE.shoreAtTexels) / TOP_PICTURE.shoreTexels;
      const line = coasts[i]! > 0 ? Math.max(Math.exp(-st * st) * (1 - smooth(lakes[i]! + 0.5)), Math.exp(-sh * sh)) : 0;
      const amount = Math.round(line * 255);
      lines[i * 4] = amount; lines[i * 4 + 1] = amount; lines[i * 4 + 2] = amount; lines[i * 4 + 3] = 255;
    }
    // A point of the body (x and z, metres) to the picture's u and v (0 to 1): the laying walked back.
    const uvOfModel = [m11 / det / W, -m01 / det / W, (-m11 * o[0] + m01 * o[1]) / det / W, -m10 / det / H, m00 / det / H, (m10 * o[0] - m00 * o[1]) / det / H, 0, 0, 1];
    return { width: W, height: H, normal, lines, uvOfModel };
  };

  const vertices = positions.length / 3;
  const mesh: GlassMesh = { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices), radius: FLAT_RADIUS_M };
  const texel = (gridX: number, gridY: number): [number, number] => [((gridX - rectangle.west) / (rectangle.east - rectangle.west)) * W, ((rectangle.north - gridY) / (rectangle.north - rectangle.south)) * H];
  return {
    mesh, triangles: indices.length / 3, vertices, scale, highest,
    topAt: (gridX, gridY) => topY(...texel(gridX, gridY)),
    shownAt: (gridX, gridY) => shownY(...texel(gridX, gridY)),
    groundAt: (gridX, gridY) => read.groundM(...texel(gridX, gridY)),
    pictures,
    isLand: (gridX, gridY) => read.coast(...texel(gridX, gridY)) > 0,
    extent: landExtent(baked, rectangle),
  };
}
