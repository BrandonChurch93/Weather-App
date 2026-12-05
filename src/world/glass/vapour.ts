// The cloud inside the glass, marched (kit/03-METHOD.md, part 2).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';

export const VAPOUR = /* glsl */ `
#ifndef NL
#define NL 8
#endif
uniform vec4 uLobe[NL];
uniform mat4 uInvModel;
uniform float uVLen, uVSigma, uVTile, uVShrink, uLobeK; uniform vec2 uVDeep, uVWisp; uniform vec3 uVGain;
uniform float uVSunStep, uVShade; uniform vec3 uVMassC, uVMassR, uVMass; uniform vec2 uVMassEdge;
float sminf(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float vapourDensity(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float d = 1e3;
  for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink, uLobeK); }
  if(d > 0.0) return 0.0;
  float body = smoothstep(0.0, -0.03, d);
  float mid = smoothstep(-0.006, -0.05, d);
  // One mass, low and centre, with clear glass round and above it: how far this place is from the mass's middle,
  // 1 at its edge. The noise is read on a place turned about that middle, more near it, so the mass is a swirl.
  vec3 fromMid = pl - uVMassC;
  float e = length(fromMid / uVMassR);
  float turnBy = uVMass.y * exp(-e * e * uVMass.z);
  float cs = cos(turnBy), sn = sin(turnBy);
  vec3 q = (uVMassC + vec3(cs * fromMid.x - sn * fromMid.y, sn * fromMid.x + cs * fromMid.y, fromMid.z)) / uVTile;
  vec3 curl = 0.07 * vec3(sin(6.2831853 * (uLoop + q.y * 0.7)), 0.0, cos(6.2831853 * (uLoop + q.x * 0.6)));
  float puff = texture(uNoise, q * 0.33 + curl * 0.33 + vec3(0.13, 0.41, 0.77)).r;
  float up = texture(uNoise, q + curl + vec3(0.0, -uLoop, 0.0)).g;
  float dn = texture(uNoise, q + curl + vec3(0.37, uLoop, 0.11)).g;
  float n = puff * 0.66 + mix(dn, up, mid) * 0.34 + 0.16 * mid;
  return body * smoothstep(uVWisp.x, uVWisp.y, n - uVMass.x * smoothstep(uVMassEdge.x, uVMassEdge.y, e));
}
float hgPhase(float mu, float g){ return (1.0 - g * g) / (12.566 * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
// Front to back; 6 short steps toward the sun at each step (METHOD part 2).
vec4 marchVapour(vec3 ro, vec3 rd, float steps, float jitter){
  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  float mu = dot(rd, uSunDir);
  float phase = mix(hgPhase(mu, -0.3), hgPhase(mu, 0.8), 0.55) * 12.566;
  for(int i = 0; i < 128; i++){
    if(float(i) >= steps || T < 0.02) break;
    vec3 p = ro + rd * ds * (float(i) + jitter);
    float dn = vapourDensity(p);
    if(dn > 0.002){
      float tau = 0.0; float sl = uVSunStep;
      for(int j = 0; j < 6; j++){ tau += vapourDensity(p + uSunDir * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
      float Tl = max(exp(-tau * uVSigma), uVDeep.x * exp(-tau * uVSigma * uVDeep.y));
      vec3 L = uSunCol * Tl * (uVGain.x * phase + uVGain.y) + (uZenithLight * 1.5 + uHorizonLight * 0.5 + uSeaUp) * uVGain.z * mix(uVShade, 1.0, Tl);
      float a = 1.0 - exp(-dn * uVSigma * ds);
      col += T * a * L; T *= 1.0 - a;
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
