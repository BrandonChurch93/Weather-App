// The wind's wave trains of the open sea (kit/spec/MOTION.md 2.2): at least five, spread either side of the wind,
// each a whole number of turns in the loop, the whole numbers with no common factor, speed by the physical formula
// times S. Plain numbers only, so the tests read the same list the sea is drawn from.
import { WATER } from './settings';

export interface WaveTrain {
  /** The wave vector on the water, rad per m (x across, z along the view at rest). */
  kx: number; kz: number;
  /** The slope's amplitude. */
  slope: number;
  /** Whole turns in the loop. */
  turns: number;
  /** Phase at the loop's start, rad. */
  phase: number;
  /** The set (the scale of the tiling texture) and the whole turns across its tile, in x and in z. */
  set: number; m: number; n: number;
  lengthM: number;
}

const TAU = 2 * Math.PI;
const SURFACE_TENSION = 7.3e-5; // m3 per s2: surface tension over density, for the waves under 0.1 m
const LATTICE_REACH = 3; // how many turns either way a wave may move to land on the tile's lattice inside the spread
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** The one seeded stream of the sea's trains: a fixed function of the seed and the train's number. */
export function trainStream(seed: number): (i: number) => number {
  return (i) => { const x = Math.sin((seed % 9973) * 0.137 + i * 12.9898) * 43758.5453; return x - Math.floor(x); };
}

/**
 * The sea's waves: WATER.trains of them in sets, one set to a scale of the tiling slope texture. Each has a whole
 * number of turns across its set's tile (so the texture tiles) and in the loop (so the sea loops).
 * `windToRad` is the heading the wind blows toward, seen from the camera (0 away from the eye, positive to screen right).
 * `slopeFall` is the layout's (see settings): how each set's slope goes with a wave's length.
 * `longestM` is each set's longest wave, m: the layout's where the picture's swell is longer (WATER.swellM).
 */
export function waveTrains(windToRad: number, loopSeconds: number, seed: number, g: number, timeScale: number, slopeFall: readonly number[] = WATER.slopeFall.desktop, longestM: readonly number[] = WATER.longestM): WaveTrain[] {
  const rnd = trainStream(seed), rad = (deg: number) => (deg * Math.PI) / 180;
  const sets = WATER.tileM.length, per = Math.floor(WATER.trains / sets);
  const trains: WaveTrain[] = [], taken = new Set<string>();
  const [lo, hi] = [rad(WATER.spreadDeg[0]), rad(WATER.spreadDeg[1])];
  for (let s = 0; s < sets; s++) {
    const tile = WATER.tileM[s], least = tile / longestM[s];
    const set: WaveTrain[] = [];
    for (let j = 0; j < per; j++) {
      const i = s * per + j, side = j % 2 ? -1 : 1;
      const want = tile / (longestM[s] * Math.pow(WATER.shortestM[s] / longestM[s], per > 1 ? j / (per - 1) : 0));
      // Every `spreadInsideOf`-th pair of a set stands anywhere between the wind and the spread's edge (see settings).
      const inside = WATER.spreadInsideOf > 0 && (j >> 1) % WATER.spreadInsideOf === WATER.spreadInsideOf - 1;
      const from = inside ? 0 : lo;
      const a = windToRad + (from + (hi - from) * rnd(i)) * side;
      const m0 = Math.round(Math.sin(a) * want), n0 = Math.round(-Math.cos(a) * want);
      // The nearest point of the tile's lattice that keeps the wave inside the spread, on its own side of the wind,
      // no longer than the set's longest wave, and of a length no other wave has.
      let best: [number, number] | null = null, bestErr = Infinity;
      for (let dm = -LATTICE_REACH; dm <= LATTICE_REACH; dm++) for (let dn = -LATTICE_REACH; dn <= LATTICE_REACH; dn++) {
        const m = m0 + dm, n = n0 + dn, turnsAcross = Math.hypot(m, n);
        if (turnsAcross < least - 1e-9) continue;
        const off = Math.atan2(Math.sin(Math.atan2(m, -n) - windToRad), Math.cos(Math.atan2(m, -n) - windToRad)) * side;
        if (off < from || off > hi || taken.has((tile / turnsAcross).toFixed(6))) continue;
        const err = Math.abs(turnsAcross - want) + 1e-3 * (Math.abs(dm) + Math.abs(dn));
        if (err < bestErr) { bestErr = err; best = [m, n]; }
      }
      const [m, n] = best ?? [m0, n0];
      const lengthM = tile / Math.max(Math.hypot(m, n), 1e-9), k = TAU / lengthM;
      taken.add(lengthM.toFixed(6));
      const period = TAU / Math.sqrt(g * k + SURFACE_TENSION * k * k * k) / timeScale;
      set.push({
        kx: (TAU * m) / tile, kz: (TAU * n) / tile, slope: Math.pow(lengthM / longestM[s], slopeFall[s]),
        turns: Math.max(1, Math.round(loopSeconds / period)), phase: rnd(i + 1000) * TAU, set: s, m, n, lengthM,
      });
    }
    // The set's slopes are scaled so that its root mean square slope is the set's own.
    const sum = set.reduce((acc, t) => acc + 0.5 * t.slope * t.slope, 0), scale = sum > 0 ? WATER.slopeRms[s] / Math.sqrt(sum) : 0;
    for (const t of set) { t.slope *= scale; trains.push(t); }
  }
  // No common factor: the pattern closes at the loop and not sooner. The shortest train takes one more turn if needed.
  if (trains.length > 0 && trains.map((t) => t.turns).reduce(gcd) > 1) trains[trains.length - 1].turns += 1;
  return trains;
}

/** The share of the slope's energy each train carries (the test no-sine: none over WATER.mostShare). */
export function slopeShares(trains: readonly WaveTrain[]): number[] {
  const all = trains.reduce((s, t) => s + t.slope * t.slope, 0);
  return trains.map((t) => (all > 0 ? (t.slope * t.slope) / all : 0));
}

/** The sea's slope at a place and a share of the loop: the sum the slope texture holds, with every wave drawn whole. */
export function slopeAt(trains: readonly WaveTrain[], x: number, z: number, loop01: number): [number, number] {
  let sx = 0, sz = 0;
  for (const t of trains) {
    const k = Math.hypot(t.kx, t.kz);
    const v = t.slope * Math.sin(t.kx * x + t.kz * z - TAU * t.turns * loop01 + t.phase);
    sx += (t.kx / k) * v; sz += (t.kz / k) * v;
  }
  return [sx, sz];
}

/**
 * The mean square slope a set loses at each level of its texture (level 0 is the texture itself; each level's texel
 * is twice the one before): a wave averaged over a square texel keeps sinc(kx s / 2) sinc(kz s / 2) of its slope.
 * The far read turns what is lost into the mean tilt of the faces seen.
 */
export function lostByLevel(trains: readonly WaveTrain[], set: number, levels: number): number[] {
  const sinc = (v: number) => (Math.abs(v) < 1e-9 ? 1 : Math.sin(v) / v);
  return Array.from({ length: levels }, (_, level) => {
    const texel = (WATER.tileM[set] / WATER.tilePx) * Math.pow(2, level);
    return trains.filter((t) => t.set === set).reduce((acc, t) => { const w = level === 0 ? 1 : sinc((t.kx * texel) / 2) * sinc((t.kz * texel) / 2); return acc + 0.5 * t.slope * t.slope * (1 - w * w); }, 0);
  });
}

/**
 * How far the mirrored picture moves for one turn of the mirrored ray, at the depth `tz` from the eye: the same
 * sum as `standShare` in the sea's shader (see WATER.standBlend). `near` is the plates' depth, `far` the sculpture's.
 */
export function standShare(tz: number, near: number, far: number): number {
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const s = mix(clamp01((near - tz) / near), clamp01((far - tz) / far), smooth(near * (1 - WATER.standBlend[0]), near * (1 + WATER.standBlend[1]), tz));
  return mix(s, 1, smooth(far * (1 - WATER.standBlend[0]), far * (1 + WATER.standBlend[0]), tz));
}

/**
 * The reflection of a small far light in the sea, by rays and no drawing: the directions of view, as angles across
 * and down from the light's mirror point, at which the water's slope sends the eye's ray into the light's disc.
 * Returns the reflection's height and width in degrees (the span between the 2nd and 98th centile of the lit rays).
 */
export function lightColumn(trains: readonly WaveTrain[], eyeHeightM: number, lightUpDeg: number, lightRadiusDeg: number, loop01: number, stepDeg: number, reachDeg: number): { tallDeg: number; wideDeg: number; lit: number } {
  const rad = Math.PI / 180, up = lightUpDeg * rad;
  const L = [0, Math.sin(up), -Math.cos(up)], cosR = Math.cos(lightRadiusDeg * rad);
  const downs: number[] = [], acrosses: number[] = [];
  for (let down = stepDeg; down < lightUpDeg + reachDeg; down += stepDeg) for (let across = -reachDeg; across <= reachDeg; across += stepDeg) {
    const d = [Math.sin(across * rad) * Math.cos(down * rad), -Math.sin(down * rad), -Math.cos(across * rad) * Math.cos(down * rad)];
    const t = eyeHeightM / -d[1];
    const [sx, sz] = slopeAt(trains, d[0] * t, d[2] * t, loop01);
    const nl = Math.hypot(sx, 1, sz), n = [-sx / nl, 1 / nl, -sz / nl];
    const dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
    const r = [d[0] - 2 * dn * n[0], d[1] - 2 * dn * n[1], d[2] - 2 * dn * n[2]];
    if (r[0] * L[0] + r[1] * L[1] + r[2] * L[2] >= cosR) { downs.push(down); acrosses.push(across); }
  }
  const span = (v: number[]) => { if (v.length === 0) return 0; const s = [...v].sort((a, b) => a - b); return s[Math.floor((s.length - 1) * 0.98)] - s[Math.floor((s.length - 1) * 0.02)] + stepDeg; };
  return { tallDeg: span(downs), wideDeg: span(acrosses), lit: downs.length };
}
