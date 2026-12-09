// The last pass: the glow added (./bloom.ts), tone curve, grade, grain, dither.
import { GUARD } from '../shared/glsl';

/**
 * The small bodies' stepped outline (the lead's ruling of Dec 8, 2026, 11:15 and 11:48 PM MT): after the last pass
 * the small bodies' boxes are drawn once more, each pixel the kernel's taps of the SEEN picture (after the curve and
 * the grade), the grain after. `padPx`: how far past a box the draw reaches; `most`: the boxes a frame may ask;
 * `levels`: where the pass is drawn at all. It is drawn at every level (the lead's ruling of Dec 9, 12:26 AM MT: timed
 * by the tools on the one slow card, software GL, inside the frame's own spread; a phone's chip is not measured), and
 * the one word at `low` turns it off there.
 */
export const SOFT = { padPx: 2, most: 128, levels: { high: true, medium: true, low: true } } as const;

// What both passes share: a place of the frame as the screen shows it (`seen`: exposure, the mark, the glow, the tone
// curve, the grade, the display's transfer) and the grain and dither of a pixel (`grained`). The place is named as the
// varying is, so the lines stand word for word as the last pass always had them (tests/no-magenta.mjs finds its line by them).
const POST_HEAD = /* glsl */ `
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
vec3 seen(vec2 vUv){
  vec3 c = texture2D(uTex, vUv).rgb * uExposure;
  if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta
  // The glow: three soft copies of what is brighter than the threshold, at the config's strength (zero draws none).
  c += (texture2D(uBloom1, vUv).rgb + texture2D(uBloom2, vUv).rgb + texture2D(uBloom3, vUv).rgb) * (uBloom / 3.0);
  // The curve takes the light as it comes: a fire's body may hand it a blue under 0 (../glass/shaders.ts, uFireGold), and 0 or more goes in as it always did.
  c = AgXToneMapping(c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  c = vec3(safePow(c.r, uContrast), safePow(c.g, uContrast), safePow(c.b, uContrast));
  return mix(c * 12.92, 1.055 * vec3(safePow(c.r, 1.0 / 2.4), safePow(c.g, 1.0 / 2.4), safePow(c.b, 1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
vec3 grained(vec3 c){
  uvec3 k = uvec3(uint(gl_FragCoord.x), uint(gl_FragCoord.y), uint(uSeedFrame.y) + uint(uSeedFrame.x));
  float n1 = hashf(k), n2 = hashf(k + uvec3(7u, 3u, 11u));
  float fixedPat = hashf(uvec3(k.xy, uint(uSeedFrame.x))) - 0.5;
  return c + ((n1 + n2 - 1.0) * 2.449 * uGrainSd + fixedPat * uDither) / 255.0;
}`;

export const POST_FRAG = /* glsl */ `${POST_HEAD}
void main(){
  gl_FragColor = vec4(grained(seen(vUv)), 1.0);
}`;

// THE KERNEL, one small function: a tap ALONG the line and none across it (the tools' arm E2, the lead's ruling of
// Dec 8, 2026, 11:56 PM MT). The line's direction is the picture's own: at each of the nine pixels round the place,
// four reads of the stored values half a pixel off, through the picture's own linear filter, give that pixel's
// gradient; the nine are gathered as a tensor, so that a thin line's two sides agree and do not cancel. Then five taps
// 1-3-4-3-1 a pixel apart along it, one read each, the look's curve on each. uRT: the scene's picture in pixels.
const SOFT_KERNEL = /* glsl */ `
uniform vec2 uRT;
float stored(vec2 p){ return luminance(texture2D(uTex, p).rgb); }
vec3 soft(vec2 at){
  vec2 px = 1.0 / uRT, h = 0.5 * px; float a = 0.0, b = 0.0, ab = 0.0;
  for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
    vec2 p = at + vec2(float(i), float(j)) * px;
    float e = stored(p + h), w = stored(p - h), n = stored(p + vec2(h.x, -h.y)), s = stored(p + vec2(-h.x, h.y));
    float gx = e + n - w - s, gy = e + s - w - n;
    a += gx * gx; b += gy * gy; ab += gx * gy;
  }
  float th = 0.5 * safeAtan(2.0 * ab, a - b);
  vec2 t = vec2(-sin(th), cos(th)) * px;
  return (4.0 * seen(at) + 3.0 * (seen(at + t) + seen(at - t)) + seen(at + 2.0 * t) + seen(at - 2.0 * t)) / 12.0;
}`;

/** The small bodies' boxes drawn again over the last pass's picture: the same text, the kernel between the seen picture and the grain. */
export const POST_SOFT_FRAG = /* glsl */ `${POST_HEAD}${SOFT_KERNEL}
void main(){
  gl_FragColor = vec4(grained(soft(vUv)), 1.0);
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
