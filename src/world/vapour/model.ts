// The vapour's density and light in plain numbers: the same sums as the GLSL of ../glass/vapour.ts, line for line,
// on the vapour's own noise. For the tests, which run without a graphics card. No clock, no random call.
import { VAPOUR, kindSet, vapourFace } from './settings';
import { buildVapourNoiseData } from './noise';

export type Vec3 = [number, number, number];
/** The complementary error function by Winitzki's closed form, as the shader's vErfc. */
const erfc = (x: number): number => { const t = x * x; const e = Math.sqrt(Math.max(1 - Math.exp(-t * (1.2732395 + 0.147 * t) / (1 + 0.147 * t)), 0)); return 1 - (x < 0 ? -e : e); };
/** A small light of light() (its nearby: a flash's source): centre and radius in the model's own space, metres, and its linear colour at its own surface. */
export interface ModelNear { centreM: Vec3; radiusM: number; colour: Vec3 }
export interface ModelLight { sun: Vec3; sunDir: Vec3; zenith: Vec3; horizon: Vec3; seaUp: Vec3; /** light()'s nearby lights; left out: none. */ near?: readonly ModelNear[]; /** The sky's own light behind the body (the soft panorama on the eye's line), for a kind's air; left out: none. */ behind?: Vec3 }
export interface ModelScene {
  seed: number;
  /** Fitted lobes, object space: x, y, z of the centre and the radius, metres. */
  lobes: readonly (readonly number[])[];
  lobeK: number;
  widthM: number; lowM: number; heightM: number;
  kind?: string;
  /** A body's own tile of the read (./body.ts: the row's `tile`), metres; left out: VAPOUR.tileM. */
  tileM?: number;
  /** How far the march's frame has travelled against the body (./body.ts, bodyTravel), metres: the mass's box stands there, as the masses handed do. A body handed one travels: its heads have no round of their own (uVTravel, ../glass/vapour.ts vSway). */
  travelM?: number;
}

const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const hg = (mu: number, g: number) => (1 - g * g) / (12.566 * Math.pow(Math.max(1 + g * g - 2 * g * mu, 1e-6), 1.5));

export function makeVapourModel(scene: ModelScene) {
  const size = VAPOUR.noise.size;
  const data = buildVapourNoiseData(scene.seed, size);
  const rightOf = (scene.kind ?? '') in VAPOUR.bodies ? VAPOUR.rightBody : [VAPOUR.rightShare, VAPOUR.rightFrom, VAPOUR.rightTo]; // the right's fall: the glass's cloud's own; a body of the vapour's own drawer keeps its own
  const kind = kindSet(scene.kind); // the kind's whole row, as the uniforms carry it (uVKind, uVGain, uVShade, uVFill, uVLit)
  const W = scene.widthM, H = scene.heightM;
  const tileM = scene.tileM ?? VAPOUR.tileM;
  const C: Vec3 = [VAPOUR.massMid[0] * W + (scene.travelM ?? 0), scene.lowM + VAPOUR.massMid[1] * H, VAPOUR.massMid[2] * W];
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
  const sway = (p0: Vec3): Vec3 => { const th = 2 * Math.PI * ((Number.isNaN(formLoop) ? 0 : formLoop) + ((p0[0] - C[0]) * VAPOUR.formSwayWave[0] + (p0[1] - C[1]) * VAPOUR.formSwayWave[1]) / R[0]); const a = scene.travelM === undefined ? VAPOUR.formSway * R[0] : 0; return [p0[0] + a * Math.cos(th), p0[1] + a * Math.sin(th), p0[2]]; };
  /** The curls: the shader's vWind (the place turned about the middle of its own cell). */
  const wind = (p0: Vec3): Vec3 => {
    if (!(VAPOUR.windTurns > 0)) return p0;
    const cm = VAPOUR.windM * R[0];
    const p: Vec3 = [p0[0], p0[1], p0[2]];
    const cgx = (p[0] - C[0]) / cm, cgy = (p[1] - C[1]) / cm, cix = Math.floor(cgx + 0.5), ciy = Math.floor(cgy + 0.5);
    const cox = cgx - cix - (hash2(cix * 1.7 + 3.1, ciy * 1.7 + 3.1) - 0.5) * VAPOUR.windStray, coy = cgy - ciy - (hash2(cix * 2.3 + 7.7, ciy * 2.3 + 7.7) - 0.5) * VAPOUR.windStray;
    const cw = Math.max(1 - (cox * cox + coy * coy) / (VAPOUR.windReach * VAPOUR.windReach), 0);
    const sv0 = hash2(cix * 4.7 + 2.9, ciy * 4.7 + 2.9), sv = mixn(VAPOUR.windSmall, 1, sv0 * sv0);
    const calm = smoothstep(VAPOUR.windCalm[2], VAPOUR.windCalm[3], Math.hypot((p0[0] - C[0]) / R[0] - VAPOUR.windCalm[0], (p0[1] - C[1]) / R[1] - VAPOUR.windCalm[1])); // the lattice's curls die round a named place
    const th = VAPOUR.windTurns * 6.2832 * (hash2(cix * 3.1 + 1.3, ciy * 3.1 + 1.3) > 0.5 ? 1 : -1) * sv * cw * cw * calm;
    const sn = Math.sin(th), cs = Math.cos(th);
    return [p[0] + (cs * cox - sn * coy - cox) * cm, p[1] + (sn * cox + cs * coy - coy) * cm, p[2]];
  };
  const still = (p0: Vec3): number => { const p = sway(p0); const s = VAPOUR.baseScale / tileM; return noise(p[0] * s + 0.13, p[1] * s + 0.41, p[2] * s + 0.77, 0); };
  const puff = (p0: Vec3): number => { const p = sway(p0); const s = VAPOUR.baseScale / tileM; return noise(p[0] * s + 0.13, p[1] * s + 0.41, p[2] * s + 0.77, 1); }; // the still read's G: the heads
  // The mass's own form: a few large soft round bodies that go round their circuits (the shader's vFormSet, vForm).
  // A travelling body's form stands at its half loop, as the text's (it opened a dip in the bank's chain as it went round).
  let formLoop = NaN; let blobs: number[][] = []; let hzS = 0;
  const formSet = (loop: number): void => {
    if (loop === formLoop) return; formLoop = loop; blobs = [];
    for (const [cx, cy, ax, ay, n, turn, rBig, rSmall, bigAt, zAmp] of VAPOUR.formRings) {
      for (let k = 0; k < n; k++) {
        const th = 2 * Math.PI * (k + turn * (scene.travelM === undefined ? loop : 0.5)) / n;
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
    const cleft = 1 - VAPOUR.formCleft * (1 - smoothstep(0, VAPOUR.formCleftW * R[0], d2 - d1 + VAPOUR.formCleftBump * R[0] * (n0 - 0.5)));
    const dd = d + VAPOUR.formBump * R[0] * (n0 - 0.5) - VAPOUR.formHead * R[0] * head(pf);
    const core = 1 - smoothstep(-(VAPOUR.formEdge > 0 ? VAPOUR.formEdge * rw / Math.max(e, 1e-30) : VAPOUR.formSoft * R[0]), 0, dd); // formEdge: a body thins at its own edge, over a share of its own radius
    const reach = VAPOUR.formReach * (1 + VAPOUR.formReachRight * smoothstep(-0.3, 0.5, u[0]) + VAPOUR.formReachUp * smoothstep(-0.3, 0.5, u[1]));
    const t = 1 - smoothstep(0, reach * R[0], dd + (1 - VAPOUR.formThinHead) * VAPOUR.formHead * R[0] * head(pf)); const thin = VAPOUR.formThin * (1 - (1 - VAPOUR.formThinUp) * smoothstep(VAPOUR.formThinUpFrom, VAPOUR.formThinUpTo, u[1]) * (1 - smoothstep(VAPOUR.formThinUpRight[0], VAPOUR.formThinUpRight[1], u[0]))) * t * t; // the same body thinning out past its heads
    let bore = 1; // the big hollow: a bore in the form, open toward the eye, its floor round
    if (VAPOUR.formHollow[3] > 0) { const h = VAPOUR.formHollow; bore = 1 - (1 - h[6]) * (1 - smoothstep(1 - h[5], 1, Math.hypot((u[0] - h[0]) * R[0], (u[1] - h[1]) * R[1] / h[4], Math.min((u[2] - h[2]) * R[2], 0)) / (h[3] * R[0]))); }
    const val = (core + (1 - core) * thin) * cleft * bore * (1 - kind.clear * smoothstep(VAPOUR.clearWay[0], VAPOUR.clearWay[1], u[0] + VAPOUR.clearWay[2] * u[1] + VAPOUR.clearWay[3] * (n0 - 0.5)));
    if (VAPOUR.formHaze[0] > 0) { // the right lobe's even haze: no form of its own; hzS the share by which the place is that haze
      const hz = VAPOUR.formHaze[0] * kind.haze * smoothstep(VAPOUR.formHaze[1], VAPOUR.formHaze[2], u[0]);
      hzS = Math.min(Math.max(2 - val / Math.max(hz, 1e-4), 0), 1);
      return Math.max(VAPOUR.formVeil, Math.max(val, hz));
    }
    hzS = 0;
    return Math.max(VAPOUR.formVeil, val);
  };
  let face = 0; // the face's widening for the march's own step count (vapourFace): set by the march, 0 at capture's count
  const body = (u: Vec3, n0: number, pf: number): number => {
    const level = VAPOUR.levelMid - VAPOUR.levelSlope * u[0] + VAPOUR.levelBump * (n0 - 0.5);
    const yl = u[1] + kind.low; // a kind's own drop of the level and of the veils over it (settings.ts, low)
    const right = 1 + (rightOf[0] - 1) * smoothstep(rightOf[1], rightOf[2], u[0]);
    const b = (1 - smoothstep(level - VAPOUR.levelBand, level + VAPOUR.levelBand, yl)) * right;
    const veil = VAPOUR.veil * (1 - smoothstep(Math.max(level, VAPOUR.veilFoot), VAPOUR.veilTop, yl)) * (1 + (right - 1) * VAPOUR.veilRight);
    const deep = VAPOUR.depthOut > 0 ? 1 - smoothstep(VAPOUR.depthIn - face, VAPOUR.depthOut + face, Math.abs(u[2]) + VAPOUR.depthBump * (n0 - 0.5) - VAPOUR.depthHead * head(pf)) : 1; // one cloud in depth: its front is its own, not each lobe's bulge
    return Math.min(Math.max(Math.max(b * (VAPOUR.bodyMax + VAPOUR.floorMore * (1 - smoothstep(-0.9, 0.1, u[1]))), veil) * kind.fill * deep, 0), 1) * form(u, n0, pf);
  };
  /** The whole density at a place (object space, metres) at a share of the loop. */
  let fold = 0; // the eaten share at the last place read
  let crease = 0; // the creases at the last place read
  let bump = 0; // the carried read's low part at the last place read
  let ray: Vec3 = [0, 0, -1]; // the ray the march is on (the fine read is taken flat along it)
  let carry: Vec3 = [0, 0, 0]; // how far the flow has brought the body at the last place read
  let sunWay: Vec3 = [0, 0, 0]; // the way to the light the march shades by (set by the march; none before it, so no slope)
  let slope = 0; // how much the carried read's low part rises toward the light at the last place read
  let lit = 0; // the sun's side at the place the march stands on: the share by which the threads even out there (set by the march)
  function density(p: Vec3, loop: number, loopSeconds: number = VAPOUR.loopSeconds): number {
    formSet(loop);
    const d = hollow(p);
    fold = 0; crease = 0; bump = 0; carry = [0, 0, 0]; slope = 0;
    if (d > 0) return 0;
    const even = Math.max(VAPOUR.litEven > 0 ? Math.max(lit, VAPOUR.allEven) : VAPOUR.allEven, kind.milk); // at rest: the glass is not going; a kind's own milk
    const pw = wind(p); const n0 = still(pw), pf0 = puff(pw);
    const cs = VAPOUR.carryScale / tileM;
    const bs = VAPOUR.baseScale / tileM, es = VAPOUR.eddyScale / tileM;
    const psw = sway(pw);
    const bend = [1, 2, 3].map((c) => VAPOUR.eddyLargeM * (noise(psw[0] * bs + 0.13, psw[1] * bs + 0.41, psw[2] * bs + 0.77, c) - 0.5) + VAPOUR.eddySmallM * (noise(p[0] * es + 0.71, p[1] * es + 0.29, p[2] * es + 0.53, c) - 0.5));
    const f0 = fr(loop * VAPOUR.phaseTurns + VAPOUR.phaseSpread * n0);
    let dn = 0, hzKeep = 0;
    for (let k = 0; k < 2; k++) {
      const fk = fr(f0 + 0.5 * k);
      const q0 = back(pw, VAPOUR.windSeconds + (fk - 0.5) * loopSeconds); const q: Vec3 = [q0[0] + bend[0], q0[1] + bend[1], q0[2] + bend[2]];
      const rz = Math.abs(ray[2]) < 0.2 ? (ray[2] < 0 ? -0.2 : 0.2) : ray[2], fl = (C[2] - p[2]) / rz;
      const qc: Vec3 = [q[0] + VAPOUR.carryFlat * ray[0] * fl, q[1] + VAPOUR.carryFlat * ray[1] * fl, q[2] + VAPOUR.carryFlat * ray[2] * fl];
      const carried = (c: number) => noise(qc[0] * cs, qc[1] * cs, qc[2] * cs / VAPOUR.depthStretch, c);
      const bc = VAPOUR.bodyCarry; const cr = carried(0);
      const sm = VAPOUR.slopeShadeM * R[0] / VAPOUR.massRefM; // the same read a short way toward the light, less the read here
      const crSun = noise((qc[0] + sunWay[0] * sm) * cs, (qc[1] + sunWay[1] * sm) * cs, (qc[2] + sunWay[2] * sm) * cs / VAPOUR.depthStretch, 0);
      const wf = VAPOUR.windForm; const b = body(unit([p[0] + (q[0] - p[0]) * bc + wf * (pw[0] - p[0]), p[1] + (q[1] - p[1]) * bc + wf * (pw[1] - p[1]), p[2]]), n0 + (cr - n0) * VAPOUR.bumpCarry, pf0);
      const thread = carried(2);
      const thinS = 1 - Math.min(Math.max(b / VAPOUR.soft, 0), 1);
      let eat = smoothstep(VAPOUR.eatLow, VAPOUR.eatHigh, VAPOUR.erodeWisp * carried(1) + VAPOUR.erodeThread * (1 - thread));
      const fs = VAPOUR.fineScale / tileM;
      const ff = VAPOUR.fineFlat * fl; const qf: Vec3 = [q[0] + ray[0] * ff, q[1] + ray[1] * ff, q[2] + ray[2] * ff];
      const fine = (c: number) => noise(qf[0] * fs + 0.37, qf[1] * fs + 0.11, qf[2] * fs / VAPOUR.fineStretch + 0.59, c);
      const fil0 = smoothstep(VAPOUR.filLow, VAPOUR.filHigh, fine(2));
      let fil = fil0;
      const ev = Math.max(Math.max(even, hzS) * (1 - VAPOUR.formEdgeWisp[0] * smoothstep(VAPOUR.formEdgeWisp[1], VAPOUR.formEdgeWisp[2], thinS) * (1 - hzS)), kind.milk); hzKeep = Math.max(hzKeep, hzS); // the haze is even; a body's thin edge keeps its threads
      if (ev > 0) { eat = mixn(eat, VAPOUR.formGap, ev); fil = mixn(fil, VAPOUR.formMilk, ev); }
      const w = 1 - Math.abs(2 * fk - 1);
      const sc = w * VAPOUR.shadeCarry * VAPOUR.bodyCarry; carry = [carry[0] + sc * (q[0] - p[0]), carry[1] + sc * (q[1] - p[1]), carry[2] + sc * (q[2] - p[2])];
      crease += w * (1 - smoothstep(0, VAPOUR.creaseWide, Math.abs(fine(3) - VAPOUR.creaseAt))) * (1 - thinS); bump += w * cr;
      fold += w * eat; slope += w * (crSun - cr);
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
    face = vapourFace(steps);
    const col = [0, 0, 0]; let T = 1; { const rl = Math.hypot(rd[0], rd[1], rd[2]) || 1; ray = [rd[0] / rl, rd[1] / rl, rd[2] / rl]; }
    const mu = rd[0] * Lt.sunDir[0] + rd[1] * Lt.sunDir[1] + rd[2] * Lt.sunDir[2];
    const lxy = Math.max(Math.hypot(Lt.sunDir[0], Lt.sunDir[1]), 1e-3), bend = VAPOUR.lightBend;
    const lm: Vec3 = [Lt.sunDir[0] + (Lt.sunDir[0] / lxy - Lt.sunDir[0]) * bend, (Lt.sunDir[1] + (Lt.sunDir[1] / lxy - Lt.sunDir[1]) * bend) * (1 - VAPOUR.lightLevel), Lt.sunDir[2] * (1 - bend)];
    const ll0 = Math.max(Math.hypot(lm[0], lm[1], lm[2]), 1e-6); const lf: Vec3 = [lm[0] / ll0 - kind.lightFront * ray[0], lm[1] / ll0 - kind.lightFront * ray[1], lm[2] / ll0 - kind.lightFront * ray[2]]; // by a share toward the eye
    const ll = Math.max(Math.hypot(lf[0], lf[1], lf[2]), 1e-6); const ld: Vec3 = [lf[0] / ll, lf[1] / ll, lf[2] / ll]; sunWay = ld;
    const phase = Math.min((hg(mu, VAPOUR.hgBack) + (hg(mu, VAPOUR.hgForward) - hg(mu, VAPOUR.hgBack)) * VAPOUR.hgForwardShare) * 12.566, VAPOUR.phaseTop);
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
      const dn = density(p, loop); const foldHere = fold, creaseHere = crease, bumpHere = bump, carryHere = carry, slopeHere = slope;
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
        { const tauB = tau * sigma * kind.shadeDepth + VAPOUR.foldShade * foldHere; tau = Math.max(tauB + kind.slope * slopeHere, VAPOUR.slopeFloor * tauB); }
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
        const creased = 1 - VAPOUR.creaseDepth * creaseHere; // the creases
        const a = 1 - Math.exp(-(dn - VAPOUR.emptyBelow) * sigma * ds);
        // The scene's small lights at this place, as the shader reads them in one loop (lightNearWay of the light's
        // text): the lights whole with no cosine, and, each counted by its own strength here, the way they come from
        // and how far off they stand. The body shades them on that way by nearSteps steps of the still body. None
        // where the kind takes none or the scene holds none.
        const nearL: Vec3 = [0, 0, 0];
        if (kind.near > 0 && Lt.near && Lt.near.length > 0) {
          const Ln: Vec3 = [0, 0, 0], dir: Vec3 = [0, 0, 0]; let inv = 0, all = 0;
          for (const one of Lt.near) {
            const to: Vec3 = [one.centreM[0] - p[0], one.centreM[1] - p[1], one.centreM[2] - p[2]];
            const len = Math.hypot(to[0], to[1], to[2]), d = Math.max(len, one.radiusM), w = one.radiusM * one.radiusM / Math.max(d * d, 1e-8);
            const k = (one.colour[0] + one.colour[1] + one.colour[2]) * w, unit: Vec3 = len > 1e-9 ? [to[0] / len, to[1] / len, to[2] / len] : [0, 1, 0];
            for (let c = 0; c < 3; c++) { Ln[c] += one.colour[c] * w; dir[c] += unit[c] * k; }
            inv += k / Math.max(len, 1e-6); all += k;
          }
          if (Ln[0] + Ln[1] + Ln[2] > 1e-7) {
            const wl = Math.hypot(dir[0], dir[1], dir[2]), gw: Vec3 = wl > 1e-9 ? [dir[0] / wl, dir[1] / wl, dir[2] / wl] : [0, 1, 0]; let tn = 0;
            const far = Math.min(all / Math.max(inv, 1e-9), VAPOUR.nearReachM * scale), sf = far / VAPOUR.nearSteps;
            for (let j = 0; j < VAPOUR.nearSteps; j++) { const r = sf * (j + 0.5); tn += coarse([p[0] + gw[0] * r, p[1] + gw[1] * r, p[2] + gw[2] * r]) * sf; }
            const fo = far / R[0], fh = fo / VAPOUR.nearHeart[1], fw = fo / VAPOUR.nearHalo[1]; // the burst's heart and its halo: two bells round the light's own place
            const through = kind.near * Math.exp(-tn * sigma * VAPOUR.nearShade) * (1 + VAPOUR.nearHeart[0] * Math.exp(-fh * fh) + VAPOUR.nearHalo[0] * Math.exp(-fw * fw));
            for (let c = 0; c < 3; c++) nearL[c] = Ln[c] * through;
          }
        }
        for (let c = 0; c < 3; c++) {
          const fill = Lt.zenith[c] * kind.zenithShare * (0.6 + 0.4 * h) * (1 + VAPOUR.zenithFar * farShade) + Lt.horizon[c] * kind.horizonShare + Lt.seaUp[c] * kind.seaShare * (1 - h);
          const floor = kind.air > 0 && Lt.behind ? Lt.behind[c] * kind.air / Math.max(kind.bright, 1e-4) : 0; // a kind's air: not under its share of the sky's light behind it
          col[c] += T * a * Math.max(Lt.sun[c] * reach * (kind.sunGain * phase + kind.sunFloor) + fill * shade + nearL[c], floor) * creased * kind.bright * (1 - VAPOUR.coverShade * (1 - T));
        }
        T *= 1 - a;
      }
    }
    const Tc = Math.max(T - VAPOUR.stopLight, 0) / (1 - VAPOUR.stopLight); // the cover counted from the stop: nothing passes a body the march stopped in
    for (let c = 0; c < 3; c++) col[c] *= 1 + (VAPOUR.coolTone[c]! - 1) * kind.cool; // a kind's own share by which its light turns to coolTone
    return [col[0], col[1], col[2], 1 - Tc];
  }
  return { density, coarse, march, noise, vel, unit, middle: C, half: R };
}
