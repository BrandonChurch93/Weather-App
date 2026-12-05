// The sea with the sky above it in one full-frame pass, the rings stamped into a slope texture, the crowns.
import { GUARD } from '../shared/glsl';
import { ENV } from '../light/env';
import { FAR_WATER } from '../sky/constants';
import { SLOT } from '../weather/shaders';
import { CROWN } from './settings';
import { WATER } from './settings';

export function backgroundFrag(nw: number): string { return /* glsl */ `
#define NW ${nw}
${GUARD}${ENV}
varying vec2 vUv;
uniform vec2 uRes; uniform vec3 uCam; uniform vec3 uCamPos; uniform float uPix; uniform mat4 uInvProj, uCamWorld;
uniform sampler2D uRings, uMirror; uniform vec3 uRingRect;
uniform vec4 uWave[NW]; uniform float uWavePh[NW];
uniform vec4 uGroup[NW];   // xy: the group wave's vector, z: its turns in the loop, w: its phase
uniform vec4 uStand;       // the plates' depth, the sculpture's depth, the blend's share before and behind the plates
uniform float uGroupDepth;
// How far the mirrored picture moves for one turn of the mirrored ray, at the depth tz from the eye (see settings).
float standShare(float tz){
  float near = clamp((uStand.x - tz) / max(uStand.x, 1e-4), 0.0, 1.0);
  float mid = clamp((uStand.y - tz) / max(uStand.y, 1e-4), 0.0, 1.0);
  float s = mix(near, mid, smoothstep(uStand.x * (1.0 - uStand.z), uStand.x * (1.0 + uStand.w), tz));
  return mix(s, 1.0, smoothstep(uStand.y * (1.0 - uStand.z), uStand.y * (1.0 + uStand.z), tz));
}
void main(){
  // The pixel's ray from the camera's own matrices: any pitch and yaw, the horizon wherever it falls.
  vec4 eye = uInvProj * vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
  vec3 d = safeNormalize(mat3(uCamWorld) * (eye.xyz / eye.w));
  vec3 col;
  if(d.y >= 0.0){ col = skyColor(d); }
  else {
    float t = -uCamPos.y / min(d.y, -1e-5);
    vec3 p = uCamPos + d * t;
    float foot = t * uPix / max(-d.y, 1e-4);
    vec2 sl = vec2(0.0);
    float lost = 0.0; // the mean square slope of the waves too small to draw at this distance
    for(int i = 0; i < NW; i++){
      vec2 k = uWave[i].xy; float kk = length(k);
      float ph = dot(k, p.xz) - 6.28318530718 * uWave[i].w * uLoop + uWavePh[i];
      float w = exp(-${WATER.footFade.toFixed(4)} * kk * kk * foot * foot);
      // The train's slope swells and fades in groups: a slower wave of its own, a whole number of turns in the loop.
      // The groups fade with the pixel's footprint as the train does, so no group is drawn smaller than a pixel.
      float gk = length(uGroup[i].xy);
      float wg = exp(-${WATER.footFade.toFixed(4)} * gk * gk * foot * foot);
      float grp = 1.0 + uGroupDepth * wg * sin(dot(uGroup[i].xy, p.xz) - 6.28318530718 * uGroup[i].z * uLoop + uGroup[i].w);
      float a = uWave[i].z * grp;
      // Crests sharper than troughs: the second harmonic in step with the first (a Stokes wave's slope).
      sl += (k / kk) * a * (sin(ph) + a * sin(2.0 * ph)) * w;
      // What is not drawn tilts the far water by its mean: the train's own slope, the groups averaged in.
      lost += 0.5 * uWave[i].z * uWave[i].z * (1.0 + 0.5 * uGroupDepth * uGroupDepth) * (1.0 - w * w);
    }
    vec2 ruv = (p.xz - uRingRect.xy) / uRingRect.z + 0.5;
    if(ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0){
      vec2 e = smoothstep(vec2(0.0), vec2(0.06), ruv) * smoothstep(vec2(1.0), vec2(0.94), ruv);
      sl += texture2D(uRings, ruv).xy * e.x * e.y;
    }
    vec3 n = safeNormalize(vec3(-sl.x, 1.0, -sl.y));
    vec3 r = reflect(d, n); r.y = abs(r.y) + 1e-3; r = safeNormalize(r);
    // The far mirror. Waves too small to draw still tilt the water. Seen at a grazing angle, the faces that show are
    // those tilted toward the eye, so far water returns the sky from above the horizon, not the horizon's own row:
    // the mean tilt of the faces seen, for slopes of mean square lost looked at from the angle th, is
    // lost / (th + rms * sqrt(2 / pi)); the ray leaves twice that higher and meets the face that much less flat.
    // The fine wind ripple the trains do not carry, lost to the eye once a pixel covers more than its length.
    float kr = ${(2 * Math.PI / FAR_WATER.rippleLengthM).toFixed(2)};
    lost += ${FAR_WATER.rippleMeanSquare.toFixed(5)} * (1.0 - exp(-0.16 * kr * kr * foot * foot));
    float th = max(-d.y, 0.0);
    float tilt = lost / (th + 0.7978846 * sqrt(lost) + 1e-4);
    r = safeNormalize(vec3(r.x, r.y + 2.0 * tilt, r.z));
    float c = min(max(dot(-d, n), 0.0) + tilt, 1.0);
    float F = 0.02 + 0.98 * safePow(1.0 - c, 5.0);
    vec3 refl = skyColor(r);
    float share = standShare(dot(p.xz - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz)));
    vec2 muv = vUv + share * vec2(2.0 * sl.x * (-d.y) * uCam.x / uRes.x, 2.0 * sl.y * uCam.x / uRes.y);
    vec4 m = texture2D(uMirror, muv);
    refl = refl * (1.0 - m.a) + m.rgb;
    col = uDeep * (1.0 - F) + refl * F;
    col = mix(col, skyColor(safeNormalize(vec3(d.x, 0.004, d.z))), smoothstep(-0.01, 0.0, d.y) * 0.55);
  }
  gl_FragColor = vec4(col, 1.0);
}`; }

export const RING_VERT = /* glsl */ `
${GUARD}${SLOT}
uniform vec3 uRingRect; uniform vec3 uReach, uLife, uCrests, uHeight;
varying vec2 vP; varying vec4 vRing;
void main(){
  float land = slotAge() - uHang - aSlot2.w;
  int cls = aSlot.w >= 2.0 ? 2 : (aSlot.w >= 1.2 ? 1 : 0);
  float reach = uReach[cls]; float life = uLife[cls];
  float ar = land * uS;
  vec2 c = vec2(aSlot.y + slotLean() * slotY0(), aSlot.z);
  vP = position.xy * 2.0 * reach;
  vRing = vec4(ar, reach, uCrests[cls], uHeight[cls] * (1.0 - smoothstep(0.5 * life, life, ar)));
  float live = slotLive() * step(0.0, land) * step(ar, life);
  gl_Position = live > 0.5 ? vec4((c + vP - uRingRect.xy) / uRingRect.z * 2.0, 0.0, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const RING_FRAG = /* glsl */ `
${GUARD}
uniform float uRingSpeed, uCrestGap;
varying vec2 vP; varying vec4 vRing;
void main(){
  float r = length(vP); float ar = vRing.x;
  float rf = 0.004 + uRingSpeed * ar;        // the front
  float Lp = vRing.z * uCrestGap * (0.5 + 0.5 * smoothstep(0.0, 0.25, ar));
  float u = (rf - r) / Lp;                   // 0 at the front, 1 at the tail: a calm disc inside
  float inside = step(0.0, u) * step(u, 1.0);
  float uu = clamp(u, 0.0, 1.0);
  float ph = 6.2831853 * vRing.z * safePow(uu, 0.75);   // crests tightest at the leading edge
  float dph = 6.2831853 * vRing.z * 0.75 * safePow(max(uu, 0.02), -0.25) / Lp;
  float envl = sin(3.14159265 * uu) * (0.75 + 0.35 * sin(ph * 0.37 + 1.3));   // unequal crests
  float amp = vRing.w * sqrt(0.01 / max(r, 0.01)) * smoothstep(vRing.y, 0.6 * vRing.y, r);
  float slope = amp * envl * sin(ph) * dph * inside;
  gl_FragColor = vec4(safeNormalize2(vP) * slope, 0.0, 1.0);
}`;

export const CROWN_VERT = /* glsl */ `
${GUARD}${SLOT}
uniform float uCrownLife; uniform vec4 uCrownLow, uCrownTall; // r0, r1, h0, h1
varying vec3 vWp, vN; varying float vA; varying vec3 vSpray;
void main(){
  float land = slotAge() - uHang - aSlot2.w; float ac = land * uS;
  float k = clamp(ac / uCrownLife, 0.0, 1.0);
  vec4 cz = aSlot.w >= 2.0 ? uCrownTall : uCrownLow;
  float rad = mix(cz.x, cz.y, aSlot2.y) * (0.4 + 0.6 * sqrt(k));
  float hh = mix(cz.z, cz.w, aSlot2.z) * sin(3.14159265 * (${CROWN.rise[0].toFixed(3)} + ${CROWN.rise[1].toFixed(3)} * k)); // thrown up: it is still in the air as it fades
  float yy = position.y + 0.5;
  float ang = safeAtan(position.z, position.x);
  float pts = 1.0 + 0.3 * yy * cos(ang * 7.0 + aSlot2.y * 6.0);
  float flare = 1.0 + ${CROWN.flare.toFixed(3)} * yy * (0.5 + k); // thrown up and out
  vec2 c = vec2(aSlot.y + slotLean() * slotY0(), aSlot.z);
  vec3 wp = vec3(c.x + position.x * rad * flare, yy * hh * pts, c.y + position.z * rad * flare);
  vWp = wp; vN = vec3(position.x, 0.35, position.z); vA = 1.0 - smoothstep(0.75, 1.0, k);
  vSpray = vec3(ang, yy, aSlot2.y);
  float live = slotLive() * step(${CROWN.fromMm.toFixed(3)}, aSlot.w) * step(0.0, land) * step(ac, uCrownLife);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const CROWN_FRAG = /* glsl */ `
${GUARD}${ENV}
varying vec3 vWp, vN; varying float vA; varying vec3 vSpray;
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition); vec3 N = safeNormalize(vN);
  if(dot(N, V) > 0.0) N = -N;
  float F = 0.02 + 0.98 * safePow(1.0 - max(dot(-V, N), 0.0), 5.0);
  vec3 col = env(reflect(V, N)) * (F + 0.2) + env(refract(V, N, 0.75)) * (1.0 - F) * 0.8;
  // A splash is broken water: it scatters the sky's fills, and it is white where the one sun strikes it.
  Light crownLight = light(vWp, N);
  col += 0.5 * (crownLight.zenith + crownLight.horizon) * ${CROWN.sky.toFixed(3)};
  col += crownLight.sun * ${CROWN.sun.toFixed(3)} * mix(${CROWN.sunAll.toFixed(3)}, 1.0, smoothstep(-0.2, 0.8, dot(safeNormalize(vec3(vN.x, 0.0, vN.z)), safeNormalize(vec3(crownLight.sunDir.x, 0.0, crownLight.sunDir.z)))));
  // A crown is a burst of beads thrown up and out, not a sheet: the sheet shows only as a faint film, and the beads
  // stand in cells around it and up it, each at a seeded place in its cell, some cells empty.
  vec2 cell = vec2(vSpray.x / 6.2831853 * ${CROWN.beads[0].toFixed(1)} + vSpray.z * 7.0, vSpray.y * ${CROWN.beads[1].toFixed(1)});
  vec2 id = floor(cell);
  float h1 = fract(dot(id, vec2(0.1031, 0.11369)) + vSpray.z * 7.31); h1 = fract(h1 * (h1 + 33.33) * 17.0);
  float h2 = fract(h1 * 61.7 + 0.37);
  vec2 at = fract(cell) - 0.5 - (vec2(h1, h2) - 0.5) * 0.6;
  float beadR = ${CROWN.beads[2].toFixed(3)} * (0.6 + 0.8 * h2);
  float beadOn = smoothstep(beadR, beadR * 0.4, length(at)) * step(${CROWN.beads[3].toFixed(3)}, h1);
  float a = vA * clamp(${CROWN.sheet.toFixed(3)} * (0.3 + F) + 0.9 * beadOn, 0.0, 0.9);
  gl_FragColor = vec4(col * a, a);
}`;
