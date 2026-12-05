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
  /** The group wave: its vector, its whole turns in the loop, its phase. */
  gx: number; gz: number; groupTurns: number; groupPhase: number;
  lengthM: number;
}

const TAU = 2 * Math.PI;
const SURFACE_TENSION = 7.3e-5; // m3 per s2: surface tension over density, for the waves under 0.1 m
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** The one seeded stream of the sea's trains: a fixed function of the seed and the train's number. */
export function trainStream(seed: number): (i: number) => number {
  return (i) => { const x = Math.sin((seed % 9973) * 0.137 + i * 12.9898) * 43758.5453; return x - Math.floor(x); };
}

/** `windToRad` is the heading the wind blows toward, seen from the camera (0 away from the eye, positive to screen right). */
export function waveTrains(windToRad: number, loopSeconds: number, seed: number, g: number, timeScale: number): WaveTrain[] {
  const rnd = trainStream(seed), rad = (deg: number) => (deg * Math.PI) / 180;
  const trains: WaveTrain[] = [];
  for (let i = 0; i < WATER.trains; i++) {
    const lengthM = WATER.longestM * Math.pow(WATER.lengthStep, i);
    const k = TAU / lengthM;
    const spread = rad(WATER.spreadDeg[0] + (WATER.spreadDeg[1] - WATER.spreadDeg[0]) * rnd(i)) * (i % 2 ? -1 : 1) * (i === 0 ? WATER.firstSpread : 1);
    const a = windToRad + spread;
    const period = TAU / Math.sqrt(g * k + SURFACE_TENSION * k * k * k) / timeScale;
    const turns = Math.max(1, Math.round(loopSeconds / period));
    const ga = a + rad(WATER.spreadDeg[1]) * (i % 2 ? 1 : -1), gk = k / WATER.groupLengths;
    trains.push({
      kx: Math.sin(a) * k, kz: -Math.cos(a) * k, slope: WATER.slopeAmp * Math.pow(lengthM / WATER.longestM, WATER.slopeFall), turns, phase: rnd(i + 40) * TAU,
      gx: Math.sin(ga) * gk, gz: -Math.cos(ga) * gk, groupTurns: Math.max(1, Math.round(turns / (2 * WATER.groupLengths))), groupPhase: rnd(i + 80) * TAU, lengthM,
    });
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

/** The sea's slope at a place and a share of the loop, as the shader sums it with every train drawn whole. */
export function slopeAt(trains: readonly WaveTrain[], x: number, z: number, loop01: number): [number, number] {
  let sx = 0, sz = 0;
  for (const t of trains) {
    const k = Math.hypot(t.kx, t.kz);
    const ph = t.kx * x + t.kz * z - TAU * t.turns * loop01 + t.phase;
    const a = t.slope * (1 + WATER.groupDepth * Math.sin(t.gx * x + t.gz * z - TAU * t.groupTurns * loop01 + t.groupPhase));
    const v = a * (Math.sin(ph) + a * Math.sin(2 * ph));
    sx += (t.kx / k) * v; sz += (t.kz / k) * v;
  }
  return [sx, sz];
}
