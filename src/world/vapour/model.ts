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
  const fr = (x: number) => x - Math.floor(x);
  /** The flow, metres a second in x and y, at a place of the sculpture's own box (-1 to 1): the sum of the rolls. No divergence. */
  const vel = (u: Vec3): [number, number] => {
    const mx = u[0] * R[0], my = u[1] * R[1]; let vx = 0, vy = 0;
    for (const [cx, cy, r, mps] of VAPOUR.rolls) {
      const dx = mx - cx * R[0], dy = my - cy * R[1], rc = r * R[0];
      const w = (mps / rc) * Math.exp(0.5 - (dx * dx + dy * dy) / (2 * rc * rc));
      vx -= w * dy; vy += w * dx;
    }
    return [vx, vy];
  };
  const unit = (p: Vec3): Vec3 => [(p[0] - C[0]) / R[0], (p[1] - C[1]) / R[1], (p[2] - C[2]) / R[2]];
  /** Where the flow brought this place from, T seconds ago: back through each roll in turn. */
  const back = (p: Vec3, T: number): Vec3 => {
    let mx = p[0] - C[0], my = p[1] - C[1];
    for (const [cx, cy, r, mps] of VAPOUR.rolls) {
      const ox = cx * R[0], oy = cy * R[1], rc = r * R[0], dx = mx - ox, dy = my - oy;
      const th = -(mps / rc) * Math.exp(0.5 - (dx * dx + dy * dy) / (2 * rc * rc)) * T;
      const sn = Math.sin(th), cs = Math.cos(th);
      mx = ox + cs * dx - sn * dy; my = oy + sn * dx + cs * dy;
    }
    return [mx + C[0], my + C[1], p[2]];
  };
  const ramp = (dn: number) => { const x = Math.min(Math.max(dn / VAPOUR.soft, 0), 1); return x * x; };
  const still = (p: Vec3): number => { const s = VAPOUR.baseScale / VAPOUR.tileM; return noise(p[0] * s + 0.13, p[1] * s + 0.41, p[2] * s + 0.77, 0); };
  const body = (u: Vec3, n0: number): number => {
    const md = (u[0] - VAPOUR.moundX) / VAPOUR.moundWide;
    const level = VAPOUR.levelMid - VAPOUR.levelSlope * u[0] + VAPOUR.levelBump * (n0 - 0.5) + VAPOUR.moundHigh * Math.exp(-md * md);
    const foot = Math.max(level, VAPOUR.veilFoot);
    const right = 1 + (VAPOUR.rightShare - 1) * smoothstep(VAPOUR.rightFrom, VAPOUR.rightTo, u[0]);
    let pd = 1e3; const pa = R[1] / R[0];
    for (const q of VAPOUR.puffs) pd = Math.min(pd, Math.hypot(u[0] - q[0], (u[1] - q[1]) * pa, (u[2] - q[2]) * VAPOUR.puffDepth) / (q[3] * VAPOUR.puffSize));
    const b = (1 - smoothstep(level - VAPOUR.levelBand, level + VAPOUR.levelBand, u[1])) * right * (VAPOUR.puffFloor + (1 - VAPOUR.puffFloor) * (1 - smoothstep(1 - VAPOUR.puffEdge, 1 + VAPOUR.puffEdge, pd)));
    const veil = VAPOUR.veil * (1 - smoothstep(foot, foot + Math.max(VAPOUR.veilTop + VAPOUR.veilLean * u[0] - foot, 0.05), u[1])) * (1 + (right - 1) * VAPOUR.veilRight);
    return Math.min(Math.max(Math.max(b * (VAPOUR.bodyMax + VAPOUR.floorMore * (1 - smoothstep(-0.9, 0.1, u[1]))), veil) * kind.fill * (VAPOUR.leftShare + (1 - VAPOUR.leftShare) * smoothstep(VAPOUR.leftTo, VAPOUR.leftFrom, u[0])), 0), 1);
  };
  /** The whole density at a place (object space, metres) at a share of the loop. */
  let fold = 0; // the eaten share at the last place read
  let crease = 0; // the creases at the last place read
  let bump = 0; // the carried read's low part at the last place read
  let ray: Vec3 = [0, 0, -1]; // the ray the march is on (the fine read is taken flat along it)
  let carry: Vec3 = [0, 0, 0]; // how far the flow has brought the body at the last place read
  function density(p: Vec3, loop: number, loopSeconds: number = VAPOUR.loopSeconds): number {
    const d = hollow(p);
    fold = 0; crease = 0; bump = 0; carry = [0, 0, 0];
    if (d > 0) return 0;
    const n0 = still(p);
    const cs = VAPOUR.carryScale / VAPOUR.tileM;
    const bs = VAPOUR.baseScale / VAPOUR.tileM, es = VAPOUR.eddyScale / VAPOUR.tileM;
    const bend = [1, 2, 3].map((c) => VAPOUR.eddyLargeM * (noise(p[0] * bs + 0.13, p[1] * bs + 0.41, p[2] * bs + 0.77, c) - 0.5) + VAPOUR.eddySmallM * (noise(p[0] * es + 0.71, p[1] * es + 0.29, p[2] * es + 0.53, c) - 0.5));
    {
      const cgx = p[0] / VAPOUR.curlM, cgy = p[1] / VAPOUR.curlM, cix = Math.floor(cgx + 0.5), ciy = Math.floor(cgy + 0.5);
      const cn = [1, 2, 3].map((c) => noise(cix * 0.173 + 0.31, ciy * 0.173 + 0.31, 0.61, c));
      const cox = cgx - cix - (cn[1] - 0.5) * VAPOUR.curlStray, coy = cgy - ciy - (cn[2] - 0.5) * VAPOUR.curlStray;
      const cw = Math.max(1 - (cox * cox + coy * coy) / (VAPOUR.curlReach * VAPOUR.curlReach), 0), cth = VAPOUR.curlTurns * 12.566 * (cn[0] - 0.5) * cw * cw;
      bend[0] += (Math.cos(cth) * cox - Math.sin(cth) * coy - cox) * VAPOUR.curlM; bend[1] += (Math.sin(cth) * cox + Math.cos(cth) * coy - coy) * VAPOUR.curlM;
    }
    const f0 = fr(loop * VAPOUR.phaseTurns + VAPOUR.phaseSpread * n0);
    let dn = 0;
    for (let k = 0; k < 2; k++) {
      const fk = fr(f0 + 0.5 * k);
      const q0 = back(p, VAPOUR.windSeconds + (fk - 0.5) * loopSeconds); const q: Vec3 = [q0[0] + bend[0], q0[1] + bend[1], q0[2] + bend[2]];
      const rz = Math.abs(ray[2]) < 0.2 ? (ray[2] < 0 ? -0.2 : 0.2) : ray[2], fl = (C[2] - p[2]) / rz;
      const qc: Vec3 = [q[0] + VAPOUR.carryFlat * ray[0] * fl, q[1] + VAPOUR.carryFlat * ray[1] * fl, q[2] + VAPOUR.carryFlat * ray[2] * fl];
      const carried = (c: number) => noise(qc[0] * cs, qc[1] * cs, qc[2] * cs / VAPOUR.depthStretch, c);
      const hold = 1 - smoothstep(VAPOUR.topHold[0], VAPOUR.topHold[1], unit(p)[1]);
      const bc = VAPOUR.bodyCarry * hold; const cr = carried(0);
      const b = body(unit([p[0] + (q[0] - p[0]) * bc, p[1] + (q[1] - p[1]) * bc, p[2]]), n0 + (cr - n0) * VAPOUR.bumpCarry * hold);
      const thread = carried(2);
      const thinS = 1 - Math.min(Math.max(b / VAPOUR.soft, 0), 1); const thin = VAPOUR.veilSoft * thinS;
      const eat = smoothstep(VAPOUR.eatLow - thin, VAPOUR.eatHigh + thin, VAPOUR.erodeWisp * carried(1) + VAPOUR.erodeThread * (1 - thread));
      const fs = VAPOUR.fineScale / VAPOUR.tileM;
      const ff = VAPOUR.fineFlat * fl; const qf: Vec3 = [q[0] + ray[0] * ff, q[1] + ray[1] * ff, q[2] + ray[2] * ff];
      const fine = (c: number) => noise(qf[0] * fs + 0.37, qf[1] * fs + 0.11, qf[2] * fs / VAPOUR.fineStretch + 0.59, c);
      const fil0 = smoothstep(VAPOUR.filLow, VAPOUR.filHigh, fine(2));
      const fil = fil0 + (VAPOUR.fineMean - fil0) * VAPOUR.veilEven * thinS;
      const w = 1 - Math.abs(2 * fk - 1);
      const sc = w * VAPOUR.shadeCarry * VAPOUR.bodyCarry; carry = [carry[0] + sc * (q[0] - p[0]), carry[1] + sc * (q[1] - p[1]), carry[2] + sc * (q[2] - p[2])];
      crease += w * (1 - smoothstep(0, VAPOUR.creaseWide, Math.abs(fine(3) - VAPOUR.creaseAt))) * (1 - thinS); bump += w * cr;
      fold += w * eat * (1 - VAPOUR.threadLift * smoothstep(VAPOUR.threadLow, VAPOUR.threadHigh, thread));
      dn += w * ramp(b) * (1 - VAPOUR.gapDepth * eat * (1 - VAPOUR.coreKeep * b)) * (VAPOUR.haze + VAPOUR.filGain * fil);
    }
    return smoothstep(0, -VAPOUR.wallSoftM, d) * dn;
  }
  /** The body alone, as the six steps toward the light read it. */
  function coarse(p: Vec3): number {
    const d = hollow(p);
    if (d > 0) return 0;
    const pc: Vec3 = [p[0] + carry[0], p[1] + carry[1], p[2] + carry[2]]; const b = body(unit(pc), still(pc));
    return smoothstep(0, -VAPOUR.wallSoftM, d) * ramp(b) * (1 - VAPOUR.gapDepth * VAPOUR.coarseErode * (1 - VAPOUR.coreKeep * b)) * (VAPOUR.haze + VAPOUR.filGain * VAPOUR.fineMean);
  }
  /** The march: premultiplied colour and cover along one ray (object space; the model stands at rest). */
  function march(ro: Vec3, rd: Vec3, steps: number, jitter: number, loop: number, Lt: ModelLight): [number, number, number, number] {
    const sigma = VAPOUR.sigmaPerM * kind.dense, ds = VAPOUR.marchLenM / steps;
    const col = [0, 0, 0]; let T = 1; { const rl = Math.hypot(rd[0], rd[1], rd[2]) || 1; ray = [rd[0] / rl, rd[1] / rl, rd[2] / rl]; }
    const mu = rd[0] * Lt.sunDir[0] + rd[1] * Lt.sunDir[1] + rd[2] * Lt.sunDir[2];
    const lxy = Math.max(Math.hypot(Lt.sunDir[0], Lt.sunDir[1]), 1e-3), bend = VAPOUR.lightBend;
    const lm: Vec3 = [Lt.sunDir[0] + (Lt.sunDir[0] / lxy - Lt.sunDir[0]) * bend, (Lt.sunDir[1] + (Lt.sunDir[1] / lxy - Lt.sunDir[1]) * bend) * (1 - VAPOUR.lightLevel), Lt.sunDir[2] * (1 - bend)];
    const ll = Math.max(Math.hypot(lm[0], lm[1], lm[2]), 1e-6); const ld: Vec3 = [lm[0] / ll, lm[1] / ll, lm[2] / ll];
    const phase = (hg(mu, VAPOUR.hgBack) + (hg(mu, VAPOUR.hgForward) - hg(mu, VAPOUR.hgBack)) * VAPOUR.hgForwardShare) * 12.566;
    for (let i = 0; i < 128; i++) {
      if (i >= steps || T < VAPOUR.stopLight) break;
      const t = ds * (i + jitter);
      const p: Vec3 = [ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t];
      const dn = density(p, loop); const foldHere = fold, creaseHere = crease, bumpHere = bump;
      if (dn > VAPOUR.emptyBelow) {
        let far = 0;
        const rzs = Math.abs(ray[2]) < 0.2 ? (ray[2] < 0 ? -0.2 : 0.2) : ray[2], sf = VAPOUR.shadeFlat * (C[2] - p[2]) / rzs;
        const ps: Vec3 = [p[0] + ray[0] * sf, p[1] + ray[1] * sf, p[2] + ray[2] * sf]; // the long shade is measured flat along the ray (shadeFlat)
        if (VAPOUR.shadeOne >= 0.5) {
          // through the one body: the way's length to the far side of the mass's own ellipsoid (ruling D182)
          const er = [R[0] * VAPOUR.shadeBody, R[1] * VAPOUR.shadeBody, R[2] * VAPOUR.shadeBody];
          const oe = [(ps[0] - C[0]) / er[0], (ps[1] - C[1]) / er[1], (ps[2] - C[2]) / er[2]], de = [ld[0] / er[0], ld[1] / er[1], ld[2] / er[2]];
          const ea = Math.max(de[0] * de[0] + de[1] * de[1] + de[2] * de[2], 1e-6), eb = oe[0] * de[0] + oe[1] * de[1] + oe[2] * de[2], ec = oe[0] * oe[0] + oe[1] * oe[1] + oe[2] * oe[2] - 1;
          far = Math.max((Math.sqrt(Math.max(eb * eb - ea * ec, 0)) - eb) / ea, 0);
        } else for (const L of scene.lobes) {
          const oc = [ps[0] - L[0], ps[1] - L[1], ps[2] - L[2]], Rk = L[3] * VAPOUR.shrink;
          const b = oc[0] * ld[0] + oc[1] * ld[1] + oc[2] * ld[2], hh = b * b - (oc[0] * oc[0] + oc[1] * oc[1] + oc[2] * oc[2]) + Rk * Rk;
          if (hh > 0) far = Math.max(far, (Math.sqrt(hh) - b) * Math.min(hh / (Rk * Rk * VAPOUR.shadeGraze + 1e-6), 1));
        }
        far = Math.max(far + VAPOUR.shadeRoughM * (bumpHere - 0.5), 0);
        const tauL = far * sigma * VAPOUR.shadeMean * Math.pow(far / VAPOUR.shadeLenM, VAPOUR.shadeBow);
        let tau = 0; const sl = VAPOUR.sunStepM;
        if (tauL < VAPOUR.shadeSkip) {
          for (let j = 0; j < VAPOUR.lightSteps; j++) {
            const r = sl * (j + 0.5) * (1 + 0.5 * j);
            tau += coarse([p[0] + ld[0] * r, p[1] + ld[1] * r, p[2] + ld[2] * r]) * sl * (1 + j);
          }
        } else tau = VAPOUR.shadeSkipDepth;
        tau = tau * sigma * VAPOUR.shadeDepth + VAPOUR.foldShade * foldHere;
        const dl = VAPOUR.deepLight, dr = VAPOUR.deepReach;
        const Tl = Math.exp(-tau) + dl * Math.exp(-tau * dr) + dl * dl * Math.exp(-tau * dr * dr);
        const h = Math.min(Math.max((p[1] - C[1]) / (2 * R[1]) + 0.5, 0), 1);
        const top = smoothstep(VAPOUR.skyFromH, VAPOUR.skyToH, h);
        const reach = Math.max(Tl * (Math.exp(-tauL) + (1 - Math.exp(-tauL)) * VAPOUR.shadeGlow), VAPOUR.sunTop * top);
        const sky = Math.max(Math.pow(Math.min(reach, 1), VAPOUR.skyBow), VAPOUR.skyTop * top);
        const shade = VAPOUR.skyGain * VAPOUR.skyBody * (VAPOUR.skyShade + (1 - VAPOUR.skyShade) * sky) * (1 - kind.darkBase * (1 - h)); const lined = 1 - VAPOUR.creaseDepth * creaseHere;
        const a = 1 - Math.exp(-(dn - VAPOUR.emptyBelow) * sigma * ds);
        for (let c = 0; c < 3; c++) {
          const fill = Lt.zenith[c] * VAPOUR.zenithShare * (0.6 + 0.4 * h) + Lt.horizon[c] * VAPOUR.horizonShare + Lt.seaUp[c] * VAPOUR.seaShare * (1 - h);
          col[c] += T * a * (Lt.sun[c] * reach * (VAPOUR.sunGain * phase + VAPOUR.sunFloor) + fill * shade) * lined * kind.bright * (1 - VAPOUR.coverShade * (1 - T));
        }
        T *= 1 - a;
      }
    }
    return [col[0], col[1], col[2], 1 - T];
  }
  return { density, coarse, march, noise, vel, unit, middle: C, half: R };
}
