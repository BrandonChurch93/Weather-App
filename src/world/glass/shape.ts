// The sculpture's shape: lobes joined smoothly, fitted to the config's width and low point, and its mesh.
import * as THREE from 'three';

/** One lobe: centre x, y, z and radius, in metres. */
export type Lobe = [number, number, number, number];

export function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export function makeSdf(lobes: Lobe[], k: number, shrink = 1): (x: number, y: number, z: number) => number {
  return (x: number, y: number, z: number) => {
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
export function fitLobes(lobes: Lobe[], k: number, widthM: number, lowM: number): Lobe[] {
  const sdf = makeSdf(lobes, k);
  let x0 = 1e3, x1 = -1e3, y0 = 1e3;
  const probe = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number) => {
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
  return lobes.map((L): Lobe => [(L[0] - cx) * s, (L[1] - y0) * s + lowM, L[2] * s, L[3] * s]);
}

/** A cloud's mesh as numbers alone: places, normals and radii a corner, its centre, its low and high point, its triangles. Made off the page's thread too (../prebuild.worker.ts). */
export interface CloudRaw { P: Float32Array; N: Float32Array; R: Float32Array; centre: [number, number, number]; yMin: number; yMax: number; triangles: number }

export function buildCloudRaw(lobes: Lobe[], k: number, detail: number): CloudRaw {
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
  // One walk a corner: the icosahedron names a corner again for each triangle that meets it, with the same three
  // numbers bit for bit. A corner met before takes that first corner's place, normal and radius as they stand.
  const bits = new Uint32Array(pos.buffer, pos.byteOffset, n * 3);
  const mask = (1 << (32 - Math.clz32(n * 2))) - 1, first = new Int32Array(mask + 1).fill(-1);
  for (let i = 0; i < n; i++) {
    const b0 = bits[i * 3], b1 = bits[i * 3 + 1], b2 = bits[i * 3 + 2];
    let h = Math.imul(b0, 0x9e3779b1) ^ Math.imul(b1, 0x85ebca6b) ^ Math.imul(b2, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; h &= mask;
    let j = first[h];
    while (j >= 0 && (bits[j * 3] !== b0 || bits[j * 3 + 1] !== b1 || bits[j * 3 + 2] !== b2)) { h = (h + 1) & mask; j = first[h]; }
    if (j >= 0) {
      for (let c = 0; c < 3; c++) { P[i * 3 + c] = P[j * 3 + c]; N[i * 3 + c] = N[j * 3 + c]; }
      R[i] = R[j];
      continue;
    }
    first[h] = i;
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
    let dmin = 1e3; const ds: number[] = [];
    for (const L of lobes) { const d = Math.hypot(x - L[0], y - L[1], z - L[2]) - L[3]; ds.push(d); dmin = Math.min(dmin, d); }
    let ws = 0, rs = 0;
    for (let j = 0; j < lobes.length; j++) { const w = Math.exp(-(ds[j] - dmin) / 0.012); ws += w; rs += w * lobes[j][3]; }
    R[i] = rs / ws;
    yMin = Math.min(yMin, y); yMax = Math.max(yMax, y);
  }
  ico.dispose();
  return { P, N, R, centre: [cx, cy, cz], yMin, yMax, triangles: n / 3 };
}

/** The mesh of those numbers. The arrays are the mesh's own from here. */
export function cloudGeometryOf(raw: CloudRaw) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(raw.P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(raw.N, 3));
  g.setAttribute('aRadius', new THREE.BufferAttribute(raw.R, 1));
  return { geometry: g, centre: raw.centre, yMin: raw.yMin, yMax: raw.yMax, triangles: raw.triangles };
}

export function buildCloudGeometry(lobes: Lobe[], k: number, detail: number) {
  return cloudGeometryOf(buildCloudRaw(lobes, k, detail));
}

/**
 * THE LARGE CLOUD'S FIT TO ITS SEEN BOX (MOTION 12.2), as numbers alone, so it can be made off the page's thread
 * before the pipeline is (../prebuild.ts; MEASURED Dec 28, 2026 on the dev build: 0.6 s of the 3.0 s the pipeline's
 * making held the page). The lobes are fitted to the width and the low point and stretched to the height; the finest
 * mesh is measured as the rest camera sees it, and the lobes are set again until its top and its low point stand on
 * the box's rows (depth matters: a lobe behind the axis is seen lower); then one mesh a detail, the same lobes.
 */
export interface CloudFitInput {
  lobes: Lobe[]; smoothK: number; widthM: number; lowM: number; heightM: number;
  /** The detail of each mesh held, the finest first: the fit is the first's. */
  details: number[];
  /** The seen box's top and low rows, the camera's horizon row, height and distance, the focal length, and metres a pixel there. */
  boxTop: number; boxLow: number; horizonY: number; camHeightM: number; distanceM: number; focalPx: number;
  passes: number; toleranceM: number;
}
export interface CloudFit { lobes: Lobe[]; clouds: CloudRaw[] }

const fitsMade = new Map<string, CloudFit>();
/** A fit made elsewhere for exactly this input: the next `fitCloud` of it takes it, once. */
export function primeCloudFit(input: CloudFitInput, fit: CloudFit): void { fitsMade.set(JSON.stringify(input), fit); }

export function fitCloud(input: CloudFitInput): CloudFit {
  const key = JSON.stringify(input), held = fitsMade.get(key);
  if (held) { fitsMade.delete(key); return held; }
  const mPerPx = input.distanceM / input.focalPx;
  const seenRows = (raw: CloudRaw): [number, number] => {
    let top = 1e9, low = -1e9;
    for (let n = 0; n < raw.P.length; n += 3) { const row = input.horizonY - (input.focalPx * (raw.P[n + 1] - input.camHeightM)) / (input.distanceM - raw.P[n + 2]); top = Math.min(top, row); low = Math.max(low, row); }
    return [top, low];
  };
  let lobes = stretchLobes(fitLobes(input.lobes, input.smoothK, input.widthM, input.lowM), input.heightM);
  let cloud = buildCloudRaw(lobes, input.smoothK, input.details[0]);
  let tall = input.heightM;
  for (let pass = 0; pass < input.passes; pass++) {
    const [top, low] = seenRows(cloud);
    const lowOff = (low - input.boxLow) * mPerPx, topOff = (top - input.boxTop) * mPerPx;
    if (Math.abs(lowOff) < input.toleranceM && Math.abs(topOff) < input.toleranceM) break;
    tall += topOff - lowOff;
    lobes = stretchLobes(lobes.map((L) => [L[0], L[1] + lowOff, L[2], L[3]] as Lobe), tall);
    cloud = buildCloudRaw(lobes, input.smoothK, input.details[0]);
  }
  return { lobes, clouds: input.details.map((detail, n) => (n === 0 ? cloud : buildCloudRaw(lobes, input.smoothK, detail))) };
}

// The underside's height at x, z (where a bead hangs).
export function undersideY(lobes: Lobe[], k: number, x: number, z: number): number {
  const sdf = makeSdf(lobes, k);
  let y = 0;
  for (let i = 0; i < 80; i++) { const d = sdf(x, y, z); if (d < 1e-5) return y; y += d; if (y > 1) break; }
  return -1;
}

/**
 * Moves the lobes' centres up or down, about the lowest lobe, so the shape is `heightM` tall from its low point.
 * The radii stay, so every lobe stays a ball.
 */
export function stretchLobes(lobes: Lobe[], heightM: number): Lobe[] {
  let low = 0, top = 0;
  lobes.forEach((L, i) => { if (L[1] - L[3] < lobes[low][1] - lobes[low][3]) low = i; if (L[1] + L[3] > lobes[top][1] + lobes[top][3]) top = i; });
  const c0 = lobes[low][1], bottom = c0 - lobes[low][3];
  const span = lobes[top][1] - c0;
  if (span <= 0) return lobes;
  const s = (bottom + heightM - lobes[top][3] - c0) / span;
  return lobes.map((L) => [L[0], c0 + (L[1] - c0) * s, L[2], L[3]] as Lobe);
}
