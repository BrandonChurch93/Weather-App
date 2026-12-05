// Rain: every drop is a slot of one list, a formula of the share of the loop (kit/spec/MOTION.md 2.1, 2.2).
import { GUARD } from '../shared/glsl';
import { ENV } from '../light/env';

// Slots: one buffer, every drop a formula of its age (METHOD part 5).
export const SLOT = /* glsl */ `
attribute vec4 aSlot; attribute vec4 aSlot2;
uniform float uLoopSec, uS, uHang, uG, uLeanK, uCount;
uniform float uLoop;
uniform vec3 uHover; // amplitude m, phase, 0
float slotAge(){ return fract(uLoop - aSlot.x) * uLoopSec; }
float slotLean(){ return tan(radians(min(uLeanK / aSlot.w, 30.0))); }
float slotY0(){ float rel = fract(aSlot.x + uHang / uLoopSec); return aSlot2.x + uHover.x * sin(6.2831853 * (rel + uHover.y)); }
float slotLive(){ return step(aSlot2.y * 0.0 + float(gl_InstanceID), uCount - 0.5); }
`;

export const RAIN_VERT = /* glsl */ `
${GUARD}${SLOT}
uniform float uShutter, uMinPx, uFocal;
varying vec2 vUv; varying vec3 vInfo;
void main(){
  float age = slotAge(); float fallAge = age - uHang;
  float tr = max(fallAge, 0.0) * uS; float drop = 0.5 * uG * tr * tr;
  float y0 = slotY0(); float lean = slotLean();
  float hang = 1.0 - step(0.0, fallAge);
  float D = aSlot.w * 0.001 * mix(1.0, 0.3 + 0.7 * smoothstep(0.0, uHang, age), hang);
  vec3 c = vec3(aSlot.y + lean * drop, y0 - drop, aSlot.z);
  float streak = uG * tr * uS * uShutter;
  vec2 axis = safeNormalize2(vec2(lean, -1.0)); vec2 side = vec2(-axis.y, axis.x);
  float minW = uMinPx * length(c - cameraPosition) / uFocal;
  float wdt = max(D, minW); float len = max(D * (1.0 + 0.5 * hang) + streak, wdt);
  vec2 off = side * (position.x * wdt) + axis * (position.y * len - 0.5 * streak);
  vUv = position.xy + 0.5; vInfo = vec3(len / wdt, D / wdt, aSlot2.z);
  float live = slotLive() * step(drop, y0);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(c + vec3(off, 0.0), 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const RAIN_FRAG = /* glsl */ `
${GUARD}${ENV}
varying vec2 vUv; varying vec3 vInfo;
void main(){
  float asp = vInfo.x;
  vec2 p = (vUv - 0.5) * vec2(1.0, asp);
  float hl = max(asp * 0.5 - 0.5, 0.0);
  float ry = max(abs(p.y) - hl, 0.0);
  float dcap = length(vec2(p.x, ry));
  float mask = smoothstep(0.5, 0.3, dcap);
  float nx = p.x * 2.0; float ny = clamp(ry * 2.0, 0.0, 1.0) * sign(p.y);
  // A ball of water shows the sky and sea upside down: bright at the bottom.
  vec3 dir = safeNormalize(vec3(-nx * 0.9, mix(0.25, 0.9, vUv.y) * (ny + 0.35 * (vUv.y * 2.0 - 1.0)) + 0.12, -0.55));
  vec3 col = env(dir) * 2.4;
  float sunSide = nx * (uSunDir.x < 0.0 ? -1.0 : 1.0);
  col += uSunCol * 1.1 * smoothstep(0.15, 0.95, sunSide);
  float tail = mix(0.2, 1.0, smoothstep(0.0, 1.0, vUv.y));
  float a = mask * mix(1.0, tail, step(1.6, asp)) * (0.35 + 0.65 * vInfo.y) * (0.6 + 0.4 * vInfo.z);
  gl_FragColor = vec4(col * a, a);
}`;
