// The slab's mesh (kit/03-METHOD.md part 13): the lower 48 as one closed body. The top is the baked relief raised
// `RELIEF_TIMES`; the edge is the coast, cut straight down, with a bevel; a state line is a groove; a lake is a flat.
//
// The body is made in the stage's own metres THROUGH the function that lays the grid's plane on the stage (a turn, a
// squash north to south, a turn: not an even scale). A point goes through that function; a normal is made from the
// height's slope carried by the inverse transpose of the function's 2 x 2 part. So the body is handed to the glass with
// a model that is a shift alone, and the glass (which takes a normal by the model's own matrix) gets true normals.
// Heights are not squashed: a metre of height is a metre, raised over the land's east to west scale.
import type { GlassMesh } from '../glass/dress';
import { landSamplers, whole, type LandBaked, type LandReading, type LandSamplers, type Steps } from './baked';
import { gridOfTexel, type GridRectangle } from './projection';
import { BEVEL, BUILD, FLAT_RADIUS_M, FOOT_UNDER_M, GROOVE, LAKE, LATTICE, MESH_STEP_TEXELS, RELIEF_TIMES, TOP_PICTURE } from './settings';

/** Lays a point of the grid's plane (cells, x east and y north of the first point) on the stage: metres, x and z. The stage's. */
export type LandLay = (gridX: number, gridY: number) => readonly [number, number];

export interface LandMeshOptions {
  /** The grid's cell, metres on the ground (the data's meta.json). */
  cellMetres: number;
  /** The height of the coast's top over the mesh's own level 0 (the resting water), metres: the stage's slab thickness. */
  wallM: number;
  /** One lattice node every this many texels inland (the coast's are finer by the settings' `LATTICE`); the settings' own where none is given. */
  stepTexels?: number;
  /** How the ground is read into the top; the settings' own where none is given. */
  reading?: LandReading;
  /** The lines of the picture on the top; the settings' own where none is given. */
  lines?: { bellTexels: number; shoreAtTexels: number };
  /** The picture on the top with no line in it (the small first body: its lines come with the country's own body). */
  unlined?: boolean;
  /** How many times the ground's own heights the top stands, at the laying's scale; the settings' own (`RELIEF_TIMES`) where none is given. */
  reliefTimes?: number;
  /** The foot as a fan of one triangle a piece of the outline (THE FOOT AS A FAN, below), not the lattice's squares: for a box's piece. */
  footFan?: boolean;
  /** THE WALL AS A ROLLED EDGE (settings, `WALL_ROLL`): none, the wall is a flat face with level normals and the body's one radius. */
  wallRoll?: { radiusM: number; top: number; foot: number; /** The wall's outward directions evened along the coast this many times (none: each vertex its two pieces' mean, as before). */ evenPasses?: number; /** The wall's foot is moved level toward the outline evened the same number of times, by this many metres at most (none: the foot stands under the top's edge). */ footEvenM?: number };
  /** The ground's reading where it is already made (the land's work ahead, ./baked.ts); `reading` is then not read. */
  samplers?: LandSamplers;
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
  /** The whole body, closed: the top, the foot and the wall. */
  mesh: GlassMesh;
  /**
   * The same body's two sides, of the same vertices: `front` is what an eye over the land can see of it (the top and the wall),
   * `under` what faces away from that eye or stands in the water's mirror (the foot and the wall). Drawn so, a frame passes the
   * top once and not three times.
   */
  front: GlassMesh;
  under: GlassMesh;
  /** The whole body's triangles; `count` says how many are the top's, the foot's and the wall's, and the outline's pieces. */
  triangles: number;
  count: { top: number; foot: number; wall: number; pieces: number };
  vertices: number;
  /** The mesh's top over level 0 at a grid position, metres (the broad shape, the bevel and the lakes). */
  topAt(gridX: number, gridY: number): number;
  /** The mesh's top over level 0 at a point of the body's own (its x and z, metres): the laying walked back to the place. */
  topOver(x: number, z: number): number;
  /** Whether that point of the body's own is on the land (as `isLand` says of the grid's). */
  landOver(x: number, z: number): boolean;
  /** The top as the picture on it shows it there (the ridges and the grooves with it), metres over level 0. */
  shownAt(gridX: number, gridY: number): number;
  /** The ground's own height over the sea there, metres, as baked. */
  groundAt(gridX: number, gridY: number): number;
  /** The picture on the top: made when asked. */
  pictures(): LandPictures;
  /** The same pictures in slices of about `BUILD.sliceTexels` texels. */
  picturesSteps(): Steps<LandPictures>;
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
  return extentOfBox(baked.sheet.country, landBox(baked), rectangle);
}
/** The land's box on the country's picture, texels: west, north, east, south (the last two past the last texel of land). */
export function landBox(baked: LandBaked): [number, number, number, number] {
  const { width, height } = baked.sheet.country;
  const { channel, middle } = baked.sheet.lines.coast;
  let u0 = width, u1 = 0, v0 = height, v1 = 0;
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    if (baked.lines.data[(v * width + u) * 3 + channel]! <= middle) continue;
    if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
  }
  return [u0, v0, u1 + 1, v1 + 1];
}
/** A box of texels (`landBox`) on the grid. */
export function extentOfBox(country: { width: number; height: number }, box: readonly number[], rectangle: GridRectangle): GridRectangle {
  const nw = gridOfTexel(rectangle, country.width, country.height, box[0]!, box[1]!), se = gridOfTexel(rectangle, country.width, country.height, box[2]!, box[3]!);
  return { west: nw.x, east: se.x, south: se.y, north: nw.y };
}

export function buildLandMesh(baked: LandBaked, rectangle: GridRectangle, lay: LandLay, options: LandMeshOptions): LandMesh {
  return buildLandMeshOf(baked.sheet.country, rectangle, lay, { ...options, samplers: options.samplers ?? landSamplers(baked, options.reading), box: landBox(baked) });
}

/**
 * The body from a reading of the ground alone (the country's own, or the small first body's, ./first.ts), on the country's
 * picture of this size. The reading's fields may be smaller than the country's picture (its `per`): the picture on the top
 * is then of their size, and covers the texels they cover. `box`: the land's box on the country's picture (`landBox`).
 */
export function buildLandMeshOf(country: { width: number; height: number }, rectangle: GridRectangle, lay: LandLay, options: LandMeshOptions & { samplers: LandSamplers; box: readonly number[] }): LandMesh {
  return whole(buildLandMeshSteps(country, rectangle, lay, options));
}

/**
 * The same body in slices (./baked.ts, WORK IN SLICES): each `next()` does about `BUILD.sliceNodes` nodes of the lattice or
 * `BUILD.sliceVertices` vertices and gives way; walked to its end it is `buildLandMeshOf`, to the byte.
 */
export function* buildLandMeshSteps(country: { width: number; height: number }, rectangle: GridRectangle, lay: LandLay, options: LandMeshOptions & { samplers: LandSamplers; box: readonly number[] }): Steps<LandMesh> {
  const W = country.width, H = country.height;
  const step = options.stepTexels ?? MESH_STEP_TEXELS;
  const read = options.samplers;
  const drawn = options.lines ?? TOP_PICTURE;

  // The laying function's parts: where the picture's corner falls and what one texel east and one texel south add (its 2 x 2 part
  // on the picture). It is held to be flat (a turn, a squash, a turn, a shift): a fourth point is checked against the three.
  const stageOf = (u: number, v: number): readonly [number, number] => { const g = gridOfTexel(rectangle, W, H, u, v); return lay(g.x, g.y); };
  const o = stageOf(0, 0), ue = stageOf(W, 0), vs = stageOf(0, H), far = stageOf(W, H);
  const m00 = (ue[0] - o[0]) / W, m10 = (ue[1] - o[1]) / W, m01 = (vs[0] - o[0]) / H, m11 = (vs[1] - o[1]) / H;
  const reach = Math.hypot(far[0] - o[0], far[1] - o[1]);
  if (Math.hypot(o[0] + m00 * W + m01 * H - far[0], o[1] + m10 * W + m11 * H - far[1]) > 1e-6 * reach) throw new Error('land mesh flat');
  const det = m00 * m11 - m01 * m10;
  if (!(Math.abs(det) > 0)) throw new Error('land mesh area');
  const X = (u: number, v: number) => o[0] + m00 * u + m01 * v, Z = (u: number, v: number) => o[1] + m10 * u + m11 * v;
  // Metres on the stage to a texel along the laying's unsquashed line (the greater of the 2 x 2 part's two stretches): the land's
  // own scale. Heights and the widths of the bevel, the grooves and the shores go by it, so none of them is squashed.
  const sum = m00 * m00 + m01 * m01 + m10 * m10 + m11 * m11;
  const texelM = Math.sqrt((sum + Math.sqrt(Math.max(0, sum * sum - 4 * det * det))) / 2);
  const cellsATexel = (rectangle.east - rectangle.west) / W;
  const scale = texelM / (cellsATexel * options.cellMetres);
  const rise = (options.reliefTimes ?? RELIEF_TIMES) * scale;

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
  const normalAt = (u: number, v: number, d: number, out: number[]): void => {
    const du = (topY(u + d, v) - topY(u - d, v)) / (2 * d), dv = (topY(u, v + d) - topY(u, v - d)) / (2 * d);
    const gx = (m11 * du - m10 * dv) / det, gz = (-m01 * du + m00 * dv) / det;
    const l = Math.hypot(gx, 1, gz);
    out.push(-gx / l, 1 / l, -gz / l);
  };

  // THE LATTICE: fine along the coast, coarse inland. Its finest nodes stand `fine` texels apart; a square of the lattice is
  // halved again and again until it is wholly inland (every node of it further in from the outline than `band`) and no wider
  // than `inner` nodes, or wholly sea (dropped), or one fine square (cut by the outline where the outline crosses it). So the
  // outline, the bevel and the wall are carried at the fine step and the broad shape at the coarse one, inside the kit's
  // Large object. The picture's own rim is never land.
  const inner = LATTICE.innerTimes, root = Math.max(inner, LATTICE.rootTimes);
  const fine = step / inner;
  const nx = Math.ceil(W / (fine * root)) * root + 1, ny = Math.ceil(H / (fine * root)) * root + 1;
  const sd = new Float32Array(nx * ny);
  // What a slice has done so far, in nodes and in vertices; `rest` gives way once a slice has done its share.
  let done = 0;
  const due = (nodes: number, vertices = 0): boolean => { done += nodes / BUILD.sliceNodes + vertices / BUILD.sliceVertices; if (done < 1) return false; done = 0; return true; };
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const u = i * fine, v = j * fine;
      sd[j * nx + i] = u <= 0 || v <= 0 || u >= W - fine || v >= H - fine ? -1 : read.coast(u, v);
    }
    if (due(nx)) yield;
  }
  const CROSS_LEAST = 0.02;
  const crossing = (a: number, b: number): number => Math.min(1 - CROSS_LEAST, Math.max(CROSS_LEAST, sd[a]! / (sd[a]! - sd[b]!)));

  const positions: number[] = [], normals: number[] = [];
  let highest = { y: -Infinity, gridX: 0, gridY: 0 };
  // A vertex of the top: its normal is taken over half the square it was made for (the fine step at the coast, the coarse inland).
  const topVertex = (u: number, v: number, size: number): number => {
    const y = topY(u, v);
    positions.push(X(u, v), y, Z(u, v));
    normalAt(u, v, (size * fine) / 2, normals);
    if (y > highest.y) { const g = gridOfTexel(rectangle, W, H, u, v); highest = { y, gridX: g.x, gridY: g.y }; }
    return positions.length / 3 - 1;
  };
  const footY = -FOOT_UNDER_M;
  const footVertexAt = (x: number, z: number): number => { positions.push(x, footY, z); normals.push(0, -1, 0); return positions.length / 3 - 1; };
  const footVertex = (u: number, v: number): number => { positions.push(X(u, v), footY, Z(u, v)); normals.push(0, -1, 0); return positions.length / 3 - 1; };

  // Walked north-west, north-east, south-east, south-west, the land is on the walk's right on the picture; the stage's side of that
  // follows the laying function's handedness.
  const upIsWalk = det < 0;     // true where the walk's order is counter-clockwise seen from above on the stage

  /**
   * One face of the body (the top, or the foot) over the lattice: its triangles, and the pieces of the outline (pairs of its
   * vertices, in the walk's order). `innerMost` is the widest a square wholly inland may stay, in fine nodes; `band` how far in
   * from the outline the fine squares reach, texels. Both faces meet the outline at the same fine squares, so both end on the
   * same pieces and the wall between them closes the body.
   */
  const face = function* (innerMost: number, band: number, vertex: (u: number, v: number, size: number) => number, up: boolean): Steps<{ indices: number[]; cuts: number[] }> {
    const nodeVertex = new Int32Array(nx * ny).fill(-1), eastEdge = new Int32Array(nx * ny).fill(-1), southEdge = new Int32Array(nx * ny).fill(-1);
    const leaves: number[] = [];   // i, j, size
    const least = new Uint16Array(nx * ny);   // the narrowest square a node is a corner of, in fine nodes; 0 where it is no corner
    const corner = (n: number, size: number): void => { if (least[n] === 0 || size < least[n]!) least[n] = size; };
    const walk = (i0: number, j0: number, size: number, inland: boolean): void => {
      if (!inland) {
        let lo = Infinity, hi = -Infinity;
        for (let j = j0; j <= j0 + size; j++) for (let i = i0; i <= i0 + size; i++) { const d = sd[j * nx + i]!; if (d < lo) lo = d; if (d > hi) hi = d; }
        if (hi <= 0) return;
        inland = lo > band;
      }
      if (inland ? size <= innerMost : size === 1) {
        leaves.push(i0, j0, size);
        const n = j0 * nx + i0;
        corner(n, size); corner(n + size, size); corner(n + size * nx, size); corner(n + size * nx + size, size);
        return;
      }
      const half = size / 2;
      walk(i0, j0, half, inland); walk(i0 + half, j0, half, inland); walk(i0, j0 + half, half, inland); walk(i0 + half, j0 + half, half, inland);
    };
    for (let j = 0; j + root < ny; j += root) for (let i = 0; i + root < nx; i += root) { walk(i, j, root, false); if (due(root * root)) yield; }
    for (let n = 0; n < least.length; n++) {
      if (least[n]! > 0 && sd[n]! > 0) { nodeVertex[n] = vertex((n % nx) * fine, Math.floor(n / nx) * fine, least[n]!); if (due(1, 1)) yield; }
      else if ((n & 4095) === 0 && due(4096)) yield;
    }

    const indices: number[] = [], cuts: number[] = [];
    const triangle = (a: number, b: number, c: number): void => { if (upIsWalk === up) indices.push(a, b, c); else indices.push(a, c, b); };
    const east = (n: number): number => {
      if (sd[n]! > 0 === sd[n + 1]! > 0) return -1;
      if (eastEdge[n]! < 0) eastEdge[n] = vertex(((n % nx) + crossing(n, n + 1)) * fine, Math.floor(n / nx) * fine, 1);
      return eastEdge[n]!;
    };
    const south = (n: number): number => {
      if (sd[n]! > 0 === sd[n + nx]! > 0) return -1;
      if (southEdge[n]! < 0) southEdge[n] = vertex((n % nx) * fine, (Math.floor(n / nx) + crossing(n, n + nx)) * fine, 1);
      return southEdge[n]!;
    };
    const ring: number[] = [], isCrossing: boolean[] = [];
    const add = (at: number, cross: boolean) => { if (at >= 0) { ring.push(at); isCrossing.push(cross); } };
    for (let l = 0; l < leaves.length; l += 3) {
      if (due(1, 1)) yield;
      const i0 = leaves[l]!, j0 = leaves[l + 1]!, size = leaves[l + 2]!, n = j0 * nx + i0;
      ring.length = 0; isCrossing.length = 0;
      if (size === 1) {
        // A fine square's land, walked round its rim (its corners that are land and the crossings between), is one convex shape: a
        // fan of triangles. Two crossings next to each other on the walk are a piece of the outline: a piece of the wall.
        add(nodeVertex[n]!, false); add(east(n), true);
        add(nodeVertex[n + 1]!, false); add(south(n + 1), true);
        add(nodeVertex[n + nx + 1]!, false); add(east(n + nx), true);
        add(nodeVertex[n + nx]!, false); add(south(n), true);
        if (ring.length < 3) continue;
        for (let k = 1; k + 1 < ring.length; k++) triangle(ring[0]!, ring[k]!, ring[k + 1]!);
        for (let k = 0; k < ring.length; k++) {
          const next = (k + 1) % ring.length;
          if (isCrossing[k] && isCrossing[next]) cuts.push(ring[k]!, ring[next]!);
        }
        continue;
      }
      // A wider square, wholly inland: its rim holds its four corners and every vertex a finer square beside it has put on its
      // edges. Four alone are two triangles; more are a fan about the square's middle, so no edge is left open against a finer one.
      for (let i = i0; i < i0 + size; i++) add(nodeVertex[j0 * nx + i]!, false);
      for (let j = j0; j < j0 + size; j++) add(nodeVertex[j * nx + i0 + size]!, false);
      for (let i = i0 + size; i > i0; i--) add(nodeVertex[(j0 + size) * nx + i]!, false);
      for (let j = j0 + size; j > j0; j--) add(nodeVertex[j * nx + i0]!, false);
      if (ring.length === 4) { triangle(ring[0]!, ring[1]!, ring[2]!); triangle(ring[0]!, ring[2]!, ring[3]!); continue; }
      const middle = vertex((i0 + size / 2) * fine, (j0 + size / 2) * fine, size);
      for (let k = 0; k < ring.length; k++) triangle(middle, ring[k]!, ring[(k + 1) % ring.length]!);
    }
    return { indices, cuts };
  };

  // The top: fine over the bevel, the coarse step inland. The foot: flat, so as wide as a square may be.
  const top = yield* face(inner, BEVEL.widthM / texelM + LATTICE.bandTexels, topVertex, true);
  yield;
  // A foot of its own few triangles (`footFan`) is made after the wall, from the outline's pieces.
  const foot = options.footFan ? { indices: [] as number[], cuts: [] as number[] } : yield* face(root, 0, footVertex, false);
  yield;
  const cuts = top.cuts;

  // The wall: for each piece of the outline a face from the top's edge (under the bevel) straight down to the foot. A wall vertex
  // takes the mean of its two pieces' outward directions, so the wall turns smoothly round the coast and creases only at the bevel.
  const outward = new Map<number, [number, number]>();
  for (let c = 0; c < cuts.length; c += 2) {
    const a = cuts[c]!, b = cuts[c + 1]!;
    const dx = positions[b * 3]! - positions[a * 3]!, dz = positions[b * 3 + 2]! - positions[a * 3 + 2]!;
    const l = Math.hypot(dx, dz) || 1;
    // The land is on the walk's right on the picture. Seen from above on the stage (x to the right, z toward the eye) the walk runs
    // clockwise where the laying keeps the picture's hand, and the land is still on its right: outward is its left, (dz, -dx).
    const ox = (upIsWalk ? -dz : dz) / l, oz = (upIsWalk ? dx : -dx) / l;
    for (const vertex of [a, b]) { const sum = outward.get(vertex) ?? [0, 0]; sum[0] += ox; sum[1] += oz; outward.set(vertex, sum); }
  }
  // The wall's directions evened along the coast (`wallRoll.evenPasses`): each pass a vertex takes the mean of its own direction twice and its neighbours' along the
  // outline, so the wall's face turns smoothly round a bay. The top's places are not moved: the outline is as it was. The FOOT's place is (`wallRoll.footEvenM`, D2026 b): the
  // places are evened by the same passes and each foot vertex moves level toward its evened place, by that many metres at most, so the foot's line is not scalloped.
  const evenPasses = options.wallRoll?.evenPasses ?? 0;
  const footAt = new Map<number, [number, number]>(), footEvenM = options.wallRoll?.footEvenM ?? 0;
  if (evenPasses > 0) {
    const beside = new Map<number, number[]>();
    for (let c = 0; c < cuts.length; c += 2) { const a = cuts[c]!, b = cuts[c + 1]!; (beside.get(a) ?? beside.set(a, []).get(a)!).push(b); (beside.get(b) ?? beside.set(b, []).get(b)!).push(a); }
    const state = new Map<number, number[]>();
    for (const [vertex, sum] of outward) { const l = Math.hypot(sum[0], sum[1]) || 1; state.set(vertex, [sum[0] / l, sum[1] / l, positions[vertex * 3]!, positions[vertex * 3 + 2]!]); }
    for (let pass = 0; pass < evenPasses; pass++) {
      const was = new Map<number, number[]>();
      for (const [vertex, s] of state) was.set(vertex, [...s]);
      for (const [vertex, s] of state) {
        const others = beside.get(vertex) ?? [];
        for (let k = 0; k < 4; k++) { let v = 2 * was.get(vertex)![k]!; for (const other of others) v += was.get(other)![k]!; s[k] = v / (2 + others.length); }
      }
      yield;
    }
    for (const [vertex, s] of state) { outward.set(vertex, [s[0]!, s[1]!]); const dx = s[2]! - positions[vertex * 3]!, dz = s[3]! - positions[vertex * 3 + 2]!, k = Math.min(1, footEvenM / (Math.hypot(dx, dz) || 1)); footAt.set(vertex, [dx * k, dz * k]); }
  }
  yield;
  const wall: number[] = [];
  const wallTop = new Map<number, number>();
  // THE WALL AS A ROLLED EDGE: its top's normals lean up and its foot's down by the named parts, so the glass meets the
  // flat wall as a round one (its lines and its bend go by a face's tilt), by the wall's own radius.
  const roll = options.wallRoll, wallFrom = positions.length / 3;
  const leanTop = roll ? roll.top : 0, leanFoot = roll ? roll.foot : 0, flatTop = Math.sqrt(1 - leanTop * leanTop), flatFoot = Math.sqrt(1 - leanFoot * leanFoot);
  for (const [vertex, sum] of outward) {
    const l = Math.hypot(sum[0], sum[1]) || 1;
    wallTop.set(vertex, positions.length / 3);
    positions.push(positions[vertex * 3]!, positions[vertex * 3 + 1]!, positions[vertex * 3 + 2]!, positions[vertex * 3]! + (footAt.get(vertex)?.[0] ?? 0), footY, positions[vertex * 3 + 2]! + (footAt.get(vertex)?.[1] ?? 0));
    normals.push((sum[0] / l) * flatTop, leanTop, (sum[1] / l) * flatTop, (sum[0] / l) * flatFoot, leanFoot, (sum[1] / l) * flatFoot);
  }
  const wallTo = positions.length / 3;
  for (let c = 0; c < cuts.length; c += 2) {
    const a = wallTop.get(cuts[c]!)!, b = wallTop.get(cuts[c + 1]!)!;
    // Counter-clockwise seen from outside the land.
    if (upIsWalk) wall.push(a, a + 1, b + 1, a, b + 1, b); else wall.push(a, b + 1, a + 1, a, b, b + 1);
  }
  if (options.footFan && cuts.length > 0) {
    // THE FOOT AS A FAN: flat and under the water, it needs none of the outline's fine squares: one triangle a piece of the
    // outline, from the outline's middle, facing down. For an outline seen whole from its middle (a box, or a box with a
    // coast of shallow bays); where a piece is not, its triangle still lies in the foot's own plane, under the water.
    let mx = 0, mz = 0;
    for (const vertex of outward.keys()) { mx += positions[vertex * 3]!; mz += positions[vertex * 3 + 2]!; }
    const middle = footVertexAt(mx / outward.size, mz / outward.size);
    const under = new Map<number, number>();
    for (const vertex of outward.keys()) under.set(vertex, footVertexAt(positions[vertex * 3]!, positions[vertex * 3 + 2]!));
    for (let c = 0; c < cuts.length; c += 2) {
      const a = under.get(cuts[c]!)!, b = under.get(cuts[c + 1]!)!;
      const ax = positions[a * 3]! - positions[middle * 3]!, az = positions[a * 3 + 2]! - positions[middle * 3 + 2]!, bx = positions[b * 3]! - positions[middle * 3]!, bz = positions[b * 3 + 2]! - positions[middle * 3 + 2]!;
      // The triangle's own up or down by its turn seen from above: laid so that it faces down.
      if (az * bx - ax * bz > 0) foot.indices.push(middle, b, a); else foot.indices.push(middle, a, b);
    }
  }
  yield;

  // The picture on the top (asked of the glass as `slabTop`): at each texel the top's unit normal on the stage, from the top as
  // shown, by the same inverse transpose; and the lines, a state line and the shore's line. Made when first asked for.
  const picturesSteps = function* (): Steps<LandPictures> {
    const { tops, coasts, states, lakes } = read.at;
    // The picture is of the reading's own size: `per` of the country's texels to one of its own.
    const pw = read.width, ph = read.height, per = read.per, lined = options.unlined !== true;
    const shown = new Float32Array(pw * ph);
    for (let i = 0; i < shown.length; i++) { shown[i] = tops[i]! * rise - cut(coasts[i]!, lakes[i]!, states[i]!, true); if ((i + 1) % BUILD.sliceTexels === 0) yield; }
    const normal = new Uint8Array(pw * ph * 4), lines = new Uint8Array(pw * ph * 4);
    const byte = (x: number): number => Math.round(Math.min(1, Math.max(0, x * 0.5 + 0.5)) * 255);
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      const i = y * pw + x, e = y * pw + Math.min(pw - 1, x + 1), w = y * pw + Math.max(0, x - 1), s2 = Math.min(ph - 1, y + 1) * pw + x, n = Math.max(0, y - 1) * pw + x;
      const du = (shown[e]! - shown[w]!) / (2 * per), dv = (shown[s2]! - shown[n]!) / (2 * per);
      const gx = (m11 * du - m10 * dv) / det, gz = (-m01 * du + m00 * dv) / det, l = Math.hypot(gx, 1, gz);
      normal[i * 4] = byte(-gx / l); normal[i * 4 + 1] = byte(1 / l); normal[i * 4 + 2] = byte(-gz / l); normal[i * 4 + 3] = 255;
      const st = states[i]! / drawn.bellTexels, sh = (coasts[i]! - drawn.shoreAtTexels) / drawn.bellTexels;
      const line = lined && coasts[i]! > 0 ? Math.max(Math.exp(-st * st) * (1 - smooth(lakes[i]! + 0.5)), Math.exp(-sh * sh)) : 0;
      const amount = Math.round(line * 255);
      lines[i * 4] = amount; lines[i * 4 + 1] = amount; lines[i * 4 + 2] = amount; lines[i * 4 + 3] = 255;
      if ((i + 1) % BUILD.sliceTexels === 0) yield;
    }
    // A point of the body (x and z, metres) to the picture's u and v (0 to 1): the laying walked back, over the texels the picture covers.
    const cw = pw * per, ch = ph * per;
    const uvOfModel = [m11 / det / cw, -m01 / det / cw, (-m11 * o[0] + m01 * o[1]) / det / cw, -m10 / det / ch, m00 / det / ch, (m10 * o[0] - m00 * o[1]) / det / ch, 0, 0, 1];
    return { width: pw, height: ph, normal, lines, uvOfModel };
  };
  const pictures = (): LandPictures => whole(picturesSteps());

  const vertices = positions.length / 3;
  const radii = (): Float32Array => { const out = new Float32Array(vertices).fill(FLAT_RADIUS_M); out.fill(roll!.radiusM, wallFrom, wallTo); return out; };
  const shared = { positions: new Float32Array(positions), normals: new Float32Array(normals), radius: roll ? radii() : FLAT_RADIUS_M };
  yield;
  // The three lists of triangles, each laid into an array of its own size (no list is copied twice).
  const joined = (...lists: number[][]): Uint32Array => { const out = new Uint32Array(lists.reduce((sum, list) => sum + list.length, 0)); let at = 0; for (const list of lists) { out.set(list, at); at += list.length; } return out; };
  const mesh: GlassMesh = { ...shared, indices: joined(top.indices, foot.indices, wall) };
  const front: GlassMesh = { ...shared, indices: joined(top.indices, wall) };
  const under: GlassMesh = { ...shared, indices: joined(foot.indices, wall) };
  const texel = (gridX: number, gridY: number): [number, number] => [((gridX - rectangle.west) / (rectangle.east - rectangle.west)) * W, ((rectangle.north - gridY) / (rectangle.north - rectangle.south)) * H];
  return {
    mesh, front, under, triangles: mesh.indices.length / 3, vertices, scale, highest,
    count: { top: top.indices.length / 3, foot: foot.indices.length / 3, wall: wall.length / 3, pieces: cuts.length / 2 },
    topAt: (gridX, gridY) => topY(...texel(gridX, gridY)),
    topOver: (x, z) => topY((m11 * (x - o[0]) - m01 * (z - o[1])) / det, (-m10 * (x - o[0]) + m00 * (z - o[1])) / det),
    landOver: (x, z) => read.coast((m11 * (x - o[0]) - m01 * (z - o[1])) / det, (-m10 * (x - o[0]) + m00 * (z - o[1])) / det) > 0,
    shownAt: (gridX, gridY) => shownY(...texel(gridX, gridY)),
    groundAt: (gridX, gridY) => read.groundM(...texel(gridX, gridY)),
    pictures, picturesSteps,
    isLand: (gridX, gridY) => read.coast(...texel(gridX, gridY)) > 0,
    extent: extentOfBox(country, options.box, rectangle),
  };
}
