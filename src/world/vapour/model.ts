// The vapour's density and light in plain numbers: the same sums as the GLSL of ../glass/vapour.ts, line for line,
// on the vapour's own noise. For the tests, which run without a graphics card. No clock, no random call.
import { VAPOUR, kindOf } from './settings';
import { buildVapourNoiseData } from './noise';

export type Vec3 = [number, number, number];
export interface ModelLight { sun: Vec3; sunDir: Vec3; zenith: Vec3; horizon: Vec3; seaUp: Vec3 }
export interface ModelScene {
  seed: number;
  /** Fitted lobes, object space: x, y, z of the centre and the radius, metres. */
  lobes: readonly (readonly number[])[];
  lobeK: number;
  widthM: number; lowM: number; heightM: number;
  kind?: string;
}

const TAU = 6.2831853;
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const hg = (mu: number, g: number) => (1 - g * g) / (12.566 * Math.pow(Math.max(1 + g * g - 2 * g * mu, 1e-6), 1.5));

export function makeVapourModel(scene: ModelScene) {
  const size = VAPOUR.noise.size;
  const data = buildVapourNoiseData(scene.seed, size);
  const kind = kindOf(scene.kind);
  const W = scene.widthM, H = scene.heightM;
  const C: Vec3 = [VAPOUR.massMid[0] * W, scene.lowM + VAPOUR.massMid[1] * H, VAPOUR.massMid[2] * W];
  const R: Vec3 = [VAPOUR.massHalf[0] * W, VAPOUR.massHalf[1] * H, VAPOUR.massHalf[2] * W];
  const wrap = (i: number) => ((i % size) + size) % size;
  /** One channel of the texture at a place in tiles, read as the card reads it: between the eight nearest cells, repeating. */
  const noise = (x: number, y: number, z: number, c: number): number => {
    const fx = x * size - 0.5, fy = y * size - 0.5, fz = z * size - 0.5;
    const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
    const tx = fx - ix, ty = fy - iy, tz = fz - iz;
    const at = (a: number, b: number, d: number) => data[4 * (wrap(ix + a) + size * (wrap(iy + b) + size * wrap(iz + d))) + c] / 255;
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(l(l(at(0, 0, 0), at(1, 0, 0), tx), l(at(0, 1, 0), at(1, 1, 0), tx), ty), l(l(at(0, 0, 1), at(1, 0, 1), tx), l(at(0, 1, 1), at(1, 1, 1), tx), ty), tz);
  };
  const hollow = (p: Vec3): number => {
    let d = 1e3;
    for (const L of scene.lobes) d = smin(d, Math.hypot(p[0] - L[0], p[1] - L[1], p[2] - L[2]) - L[3] * VAPOUR.shrink, scene.lobeK);
    return d;
  };
  const place = (p: Vec3, loop: number): { q: Vec3; e: number } => {
    const fx = p[0] - C[0], fy = p[1] - C[1], fz = p[2] - C[2];
    const e = Math.hypot(fx / R[0], fy / R[1], fz / R[2]);
    const tw = VAPOUR.swirlTurn * Math.exp(-e * e * VAPOUR.swirlTight);
    const cs = Math.cos(tw), sn = Math.sin(tw);
    const q: Vec3 = [(cs * fx - sn * fy) / VAPOUR.tileM, (sn * fx + cs * fy) / VAPOUR.tileM, fz / VAPOUR.tileM];
    VAPOUR.flow.forEach((w, i) => {
      for (let s = 0; s < w.strokes; s++) {
        const ph = 0.37 * i + loop * w.turns;
        const ax = TAU * (q[0] * w.waves + ph), ay = TAU * (q[1] * w.waves + ph), az = TAU * (q[2] * w.waves + ph);
        q[0] += w.amp * (Math.sin(az) + Math.cos(ay)); q[1] += w.amp * (Math.sin(ax) + Math.cos(az)); q[2] += w.amp * (Math.sin(ay) + Math.cos(ax));
      }
    });
    return { q, e };
  };
  const ramp = (dn: number) => { const x = Math.min(Math.max(dn / VAPOUR.soft, 0), 1); return x * x; };
  const body = (q: Vec3, e: number): number => {
    const cover = kind.fill * (VAPOUR.coverMid + (VAPOUR.coverEdge - VAPOUR.coverMid) * smoothstep(VAPOUR.massEdge[0], VAPOUR.massEdge[1], e));
    const s = VAPOUR.baseScale;
    const base = noise(q[0] * s + 0.13, q[1] * s + 0.41, q[2] * s + 0.77, 0);
    return Math.min(Math.max((base - (1 - cover)) / Math.max(cover, 1e-3), 0), 1);
  };
  /** The whole density at a place (object space, metres) at a share of the loop. */
  function density(p: Vec3, loop: number): number {
    const d = hollow(p);
    if (d > 0) return 0;
    const { q, e } = place(p, loop);
    const b = body(q, e);
    if (b <= 0) return 0;
    const my = q[1] - loop * VAPOUR.riseTiles;
    const wisp = noise(q[0], my, q[2], 1), mr = noise(q[0], my, q[2], 0);
    const s = VAPOUR.fineScale;
    const fine = noise(q[0] * s + 0.37 + loop * VAPOUR.crossTiles, q[1] * s, q[2] * s + 0.11, 1);
    const eat = VAPOUR.erodeWisp * wisp + VAPOUR.erodeThread * (1 - Math.abs(2 * mr - 1)) + VAPOUR.erodeFine * fine;
    return smoothstep(0, -VAPOUR.wallSoftM, d) * ramp(b - VAPOUR.erode * eat * (1 - b));
  }
  /** The body alone, as the six steps toward the light read it. */
  function coarse(p: Vec3, loop: number): number {
    const d = hollow(p);
    if (d > 0) return 0;
    const { q, e } = place(p, loop);
    const b = body(q, e);
    return smoothstep(0, -VAPOUR.wallSoftM, d) * ramp(b - VAPOUR.erode * VAPOUR.coarseErode * 0.5 * (1 - b));
  }
  /** The march: premultiplied colour and cover along one ray (object space; the model stands at rest). */
  function march(ro: Vec3, rd: Vec3, steps: number, jitter: number, loop: number, Lt: ModelLight): [number, number, number, number] {
    const sigma = VAPOUR.sigmaPerM * kind.dense, ds = VAPOUR.marchLenM / steps;
    const col = [0, 0, 0]; let T = 1;
    const mu = rd[0] * Lt.sunDir[0] + rd[1] * Lt.sunDir[1] + rd[2] * Lt.sunDir[2];
    const phase = (hg(mu, VAPOUR.hgBack) + (hg(mu, VAPOUR.hgForward) - hg(mu, VAPOUR.hgBack)) * VAPOUR.hgForwardShare) * 12.566;
    for (let i = 0; i < 128; i++) {
      if (i >= steps || T < 0.02) break;
      const t = ds * (i + jitter);
      const p: Vec3 = [ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t];
      const dn = density(p, loop);
      if (dn > 0.002) {
        let tau = 0; const sl = VAPOUR.sunStepM;
        for (let j = 0; j < VAPOUR.lightSteps; j++) {
          const r = sl * (j + 0.5) * (1 + 0.5 * j);
          tau += coarse([p[0] + Lt.sunDir[0] * r, p[1] + Lt.sunDir[1] * r, p[2] + Lt.sunDir[2] * r], loop) * sl * (1 + j);
        }
        tau *= sigma;
        const dl = VAPOUR.deepLight, dr = VAPOUR.deepReach;
        const Tl = Math.exp(-tau) + dl * Math.exp(-tau * dr) + dl * dl * Math.exp(-tau * dr * dr);
        const h = Math.min(Math.max((p[1] - C[1]) / (2 * R[1]) + 0.5, 0), 1);
        const shade = VAPOUR.skyGain * (VAPOUR.skyShade + (1 - VAPOUR.skyShade) * Math.min(Tl, 1)) * (1 - kind.darkBase * (1 - h));
        const a = 1 - Math.exp(-dn * sigma * ds);
        for (let c = 0; c < 3; c++) {
          const fill = Lt.zenith[c] * VAPOUR.zenithShare * (0.6 + 0.4 * h) + Lt.horizon[c] * VAPOUR.horizonShare + Lt.seaUp[c] * VAPOUR.seaShare * (1 - h);
          col[c] += T * a * (Lt.sun[c] * Tl * (VAPOUR.sunGain * phase + VAPOUR.sunFloor) + fill * shade) * kind.bright;
        }
        T *= 1 - a;
      }
    }
    return [col[0], col[1], col[2], 1 - T];
  }
  return { density, coarse, march, noise, middle: C, half: R };
}
