// The vapour's density and light in plain numbers: the same sums as the GLSL of ../glass/vapour.ts, line for line,
// on the vapour's own noise. For the tests, which run without a graphics card. No clock, no random call.
import { VAPOUR, kindSet } from './settings';
import { buildVapourNoiseData } from './noise';

export type Vec3 = [number, number, number];
/** The complementary error function by Winitzki's closed form, as the shader's vErfc. */
const erfc = (x: number): number => { const t = x * x; const e = Math.sqrt(Math.max(1 - Math.exp(-t * (1.2732395 + 0.147 * t) / (1 + 0.147 * t)), 0)); return 1 - (x < 0 ? -e : e); };
/** A small light of light() (its nearby: a flash's source): centre and radius in the model's own space, metres, and its linear colour at its own surface. */
export interface ModelNear { centreM: Vec3; radiusM: number; colour: Vec3 }
export interface ModelLight { sun: Vec3; sunDir: Vec3; zenith: Vec3; horizon: Vec3; seaUp: Vec3; /** light()'s nearby lights; left out: none. */ near?: readonly ModelNear[] }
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
  const kind = kindSet(scene.kind); // the kind's whole row, as the uniforms carry it (uVKind, uVGain, uVShade, uVFill, uVLit)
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
    for (const L of scene.lobes) d = smin(d, Math.hypot(p[0] - L[0], p[1] - L[1], p[2] - L[2]) - L[3] * VAPOUR.shrink, scene.lobeK * VAPOUR.hollowJoin);
    return d;
  };
  /** The hollow with its lobes joined wallJoin times rounder, never smaller than the true one: the wall's fade is measured to it. */
  const hollowWall = (p: Vec3, d: number): number => {
    if (!(VAPOUR.wallJoin > 1)) return d;
    let dw = 1e3;
    for (const L of scene.lobes) dw = smin(dw, Math.hypot(p[0] - L[0], p[1] - L[1], p[2] - L[2]) - L[3] * VAPOUR.shrink, scene.lobeK * VAPOUR.wallJoin);
    return Math.min(d, dw);
  };
  const fr = (x: number) => x - Math.floor(x);
  /** The shader's vHash: one number, 0 to 1, of a place on a lattice. */
  const hash2 = (x: number, y: number): number => {
    let a = fr(x * 0.1031), b = fr(y * 0.1031), c = fr(x * 0.1031);
    const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    a += d; b += d; c += d;
    return fr((a + b) * c);
  };
  const mixn = (a: number, b: number, t: number) => a + (b - a) * t;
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
  // The heads travel: the still read's place goes once round a small circle a loop (the shader's vSway).
  const sway = (p0: Vec3): Vec3 => { const th = 2 * Math.PI * ((Number.isNaN(formLoop) ? 0 : formLoop) + ((p0[0] - C[0]) * VAPOUR.formSwayWave[0] + (p0[1] - C[1]) * VAPOUR.formSwayWave[1]) / R[0]); const a = VAPOUR.formSway * R[0]; return [p0[0] + a * Math.cos(th), p0[1] + a * Math.sin(th), p0[2]]; };
  /** The curls: the shader's vWind (the place turned about the middle of its own cell). */
  let wEye = 0, eyeAt = 0; // the eye of the curl at the last place wind() was asked for, and at the last place the density was read at: the shader's vWEye and vEyeAt
  const wind = (p0: Vec3): Vec3 => {
    wEye = 0;
    if (!(VAPOUR.windTurns > 0)) return p0;
    const cm = VAPOUR.windM * R[0];
    const p: Vec3 = [p0[0], p0[1], p0[2]];
    for (const e of VAPOUR.windEyes) { // the eyes, each named by its place on the mass: the place turned round it, the light dipped at it
      const cox = (p0[0] - C[0] - e[0] * R[0]) / cm, coy = (p0[1] - C[1] - e[1] * R[1]) / cm, d2 = (cox * cox + coy * coy) / (e[4] * e[4]);
      const cw = Math.max(1 - d2 / (VAPOUR.windEyeReach * VAPOUR.windEyeReach), 0);
      wEye = Math.max(wEye, e[2] * Math.exp(-Math.min(d2 / (VAPOUR.windEyeR * VAPOUR.windEyeR), 60)));
      const th = VAPOUR.windEyeTurns * 6.2832 * e[3] * cw * cw, sn = Math.sin(th), cs = Math.cos(th);
      p[0] += (cs * cox - sn * coy - cox) * cm; p[1] += (sn * cox + cs * coy - coy) * cm;
    }
    const cgx = (p[0] - C[0]) / cm, cgy = (p[1] - C[1]) / cm, cix = Math.floor(cgx + 0.5), ciy = Math.floor(cgy + 0.5);
    const cox = cgx - cix - (hash2(cix * 1.7 + 3.1, ciy * 1.7 + 3.1) - 0.5) * VAPOUR.windStray, coy = cgy - ciy - (hash2(cix * 2.3 + 7.7, ciy * 2.3 + 7.7) - 0.5) * VAPOUR.windStray;
    const cw = Math.max(1 - (cox * cox + coy * coy) / (VAPOUR.windReach * VAPOUR.windReach), 0);
    const sv0 = hash2(cix * 4.7 + 2.9, ciy * 4.7 + 2.9), sv = mixn(VAPOUR.windSmall, 1, sv0 * sv0);
    const calm = smoothstep(VAPOUR.windCalm[2], VAPOUR.windCalm[3], Math.hypot((p0[0] - C[0]) / R[0] - VAPOUR.windCalm[0], (p0[1] - C[1]) / R[1] - VAPOUR.windCalm[1])); // the lattice's curls die round a named place
    const th = VAPOUR.windTurns * 6.2832 * (hash2(cix * 3.1 + 1.3, ciy * 3.1 + 1.3) > 0.5 ? 1 : -1) * sv * cw * cw * calm;
    const sn = Math.sin(th), cs = Math.cos(th);
    return [p[0] + (cs * cox - sn * coy - cox) * cm, p[1] + (sn * cox + cs * coy - coy) * cm, p[2]];
  };
  const still = (p0: Vec3): number => { const p = sway(p0); const s = VAPOUR.baseScale / VAPOUR.tileM; return noise(p[0] * s + 0.13, p[1] * s + 0.41, p[2] * s + 0.77, 0); };
  const puff = (p0: Vec3): number => { const p = sway(p0); const s = VAPOUR.baseScale / VAPOUR.tileM; return noise(p[0] * s + 0.13, p[1] * s + 0.41, p[2] * s + 0.77, 1); }; // the still read's G: the heads
  // The mass's own form: a few large soft round bodies that go round their circuits (the shader's vFormSet, vForm).
  let formLoop = NaN; let blobs: number[][] = []; let hzS = 0;
  const formSet = (loop: number): void => {
    if (loop === formLoop) return; formLoop = loop; blobs = [];
    for (const [cx, cy, ax, ay, n, turn, rBig, rSmall, bigAt, zAmp] of VAPOUR.formRings) {
      for (let k = 0; k < n; k++) {
        const th = 2 * Math.PI * (k + turn * loop) / n;
        blobs.push([(cx + ax * Math.cos(th)) * R[0], (cy + ay * Math.sin(th)) * R[1], zAmp * Math.sin(2 * th + 1.3) * R[2], R[0] * mixn(rSmall, rBig, 0.5 + 0.5 * Math.cos(th - bigAt))]);
      }
    }
  };
  const head = (pf: number): number => { const t = Math.max(pf - VAPOUR.formHeadFloor, 0); return VAPOUR.formHeadFloor + t * t / Math.max(t + VAPOUR.formHeadRound, 1e-6) - VAPOUR.formHeadAt; }; // a head's height from the puff's value
  const form = (u: Vec3, n0: number, pf: number): number => {
    if (VAPOUR.formRings.length === 0) return 1;
    const mx = u[0] * R[0], my = u[1] * R[1], mz = u[2] * R[2], kj = VAPOUR.formJoin * R[0]; let e = 0, d1 = 1e3, d2 = 1e3, rw = 0;
    for (const b of blobs) { // a sum over the bodies: the join does not hang on their order
      const di = Math.hypot(mx - b[0], my - b[1], (mz - b[2]) * VAPOUR.formFlat) - b[3]; const wi = Math.exp(-Math.min(di / kj, 60)); e += wi; rw += wi * b[3];
      if (di < d1) { d2 = d1; d1 = di; } else if (di < d2) d2 = di;
    }
    let d = -kj * Math.log(Math.max(e, 1e-30));
    if (VAPOUR.formFoot[0] > -1) d = Math.max(d, (VAPOUR.formFoot[0] + (-1.6 - VAPOUR.formFoot[0]) * smoothstep(VAPOUR.formFoot[1], VAPOUR.formFoot[2], u[0]) - u[1]) * R[1]); // the lit side's under side stands off the floor
    const cleft = 1 - VAPOUR.formCleft * (1 - smoothstep(0, VAPOUR.formCleftW * R[0], d2 - d1 + VAPOUR.formCleftBump * R[0] * (n0 - 0.5)));
    const dd = d + VAPOUR.formBump * R[0] * (n0 - 0.5) - VAPOUR.formHead * R[0] * head(pf);
    const core = 1 - smoothstep(-(VAPOUR.formEdge > 0 ? VAPOUR.formEdge * rw / Math.max(e, 1e-30) : VAPOUR.formSoft * R[0]), 0, dd); // formEdge: a body thins at its own edge, over a share of its own radius
    const reach = VAPOUR.formReach * (1 + VAPOUR.formReachRight * smoothstep(-0.3, 0.5, u[0]) + VAPOUR.formReachUp * smoothstep(-0.3, 0.5, u[1]));
    const t = 1 - smoothstep(0, reach * R[0], dd + (1 - VAPOUR.formThinHead) * VAPOUR.formHead * R[0] * head(pf)); const thin = VAPOUR.formThin * (1 - (1 - VAPOUR.formThinUp) * smoothstep(VAPOUR.formThinUpFrom, VAPOUR.formThinUpTo, u[1]) * (1 - smoothstep(VAPOUR.formThinUpRight[0], VAPOUR.formThinUpRight[1], u[0]))) * t * t; // the same body thinning out past its heads
    let bore = 1; // the big hollow: a bore in the form, open toward the eye, its floor round
    if (VAPOUR.formHollow[3] > 0) { const h = VAPOUR.formHollow; bore = 1 - (1 - h[6]) * (1 - smoothstep(1 - h[5], 1, Math.hypot((u[0] - h[0]) * R[0], (u[1] - h[1]) * R[1] / h[4], Math.min((u[2] - h[2]) * R[2], 0)) / (h[3] * R[0]))); }
    const val = (core + (1 - core) * thin) * cleft * bore;
    if (VAPOUR.formHaze[0] > 0) { // the right lobe's even haze: no form of its own; hzS the share by which the place is that haze
      const hz = VAPOUR.formHaze[0] * smoothstep(VAPOUR.formHaze[1], VAPOUR.formHaze[2], u[0]);
      hzS = Math.min(Math.max(2 - val / Math.max(hz, 1e-4), 0), 1);
      return Math.max(VAPOUR.formVeil, Math.max(val, hz));
    }
    hzS = 0;
    return Math.max(VAPOUR.formVeil, val);
  };
  const body = (u: Vec3, n0: number, pf: number): number => {
    const level = VAPOUR.levelMid - VAPOUR.levelSlope * u[0] + VAPOUR.levelBump * (n0 - 0.5);
    const right = 1 + (VAPOUR.rightShare - 1) * smoothstep(VAPOUR.rightFrom, VAPOUR.rightTo, u[0]);
    const b = (1 - smoothstep(level - VAPOUR.levelBand, level + VAPOUR.levelBand, u[1])) * right;
    const veil = VAPOUR.veil * (1 - smoothstep(Math.max(level, VAPOUR.veilFoot), VAPOUR.veilTop, u[1])) * (1 + (right - 1) * VAPOUR.veilRight);
    const deep = VAPOUR.depthOut > 0 ? 1 - smoothstep(VAPOUR.depthIn, VAPOUR.depthOut, Math.abs(u[2]) + VAPOUR.depthBump * (n0 - 0.5) - VAPOUR.depthHead * head(pf)) : 1; // one cloud in depth: its front is its own, not each lobe's bulge
    return Math.min(Math.max(Math.max(b * (VAPOUR.bodyMax + VAPOUR.floorMore * (1 - smoothstep(-0.9, 0.1, u[1]))), veil) * kind.fill * deep, 0), 1) * form(u, n0, pf);
  };
  /** The whole density at a place (object space, metres) at a share of the loop. */
  let fold = 0; // the eaten share at the last place read
  let crease = 0; // the creases at the last place read
  let bump = 0; // the carried read's low part at the last place read
  let ray: Vec3 = [0, 0, -1]; // the ray the march is on (the fine read is taken flat along it)
  let carry: Vec3 = [0, 0, 0]; // how far the flow has brought the body at the last place read
  let wisp = 0; // the fine read's thread at the last place read, before it is evened
  let lit = 0; // the sun's side at the place the march stands on: the share by which the threads even out there (set by the march)
  function density(p: Vec3, loop: number, loopSeconds: number = VAPOUR.loopSeconds): number {
    formSet(loop);
    const d = hollow(p);
    fold = 0; crease = 0; bump = 0; carry = [0, 0, 0]; wisp = 0; eyeAt = 0;
    if (d > 0) return 0;
    const even = VAPOUR.litEven > 0 ? Math.max(lit, VAPOUR.allEven) : VAPOUR.allEven; // at rest: the glass is not going
    const pw = wind(p); eyeAt = wEye; const n0 = still(pw), pf0 = puff(pw);
    const cs = VAPOUR.carryScale / VAPOUR.tileM;
    const bs = VAPOUR.baseScale / VAPOUR.tileM, es = VAPOUR.eddyScale / VAPOUR.tileM;
    const psw = sway(pw);
    const bend = [1, 2, 3].map((c) => VAPOUR.eddyLargeM * (noise(psw[0] * bs + 0.13, psw[1] * bs + 0.41, psw[2] * bs + 0.77, c) - 0.5) + VAPOUR.eddySmallM * (noise(p[0] * es + 0.71, p[1] * es + 0.29, p[2] * es + 0.53, c) - 0.5));
    {
      const cgx = p[0] / VAPOUR.curlM, cgy = p[1] / VAPOUR.curlM, cix = Math.floor(cgx + 0.5), ciy = Math.floor(cgy + 0.5);
      const cn = [1, 2, 3].map((c) => noise(cix * 0.173 + 0.31, ciy * 0.173 + 0.31, 0.61, c));
      const cox = cgx - cix - (cn[1] - 0.5) * VAPOUR.curlStray, coy = cgy - ciy - (cn[2] - 0.5) * VAPOUR.curlStray;
      const cw = Math.max(1 - (cox * cox + coy * coy) / (VAPOUR.curlReach * VAPOUR.curlReach), 0), cth = VAPOUR.curlTurns * 12.566 * (cn[0] - 0.5) * cw * cw;
      bend[0] += (Math.cos(cth) * cox - Math.sin(cth) * coy - cox) * VAPOUR.curlM; bend[1] += (Math.sin(cth) * cox + Math.cos(cth) * coy - coy) * VAPOUR.curlM;
    }
    const f0 = fr(loop * VAPOUR.phaseTurns + VAPOUR.phaseSpread * n0);
    let dn = 0, hzKeep = 0;
    for (let k = 0; k < 2; k++) {
      const fk = fr(f0 + 0.5 * k);
      const q0 = back(p, VAPOUR.windSeconds + (fk - 0.5) * loopSeconds); const q: Vec3 = [q0[0] + bend[0], q0[1] + bend[1], q0[2] + bend[2]];
      const rz = Math.abs(ray[2]) < 0.2 ? (ray[2] < 0 ? -0.2 : 0.2) : ray[2], fl = (C[2] - p[2]) / rz;
      const qc: Vec3 = [q[0] + VAPOUR.carryFlat * ray[0] * fl, q[1] + VAPOUR.carryFlat * ray[1] * fl, q[2] + VAPOUR.carryFlat * ray[2] * fl];
      const carried = (c: number) => noise(qc[0] * cs, qc[1] * cs, qc[2] * cs / VAPOUR.depthStretch, c);
      const bc = VAPOUR.bodyCarry; const cr = carried(0);
      const wf = VAPOUR.windForm; const b = body(unit([p[0] + (q[0] - p[0]) * bc + wf * (pw[0] - p[0]), p[1] + (q[1] - p[1]) * bc + wf * (pw[1] - p[1]), p[2]]), n0 + (cr - n0) * VAPOUR.bumpCarry, pf0);
      const thread = carried(2);
      const thinS = 1 - Math.min(Math.max(b / VAPOUR.soft, 0), 1); const thin = VAPOUR.veilSoft * thinS;
      let eat = smoothstep(VAPOUR.eatLow - thin, VAPOUR.eatHigh + thin, VAPOUR.erodeWisp * carried(1) + VAPOUR.erodeThread * (1 - thread));
      const fs = VAPOUR.fineScale / VAPOUR.tileM;
      const ff = VAPOUR.fineFlat * fl; const qf: Vec3 = [q[0] + ray[0] * ff, q[1] + ray[1] * ff, q[2] + ray[2] * ff];
      const fine = (c: number) => noise(qf[0] * fs + 0.37, qf[1] * fs + 0.11, qf[2] * fs / VAPOUR.fineStretch + 0.59, c);
      const fil0 = smoothstep(VAPOUR.filLow, VAPOUR.filHigh, fine(2));
      let fil = fil0 + (VAPOUR.fineMean - fil0) * VAPOUR.veilEven * thinS;
      const ev = Math.max(even, hzS) * (1 - VAPOUR.formEdgeWisp[0] * smoothstep(VAPOUR.formEdgeWisp[1], VAPOUR.formEdgeWisp[2], thinS) * (1 - hzS)); hzKeep = Math.max(hzKeep, hzS); // the haze is even; a body's thin edge keeps its threads
      if (ev > 0) { eat = mixn(eat, VAPOUR.formGap, ev); fil = mixn(fil, VAPOUR.formMilk, ev); }
      const w = 1 - Math.abs(2 * fk - 1);
      const sc = w * VAPOUR.shadeCarry * VAPOUR.bodyCarry; carry = [carry[0] + sc * (q[0] - p[0]), carry[1] + sc * (q[1] - p[1]), carry[2] + sc * (q[2] - p[2])];
      crease += w * (1 - smoothstep(0, VAPOUR.creaseWide, Math.abs(fine(3) - VAPOUR.creaseAt))) * (1 - thinS); bump += w * cr; wisp += w * mixn(fine(2), thread, VAPOUR.billowWispCarry);
      fold += w * eat * (1 - VAPOUR.threadLift * smoothstep(VAPOUR.threadLow, VAPOUR.threadHigh, thread));
      dn += w * ramp(b) * (1 - VAPOUR.gapDepth * eat * (1 - VAPOUR.coreKeep * b)) * (VAPOUR.haze + VAPOUR.filGain * fil);
    }
    { const evc = Math.max(even, hzKeep); if (evc > 0) crease = mixn(crease, VAPOUR.formCrease, evc); }
    return smoothstep(0, -VAPOUR.wallSoftM, hollowWall(p, d)) * dn;
  }
  /** The body alone, as the six steps toward the light read it. */
  function coarse(p: Vec3): number {
    const d = hollow(p);
    if (d > 0) return 0;
    const pc: Vec3 = [p[0] + carry[0], p[1] + carry[1], p[2] + carry[2]]; const ws = VAPOUR.windShade, pw0 = ws > 0 ? wind(pc) : pc, pcw: Vec3 = [pc[0] + ws * (pw0[0] - pc[0]), pc[1] + ws * (pw0[1] - pc[1]), pc[2] + ws * (pw0[2] - pc[2])], wf = VAPOUR.windForm; const b = body(unit([pc[0] + wf * (pcw[0] - pc[0]), pc[1] + wf * (pcw[1] - pc[1]), pc[2]]), still(pcw), puff(pcw));
    return smoothstep(0, -VAPOUR.wallSoftM, hollowWall(p, d)) * ramp(b) * (1 - VAPOUR.gapDepth * VAPOUR.coarseErode * (1 - VAPOUR.coreKeep * b)) * (VAPOUR.haze + VAPOUR.filGain * VAPOUR.fineMean);
  }
  /** The march: premultiplied colour and cover along one ray (object space; the model stands at rest). */
  function march(ro: Vec3, rd: Vec3, steps: number, jitter: number, loop: number, Lt: ModelLight): [number, number, number, number] {
    const sigma = VAPOUR.sigmaPerM * kind.dense, ds = VAPOUR.marchLenM / steps;
    const col = [0, 0, 0]; let T = 1; { const rl = Math.hypot(rd[0], rd[1], rd[2]) || 1; ray = [rd[0] / rl, rd[1] / rl, rd[2] / rl]; }
    const mu = rd[0] * Lt.sunDir[0] + rd[1] * Lt.sunDir[1] + rd[2] * Lt.sunDir[2];
    const lxy = Math.max(Math.hypot(Lt.sunDir[0], Lt.sunDir[1]), 1e-3), bend = VAPOUR.lightBend;
    const lm: Vec3 = [Lt.sunDir[0] + (Lt.sunDir[0] / lxy - Lt.sunDir[0]) * bend, (Lt.sunDir[1] + (Lt.sunDir[1] / lxy - Lt.sunDir[1]) * bend) * (1 - VAPOUR.lightLevel), Lt.sunDir[2] * (1 - bend)];
    const ll0 = Math.max(Math.hypot(lm[0], lm[1], lm[2]), 1e-6); const lf: Vec3 = [lm[0] / ll0 - kind.lightFront * ray[0], lm[1] / ll0 - kind.lightFront * ray[1], lm[2] / ll0 - kind.lightFront * ray[2]]; // by a share toward the eye
    const ll = Math.max(Math.hypot(lf[0], lf[1], lf[2]), 1e-6); const ld: Vec3 = [lf[0] / ll, lf[1] / ll, lf[2] / ll];
    const phase = (hg(mu, VAPOUR.hgBack) + (hg(mu, VAPOUR.hgForward) - hg(mu, VAPOUR.hgBack)) * VAPOUR.hgForwardShare) * 12.566;
    for (let i = 0; i < 128; i++) {
      if (i >= steps || T < VAPOUR.stopLight) break;
      const t = ds * (i + jitter);
      const p: Vec3 = [ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t];
      const scale = R[0] / VAPOUR.massRefM; // the lengths in metres are fitted at massRefM and go with the handed half width
      /** The way's length from a place toward the light to the far side of the mass's own ellipsoid (ruling D182). */
      const through = (q: Vec3): number => {
        const er = [R[0] * VAPOUR.shadeBody, R[1] * VAPOUR.shadeBody, R[2] * VAPOUR.shadeBody];
        const oe = [(q[0] - C[0]) / er[0], (q[1] - C[1]) / er[1], (q[2] - C[2]) / er[2]], de = [ld[0] / er[0], ld[1] / er[1], ld[2] / er[2]];
        const ea = Math.max(de[0] * de[0] + de[1] * de[1] + de[2] * de[2], 1e-6), eb = oe[0] * de[0] + oe[1] * de[1] + oe[2] * de[2], ec = oe[0] * oe[0] + oe[1] * oe[1] + oe[2] * oe[2] - 1;
        return Math.max((Math.sqrt(Math.max(eb * eb - ea * ec, 0)) - eb) / ea, 0);
      };
      const rz0 = Math.abs(ray[2]) < 0.2 ? (ray[2] < 0 ? -0.2 : 0.2) : ray[2], sf0 = VAPOUR.shadeFlat * (C[2] - p[2]) / rz0;
      const pFlat: Vec3 = [p[0] + ray[0] * sf0, p[1] + ray[1] * sf0, p[2] + ray[2] * sf0]; // the long shade is measured flat along the ray (shadeFlat)
      if (VAPOUR.litEven > 0) { const far0 = through(pFlat); lit = VAPOUR.litEven * Math.exp(-far0 * sigma * VAPOUR.shadeMean * Math.pow(far0 / (VAPOUR.shadeLenM * scale), VAPOUR.shadeBow) * VAPOUR.litReach); }
      const dn = density(p, loop); const foldHere = fold, creaseHere = crease, bumpHere = bump, wispHere = wisp, carryHere = carry, eyeS = eyeAt;
      if (dn > VAPOUR.emptyBelow) {
        let far = 0; const ps = pFlat;
        if (blobs.length > 0 && VAPOUR.shadeForm >= 0.5) { // through the mass's own smooth shape: the ring's bodies without their heads, each a soft round cloud, summed
          const zk = VAPOUR.shadeDeepK, lz = [ld[0], ld[1], ld[2] * zk], ra = Math.sqrt(Math.max(lz[0] * lz[0] + lz[1] * lz[1] + lz[2] * lz[2], 1e-6));
          for (const B of blobs) {
            const oc = [ps[0] - C[0] - B[0], ps[1] - C[1] - B[1], (ps[2] - C[2] - B[2]) * zk], Rk = B[3], sr = Rk * VAPOUR.shadeSoftR;
            const b = (oc[0] * lz[0] + oc[1] * lz[1] + oc[2] * lz[2]) / ra, h2 = Math.max(oc[0] * oc[0] + oc[1] * oc[1] + oc[2] * oc[2] - b * b, 0);
            far += Rk / ra * erfc(b / sr) * Math.exp(-Math.min(h2 / (sr * sr), 60));
          }
        }
        else if (VAPOUR.shadeOne >= 0.5) far = through(ps);
        else for (const L of scene.lobes) {
          const oc = [ps[0] - L[0], ps[1] - L[1], ps[2] - L[2]], Rk = L[3] * VAPOUR.shrink;
          const b = oc[0] * ld[0] + oc[1] * ld[1] + oc[2] * ld[2], hh = b * b - (oc[0] * oc[0] + oc[1] * oc[1] + oc[2] * oc[2]) + Rk * Rk;
          if (hh > 0) far = Math.max(far, (Math.sqrt(hh) - b) * Math.min(hh / (Rk * Rk * VAPOUR.shadeGraze + 1e-6), 1));
        }
        far = Math.max(far + VAPOUR.shadeRoughM * scale * (bumpHere - 0.5), 0);
        // The broad billows: the body lit as a field of round mounds, softly joined, their rims frayed along the fine read.
        let mound = 1, moundSky = 1;
        if (VAPOUR.billowM > 0) {
          const warp = VAPOUR.billowWarp * (bumpHere - 0.5);
          const ll2 = Math.hypot(ld[0], ld[1], 1e-4), lx = ld[0] / ll2, ly = ld[1] / ll2;
          let ws = 0, sd = 0, su = 0, hi = 0, sp = 0;
          // The mounds drift and re-form: two reads of the field, each moved along MOTION 2.4's stream (rising in the
          // middle, sinking along the walls) by its own phase of the loop, joined so the loop closes; as the shader.
          const rise = VAPOUR.billowRise * scale * Math.cos(3.14159 * Math.min(Math.max((ps[0] + carryHere[0] - C[0]) / R[0], -1), 1)) * VAPOUR.loopSeconds;
          for (let k = 0; k <= 1; k++) {
          const fk = fr(loop + 0.5 * k), wk = 1 - Math.abs(2 * fk - 1);
          const bgx = (ps[0] + carryHere[0]) / (VAPOUR.billowM * scale) + warp, bgy = (ps[1] + carryHere[1] - rise * (fk - 0.5)) / (VAPOUR.billowM * scale) + warp;
          const bix = Math.floor(bgx - 0.5), biy = Math.floor(bgy - 0.5);
          for (let j = 0; j <= 1; j++) for (let i2 = 0; i2 <= 1; i2++) {
            const cx = bix + i2, cy = biy + j;
            const mx = cx + 0.5 + (hash2(cx * 1.7 + 3.1, cy * 1.7 + 3.1) - 0.5) * VAPOUR.billowStray, my = cy + 0.5 + (hash2(cx * 2.3 + 7.7, cy * 2.3 + 7.7) - 0.5) * VAPOUR.billowStray;
            const sz = mixn(VAPOUR.billowSmall, 1, hash2(cx * 3.1 + 1.3, cy * 3.1 + 1.3));
            const dvx = (bgx - mx) / (sz * VAPOUR.billowR), dvy = (bgy - my) / (sz * VAPOUR.billowR);
            const z = sz * Math.sqrt(Math.max(1 - dvx * dvx - dvy * dvy, 0)), w = wk * Math.exp(VAPOUR.billowSoft * z) * (1 - smoothstep(VAPOUR.billowWinFrom, 1, Math.abs(bgx - cx - 0.5))) * (1 - smoothstep(VAPOUR.billowWinFrom, 1, Math.abs(bgy - cy - 0.5))); // a cell counts nothing where it leaves the four nearest, as the shader
            ws += w; sd += w * Math.min(Math.max(dvx * lx + dvy * ly, -1), 1); su += w * Math.min(Math.max(dvy, -1), 1); hi += w * z;
            // The threads wound round each curl, as the shader winds them.
            const rr = Math.sqrt(dvx * dvx + dvy * dvy + 1e-8), ang = Math.abs(dvx) + Math.abs(dvy) > 1e-9 ? Math.atan2(dvy, dvx) : 0;
            sp += w * Math.cos(VAPOUR.billowArms * ang + (VAPOUR.billowWind * rr + 6.2832 * VAPOUR.billowSpin * loop) * (hash2(cx * 4.7 + 2.9, cy * 4.7 + 2.9) > 0.5 ? 1 : -1) + 6.2832 * hash2(cx * 5.3 + 0.7, cy * 5.3 + 0.7)) * smoothstep(0, VAPOUR.billowThreadIn, rr);
          }
          }
          const fray = VAPOUR.billowWisp * (wispHere - 0.5) + VAPOUR.billowThread * sp / ws;
          const seam = 1 - VAPOUR.billowCrease * (1 - smoothstep(0, VAPOUR.billowCreaseW, hi / ws + VAPOUR.billowWispSeam * fray));
          far = Math.max(far - VAPOUR.billowFarM * scale * sd / ws, 0);
          mound = mixn(VAPOUR.billowDark, 1, smoothstep(-VAPOUR.billowWrap, VAPOUR.billowFull, sd / ws + fray)) * seam;
          moundSky = mixn(VAPOUR.billowSkyDark, VAPOUR.billowSkyLit, smoothstep(-VAPOUR.billowWrap, VAPOUR.billowFull, su / ws * smoothstep(0, VAPOUR.billowSeamSoft, hi / ws) + fray)) * seam;
        }
        const tauL = far * sigma * VAPOUR.shadeMean * Math.pow(far / (VAPOUR.shadeLenM * scale), VAPOUR.shadeBow);
        let tau = 0; const sl = VAPOUR.sunStepM;
        if (tauL < VAPOUR.shadeSkip) {
          // The light by the sample's own density: the six steps where the body stands, one long step in the thin part.
          const wb = VAPOUR.lightBodyTo > 0 ? smoothstep(VAPOUR.lightBodyFrom, VAPOUR.lightBodyTo, dn) : 1;
          if (wb > 0) {
            let six = 0;
            for (let j = 0; j < VAPOUR.lightSteps; j++) {
              const r = sl * (j + 0.5) * (1 + 0.5 * j);
              six += coarse([p[0] + ld[0] * r, p[1] + ld[1] * r, p[2] + ld[2] * r]) * sl * (1 + j) * (j >= VAPOUR.shadeNearAt && j < VAPOUR.shadeNearAt + 2 ? 1 + VAPOUR.shadeNear : 1);
            }
            tau = wb * six;
          }
          if (wb < 1) { const r = VAPOUR.lightOneAtM; tau += (1 - wb) * coarse([p[0] + ld[0] * r, p[1] + ld[1] * r, p[2] + ld[2] * r]) * VAPOUR.lightOneLenM; }
        } else tau = VAPOUR.shadeSkipDepth;
        // The sky's light in the shade is cut by the cover a little way above the place.
        let cutUp = 1;
        if (VAPOUR.skyCover > 0 && tauL > VAPOUR.skyCutFrom) {
          const up = density([p[0], p[1] + VAPOUR.skyUpM, p[2]], loop); carry = carryHere;
          cutUp = mixn(1, VAPOUR.skyOpen * Math.exp(-VAPOUR.skyCover * up), smoothstep(VAPOUR.skyCutFrom, VAPOUR.skyCutTo, tauL));
        }
        tau = tau * sigma * kind.shadeDepth + VAPOUR.foldShade * foldHere;
        const dl = VAPOUR.deepLight, dr = VAPOUR.deepReach;
        const Tl = Math.exp(-tau) + dl * Math.exp(-tau * dr) + dl * dl * Math.exp(-tau * dr * dr);
        const h = Math.min(Math.max((p[1] - C[1]) / (2 * R[1]) + 0.5, 0), 1);
        const top = smoothstep(VAPOUR.skyFromH, VAPOUR.skyToH, h);
        const farShade = Math.pow(1 - Math.exp(-tauL), VAPOUR.skyFarBow); // the long shadow's share here
        const glow = (VAPOUR.skyCover > 0 ? Math.min(VAPOUR.shadeGlow * cutUp, 1) : VAPOUR.shadeGlow) * (VAPOUR.glowFarM > 0 ? Math.exp(-far / (VAPOUR.glowFarM * scale)) : 1); // the glow falls off away from the sun
        const reach = Math.max(Tl * (Math.exp(-tauL) + (1 - Math.exp(-tauL)) * glow), VAPOUR.sunTop * top) * (1 - VAPOUR.sunFarCut * farShade); // the sun's tail in the far shade
        const sky = Math.max(Math.pow(Math.min(reach, 1), VAPOUR.skyBow), VAPOUR.skyTop * top, VAPOUR.skyFar * Math.pow(1 - Math.exp(-tauL), VAPOUR.skyFarBow)); // the blue goes with the shade
        const skyLow = kind.skyShade * (VAPOUR.skyCover > 0 ? cutUp : 1);
        const shade = kind.skyGain * VAPOUR.skyBody * (skyLow + (1 - skyLow) * sky) * (1 - kind.darkBase * (1 - h));
        // The mounds shade every light on the body: by the sun's side where the long shade has not reached, by the upper side where it has.
        // A mound's shaded side is lit by the mass round it: the sun's own light is put back by the share taken away.
        const mm = VAPOUR.billowM > 0 ? mixn(moundSky, mound, Math.exp(-tauL)) : 1, creased = (1 - VAPOUR.creaseDepth * creaseHere) * (1 - VAPOUR.windEye * eyeS); // the creases, and the eye of a curl: shade, not a hole
        const bounce = Math.pow(Math.max(Math.min(reach, 1), 1e-6), VAPOUR.billowBounceBow);
        const a = 1 - Math.exp(-(dn - VAPOUR.emptyBelow) * sigma * ds);
        // light()'s nearby lights at this place, as the shader reads them: a side less its opposite on three axes is the
        // light times the way to it, by channel; its length is the light whole, and the body shades it on the way it
        // comes from by nearSteps steps of the still body. None where the kind takes none or light() holds none.
        const nearL: Vec3 = [0, 0, 0];
        if (kind.near > 0 && Lt.near && Lt.near.length > 0) {
          const g: Vec3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; // by channel: the light times the unit way to it
          for (const one of Lt.near) {
            const to: Vec3 = [one.centreM[0] - p[0], one.centreM[1] - p[1], one.centreM[2] - p[2]];
            const len = Math.hypot(to[0], to[1], to[2]), d = Math.max(len, one.radiusM), w = one.radiusM * one.radiusM / Math.max(d * d, 1e-8);
            if (len > 1e-9) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) g[c][k] += one.colour[c] * w * to[k] / len;
          }
          const Ln: Vec3 = [Math.hypot(g[0][0], g[0][1], g[0][2]), Math.hypot(g[1][0], g[1][1], g[1][2]), Math.hypot(g[2][0], g[2][1], g[2][2])];
          if (Ln[0] + Ln[1] + Ln[2] > 1e-7) {
            const way: Vec3 = [g[0][0] + g[1][0] + g[2][0], g[0][1] + g[1][1] + g[2][1], g[0][2] + g[1][2] + g[2][2]];
            const wl = Math.max(Math.hypot(way[0], way[1], way[2]), 1e-9), sn = VAPOUR.sunStepM; let tn = 0;
            const gw: Vec3 = [way[0] / wl, way[1] / wl, way[2] / wl];
            // How far the light is: read again one step to the side, on the face turned to the light and on the face
            // turned back along the step; the first over the second is the way's length over the step.
            const ref: Vec3 = Math.abs(gw[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
            const cr: Vec3 = [gw[1] * ref[2] - gw[2] * ref[1], gw[2] * ref[0] - gw[0] * ref[2], gw[0] * ref[1] - gw[1] * ref[0]];
            const cl = Math.max(Math.hypot(cr[0], cr[1], cr[2]), 1e-9), gt: Vec3 = [cr[0] / cl, cr[1] / cl, cr[2] / cl];
            const p2: Vec3 = [p[0] + gt[0] * sn, p[1] + gt[1] * sn, p[2] + gt[2] * sn];
            let nA = 0, nB = 0;
            for (const one of Lt.near) {
              const to: Vec3 = [one.centreM[0] - p2[0], one.centreM[1] - p2[1], one.centreM[2] - p2[2]];
              const len = Math.hypot(to[0], to[1], to[2]), d = Math.max(len, one.radiusM);
              if (!(len > 1e-9)) continue;
              const lv = (one.colour[0] + one.colour[1] + one.colour[2]) * (one.radiusM * one.radiusM / Math.max(d * d, 1e-8));
              nA += lv * Math.max((gw[0] * to[0] + gw[1] * to[1] + gw[2] * to[2]) / len, 0); nB += lv * Math.max(-(gt[0] * to[0] + gt[1] * to[1] + gt[2] * to[2]) / len, 0);
            }
            const far = Math.min(sn * nA / Math.max(nB, 1e-9), VAPOUR.nearReachM * scale), sf = far / VAPOUR.nearSteps;
            for (let j = 0; j < VAPOUR.nearSteps; j++) { const r = sf * (j + 0.5); tn += coarse([p[0] + gw[0] * r, p[1] + gw[1] * r, p[2] + gw[2] * r]) * sf; }
            const fo = far / R[0], fh = fo / VAPOUR.nearHeart[1], fw = fo / VAPOUR.nearHalo[1]; // the burst's heart and its halo: two bells round the light's own place
            const through = kind.near * Math.exp(-tn * sigma * VAPOUR.nearShade) * (1 + VAPOUR.nearHeart[0] * Math.exp(-fh * fh) + VAPOUR.nearHalo[0] * Math.exp(-fw * fw));
            for (let c = 0; c < 3; c++) nearL[c] = Ln[c] * through;
          }
        }
        for (let c = 0; c < 3; c++) {
          const fill = Lt.zenith[c] * kind.zenithShare * (0.6 + 0.4 * h) * (1 + VAPOUR.zenithFar * farShade) + Lt.horizon[c] * kind.horizonShare + Lt.seaUp[c] * kind.seaShare * (1 - h);
          col[c] += T * a * ((Lt.sun[c] * reach * (kind.sunGain * phase + kind.sunFloor) + fill * shade) * mm + Math.max(1 - mm, 0) * VAPOUR.billowBounce * (Lt.sun[c] * (kind.sunGain * phase + kind.sunFloor) * bounce + fill * shade) + nearL[c]) * creased * kind.bright * (1 - VAPOUR.coverShade * (1 - T));
        }
        T *= 1 - a;
      }
    }
    const Tc = Math.max(T - VAPOUR.stopLight, 0) / (1 - VAPOUR.stopLight); // the cover counted from the stop: nothing passes a body the march stopped in
    return [col[0], col[1], col[2], 1 - Tc];
  }
  /** The eye of the curl at a place (0 to 1): the shader's vWEye after vWind. */
  const curlEye = (p: Vec3): number => { wind(p); return wEye; };
  return { density, coarse, march, noise, vel, unit, curlEye, middle: C, half: R };
}
