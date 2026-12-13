// A body of vapour that stands free of glass, or inside another seat's glass, drawn by the vapour's own drawer: the
// same march and the same text as the cloud's inside the Now sculpture (../glass/vapour.ts, VAPOUR_FRAG), on a plain
// hull round the body, in the picture behind the glass and in the mirror. No new shader text, no lamp, no tint: its
// light is the frame's own (light(), the panorama, the small lights), read from the very uniforms the glass's dress
// reads (../glass/dress.ts, glassOfFrame: the lead's seam of 7:08 PM MT, Dec 6), never written.
// A body is handed whole by the one who stands it: its box, its soft masses and the place it stands. No number of a
// place or a size is held here.
import * as THREE from 'three';
import { glassOfFrame } from '../glass/dress';
import { GLASS_VERT } from '../glass/shaders';
import { VAPOUR_FRAG } from '../glass/vapour';
import type { PartPass } from '../index';
import { passSizePx, type PipelineConfig } from '../pipeline';
import { VAPOUR, kindSet } from './settings';
import { vapourSteps, vapourUniforms, updateVapourUniforms, type VapourArrival, type VapourUniforms } from './index';

/** One soft mass: its middle and its radius. */
export type BodyLobe = readonly [x: number, y: number, z: number, r: number];

/** A body as handed: its own box about its own middle (metres), and its soft masses in that frame (metres), at most the text's NL. */
export interface BodyShape {
  widthM: number; heightM: number;
  lobes: readonly BodyLobe[];
}

/** The most masses a body holds: the text's own NL (../glass/vapour.ts), which every kind pays for and no body raises. */
export const BODY_LOBES = 8;

/**
 * The frame the march runs in. The text's lengths (the wall's fade, the eddies, the curls, a tile of the read) are
 * metres of a body as wide as the Now cloud (twice VAPOUR.massRefM); a body of another width is marched in a frame
 * scaled by its own width over that, so it is the same cloud made smaller or larger, not the same threads in a
 * smaller box. `grain` (a body's own word, 1 where it says none) makes the read that many times finer still.
 */
export function bodyScale(shape: BodyShape, grain = 1): number {
  return shape.widthM / (2 * VAPOUR.massRefM) / grain;
}

/** The body's masses in the march's frame, filled to the text's count with masses of no size at the first one's place (they bound nothing and join nothing). */
export function bodyLobes(shape: BodyShape, scale: number, flat: number, long = 1): THREE.Vector4[] {
  if (shape.lobes.length === 0 || shape.lobes.length > BODY_LOBES) throw new Error(`vapour body: ${shape.lobes.length} masses, the text holds 1 to ${BODY_LOBES}`);
  const far = shape.lobes[0];
  return Array.from({ length: BODY_LOBES }, (_, i) => {
    const [x, y, z, r] = shape.lobes[i] ?? [far[0], far[1], far[2], 0];
    return new THREE.Vector4(x / scale / long, y / scale / flat, z / scale, r / scale);
  });
}

/**
 * The body as the march and the model (./model.ts) take it, from the shape as handed and the row's words: its masses
 * in the march's frame, how round they join, and the mass's own box (where its level, its form and its rolls are
 * laid), which is the masses' own bounds: the body's top is then its masses' and no level cuts it short of them. The
 * march's frame stands on the bounds' middle across and in depth (`at`, the body's own frame, metres), so the mass's
 * box is the one `vapourUniforms` and the model make from a width, a low point and a height, with nothing set after.
 * `hull`: the box the body is drawn on, the same bounds, in the march's frame. `flat`, `long`: the frame is drawn at
 * that share of its height and that many times its length across; the masses are round in it (./settings.ts).
 * A ROW THAT FOLLOWS ITS BOX'S FORM (the lead's order of Dec 8, 2026, 5:27 AM MT) says `high` and `across` in place of
 * `grain` and `long`: the box's own height is `high` metres of the march (so the read is as fine against the body's
 * height in a box of any width), and a mass as high as the box reaches `across` of the box's width each way (so the
 * row's masses join, and stand inside it across, in a box of any form).
 */
export interface BodyScene {
  scale: number; flat: number; long: number; at: readonly [number, number, number];
  lobes: THREE.Vector4[]; lobeK: number;
  widthM: number; lowM: number; heightM: number;
  hull: { middle: THREE.Vector3; size: THREE.Vector3 };
}
export function bodyScene(shape: BodyShape, row: { join?: number; grain?: number; flat?: number; long?: number; high?: number; across?: number } = {}): BodyScene {
  const form = shape.widthM / shape.heightM, flat = row.flat ?? 1;
  const scale = row.high ? shape.heightM / row.high : bodyScale(shape, row.grain ?? 1), long = row.across ? row.across * form : row.long ?? 1;
  const raw = bodyLobes(shape, scale, flat, long);
  const lobeK = (row.join ?? 1) * Math.max(...raw.map((l) => l.w));
  // Every mass's own bound of the march: its ball, shrunk and padded as the text does it.
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  for (const l of raw) {
    if (!(l.w > 0)) continue;
    const r = l.w * VAPOUR.shrink + VAPOUR.boundPad * lobeK;
    lo.min(new THREE.Vector3(l.x - r, l.y - r, l.z - r)); hi.max(new THREE.Vector3(l.x + r, l.y + r, l.z + r));
  }
  const mid = lo.clone().add(hi).multiplyScalar(0.5), size = hi.clone().sub(lo);
  const lobes = raw.map((l) => new THREE.Vector4(l.x - mid.x, l.y, l.z - mid.z, l.w));
  return { scale, flat, long, at: [mid.x * scale * long, 0, mid.z * scale], lobes, lobeK, widthM: size.x, lowM: lo.y, heightM: size.y, hull: { middle: new THREE.Vector3(0, mid.y, 0), size } };
}

/** The march's length, the stage's metres: the hull's own diagonal; for a row with a `section`, that many times its section's diagonal (its height as drawn, and its depth) where that is shorter: a long bank is crossed, not run along. */
export function bodyLen(scene: BodyScene, section = Infinity): number {
  const s = scene.hull.size;
  return Math.min(s.length(), section * Math.hypot(s.y * scene.flat, s.z)) * scene.scale;
}

/**
 * A body's gain as the sun goes down (settings.ts, a body's sunLow): the row's table of the sun's height in degrees and a
 * gain, read along straight lines between its rows; under its lowest row and over its highest, that row's own gain (the
 * highest row's is 1, so the body by day is the body as made).
 */
export function bodySunLow(table: readonly (readonly [number, number])[], sunDeg: number): number {
  if (table.length === 0 || sunDeg >= table[table.length - 1][0]) return table.length === 0 ? 1 : table[table.length - 1][1];
  if (sunDeg <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) if (sunDeg <= table[i][0]) return table[i - 1][1] + (table[i][1] - table[i - 1][1]) * (sunDeg - table[i - 1][0]) / (table[i][0] - table[i - 1][0]);
  return 1;
}

/** How far the read has travelled through the body, left to right, the march's own metres (its frame goes that far the other way): `travel` tiles of the still read (the longest; the others divide it) a loop. Whole ones close the loop: ./parts.ts (travelOf) hands no other. */
export function bodyTravel(travel: number, loop: number, tileM: number): number {
  return travel * loop * tileM / VAPOUR.baseScale;
}

/** The steps of a body's march in one pass: the layout's, times the row's share and the pass's, whole, never under the least. */
export function bodySteps(steps: number, rowShare: number, passShare: number): number {
  return Math.max(VAPOUR.body.leastSteps, Math.round(steps * rowShare * passShare));
}

/** The names of the uniforms that are the body's own. Every other one a body's material holds is the frame's, the very object. */
export function bodyOwnNames(own: VapourUniforms): string[] { return [...Object.keys(own), 'uLobe', 'uInvModel', 'uLobeK', 'uVSteps']; }

/**
 * A body's uniforms: the frame's, each the very object the glass's dress holds (so the body is lit by the frame's
 * light and by nothing else), with the body's own beside them. The noise is the frame's too where it carries one
 * (the same seed made it), so no second one is built.
 */
export function bodyUniforms(frame: Readonly<Record<string, THREE.IUniform>>, own: VapourUniforms, shape: { lobes: THREE.Vector4[]; joinK: number; steps: number }): Record<string, THREE.IUniform> {
  return { ...frame, ...own, uLobe: { value: shape.lobes }, uInvModel: { value: new THREE.Matrix4() }, uLobeK: { value: shape.joinK }, uVSteps: { value: shape.steps } };
}

/**
 * A body as the seat that stands it hands it (the form agreed with the stage, Dec 6, 7:50 PM MT): its box, and its
 * soft masses in the frame `model` carries to the stage's (metres; at most the text's NL). `lowM` is the handing
 * seat's own word for where its box stands; the march takes the masses' own bounds and reads none of it.
 */
export interface BodyGiven {
  /** Width, height, depth, metres. */
  boxM: readonly [number, number, number];
  lowM?: number;
  masses: readonly BodyLobe[];
  /** The object's arrival, or none: the body stands whole. */
  arrival?: VapourArrival | null;
  /** How many whole lengths of its pattern the body's read travels a loop, toward +x of its own frame (MOTION 2: a Stream). None or 0: it stands. */
  travel?: number;
}

export interface VapourBody {
  /** Draws in `behind` and `mirror`; any other pass, or no frame being drawn: nothing, and false. `model`: the body's frame to the stage's. */
  draw(pass: PartPass, model: THREE.Matrix4, given: BodyGiven): boolean;
  info(): { triangles: number; draws: number; steps: number; scale: number };
  /**
   * THE DOOR BEHIND THE PRELOADER (the world's `warmBuffers(renderer, layout)`, ../index.ts; kit/03-METHOD.md part 16):
   * ONE thing a call of what the body's first live draw would otherwise make in a frame the visitor sees, for the
   * layout in hand: the renderer's two small targets with their storage, sized as the pipeline sizes its passes;
   * then the march's program and the lay-up's, each begun in one call and drawn once into one pixel of the body's
   * own small target in a later one (kit part 16: "one shader to a slice"), which makes the hull's buffers too. It
   * answers true, "more", while one is left, and leaves the renderer and the target that was bound as they stood.
   */
  warm(layout: 'desktop' | 'ipad' | 'iphone'): boolean;
  dispose(): void;
}

/** True where the body made (its masses' numbers, then its width and height) is the body handed, number for number. */
const same = (of: readonly number[], given: BodyGiven): boolean => {
  const masses = given.masses;
  if (of.length !== masses.length * 4 + 2 || of[of.length - 2] !== given.boxM[0] || of[of.length - 1] !== given.boxM[1]) return false;
  for (let i = 0; i < masses.length; i++) { const m = masses[i], at = i * 4; if (of[at] !== m[0] || of[at + 1] !== m[1] || of[at + 2] !== m[2] || of[at + 3] !== m[3]) return false; }
  return true;
};

export const BODY_PASSES = ['mirror', 'behind'] as const;

/**
 * The share of its pass a body is marched at: the cloud's own (VAPOUR.halfSize by layout, a capture's own), so a live
 * page marches a body at half size and a capture whole. 1 where the card keeps no float target. `small`: the row's own
 * share of that small size (./settings.ts, a long soft body's): a capture and a card with no float target march whole all the same.
 */
export function bodyHalfShare(layout: 'desktop' | 'ipad' | 'iphone', capture: boolean, floatOk = true, small = 1): number {
  const share = capture ? ((VAPOUR.halfSize as { capture?: number }).capture ?? 1) : VAPOUR.halfSize[layout];
  return floatOk && share < 1 ? share * small : 1;
}
/**
 * A pass's picture as the pipeline sizes it, for the door, which is handed no pass: the pipeline's ONE rule, its own
 * export (../pipeline.ts, `passSizePx`, built by the world at the lead's word of 10:48 PM MT, Dec 6; no line of the
 * rule is written here). `width`, `height`: the frame's own, CSS px; `pixelRatio`: the ratio IN FORCE, which the page
 * has capped to its level already (src/capture/drawn.ts). The door is handed no level, so it asks the rule as a
 * capture asks it: the ratio as handed, no cap laid on it a second time, and no number of the config read. A draw
 * reads the pass's own size.
 */
export function bodyPassPx(pass: string, layout: 'desktop' | 'ipad' | 'iphone', width: number, height: number, pixelRatio: number, config?: PipelineConfig): [number, number] {
  return passSizePx(pass === 'mirror' ? 'mirror' : 'behind', { layout, level: 'high', capture: true, width, height, pixelRatio }, config as PipelineConfig);
}
/**
 * Whether a body stands in the mirror (VAPOUR.body.mirror, the lead's ruling of 10:48 PM MT, Dec 6): at `high` and in
 * a capture on every layout, never at `low`, and not at `medium` on iPhone. A row of numbers: nothing is made at a step.
 */
export function bodyInMirror(layout: 'desktop' | 'ipad' | 'iphone', level: 'high' | 'medium' | 'low', capture: boolean): boolean {
  return capture || VAPOUR.body.mirror[layout][level] > 0;
}
/** The small target's size for a pass's own picture of `width` by `height` px. */
export function bodyHalfPx(width: number, height: number, share: number): [number, number] {
  return [Math.max(2, Math.round(width * share)), Math.max(2, Math.round(height * share))];
}
// The lay-up of the small target on the hull: each pixel of the hull reads its own place of the pass's picture in the
// small one, smoothly. No march, no light: the march's own answer (colour times cover, and cover) made larger.
const LIFT_VERT = 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const LIFT_FRAG = 'uniform sampler2D uBodyHalf; uniform vec4 uBodyView; void main(){ gl_FragColor = texture2D(uBodyHalf, (gl_FragCoord.xy - uBodyView.xy) / uBodyView.zw); }';
/** The unit hull turned inside out: the same box (it is its own image in x), every face wound the other way. */
const HULL_FLIP = new THREE.Matrix4().makeScale(-1, 1, 1);
const PREMUL = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true } as const;

/** The small targets of a renderer, by the pass's name, and the bodies that march into them. Freed with the last body. */
const SMALLS = new WeakMap<object, { targets: Map<string, THREE.WebGLRenderTarget>; users: Set<object> }>();
function smallsOf(renderer: object, user: object): Map<string, THREE.WebGLRenderTarget> {
  let held = SMALLS.get(renderer);
  if (!held) { held = { targets: new Map(), users: new Set() }; SMALLS.set(renderer, held); }
  held.users.add(user);
  return held.targets;
}
function smallsFreed(renderer: object, user: object): void {
  const held = SMALLS.get(renderer);
  if (!held || !held.users.delete(user) || held.users.size > 0) return;
  for (const small of held.targets.values()) small.dispose();
  SMALLS.delete(renderer);
}

/**
 * The hull of a renderer: the unit box every body is drawn on, ONE for all its bodies (the frame's count of things made
 * late, Dec 11, 2026: a box a body was five buffers at each body's first draw, and the door behind the cover had made
 * only its own). The door's one draw makes its buffers; a body first drawn after it makes none. Freed with the last body.
 */
const HULLS = new WeakMap<object, { box: THREE.BoxGeometry; users: Set<object> }>();
function hullOf(renderer: object, user: object): THREE.BoxGeometry {
  let held = HULLS.get(renderer);
  if (!held) {
    const box = new THREE.BoxGeometry(1, 1, 1);
    box.setAttribute('aRadius', new THREE.BufferAttribute(new Float32Array(box.getAttribute('position').count), 1)); // the glass's vertex text names it; a hull has none
    HULLS.set(renderer, (held = { box, users: new Set() }));
  }
  held.users.add(user);
  return held.box;
}
function hullFreed(renderer: object, user: object): void {
  const held = HULLS.get(renderer);
  if (!held || !held.users.delete(user) || held.users.size > 0) return;
  held.box.dispose();
  HULLS.delete(renderer);
}

/**
 * A THIN BODY KEEPS PACE WITH A THICK ONE (./settings.ts, a body's `pace`; lab, Dec 13, 2026). The march thins a body by
 * the vapour's share three times over (its wall's fade, its depth, its light), and a thick body's cover hardly falls
 * until the share is low: MEASURED on Desktop, Cloudy to Fog, the bank stood whole at a share of 0.8 while the heart
 * in the glass, handed the same share, had about four tenths of its cover. By the row's power the share handed to the
 * march runs ahead: 1 less (1 less the share) to that power; 0 stays 0 and 1 stays 1, with no step between. None: the share.
 */
export const paced = (share: number, pace?: number): number => (pace ? 1 - Math.pow(1 - Math.min(Math.max(share, 0), 1), pace) : share);
const smallOf = (w: number, h: number): THREE.WebGLRenderTarget => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.NoColorSpace });
/** The march's material: ONE way of making it, so the door's and a draw's are the same program to three.js (same texts, same defines, same words). */
const marchOf = (uniforms: Record<string, THREE.IUniform>, near: boolean, free = false, skyWay = false): THREE.ShaderMaterial => {
  const m = new THREE.ShaderMaterial({ vertexShader: GLASS_VERT, fragmentShader: VAPOUR_FRAG, uniforms, side: THREE.FrontSide, depthTest: false, depthWrite: false, ...PREMUL, defines: { ...(near ? { VAPOUR_NEAR: 1 } : {}), ...(free ? { VAPOUR_FREE: 1 } : {}), ...(skyWay ? { VAPOUR_SKYWAY: 1 } : {}) } });
  m.toneMapped = false; return m;
};
/** The small targets that stand at their present size by a draw's or the door's own making (the door makes none twice). */
const STORED = new WeakSet<THREE.WebGLRenderTarget>();
/** The hull drawn nowhere (no size), and the hull across the whole view of the door's own camera (a default one: at the middle, looking down -z). */
const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0);
const DOOR_HULL = new THREE.Matrix4().compose(new THREE.Vector3(0, 0, -4), new THREE.Quaternion(), new THREE.Vector3(4, 4, 4));
/** A program as three.js holds it, as far as the door reads it. */
interface DoorProgram { isReady(): boolean; getUniforms(): { seq: { id: string; type?: number }[] } }
/** One texel for a sampler of the card's kind (GL's own numbers: sampler2D, sampler3D); DOOR_OTHERS: the kinds of sampler the door has no texel for. */
const DOOR_SAMPLERS = new Map<number, () => THREE.Texture>([
  [0x8b5e, () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; }],
  [0x8b5f, () => { const t = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; }],
]);
const DOOR_OTHERS = new Set([0x8b60, 0x8b62, 0x8dc1, 0x8dc4, 0x8dc5, 0x8dca, 0x8dcb, 0x8dcc, 0x8dcf, 0x8dd2, 0x8dd3, 0x8dd4, 0x8dd7]);

/** A body's own words (settings.ts, VAPOUR.bodies): its kind's row by the same name. */
export function createVapourBody(context: { renderer: THREE.WebGLRenderer; seed: number; config?: unknown }, name: string): VapourBody {
  const { renderer, seed } = context;
  const row = VAPOUR.bodies[name];
  if (!row) throw new Error(`vapour body: no row '${name}' in VAPOUR.bodies`);
  const hullUser = {};
  const mesh = new THREE.Mesh(hullOf(renderer, hullUser)); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false;
  const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false; scene.add(mesh);
  let made: { frame: unknown; own: VapourUniforms; march: THREE.ShaderMaterial; of: number[]; hull: THREE.Matrix4; frameOf: THREE.Matrix4; scale: number; ls: THREE.Vector4[] } | null = null;
  let last = { triangles: 0, draws: 0, steps: 0, scale: 0 };
  let countedFor: unknown = null;
  const inv = new THREE.Matrix4(), whole = new THREE.Matrix4();
  const glassModel = new THREE.Matrix4();
  let inGlass: { frame: unknown; given: BodyGiven } | null = null;
  const floatOk = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  // The half-size march's small targets, ONE A PASS (fault 158: the mirror's picture is the water's own share of the
  // frame and `behind` is whole, so one target for both was re-sized twice in every live frame, its storage thrown
  // away and made again). A pass's target is made at that pass's first draw and re-sized only when that pass's own
  // picture changes its size (the layout or the window): a settled frame makes nothing. The pair is the renderer's,
  // not the body's (SMALLS): every body marches and lays up at once, so all the bodies of a renderer share it.
  const self = {};
  let half: { targets: Map<string, THREE.WebGLRenderTarget>; up: THREE.ShaderMaterial } | null = null;
  const view = new THREE.Vector4();
  // The door's own: what it has built, the drawing's size, a camera for three.js to prepare a material with.
  // (0: not begun; a count: the calls since its build began; 'done'.)
  const warmed: { march: number | 'done'; lay: number | 'done' } = { march: 0, lay: 0 };
  let doorMarch: THREE.ShaderMaterial | null = null;
  let spent: THREE.ShaderMaterial | null = null;
  const drawing = new THREE.Vector2(), door = new THREE.PerspectiveCamera();
  const clearWas = new THREE.Color();
  const lift = () => { const m = new THREE.ShaderMaterial({ vertexShader: LIFT_VERT, fragmentShader: LIFT_FRAG, uniforms: { uBodyHalf: { value: null }, uBodyView: { value: new THREE.Vector4() } }, side: THREE.FrontSide, depthTest: false, depthWrite: false, ...PREMUL }); m.toneMapped = false; return m; };
  // The steps a pass takes: the layout's own, by the row's share (a thin body needs fewer) and the pass's, never under VAPOUR.body.leastSteps.
  const stepsOf = (steps: number, share: number): number => bodySteps(steps, row.steps ?? 1, share);
  // A row with a small size of its own keeps targets of its own: a body of another row beside it re-sizes none (fault 158).
  const keyOf = (pass: string): string => pass + (row.small ?? '');

  const make = (frame: Readonly<Record<string, THREE.IUniform>>, shape: BodyShape, steps: number) => {
    // A row in the glass's own shape joins its masses as the glass joins its lobes (the frame's uLobeK), not by a word of its own.
    const scene = bodyScene(shape, row.glass && typeof frame.uLobeK?.value === 'number' ? { ...row, join: frame.uLobeK.value / Math.max(...shape.lobes.map((l) => l[3])) } : row);
    const own = vapourUniforms({ seed, widthM: scene.widthM, lowM: scene.lowM, heightM: scene.heightM, kind: name }, frame.uVapourNoise && frame.uVBlue ? { noise: frame.uVapourNoise, blue: frame.uVBlue } : undefined);
    // A ROW THAT LIES LOW (./settings.ts, `lie`): the still mass's own form is read in a box moved down and made lower; numbers handed, no text.
    if (row.lie) { (own.uVMassC.value as THREE.Vector3).y -= row.lie[0] * scene.heightM; (own.uVMassR.value as THREE.Vector3).y *= row.lie[1]; (own.uVMassR.value as THREE.Vector3).x *= row.lie[2] ?? 1; }
    // The march's frame in the body's own: moved to the bounds' middle and scaled; and the hull in the march's frame.
    const frameOf = new THREE.Matrix4().compose(new THREE.Vector3(...scene.at), new THREE.Quaternion(), new THREE.Vector3(scene.scale * scene.long, scene.scale * scene.flat, scene.scale));
    const hull = new THREE.Matrix4().compose(scene.hull.middle, new THREE.Quaternion(), scene.hull.size);
    // The march's length is the hull's own diagonal, in the stage's metres, and a metre of it takes the light a body
    // of the cloud's own width would take over the same share of itself: the same picture at any size.
    own.uVLen.value = bodyLen(scene, row.section); own.uVSigma.value = VAPOUR.sigmaPerM / scene.scale; own.uVTile.value = VAPOUR.tileM * (row.tile ?? 1); own.uVEven.value = row.even ?? 0; own.uVWide.value = row.square ? Math.max(1, Math.round(scene.long / scene.flat * (row.upright ?? 1))) : 1;
    const near = kindSet(name).near > 0;
    // ONE material for both passes, so the march's long text is ONE program a body's kind (a material a side was two).
    // The pass's own words (its steps, its model) are set at each draw.
    const march = marchOf({ ...bodyUniforms(frame, own, { lobes: scene.lobes, joinK: scene.lobeK, steps: stepsOf(steps, 1) }), uSoftShadeFrame: { value: [0, 1] }, uVField: { value: 0 }, uVTint: { value: new THREE.Vector3(...(row.tint ?? [1, 1, 1])) }, uVSkyWay: { value: row.skyWay ?? 0 } }, near, !!row.free, (row.skyWay ?? 0) > 0);
    return { frame, own, march, of: shape.lobes.flatMap((l) => [...l]).concat(shape.widthM, shape.heightM), hull, frameOf, scale: scene.scale, ls: scene.lobes.map((l) => l.clone()) };
  };

  return {
    draw(pass, model, given) {
      if (!(BODY_PASSES as readonly string[]).includes(pass.name) && !(row.front && pass.name === 'front')) return false;
      const frame = glassOfFrame(renderer);
      if (!frame) return false;
      // A ROW THAT STANDS IN THE GLASS'S OWN SHAPE (./settings.ts, `glass`; the lead's ruling D1124 of Dec 13, 2026, 7:20
      // AM MT: "cut by the glass's own reach as at rest"). Its masses are the frame's glass's own lobes and its frame the
      // glass's own model, read and never written, so the body ends where the vapour inside the glass ends, at every
      // instant and under the glass's own hover. No glass in the frame: nothing drawn.
      if (row.glass) {
        const lobes = frame.uLobe?.value as THREE.Vector4[] | undefined, back = frame.uInvModel?.value as THREE.Matrix4 | undefined;
        if (!lobes?.length || !back) return false;
        if (inGlass?.frame !== frame) {
          const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
          for (const l of lobes) { lo.min(new THREE.Vector3(l.x - l.w, l.y - l.w, l.z - l.w)); hi.max(new THREE.Vector3(l.x + l.w, l.y + l.w, l.z + l.w)); }
          inGlass = { frame, given: { boxM: [hi.x - lo.x, hi.y - lo.y, hi.z - lo.z], masses: lobes.slice(0, BODY_LOBES).map((l) => [l.x, l.y, l.z, l.w * row.glass!] as const) } }; // the word is the share of each lobe's radius the body takes: under 1, it stands clear of the glass's rim
        }
        inGlass.given.arrival = given.arrival; inGlass.given.travel = 0;
        given = inGlass.given; model = glassModel.copy(back).invert();
      }
      const format = pass.frame.format;
      const level = format.tier === 'final' ? 'high' : format.tier;
      if (pass.name === 'mirror' && !bodyInMirror(format.layout, level, format.capture)) return false;
      const steps = vapourSteps(format.layout, level, format.capture);
      // Made anew only where the body handed differs by a number from the one made (a seat may hand a new object each frame).
      // The march's material of the body before is freed only after the new one has been drawn once (`spent`):
      // three.js frees a program with its last material, so freeing it first had the march's long text built again
      // at every step of level (the pipeline of a level is a new one, and its frame with it) and at every new shape.
      if (!made || made.frame !== frame || !same(made.of, given)) { if (made) { spent?.dispose(); spent = made.march; } made = make(frame, { widthM: given.boxM[0], heightM: given.boxM[1], lobes: given.masses }, steps); }
      const a = given.arrival ?? null;
      // A body with no glass of its own has nothing to cloud over: its forming is the vapour's share alone, and the
      // object's opacity thins it whole (the text's own thinning: its depth goes at once, it does not shrink).
      updateVapourUniforms(made.own, { kind: name, loopSeconds: typeof frame.uVLoopSec?.value === 'number' ? frame.uVLoopSec.value : undefined, arrival: { glass: 1 - (row.free ?? 0), vapour: paced(a ? a.vapour * a.opacity : 1, row.pace) * (row.day && typeof frame.uNight?.value === 'number' ? frame.uNight.value : 1), opacity: 1 } });
      // A BODY'S AIR BY DAY (settings.ts, a body's airDay): the share of its kind's air floor that stands by day; the rest of it comes in as the frame's night share falls (uNight, GLASS.night: 1 by day). The row's air is written anew each frame just above, so nothing adds up.
      if (row.airDay !== undefined) { const night = typeof frame.uNight?.value === 'number' ? frame.uNight.value : 1; made.own.uVAir.value *= row.airDay + (1 - row.airDay) * (1 - night); }
      // A BODY HELD TO ITS SKY AS THE SUN GOES DOWN (settings.ts, a body's sunLow; the lead's D1261): the row's cast times the
      // table's gain at the sun's height now, read from the frame's own sun (never written). A row with no table: its cast as made.
      if (row.sunLow) { const sun = frame.uSunDir?.value as THREE.Vector3 | undefined, gain = bodySunLow(row.sunLow, sun ? Math.asin(Math.max(-1, Math.min(1, sun.y / Math.max(sun.length(), 1e-6)))) * 180 / Math.PI : 90), cast = row.tint ?? [1, 1, 1]; (made.march.uniforms.uVTint.value as THREE.Vector3).set(cast[0] * gain, cast[1] * gain, cast[2] * gain); }
      whole.multiplyMatrices(model, made.frameOf);
      inv.copy(whole).invert();
      const m = made.march;
      // THE TRAVEL (MOTION 2, a Stream: "travel per loop = a whole number of pattern lengths"). The march's frame is
      // moved against the body by `travel` lengths of the still read's tile a loop, and the masses and the mass's box
      // are moved with it: the body holds its place and its shape in the world and its read passes through it. Every
      // read's tile divides the still read's, so at the loop's end the picture is the one it began with.
      // The share is the vapour's own (uVLoop: the loop's at full motion, half rate over two loops under the reduced word), so the travel and the stepping masses take the reduced form with the text.
      const loop = +(frame.uVLoop?.value as number) || 0, wide = made.own.uVWide.value as number,
        // A row whose reads stand square (uVWide over 1) reads them that many times finer along its length, so that share of a tile closes the loop too: its travel is held to the nearest whole number of those shares, never none.
        travel = given.travel && wide > 1 ? Math.max(1, Math.round(given.travel * wide)) / wide : given.travel ?? 0,
        t = bodyTravel(travel, loop, made.own.uVTile.value as number);
      // The read travels left to right (MOTION 3.12): the march's frame goes the other way, and the masses and the mass's box with it.
      inv.elements[12] -= t; (made.own.uVMassC.value as THREE.Vector3).x = -t;
      (made.own.uVUp.value as THREE.Vector2).set(row.lean ?? 0, (row.rise ?? 0) * loop); // the read's lean, and how far it has climbed: whole tiles a loop (./settings.ts, lean, rise)
      made.own.uVTravel.value = +!!given.travel; // and its heads go with the read: no round of their own (../glass/vapour.ts, vSway)
      // THE STEPPING MASSES (the lead's order of 11:51 AM MT, Dec 7: no bank whose outline stands). A body that travels
      // has its masses in a row: each goes to the next one's place and takes its size, a whole number of places a loop
      // (the nearest to the read's own travel, never none), so the outline travels with the read and the loop closes.
      // The last stands as it is; the row as handed begins and ends with a mass of next to no size (./settings.ts,
      // bank), where one is born and one dies. A body that stands (f 0) is handed its masses as made.
      const ls = made.ls, f = t && (Math.round(t / loop / (ls[1].x - ls[0].x)) || 1) * loop % 1;
      (m.uniforms.uLobe.value as THREE.Vector4[]).forEach((l, i) => { l.lerpVectors(ls[i], ls[i + 1] || ls[i], f).x -= t; });
      (m.uniforms.uInvModel.value as THREE.Matrix4).copy(inv);
      m.uniforms.uVSteps.value = stepsOf(steps, pass.name === 'mirror' ? VAPOUR.body.mirrorSteps : 1); // half the steps in the mirror, as the cloud's own
      m.uniformsNeedUpdate = true;
      // In the mirror the camera is the flipped one, so the hull's near faces are wound the other way. The hull is
      // turned inside out there (HULL_FLIP: the unit box is its own image in x, so the same box with every face wound
      // the other way round); three.js then winds the front the other way for it, and the text and the program stay one.
      mesh.material = m; mesh.matrix.multiplyMatrices(whole, made.hull); if (pass.name === 'mirror') mesh.matrix.multiply(HULL_FLIP); mesh.matrixWorld.copy(mesh.matrix);
      const share = bodyHalfShare(format.layout, format.capture, floatOk, row.small);
      // A free body under type (the lead's rulings of 8:46 and 10:42 AM MT, Dec 8, 2026): the scene's field is read at the
      // pixel of the picture the march is drawn into: the frame's own numbers where it is marched whole, the small
      // target's where at half size. The frame's holder is read here and never written; the mirror's pass reads none.
      const fieldOf = frame.uSoftShadeFrame?.value as number[] | undefined, field = m.uniforms.uSoftShadeFrame.value as number[];
      m.uniforms.uVField.value = pass.name === 'behind' && fieldOf ? 1 - (row.under ?? 0) : 0; // the share of the field's need the body gives up (./settings.ts, under)
      if (fieldOf) { field[0] = fieldOf[0]; field[1] = fieldOf[1]; }
      if (share < 1) {
        // The half-size march: the same hull, camera and text into the small target (cleared to nothing, so the
        // march's own answer stands in it), then the hull once more in the pass's picture, reading it. The pass's
        // target and the renderer's words are put back as they stood.
        const into = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel(), auto = renderer.autoClear;
        renderer.getCurrentViewport(view);
        const [w, h] = bodyHalfPx(view.z, view.w, share);
        if (fieldOf) { field[0] = h; field[1] = fieldOf[1] * h / view.w; }
        if (!half) half = { targets: smallsOf(renderer, self), up: lift() };
        let small = half.targets.get(keyOf(pass.name));
        if (!small) { small = smallOf(w, h); half.targets.set(keyOf(pass.name), small); STORED.add(small); }
        else if (small.width !== w || small.height !== h) small.setSize(w, h);
        const clearAlpha = renderer.getClearAlpha(); renderer.getClearColor(clearWas);
        renderer.autoClear = false;
        renderer.setRenderTarget(small); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false);
        renderer.render(scene, pass.camera);
        renderer.setRenderTarget(into, face, level); renderer.setClearColor(clearWas, clearAlpha);
        const up = half.up; up.uniformsNeedUpdate = true;
        up.uniforms.uBodyHalf.value = small.texture; (up.uniforms.uBodyView.value as THREE.Vector4).copy(view);
        mesh.material = up; renderer.render(scene, pass.camera);
        renderer.autoClear = auto;
      } else renderer.render(scene, pass.camera);
      if (spent) { spent.dispose(); spent = null; }
      if (countedFor !== pass.frame) { countedFor = pass.frame; last = { triangles: 0, draws: 0, steps, scale: made.scale }; }
      last.triangles += share < 1 ? 24 : 12; last.draws += share < 1 ? 2 : 1;
      return true;
    },
    info: () => ({ ...last }),
    warm(layout) {
      const share = bodyHalfShare(layout, false, floatOk, row.small);
      // 1 and 2. The renderer's pair, a target a call, each at its own pass's size with its storage, so the first draw
      // re-sizes nothing. The size is the frame's own where one is being drawn (the glass's uRT, read only), else the
      // renderer's own size and pixel ratio by the pipeline's rule (bodyPassPx). Both are made whatever the level:
      // a body out of the mirror at one level stands in it at another, and a level makes nothing.
      if (share < 1) {
        if (!half) half = { targets: smallsOf(renderer, self), up: lift() };
        const rt = glassOfFrame(renderer)?.uRT?.value as THREE.Vector2 | undefined;
        const ratio = rt && rt.isVector2 ? 1 : renderer.getPixelRatio();
        if (rt && rt.isVector2) drawing.copy(rt); else renderer.getSize(drawing);
        for (const pass of BODY_PASSES) {
          const [w, h] = bodyHalfPx(...bodyPassPx(pass, layout, drawing.x, drawing.y, ratio, context.config as PipelineConfig | undefined), share);
          let small = half.targets.get(keyOf(pass));
          if (small && small.width === w && small.height === h && STORED.has(small)) continue;
          if (!small) { small = smallOf(w, h); half.targets.set(keyOf(pass), small); } else if (small.width !== w || small.height !== h) small.setSize(w, h);
          renderer.initRenderTarget(small); STORED.add(small);
          return true;
        }
      }
      // Then the programs, the march's and (at half size) the lay-up's, each in two calls and never two in one. The
      // first call hands the material to three.js on the body's own hull, with a target bound as in a draw (three.js
      // keys a program by the target's kind), which begins its build. While the card builds it off the main thread the
      // door answers "more" and makes nothing (VAPOUR.body.doorWaits calls at most). The last call draws the hull once
      // into ONE pixel of a target of the body's own (the kit: "each shader drawn once into a 1 px corner so the card
      // builds it then and not at first use"), which also makes the hull's own buffers.
      // The door's material of the march is kept to the body's end: three.js frees a program with its last material.
      const which = warmed.march !== 'done' ? 'march' : share < 1 && warmed.lay !== 'done' ? 'lay' : null;
      if (!which) return false;
      const material = which === 'march' ? (doorMarch ??= marchOf({}, kindSet(name).near > 0, !!row.free, (row.skyWay ?? 0) > 0)) : half!.up;
      const program = (): DoorProgram | undefined => (renderer.properties.get(material) as { currentProgram?: DoorProgram }).currentProgram;
      const calls = warmed[which] as number;
      if (calls > 0 && program() && !program()!.isReady() && calls <= VAPOUR.body.doorWaits) { warmed[which] = calls + 1; return true; }
      const into = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel(), auto = renderer.autoClear;
      const small = half ? half.targets.get(keyOf(BODY_PASSES[0]))! : null;
      const own = small ?? new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
      mesh.material = material; mesh.matrix.copy(DOOR_HULL); mesh.matrixWorld.copy(DOOR_HULL);
      renderer.setRenderTarget(own);
      let more = true;
      if (calls === 0) { renderer.compile(scene, door); warmed[which] = 1; }
      else {
        // The text's own samplers, as the card lists them, each handed one texel of its own kind (two kinds of
        // sampler on one unit are an error to the card); a kind the door has no texel for: the hull is drawn at no size.
        const samplers = which === 'march' ? program()!.getUniforms().seq.filter((u) => DOOR_SAMPLERS.has(u.type ?? 0) || DOOR_OTHERS.has(u.type ?? 0)) : [];
        const texels: THREE.Texture[] = [];
        if (samplers.some((u) => !DOOR_SAMPLERS.has(u.type ?? 0))) { mesh.matrix.copy(NOWHERE); mesh.matrixWorld.copy(NOWHERE); }
        else for (const u of samplers) { const t = DOOR_SAMPLERS.get(u.type!)!(); texels.push(t); material.uniforms[u.id] = { value: t }; }
        own.viewport.set(0, 0, 1, 1); own.scissor.set(0, 0, 1, 1); own.scissorTest = true;
        renderer.setRenderTarget(own); renderer.autoClear = false;
        renderer.render(scene, door);
        renderer.autoClear = auto;
        own.viewport.set(0, 0, own.width, own.height); own.scissor.set(0, 0, own.width, own.height); own.scissorTest = false;
        for (const t of texels) t.dispose();
        warmed[which] = 'done';
        more = which === 'march' && share < 1;
      }
      renderer.setRenderTarget(into, face, level);
      if (!small) own.dispose();
      return more;
    },
    dispose() { doorMarch?.dispose(); doorMarch = null; spent?.dispose(); spent = null; hullFreed(renderer, hullUser); if (made) { made.march.dispose(); made = null; } if (half) { smallsFreed(renderer, self); half.up.dispose(); half = null; } },
  };
}
