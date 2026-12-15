// A PIECE OF THE LAND (kit/spec/MOTION.md 12.8: the Storm page's slab "is a piece of the map"): the ground under a box of
// the stage, read again at the box's own size so that the land's one machine (./mesh.ts) makes a body of it. The piece
// is a picture of its own, square to the box, a rim of sea round it: its outline is the box, or the coast where the sea
// comes inside the box. Its heights are the country's reading drawn out smooth (a bell over four of the country's texels
// each way, so no texel's edge is seen at many times its size) and counted from the ground at one point of the stage,
// which then lies level with the slab's top. Nothing here reads a file or a clock.
import { samplersOf, type LandSamplers, type Steps } from './baked';
import type { LandLay } from './mesh';
import { texelOf, type GridRectangle } from './projection';
import { BUILD, STORM_SLAB } from './settings';

/** A box of the stage as its top is seen from over it: its middle (x, z), its width (x) and depth (z) before the turn, and its turn about the upright, degrees. */
export interface PieceBox { centre: readonly [number, number]; widthM: number; depthM: number; turnDeg: number }

export interface Piece {
  /** The piece's own picture, texels; `texelM` metres of the stage each. */
  width: number; height: number; texelM: number;
  /** The reading at the piece's own size (the machine's `samplers`). */
  samplers: LandSamplers;
  /** The piece's own grid: one cell a texel, the north row first (the machine's `rectangle`), and metres of the ground to a cell. */
  rectangle: GridRectangle; cellMetres: number;
  /** A point of the piece's grid on the stage, metres from the box's middle (the machine's laying). */
  lay: LandLay;
  /** Metres of the stage to a metre of the ground, along the laying's unsquashed line. */
  scale: number;
  /** The ground's height that lies level with the slab's top, metres over the sea. */
  levelM: number;
  /** How many pieces of the valleys' lines the piece's face carries; the pieces, four numbers each (the two ends' x and z, metres from the box's middle); a point of those metres on the piece's grid. */
  valleys: number; valleyLines: number[]; gridOf(x: number, z: number): readonly [number, number];
  /** The shore's line: the country's own coast where it runs over the piece's face, in pieces of four numbers as the valleys' (settings, STORM_SLAB.shore). */
  shoreLines: number[];
  /** How far in from the box's near side the piece's outline stands at `u` texels across, texels (0: the box's own side). */
  nearIn(u: number): number;
}

/**
 * THE NEAR EDGE THAT IS NOT THE BOX'S STRAIGHT SIDE (approved iPhone 13: the slab's near edge is an outline of bays and
 * points). The outline stands in from the box's near side by up to `depthM`: `ground` of that by the ground's own height
 * a little inside the edge (in where the ground is low, out where it is high), the rest by bays `bayM` long on the stage,
 * bent so no two are alike. `sharp`: over 1 the bays are narrow cuts between broad points.
 */
export interface NearEdgeSet { depthM: number; ground: number; bayM: number; sharp: number }

/** The laying's flat parts: the stage's point of the grid's (0, 0) and what one cell east and one cell north add. Thrown where the laying is not flat. */
export function flatOf(lay: LandLay, rectangle: GridRectangle): { o: readonly [number, number]; east: readonly [number, number]; north: readonly [number, number] } {
  const w = rectangle.east - rectangle.west, h = rectangle.north - rectangle.south;
  const a = lay(rectangle.west, rectangle.south), b = lay(rectangle.east, rectangle.south), c = lay(rectangle.west, rectangle.north), d = lay(rectangle.east, rectangle.north);
  const east = [(b[0] - a[0]) / w, (b[1] - a[1]) / w] as const, north = [(c[0] - a[0]) / h, (c[1] - a[1]) / h] as const;
  const reach = Math.hypot(d[0] - a[0], d[1] - a[1]);
  if (Math.hypot(a[0] + east[0] * w + north[0] * h - d[0], a[1] + east[1] * w + north[1] * h - d[1]) > 1e-6 * reach) throw new Error('land piece flat');
  return { o: [a[0] - east[0] * rectangle.west - north[0] * rectangle.south, a[1] - east[1] * rectangle.west - north[1] * rectangle.south], east, north };
}

/** Metres of the stage to one cell of the grid along the laying's unsquashed line (the greater of its two stretches). */
export function layStretch(lay: LandLay, rectangle: GridRectangle): number {
  const { east, north } = flatOf(lay, rectangle);
  const sum = east[0] * east[0] + east[1] * east[1] + north[0] * north[0] + north[1] * north[1], det = east[0] * north[1] - north[0] * east[1];
  return Math.sqrt((sum + Math.sqrt(Math.max(0, sum * sum - 4 * det * det))) / 2);
}

/**
 * A laying grown `times` about a point of the grid, that point put at `to` on the stage: the same ground, the same way
 * round, at another size. For a piece of the map seen from near (the Storm page's slab).
 */
export function grownLay(lay: LandLay, about: { x: number; y: number }, times: number, to: readonly [number, number] = [0, 0]): LandLay {
  const middle = lay(about.x, about.y);
  return (gridX, gridY) => { const at = lay(gridX, gridY); return [to[0] + (at[0] - middle[0]) * times, to[1] + (at[1] - middle[1]) * times]; };
}

/** The bell's four weights at a share `t` between two texels (a cubic B-spline: smooth to its second slope). */
function bell(t: number, out: Float64Array): void {
  const s = 1 - t;
  out[0] = (s * s * s) / 6; out[1] = (3 * t * t * t - 6 * t * t + 4) / 6; out[2] = (3 * s * s * s - 6 * s * s + 4) / 6; out[3] = (t * t * t) / 6;
}

/**
 * The piece under `box`, in slices. `read`: the country's reading; `country`, `rectangle`, `cellMetres`: its picture's
 * size, the rectangle it covers on the grid and the grid's cell; `lay`: the stage's laying of the grid; `levelAt`: the
 * stage's point (x, z) whose ground lies level with the slab's top.
 */
export function* pieceSteps(read: LandSamplers, country: { width: number; height: number }, rectangle: GridRectangle, cellMetres: number, lay: LandLay, box: PieceBox, levelAt: readonly [number, number] = [0, 0], set: typeof STORM_SLAB = STORM_SLAB, nearEdge: NearEdgeSet | null = null): Steps<Piece> {
  const t = set.texelM, rim = set.rimTexels;
  const even = (n: number): number => n + (n % 2);
  const W = even(Math.ceil(box.widthM / t)) + 2 * rim, H = even(Math.ceil(box.depthM / t)) + 2 * rim;
  const flat = flatOf(lay, rectangle);
  const det = flat.east[0] * flat.north[1] - flat.north[0] * flat.east[1];
  if (!(Math.abs(det) > 0)) throw new Error('land piece area');
  /** The stage's point to the country's picture, texels. */
  const texelAt = (x: number, z: number): { u: number; v: number } => {
    const dx = x - flat.o[0], dz = z - flat.o[1];
    return texelOf(rectangle, country.width, country.height, (dx * flat.north[1] - dz * flat.north[0]) / det, (dz * flat.east[0] - dx * flat.east[1]) / det);
  };
  const turn = (box.turnDeg * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
  /** A point of the piece's picture on the stage, metres from the box's middle: square to the box, turned with it. */
  const local = (u: number, v: number): readonly [number, number] => { const x = (u - W / 2) * t, z = (v - H / 2) * t; return [c * x + s * z, -s * x + c * z]; };
  const stretch = layStretch(lay, rectangle);
  // One of the country's texels on the stage, in the piece's texels: what a distance of the country's becomes here.
  const times = (stretch * (rectangle.east - rectangle.west)) / country.width / t;
  const per = read.per, fw = read.width, fh = read.height;
  const wx = new Float64Array(4), wy = new Float64Array(4);
  /** A field of the reading under the bell, at a point of the country's picture. */
  const soft = (field: Float32Array, u: number, v: number): number => {
    const x = u / per - 0.5, y = v / per - 0.5, x0 = Math.floor(x), y0 = Math.floor(y);
    bell(x - x0, wx); bell(y - y0, wy);
    let sum = 0;
    for (let b = 0; b < 4; b++) {
      const row = Math.min(fh - 1, Math.max(0, y0 - 1 + b)) * fw;
      let line = 0;
      for (let a = 0; a < 4; a++) line += wx[a]! * field[row + Math.min(fw - 1, Math.max(0, x0 - 1 + a))]!;
      sum += wy[b]! * line;
    }
    return sum;
  };
  // THE VALLEYS' LINES: the fine lines over the piece's face are the ground's own valleys, where its water runs, found
  // from the country's reading under the box. Each texel of the reading sends its water to the lowest of its eight
  // neighbours; a texel that gathers the water of `valleyCells` texels or more is on a line, drawn from its middle to
  // the middle of the one it runs to. A line is kept with the reading's cells it may come near, so a texel of the piece
  // asks only those by it.
  const corners = [local(0, 0), local(W, 0), local(0, H), local(W, H)].map((at) => texelAt(box.centre[0] + at[0], box.centre[1] + at[1]));
  const gx0 = Math.max(0, Math.floor(Math.min(...corners.map((at) => at.u)) / per) - 2), gx1 = Math.min(fw, Math.ceil(Math.max(...corners.map((at) => at.u)) / per) + 2);
  const gy0 = Math.max(0, Math.floor(Math.min(...corners.map((at) => at.v)) / per) - 2), gy1 = Math.min(fh, Math.ceil(Math.max(...corners.map((at) => at.v)) / per) + 2);
  const gw = Math.max(0, gx1 - gx0), gh = Math.max(0, gy1 - gy0);
  const near: number[][] = Array.from({ length: gw * gh }, () => []);
  const lines: number[] = [];
  if (set.valleyCells > 0 && gw > 2 && gh > 2) {
    const ground = new Float32Array(gw * gh), to = new Int32Array(gw * gh).fill(-1), gathered = new Float32Array(gw * gh).fill(1);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) ground[y * gw + x] = read.coast((gx0 + x + 0.5) * per, (gy0 + y + 0.5) * per) > 0 ? read.groundM((gx0 + x + 0.5) * per, (gy0 + y + 0.5) * per) : -Infinity;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      if (ground[i] === -Infinity) continue;
      let steepest = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if ((dx === 0 && dy === 0) || nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        const j = ny * gw + nx, fall = (ground[i]! - Math.max(ground[j]!, -1e4)) / Math.hypot(dx, dy);
        if (fall > steepest) { steepest = fall; to[i] = j; }
      }
    }
    const order = Array.from({ length: gw * gh }, (_, i) => i).filter((i) => ground[i] !== -Infinity).sort((i, j) => ground[j]! - ground[i]! || i - j);
    for (const i of order) if (to[i]! >= 0) gathered[to[i]!] += gathered[i]!;
    for (const i of order) {
      const j = to[i]!;
      if (j < 0 || gathered[i]! < set.valleyCells) continue;
      const ax = i % gw, ay = (i - ax) / gw, bx = j % gw, by = (j - bx) / gw, n = lines.length / 4;
      lines.push((gx0 + ax + 0.5) * per, (gy0 + ay + 0.5) * per, (gx0 + bx + 0.5) * per, (gy0 + by + 0.5) * per);
      for (let y = Math.max(0, Math.min(ay, by) - 1); y <= Math.min(gh - 1, Math.max(ay, by) + 1); y++) for (let x = Math.max(0, Math.min(ax, bx) - 1); x <= Math.min(gw - 1, Math.max(ax, bx) + 1); x++) near[y * gw + x]!.push(n);
    }
    yield;
  }
  /** The country's texels from a point of its picture to the nearest valley's line: far where none is by. */
  const valley = (u: number, v: number): number => {
    const x = Math.floor(u / per) - gx0, y = Math.floor(v / per) - gy0;
    let least = Infinity;
    if (x < 0 || y < 0 || x >= gw || y >= gh) return least;
    for (const n of near[y * gw + x]!) {
      const ax = lines[n * 4]!, ay = lines[n * 4 + 1]!, bx = lines[n * 4 + 2]!, by = lines[n * 4 + 3]!, dx = bx - ax, dy = by - ay;
      const t = Math.min(1, Math.max(0, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)));
      least = Math.min(least, Math.hypot(u - ax - t * dx, v - ay - t * dy));
    }
    return least;
  };
  // The lines on the stage, metres from the box's middle (the stage's point of a texel: `texelAt` walked back), those
  // with both ends on the piece's face.
  const t0 = texelAt(0, 0), tx = texelAt(1, 0), tz = texelAt(0, 1);
  const a11 = tx.u - t0.u, a12 = tz.u - t0.u, a21 = tx.v - t0.v, a22 = tz.v - t0.v, ad = a11 * a22 - a12 * a21;
  const bodyOf = (u: number, v: number): readonly [number, number] => { const du = u - t0.u, dv = v - t0.v; return [(a22 * du - a12 * dv) / ad - box.centre[0], (-a21 * du + a11 * dv) / ad - box.centre[1]]; };
  // The near edge's way in at each texel across (NearEdgeSet), texels.
  const nearInAt = new Float32Array(W);
  if (nearEdge && nearEdge.depthM > 0) {
    const low = new Float32Array(W), inside = H - rim - nearEdge.depthM / t - 2;
    let least = Infinity, most = -Infinity;
    for (let i = 0; i < W; i++) {
      const at = local(i + 0.5, inside), on = texelAt(box.centre[0] + at[0], box.centre[1] + at[1]);
      low[i] = soft(read.at.tops, on.u, on.v);
      least = Math.min(least, low[i]!); most = Math.max(most, low[i]!);
    }
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5 - W / 2) * t;
      const bay = Math.pow(1 - Math.abs(Math.sin((Math.PI * x) / nearEdge.bayM + 0.9 * Math.sin((2 * Math.PI * x) / (nearEdge.bayM * 2.7)))), nearEdge.sharp);
      const ground = most > least ? 1 - (low[i]! - least) / (most - least) : 0;
      nearInAt[i] = (nearEdge.depthM / t) * (nearEdge.ground * ground + (1 - nearEdge.ground) * bay);
    }
  }
  const nearIn = (u: number): number => { const i = Math.min(W - 1, Math.max(0, u - 0.5)), a = Math.floor(i), b = Math.min(W - 1, a + 1); return nearInAt[a]! + (nearInAt[b]! - nearInAt[a]!) * (i - a); };
  const gridOf = (x: number, z: number): readonly [number, number] => [(c * x - s * z) / t + W / 2, H - ((s * x + c * z) / t + H / 2)];
  const inFace = (at: readonly [number, number]): boolean => { const g = gridOf(at[0], at[1]); return g[0] > rim + 2 && g[0] < W - rim - 2 && g[1] > rim + 2 + nearIn(g[0]) && g[1] < H - rim - 2; };
  const onFace: number[] = [];
  for (let n = 0; n < lines.length / 4; n++) {
    const a = bodyOf(lines[n * 4]!, lines[n * 4 + 1]!), b = bodyOf(lines[n * 4 + 2]!, lines[n * 4 + 3]!);
    if (inFace(a) && inFace(b)) onFace.push(a[0], a[1], b[0], b[1]);
  }
  const level = texelAt(levelAt[0], levelAt[1]);
  const levelM = soft(read.at.meshTops, level.u, level.v);
  const count = W * H;
  // NO TOP UNDER THE WATER (./settings.ts, STORM_SLAB.lowM): what lies under the origin's level, pressed toward `lowM` of the stage under it.
  const lowGround = set.lowM / (set.reliefTimes * (stretch / cellMetres)), low = (m: number): number => (m < 0 ? -lowGround * (1 - Math.exp(m / lowGround)) : m);
  const heights = new Float32Array(count), tops = new Float32Array(count), meshTops = new Float32Array(count), coasts = new Float32Array(count), states = new Float32Array(count), lakes = new Float32Array(count);
  let done = 0;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const at = local(i + 0.5, j + 0.5), on = texelAt(box.centre[0] + at[0], box.centre[1] + at[1]), k = j * W + i;
      heights[k] = read.groundM(on.u, on.v) - levelM;
      tops[k] = low(set.standShare * (soft(read.at.tops, on.u, on.v) - levelM));
      meshTops[k] = low(set.standShare * (soft(read.at.meshTops, on.u, on.v) - levelM));
      const edge = Math.min(i + 0.5 - rim, j + 0.5 - rim, W - rim - (i + 0.5), H - rim - (j + 0.5) - nearInAt[i]!);
      coasts[k] = Math.min(edge, read.coast(on.u, on.v) * times);
      states[k] = Math.min(read.state(on.u, on.v), valley(on.u, on.v)) * times;
      lakes[k] = read.lake(on.u, on.v) * times;
    }
    done += W;
    if (done >= BUILD.sliceTexels) { done = 0; yield; }
  }
  // THE SHORE'S LINE: the country's coast `insetTexels` in, traced over squares of `everyTexels` of the piece's picture
  // (a square's sides are crossed where the distance to the coast passes that number). A part is kept where both its
  // ends lie on the face, so the box's cut sides carry none.
  const shoreLines: number[] = [];
  {
    const every = set.shore.everyTexels, nu = Math.floor(W / every) + 1, nv = Math.floor(H / every) + 1, far = new Float32Array(nu * nv);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const at = local(i * every, j * every), on = texelAt(box.centre[0] + at[0], box.centre[1] + at[1]);
      far[j * nu + i] = read.coast(on.u, on.v) * times - set.shore.insetTexels;
    }
    yield;
    for (let j = 0; j + 1 < nv; j++) for (let i = 0; i + 1 < nu; i++) {
      const a = far[j * nu + i]!, b = far[j * nu + i + 1]!, c = far[(j + 1) * nu + i + 1]!, d = far[(j + 1) * nu + i]!;
      const cross: (readonly [number, number])[] = [];
      const side = (p: number, q: number, u0: number, v0: number, u1: number, v1: number): void => { if (p > 0 !== q > 0) { const k = p / (p - q); cross.push(local((u0 + (u1 - u0) * k) * every, (v0 + (v1 - v0) * k) * every)); } };
      side(a, b, i, j, i + 1, j); side(b, c, i + 1, j, i + 1, j + 1); side(c, d, i + 1, j + 1, i, j + 1); side(d, a, i, j + 1, i, j);
      for (let k = 0; k + 1 < cross.length; k += 2) { const from = cross[k]!, to = cross[k + 1]!; if (inFace(from) && inFace(to)) shoreLines.push(from[0], from[1], to[0], to[1]); }
    }
  }
  return {
    width: W, height: H, texelM: t,
    samplers: samplersOf(W, H, { heights, tops, meshTops, coasts, states, lakes }),
    rectangle: { west: 0, east: W, south: 0, north: H },
    cellMetres: (t * cellMetres) / stretch,
    lay: (gridX, gridY) => local(gridX, H - gridY),
    scale: stretch / cellMetres,
    levelM,
    valleys: onFace.length / 4, valleyLines: onFace, gridOf, nearIn, shoreLines,
  };
}
