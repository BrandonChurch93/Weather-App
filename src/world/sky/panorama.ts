// The sky's panorama: the air and the sky's own cloud drawn once a frame for every direction above the horizon,
// with a small blurred copy, so the glass, the rain and the water read the sky as one texture read
// (kit/03-METHOD.md part 4). Fixed to the world, not to the camera: across is the bearing, up is the sine of the height.
// The sun's disc is not in it; the reader adds it by formula at its true size (../light/env.ts).
import * as THREE from 'three';
import { COPY_FRAG, FULLSCREEN_VERT, GUARD } from '../shared/glsl';
import { GRADE } from '../light/settings';
import { SHADE_BLOCKS_MOST, SHADE_GLSL } from '../shared/shade';
import { AIR, AURORA_MAP, PANORAMA, SHADE_NEED } from './constants';
import { SHADE_FIT_GLSL } from './shade';
import { AURORA_CURTAINS, SKY } from './shaders';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

export interface SkyPanorama {
  /** Spread these beside the one light's uniforms in every shader that includes ENV_PANO. */
  readonly uniforms: { uPano: { value: THREE.Texture }; uPanoSoft: { value: THREE.Texture }; uAuroraMap: { value: THREE.Texture } };
  /** Draws the panorama whole, or one of its strips (0 to PANORAMA.strips - 1), then its blurred copy. */
  /**
   * `door` is the pipeline's door (../pipeline.ts, `warm`), one scene a call, 1 to PANORAMA_DOOR_SCENES: the lights'
   * pass, the map's and the amount's (a frame may never need them, so their programs are made there), the sky, its
   * soft copy. A door asks the card for one program a call at the most (the lead's ruling of Dec 7, 2026, 7:52 PM MT).
   */
  draw(renderer: THREE.WebGLRenderer, u: Record<string, { value: unknown }>, strip?: number, door?: number, cross?: PanoramaCross | null): void;
  dispose(): void;
}

/**
 * The two ends of a cross-over for the panorama (O27). `to` and `from` write that end's holders (`from(true)` at the
 * loop of the move's first frame); `back` leaves them as the frame's. The leaving end is a picture kept for `key`,
 * drawn once a move, and laid over the arriving one by `fromPart`.
 */
export interface PanoramaCross { to(): void; from(first?: boolean): void; back(): void; fromPart: number; key: string }

/** A material laid over what stands by `part` (the card's own blend, by a constant); with no part, as it was. */
export function mixBy(m: THREE.ShaderMaterial, part?: number): void {
  const on = part !== undefined;
  m.blending = on ? THREE.CustomBlending : THREE.NormalBlending;
  m.blendSrc = on ? THREE.ConstantAlphaFactor : THREE.SrcAlphaFactor;
  m.blendDst = on ? THREE.OneMinusConstantAlphaFactor : THREE.OneMinusSrcAlphaFactor;
  m.blendAlpha = part ?? 0;
}

/** The place of a direction in the panorama, 0 to 1 across and up. The GLSL `panoUv` is the same formula. */
export function panoramaUv(d: readonly [number, number, number]): [number, number] {
  const l = Math.hypot(d[0], d[1], d[2]) || 1;
  const across = Math.abs(d[0]) + Math.abs(d[2]) > 1e-9 ? Math.atan2(d[0], d[2]) / (2 * Math.PI) + 0.5 : 0.5;
  return [across, Math.max(d[1] / l, 0)];
}

/** The direction a place in the panorama stands for. */
export function panoramaDirection(across: number, up: number): [number, number, number] {
  const y = Math.min(Math.max(up, 0), 1), r = Math.sqrt(Math.max(1 - y * y, 0)), a = (across - 0.5) * 2 * Math.PI;
  return [Math.sin(a) * r, y, Math.cos(a) * r];
}

/** The texels of strip i: [x, y, width, height]. The strips tile the panorama with no gap and no overlap. */
export function panoramaStrip(i: number): [number, number, number, number] {
  const w = PANORAMA.width / PANORAMA.strips;
  return [Math.round(i * w), 0, Math.round((i + 1) * w) - Math.round(i * w), PANORAMA.height];
}

/**
 * The soft shade's three numbers a frame (SHADE_NEED, SHADE_FORM): one texel, the depth of the scene's one field at
 * the frame's top (red), the size of its pool of light as a share of the most (green) and the horizon's depth as a
 * share of the top's (blue). A block's own need: the scene behind it is worked at a grid of
 * places in the block's rectangle, each place's ray by the frame's own camera (its focal length, its axis and its
 * turn, CSS px of the frame), and its light is carried through the last pass's own steps (the frame's exposure, the
 * tone curve of ../light/post.ts, its saturation and its contrast) to the relative luminance the screen shows. Over
 * the limit, the share of the light that the brightest place keeps at the limit is found by halving, and the need is
 * what the block gives up: 0 for a block under its limit. A place under the horizon is worked from the sky's own
 * light mirrored at the horizon with the sea's share at 1 (the lead's ruling of 10:05 AM MT, Dec 6, 2026).
 * The blocks give the field no form (the lead's ruling of 11:40 AM MT, Dec 6, 2026); they fit its numbers:
 * the pool is the largest that leaves every block that needs shade in the field's whole depth, and no smaller than
 * SHADE_FORM.poolLeast of the showcase's box (a block nearer than that stands in the pool's fall and gets what the
 * field gives there: the shadow on its type is the frame's, SCREENS 8's third means); the depth is the deepest need
 * of the blocks, each by how wholly it stands outside the pool (SHADE_FORM.countFrom) and by the field's share at
 * its own height. A block counts by its own share, so nothing of the field starts or ends at one frame.
 */
const SHADE_CAM = /* glsl */ `
uniform vec4 uSoftShadeCam;  // the focal length, the axis's column, the axis's row (CSS px of the frame); the frame's exposure
`;
/** The places of the blocks the amount's pass reads: a column a place of a block (across by down), a row a block. */
export const SHADE_LIGHTS = { width: SHADE_NEED.across * SHADE_NEED.down, height: SHADE_BLOCKS_MOST } as const;
/**
 * The sky's light at every place of every block, drawn once into SHADE_LIGHTS: the amount's pass reads the texels, so
 * the sky's text stands in this small program once and not in the amount's loops. Every row is drawn; the amount
 * reads the rows of the frame's own blocks. A texel is the light over a power of two and that power in its last
 * number (the brightest channel between a half and 1), so a target of bytes holds a light to one part in 255 of
 * itself at the worst, however bright, and a target of floats holds it as it would hold the light itself.
 */
export const SHADE_LIGHTS_FRAG = /* glsl */ `${GUARD}${SKY}${SHADE_CAM}
uniform vec4 uSoftShadeTurn; // the cosine and the sine of the camera's yaw, then of its pitch down
uniform float uSkyPass;      // 1 for the lights' pass, 0 for the panorama's own sky (one program serves both)
varying vec2 vUv;
// The ray of a place of the frame, CSS px from its top left: the camera's own, pitched down and then turned.
vec3 shadeRay(vec2 p){
  vec3 c = vec3(p.x - uSoftShadeCam.y, uSoftShadeCam.z - p.y, -uSoftShadeCam.x);
  c = vec3(c.x, c.y * uSoftShadeTurn.z + c.z * uSoftShadeTurn.w, c.z * uSoftShadeTurn.z - c.y * uSoftShadeTurn.w);
  return safeNormalize(vec3(c.x * uSoftShadeTurn.x + c.z * uSoftShadeTurn.y, c.y, c.z * uSoftShadeTurn.x - c.x * uSoftShadeTurn.y));
}
// The sky's two passes are one program with one call of skyBody: the card makes the sky's text once and not twice
// (R45: each of the two was a wait of its own as the page opened, MEASURED Dec 30, 2026 on the T4, 11:56 AM MT).
void main(){
  vec3 d;
  if(uSkyPass > 0.5){
    vec4 r = uSoftShadeBlocks[int(gl_FragCoord.y)];
    float a = floor(gl_FragCoord.x / ${SHADE_NEED.down}.0), b = floor(gl_FragCoord.x) - a * ${SHADE_NEED.down}.0;
    d = shadeRay(r.xy + r.zw * vec2(a * ${(1 / (SHADE_NEED.across - 1)).toFixed(6)}, b * ${(1 / (SHADE_NEED.down - 1)).toFixed(6)}));
    // Under the horizon: the sky the sea mirrors there, the sea's share taken as 1.
    d = vec3(d.x, abs(d.y), d.z);
  } else {
    // The panorama's place: across is the bearing, up the sine of the height.
    float y = clamp(vUv.y, 0.0, 1.0), r = sqrt(max(1.0 - y * y, 0.0)), a = (vUv.x - 0.5) * 6.28318530718;
    d = vec3(sin(a) * r, y, cos(a) * r);
  }
  d = skyTurn(d); // the stage's line into the sky's rest frame (fault 180), as skyBlendWith turns it
  vec3 up = uSkyPass > 0.5 ? vec3(d.x, max(d.y, 0.0), d.z) : d;
  vec3 pass;
  vec4 body = skyBody(up, 0.0, pass);
  if(uSkyPass > 0.5){
    // skyBlendWith's own light with no softness and no stars: the body and the sun's disc where the cover lets it through.
    float mu = max(dot(d, skySun()), 0.0);
    vec3 disc = uSunSeen * ${f(AIR.discGain)} * smoothstep(${f(AIR.discCos[0])}, ${f(AIR.discCos[1])}, mu);
    vec3 lit = (body.rgb + disc * pass) * uSoftShadeCam.w;
    // The power of two the brightest channel stands under, written from the middle of a byte.
    float power = ceil(log2(max(max(lit.r, max(lit.g, lit.b)), 1e-9)));
    gl_FragColor = vec4(lit * exp2(-power), (power + 128.0) / 255.0);
  } else {
    // The one sky of skyBlend but for the sun's disc, which the reader adds where the cloud's cover lets it through.
    gl_FragColor = body;
  }
}`;

/** The panorama's own sky: the same text as the lights' pass, so the card makes one program for both (uSkyPass 0). */
const PANO_FRAG = SHADE_LIGHTS_FRAG;

export const SHADE_NEED_FRAG = /* glsl */ `
#include <common>
#include <tonemapping_pars_fragment>
${GUARD}${SHADE_GLSL}${SHADE_CAM}
uniform float uSoftShadeLimits[SHADE_BLOCKS_MOST];
uniform sampler2D uSoftShadeLights;
// The relative luminance the screen shows for a light of the scene: the last pass without its glow and its grain.
float shadeSeen(vec3 c){
  c = AgXToneMapping(max(c, vec3(0.0)));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, ${GRADE.saturation.toFixed(4)});
  c = clamp(vec3(safePow(c.r, ${GRADE.contrast.toFixed(4)}), safePow(c.g, ${GRADE.contrast.toFixed(4)}), safePow(c.b, ${GRADE.contrast.toFixed(4)})), vec3(0.0), vec3(1.0));
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}
// A block's own need, and its brightest place's luminance before it.
vec3 shadeNeedOf(int j){
  float need = 0.0, most = 0.0, light = 0.0;
  if(j < uSoftShadeBlockCount && uSoftShadeLimits[j] > 0.0){
    vec3 worst = vec3(0.0);
    for(int i = 0; i < ${SHADE_LIGHTS.width}; i++){
      vec4 texel = texelFetch(uSoftShadeLights, ivec2(i, j), 0);
      vec3 lit = texel.rgb * exp2(floor(texel.a * 255.0 + 0.5) - 128.0);
      float seen = shadeSeen(lit);
      if(seen > most){ most = seen; worst = lit; }
    }
    // The oval holds its sides a little further under the limit than the pool does: its level is a ceiling a whole
    // sky stands at, and a place of another hue than the brightest lands a little over it.
    float limit = uSoftShadeLimits[j] * (uSoftShadeRise.y * softShadeBoxed > 0.0 ? ${SHADE_NEED.ovalUnder.toFixed(4)} : ${SHADE_NEED.under.toFixed(4)});
    if(most > limit){
      // The share kept: under the limit at low, over it at high.
      float low = 0.0, high = 1.0;
      for(int s = 0; s < ${SHADE_NEED.steps}; s++){ float mid = 0.5 * (low + high); if(shadeSeen(worst * mid) > limit) high = mid; else low = mid; }
      need = 1.0 - low;
      light = dot(worst, vec3(0.2126, 0.7152, 0.0722)) / max(uSoftShadeCam.w, 1e-6);
    }
  }
  return vec3(need, most, light);
}
${SHADE_FIT_GLSL}
void main(){
  // Two rows: the fit with the showcase's box, then the fit with none, for the field's cross while the sculpture forms or unforms.
  softShadeBoxed = gl_FragCoord.y < 1.0 ? 1.0 : 0.0;
  float needs[SHADE_BLOCKS_MOST];
  float lights[SHADE_BLOCKS_MOST];
  for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
    vec3 own = j < uSoftShadeBlockCount ? shadeNeedOf(j) : vec3(0.0);
    needs[j] = j < uSoftShadeBlockCount ? own.x * uSoftShadeBlockShares[j] : 0.0;
    lights[j] = own.z;
  }
  bool sides = uSoftShadeRise.y * softShadeBoxed > 0.0;
  vec3 fit = shadeFit(needs);
  vec4 more = vec4(0.0, 0.0, 0.0, 1.0);
  vec4 first = sides ? shadeFitSides(needs, lights, more) : vec4(fit.x, fit.y / max(uSoftShadeRise.z, 1e-6), fit.z, 1.0);
  if(!sides) more.r = shadePoolOver(needs, lights);
  // Two texels: the form's four numbers, then the oval's (one over each side's level, the oval's half height) or the
  // pool's (one over its level).
  gl_FragColor = gl_FragCoord.x < 1.0 ? first : more;
}`;

/** The holders the amount's pass reads beside the sky's own: the frame's blocks, their limits and the camera. */
const SHADE_NAMES = ['uSoftShadeBlocks', 'uSoftShadeBlockShares', 'uSoftShadeBlockCount', 'uSoftShadeLimits', 'uSoftShadeFallPx', 'uSoftShadeDepth', 'uSoftShadePool', 'uSoftShadeRise', 'uSoftShadeCam', 'uSoftShadeTurn', 'uSoftShadeGone'];

const SKY_NAMES = ['uSkyTurn', 'uSunDir', 'uSunCol', 'uSunSeen', 'uSunBand', 'uHaze', 'uHazeOwn', 'uBreakDir', 'uBreakShape', 'uSunShare', 'uDeep', 'uZenithLight', 'uHorizonLight', 'uSeaUp', 'uLowGlow', 'uLowGlowGain', 'uLowGlowHide', 'uLowGlowOwn', 'uLowGlowWide', 'uNightCloud', 'uAurora', 'uDeckThrough', 'uDeckLit', 'uDeckLean', 'uDeckHeavy', 'uDeckTint', 'uDeckSeen', 'uDeckWhole', 'uDeckRelief', 'uDeckBand', 'uWallDark', 'uWallMid', 'uWallLight', 'uWallLean', 'uWallGrain', 'uWallOwn', 'uDeckDusk', 'uDeckLate', 'uDeckGrey', 'uOzoneSeen', 'uDusk', 'uClearDay', 'uClearDayLow', 'uLoop', 'uSkySlow', 'uNoise'] as const;

/**
 * The sky's slow loop, for what the kit slows under reduced motion (law M10): the stars' twinkle (MOTION line 137
 * and 3.22, half rate) and the northern lights' folds (3.25, half speed). The world's half-rate share where the
 * holders carry one (`uVLoop`, ../pipeline.ts: the loop's own share at full motion, half as fast and closing over
 * two loops under the reduced word), else the loop's own.
 */
export function skySlowLoop(u: Record<string, { value: unknown } | undefined>): number {
  const slow = u.uVLoop?.value, loop = u.uLoop?.value;
  return typeof slow === 'number' ? slow : typeof loop === 'number' ? loop : 0;
}

/** The holders the northern lights' map reads: the loop's share and the noise. */
const AURORA_NAMES = ['uLoop', 'uNoise'] as const;

// The two passes a frame may never need stand once for the page and not once a panorama: a new layout makes a new
// panorama, and a program let go with the old one would be made again, whole, in a drawn frame.
const auroraMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: `${GUARD}${AURORA_CURTAINS}`, uniforms: {}, depthTest: false, depthWrite: false });
const needMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: SHADE_NEED_FRAG, uniforms: {}, depthTest: false, depthWrite: false });
// The lights' pass reads by the amount's own holders: the one set serves both.
const lightsMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: SHADE_LIGHTS_FRAG, uniforms: needMat.uniforms, depthTest: false, depthWrite: false });
// Its program is the panorama's sky's too (PANO_FRAG): the pass is told by uSkyPass, 1 here and 0 in the sky's own.
lightsMat.uniforms.uSkyPass = { value: 1 };

/** The scenes the door draws, one a call (`draw`, `door`). */
export const PANORAMA_DOOR_SCENES = 5;

export function createPanorama(opts: { halfFloat: boolean }): SkyPanorama {
  const type = opts.halfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const base = { type, format: THREE.RGBAFormat, depthBuffer: false, colorSpace: THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping } as const;
  const sharp = new THREE.WebGLRenderTarget(PANORAMA.width, PANORAMA.height, { ...base, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const soft = new THREE.WebGLRenderTarget(PANORAMA.softWidth, PANORAMA.softHeight, { ...base, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.PlaneGeometry(2, 2);
  const scene = (m: THREE.ShaderMaterial) => { m.toneMapped = false; const mesh = new THREE.Mesh(quad, m); mesh.frustumCulled = false; const s = new THREE.Scene(); s.add(mesh); return s; };
  const skyMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: PANO_FRAG, uniforms: { uSkyPass: { value: 0 } }, depthTest: false, depthWrite: false });
  const copyMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: COPY_FRAG, uniforms: { uTex: { value: sharp.texture } }, depthTest: false, depthWrite: false });
  const sSky = scene(skyMat), sCopy = scene(copyMat);
  // The leaving end's panorama in a cross-over, kept through the move: its target is made here, never in a move.
  const held = new THREE.WebGLRenderTarget(PANORAMA.width, PANORAMA.height, { ...base, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  let heldKey = '';
  // The northern lights' map (AURORA_MAP): drawn only in a frame that has them, before the sky that reads it.
  const aurora = new THREE.WebGLRenderTarget(AURORA_MAP.width, AURORA_MAP.height, { ...base, wrapS: THREE.ClampToEdgeWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const sAurora = scene(auroraMat);
  const uniforms = { uPano: { value: sharp.texture as THREE.Texture }, uPanoSoft: { value: soft.texture as THREE.Texture }, uAuroraMap: { value: aurora.texture as THREE.Texture } };
  // The soft shade's numbers a frame: two texels (the form's four numbers, then the oval's levels and height), read by every layer behind type as they are.
  const need = new THREE.WebGLRenderTarget(2, 2, { ...base, wrapS: THREE.ClampToEdgeWrapping, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  const sNeed = scene(needMat);
  // The lights the amount reads (SHADE_LIGHTS), drawn before it.
  const lit = new THREE.WebGLRenderTarget(SHADE_LIGHTS.width, SHADE_LIGHTS.height, { ...base, wrapS: THREE.ClampToEdgeWrapping, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  const sLit = scene(lightsMat), litHolder = { value: lit.texture as THREE.Texture };

  function draw(renderer: THREE.WebGLRenderer, u: Record<string, { value: unknown }>, strip?: number, door?: number, cross?: PanoramaCross | null): void {
    /** A frame draws every scene it has; the door's call draws the one it names. */
    const at = (n: number): boolean => door === undefined || door === n;
    // The sky's slow loop (uSkySlow) is the world's half-rate share where the world carries one (its `uVLoop`: the
    // loop's own share at full motion, half as fast over two loops under the reduced word, law M10), else the loop's.
    if (u.uSkySlow) u.uSkySlow.value = skySlowLoop(u);
    // The same holders the world's shaders share, so the panorama is lit by the same sun in the same frame.
    for (const name of SKY_NAMES) if (u[name]) skyMat.uniforms[name] = u[name] as THREE.IUniform;
    skyMat.uniforms.uAuroraMap = uniforms.uAuroraMap; needMat.uniforms.uAuroraMap = uniforms.uAuroraMap; needMat.uniforms.uSoftShadeLights = litHolder;
    const kept = renderer.getRenderTarget();
    // The soft shade's amount, before the sky that reads it: only in a frame that carries a shade with blocks.
    const depth = u.uSoftShadeDepth?.value, blocks = u.uSoftShadeBlockCount?.value;
    const shaded = u.uSoftShadeNeed && typeof depth === 'number' && depth > 0 && typeof blocks === 'number' && blocks > 0;
    // Its holder is written here and nowhere else, once a frame and true to that frame: the amount's picture where the
    // frame is shaded, none where it is not (a close view with the interface off has a depth and no blocks, and read
    // the amount a frame with type had left: fault 329). One value for both ends of a move: the shade's holders are
    // the frame's, filled once (`setSkyShade`), and no end changes them. The door writes none: nothing reads its texels.
    if (door === undefined && u.uSoftShadeNeed) u.uSoftShadeNeed.value = shaded ? need.texture : null;
    for (const name of [...SKY_NAMES, ...SHADE_NAMES]) if (u[name]) needMat.uniforms[name] = u[name] as THREE.IUniform;
    for (const name of AURORA_NAMES) if (u[name]) auroraMat.uniforms[name] = u[name] as THREE.IUniform;
    // Under reduced motion the curtains' folds run at half speed (MOTION 3.25): their loop is the sky's slow one.
    if (u.uSkySlow) auroraMat.uniforms.uLoop = u.uSkySlow as THREE.IUniform;
    // The door (../pipeline.ts, `warm`) says it is the door: the passes are drawn once into their texels, read by
    // nothing until a frame with a shade draws them over, so their programs are made there and not in a frame. A
    // frame's own first call draws neither for the door's sake: where no door was met it makes only what it shows.
    // One end's sky into `into`, after the passes it reads, for the holders as they stand. `part` given, the amount is
    // laid over the one that stands by that part and no sky is drawn (the leaving end's is the kept picture).
    // The two targets no scene of the door draws into, the leaving end's kept picture and the northern lights' map, are
    // bound at the door, one a call, and nothing is drawn: the card makes each there and not inside the first frame of
    // a move or the first with lights. MEASURED Dec 11, 2026, 8:38 PM MT on a visitor's page at iPhone, thunder then
    // northern lights: both were asked of the card inside the first frame of the move. Each is drawn whole before it is read.
    if (door === 1) renderer.setRenderTarget(held);
    if (door === 2) renderer.setRenderTarget(aurora);
    const sky = (into: THREE.WebGLRenderTarget, part?: number) => {
      // The northern lights' map first, in a frame that has them: the lights' pass below reads the sky with its curtains
      // from it, as the sky does (drawn after the lights, the need was reckoned on a sky without them).
      const lights = (u.uAurora?.value as { x?: number } | readonly number[] | undefined);
      if (at(4) && lights && ((lights as { x?: number }).x ?? (lights as readonly number[])[0]) > 0) { renderer.setRenderTarget(aurora); renderer.render(sAurora, cam); }
      if (shaded || door !== undefined) {
        if (at(1)) {
          // A full float where the card draws to one: the light to the last bit, as the amount reckoned it in its own
          // loops (a half float holds eleven bits of it, and the amount's last bit moved a level of a rainy frame).
          if (renderer.extensions.has('EXT_color_buffer_float')) lit.texture.type = THREE.FloatType;
          renderer.setRenderTarget(lit); renderer.render(sLit, cam);
        }
        if (door === 2) { renderer.setRenderTarget(need); renderer.render(sAurora, cam); }
        if (at(3)) { renderer.setRenderTarget(need); mixBy(needMat, part); renderer.render(sNeed, cam); mixBy(needMat); }
      }
      if (at(4) && part === undefined) { renderer.setRenderTarget(into); renderer.render(sSky, cam); }
    };
    if (strip === undefined) sharp.scissorTest = false;
    else { const [x, y, w, h] = panoramaStrip(strip); sharp.scissor.set(x, y, w, h); sharp.scissorTest = true; }
    if (cross) {
      // The leaving end's picture once a move, at the loop of its first frame; then the arriving end whole, and the
      // kept picture over it by its part. A second draw into a target must not clear it.
      const auto = renderer.autoClear;
      if (cross.key !== heldKey) { heldKey = cross.key; cross.from(true); sky(held); }
      cross.to(); sky(sharp);
      renderer.autoClear = false;
      cross.from(); sky(sharp, cross.fromPart);
      copyMat.uniforms.uTex.value = held.texture; mixBy(copyMat, cross.fromPart);
      renderer.setRenderTarget(sharp); renderer.render(sCopy, cam);
      copyMat.uniforms.uTex.value = sharp.texture; mixBy(copyMat);
      renderer.autoClear = auto;
      cross.back();
    } else sky(sharp);
    if (at(5)) { renderer.setRenderTarget(soft); renderer.render(sCopy, cam); }
    renderer.setRenderTarget(kept);
  }

  function dispose(): void { sharp.dispose(); held.dispose(); soft.dispose(); need.dispose(); lit.dispose(); aurora.dispose(); quad.dispose(); skyMat.dispose(); copyMat.dispose(); }
  return { uniforms, draw, dispose };
}
