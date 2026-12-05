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
uniform float uCrownLife; uniform vec4 uCrownLow, uCrownTall; // the core's radius r0, r1; the high beads' rise h0, h1
varying vec3 vWp; varying vec4 vBurst; varying vec4 vSeed; varying vec2 vFall;
void main(){
  float land = slotAge() - uHang - aSlot2.w; float ac = land * uS;
  float k = clamp(ac / uCrownLife, 0.0, 1.0);
  vec4 cz = aSlot.w >= 2.0 ? uCrownTall : uCrownLow;
  float core = mix(cz.x, cz.y, aSlot2.y); float rise = mix(cz.z, cz.w, aSlot2.z);
  // A crown is a burst of beads (the lead's ruling D107), each thrown its own way from the hit. It is drawn on one
  // card that faces the eye and stands on the sea: wide enough for the farthest bead at the crown's end, tall enough
  // for the highest. The card is the front half of the pipeline's ring of faces, laid flat.
  float halfW = ${CROWN.burst.outMS[1].toFixed(3)} * uCrownLife + ${(1 + CROWN.burst.blobApart).toFixed(3)} * core + ${CROWN.burst.sizeM[1].toFixed(4)};
  float tall = rise + 2.0 * ${CROWN.burst.sizeM[1].toFixed(4)} + 2.0 * ${(CROWN.burst.blobWide[1] * CROWN.burst.blobTall[1]).toFixed(3)} * core;
  vec3 right = safeNormalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
  vec2 c = vec2(aSlot.y + slotLean() * slotY0(), aSlot.z);
  float qx = position.x * halfW; float qy = (position.y + 0.5) * tall;
  vec3 wp = vec3(c.x, 0.0, c.y) + right * qx + vec3(0.0, qy, 0.0);
  vWp = wp; vBurst = vec4(qx, qy, ac, position.z);
  vSeed = vec4(aSlot2.y, aSlot2.z, core, sqrt(max(2.0 * uG * rise, 0.0))); // the highest bead's speed up, m/s
  vFall = vec2(uG, 1.0 - smoothstep(0.75, 1.0, k));
  float live = slotLive() * step(${CROWN.fromMm.toFixed(3)}, aSlot.w) * step(0.0, land) * step(ac, uCrownLife);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const CROWN_FRAG = /* glsl */ `
${GUARD}${ENV}
varying vec3 vWp; varying vec4 vBurst; varying vec4 vSeed; varying vec2 vFall;
void main(){
  if(vBurst.w < -1e-3) discard; // the back half of the ring of faces lies behind the card
  vec2 q = vBurst.xy; float t = vBurst.z; float g = vFall.x;
  // Every part's direction, speed and size come from the drop's own seed (no clock, no Math.random): it leaves the
  // hit at its own angle and speed, rises and falls back under g, and is gone when it meets the sea again. The
  // first few parts are the tall uneven blobs of broken water that stand at the hit; the rest are the fine spray,
  // a few of its beads thrown high.
  float beads = 0.0; float glint = 0.0;
  float kAge = clamp(t / ${CROWN.lifeS.toFixed(3)}, 0.0, 1.0);
  for(int i = 0; i < ${CROWN.burst.parts}; i++){
    float h1 = fract((float(i) + 1.0) * 0.1031 + vSeed.x * 7.31); h1 = fract(h1 * (h1 + 33.33) * 17.0);
    float h2 = fract(h1 * 61.7 + 0.37 + vSeed.y); float h3 = fract(h1 * 113.3 + 0.71);
    float h4 = fract(h2 * 47.9 + 0.13); float h5 = fract(h3 * 71.3 + 0.57);
    float ang = 6.2831853 * h1; float on; float shine;
    if(i < ${CROWN.burst.blobs}){
      float up = vSeed.w * mix(${CROWN.burst.blobUp[0].toFixed(3)}, ${CROWN.burst.blobUp[1].toFixed(3)}, h2);
      float away = ${CROWN.burst.blobOutMS.toFixed(3)} * h3;
      float y = up * t - 0.5 * g * t * t;
      float rx = vSeed.z * mix(${CROWN.burst.blobWide[0].toFixed(3)}, ${CROWN.burst.blobWide[1].toFixed(3)}, h5);
      float ry = rx * mix(${CROWN.burst.blobTall[0].toFixed(3)}, ${CROWN.burst.blobTall[1].toFixed(3)}, h4);
      vec2 at = vec2(cos(ang) * (away * t + ${CROWN.burst.blobApart.toFixed(3)} * h3 * vSeed.z), max(y, 0.0) + 0.8 * ry + sin(ang) * away * t * ${CROWN.burst.tilt.toFixed(3)});
      vec2 d = (q - at) / vec2(rx, ry);
      float edge = 1.0 + ${CROWN.burst.uneven.toFixed(3)} * sin(3.0 * safeAtan(d.y, d.x) + 6.2831853 * h2);
      on = smoothstep(edge, 0.55 * edge, length(d)) * (1.0 - ${CROWN.burst.blobFade.toFixed(3)} * kAge) * step(-0.25 * ry, y);
      shine = 1.0;
    } else {
      float high = step(h4, ${CROWN.burst.highShare.toFixed(3)});
      float up = vSeed.w * mix(mix(${CROWN.burst.upShare[0].toFixed(3)}, ${CROWN.burst.upShare[1].toFixed(3)}, h2), mix(${CROWN.burst.highUp.toFixed(3)}, ${CROWN.burst.highMost.toFixed(3)}, h2), high);
      float away = mix(${CROWN.burst.outMS[0].toFixed(3)}, ${CROWN.burst.outMS[1].toFixed(3)}, h3) * mix(1.0, ${CROWN.burst.highOut.toFixed(3)}, high);
      float y = up * t - 0.5 * g * t * t;
      vec2 at = vec2(cos(ang) * away * t, y + sin(ang) * away * t * ${CROWN.burst.tilt.toFixed(3)});
      float rad = mix(${CROWN.burst.sizeM[0].toFixed(4)}, ${CROWN.burst.sizeM[1].toFixed(4)}, h5 * h5);
      on = smoothstep(rad, rad * 0.35, length(q - at)) * step(0.0, y) * mix(${CROWN.burst.dim.toFixed(3)}, ${CROWN.burst.most.toFixed(3)}, h5);
      shine = h5;
    }
    glint = mix(glint, shine, step(beads, on) * step(1e-3, on)); beads = max(beads, on);
  }
  // The fine spray: a field of beads in the space of their speeds. A bead that left the hit with the speed v stands
  // at v t - g t t / 2 now, so the speed a bead needs to stand at this pixel is known, and the field says whether
  // there is one: each place of the field holds at most one bead, by the drop's seed.
  float tt = max(t, 1e-3);
  vec2 v = vec2(q.x, q.y + 0.5 * g * t * t) / tt;
  vec2 cell = floor(v / ${CROWN.burst.fine.cellMS.toFixed(3)});
  float s1 = fract(cell.x * 0.1031 + cell.y * 0.3719 + vSeed.x * 5.3 + vSeed.y * 3.1); s1 = fract(s1 * (s1 + 33.33) * 17.0); s1 = fract(s1 * (s1 + 19.19) * 29.0);
  float s2 = fract(s1 * 61.7 + 0.37); float s3 = fract(s1 * 113.3 + 0.71); float s4 = fract(s2 * 47.9 + 0.13);
  vec2 vc = (cell + 0.5 + ${CROWN.burst.fine.stray.toFixed(3)} * (vec2(s2, s3) - 0.5)) * ${CROWN.burst.fine.cellMS.toFixed(3)};
  float plume = smoothstep(${CROWN.burst.fine.outMS.toFixed(3)}, 0.3 * ${CROWN.burst.fine.outMS.toFixed(3)}, abs(vc.x)) * smoothstep(vSeed.w, 0.8 * vSeed.w, vc.y) * smoothstep(0.15 * vSeed.w, 0.4 * vSeed.w, vc.y);
  float fineRad = mix(${CROWN.burst.fine.sizeM[0].toFixed(4)}, ${CROWN.burst.fine.sizeM[1].toFixed(4)}, s4 * s4);
  float fine = smoothstep(fineRad, 0.35 * fineRad, length(v - vc) * tt) * step(s1, ${CROWN.burst.fine.share.toFixed(3)} * plume) * mix(${CROWN.burst.fine.cover[0].toFixed(3)}, ${CROWN.burst.fine.cover[1].toFixed(3)}, s4);
  glint = mix(glint, s4, step(beads, fine) * step(1e-3, fine)); beads = max(beads, fine);
  // A splash is broken water: it scatters the sky's fills, and it is white where the one sun strikes it. A bead of
  // spray is a ball of water: it throws a glint of the sun from wherever it stands, some more than others.
  Light crownLight = light(vWp, vec3(0.0, 1.0, 0.0));
  vec3 col = 0.5 * (crownLight.zenith + crownLight.horizon) * ${CROWN.sky.toFixed(3)};
  col += crownLight.sun * ${CROWN.sun.toFixed(3)} * mix(${CROWN.sunAll.toFixed(3)}, 1.0, glint);
  float a = vFall.y * clamp(beads, 0.0, 0.95);
  gl_FragColor = vec4(col * a, a);
}`;
