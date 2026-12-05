// The sky's panorama: the air and the sky's own cloud drawn once a frame for every direction above the horizon,
// with a small blurred copy, so the glass, the rain and the water read the sky as one texture read
// (kit/03-METHOD.md part 4). Fixed to the world, not to the camera: across is the bearing, up is the sine of the height.
// The sun's disc is not in it; the reader adds it by formula at its true size (../light/env.ts).
import * as THREE from 'three';
import { COPY_FRAG, FULLSCREEN_VERT, GUARD } from '../shared/glsl';
import { LOW_VEIL, PANORAMA } from './constants';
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
  vec3 air = skyAir(d);
  vec3 under, shade;
  vec4 cloud = skyCloud(d, air, 0.0, under, shade);
  vec3 sky = mix(mix(air, under, shade), cloud.rgb, cloud.a);
  // The low veil and the authored low glow, as the per ray sky lays them (skyBlend), so the glass and the rain see them.
  vec4 low = skyLow(d);
  vec3 far = exp(-skyLowExt() * ${LOW_VEIL.rangeKm.toFixed(1)});
  gl_FragColor = vec4(sky * (1.0 - far * low.a) + low.rgb * far * low.a + skyGlow(d) * (1.0 - uLowGlowHide.x * cloud.a), cloud.a);
}`;

const SKY_NAMES = ['uSunDir', 'uSunCol', 'uSunBand', 'uHaze', 'uBreakDir', 'uBreakShape', 'uSunShare', 'uDeep', 'uZenithLight', 'uHorizonLight', 'uSeaUp', 'uLowGlow', 'uLowGlowGain', 'uLowGlowHide', 'uLoop', 'uNoise'] as const;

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

  function draw(renderer: THREE.WebGLRenderer, u: Record<string, { value: unknown }>, strip?: number): void {
    // The same holders the world's shaders share, so the panorama is lit by the same sun in the same frame.
    for (const name of SKY_NAMES) if (u[name]) skyMat.uniforms[name] = u[name] as THREE.IUniform;
    const kept = renderer.getRenderTarget();
    if (strip === undefined) sharp.scissorTest = false;
    else { const [x, y, w, h] = panoramaStrip(strip); sharp.scissor.set(x, y, w, h); sharp.scissorTest = true; }
    renderer.setRenderTarget(sharp); renderer.render(sSky, cam);
    renderer.setRenderTarget(soft); renderer.render(sCopy, cam);
    renderer.setRenderTarget(kept);
  }

  function dispose(): void { sharp.dispose(); soft.dispose(); quad.dispose(); skyMat.dispose(); copyMat.dispose(); }
  return { uniforms, draw, dispose };
}
