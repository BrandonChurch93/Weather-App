// THE HAZE'S BAND (kit/spec/MOTION.md 3.13: "a dark band of haze across the middle sky"; "the haze band creeps
// sideways in two layers, 1% and 0.5% of the frame's width per beat"; picture Haze). A first making, Dec 11, 2026, in
// place of the stand-in's far box: ONE upright card where the stage's box stands (src/scenes/haze/), with a small text
// of its own and no texture. The band takes light away and adds none: what is drawn is what the thickest haze leaves
// of the light behind it, multiplied into the frame, so it is dark against whatever sky stands there at any hour and
// any exposure. Two layers, each a soft body about a wandering middle line, made of sines alone.
// THE LOOP CLOSES at the kit's own speeds: a layer is read twice, at its place this loop and at its place one loop on,
// and the two are mixed by the loop's share, so the frame at the loop's end is the frame at its start and the layer
// still creeps by its own distance a beat (the shapes are far wider than a loop's creep, so the mix softens nothing
// the eye can find). The cover is none at the card's own edges on all four sides: no edge of a box is ever seen.
// BY NIGHT (Dec 12, 2026; settings: HAZE.night) the same card is drawn once more and adds a little of the night's own
// light where the band is thickest, since a band that only takes light away is not there on a black sky.
// What it lacks is said in its row of parts/PARTS.json.
import { Camera, CustomBlending, DoubleSide, Euler, Matrix4, Mesh, OneFactor, PlaneGeometry, Quaternion, Scene, ShaderMaterial, SrcColorFactor, Vector2, Vector3, ZeroFactor, type IUniform, type WebGLRenderer } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { MOTION } from '../shared/motion';
import { kindSunBody } from '../family/settings';
import { HAZE, type HazeLayer } from './settings';
import { VEIL, createVeil } from './veil';

const RAD = Math.PI / 180;
const TURN = 2 * Math.PI;
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

/** One wave: its share, times the sine of its turns at a place across (widths of the frame). */
const wave = (x: number, [share, waves, turn]: readonly [number, number, number]): number => share * Math.sin(TURN * (waves * x + turn));

/**
 * One layer's cover (0 to 1) at a place of the band, in plain numbers, line for line with the text: `x` across, in
 * widths of the frame; `y` up from the middle of the stage's box, in its heights. `thin`: the share of its thinner
 * stretches it keeps (1 by day; `HAZE.night.thin` in the night's draw).
 */
export function layerAt(layer: HazeLayer, x: number, y: number, thin = 1): number {
  const middle = layer.middle + layer.sway.reduce((sum, w) => sum + wave(x, w), 0);
  const swell = 1 + layer.swell.reduce((sum, w) => sum + wave(x, w), 0);
  const up = y >= middle;
  const half = layer.half * swell * (1 + layer.lumps.reduce((sum, w) => sum + wave(x, w), 0));
  const d = (y - middle) / half;
  return (1 - layer.thin[0] * thin * (0.5 + 0.5 * Math.sin(TURN * (layer.thin[1] * x + layer.thin[2])))) * 2 ** (-(up ? layer.fallUp : layer.fallDown) * d * d);
}

/** How far a layer has crept at a share of the loop, in widths of the frame: its creep a beat, times the beats of a loop, times the wind's word. */
export const creepOf = (layer: HazeLayer, loop: number, wind = 1): number => layer.creep * MOTION.loopBars * MOTION.beatsPerBar * wind * loop;

/** The wind's word on the creep: 1 at 3 mph and under, the wind over 3 above it, 2 at most. No wind told: 1. */
export function windOf(windMph: unknown): number {
  return Number.isFinite(windMph) ? Math.min(HAZE.windMost, Math.max(1, (windMph as number) / HAZE.windMph)) : 1;
}

/** The visibility's word on the cover: whole at `thickM` and under, `clearShare` at `clearM` and over. None told: whole. */
export function thickOf(visibilityM: unknown): number {
  return Number.isFinite(visibilityM) ? 1 - (1 - HAZE.clearShare) * smooth(HAZE.thickM, HAZE.clearM, visibilityM as number) : 1;
}

/**
 * The band's cover (0 to 1) at a place and a share of the loop, in plain numbers, for the tests and the proofs: each
 * layer read at its place this loop and one loop on, mixed by the loop's share; the two layers together as two veils.
 */
export function bandAt(x: number, y: number, loop: number, wind = 1, thick = 1, thin = 1): number {
  let through = 1;
  for (const layer of HAZE.layers) {
    const here = layerAt(layer, x - creepOf(layer, loop, wind), y, thin), on = layerAt(layer, x - creepOf(layer, loop - 1, wind), y, thin);
    through *= 1 - layer.cover * thick * (here + (on - here) * loop);
  }
  return 1 - through;
}

/** A share by the sun's height: none at the first height and beyond it, whole at the second and beyond, eased between. No height told: none. */
const eased = (deg: readonly number[]) => (sunDeg: unknown): number => (Number.isFinite(sunDeg) ? smooth(deg[0], deg[1], sunDeg as number) : 0);

/** How much of the band's drop stands at a sun height (settings: HAZE.night.drop): none from `dropDeg[0]` up, whole from `dropDeg[1]` down. */
export const dropOf = eased(HAZE.night.dropDeg);

/** The night's share of the band's own glow by the sun's height: none at `wholeDeg` and over, whole at `goneDeg` and under. */
export const nightOf = eased([HAZE.night.wholeDeg, HAZE.night.goneDeg]);

/** How much of the low sun's easing stands at a sun height (settings: HAZE.low). */
export const lowOf = eased(HAZE.low);

/** The card's own fade: the share of the cover kept at a place of the unit card (`u`, `v` from 0 to 1). None at its four edges. */
export function cardFade(u: number, v: number): number {
  return smooth(0, HAZE.endFade, 1 - Math.abs(2 * u - 1)) * smooth(0, HAZE.edgeFade, 1 - Math.abs(2 * v - 1));
}

export const HAZE_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const waveText = (x: string, [share, waves, turn]: readonly [number, number, number]): string => `${f(share)} * sin(6.2831853 * (${f(waves)} * ${x} + ${f(turn)}))`;
const sumText = (x: string, waves: readonly (readonly [number, number, number])[]): string => waves.map((w) => waveText(x, w)).join(' + ');
const layerText = (layer: HazeLayer, i: number): string => `float layer${i}(float x, float y, float thin){
  float middle = ${f(layer.middle)} + ${sumText('x', layer.sway)};
  float swell = 1.0 + ${sumText('x', layer.swell)};
  float half_ = ${f(layer.half)} * swell * (1.0 + ${sumText('x', layer.lumps)});
  float d = (y - middle) / half_;
  return (1.0 - ${f(layer.thin[0])} * thin * (0.5 + 0.5 * sin(6.2831853 * (${f(layer.thin[1])} * x + ${f(layer.thin[2])})))) * exp2(-(d > 0.0 ? ${f(layer.fallUp)} : ${f(layer.fallDown)}) * d * d);
}`;
/**
 * uBand: the card's width in widths of the frame, its height in heights of the stage's box, the loop's share, the wind's word. uThick: the visibility's word.
 * What its lines do, in their order (the build sends no note of the text's own, so they stand here).
 * By night the thinner stretches are thinned less, so the lit ribbon runs on off both ends of a narrow frame.
 * uDisc: the body's disc in the picture (its middle and radius, px) and the share taken there; none: the whole card.
 * Under 0: the draw behind the glass, the band left out of the ball's disc by that share (the glass turns what stands behind it over).
 * body: the peach body's own disc inside the ball, where the band takes its own share and leaves its own colour.
 * The draw across the disc reads the band at the disc's own middle all the way across it, so its line through the disc is level, as the
 * picture's is (the lead's D1788: a level haze band seen through the disc; first where the hour ring stands, then on every layout: SEEN on
 * Desktop at 1 PM, the line followed the band's lumps and sloped down to the right across the ball).
 * The wisp: under the line the cut deepens and eases as one leaning wave slides across the disc at the near layer's creep (settings: HAZE.disc.wisp).
 * uNight under 0: the day's draw, what the haze leaves of the light behind it. Over 0: the night's draw, the light it adds.
 */
/** The wisps' creep a loop at the least wind, in widths of the frame: the near layer's own. One wisp passes the disc's middle a loop: its wave is as long as the layer creeps in a loop, so the loop closes at every wind and the speed is the layer's. */
const WISP_CREEP = HAZE.layers[0]!.creep * MOTION.loopBars * MOTION.beatsPerBar;
export const HAZE_FRAG = /* glsl */ `precision highp float;
varying vec2 vUv; uniform vec4 uBand, uDisc; uniform float uThick, uNight, uDrop, uGlass;
${HAZE.layers.map(layerText).join('\n')}
void main(){
  float x = (vUv.x - 0.5) * uBand.x, y = (vUv.y - 0.5) * uBand.y, loop = uBand.z, through = 1.0;
  float thin = uNight > 0.0 ? ${f(HAZE.night.thin)} : 1.0;
  y += uDrop;
  if (uDisc.w > 0.0) x -= (gl_FragCoord.x - uDisc.x) * dFdx(x);
${HAZE.layers.map((layer, i) => `  { float creep = ${f(layer.creep * MOTION.loopBars * MOTION.beatsPerBar)} * uBand.w; through *= 1.0 - ${f(layer.cover)} * uThick * mix(layer${i}(x - creep * loop, y, thin), layer${i}(x - creep * (loop - 1.0), y, thin), loop); }`).join('\n')}
  float fade = smoothstep(0.0, ${f(HAZE.endFade)}, 1.0 - abs(2.0 * vUv.x - 1.0)) * smoothstep(0.0, ${f(HAZE.edgeFade)}, 1.0 - abs(2.0 * vUv.y - 1.0));
  float cover = (1.0 - through) * fade;
  float r = length(gl_FragCoord.xy - uDisc.xy) / uDisc.z, inDisc = 1.0 - smoothstep(1.0 - ${f(HAZE.disc.edge)}, 1.0, r);
  float body = 0.0;
  if (uDisc.w > 0.0) {
    body = 1.0 - smoothstep(${f(HAZE.disc.body.share / HAZE.disc.share - HAZE.disc.body.edge)}, ${f(HAZE.disc.body.share / HAZE.disc.share)}, r);
    cover = smoothstep(${f(HAZE.disc.firm[0])}, ${f(HAZE.disc.firm[1])}, cover);
    cover *= (1.0 + ${f(HAZE.disc.wisp.share)} * (${f(HAZE.disc.wisp.over)} - cover) * sin(6.2831853 * (((vUv.x - 0.5) * uBand.x - x) / (${f(WISP_CREEP)} * uBand.w) - loop) + ${f(HAZE.disc.wisp.lean)} * (gl_FragCoord.y - uDisc.y) / uDisc.z)) * uDisc.w * inDisc * mix(${f(HAZE.disc.most)} * uGlass, ${f(HAZE.disc.body.most)}, body);
  } else if (uDisc.w < 0.0) cover *= 1.0 + uDisc.w * inDisc;
  gl_FragColor = uNight > 0.0 ? vec4(vec3(${HAZE.night.glow.map(f).join(', ')}) * (uNight * smoothstep(${f(HAZE.night.band[0])}, ${f(HAZE.night.band[1])}, -log(max(1.0 - cover, ${f(HAZE.night.least)})))), 1.0) : vec4(mix(vec3(1.0), vec3(${HAZE.left.map(f).join(', ')}) * (1.0 - body) + vec3(${HAZE.disc.body.left.map(f).join(', ')}) * body, cover), 1.0);
}`;

/** The card's model: the stage's box where it stands and as it is turned, as wide as the box and `HAZE.tall` of its heights tall. */
export function cardModel(object: WorldObject, into = new Matrix4()): Matrix4 {
  const [rx, ry, rz] = object.at.rotation;
  return into.compose(new Vector3(...object.at.position), new Quaternion().setFromEuler(new Euler(rx * RAD, ry * RAD, rz * RAD, 'XYZ')), new Vector3(object.box[0] * object.at.scale[0], HAZE.tall * object.box[1] * object.at.scale[1], 1));
}

/** The frame's width at a distance before the camera, metres: twice the distance over the projection's first number. */
export const frameWidthAt = (camera: Camera, distanceM: number): number => (2 * distanceM) / camera.projectionMatrix.elements[0]!;

/** The loop's share of a frame (0 to 1). */
export const loopOf = (frame: Pick<WorldFrame, 'motionBars'>): number => ((((frame.motionBars as number) / MOTION.loopBars) % 1) + 1) % 1;

/** A share by the sun's height in a pass: the frame's own word where it gives one, else the light's. */
const sunOf = (pass: PartPass, of: (deg: unknown) => number): number => (pass.shared.bySun ? pass.shared.bySun(of) : of(pass.shared.light?.sunAltitudeDeg));

/** The drawer: one card an object of the part. */
export function createHazeBandDrawer(context: PartContext): PartDrawer {
  const { renderer } = context;
  // What is drawn is multiplied into the frame: the frame's colour times this text's.
  const material = new ShaderMaterial({ vertexShader: HAZE_VERT, fragmentShader: HAZE_FRAG, transparent: true, depthWrite: false, side: DoubleSide,
    blending: CustomBlending, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    uniforms: { uBand: { value: [1, 1, 0, 1] }, uThick: { value: 1 }, uNight: { value: 0 }, uDisc: { value: [0, 0, 1, 0] }, uDrop: { value: 0 }, uGlass: { value: 1 } } });
  const uniforms = material.uniforms as Record<'uBand' | 'uThick' | 'uNight' | 'uDisc' | 'uDrop' | 'uGlass', IUniform>;
  // One draw of the card. With no night told: what is drawn is multiplied into the frame. With a night: the night's draw of the same card
  // and text, added to the frame (settings: HAZE.night).
  const drawOnce = (camera: Camera, night = 0) => {
    material.blendSrc = night ? OneFactor : ZeroFactor; material.blendDst = night ? OneFactor : SrcColorFactor; uniforms.uNight.value = night;
    renderer.render(scene, camera); made = true; last.draws += 1;
  };
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const door = new Camera(), at = new Vector3(), size = new Vector2();
  // The body's disc in the picture (settings: HAZE.disc): its middle and radius in px and the share taken, or null with no body in the frame.
  const discOf = (pass: PartPass): [number, number, number, number] | null => {
    const body = (pass.frame.objects as WorldFrame['objects'] | undefined)?.find((o) => o.part === HAZE.disc.row);
    const here = sunOf(pass, (deg) => kindSunBody('haze', deg));
    if (!body || !(here > 0)) return null;
    const image = renderer.getRenderTarget() ?? renderer.getDrawingBufferSize(size);
    const far = -at.set(...body.at.position).applyMatrix4(pass.camera.matrixWorldInverse).z;
    if (!(far > 0)) return null;
    const radius = (HAZE.disc.share * body.box[0] * body.at.scale[0] * pass.camera.projectionMatrix.elements[5]! * image.height) / (2 * far);
    at.applyMatrix4(pass.camera.projectionMatrix);
    return [(at.x + 1) * image.width / 2, (at.y + 1) * image.height / 2, radius, here * (body.arrival ? body.arrival.opacity : 1)];
  };
  let made = false, last = { bands: 0, draws: 0 };
  const veil = createVeil(renderer);
  return {
    passes: HAZE.passes,
    draw(pass: PartPass) {
      if (pass.name === HAZE.passes[0]) last = { bands: pass.objects.length, draws: 0 };
      // D687 (lab): after the glass, the veil before the Moon alone (./veil.ts); the band itself is not drawn again.
      // Only in a frame with a band of Haze's own: every drawer is called in its passes whatever the frame holds, and
      // without this Haze's pale veil lay over Smoke's Moon as well (SEEN Dec 12, 2026, 8:36 PM MT).
      // Row 509 (Dec 14, 2026): by night the veil also holds the ball's unlit glass under the sky behind it, where the
      // glass gathered the lit band into one level streak across the unlit side (./veil.ts, `lid`).
      const air = pass.frame.air, night = sunOf(pass, nightOf);
      const front = pass.name === VEIL.pass;
      if (front && pass.objects.length > 0) last.draws += veil.draw(pass, VEIL.kinds.haze, night);
      // After the glass, by day: the band once more, across the body's disc alone (settings: HAZE.disc).
      // Behind the glass, by day: the band is left out of the ball's disc, so the glass is clear over the band's head.
      const disc = pass.name === HAZE.passes[0] ? null : discOf(pass);
      if (front && !disc) return;
      if (disc && !front) disc[3] *= -1;
      uniforms.uDisc.value = disc ?? [0, 0, 1, 0]; material.depthTest = !front;
      // As the night comes the whole band goes down, to lie under the Moon's foot before the Moon shows (settings: HAZE.night.drop).
      uniforms.uDrop.value = HAZE.night.drop * sunOf(pass, dropOf);
      for (const object of pass.objects) {
        const wide = object.box[0] * object.at.scale[0], high = object.box[1] * object.at.scale[1];
        if (!(wide > 0) || !(high > 0)) continue;
        cardModel(object, mesh.matrix);
        // How far before the camera the card's middle stands, along the view.
        const distance = -at.setFromMatrixPosition(mesh.matrix).applyMatrix4(pass.camera.matrixWorldInverse).z;
        if (!(distance > 0)) continue;
        // `ring` (the scene's word, where the hour ring stands on the frame; the lead's D1806, 4): the band is drawn across the ball alone, after
        // the glass, so nothing of it lies across the ring; the glass about the body keeps a share of its own there (settings: HAZE.ringGlass), and
        // the draw goes with the day.
        const ring = object.values.ring;
        if (ring && !front) continue;
        uniforms.uGlass.value = ring ? HAZE.ringGlass : 1;
        uniforms.uBand.value = [wide / frameWidthAt(pass.camera, distance), HAZE.tall, loopOf(pass.frame), windOf(object.values.windMph ?? air?.windMph)];
        // With the sun low the band takes less (settings: HAZE.low).
        uniforms.uThick.value = (ring ? 1 - night : 1) * thickOf(air?.visibilityM) * (1 - HAZE.low[2] * sunOf(pass, lowOf)) * (object.arrival ? object.arrival.vapour * object.arrival.opacity : 1);
        drawOnce(pass.camera);
        if (night > 0 && !front) drawOnce(pass.camera, night);
      }
    },
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): one ask with the card at no size, so no pixel is
    // drawn: the program and the card's buffers are made here, and none on the frame where the band arrives.
    warmBuffers(_renderer: WebGLRenderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      const auto = renderer.autoClear;
      renderer.autoClear = false; mesh.matrix.makeScale(0, 0, 0);
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    info: () => ({ part: HAZE.part, ...last }),
    dispose() { material.dispose(); mesh.geometry.dispose(); veil.dispose(); },
  };
}

/** Gives the haze's built part its drawer. */
export function registerHazeParts(register: (name: string, factory: PartFactory) => void): void {
  register(HAZE.part, createHazeBandDrawer);
}
