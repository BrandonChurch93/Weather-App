// The tiling noise the sky and the vapour read. Built once from the seed.
import * as THREE from 'three';
import { stream } from './seed';

// One tiling 64x64x64 texture: R low puffs, G wisps (cell noise), from the seed. STAND-IN for Perlin-Worley.
const bytesMade = new Map<string, Uint8Array>();
/** The bytes of a seed and size made elsewhere (off the page's thread, ../prebuild.ts): the next `buildNoise` of them takes them, once. */
export function primeNoiseData(seed: number, size: number, bytes: Uint8Array): void { bytesMade.set(`${seed}:${size}`, bytes); }

export function buildNoise(seed: number, size = 64): THREE.Data3DTexture {
  const key = `${seed}:${size}`, held = bytesMade.get(key);
  if (held) bytesMade.delete(key);
  const data = held ?? buildNoiseData(seed, size);
  const tex = new THREE.Data3DTexture(data, size, size, size);
  tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return tex;
}

/** The texture's bytes, RGBA, x fastest, then y, then z. The same bytes for the same seed, on any machine. */
export function buildNoiseData(seed: number, size = 64): Uint8Array {
  const rnd = stream(seed, 'noise');
  const lat = (p: number) => { const a = new Float32Array(p * p * p); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
  const L4 = lat(4), L8 = lat(8), L16 = lat(16), L32 = lat(32);
  const pts = (p: number) => { const a = new Float32Array(p * p * p * 3); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
  const W6 = pts(6), W12 = pts(12);
  const sm = (t: number) => t * t * (3 - 2 * t);
  const val = (L: Float32Array, p: number, x: number, y: number, z: number) => {
    const fx = x * p, fy = y * p, fz = z * p;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    const tx = sm(fx - ix), ty = sm(fy - iy), tz = sm(fz - iz);
    const at = (a: number, b: number, c: number) => L[((a % p + p) % p) + p * (((b % p + p) % p) + p * ((c % p + p) % p))];
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(l(l(at(ix, iy, iz), at(ix + 1, iy, iz), tx), l(at(ix, iy + 1, iz), at(ix + 1, iy + 1, iz), tx), ty),
      l(l(at(ix, iy, iz + 1), at(ix + 1, iy, iz + 1), tx), l(at(ix, iy + 1, iz + 1), at(ix + 1, iy + 1, iz + 1), tx), ty), tz);
  };
  const cell = (W: Float32Array, p: number, x: number, y: number, z: number) => {
    const fx = x * p, fy = y * p, fz = z * p;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    let m = 9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const jx = ((ix + a) % p + p) % p, jy = ((iy + b) % p + p) % p, jz = ((iz + c) % p + p) % p;
      const o = 3 * (jx + p * (jy + p * jz));
      const dx = ix + a + W[o] - fx, dy = iy + b + W[o + 1] - fy, dz = iz + c + W[o + 2] - fz;
      const d = dx * dx + dy * dy + dz * dz; if (d < m) m = d;
    }
    return 1 - Math.min(Math.sqrt(m), 1);
  };
  const data = new Uint8Array(size * size * size * 4);
  const r = new Float32Array(size * size * size), g = new Float32Array(size * size * size);
  let r0 = 9, r1 = -9, g0 = 9, g1 = -9, i = 0;
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    const u = x / size, v = y / size, w = z / size;
    const a = 0.5 * val(L4, 4, u, v, w) + 0.27 * val(L8, 8, u, v, w) + 0.15 * val(L16, 16, u, v, w) + 0.08 * val(L32, 32, u, v, w);
    const c = 0.6 * cell(W6, 6, u, v, w) + 0.4 * cell(W12, 12, u, v, w);
    r[i] = a * 0.7 + c * 0.3; g[i] = c * 0.65 + 0.35 * val(L16, 16, u, v, w);
    r0 = Math.min(r0, r[i]); r1 = Math.max(r1, r[i]); g0 = Math.min(g0, g[i]); g1 = Math.max(g1, g[i]);
  }
  for (i = 0; i < r.length; i++) {
    data[i * 4] = Math.round(255 * (r[i] - r0) / (r1 - r0)); data[i * 4 + 1] = Math.round(255 * (g[i] - g0) / (g1 - g0));
    data[i * 4 + 2] = 0; data[i * 4 + 3] = 255;
  }
  return data;
}
