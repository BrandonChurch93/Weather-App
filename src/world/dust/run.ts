// The run's body (MOTION 3.15, Leading: dust runs along the three glass streams from tail to curl, wraps round each curl
// and tears off downwind as a trailing plume). A first form: one flat veil a stream, laid along the stream's own path (its
// run, then its curl) a little behind the glass, and one veil off each curl, downwind. Made in the glass's own frame
// (src/world/glass/streams.ts: metres from the box's middle, x to the right, y up, z toward the eye) from the streams' own
// numbers, read and not changed, so it lies where the glass is. Pure: numbers in, arrays out.
import { STREAMS } from '../glass/streams';
import { RUN } from './settings';

export interface RunMesh {
  positions: Float32Array;
  /** For each point: how far along the dust's way it lies (in widths of the box, from the tail), how far across the veil (-1 to 1), how much of the dust is here (0 to 1), and the veil's own row (so no two veils wear one pattern). */
  run: Float32Array;
  /** For each point: the veil's half width there, in widths of the box. The picture reads the way gone and the place across through it, so a streak in a veil that widens or narrows runs straight to the next cut and does not zigzag from cut to cut (SEEN Dec 11, 2026, 11:20 PM MT: a saw's edge on every dark streak of a plume, one tooth a cut). */
  wide: Float32Array;
  /** For each point of a plume: how far it lies from where its plume leaves the curl, in metres across and up; nothing for a veil's. A gust carries each point so much further by its share (`DUST_EVENTS.gust.plume`). */
  plume: Float32Array;
  /** For each point: how far along its plume it lies, as a share of the plume's length (0 where it leaves the curl, 1 at its end); nothing for a veil's, but on the dark stream's curl, where it is how far round the curl the point lies, under nothing (0 where the curl begins, -1 at its tip). The billows grow rounder and the clump stands by it. */
  off: Float32Array;
  indices: Uint16Array;
}

export interface WayPoint { x: number; y: number; z: number; nx: number; ny: number; r: number; s: number; here: number; /** The widest half width a veil may have here, in metres: on a curl, a share of the curl's own radius, so the veil never folds over itself. */ most: number }

/** A stream's own path for a box `widthM` wide: `nRun` steps of its run and `nCurl` of its curl, the path's unit normal in the box's plane, the tube's radius there, and the way gone from the tail in widths. */
export function streamWay(widthM: number, index: number, nRun: number, nCurl: number): WayPoint[] {
  const s = STREAMS.three[index], way = s.up ? 1 : -1, lean = Math.atan((s.narrow * (s.end[1] - s.bend[1])) / (s.end[0] - s.bend[0]));
  const at: { x: number; y: number; r: number; here: number; most: number }[] = [];
  for (let k = 0; k < nRun; k++) {
    const t = k / nRun, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t, blade = 1 + s.blade * (1 - t) ** 2;
    at.push({ x: widthM * (a * s.tail[0] + b * s.bend[0] + c * s.end[0]), y: widthM * (a * s.tail[1] + b * s.bend[1] + c * s.end[1]), r: widthM * s.tube * Math.max(0.03, t ** STREAMS.grow) * blade, here: Math.min(1, t / RUN.tailIn), most: Infinity });
  }
  for (let k = 0; k < nCurl; k++) {
    const u = k / (nCurl - 1), turn = lean + way * (2 * Math.PI * STREAMS.turns * u - Math.PI / 2), r = widthM * (s.r0 + (s.r1 - s.r0) * u);
    const gone = Math.min(1, Math.max(0, (u - RUN.leave) / (1 - RUN.leave)));
    at.push({
      x: widthM * s.end[0] + s.narrow * (r * Math.cos(turn) - way * widthM * s.r0 * Math.sin(lean)), y: widthM * s.end[1] + way * widthM * s.r0 * Math.cos(lean) + r * Math.sin(turn),
      r: widthM * s.tube * (1 + STREAMS.swell * Math.sin(Math.PI * u)) * (1 - (1 - STREAMS.tip) * u ** 3), here: 1 - (1 - RUN.pastLeave) * gone * gone * (3 - 2 * gone), most: RUN.curlMost * s.narrow * s.narrow * r,
    });
  }
  let gone = 0;
  return at.map((p, i) => {
    const a = at[Math.max(i - 1, 0)], b = at[Math.min(i + 1, at.length - 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    if (i > 0) gone += Math.hypot(p.x - at[i - 1].x, p.y - at[i - 1].y) / widthM;
    return { x: p.x, y: p.y, z: widthM * (s.z - RUN.behind), nx: -(b.y - a.y) / l, ny: (b.x - a.x) / l, r: p.r, s: gone, here: p.here, most: p.most };
  });
}

/** The veil's half width at each point of a stream's way, in metres: so many radii of the tube and never less than a share of the box's width, never more than the curl lets it be, and changing no faster along the way than `RUN.narrowBy`. */
export function veilHalves(way: WayPoint[], widthM: number): number[] {
  const halves = way.map((p) => Math.min(p.most, Math.max(RUN.wideTubes * p.r, RUN.wideLeast * widthM)));
  for (let i = 1; i < way.length; i++) halves[i] = Math.min(halves[i]!, halves[i - 1]! + RUN.narrowBy * (way[i]!.s - way[i - 1]!.s) * widthM);
  for (let i = way.length - 2; i >= 0; i--) halves[i] = Math.min(halves[i]!, halves[i + 1]! + RUN.narrowBy * (way[i + 1]!.s - way[i]!.s) * widthM);
  return halves;
}

/** How long the plume is for a wind, as a share of the box's width: the setting's own at `RUN.plume.atMph`, longer and shorter with the wind, held between its two ends. */
export function plumeLong(windMph: number): number {
  const P = RUN.plume, k = Number.isFinite(windMph) ? windMph / P.atMph : 1;
  return P.long * Math.min(P.most, Math.max(P.least, k));
}

/** The whole patterns that pass a place in one loop: the wind's share on the glass over the pattern's length, whole, never none, never more than the setting's most. */
export function runPatterns(windMph: number, widthM: number, loopSeconds: number): number {
  const mph = Number.isFinite(windMph) ? Math.max(windMph, 0) : 0;
  const lengths = (RUN.windShare * mph * RUN.mphToMs * loopSeconds) / (RUN.pattern * Math.max(widthM, 1e-6));
  return Math.min(RUN.mostPatterns, Math.max(1, Math.round(lengths)));
}

/** LAB: the whole patterns the torn plumes travel in a loop where the stream goes `patterns`: their share of them, whole, never none. */
export function runTravel(patterns: number): number {
  return Math.max(1, Math.round(RUN.dark.travel * patterns));
}

/** The whole patterns the second size of billow goes in a loop where the first goes `patterns`: its share of them, whole, never none. */
export function runDrift(patterns: number): number {
  return Math.max(1, Math.round(RUN.drift * patterns));
}

/** The three veils and the three plumes as one mesh for a box `widthM` wide in a wind. */
export function runMesh(widthM: number, windMph: number): RunMesh {
  const [nRun, nCurl, nPlume] = RUN.cut, P: number[] = [], A: number[] = [], L: number[] = [], O: number[] = [], W: number[] = [], I: number[] = [];
  const strip = (points: { x: number; y: number; z: number; nx: number; ny: number; half: number; s: number; here: number; px?: number; py?: number; q?: number }[], row: number): void => {
    const first = P.length / 3;
    for (const p of points) {
      P.push(p.x + p.nx * p.half, p.y + p.ny * p.half, p.z, p.x - p.nx * p.half, p.y - p.ny * p.half, p.z);
      A.push(p.s, 1, p.here, row, p.s, -1, p.here, row);
      L.push(p.px ?? 0, p.py ?? 0, p.px ?? 0, p.py ?? 0);
      O.push(p.q ?? 0, p.q ?? 0);
      W.push(p.half / widthM, p.half / widthM);
    }
    for (let i = 0; i < points.length - 1; i++) { const a = first + 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  };
  // One cloud card: along the stream `index`, on the row `row`, `under` of the box's width under the stream's own line upwind of its tail
  // (back on the line by the run's end, so it sweeps up to the curl), begun `beforeBy` times as far upwind, with `dustBy` of the cloud's dust.
  const card = (index: number, row: number, under: number, beforeBy: number, dustBy: number): void => {
    const C = RUN.cloud, wayPoints = streamWay(widthM, index, nRun, nCurl).slice(0, nRun), tail = wayPoints[0]!, next = wayPoints[1]!;
    const l = Math.hypot(next.x - tail.x, next.y - tail.y) || 1, ux = (next.x - tail.x) / l, uy = (next.y - tail.y) / l, long = wayPoints[wayPoints.length - 1]!.s;
    // Upwind of the tail the card turns from the tail's own slant to the wind's level way (from screen left) over `turn` of its reach,
    // so the dust blows in level and bends onto the glass: walked from the tail upwind, step by step.
    const points = [], slant = Math.atan2(uy, ux), side = Math.sign(tail.nx * -uy + tail.ny * ux) || 1, step = (beforeBy * C.before * widthM) / C.steps, drop = under * widthM;
    let x = tail.x, y = tail.y - drop;
    for (let k = 1; k <= C.steps; k++) {
      const turned = Math.min(1, (k - 0.5) / C.steps / C.turn), angle = slant * (1 - turned * turned * (3 - 2 * turned));
      x -= Math.cos(angle) * step; y -= Math.sin(angle) * step;
      const q = 1 - k / C.steps, rise = q * q * (3 - 2 * q);
      points.unshift({ x, y, z: tail.z, nx: -Math.sin(angle) * side, ny: Math.cos(angle) * side, half: C.wide * widthM * (C.narrow + (1 - C.narrow) * rise), s: (-k * step) / widthM, here: dustBy * C.full * q });
    }
    for (const p of wayPoints) points.push({ ...p, y: p.y - drop * (1 - p.s / long), half: C.wide * widthM, here: dustBy * C.full * Math.min(1, (1 - p.s / long) / C.endsBy) });
    strip(points, row);
  };
  // The clouds first, so the veils and the plumes are drawn over them: one wide soft card along each stream's run, begun upwind of its tail
  // (the wind is from screen left, MOTION 3.0) and gone by the run's end. Before them the bank: the cloud's own cards under the lowest stream.
  // The wall first of all, behind every other card: one upright card far wider than the frame, a strip of two cuts as every card is.
  {
    const Wl = RUN.wall, half = ((Wl.y[1] - Wl.y[0]) / 2) * widthM, y = ((Wl.y[1] + Wl.y[0]) / 2) * widthM, z = widthM * (STREAMS.three[0]!.z - RUN.behind);
    strip(Wl.x.map((x) => ({ x: x * widthM, y, z, nx: 0, ny: 1, half, s: x, here: 1 })), Wl.row);
  }
  const n = STREAMS.three.length, lowest = STREAMS.three.reduce((least, stream, index) => (stream.tail[1] < STREAMS.three[least]!.tail[1] ? index : least), 0);
  for (let j = RUN.bank.cards; j >= 1; j--) card(lowest, 3 * n + j - 1, j * RUN.bank.apart * RUN.cloud.wide, RUN.bank.before, RUN.bank.dust ** j);
  STREAMS.three.forEach((_stream, index) => card(index, index + 2 * n, 0, 1, 1));
  STREAMS.three.forEach((stream, index) => {
    const wayPoints = streamWay(widthM, index, nRun, nCurl), halves = veilHalves(wayPoints, widthM), half = (p: WayPoint) => halves[wayPoints.indexOf(p)]!;
    // The dark stream's curl holds its dust: every point of its curl knows how far round the curl it lies (under nothing, so it is told from a plume's), and keeps its dust to `held[1]` of the curl.
    const holds = index === RUN.dark.stream, round = (i: number) => (i - nRun) / (nCurl - 1);
    const kept = (i: number, here: number) => { const t = Math.min(1, Math.max(0, (round(i) - RUN.dark.held[1]) / (1 - RUN.dark.held[1]))); return Math.max(here, 1 - (1 - RUN.pastLeave) * t * t * (3 - 2 * t)); };
    strip(wayPoints.map((p, i) => (holds && i >= nRun ? { ...p, half: halves[i]!, here: kept(i, p.here), q: -round(i) } : { ...p, half: halves[i]! })), index);
    // The plume: from where the dust leaves the curl, downwind (the wind is from screen left, MOTION 3.0), widening and thinning to nothing.
    // One plume is the dark one: longer, with all its dust, on its own lean; the other two are lesser.
    // A lesser plume sags toward the dark one: the upper stream's falls to it, a lower stream's rises to it, so the three run on as one torn river.
    const dark = index === RUN.dark.stream, under = !dark && !stream.up, by = dark ? RUN.dark : under ? { long: RUN.dark.lesser.long * RUN.dark.lesser.under.long, dust: RUN.dark.lesser.dust * RUN.dark.lesser.under.dust } : RUN.dark.lesser, full = RUN.plume.full * by.dust;
    const from = wayPoints[nRun + Math.round((dark ? RUN.dark.leave : RUN.leave) * (nCurl - 1))], way = stream.up ? 1 : -1, long = plumeLong(windMph) * by.long * widthM, lean = (dark ? RUN.dark.leanDeg : RUN.plume.leanDeg) * (Math.PI / 180);
    const dx = Math.cos(lean), dy = way * Math.sin(lean), points = [], root = dark ? Math.max(half(from), RUN.dark.root * widthM) : half(from);
    for (let k = 0; k <= nPlume; k++) {
      const q = k / nPlume, d = q * long, sag = (dark ? RUN.dark.sag : way * RUN.plume.sag) * long * q * q;
      points.push({ x: from.x + dx * d, y: from.y + dy * d - sag, z: from.z, nx: -dy, ny: dx, half: root + ((dark ? RUN.dark.wide : RUN.plume.wide) * widthM - root) * q ** RUN.plume.open, s: from.s + d / widthM, here: full * Math.min(1, q / (dark ? RUN.dark.rise : RUN.plume.rise)) * (1 - q) ** (dark ? RUN.dark.thin : RUN.plume.thin), px: dx * d, py: dy * d - sag, q });
    }
    strip(points, index + STREAMS.three.length);
  });
  return { positions: new Float32Array(P), run: new Float32Array(A), plume: new Float32Array(L), off: new Float32Array(O), wide: new Float32Array(W), indices: new Uint16Array(I) };
}
