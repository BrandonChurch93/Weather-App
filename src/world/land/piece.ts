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
}

/** The laying's flat parts: the stage's point of the grid's (0, 0) and what one cell east and one cell north add. Thrown where the laying is not flat. */
export function flatOf(lay: LandLay, rectangle: GridRectangle): { o: readonly [number, number]; east: readonly [number, number]; north: readonly [number, number] } {
  const w = rectangle.east - rectangle.west, h = rectangle.north - rectangle.south;
  const a = lay(rectangle.west, rectangle.south), b = lay(rectangle.east, rectangle.south), c = lay(rectangle.west, rectangle.north), d = lay(rectangle.east, rectangle.north);
  const east = [(b[0] - a[0]) / w, (b[1] - a[1]) / w] as const, north = [(c[0] - a[0]) / h, (c[1] - a[1]) / h] as const;
  const reach = Math.hypot(d[0] - a[0], d[1] - a[1]);
  if (Math.hypot(a[0] + east[0] * w + north[0] * h - d[0], a[1] + east[1] * w + north[1] * h - d[1]) > 1e-6 * reach) throw new Error('the land is laid by a function that is not flat');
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
export function* pieceSteps(read: LandSamplers, country: { width: number; height: number }, rectangle: GridRectangle, cellMetres: number, lay: LandLay, box: PieceBox, levelAt: readonly [number, number] = [0, 0], set: typeof STORM_SLAB = STORM_SLAB): Steps<Piece> {
  const t = set.texelM, rim = set.rimTexels;
  const even = (n: number): number => n + (n % 2);
  const W = even(Math.ceil(box.widthM / t)) + 2 * rim, H = even(Math.ceil(box.depthM / t)) + 2 * rim;
  const flat = flatOf(lay, rectangle);
  const det = flat.east[0] * flat.north[1] - flat.north[0] * flat.east[1];
  if (!(Math.abs(det) > 0)) throw new Error('the land is laid by a function with no area');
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
  const level = texelAt(levelAt[0], levelAt[1]);
  const levelM = soft(read.at.meshTops, level.u, level.v);
  const count = W * H;
  const heights = new Float32Array(count), tops = new Float32Array(count), meshTops = new Float32Array(count), coasts = new Float32Array(count), states = new Float32Array(count), lakes = new Float32Array(count);
  let done = 0;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const at = local(i + 0.5, j + 0.5), on = texelAt(box.centre[0] + at[0], box.centre[1] + at[1]), k = j * W + i;
      heights[k] = read.groundM(on.u, on.v) - levelM;
      tops[k] = soft(read.at.tops, on.u, on.v) - levelM;
      meshTops[k] = soft(read.at.meshTops, on.u, on.v) - levelM;
      const edge = Math.min(i + 0.5 - rim, j + 0.5 - rim, W - rim - (i + 0.5), H - rim - (j + 0.5));
      coasts[k] = Math.min(edge, read.coast(on.u, on.v) * times);
      states[k] = read.state(on.u, on.v) * times;
      lakes[k] = read.lake(on.u, on.v) * times;
    }
    done += W;
    if (done >= BUILD.sliceTexels) { done = 0; yield; }
  }
  return {
    width: W, height: H, texelM: t,
    samplers: samplersOf(W, H, { heights, tops, meshTops, coasts, states, lakes }),
    rectangle: { west: 0, east: W, south: 0, north: H },
    cellMetres: (t * cellMetres) / stretch,
    lay: (gridX, gridY) => local(gridX, H - gridY),
    scale: stretch / cellMetres,
    levelM,
  };
}
