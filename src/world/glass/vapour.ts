// The cloud inside the glass, marched (kit/03-METHOD.md, part 2). The numbers are ../vapour/settings.ts; the noise is
// ../vapour/noise.ts; the same density and light in plain numbers, for the tests, is ../vapour/model.ts.
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR as V } from '../vapour/settings';

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const K = V.kinds[V.defaultKind];

export const VAPOUR = /* glsl */ `
#ifndef NL
#define NL 8
#endif
uniform vec4 uLobe[NL];
uniform mat4 uInvModel;
uniform float uVLen, uVSigma, uVTile, uVShrink, uLobeK; uniform vec2 uVDeep; uniform vec3 uVGain;
uniform float uVSunStep, uVShade; uniform vec3 uVMassC, uVMassR, uVMass; uniform vec2 uVMassEdge;
// The vapour's own noise and its kind, set by vapourUniforms(). Where the drawer has not joined them (uVOwn is 0) the
// shared noise stands in and the kind is the default one.
uniform sampler3D uVapourNoise; uniform float uVOwn; uniform vec4 uVKind;
float sminf(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
vec4 vKind(){ return uVOwn > 0.5 ? uVKind : vec4(${f(K.dense)}, ${f(K.darkBase)}, ${f(K.fill)}, ${f(K.bright)}); }
vec4 vNoise(vec3 p){ if(uVOwn > 0.5) return texture(uVapourNoise, p); return texture(uNoise, p).rggr; }
// A flow with no sources or sinks (the ABC flow): each part is free of its own direction, so its divergence is zero.
vec3 vFlow(vec3 q, float ph){ vec3 a = 6.2831853 * (q + ph); return vec3(sin(a.z) + cos(a.y), sin(a.x) + cos(a.z), sin(a.y) + cos(a.x)); }
// The hollow, 12% and the wall inside the lobes. Negative inside.
float vHollow(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink, uLobeK); } return d; }
// The read place, in tiles: turned about the mass's middle, more near it, then carried by the flow in two sizes.
// e: how far the place is from the middle, 1 at the mass's edge.
vec3 vPlace(vec3 pl, out float e){
  vec3 fm = pl - uVMassC;
  e = length(fm / uVMassR);
  float tw = uVMass.y * exp(-e * e * uVMass.z);
  float cs = cos(tw), sn = sin(tw);
  vec3 q = vec3(cs * fm.x - sn * fm.y, sn * fm.x + cs * fm.y, fm.z) / uVTile;
${V.flow.map((w, i) => `  for(int s = 0; s < ${w.strokes}; s++){ q += ${f(w.amp)} * vFlow(q * ${f(w.waves)} + ${f(0.37 * i)}, uLoop * ${f(w.turns)}); }`).join('\n')}
  return q;
}
// From the edge inward the density rises as the square: thin veils at the edge, dense cores.
float vRamp(float dn){ float x = clamp(dn / ${f(V.soft)}, 0.0, 1.0); return x * x; }
// The body: one low read, kept where the cover lets it stand. 0 in clear air, 1 in the core.
float vBody(vec3 q, float e, float fill){
  float cover = fill * mix(${f(V.coverMid)}, ${f(V.coverEdge)}, smoothstep(uVMassEdge.x, uVMassEdge.y, e));
  float base = vNoise(q * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)).r;
  return clamp((base - (1.0 - cover)) / max(cover, 1e-3), 0.0, 1.0);
}
// The whole density at a place in the world: the body, eaten at its edge by puffs, veils and fine grain.
float vapourDensity(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float d = vHollow(pl);
  if(d > 0.0) return 0.0;
  float e; vec3 q = vPlace(pl, e);
  float body = vBody(q, e, vKind().z);
  if(body <= 0.0) return 0.0;
  vec4 mid = vNoise(q + vec3(0.0, -uLoop * ${f(V.riseTiles)}, 0.0));
  float fine = vNoise(q * ${f(V.fineScale)} + vec3(0.37 + uLoop * ${f(V.crossTiles)}, 0.0, 0.11)).g;
  float eat = ${f(V.erodeWisp)} * mid.g + ${f(V.erodeThread)} * (1.0 - abs(2.0 * mid.r - 1.0)) + ${f(V.erodeFine)} * fine;
  float dn = body - ${f(V.erode)} * eat * (1.0 - body);
  return smoothstep(0.0, -${f(V.wallSoftM)}, d) * vRamp(dn);
}
// The same body without its fine reads, for the six steps toward the light.
float vapourCoarse(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float d = vHollow(pl);
  if(d > 0.0) return 0.0;
  float e; vec3 q = vPlace(pl, e);
  float body = vBody(q, e, vKind().z);
  float dn = body - ${f(V.erode * V.coarseErode * 0.5)} * (1.0 - body);
  return smoothstep(0.0, -${f(V.wallSoftM)}, d) * vRamp(dn);
}
float hgPhase(float mu, float g){ return (1.0 - g * g) / (12.566 * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)); }
// The fixed screen pattern each ray's first step is offset by. It reads the pixel alone: the same on every frame.
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
// Front to back; 6 short steps toward the sun or moon at each step (METHOD part 2). Premultiplied colour, and cover.
vec4 marchVapour(vec3 ro, vec3 rd, float steps, float jitter){
  vec4 kind = vKind(); float sigma = uVSigma * kind.x;
  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  Light Lt = light(ro, vec3(0.0, 1.0, 0.0));
  float mu = dot(rd, Lt.sunDir);
  float phase = mix(hgPhase(mu, ${f(V.hgBack)}), hgPhase(mu, ${f(V.hgForward)}), ${f(V.hgForwardShare)}) * 12.566;
  for(int i = 0; i < 128; i++){
    if(float(i) >= steps || T < 0.02) break;
    vec3 p = ro + rd * ds * (float(i) + jitter);
    float dn = vapourDensity(p);
    if(dn > 0.002){
      float tau = 0.0; float sl = uVSunStep;
      for(int j = 0; j < ${V.lightSteps}; j++){ tau += vapourCoarse(p + Lt.sunDir * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
      tau *= sigma;
      // Light scattered many times: two further terms, each a share of the one before and dying that much slower.
      float Tl = exp(-tau) + uVDeep.x * exp(-tau * uVDeep.y) + uVDeep.x * uVDeep.x * exp(-tau * uVDeep.y * uVDeep.y);
      // The fill: the zenith from above, the sea's light from below, the horizon all round; less of it in the shade
      // and, by the kind, at the mass's foot.
      float h = clamp(((uInvModel * vec4(p, 1.0)).y - uVMassC.y) / (2.0 * uVMassR.y) + 0.5, 0.0, 1.0);
      vec3 fill = Lt.zenith * ${f(V.zenithShare)} * mix(0.6, 1.0, h) + Lt.horizon * ${f(V.horizonShare)} + Lt.seaUp * ${f(V.seaShare)} * (1.0 - h);
      vec3 L = Lt.sun * Tl * (uVGain.x * phase + uVGain.y) + fill * uVGain.z * mix(uVShade, 1.0, min(Tl, 1.0)) * (1.0 - kind.y * (1.0 - h));
      float a = 1.0 - exp(-dn * sigma * ds);
      col += T * a * L * kind.w; T *= 1.0 - a;
    }
  }
  return vec4(col, 1.0 - T);
}
`;

export const VAPOUR_FRAG = /* glsl */ `
${GUARD}${ENV_PANO}${VAPOUR}
varying vec3 vWp, vN; varying float vR;
uniform float uVSteps;
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition);
  gl_FragColor = marchVapour(vWp, V, uVSteps, ign(gl_FragCoord.xy));
}`;
