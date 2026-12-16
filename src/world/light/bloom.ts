// Glow (kit/04-LOOK.md, 6): only light brighter than the config's threshold (in display white, before the tone
// curve) glows; it is added at the config's strength; its widest spread is the config's share of the frame's width.
// Three soft copies, each half the size of the one before and each blurred by the same small bell, summed: a tight
// glow round a bright heart and a wide faint one, with no streak, ring or ghost. A formula of the frame alone.
import { GUARD } from '../shared/glsl';

export const BLOOM = {
  levels: 3, // the soft copies summed (the post pass reads exactly three)
  sigmaTexels: 2.0, taps: 4, // the bell of each blur, in texels of the copy it writes, and its taps to each side
  spreadSigmas: 2.5, // how many sigmas of the widest copy count as the glow's widest spread
} as const;

/** The view `diag=no-glow` (capture only): the frame with the glow left out, for the test `no-veil` to set beside the frame with it. */
export const NO_GLOW_VIEW = 'no-glow';

/**
 * The glow's mean rise over the frame, a closed form (before the tone curve, in display white): each bell is
 * normalised, so each soft copy keeps the mean of what was cut, and the post pass adds a third of the strength of
 * each of the three. `brightShare` is the share of the frame brighter than the threshold, `value` its brightness.
 */
export function glowMeanRise(look: { threshold: number; strength: number }, brightShare: number, value: number): number {
  return look.strength * brightShare * Math.max(value - look.threshold, 0);
}

/** The first soft copy's width in texels, so the three bells together spread by `radiusShare` of the frame's width. */
export function bloomWidth(radiusShare: number): number {
  let sum = 0;
  for (let i = 0; i < BLOOM.levels; i++) sum += Math.pow(4, i); // each copy's bell in texels of the first, squared
  return Math.max(16, Math.round(Math.sqrt(sum) * BLOOM.sigmaTexels * BLOOM.spreadSigmas / radiusShare));
}

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

// What is brighter than the threshold, taken down to the first soft copy: 16 reads spread over the copy's texel.
// LAB (the world's builder, Dec 15, 2026, the lead's D1997, look only): how bright a place is, is its luma (the eye's
// weights of display white), not its brightest channel: a lit thing with one strong channel (the Map's ground at
// dusk) is not a light; a white light is cut as before.
export const BLOOM_CUT_FRAG = /* glsl */ `
${GUARD}
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform vec2 uCut;
void main(){
  vec3 sum = vec3(0.0);
  for(int i = 0; i < 4; i++) for(int j = 0; j < 4; j++){
    vec3 c = texture2D(uTex, vUv + (vec2(float(i), float(j)) + 0.5) * 0.25 * uStep - 0.5 * uStep).rgb * uCut.x;
    if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(0.0);
    c = max(c, vec3(0.0));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    sum += c * (max(l - uCut.y, 0.0) / max(l, 1e-6));
  }
  gl_FragColor = vec4(sum / 16.0, 1.0);
}`;

// One bell along one axis.
export const BLOOM_BLUR_FRAG = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep;
void main(){
  vec3 sum = texture2D(uTex, vUv).rgb; float wsum = 1.0;
  for(int i = 1; i <= ${BLOOM.taps}; i++){
    float x = float(i); float w = exp(-x * x / ${f(2 * BLOOM.sigmaTexels * BLOOM.sigmaTexels)});
    sum += (texture2D(uTex, vUv + uStep * x).rgb + texture2D(uTex, vUv - uStep * x).rgb) * w; wsum += 2.0 * w;
  }
  gl_FragColor = vec4(sum / wsum, 1.0);
}`;
