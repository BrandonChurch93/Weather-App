// The vapour's own noise: one tiling 64x64x64 texture of four channels, made at load from the seed
// (kit/03-METHOD.md, part 2: the Perlin-Worley recipe). Nothing here reads a clock or the browser's own random numbers.
//   R the body: a Perlin sum widened by a Worley sum (Perlin-Worley), low.
//   G the puffs: a Worley sum, bright at the cells' middles.
//   B the threads: a ridged Perlin sum, bright along thin lines.
//   A the grain: a plain Perlin sum, finer.
import { stream } from '../shared/seed';
import { VAPOUR } from './settings';

const wrap = (i: number, p: number) => ((i % p) + p) % p;

const noiseMade = new Map<string, Uint8Array>();
/** The bytes of a seed and size made elsewhere (off the page's thread, ../prebuild.ts): `buildVapourNoiseData` hands them out from here on. */
export function primeVapourNoiseData(seed: number, size: number, bytes: Uint8Array): void { noiseMade.set(`${seed}:${size}`, bytes); }

/**
 * The four channels as bytes, x fastest, then y, then z. The same bytes for the same seed, on any machine. Made once
 * a seed and size on a page and kept (1 MB at 64): MEASURED Dec 28, 2026 on the dev build, 1.5 s of the page's thread
 * each time, and a pipeline made again for another layout asked again.
 */
export function buildVapourNoiseData(seed: number, size: number = VAPOUR.noise.size): Uint8Array {
  const key = `${seed}:${size}`, held = noiseMade.get(key);
  if (held) return held;
  const made = makeVapourNoiseData(seed, size);
  noiseMade.set(key, made);
  return made;
}

/** The making itself: nothing kept. */
export function makeVapourNoiseData(seed: number, size: number = VAPOUR.noise.size): Uint8Array {
  const rnd = stream(seed, 'vapour-noise');
  const grads = new Map<number, Float32Array>(), points = new Map<number, Float32Array>();
  const N = VAPOUR.noise;
  const perlinPeriods = [...new Set([...N.bodyPeriods, ...N.threadPeriods, ...N.grainPeriods])].sort((a, b) => a - b);
  const worleyPeriods = [...new Set([...N.bodyPeriods, ...N.wispPeriods])].sort((a, b) => a - b);
  for (const p of perlinPeriods) {
    const g = new Float32Array(p * p * p * 3);
    for (let i = 0; i < g.length; i += 3) {
      const z = 2 * rnd() - 1, a = 2 * Math.PI * rnd(), r = Math.sqrt(1 - z * z);
      g[i] = r * Math.cos(a); g[i + 1] = r * Math.sin(a); g[i + 2] = z;
    }
    grads.set(p, g);
  }
  for (const p of worleyPeriods) { const w = new Float32Array(p * p * p * 3); for (let i = 0; i < w.length; i++) w[i] = rnd(); points.set(p, w); }
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const perlin = (p: number, x: number, y: number, z: number): number => {
    const G = grads.get(p)!;
    const fx = x * p, fy = y * p, fz = z * p;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    const tx = fx - ix, ty = fy - iy, tz = fz - iz;
    const dot = (a: number, b: number, c: number) => { const o = 3 * (wrap(ix + a, p) + p * (wrap(iy + b, p) + p * wrap(iz + c, p))); return G[o] * (tx - a) + G[o + 1] * (ty - b) + G[o + 2] * (tz - c); };
    const u = fade(tx), v = fade(ty), w = fade(tz);
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(l(l(dot(0, 0, 0), dot(1, 0, 0), u), l(dot(0, 1, 0), dot(1, 1, 0), u), v), l(l(dot(0, 0, 1), dot(1, 0, 1), u), l(dot(0, 1, 1), dot(1, 1, 1), u), v), w);
  };
  const worley = (p: number, x: number, y: number, z: number): number => {
    const W = points.get(p)!;
    const fx = x * p, fy = y * p, fz = z * p;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    let m = 9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const o = 3 * (wrap(ix + a, p) + p * (wrap(iy + b, p) + p * wrap(iz + c, p)));
      const dx = ix + a + W[o] - fx, dy = iy + b + W[o + 1] - fy, dz = iz + c + W[o + 2] - fz;
      const d = dx * dx + dy * dy + dz * dz; if (d < m) m = d;
    }
    return 1 - Math.min(Math.sqrt(m), 1);
  };
  const SHARE = [0.55, 0.3, 0.15];
  const n = size * size * size;
  const ch = [new Float32Array(n), new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  let i = 0;
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    const u = x / size, v = y / size, w = z / size;
    const pn = new Map<number, number>(), wn = new Map<number, number>();
    for (const p of perlinPeriods) pn.set(p, perlin(p, u, v, w));
    for (const p of worleyPeriods) wn.set(p, worley(p, u, v, w));
    let body = 0, wide = 0, wisp = 0, thread = 0, grain = 0;
    for (let k = 0; k < 3; k++) {
      body += SHARE[k] * pn.get(N.bodyPeriods[k])!; wide += SHARE[k] * wn.get(N.bodyPeriods[k])!;
      wisp += SHARE[k] * wn.get(N.wispPeriods[k])!;
      thread += SHARE[k] * (1 - Math.abs(pn.get(N.threadPeriods[k])!) * 2.5);
      grain += SHARE[k] * pn.get(N.grainPeriods[k])!;
    }
    const b01 = Math.min(Math.max(0.5 + body * 1.1, 0), 1);
    ch[0][i] = wide + b01 * (1 - wide); // the Perlin sum widened by the Worley sum
    ch[1][i] = wisp; ch[2][i] = thread * thread; ch[3][i] = grain;
  }
  const data = new Uint8Array(n * 4);
  for (let c = 0; c < 4; c++) {
    let lo = Infinity, hi = -Infinity;
    for (i = 0; i < n; i++) { lo = Math.min(lo, ch[c][i]); hi = Math.max(hi, ch[c][i]); }
    for (i = 0; i < n; i++) data[i * 4 + c] = Math.round((255 * (ch[c][i] - lo)) / (hi - lo));
  }
  return data;
}

/** The blue-noise tile each ray's first step is offset by: size x size bytes, every level as often as every other,
 *  with no low waves (neighbours differ, so the march's grain is fine and even and no clump of pixels starts at one
 *  depth). Made by placing the levels one by one, each in the emptiest place left (the void part of void and cluster).
 *  The same bytes for the same seed, on any machine. */
export function buildBlueTile(seed: number, size: number = VAPOUR.blueTile): Uint8Array {
  const key = `${seed}:${size}`, held = tilesMade.get(key);
  if (held) return held;
  const made = makeBlueTile(seed, size);
  tilesMade.set(key, made);
  return made;
}
const tilesMade = new Map<string, Uint8Array>();
/** A tile made elsewhere (off the page's thread, ../prebuild.ts): `buildBlueTile` hands it out from here on. */
export function primeBlueTile(seed: number, size: number, bytes: Uint8Array): void { tilesMade.set(`${seed}:${size}`, bytes); }

/** The making itself: nothing kept. */
export function makeBlueTile(seed: number, size: number = VAPOUR.blueTile): Uint8Array {
  const rnd = stream(seed, 'vapour-blue');
  const n = size * size, energy = new Float64Array(n), placed = new Uint8Array(n), out = new Uint8Array(n);
  const R = 7, sigma = 1.9, kernel = new Float64Array((2 * R + 1) * (2 * R + 1));
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) kernel[(dy + R) * (2 * R + 1) + dx + R] = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
  let at = Math.floor(rnd() * n) % n;
  for (let k = 0; k < n; k++) {
    placed[at] = 1; out[at] = Math.floor((k * 256) / n);
    const x = at % size, y = (at - x) / size;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) energy[wrap(y + dy, size) * size + wrap(x + dx, size)] += kernel[(dy + R) * (2 * R + 1) + dx + R];
    let best = Infinity; at = -1;
    for (let i = 0; i < n; i++) if (!placed[i] && energy[i] < best) { best = energy[i]; at = i; }
  }
  return out;
}
