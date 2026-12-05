// Rain: every drop is a slot of one list, a formula of the share of the loop (kit/spec/MOTION.md 2.1, 2.2).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { RAIN } from './settings';

// Slots: one buffer, every drop a formula of its age (METHOD part 5).
export const SLOT = /* glsl */ `
attribute vec4 aSlot; attribute vec4 aSlot2;
uniform float uLoopSec, uS, uHang, uG, uLeanK, uCount;
const float LEAN_MOST = ${RAIN.leanMostDeg.toFixed(1)};
uniform float uLoop;
uniform vec3 uHover; // amplitude m, phase, 0
float slotAge(){ return fract(uLoop - aSlot.x) * uLoopSec; }
float slotLean(){ return tan(radians(clamp(uLeanK / aSlot.w, -LEAN_MOST, LEAN_MOST))); }
float slotY0(){ float rel = fract(aSlot.x + uHang / uLoopSec); return aSlot2.x + uHover.x * sin(6.2831853 * (rel + uHover.y)); }
float slotLive(){ return step(aSlot2.y * 0.0 + float(gl_InstanceID), uCount - 0.5); }
`;

export const RAIN_VERT = /* glsl */ `
${GUARD}${SLOT}
uniform float uShutter, uMinPx, uFocal, uEdge, uBehindAll; uniform vec2 uThread, uHead; uniform vec3 uThreadShare; uniform vec4 uDash, uShade; uniform vec3 uSunDir; uniform vec2 uAreaMid;
varying vec2 vUv; varying vec4 vInfo; varying vec4 vHead;
void main(){
  float age = slotAge(); float fallAge = age - uHang;
  float tr = max(fallAge, 0.0) * uS; float drop = 0.5 * uG * tr * tr;
  float y0 = slotY0(); float lean = slotLean();
  float hang = 1.0 - step(0.0, fallAge);
  float D = aSlot.w * 0.001 * mix(1.0, 0.3 + 0.7 * smoothstep(0.0, uHang, age), hang);
  vec3 c = vec3(aSlot.y + lean * drop, y0 - drop, aSlot.z);
  // The head: the drop, drawn out along its path by the way it goes while the shutter is open (METHOD part 5).
  float shut = uG * tr * uS * uShutter;
  // The thread: a drop that has just let go draws a hair of water out behind it, back toward its bead; the thread
  // thins away over the first part of the fall (MOTION 3.6, teardrops and threads; the length is a starting number).
  float own = mix(uThreadShare.x, uThreadShare.y, safePow(aSlot2.y, uThreadShare.z));
  float thr = drop * length(vec2(lean, 1.0)) * uThread.x * own * (1.0 - smoothstep(0.0, uThread.y, fallAge)) * (1.0 - hang);
  float streak = shut + thr;
  vec2 axis = safeNormalize2(vec2(lean, -1.0)); vec2 side = vec2(-axis.y, axis.x);
  float minW = uMinPx * length(c - cameraPosition) / uFocal;
  // The floor (MOTION, Planner's ruling Dec 4): the seen width, where the soft edge is half gone, is never under
  // the floor; the card is wider than the seen width by the soft edge's share.
  float seen = max(D, minW); float wdt = seen / uEdge; float len = max(D * (1.0 + 0.5 * hang) + streak, wdt);
  vec2 off = side * (position.x * wdt) + axis * (position.y * len - 0.5 * streak);
  // The cloud's shadow on the drop, from the one sun: the sun's ray to the drop passes under the cloud's edge only
  // once the drop has fallen far enough. t is the way, level, from the drop to the footprint's edge on the sun's side.
  vec2 sd = safeNormalize2(uSunDir.xz); vec2 q = (c.xz - uAreaMid) / uShade.xy; vec2 e = sd / uShade.xy;
  float qa = dot(e, e), qb = dot(q, e), qc = dot(q, q) - 1.0;
  float t = (-qb + sqrt(max(qb * qb - qa * qc, 0.0))) / max(qa, 1e-6);
  float shadeDeep = max(t, 0.0) * max(uSunDir.y, 0.0) / max(length(uSunDir.xz), 1e-3);
  float lit = smoothstep(shadeDeep - uShade.z, shadeDeep + uShade.z, drop) * step(0.0, uSunDir.y);
  vUv = position.xy + 0.5; vInfo = vec4(len / wdt, D / seen, aSlot2.z, lit);
  // In widths of the card: how long the head tapers, the thread's half width (the floor), how much the thread is
  // dimmed (a hair drawn at the floor keeps its light), and the period of its dashes.
  vHead = vec4(max(shut, uHead.x * D) / wdt, 0.5 * uEdge * minW / seen, min(uHead.y * 0.001 / minW, 1.0), uDash.x / wdt);
  float live = slotLive() * step(drop, y0);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(c + vec3(off, 0.0), 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  // Never over the front of the glass: every mark is drawn at the far end of the depth range, so it shows only where
  // nothing that writes depth stands. What falls behind the glass is in the picture the glass reads and is seen
  // through it; what falls in front of it starts below its rim.
  if (live > 0.5) gl_Position.z = gl_Position.w * (1.0 - uBehindAll);
}`;

export const RAIN_FRAG = /* glsl */ `
${GUARD}${ENV_PANO}
uniform vec3 uRim; uniform float uEdge; uniform vec4 uDash, uShade; uniform vec2 uGain, uBreakFrom;
varying vec2 vUv; varying vec4 vInfo; varying vec4 vHead;
void main(){
  float asp = vInfo.x;
  vec2 p = (vUv - 0.5) * vec2(1.0, asp);
  // A teardrop: a round head at the low end, tapering upward into the thread. h is the way up from the low end.
  float h = asp * 0.5 - p.y;
  float rs = 0.5 * uEdge; float sb = 0.5 - rs;
  float up = max(h - 0.5, 0.0);
  float k0 = 1.0 - clamp(up / max(vHead.x, 1e-3), 0.0, 1.0);
  float k = 1.0 - k0 * k0 * k0; // the head narrows fast near its round end and slowly after: a bead with a tail
  float r = mix(rs, vHead.y, k);
  float body = smoothstep(r + sb, r - sb, length(vec2(p.x, max(0.5 - h, 0.0))));
  // The thread above the head: broken into short dashes, fading upward to nothing at the bead's place.
  float hT = up - vHead.x;
  float f = fract(hT / max(vHead.w, 1e-3) + vInfo.z);
  float dash = smoothstep(0.0, 0.1, f) * (1.0 - smoothstep(uDash.y - 0.1, uDash.y, f));
  // Uneven, as water breaks: a second, longer beat drops some of the dashes out.
  dash *= step(fract(hT / max(vHead.w * uDash.z, 1e-3) + vInfo.z * 7.0), uDash.w);
  float way = clamp(hT / max(asp - 0.5 - vHead.x, 1e-3), 0.0, 1.0);
  float fadeUp = safePow(1.0 - way, uBreakFrom.y);
  float thread = hT > 0.0 ? fadeUp * mix(1.0, dash, smoothstep(uBreakFrom.x, min(uBreakFrom.x + 0.3, 1.0), way)) : 1.0;
  float nx = p.x / max(r, 1e-3) * rs * 2.0; float ny = clamp((0.5 - h) * 2.0, -1.0, 1.0);
  // A ball of water shows the sky and sea upside down: bright at the bottom.
  vec3 dir = safeNormalize(vec3(-nx * 0.9, mix(0.25, 0.9, vUv.y) * (ny + 0.35 * (vUv.y * 2.0 - 1.0)) + 0.12, -0.55));
  vec3 col = env(dir) * 2.4 * uGain.y;
  Light sunLight = light(vec3(0.0), vec3(0.0, 1.0, 0.0)); // the one sun, through light()
  float sunSide = clamp(nx, -1.0, 1.0) * (sunLight.sunDir.x < 0.0 ? -1.0 : 1.0);
  // Every drop is rim-lit warm from the sun's side (MOTION 3.6): the one sun's light on a drop. A drop drawn at the
  // floor, and the thread, are narrower than a pixel: the pixel then holds the whole of it, so it shows the mean of
  // the rim across the drop, not one side of it.
  col += sunLight.sun * uRim.x * mix(uShade.w, 1.0, vInfo.w) * mix(uRim.y, smoothstep(0.15, 0.95, sunSide), smoothstep(uRim.z, 1.0, vInfo.y) * (1.0 - k));
  // Dimmed by the same ratio the floor widened it: its light is unchanged.
  float a = body * mix(vInfo.y, vHead.z, k) * thread * (0.6 + 0.4 * vInfo.z) * uGain.x;
  gl_FragColor = vec4(col * a, a);
}`;
