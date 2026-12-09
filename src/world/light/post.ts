// The last pass: the glow added (./bloom.ts), tone curve, grade, grain, dither.
import { GUARD } from '../shared/glsl';

export const POST_FRAG = /* glsl */ `
#include <common>
#include <tonemapping_pars_fragment>
${GUARD}
varying vec2 vUv; uniform sampler2D uTex, uBloom1, uBloom2, uBloom3;
uniform float uBloom, uExposure, uContrast, uSat, uGrainSd, uDither; uniform vec2 uSeedFrame;
float hashf(uvec3 v){
  uint h = v.x * 1973u + v.y * 9277u + v.z * 26699u + 1u;
  h ^= h << 13; h ^= h >> 17; h ^= h << 5; h *= 2654435761u; h ^= h >> 15;
  return float(h & 0xffffffu) / 16777215.0;
}
void main(){
  vec3 c = texture2D(uTex, vUv).rgb * uExposure;
  if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta
  // The glow: three soft copies of what is brighter than the threshold, at the config's strength (zero draws none).
  c += (texture2D(uBloom1, vUv).rgb + texture2D(uBloom2, vUv).rgb + texture2D(uBloom3, vUv).rgb) * (uBloom / 3.0);
  // The curve takes the light as it comes: a fire's body may hand it a blue under 0 (../glass/shaders.ts, uFireGold), and 0 or more goes in as it always did.
  c = AgXToneMapping(c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  c = vec3(safePow(c.r, uContrast), safePow(c.g, uContrast), safePow(c.b, uContrast));
  c = mix(c * 12.92, 1.055 * vec3(safePow(c.r, 1.0 / 2.4), safePow(c.g, 1.0 / 2.4), safePow(c.b, 1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  uvec3 k = uvec3(uint(gl_FragCoord.x), uint(gl_FragCoord.y), uint(uSeedFrame.y) + uint(uSeedFrame.x));
  float n1 = hashf(k), n2 = hashf(k + uvec3(7u, 3u, 11u));
  float fixedPat = hashf(uvec3(k.xy, uint(uSeedFrame.x))) - 0.5;
  c += ((n1 + n2 - 1.0) * 2.449 * uGrainSd + fixedPat * uDither) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;

/** `diag=raw` (kit/04-LOOK.md, 9. Diagnostic views): the frame before the tone curve, the grade, glow and grain. */
export const RAW_VIEW = 'raw';
/**
 * The last pass of the view `raw`, and of a layer drawn alone: the scene's light at the frame's exposure, cut at 1
 * and put out by the display's own transfer. No glow, no tone curve, no grade, no grain and no dither: black is 0,
 * and two frames whose scene is the same are the same pixel for pixel (laws M1 and M5 are measured here).
 */
export const RAW_FRAG = /* glsl */ `
${GUARD}
varying vec2 vUv; uniform sampler2D uTex; uniform float uExposure;
void main(){
  vec3 c = texture2D(uTex, vUv).rgb * uExposure;
  if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta
  c = clamp(c, vec3(0.0), vec3(1.0));
  c = mix(c * 12.92, 1.055 * vec3(safePow(c.r, 1.0 / 2.4), safePow(c.g, 1.0 / 2.4), safePow(c.b, 1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  gl_FragColor = vec4(c, 1.0);
}`;
