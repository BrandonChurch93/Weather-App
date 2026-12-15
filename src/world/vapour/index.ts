// The vapour's seam with the glass's drawer: the GLSL (../glass/vapour.ts) and one call that returns the vapour's own
// uniforms. The drawer spreads them into its material beside its own (the lobes, the model, the light, uVLoop, uVSteps).
import * as THREE from 'three';
import { VAPOUR, kindOf, kindSet, vapourFace } from './settings';
import type { VapourKind } from './settings';
import { buildVapourNoiseData, buildBlueTile } from './noise';

export { VAPOUR, kindOf, kindSet } from './settings';
export type { VapourKind, VapourKindSet } from './settings';
export { buildVapourNoiseData, buildBlueTile } from './noise';
export { VAPOUR as VAPOUR_GLSL, VAPOUR_FRAG } from '../glass/vapour';

export interface VapourContext {
  /** The run's seed: the noise is made from it. */
  seed: number;
  /** The sculpture's width, its own low point and its height, metres, object space. */
  widthM: number; lowM: number; heightM: number;
  /** The kind's name; the default kind where none is given or the name has no entry. */
  kind?: string;
}
export type VapourUniforms = Record<string, THREE.IUniform>;
/** The sculpture's arrival, the three numbers of `WorldArrival` (src/core/frame.ts): how far the glass is clear, how far the vapour stands, the object's opacity. Each 0 to 1; all 1 at rest. */
export interface VapourArrival { glass: number; vapour: number; opacity: number; /** A body kept in a jar while the jar's own forms (WorldArrival's word): it goes to that body's row as it falls (settings.ts, THE KEPT BODY PALES). */ kept?: boolean }
/** The two kinds a move's air stands between and its share of the way (WorldAir kindFrom, kindTo, kindShare; the mover's). */
export interface VapourBetween { from?: string | null; to?: string | null; share?: number }
const clamp01 = (n: number): number => (Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 1);

export function buildVapourNoise(seed: number): THREE.Data3DTexture {
  const size = VAPOUR.noise.size;
  const tex = new THREE.Data3DTexture(buildVapourNoiseData(seed, size), size, size, size);
  tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return tex;
}

/** The blue-noise tile as a texture: one channel, read pixel for pixel, repeating. */
export function buildBlueTexture(seed: number): THREE.DataTexture {
  const size = VAPOUR.blueTile;
  const tex = new THREE.DataTexture(buildBlueTile(seed, size), size, size, THREE.RedFormat, THREE.UnsignedByteType);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return tex;
}

/**
 * A kind's row into the uniforms that carry it: uVKind (dense, darkBase, fill, bright), uVGain (sunGain, sunFloor,
 * skyGain), uVShade (skyShade), uVFill (zenithShare, horizonShare, seaShare, shadeDepth), uVLit (lightFront, near, slope), uVHaze (haze), uVMilk (milk), uVAir (air), uVGrain (grain).
 * A table read and nothing else: where the kind sets no number, VAPOUR's own stands.
 */
/** A kind's row as the numbers its uniforms carry, in the uniforms' order (setKind). */
const rowOf = (name: string | undefined): number[] => {
  const k: VapourKind = kindOf(name);
  return [k.dense, k.darkBase, k.fill, k.bright, k.sunGain ?? VAPOUR.sunGain, k.sunFloor ?? VAPOUR.sunFloor, k.skyGain ?? VAPOUR.skyGain, k.skyShade ?? VAPOUR.skyShade,
    k.zenithShare ?? VAPOUR.zenithShare, k.horizonShare ?? VAPOUR.horizonShare, k.seaShare ?? VAPOUR.seaShare, k.shadeDepth ?? VAPOUR.shadeDepth, k.lightFront ?? VAPOUR.lightFront, k.near ?? 0, k.slope ?? VAPOUR.slopeShade, k.haze ?? 1, k.milk ?? 0, k.air ?? 0, k.grain ?? 0, k.clear ?? 0];
};
/**
 * BETWEEN TWO KINDS (Dec 11, 2026; the lead's order of 6:41 PM MT, MOTION 11.1 M11): `to` and `share` are the air's own
 * words of a move (WorldAir kindFrom, kindTo, kindShare), and each number stands between the two rows by the share. With
 * the frame's one kind alone the whole row changed in the one frame the air's kind changes hands (MEASURED: snow to
 * blizzard and cloudy to blizzard at the move's half, the body paler from one frame to the next). At share 0 and with
 * no `to` the row is the kind's own, to the bit.
 */
const setKind = (name: string | undefined, u: VapourUniforms, to?: string, share = 0): void => {
  const a = rowOf(name), t = to === undefined ? 0 : clamp01(share), b = t > 0 ? rowOf(to) : a, n = a.map((x, i) => (t > 0 ? x + (b[i]! - x) * t : x));
  (u.uVKind.value as THREE.Vector4).set(n[0]!, n[1]!, n[2]!, n[3]!);
  (u.uVGain.value as THREE.Vector3).set(n[4]!, n[5]!, n[6]!);
  u.uVShade.value = n[7]!;
  (u.uVFill.value as THREE.Vector4).set(n[8]!, n[9]!, n[10]!, n[11]!);
  (u.uVLit.value as THREE.Vector3).set(n[12]!, n[13]!, n[14]!);
  u.uVHaze.value = n[15]!;
  u.uVMilk.value = n[16]!;
  u.uVAir.value = n[17]!;
  u.uVGrain.value = n[18]!;
  u.uVClear.value = n[19]!;
};

/** The face's widening for the frame's own step count (vapourFace, settings.ts): one value for every material of the frame, 0 at capture's count. */
const FACE = { value: 0 };
/**
 * Every uniform the vapour's GLSL declares for itself. Built once; the noise is made here from the seed, or it is the
 * one handed (`made`: the two uniforms of a set built before from the same seed, the very objects), so a second body
 * of one frame builds no second noise.
 */
export function vapourUniforms(ctx: VapourContext, made?: { noise: THREE.IUniform; blue: THREE.IUniform }): VapourUniforms {
  const { widthM: W, lowM, heightM: H } = ctx;
  const u: VapourUniforms = {
    uVapourNoise: made ? made.noise : { value: buildVapourNoise(ctx.seed) }, uVBlue: made ? made.blue : { value: buildBlueTexture(ctx.seed) }, uVOwn: { value: 1 }, uVFace: FACE, uVLoopSec: { value: VAPOUR.loopSeconds }, uVTravel: { value: 0 }, uVEven: { value: 0 }, uVWide: { value: 1 }, uVUp: { value: new THREE.Vector2() }, uVKind: { value: new THREE.Vector4() },
    uVFill: { value: new THREE.Vector4() }, uVLit: { value: new THREE.Vector3() }, uVHaze: { value: 1 }, uVMilk: { value: 0 }, uVAir: { value: 0 }, uVGrain: { value: 0 }, uVClear: { value: 0 },
    uVArrival: { value: new THREE.Vector3(1, 1, 1) },
    uVTone: { value: new THREE.Vector4(1, 1, 1, 0) },
    uVNight: { value: 0 },
    uVSmooth: { value: 0 },
    uVNoFar: { value: 0 },
    uVWhite: { value: new THREE.Vector4(1, 1, 1, 0) }, uVWhiteAt: { value: new THREE.Vector2(0, 1) },
    uVLen: { value: VAPOUR.marchLenM }, uVSigma: { value: VAPOUR.sigmaPerM }, uVTile: { value: VAPOUR.tileM }, uVShrink: { value: VAPOUR.shrink },
    uVSunStep: { value: VAPOUR.sunStepM }, uVShade: { value: VAPOUR.skyShade },
    uVDeep: { value: new THREE.Vector2(VAPOUR.deepLight, VAPOUR.deepReach) },
    uVGain: { value: new THREE.Vector3(VAPOUR.sunGain, VAPOUR.sunFloor, VAPOUR.skyGain) },
    uVMassC: { value: new THREE.Vector3(VAPOUR.massMid[0] * W, lowM + VAPOUR.massMid[1] * H, VAPOUR.massMid[2] * W) },
    uVMassR: { value: new THREE.Vector3(VAPOUR.massHalf[0] * W, VAPOUR.massHalf[1] * H, VAPOUR.massHalf[2] * W) },
  };
  setKind(ctx.kind, u);
  return u;
}

/**
 * THE HANDED SHARE (lab, the lead's D1767 item 3 and D1662 d, Dec 14, 2026). In Now to the Map the sculpture changes hands at one frame
 * (frame 180 of 240: the Map's own cloud takes its seat) and the vapour in its glass went in that one frame: a filled cloud cut to an empty
 * outline. The stage hands, among the sculpture's values, `handed`: how far it is handed on, absent while it is whole, 1 at the frame its
 * name changes. The vapour in the glass is drawn at 1 less it, on the road its arrival goes (../glass/vapour.ts, THE BODY LEAVES EVENLY),
 * so it is gone by that frame and the glass alone changes hands. No word, not a number, or 0: none, and what is handed on is what came.
 */
export function handedOf(object: { values: Record<string, unknown> } | null | undefined): number {
  const handed = object?.values.handed;
  return typeof handed === 'number' && handed > 0 ? Math.min(handed, 1) : 0;
}
/**
 * The most any object of a frame is handed on by: none where none carries the word. What stands round the sculpture and is no object of
 * the Map's (Fog's bank, its layers and its veil) leaves by it, so nothing of them goes in the one frame the Map takes the seat (SEEN,
 * iPhone Fog 9:30 PM, Now to the Map, frames 179 and 180: a dark smear across the sculpture went in that frame).
 */
export function handedOn(objects: readonly { values: Record<string, unknown> }[] | null | undefined): number {
  let most = 0;
  for (const object of objects ?? []) most = Math.max(most, handedOf(object));
  return most;
}
/**
 * THE JARS' SHARE (lab, the lead's D1745 item 3, Dec 14, 2026). Fog's bank and its layers are Now's: they stand round the sculpture, level
 * with the eye. Places looks down on them from behind (MEASURED: the eye's rise over the bank 15.6 degrees on iPhone, and 5 m off and
 * more on every layout), where a bank is a flat pale band with a hard top and the layers are two level strips with square gaps between
 * their cards (MEASURED by knock-out, iPhone Fog 1 PM at rest: 12,192 px and 19,909 px). They leave with the sculpture: none where no
 * jar stands in the frame; where one does, what the sculpture's glass has lost, all of it where no sculpture is left. A frame of the
 * move steps by no more than the glass's own step.
 */
export function jarredOn(objects: readonly { id: string; part: string; arrival?: { glass: number; opacity: number } | null }[] | null | undefined): number {
  let jar = false, left = 0;
  for (const object of objects ?? []) {
    if (object.part === VAPOUR.jarred.jar) jar = true;
    else if (object.id === VAPOUR.jarred.seat) left = Math.max(left, object.arrival ? Math.min(Math.max(object.arrival.glass * object.arrival.opacity, 0), 1) : 1);
  }
  return jar ? 1 - left : 0;
}
/** The arrival the glass's vapour is drawn at: the object's own three, its vapour less the handed share; the object's own where nothing is handed. */
export function glassVapourArrival(arrival: VapourArrival | null | undefined, object: { values: Record<string, unknown> } | null | undefined): VapourArrival | null {
  const handed = handedOf(object);
  const kept = arrival && arrival.kept === true ? { kept: true } : {};
  // A kept body thins as its cover falls, by `VAPOUR.kept.soft`, the power on that cover: it sinks into the body that forms round it
  // (settings.ts, THE KEPT BODY SINKS). Whole (cover 1) its vapour to the bit.
  const soft = arrival && arrival.kept === true ? clamp01(arrival.opacity) ** VAPOUR.kept.soft : 1;
  if (handed === 0) return arrival ? { glass: arrival.glass, vapour: arrival.vapour * soft, opacity: arrival.opacity, ...kept } : null;
  return { glass: arrival ? arrival.glass : 1, vapour: (arrival ? arrival.vapour : 1) * (1 - handed) * soft, opacity: arrival ? arrival.opacity : 1, ...kept };
}

/** Once a frame, or when the kind changes. A pure function of what it is given: no clock. The loop's share is the drawer's own uVLoop (its uLoop at full motion; at half rate over two loops under the reduced word). */
export function updateVapourUniforms(u: VapourUniforms, frame: { kind?: string; between?: VapourBetween | null; loopSeconds?: number; arrival?: VapourArrival | null; tone?: readonly [number, number, number, number] | null }): void {
  // The object's arrival, as the frame carries it (WorldArrival in src/core/frame.ts). None: the object stands whole.
  const m = frame.between, a = frame.arrival;
  // A body kept in a jar goes to the row of the body that forms in its place as it falls (settings.ts, THE KEPT BODY PALES); whole, its own row to the bit.
  const as = a && a.kept === true && frame.kind !== undefined ? (VAPOUR.kept.as as Record<string, string | undefined>)[frame.kind] : undefined;
  const moved = !!m && typeof m.from === 'string' && typeof m.to === 'string' && m.from !== m.to && typeof m.share === 'number';
  if (m && typeof m.from === 'string' && typeof m.to === 'string' && m.from !== m.to && typeof m.share === 'number') setKind(m.from, u, m.to, m.share);
  else if (a && as !== undefined) setKind(frame.kind, u, as, (1 - clamp01(a.opacity)) ** VAPOUR.kept.asBy);
  // A kind that names a row in `VAPOUR.kept.goes` goes to that row as its glass goes, by the loosening's power (settings.ts, THE STORM'S
  // BODY OUT OF ITS GLASS): its own row is fitted to be seen through its dark glass and stands white without it. In its glass, to the bit.
  else if (a && frame.kind !== undefined && a.glass < 1 && (VAPOUR.kept.goes as Record<string, string | undefined>)[frame.kind] !== undefined) setKind(frame.kind, u, (VAPOUR.kept.goes as Record<string, string>)[frame.kind], (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy);
  else setKind(frame.kind, u);
  // A body of a kind that is kept in a jar stands looser as its glass goes (settings.ts, THE KEPT BODY LOOSENS): its row's density less
  // `VAPOUR.kept.loose` of itself with no glass left. By the glass alone, so it does not step on the frame the body is first kept. In its glass, and in a move between two kinds, to the bit.
  if (!moved && a && frame.kind !== undefined && (VAPOUR.kept.as as Record<string, string | undefined>)[frame.kind] !== undefined && a.glass < 1) { const gone = (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy, k = u.uVKind.value as THREE.Vector4; k.x *= 1 - VAPOUR.kept.loose * gone; k.w *= 1 + VAPOUR.kept.lit * gone; }
  // By night such a body takes more of its own light, by the same share of its glass gone (settings.ts, THE KEPT BODY BY NIGHT; the
  // shader reads the sun's height). In its glass, in a move between two kinds and for every other kind: none.
  u.uVNight.value = !moved && a && frame.kind !== undefined && (VAPOUR.kept.as as Record<string, string | undefined>)[frame.kind] !== undefined && a.glass < 1 ? VAPOUR.kept.night * (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy : 0;
  u.uVSmooth.value = !moved && a && frame.kind !== undefined && (VAPOUR.kept.as as Record<string, string | undefined>)[frame.kind] !== undefined && a.glass < 1 ? VAPOUR.kept.smooth * (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy : 0;
  // With the sun low such a body takes the white light of the body it goes over to, by the same share of its glass gone (settings.ts, THE
  // KEPT BODY TAKES THE PUFF'S WHITE LIGHT): one tint through the swap. In its glass, in a move between two kinds and for every other kind: none.
  { const w = u.uVWhite.value as THREE.Vector4, to = !moved && a && frame.kind !== undefined && a.glass < 1 ? (VAPOUR.bodies as Record<string, { white?: readonly number[]; whiteDeg?: readonly number[] } | undefined>)[(VAPOUR.kept.as as Record<string, string | undefined>)[frame.kind] ?? ''] : undefined;
    if (to?.white && a) { w.set(VAPOUR.kept.white[0], to.white[1], 0, VAPOUR.kept.white[1] * (1 - clamp01(a.glass)) ** VAPOUR.kept.looseBy); (u.uVWhiteAt.value as THREE.Vector2).set(Math.sin(((to.whiteDeg?.[0] ?? 0) * Math.PI) / 180), Math.sin(((to.whiteDeg?.[1] ?? 90) * Math.PI) / 180)); } else w.w = 0; }
  (u.uVArrival.value as THREE.Vector3).set(a ? clamp01(a.glass) : 1, a ? clamp01(a.vapour) : 1, a ? clamp01(a.opacity) : 1);
  // The body's tone (uVTone): none (held 0) unless the drawer hands one (a free body forming in a kept body's place).
  const tone = frame.tone; (u.uVTone.value as THREE.Vector4).set(tone ? tone[0] : 1, tone ? tone[1] : 1, tone ? tone[2] : 1, tone ? tone[3] : 0);
  // The loop's length in seconds, where the drawer knows it (in the film a loop is 2 bars of the music): the flow keeps its metres a second.
  if (frame.loopSeconds !== undefined) u.uVLoopSec.value = frame.loopSeconds;
}

/**
 * The program a frame draws by (the lead's seam of 3:46 PM MT, Dec 6). The read of light()'s nearby lights (a flash
 * inside the cloud) is compiled only where the frame's own share `near` is over 0: the define VAPOUR_NEAR on each
 * material that holds the vapour's text. Called once a frame beside updateVapourUniforms with the same frame. It
 * touches nothing of a material but that one define and the mark for a new program, and only where the share crosses
 * 0: never inside a held kind. The frame holds one kind today; when it holds two (a weather change), either one over
 * 0 keeps the block in on both sides of the change. A program once made is kept by the renderer with its material, so
 * going back to a kind without the share and forward again compiles nothing.
 * VAPOUR_BACK, the same way (the stair's cure, ../glass/vapour.ts, NO LONG STEP ON A FILM FRAME; the name is the step
 * back's, which it replaced): on every material of a frame whose own count is the capture's, and on none of a live
 * frame, whose marches keep their text of before.
 */
export function setVapourProgram(materials: readonly (THREE.ShaderMaterial | null | undefined)[], frame: { kind?: string; kinds?: readonly (string | undefined)[] }): void {
  const steps = materials[0]?.uniforms.uVSteps?.value; if (typeof steps === 'number') FACE.value = vapourFace(steps); // the frame's own count (the first material holds it whole)
  const want = kindSet(frame.kind).near > 0 || (frame.kinds ?? []).some((k) => kindSet(k).near > 0);
  const back = typeof steps === 'number' && steps >= VAPOUR.steps.capture;
  for (const m of materials) {
    if (!m) continue;
    const has = m.defines !== undefined && m.defines.VAPOUR_NEAR !== undefined, hasBack = m.defines !== undefined && m.defines.VAPOUR_BACK !== undefined;
    if (has === want && hasBack === back) continue;
    const d = { ...(m.defines ?? {}) };
    if (want) d.VAPOUR_NEAR = 1; else delete d.VAPOUR_NEAR;
    if (back) d.VAPOUR_BACK = 1; else delete d.VAPOUR_BACK;
    m.defines = d; m.needsUpdate = true;
  }
}

/** The march's steps for a layout and a level (METHOD part 2). */
export function vapourSteps(layout: 'desktop' | 'ipad' | 'iphone', level: 'high' | 'medium' | 'low', capture: boolean): number {
  const steps = capture ? VAPOUR.steps.capture : VAPOUR.steps[layout] * VAPOUR.levelSteps[level];
  FACE.value = vapourFace(steps);
  return steps;
}
