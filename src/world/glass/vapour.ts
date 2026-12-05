// The cloud inside the glass, marched (kit/03-METHOD.md, part 2). The numbers are ../vapour/settings.ts; the noise is
// ../vapour/noise.ts; the same density and light in plain numbers, for the tests, is ../vapour/model.ts.
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR as V } from '../vapour/settings';

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const K = V.kinds[V.defaultKind];
const ROLLS = V.rolls.map(([cx, cy, r, mps]) => `  m = vTurn(m, vec2(${f(cx)}, ${f(cy)}) * uVMassR.xy, ${f(r)} * uVMassR.x, ${f(mps)}, T);`).join('\n');

export const VAPOUR = /* glsl */ `
#ifndef NL
#define NL 8
#endif
uniform vec4 uLobe[NL];
uniform mat4 uInvModel;
uniform float uVLen, uVSigma, uVTile, uVShrink, uLobeK; uniform vec2 uVDeep; uniform vec3 uVGain;
uniform float uVSunStep, uVShade; uniform vec3 uVMassC, uVMassR;
// The vapour's own noise and its kind, set by vapourUniforms(). Where the drawer has not joined them (uVOwn is 0) the
// shared noise stands in and the kind is the default one.
uniform sampler3D uVapourNoise; uniform float uVOwn, uVLoopSec; uniform vec4 uVKind;
float sminf(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
vec4 vKind(){ return uVOwn > 0.5 ? uVKind : vec4(${f(K.dense)}, ${f(K.darkBase)}, ${f(K.fill)}, ${f(K.bright)}); }
vec4 vNoise(vec3 p){ if(uVOwn > 0.5) return texture(uVapourNoise, p); return texture(uNoise, p).rggr; }
// The hollow, 12% and the wall inside the lobes. Negative inside.
float vHollow(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink, uLobeK); } return d; }
// One roll: where it brought this place (metres from the box's middle) from, T seconds ago. It turns about its own
// middle c, at v metres a second at its radius rc and dying outside it: a flow with no divergence.
vec2 vTurn(vec2 m, vec2 c, float rc, float v, float T){
  vec2 d = m - c; float th = -(v / rc) * exp(0.5 - dot(d, d) / (2.0 * rc * rc)) * T;
  float sn = sin(th), cs = cos(th);
  return c + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y);
}
// Where the flow brought this place from, T seconds ago: back through each roll in turn (two large rolls, up the
// middle and down the walls, and the lobes' own eddies).
vec3 vBack(vec3 pl, float T){
  vec2 m = pl.xy - uVMassC.xy;
${ROLLS}
  return vec3(m + uVMassC.xy, pl.z);
}
float vLoopSec(){ return uVOwn > 0.5 ? uVLoopSec : ${f(V.loopSeconds)}; }
// From the edge inward the density rises as the square: thin veils at the edge, dense cores.
float vRamp(float dn){ float x = clamp(dn / ${f(V.soft)}, 0.0, 1.0); return x * x; }
// The still mass: it rests on the body's floor up to a billowed level, higher on the left and thinner on the right,
// with thin veils climbing above it. 0 in clear air, 1 in the core. n0: the still low read at this place.
float vBody(vec3 u, float n0, float fill){
  float level = ${f(V.levelMid)} - ${f(V.levelSlope)} * u.x + ${f(V.levelBump)} * (n0 - 0.5);
  float b = (1.0 - smoothstep(level - ${f(V.levelBand)}, level + ${f(V.levelBand)}, u.y)) * mix(1.0, ${f(V.rightShare)}, smoothstep(${f(V.rightFrom)}, ${f(V.rightTo)}, u.x));
  float veil = ${f(V.veil)} * (1.0 - smoothstep(level, ${f(V.veilTop)}, u.y));
  return clamp(max(b * (${f(V.bodyMax)} + ${f(V.floorMore)} * (1.0 - smoothstep(-0.9, 0.1, u.y))), veil) * fill, 0.0, 1.0);
}
float vStill(vec3 pl){ return vNoise(pl / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)).r; }
// The whole density at a place in the world. The body and the read that eats it are both taken where the flow
// brought them from, so the mass's edge rolls and the read is wound into curls. Two phases of the carrying, half a
// loop apart, of the one pattern, are blended, each weightless where it starts again.
float vFold = 0.0; // the eaten share at the last place read: the fold between the filaments there
float vapourDensity(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float d = vHollow(pl);
  vFold = 0.0;
  if(d > 0.0) return 0.0;
  float n0 = vStill(pl); float fill = vKind().z;
  float turn = uLoop * ${f(V.phaseTurns)};
  float f0 = fract(turn + ${f(V.phaseSpread)} * n0);
  float dn = 0.0;
  for(int k = 0; k < 2; k++){
    float fk = fract(f0 + 0.5 * float(k));
    vec3 q = vBack(pl, ${f(V.windSeconds)} + (fk - 0.5) * vLoopSec());
    float body = vBody((mix(pl, q, ${f(V.bodyCarry)}) - uVMassC) / uVMassR, n0, fill);
    vec4 c = vNoise(q * vec3(1.0, 1.0, ${f(1 / V.depthStretch)}) / uVTile * ${f(V.carryScale)});
    float eat = smoothstep(${f(V.eatLow)}, ${f(V.eatHigh)}, ${f(V.erodeWisp)} * c.g + ${f(V.erodeThread)} * (1.0 - c.b));
    float fil = smoothstep(${f(V.filLow)}, ${f(V.filHigh)}, vNoise(q * vec3(1.0, 1.0, ${f(1 / V.fineStretch)}) / uVTile * ${f(V.fineScale)} + vec3(0.37, 0.11, 0.59)).b);
    float w = 1.0 - abs(2.0 * fk - 1.0);
    vFold += w * eat * (1.0 - ${f(V.threadLift)} * smoothstep(${f(V.threadLow)}, ${f(V.threadHigh)}, c.b));
    dn += w * vRamp(body) * (1.0 - ${f(V.gapDepth)} * eat * (1.0 - ${f(V.coreKeep)} * body)) * (${f(V.haze)} + ${f(V.filGain)} * fil);
  }
  return smoothstep(0.0, -${f(V.wallSoftM)}, d) * dn;
}
// The same body without its carried reads, for the six steps toward the light.
float vapourCoarse(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float d = vHollow(pl);
  if(d > 0.0) return 0.0;
  float body = vBody((pl - uVMassC) / uVMassR, vStill(pl), vKind().z);
  return smoothstep(0.0, -${f(V.wallSoftM)}, d) * vRamp(body) * (1.0 - ${f(V.gapDepth * V.coarseErode)} * (1.0 - ${f(V.coreKeep)} * body)) * ${f(V.haze + V.filGain * V.fineMean)};
}
float hgPhase(float mu, float g){ return (1.0 - g * g) / (12.566 * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)); }
// The pattern each ray's first step is offset by: a hash of the pixel with its four neighbours' mean taken away (no
// low waves, no lines), moved on by a whole number of turns a loop. The same frame, the same pixels.
float vHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float ign(vec2 p){
  p = floor(p);
  float h = vHash(p) - 0.25 * (vHash(p + vec2(1.0, 0.0)) + vHash(p - vec2(1.0, 0.0)) + vHash(p + vec2(0.0, 1.0)) + vHash(p - vec2(0.0, 1.0)));
  float turn = uLoop * ${f(V.jitterTurns)};
  return fract(0.5 + ${f(V.jitterSpread)} * h + turn);
}
// Front to back; 6 short steps toward the sun or moon at each step (METHOD part 2). Premultiplied colour, and cover.
vec4 marchVapour(vec3 ro, vec3 rd, float steps, float jitter){
  vec4 kind = vKind(); float sigma = uVSigma * kind.x;
  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  Light Lt = light(ro, vec3(0.0, 1.0, 0.0));
  float mu = dot(rd, Lt.sunDir);
  // The path the shade is counted along: toward the light, turned by a share into the plane that faces the eye.
  vec3 ld = safeNormalize(mix(Lt.sunDir, vec3(Lt.sunDir.xy / max(length(Lt.sunDir.xy), 1e-3), 0.0), ${f(V.lightBend)}));
  float phase = mix(hgPhase(mu, ${f(V.hgBack)}), hgPhase(mu, ${f(V.hgForward)}), ${f(V.hgForwardShare)}) * 12.566;
  for(int i = 0; i < 128; i++){
    if(float(i) >= steps || T < 0.02) break;
    vec3 p = ro + rd * ds * (float(i) + jitter);
    float dn = vapourDensity(p); float fold = vFold;
    if(dn > 0.002){
      float tau = 0.0; float sl = uVSunStep;
      for(int j = 0; j < ${V.lightSteps}; j++){ tau += vapourCoarse(p + ld * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
      tau = tau * sigma * ${f(V.shadeDepth)} + ${f(V.foldShade)} * fold;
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
