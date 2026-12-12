// The grains that hop along the glass (MOTION 3.15, Supporting: grains hop along the glass; Loop: grains are slots). A first
// form: so many slots a stream; each goes from the tail along the top of the stream's run in a few hops and flies off the
// run's end downwind, a whole number of ways a loop, so the loop closes. The top stream's grains go into the heap they feed
// and the same slots leave the heap's crest downwind: the heap is fed and shed at the same rate.
// Pure: numbers in, arrays out; the place of every grain is a function of the cycle alone.
import { hashToUnit } from '../../core/random';
import { STREAMS } from '../glass/streams';
import { streamWay, type WayPoint } from './run';
import { GRAINS, HEAP, RUN } from './settings';

export interface GrainSlot {
  /** The stream it hops along (its place in `STREAMS.three`). */
  stream: number;
  /** Where on its way it is when the cycle begins, 0 to 1. */
  phase: number;
  /** The whole hops it makes along the run. */
  hops: number;
  /** How far to the eye's side (+) or away (-) it rides, -1 to 1. */
  deep: number;
  /** Its whole width as a share of the box's width, and how dark it is (`GRAINS.dark` to 1). */
  size: number;
  shade: number;
  /** A number of its own for its hops' heights. */
  own: number;
}

/** The slots: `GRAINS.each` a stream, the same for a seed. */
export function grainSlots(seed: number): GrainSlot[] {
  const G = GRAINS, slots: GrainSlot[] = [];
  STREAMS.three.forEach((_stream, stream) => {
    for (let g = 0; g < G.each; g++) {
      const r = (n: number): number => hashToUnit(seed, 100 * stream + g, n);
      slots.push({
        stream,
        // Spread evenly over the way, each moved within its own share, so the stream is never bare and never bunched.
        phase: (g + r(0)) / G.each,
        hops: G.hops[0] + Math.min(G.hops[1] - G.hops[0], Math.floor(r(1) * (G.hops[1] - G.hops[0] + 1))),
        deep: 2 * r(2) - 1,
        size: G.size[0] + (G.size[1] - G.size[0]) * r(3) ** 2,
        shade: G.dark + (1 - G.dark) * r(4),
        own: Math.floor(r(5) * 997),
      });
    }
  });
  return slots;
}

/** The whole ways a grain goes in one loop: the wind's share on the glass (the run's own, MOTION 3.15) over the way's length, whole, never none, never more than the setting's most. */
export function grainLaps(windMph: number, wayM: number, loopSeconds: number): number {
  const mph = Number.isFinite(windMph) ? Math.max(windMph, 0) : 0;
  return Math.min(GRAINS.mostLaps, Math.max(1, Math.round((RUN.windShare * mph * RUN.mphToMs * loopSeconds) / Math.max(wayM, 1e-6))));
}

export interface GrainRun {
  /** The run's points from the tail to where the grains leave it, and the length of that in metres. */
  points: WayPoint[];
  lengthM: number;
  /** Whether the grains go into the heap (the top stream) and leave it from its crest. */
  feeds: boolean;
  /** Where the heap sheds them, on a stream that feeds it: a place on the heap's crest and the run's unit heading there. */
  crest?: { x: number; y: number; z: number; tx: number; ty: number };
}

/** The part of each stream's run the grains hop along, for a box `widthM` wide: the whole run, or on the top stream the run as far as the heap's upwind end. */
export function grainRuns(widthM: number): GrainRun[] {
  const nRun = RUN.cut[0];
  return STREAMS.three.map((_stream, index) => {
    const feeds = index === 0, way = streamWay(widthM, index, nRun, RUN.cut[1]);
    // The run's own points and the curl's first, which is where the run ends.
    const points = way.slice(0, feeds ? Math.max(2, Math.round(HEAP.along[0] * nRun) + 1) : nRun + 1);
    const lengthM = (points[points.length - 1].s - points[0].s) * widthM;
    if (!feeds) return { points, lengthM, feeds };
    // The heap's crest: where its outline is greatest along the run, at a share of its height over the glass's upper face.
    const peak = HEAP.rise / (HEAP.rise + HEAP.fall), p = way[Math.min(nRun, Math.round((HEAP.along[0] + (HEAP.along[1] - HEAP.along[0]) * peak) * nRun))];
    const up = p.r + GRAINS.shed.from * HEAP.tall * widthM;
    return { points, lengthM, feeds, crest: { x: p.x + p.nx * up, y: p.y + p.ny * up, z: p.z, tx: p.ny, ty: -p.nx } };
  });
}

export interface Grain { x: number; y: number; z: number; size: number; alpha: number; shade: number }

/** One grain in the glass's own frame at a place in the cycle (0 to 1), for a slot going `laps` whole ways a cycle. */
export function grainAt(run: GrainRun, slot: GrainSlot, cycle: number, laps: number, widthM: number, into: Grain = { x: 0, y: 0, z: 0, size: 0, alpha: 0, shade: 1 }): Grain {
  const G = GRAINS, u = (((slot.phase + cycle * laps) % 1) + 1) % 1, onGlass = run.crest ? G.shed.onGlass : G.onGlass, points = run.points, last = points.length - 1;
  into.size = slot.size * widthM; into.shade = slot.shade;
  if (u < onGlass) {
    // On the glass: along the run by its points, over the tube's upper face by the hop.
    const v = u / onGlass, at = v * last, i = Math.min(last - 1, Math.floor(at)), f = at - i, a = points[i], b = points[i + 1];
    const hopAt = v * slot.hops, hop = Math.min(slot.hops - 1, Math.floor(hopAt)), h = hopAt - hop;
    const tall = G.tall * widthM * (G.hopLeast + (1 - G.hopLeast) * hashToUnit(slot.own, hop, 7)) * 4 * h * (1 - h);
    const r = a.r + (b.r - a.r) * f, nx = a.nx + (b.nx - a.nx) * f, ny = a.ny + (b.ny - a.ny) * f, up = r + 0.5 * into.size + tall;
    into.x = a.x + (b.x - a.x) * f + nx * up; into.y = a.y + (b.y - a.y) * f + ny * up; into.z = a.z + RUN.behind * widthM + slot.deep * G.deep * r;
    // It comes from nothing at the tail; where it feeds the heap it goes into it over its last hop.
    into.alpha = Math.min(1, v / G.tailIn) * (run.feeds ? Math.min(1, (1 - v) * slot.hops) : 1);
    return into;
  }
  const q = (u - onGlass) / (1 - onGlass);
  if (run.crest) {
    // Shed: out of the heap at its crest, up over the curl's foot and off downwind, thinning to nothing.
    const S = G.shed, c = run.crest, d = q * S.fly * widthM;
    into.size *= S.size;
    into.x = c.x + c.tx * d; into.y = c.y + c.ty * d + widthM * (S.rise * q - S.fall * q * q); into.z = c.z + RUN.behind * widthM + slot.deep * G.deep * points[last].r;
    into.alpha = Math.min(1, q / S.out) * (q < G.flyWhole ? 1 : (1 - q) / (1 - G.flyWhole));
    return into;
  }
  // Off the end: downwind along the run's last heading, falling, thinning to nothing.
  const a = points[last - 1], b = points[last], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / l, ty = (b.y - a.y) / l;
  const up = b.r + 0.5 * into.size, d = q * G.fly * widthM;
  into.x = b.x + b.nx * up + tx * d; into.y = b.y + b.ny * up + ty * d - G.fall * widthM * q * q; into.z = b.z + RUN.behind * widthM + slot.deep * G.deep * b.r;
  into.alpha = q < G.flyWhole ? 1 : (1 - q) / (1 - G.flyWhole);
  return into;
}

/** Every grain as a square of two triangles in the box's plane: positions (4 corners a grain) and, a corner, its place in the square (-1 to 1), how much of it is here and its shade. The cycle is one number, or one a stream (an event carries each stream's grains ahead by its own whole ways). */
export function grainsInto(runs: GrainRun[], slots: GrainSlot[], cycle: number | readonly number[], laps: number[], widthM: number, positions: Float32Array, look: Float32Array): void {
  const grain: Grain = { x: 0, y: 0, z: 0, size: 0, alpha: 0, shade: 1 };
  slots.forEach((slot, n) => {
    grainAt(runs[slot.stream], slot, typeof cycle === 'number' ? cycle : cycle[slot.stream], laps[slot.stream], widthM, grain);
    const half = 0.5 * grain.size;
    for (let c = 0; c < 4; c++) {
      const cx = c % 2 === 0 ? -1 : 1, cy = c < 2 ? -1 : 1, p = 12 * n + 3 * c, l = 16 * n + 4 * c;
      positions[p] = grain.x + cx * half; positions[p + 1] = grain.y + cy * half; positions[p + 2] = grain.z;
      look[l] = cx; look[l + 1] = cy; look[l + 2] = grain.alpha; look[l + 3] = grain.shade;
    }
  });
}

/** The squares' corners in order, two triangles a grain. */
export function grainIndices(count: number): Uint16Array {
  const I = new Uint16Array(6 * count);
  for (let n = 0; n < count; n++) I.set([4 * n, 4 * n + 1, 4 * n + 2, 4 * n + 2, 4 * n + 1, 4 * n + 3], 6 * n);
  return I;
}
