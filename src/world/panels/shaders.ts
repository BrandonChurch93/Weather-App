// The panels' shaders: the scene's smaller copies, the bell over the smallest, and one panel.
// Guarded maths only (kit/03-METHOD.md part 16); the light is the one light() of ../light/env.
import { ENV_PANO } from '../light/env';
import { GUARD } from '../shared/glsl';
import { HOLD, SOFT } from './settings';

/** A smaller copy: the mean of `uTaps` by `uTaps` reads two source texels apart, each the mean of four texels. */
export const SMALLER_FRAG = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform int uTaps;
void main(){
  vec3 sum = vec3(0.0); float n = float(uTaps);
  for(int j = 0; j < 3; j++){
    if(j >= uTaps) break;
    for(int i = 0; i < 3; i++){
      if(i >= uTaps) break;
      vec3 c = texture2D(uTex, vUv + (vec2(float(i), float(j)) - (n - 1.0) * 0.5) * uStep).rgb;
      // A texel that is no number gives nothing; a burning one is held to the ceiling.
      sum += (c.r == c.r && c.g == c.g && c.b == c.b) ? clamp(c, 0.0, ${SOFT.ceiling.toFixed(1)}) : vec3(0.0);
    }
  }
  gl_FragColor = vec4(sum / (n * n), 1.0);
}`;

/** One pass of the bell, across or down: the middle and SOFT.reach reads to each side, by the weights given. */
export const BELL_FRAG = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uWeight[${SOFT.reach + 1}];
void main(){
  vec3 sum = texture2D(uTex, vUv).rgb * uWeight[0];
  for(int i = 1; i <= ${SOFT.reach}; i++){
    vec2 o = uStep * float(i);
    sum += (texture2D(uTex, vUv + o).rgb + texture2D(uTex, vUv - o).rgb) * uWeight[i];
  }
  gl_FragColor = vec4(sum, 1.0);
}`;

/** The panel's own square of the frame: `uQuad` is its middle and half size in clip space. */
export const PANEL_VERT = /* glsl */ `
uniform vec4 uQuad;
void main(){ gl_Position = vec4(uQuad.xy + position.xy * uQuad.zw, 0.0, 1.0); }
`;

/**
 * One panel, laid over the scene with its own cover as alpha (colour already times cover). Lengths are CSS px of the
 * frame, from its top left; the outline is a formula of the pixel's own place, so its edge is exact at any device scale.
 * `uDim` over 0: a flat layer that takes that share of the light behind it and nothing else.
 */
export const PANEL_FRAG = /* glsl */ `
${GUARD}
${ENV_PANO}
uniform sampler2D uSoft;
uniform vec2 uFrame, uTarget;
uniform vec4 uRect;
uniform float uRadius, uPhase, uExposure, uDim, uScale;
uniform vec3 uTint, uSheen, uFaint;
uniform vec4 uBody;   // keep, the sheen's fall (CSS px), its shape, the inner glow's share
uniform vec4 uRim;    // brightness, least, own colour, ceiling
uniform vec4 uArc;    // the upper arc from, to (how far the rim faces up), the light's share, the inner glow's fall (CSS px)
uniform vec4 uEdge;   // line, bend, reach (CSS px), lean to the eye
uniform vec3 uShadow; // drop, soft (CSS px), dark
uniform float uTabHold;  // LAB, look C (row 650): the tab pill's deeper hold of a bright ground: where the kept light bends again (0: none)
uniform vec4 uRing;   // the ring of light of a press: the point touched (CSS px), its radius (CSS px), the light it adds
uniform float uRingWide; // the band's half width, CSS px
uniform vec3 uRingCol;
uniform vec3 uRight, uUp, uBack, uEye;
float roundBox(vec2 p, vec2 hs, float r){ vec2 q = abs(p) - (hs - r); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// What the one light gives a face turned to n: the three fills, the sun where it looks to it, the small lights near.
vec3 lightOn(vec3 n){ Light L = light(uEye, n); return lightFill(n) + L.sun * max(dot(n, L.sunDir), 0.0) + L.nearby; }
void main(){
  float dpr = uTarget.x / uFrame.x;
  vec2 p = vec2(gl_FragCoord.x, uTarget.y - gl_FragCoord.y) / dpr;
  vec2 hs = uRect.zw * 0.5, at = p - (uRect.xy + hs);
  float r = min(uRadius, min(hs.x, hs.y));
  float d = roundBox(at, hs, r);
  float cover = clamp(0.5 - d * dpr, 0.0, 1.0);
  if(uDim > 0.0){ gl_FragColor = vec4(0.0, 0.0, 0.0, cover * uDim * uPhase); return; }
  // The outline's own facing at this pixel, outward, in the frame (y down).
  vec2 q = abs(at) - (hs - r);
  vec2 e = (q.x > 0.0 && q.y > 0.0) ? safeNormalize2(q) : (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
  e *= vec2(at.x < 0.0 ? -1.0 : 1.0, at.y < 0.0 ? -1.0 : 1.0);
  // The bend: at the rim the picture behind is read a little outward, as a rounded edge of glass shows it.
  float near = 1.0 - smoothstep(0.0, uEdge.z * uScale, -d);
  vec2 from = p + e * uEdge.y * uScale * near * near;
  vec3 soft = texture2D(uSoft, vec2(from.x / uFrame.x, 1.0 - from.y / uFrame.y)).rgb;
  // The body: the soft scene under the tint, a sheen under the upper edge and a fainter glow inside the whole rim.
  float down = max(p.y - uRect.y, 0.0) / max(uBody.y * uScale, 1e-3);
  float glow = exp(-safePow(down, uBody.z)) + uBody.w * exp(d / max(uArc.w * uScale, 1e-3));
  // A bright ground is held down under the glass (settings.ts, HOLD): the kept scene's light bends at its from and never passes its most.
  vec3 kept = soft * uBody.x;
  float held = lum(kept) * uExposure;
  if(held > ${HOLD.from.toFixed(3)}) kept *= (${HOLD.from.toFixed(3)} + ${(HOLD.most - HOLD.from).toFixed(3)} * (1.0 - exp((${HOLD.from.toFixed(3)} - held) / ${(HOLD.most - HOLD.from).toFixed(3)}))) / held;
  // LAB, look C (row 650; settings.ts, TAB_HOLD): the tab pill's glass and its lit fill hold a bright ground deeper, together: the kept light bends again at uTabHold and never passes twice it.
  float deep = lum(kept) * uExposure;
  if(uTabHold > 0.0 && deep > uTabHold) kept *= uTabHold * (2.0 - exp(1.0 - deep / uTabHold)) / deep;
  vec3 body = kept + (uTint + uSheen * glow) / uExposure;
  // The ring of light of a press (MOTION 9.6): a band at its radius about the point touched, on the body, under the lit line. No ring: it adds nothing.
  float band = (length(p - uRing.xy) - uRing.z) / max(uRingWide, 1e-3);
  body += uRingCol * (uRing.w * exp(-band * band)) / uExposure;
  // The lit line: the outermost uEdge.x CSS px, with a soft inner side. It is bright on the upper arc and faint on
  // the rest; along it, it is as bright as light() falls on a face turned as the rim is there against the upper
  // edge's, and takes a share of that light's colour.
  vec3 n = safeNormalize(uRight * e.x - uUp * e.y + uBack * uEdge.w);
  vec3 on = lightOn(n), top = lightOn(safeNormalize(uUp + uBack * uEdge.w));
  float lit = clamp(lum(on) / max(lum(top), 1e-9), 0.0, 1.0);
  float arc = smoothstep(uArc.x, uArc.y, -e.y);
  vec3 hue = mix(uFaint, mix(vec3(1.0), clamp(on / max(lum(on), 1e-9), 0.0, 2.0), uRim.z), arc);
  vec3 rim = hue * min(uRim.x * mix(uRim.y, 1.0, arc) * mix(1.0, lit, uArc.z), uRim.w) / uExposure;
  float line = clamp((d + uEdge.x + 0.45) / 0.9, 0.0, 1.0);
  vec3 c = mix(body, rim, line);
  // The soft shadow, outside the panel only, dropped a little.
  float out1 = 1.0 - smoothstep(0.0, uShadow.y * uScale, roundBox(at - vec2(0.0, uShadow.x * uScale), hs, r));
  float shade = uShadow.z * out1 * out1;
  gl_FragColor = vec4(c * cover * uPhase, (cover + (1.0 - cover) * shade) * uPhase);
}`;
