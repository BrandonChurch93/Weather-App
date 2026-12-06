// The sky's panorama: the air and the sky's own cloud drawn once a frame for every direction above the horizon,
// with a small blurred copy, so the glass, the rain and the water read the sky as one texture read
// (kit/03-METHOD.md part 4). Fixed to the world, not to the camera: across is the bearing, up is the sine of the height.
// The sun's disc is not in it; the reader adds it by formula at its true size (../light/env.ts).
import * as THREE from 'three';
import { COPY_FRAG, FULLSCREEN_VERT, GUARD } from '../shared/glsl';
import { GRADE } from '../light/settings';
import { SHADE_BLOCKS_MOST } from '../shared/shade';
import { PANORAMA, SHADE_NEED } from './constants';
import { SKY } from './shaders';

export interface SkyPanorama {
  /** Spread these beside the one light's uniforms in every shader that includes ENV_PANO. */
  readonly uniforms: { uPano: { value: THREE.Texture }; uPanoSoft: { value: THREE.Texture } };
  /** Draws the panorama whole, or one of its strips (0 to PANORAMA.strips - 1), then its blurred copy. */
  draw(renderer: THREE.WebGLRenderer, u: Record<string, { value: unknown }>, strip?: number): void;
  dispose(): void;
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

const PANO_FRAG = /* glsl */ `${GUARD}${SKY}
varying vec2 vUv;
void main(){
  float y = clamp(vUv.y, 0.0, 1.0), r = sqrt(max(1.0 - y * y, 0.0)), a = (vUv.x - 0.5) * 6.28318530718;
  vec3 d = vec3(sin(a) * r, y, cos(a) * r);
  // The one sky of skyBlend but for the sun's disc, which the reader adds where the cloud's cover lets it through.
  vec3 pass;
  gl_FragColor = skyBody(d, 0.0, pass);
}`;

/**
 * The soft shade's need picture (SHADE_NEED): one texel a block, the need of the block's zone. A block's own need:
 * the scene behind it is worked at a grid of places in the block's rectangle, each place's ray by the frame's own
 * camera (its focal length, its axis and its turn, CSS px of the frame), and its light is carried through the last
 * pass's own steps (the frame's exposure, the tone curve of ../light/post.ts, its saturation and its contrast) to
 * the relative luminance the screen shows. Over the limit, the share of the light that the brightest place keeps at
 * the limit is found by halving, and the need is what the block gives up: 0 for a block under its limit. A place
 * under the horizon is worked from the sea's light, taken as the sky's own light mirrored at the horizon with the
 * sea's share at 1 (the lead's ruling of 10:05 AM MT, Dec 6, 2026: a first step, never too little; the sea is
 * darker than the sky it mirrors, so such a block is taken deeper than its limit asks). The texel is the deepest
 * need in the block's zone, each block's by how wholly it counts there (../shared/shade.ts, shadeLinks), so a zone
 * darkens as one body. Red: the zone's need. Green: the block's own brightest place before it, for the proof. The
 * sky's own stars are not in it (none by day).
 */
export const SHADE_NEED_FRAG = /* glsl */ `
#include <common>
#include <tonemapping_pars_fragment>
${GUARD}${SKY}
uniform float uSoftShadeLimits[SHADE_BLOCKS_MOST];
uniform sampler2D uSoftShadeLinks; // row i, column j: how wholly block j's need counts under block i
uniform vec4 uSoftShadeCam;  // the focal length, the axis's column, the axis's row (CSS px of the frame); the frame's exposure
uniform vec4 uSoftShadeTurn; // the cosine and the sine of the camera's yaw, then of its pitch down
// The relative luminance the screen shows for a light of the scene: the last pass without its glow and its grain.
float shadeSeen(vec3 c){
  c = AgXToneMapping(max(c, vec3(0.0)));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, ${GRADE.saturation.toFixed(4)});
  c = clamp(vec3(safePow(c.r, ${GRADE.contrast.toFixed(4)}), safePow(c.g, ${GRADE.contrast.toFixed(4)}), safePow(c.b, ${GRADE.contrast.toFixed(4)})), vec3(0.0), vec3(1.0));
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}
// The ray of a place of the frame, CSS px from its top left: the camera's own, pitched down and then turned.
vec3 shadeRay(vec2 p){
  vec3 c = vec3(p.x - uSoftShadeCam.y, uSoftShadeCam.z - p.y, -uSoftShadeCam.x);
  c = vec3(c.x, c.y * uSoftShadeTurn.z + c.z * uSoftShadeTurn.w, c.z * uSoftShadeTurn.z - c.y * uSoftShadeTurn.w);
  return safeNormalize(vec3(c.x * uSoftShadeTurn.x + c.z * uSoftShadeTurn.y, c.y, c.z * uSoftShadeTurn.x - c.x * uSoftShadeTurn.y));
}
// A block's own need, and its brightest place's luminance before it.
vec2 shadeNeedOf(int j){
  float need = 0.0, most = 0.0;
  if(j < uSoftShadeBlockCount && uSoftShadeLimits[j] > 0.0){
    vec4 r = uSoftShadeBlocks[j];
    vec3 worst = vec3(0.0);
    for(int a = 0; a < ${SHADE_NEED.across}; a++){
      for(int b = 0; b < ${SHADE_NEED.down}; b++){
        vec3 d = shadeRay(r.xy + r.zw * vec2(float(a) * ${(1 / (SHADE_NEED.across - 1)).toFixed(6)}, float(b) * ${(1 / (SHADE_NEED.down - 1)).toFixed(6)}));
        // Under the horizon: the sky the sea mirrors there, the sea's share taken as 1.
        vec3 lit = skyBlendWith(vec3(d.x, abs(d.y), d.z), 0.0, 0.0) * uSoftShadeCam.w;
        float seen = shadeSeen(lit);
        if(seen > most){ most = seen; worst = lit; }
      }
    }
    float limit = uSoftShadeLimits[j] * ${SHADE_NEED.under.toFixed(4)};
    if(most > limit){
      // The share kept: under the limit at low, over it at high.
      float low = 0.0, high = 1.0;
      for(int s = 0; s < ${SHADE_NEED.steps}; s++){ float mid = 0.5 * (low + high); if(shadeSeen(worst * mid) > limit) high = mid; else low = mid; }
      need = 1.0 - low;
    }
  }
  return vec2(need, most);
}
void main(){
  int i = int(gl_FragCoord.x);
  float need = 0.0, most = 0.0;
  if(i < uSoftShadeBlockCount){
    for(int j = 0; j < SHADE_BLOCKS_MOST; j++){
      if(j < uSoftShadeBlockCount){
        float link = texelFetch(uSoftShadeLinks, ivec2(j, i), 0).r;
        if(link > 0.0){
          vec2 own = shadeNeedOf(j);
          need = max(need, link * own.x);
          if(j == i) most = own.y;
        }
      }
    }
  }
  gl_FragColor = vec4(need, most, 0.0, 1.0);
}`;

/** The zones' table as a texture: one row a block, one byte a pair, read as it is. Made once; the frame's table is written into it. */
export function shadeLinksTexture(): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array(SHADE_BLOCKS_MOST * SHADE_BLOCKS_MOST), SHADE_BLOCKS_MOST, SHADE_BLOCKS_MOST, THREE.RedFormat, THREE.UnsignedByteType);
  t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.colorSpace = THREE.NoColorSpace;
  t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

/** Writes a frame's table (../shared/shade.ts, shadeLinks) into the texture: a share as a byte, sent again only where a byte moved. */
export function writeShadeLinks(t: THREE.DataTexture, links: readonly (readonly number[])[]): void {
  const data = t.image.data as Uint8Array;
  let moved = false;
  for (let i = 0; i < SHADE_BLOCKS_MOST; i++) for (let j = 0; j < SHADE_BLOCKS_MOST; j++) {
    const byte = Math.round(Math.min(Math.max(links[i]?.[j] ?? 0, 0), 1) * 255);
    if (data[i * SHADE_BLOCKS_MOST + j] !== byte) { data[i * SHADE_BLOCKS_MOST + j] = byte; moved = true; }
  }
  if (moved) t.needsUpdate = true;
}

/** The holders the amount's pass reads beside the sky's own: the frame's blocks, their limits and the camera. */
const SHADE_NAMES = ['uSoftShadeBlocks', 'uSoftShadeBlockCount', 'uSoftShadeLimits', 'uSoftShadeLinks', 'uSoftShadeCam', 'uSoftShadeTurn'];

const SKY_NAMES = ['uSunDir', 'uSunCol', 'uSunSeen', 'uSunBand', 'uHaze', 'uHazeOwn', 'uBreakDir', 'uBreakShape', 'uSunShare', 'uDeep', 'uZenithLight', 'uHorizonLight', 'uSeaUp', 'uLowGlow', 'uLowGlowGain', 'uLowGlowHide', 'uNightCloud', 'uOzoneSeen', 'uDusk', 'uClearDay', 'uClearDayLow', 'uLoop', 'uNoise'] as const;

export function createPanorama(opts: { halfFloat: boolean }): SkyPanorama {
  const type = opts.halfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const base = { type, format: THREE.RGBAFormat, depthBuffer: false, colorSpace: THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping } as const;
  const sharp = new THREE.WebGLRenderTarget(PANORAMA.width, PANORAMA.height, { ...base, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const soft = new THREE.WebGLRenderTarget(PANORAMA.softWidth, PANORAMA.softHeight, { ...base, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.PlaneGeometry(2, 2);
  const scene = (m: THREE.ShaderMaterial) => { m.toneMapped = false; const mesh = new THREE.Mesh(quad, m); mesh.frustumCulled = false; const s = new THREE.Scene(); s.add(mesh); return s; };
  const skyMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: PANO_FRAG, uniforms: {}, depthTest: false, depthWrite: false });
  const copyMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: COPY_FRAG, uniforms: { uTex: { value: sharp.texture } }, depthTest: false, depthWrite: false });
  const sSky = scene(skyMat), sCopy = scene(copyMat);
  const uniforms = { uPano: { value: sharp.texture as THREE.Texture }, uPanoSoft: { value: soft.texture as THREE.Texture } };
  // The soft shade's amount by block: one row of texels, read by the sharp sky as they are (no blend between two blocks).
  const need = new THREE.WebGLRenderTarget(SHADE_BLOCKS_MOST, 1, { ...base, wrapS: THREE.ClampToEdgeWrapping, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  const needMat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: SHADE_NEED_FRAG, uniforms: {}, depthTest: false, depthWrite: false });
  const sNeed = scene(needMat);

  function draw(renderer: THREE.WebGLRenderer, u: Record<string, { value: unknown }>, strip?: number): void {
    // The same holders the world's shaders share, so the panorama is lit by the same sun in the same frame.
    for (const name of SKY_NAMES) if (u[name]) skyMat.uniforms[name] = u[name] as THREE.IUniform;
    const kept = renderer.getRenderTarget();
    // The soft shade's amount, before the sky that reads it: only in a frame that carries a shade with blocks.
    const depth = u.uSoftShadeDepth?.value, blocks = u.uSoftShadeBlockCount?.value;
    if (u.uSoftShadeNeed && typeof depth === 'number' && depth > 0 && typeof blocks === 'number' && blocks > 0) {
      for (const name of [...SKY_NAMES, ...SHADE_NAMES]) if (u[name]) needMat.uniforms[name] = u[name] as THREE.IUniform;
      u.uSoftShadeNeed.value = need.texture;
      renderer.setRenderTarget(need); renderer.render(sNeed, cam);
    }
    if (strip === undefined) sharp.scissorTest = false;
    else { const [x, y, w, h] = panoramaStrip(strip); sharp.scissor.set(x, y, w, h); sharp.scissorTest = true; }
    renderer.setRenderTarget(sharp); renderer.render(sSky, cam);
    renderer.setRenderTarget(soft); renderer.render(sCopy, cam);
    renderer.setRenderTarget(kept);
  }

  function dispose(): void { sharp.dispose(); soft.dispose(); need.dispose(); quad.dispose(); skyMat.dispose(); copyMat.dispose(); needMat.dispose(); }
  return { uniforms, draw, dispose };
}
