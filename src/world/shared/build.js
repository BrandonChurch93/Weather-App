// Load-time builders: the cloud's mesh, the tiling noise, the slot list. All seeded.
import * as THREE from 'three';
import { stream } from './seed.js';

export function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
export function makeSdf(lobes, k, shrink = 1) {
  return (x, y, z) => {
    let d = 1e3;
    for (let i = 0; i < lobes.length; i++) {
      const L = lobes[i];
      const dx = x - L[0], dy = y - L[1], dz = z - L[2];
      d = smin(d, Math.sqrt(dx * dx + dy * dy + dz * dz) - L[3] * shrink, k);
    }
    return d;
  };
}

// Fits the lobes so the union is exactly widthM wide with its lowest point at lowM.
export function fitLobes(lobes, k, widthM, lowM) {
  const sdf = makeSdf(lobes, k);
  let x0 = 1e3, x1 = -1e3, y0 = 1e3;
  const probe = (ox, oy, oz, dx, dy, dz) => {
    let t = 0;
    for (let i = 0; i < 80; i++) { const d = sdf(ox + dx * t, oy + dy * t, oz + dz * t); if (d < 1e-6) break; t += d; }
    return t;
  };
  for (let i = 0; i <= 60; i++) for (let j = 0; j <= 24; j++) {
    const a = 0.2 + 0.4 * i / 60, zz = -0.15 + 0.3 * j / 24;
    const tl = probe(-1, a, zz, 1, 0, 0), tr = probe(1, a, zz, -1, 0, 0);
    if (tl < 1.9) x0 = Math.min(x0, -1 + tl);
    if (tr < 1.9) x1 = Math.max(x1, 1 - tr);
    const xx = -0.3 + 0.6 * i / 60;
    const tb = probe(xx, -1, zz, 0, 1, 0);
    if (tb < 1.9) y0 = Math.min(y0, -1 + tb);
  }
  const s = widthM / (x1 - x0), cx = (x0 + x1) / 2;
  return lobes.map((L) => [(L[0] - cx) * s, (L[1] - y0) * s + lowM, L[2] * s, L[3] * s]);
}

export function buildCloudGeometry(lobes, k, detail) {
  const sdf = makeSdf(lobes, k);
  let cx = 0, cy = 0, cz = 0;
  for (const L of lobes) { cx += L[0]; cy += L[1]; cz += L[2]; }
  cx /= lobes.length; cy /= lobes.length; cz /= lobes.length;
  const ico = new THREE.IcosahedronGeometry(1, detail);
  const pos = ico.attributes.position.array;
  const n = pos.length / 3;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), R = new Float32Array(n);
  const e = 1e-4;
  let yMin = 1e3, yMax = -1e3;
  for (let i = 0; i < n; i++) {
    let dx = pos[i * 3], dy = pos[i * 3 + 1], dz = pos[i * 3 + 2];
    const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    let t = 0.8, x = 0, y = 0, z = 0;
    for (let it = 0; it < 96; it++) {
      x = cx + dx * t; y = cy + dy * t; z = cz + dz * t;
      const d = sdf(x, y, z);
      if (d < 2e-6) break;
      t -= d;
    }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    let gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e);
    const gl = Math.hypot(gx, gy, gz) || 1;
    N[i * 3] = gx / gl; N[i * 3 + 1] = gy / gl; N[i * 3 + 2] = gz / gl;
    let dmin = 1e3; const ds = [];
    for (const L of lobes) { const d = Math.hypot(x - L[0], y - L[1], z - L[2]) - L[3]; ds.push(d); dmin = Math.min(dmin, d); }
    let ws = 0, rs = 0;
    for (let j = 0; j < lobes.length; j++) { const w = Math.exp(-(ds[j] - dmin) / 0.012); ws += w; rs += w * lobes[j][3]; }
    R[i] = rs / ws;
    yMin = Math.min(yMin, y); yMax = Math.max(yMax, y);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('aRadius', new THREE.BufferAttribute(R, 1));
  ico.dispose();
  return { geometry: g, centre: [cx, cy, cz], yMin, yMax, triangles: n / 3 };
}

// The underside's height at x, z (where a bead hangs).
export function undersideY(lobes, k, x, z) {
  const sdf = makeSdf(lobes, k);
  let y = 0;
  for (let i = 0; i < 80; i++) { const d = sdf(x, y, z); if (d < 1e-5) return y; y += d; if (y > 1) break; }
  return -1;
}

// One tiling 64x64x64 texture: R low puffs, G wisps (cell noise), from the seed. STAND-IN for Perlin-Worley.
export function buildNoise(seed, size = 64) {
  const rnd = stream(seed, 'noise');
  const lat = (p) => { const a = new Float32Array(p * p * p); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
  const L4 = lat(4), L8 = lat(8), L16 = lat(16), L32 = lat(32);
  const pts = (p) => { const a = new Float32Array(p * p * p * 3); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
  const W6 = pts(6), W12 = pts(12);
  const sm = (t) => t * t * (3 - 2 * t);
  const val = (L, p, x, y, z) => {
    const fx = x * p, fy = y * p, fz = z * p;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    const tx = sm(fx - ix), ty = sm(fy - iy), tz = sm(fz - iz);
    const at = (a, b, c) => L[((a % p + p) % p) + p * (((b % p + p) % p) + p * ((c % p + p) % p))];
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(at(ix, iy, iz), at(ix + 1, iy, iz), tx), l(at(ix, iy + 1, iz), at(ix + 1, iy + 1, iz), tx), ty),
      l(l(at(ix, iy, iz + 1), at(ix + 1, iy, iz + 1), tx), l(at(ix, iy + 1, iz + 1), at(ix + 1, iy + 1, iz + 1), tx), ty), tz);
  };
  const cell = (W, p, x, y, z) => {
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
  const tex = new THREE.Data3DTexture(data, size, size, size);
  tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return tex;
}

// The slot list (MOTION 2.1, Slot): birth phase, bead place, size, fall. Never changes with time.
export function buildSlots(seed, count, lobes, k, RAIN, g, S) {
  const rnd = stream(seed, 'rain.slots');
  const lam = -Math.log(RAIN.crownShare) / (1.2 - 0.5); // so that crownShare of drops are 1.2 mm and over
  const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
  const list = [];
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0, y = -1;
    for (let tries = 0; tries < 20 && y < 0; tries++) {
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      x = Math.cos(ang) * rr * RAIN.areaM[0] / 2; z = Math.sin(ang) * rr * RAIN.areaM[1] / 2;
      y = undersideY(lobes, k, x, z);
    }
    const size = Math.min(0.5 - Math.log(1 - rnd()) / lam, 5);
    const birth = (i + rnd()) / count; // even births with a seeded jitter
    const fallShown = Math.sqrt(2 * y / g) / S;
    a.set([birth, x, z, size], i * 4); b.set([y, rnd(), rnd(), fallShown], i * 4);
    list.push({ birth, x, z, sizeMm: size, beadY: y, fallShownS: fallShown });
  }
  return { a, b, list };
}
