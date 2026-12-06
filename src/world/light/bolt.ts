// The lightning's channel as it is seen (kit/03-METHOD.md part 6, the bolt; kit/spec/MOTION.md 3.8; the lead's ruling
// D3 of Dec 6, 2026, 7:35 AM MT: one main channel unbroken from the core to the water, and 2 to 4 fine side forks
// that die out, one or two of them large enough to be seen at a glance).
//
// The path is METHOD's: a line split again and again with smaller sideways steps. Its shape is fixed for a flash and
// new for the next: a formula of the seed and the flash's own start, nothing else. It is drawn as a thin ribbon that
// faces the camera, a near white core with a soft violet glow round it, in the front pass and in the mirror's, so
// the water carries its image, with a glare where it meets the water. Its drawing lights nothing: the light a strike
// gives the scene is in light(), the flash's sources and its foot (./lightning.ts) and the channel's own places
// along its line (channelLights, below).
import * as THREE from 'three';
import { hashSeed, hashToUnit } from '../../core/random';
import { GUARD } from '../shared/glsl';
import type { NearLight } from './bodies';
import { LIGHTNING, type Flash, type FlashBody, type Stroke } from './lightning';

/**
 * The channel's numbers. Starting numbers, by eye on the picture (Showcase Thunderstorm).
 * - `splits`: how many times the line is split (6: 64 pieces, so the line is broken at a small scale as the picture's is); `sway`: the first sideways step, a share of the
 *   channel's length; `rough`: each split's step as a share of the one before; `depth`: the step toward the eye as
 *   a share of the step across.
 * - `forks`: the least and the most side forks; `large`: how many of them are seen at a glance. `rootAt`: where
 *   along the channel a fork may leave it (shares from the core to the water). `largeLength`, `fineLength`: a fork's
 *   length, shares of the channel's; `lean`: how far it runs sideways for each length it falls; `fineShare`: a hair
 *   fine fork's width and light as shares of the channel's. A fork thins and dims to nothing at its end.
 * - `corePx`: the white core's width and `glowPx`: the sheath's whole width, both px at a frame `glowAtPx` high and
 *   scaled with the frame's height (METHOD's 1.5 px core is a CSS px: 3 of the capture's, and the white it burns to in the grade stands wider than the number); `glowShare`: the
 *   sheath's light at the core's edge, a share of its own colour; `glowBow`: the power of its fall across. MEASURED
 *   on the picture (Showcase Thunderstorm, 2816 x 1584, mean of the three channels of 255, three rows of the
 *   channel under the cloud): the core 4 to 8 px wide at 250, then 200 at 3 px out, 180 at 6, 150 at 12, 125 at 20,
 *   and 105 at 30 where the sky far from it is 65. So a white core in a violet sheath that falls slowly.
 * - `across`: over how many pieces each way the ribbon's heading is taken (see the drawer's build); `root`: the
 *   share of the channel's length over which its light rises from nothing at the heart, so it has no cut end
 *   standing in the open inside the body (the burst it grows out of in the picture is the vapour's to light).
 * - `core`, `glow`: their linear colours as shown (after the hour's exposure: the pipeline gives them over it): the
 *   picture's near white and its violet (LIGHTNING.rgb's hue).
 * - `growS`: on a strike's first stroke the channel runs to the water over this long (2 frames at 60): half of it on
 *   the first frame.
 * - `foot`: the glare where the channel meets the water (the lead's c of 10:05 AM MT, Dec 6: the picture has a bright
 *   splash at the foot). A soft half disc of light that stands on the water at the foot and falls to nothing at its
 *   rim, so nothing far from the bolt is lit by it. `reach`: its half width, a share of the channel's length; `flat`:
 *   its height as a share of that; `bow`: the power of its fall from the middle; `light`: its linear colour at the
 *   middle as shown; `hot`: how much of the core's white the middle takes. Lit only once the channel has reached the
 *   water (`from` of its run: the run's last step is a hair under 1 by the frame's clock).
 * - `image`: the channel's and the glare's image in the water (the picture has a long image down the water). The
 *   water draws out and dims what stands over it (its column), so a line one px wide left nothing: in the mirror's
 *   pass the ribbon is `glowPx` wide (as the seen one's is given) with a core of `core` of that, and gives `gain`
 *   times the light, with `glow` for the sheath's share (so the image is the violet's more than the core's white), and the glare gives `footGain` times its light at
 *   `footWide` of its width (the water's column spreads it again) and `footTall` times its height: a narrow
 *   column of light over the foot. MEASURED Dec 6: the image the water gives is about 200 px wide of 2816 with
 *   straight sides whatever the source's width (its column reads a blurred copy of the mirror), where the
 *   picture's is a broken streak 70 to 150 px wide: the width is the water's read, not these numbers.
 *   `footWide` 1 and `footGain` 5 (they were 0.3 and 10) are the water's ask of Dec 6, 2026, 2:20 PM MT: once the
 *   water reads the image tight in a box round the foot, its bars need the glare at its own width and tall in the
 *   mirror's pass, at half that gain (STATED by the water's builder from its trial b5; not drawn here).
 * - `light`: the channel's own light in light() (the lead's order of 12:25 PM MT, Dec 6: nothing stood along the
 *   channel between the heart in the cloud and the foot on the water, so the rain beside the bolt at mid height took
 *   almost nothing). `places`: how many falling places of light stand on the main line; `span`: between which
 *   shares of the way from the heart to the water (the heart and the foot have their own, ./lightning.ts);
 *   `radius`: a place's radius, a share of the channel's length (its light falls by the square of the distance
 *   beyond it, so nothing far from the bolt is whitened), no less than half the step between two places so
 *   the eye reads a line of light and not beads; `share`: a place's light, a share of the flash's own
 *   (LIGHTNING.rgb, by the strokes and the hour's exposure as the channel's seen light is). Why two places and
 *   no more: light() carries ten (the sky's NEAR.count) and the week's suns must keep theirs. MEASURED Dec 6 on
 *   Thunderstorm, frame 1321, iPad and iPhone: the ring asks 2, the suns 4, the flash's source and foot 2; with
 *   four places here two suns were dropped for the stroke's length, with two none is.
 */
export const BOLT = {
  splits: 6,
  sway: 0.14,
  rough: 0.52,
  depth: 0.3,
  forks: [2, 4] as const,
  large: [1, 2] as const,
  rootAt: [0.3, 0.85] as const,
  largeLength: [0.22, 0.34] as const,
  fineLength: [0.07, 0.14] as const,
  lean: [0.45, 0.95] as const,
  fineShare: 0.6,
  corePx: 2.5,
  glowPx: 60,
  glowAtPx: 1080,
  glowShare: 0.25,
  glowBow: 3.7,
  across: 6,
  root: 0.12,
  core: [3.4, 3.3, 3.7] as const,
  glow: [1.1, 0.7, 1.8] as const,
  growS: 2 / 60,
  foot: { reach: 0.06, flat: 1.0, bow: 3, light: [4.0, 3.5, 5.6] as const, hot: 0.8, from: 0.999 },
  image: { glowPx: 78, core: 0.026, gain: 2, glow: 0.3, footGain: 5, footWide: 1, footTall: 8 },
  light: { places: 2, span: [0.3, 0.9] as const, radius: 0.15, share: 0.6 },
} as const;

type V3 = [number, number, number];
/** One line of the channel: its points from its root on, each point's share of width and light (1 on the main channel, falling to 0 at a fork's end), and how far along the channel from the core each stands (0 to 1; a fork's points count from its root's share on). */
export interface BoltLine { points: V3[]; share: number[]; along: number[] }

/** A line from `a` to `b` split `splits` times, each new point stepped sideways (across, and a share toward the eye) by a seeded step that shrinks by `rough` each time. `step`: the first step, metres. */
function splitLine(a: V3, b: V3, step: number, own: number, key: number, line: number): V3[] {
  let points: V3[] = [a, b], size = step;
  for (let level = 0; level < BOLT.splits; level++) {
    const next: V3[] = [];
    for (let i = 0; i + 1 < points.length; i++) {
      const p = points[i], q = points[i + 1], n = line * 4096 + level * 256 + i;
      const dx = (hashToUnit(own, key, n * 2) * 2 - 1) * size, dz = (hashToUnit(own, key, n * 2 + 1) * 2 - 1) * size * BOLT.depth;
      next.push(p, [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + dz]);
    }
    next.push(points[points.length - 1]);
    points = next; size *= BOLT.rough;
  }
  return points;
}

/** The channel of the strike that starts at `startBars`, from `top` (the flash's place inside the cloud) to `foot` (on the water): the main line first, then its forks. The same seed and start give the same lines. */
export function boltLines(seed: number, startBars: number, top: V3, foot: V3): BoltLine[] {
  const own = hashSeed(seed, 'lightning.bolt'), key = Math.round(startBars * 1024);
  const length = Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]);
  const main = splitLine(top, foot, BOLT.sway * length, own, key, 0), last = main.length - 1;
  const lines: BoltLine[] = [{ points: main, share: main.map(() => 1), along: main.map((_, i) => i / last) }];
  const unit = (n: number) => hashToUnit(own, key, 900000 + n), between = (r: readonly [number, number], t: number) => r[0] + (r[1] - r[0]) * t;
  const forks = BOLT.forks[0] + Math.floor(unit(0) * (BOLT.forks[1] - BOLT.forks[0] + 1));
  const large = Math.min(forks, BOLT.large[0] + Math.floor(unit(1) * (BOLT.large[1] - BOLT.large[0] + 1)));
  for (let f = 0; f < forks; f++) {
    // The roots stand in their own stretches of the channel, in order, so no two forks leave from one point.
    const at = between(BOLT.rootAt, (f + unit(10 + f * 8)) / forks), root = Math.min(last - 1, Math.round(at * last)), from = main[root];
    const big = f < large, reach = between(big ? BOLT.largeLength : BOLT.fineLength, unit(11 + f * 8)) * length;
    const side = unit(12 + f * 8) < 0.5 ? -1 : 1, lean = between(BOLT.lean, unit(13 + f * 8));
    const fall = Math.min(reach / Math.hypot(1, lean), from[1] - foot[1]); // a fork never goes under the water
    const to: V3 = [from[0] + side * lean * fall, from[1] - fall, from[2] + (unit(14 + f * 8) * 2 - 1) * fall * BOLT.depth];
    const points = splitLine(from, to, BOLT.sway * reach, own, key, f + 1), end = points.length - 1, whole = big ? 1 : BOLT.fineShare;
    lines.push({ points, share: points.map((_, i) => whole * (1 - i / end)), along: points.map((_, i) => root / last + (1 - root / last) * (i / end) * (reach / length)) });
  }
  return lines;
}

/**
 * Where a strike's channel meets the water, on the water's own level, or null when no strike is among `flashes`:
 * the place the glare stands on and the channel's image in the water falls from. Across as the heart's own place,
 * as the foot's light in lightningLights (./lightning.ts) is.
 */
export function strikeFoot(flashes: readonly Flash[], body: FlashBody): V3 | null {
  const strike = flashes.find((flash) => flash.name === LIGHTNING.strike), h = LIGHTNING.heart;
  if (!strike) return null;
  return [body.middle[0] + (h.at[0] + h.spread[0] * strike.spot[0]) * body.widthM, body.waterY, body.middle[2] + (h.at[2] + h.spread[2] * strike.spot[2]) * body.widthM];
}

/** The channel's light now, a share of its full light: the strokes alone (no afterglow: the channel is lit no longer than a stroke's fade). */
export function boltShare(strokes: readonly Stroke[], sinceS: number): number {
  let share = 0;
  for (const stroke of strokes) { const d = sinceS - stroke.atS; if (d >= 0 && d < LIGHTNING.fadeS) share = Math.max(share, stroke.share * (1 - d / LIGHTNING.fadeS)); }
  return share;
}
/**
 * The channel's own light as light() takes it: BOLT.light.places falling places on the main line of the strike that
 * starts at `startBars`, each only where the channel has run to (`grown`). `share`: the channel's light now (the
 * strokes' by the hour's exposure). Empty while the channel gives no light.
 */
export function channelLights(seed: number, startBars: number, top: V3, foot: V3, share: number, grown: number): NearLight[] {
  if (share <= 0) return [];
  const main = boltLines(seed, startBars, top, foot)[0], last = main.points.length - 1, c = BOLT.light;
  const length = Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]), k = share * c.share;
  const lights: NearLight[] = [];
  for (let n = 0; n < c.places; n++) {
    const along = c.span[0] + (c.span[1] - c.span[0]) * ((n + 0.5) / c.places);
    if (along > grown) continue;
    const p = main.points[Math.round(along * last)];
    lights.push({ centreM: [p[0], p[1], p[2]], radiusM: c.radius * length, colour: [LIGHTNING.rgb[0] * k, LIGHTNING.rgb[1] * k, LIGHTNING.rgb[2] * k] });
  }
  return lights;
}
/** How much of the channel has run from the core toward the water, 0 to 1: half on the strike's first frame, all of it `growS` on. */
export const boltGrown = (sinceS: number): number => Math.min(1, Math.max(0, 0.5 + sinceS / BOLT.growS));

const VERT = /* glsl */ `
attribute vec3 aDir;
attribute vec3 aLook; // x: the side of the ribbon (-1, 1), y: this point's share of width and light, z: how far along the channel
uniform vec2 uRT;
uniform float uHalfPx;
varying vec3 vLook;
void main(){
  vec4 a = projectionMatrix * viewMatrix * vec4(position, 1.0);
  vec4 b = projectionMatrix * viewMatrix * vec4(position + aDir, 1.0);
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRT;
  d = d / max(length(d), 1e-6);
  a.xy += vec2(-d.y, d.x) * (aLook.x * uHalfPx * mix(0.5, 1.0, aLook.y) * 2.0) / uRT * a.w;
  gl_Position = a;
  vLook = aLook;
}`;
const FRAG = /* glsl */ `
precision highp float;
${GUARD}uniform vec3 uCore;
uniform vec3 uGlow;
uniform vec4 uBolt; // x: the channel's light now, y: how much of it has run, z: the core's half width as a share of the ribbon's, w: the glow's share
varying vec3 vLook;
void main(){
  float across = abs(vLook.x);
  float core = 1.0 - smoothstep(uBolt.z * 0.5, uBolt.z * 1.5, across);
  float glow = safePow(1.0 - across, ${BOLT.glowBow.toFixed(2)}) * uBolt.w;
  float seen = uBolt.x * vLook.y * step(vLook.z, uBolt.y) * smoothstep(0.0, ${BOLT.root.toFixed(3)}, vLook.z);
  gl_FragColor = vec4((uCore * core + uGlow * glow) * seen, 0.0);
}`;

// The glare at the foot: a quad that faces the camera across and stands on the water.
const FOOT_VERT = /* glsl */ `
attribute vec2 aCorner; // x: -1 to 1 across, y: 0 to 1 up
uniform vec3 uFootAt;
uniform vec2 uFootSize; // half width and height, metres
varying vec2 vCorner;
void main(){
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  right = right / max(length(right.xz), 1e-6); right.y = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(uFootAt + right * (aCorner.x * uFootSize.x) + vec3(0.0, aCorner.y * uFootSize.y, 0.0), 1.0);
  vCorner = aCorner;
}`;
const FOOT_FRAG = /* glsl */ `
precision highp float;
${GUARD}uniform vec3 uCore;
uniform vec3 uFootLight;
uniform vec3 uFootLook; // x: the glare's light now, y: the power of its fall, z: the core's share at the middle
varying vec2 vCorner;
void main(){
  float fall = safePow(max(1.0 - length(vCorner), 0.0), uFootLook.y);
  gl_FragColor = vec4(mix(uFootLight, uCore, uFootLook.z * fall) * (fall * uFootLook.x), 0.0);
}`;

/** The channel's drawer for one pipeline: `set` gives it the strike of the frame (or null: nothing is drawn), `scene` is what the passes render. */
export function createBolt() {
  const geometry = new THREE.BufferGeometry();
  const uniforms = { uRT: { value: new THREE.Vector2(1, 1) }, uHalfPx: { value: 1 }, uCore: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Vector3() }, uBolt: { value: new THREE.Vector4() } };
  const footUniforms = { uCore: uniforms.uCore, uFootAt: { value: new THREE.Vector3() }, uFootSize: { value: new THREE.Vector2(1, 1) }, uFootLight: { value: new THREE.Vector3() }, uFootLook: { value: new THREE.Vector3() } };
  // The light is added, and the target's fourth channel is left as it stands (the mirror's and the scene's are others' marks).
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const footGeometry = new THREE.BufferGeometry();
  footGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  footGeometry.setAttribute('aCorner', new THREE.Float32BufferAttribute([-1, 0, 1, 0, 1, 1, -1, 1], 2));
  footGeometry.setIndex([0, 1, 2, 0, 2, 3]);
  const footMaterial = material.clone();
  footMaterial.vertexShader = FOOT_VERT; footMaterial.fragmentShader = FOOT_FRAG; footMaterial.uniforms = footUniforms;
  const footMesh = new THREE.Mesh(footGeometry, footMaterial);
  footMesh.frustumCulled = false; footMesh.matrixAutoUpdate = false;
  const scene = new THREE.Scene(); scene.add(mesh); scene.add(footMesh);
  let built = '', lit = false;
  // The frame's own numbers, kept so the mirror's pass can ask for its wider, brighter image and give them back.
  const own = { half: 1, scale: 1, share: 0, grown: 0, foot: 0, reach: 1 };
  const build = (lines: readonly BoltLine[]) => {
    const position: number[] = [], dir: number[] = [], look: number[] = [], index: number[] = [];
    for (const line of lines) {
      const base = position.length / 3, n = line.points.length;
      for (let i = 0; i < n; i++) {
        // The ribbon is set out across the line's heading over a few pieces each way, not its own kink's: a sheath wider
        // than a piece is long folded over itself at each sharp kink and showed as a star of spikes there.
        const p = line.points[i], before = line.points[Math.max(0, i - BOLT.across)], after = line.points[Math.min(n - 1, i + BOLT.across)];
        const d = [after[0] - before[0], after[1] - before[1], after[2] - before[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
        for (const side of [-1, 1]) { position.push(p[0], p[1], p[2]); dir.push(d[0] / len * 0.01, d[1] / len * 0.01, d[2] / len * 0.01); look.push(side, line.share[i], line.along[i]); }
        if (i + 1 < n) { const v = base + i * 2; index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
      }
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('aDir', new THREE.Float32BufferAttribute(dir, 3));
    geometry.setAttribute('aLook', new THREE.Float32BufferAttribute(look, 3));
    geometry.setIndex(index);
  };
  return {
    scene,
    /** True while a strike's channel gives light this frame. */
    get lit() { return lit; },
    /** The frame's strike: the seed, its start, its place and foot, its light now (over the hour's exposure), how much has run, and the drawn size. Null: no channel this frame. */
    set(strike: { seed: number; startBars: number; top: V3; foot: V3; share: number; grown: number; exposure: number; widthPx: number; heightPx: number } | null) {
      lit = strike !== null && strike.share > 0;
      if (!strike || !lit) return;
      const key = `${strike.seed}:${strike.startBars}:${strike.top.join(',')}:${strike.foot.join(',')}`;
      if (key !== built) { build(boltLines(strike.seed, strike.startBars, strike.top, strike.foot)); built = key; }
      const half = (BOLT.glowPx / 2) * (strike.heightPx / BOLT.glowAtPx), over = 1 / Math.max(strike.exposure, 1e-9);
      uniforms.uRT.value.set(strike.widthPx, strike.heightPx); uniforms.uHalfPx.value = half;
      uniforms.uCore.value.set(BOLT.core[0] * over, BOLT.core[1] * over, BOLT.core[2] * over);
      uniforms.uGlow.value.set(BOLT.glow[0] * over, BOLT.glow[1] * over, BOLT.glow[2] * over);
      uniforms.uBolt.value.set(strike.share, strike.grown, BOLT.corePx / BOLT.glowPx, BOLT.glowShare);
      // The glare at the foot: there only once the channel has run to the water.
      const length = Math.hypot(strike.top[0] - strike.foot[0], strike.top[1] - strike.foot[1], strike.top[2] - strike.foot[2]);
      own.half = half; own.scale = strike.heightPx / BOLT.glowAtPx; own.share = strike.share; own.grown = strike.grown; own.foot = strike.grown >= BOLT.foot.from ? strike.share : 0;
      footUniforms.uFootAt.value.set(strike.foot[0], strike.foot[1], strike.foot[2]);
      own.reach = BOLT.foot.reach * length;
      footUniforms.uFootSize.value.set(own.reach, own.reach * BOLT.foot.flat);
      footUniforms.uFootLight.value.set(BOLT.foot.light[0] * over, BOLT.foot.light[1] * over, BOLT.foot.light[2] * over);
      footUniforms.uFootLook.value.set(own.foot, BOLT.foot.bow, BOLT.foot.hot);
    },
    /** Which pass draws next: the mirror's takes the wider, brighter image (BOLT.image), every other the channel as it is seen. */
    mirrored(on: boolean) {
      uniforms.uHalfPx.value = on ? (BOLT.image.glowPx / 2) * own.scale : own.half;
      uniforms.uBolt.value.set(own.share * (on ? BOLT.image.gain : 1), own.grown, on ? BOLT.image.core : BOLT.corePx / BOLT.glowPx, on ? BOLT.image.glow : BOLT.glowShare);
      footUniforms.uFootLook.value.x = own.foot * (on ? BOLT.image.footGain : 1);
      footUniforms.uFootSize.value.set(own.reach * (on ? BOLT.image.footWide : 1), own.reach * BOLT.foot.flat * (on ? BOLT.image.footTall : 1));
    },
    dispose() { geometry.dispose(); material.dispose(); footGeometry.dispose(); footMaterial.dispose(); },
  };
}
