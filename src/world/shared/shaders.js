// GLSL of the test world. Guarded maths only: no bare pow, normalize, asin, acos or atan
// in this file (kit/03-METHOD.md, part 16). Everything is a formula of uLoop (the share of the loop).

export const GUARD = /* glsl */ `
precision highp sampler3D;
float safePow(float b, float e){ return pow(max(b, 1e-6), e); }
vec3 safeNormalize(vec3 v){ float l = length(v); return l > 1e-9 ? v / l : vec3(0.0, 1.0, 0.0); }
vec2 safeNormalize2(vec2 v){ float l = length(v); return l > 1e-9 ? v / l : vec2(1.0, 0.0); }
float safeAtan(float y, float x){ return (abs(x) + abs(y)) > 1e-9 ? atan(y, x) : 0.0; }
`;

// The one light and the sky and sea every part reads (STAND-IN sky; see settings.js).
export const ENV = /* glsl */ `
uniform vec3 uSunDir, uSunCol, uZenith, uMidSky, uHorizonSun, uHorizonFar, uCloudSun, uCloudFar, uDeep;
uniform vec3 uZenithLight, uHorizonLight, uSeaUp;
uniform float uLoop;
uniform sampler3D uNoise;
vec3 skyColor(vec3 d){
  float y = max(d.y, 0.0);
  float side = 0.5 + 0.5 * dot(safeNormalize2(d.xz), safeNormalize2(uSunDir.xz));
  float s3 = side * side * side; s3 = s3 * s3 * side; // sun side, narrow
  vec3 hor = mix(uHorizonFar, uHorizonSun, s3);
  vec3 c = mix(uZenith, uMidSky, exp(-y * 2.6));
  c = mix(c, hor, exp(-y * 13.0) * 0.92);
  c += hor * 0.05 * exp(-y * 3.5);
  float mu = max(dot(d, uSunDir), 0.0);
  float mu2 = mu * mu; float mu8 = mu2 * mu2 * mu2 * mu2;
  c += uSunCol * (0.05 * mu8 + 0.5 * safePow(mu, 300.0));
  c += uSunCol * 60.0 * smoothstep(0.99997, 0.99999, mu);
  vec2 q = d.xz / (y + 0.15);
  float n = texture(uNoise, vec3(q.x * 0.045, q.y * 0.17, 0.31)).r;
  float n2 = texture(uNoise, vec3(q.x * 0.13 + 0.5, q.y * 0.5, uLoop)).g;
  float cover = smoothstep(0.5, 0.72, n * 0.82 + n2 * 0.18) * exp(-y * 1.6) * smoothstep(0.0, 0.05, y);
  c = mix(c, mix(uCloudFar, uCloudSun, s3), cover * 0.7);
  return c;
}
vec3 seaShort(vec3 d){
  vec3 r = safeNormalize(vec3(d.x, max(-d.y, 0.002), d.z));
  float F = 0.02 + 0.98 * safePow(1.0 - max(-d.y, 0.0), 5.0);
  return mix(uDeep, skyColor(r), F);
}
vec3 env(vec3 d){ return d.y >= 0.0 ? skyColor(d) : seaShort(d); }
`;

export const VAPOUR = /* glsl */ `
#ifndef NL
#define NL 8
#endif
uniform vec4 uLobe[NL];
uniform mat4 uInvModel;
uniform float uVLen, uVSigma, uVTile, uVShrink, uLobeK;
float sminf(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float vapourDensity(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float d = 1e3;
  for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink, uLobeK); }
  if(d > 0.0) return 0.0;
  float body = smoothstep(0.0, -0.03, d);
  float mid = smoothstep(-0.006, -0.05, d);
  vec3 q = pl / uVTile;
  vec3 curl = 0.07 * vec3(sin(6.2831853 * (uLoop + q.y * 0.7)), 0.0, cos(6.2831853 * (uLoop + q.x * 0.6)));
  float puff = texture(uNoise, q * 0.33 + curl * 0.33 + vec3(0.13, 0.41, 0.77)).r;
  float up = texture(uNoise, q + curl + vec3(0.0, -uLoop, 0.0)).g;
  float dn = texture(uNoise, q + curl + vec3(0.37, uLoop, 0.11)).g;
  float n = puff * 0.66 + mix(dn, up, mid) * 0.34 + 0.16 * mid;
  return body * smoothstep(0.36, 0.66, n);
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
      float tau = 0.0; float sl = 0.006;
      for(int j = 0; j < 6; j++){ tau += vapourDensity(p + uSunDir * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
      float Tl = exp(-tau * uVSigma);
      vec3 L = uSunCol * Tl * (0.42 * phase + 0.24) + (uZenithLight * 1.5 + uHorizonLight * 0.5 + uSeaUp) * mix(0.6, 1.0, Tl);
      float a = 1.0 - exp(-dn * uVSigma * ds);
      col += T * a * L; T *= 1.0 - a;
    }
  }
  return vec4(col, 1.0 - T);
}
`;

export const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export function backgroundFrag(nw) { return /* glsl */ `
#define NW ${nw}
${GUARD}${ENV}
varying vec2 vUv;
uniform vec2 uRes; uniform vec3 uCam; uniform vec3 uCamPos; uniform float uPix;
uniform sampler2D uRings, uMirror; uniform vec3 uRingRect;
uniform vec4 uWave[NW]; uniform float uWavePh[NW];
void main(){
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec3 d = safeNormalize(vec3((px.x - uCam.y) / uCam.x, (uCam.z - px.y) / uCam.x, -1.0));
  vec3 col;
  if(d.y >= 0.0){ col = skyColor(d); }
  else {
    float t = -uCamPos.y / min(d.y, -1e-5);
    vec3 p = uCamPos + d * t;
    float foot = t * uPix / max(-d.y, 1e-4);
    vec2 sl = vec2(0.0);
    for(int i = 0; i < NW; i++){
      vec2 k = uWave[i].xy; float kk = length(k);
      float ph = dot(k, p.xz) - 6.28318530718 * uWave[i].w * uLoop + uWavePh[i];
      float w = exp(-0.08 * kk * kk * foot * foot);
      sl += (k / kk) * uWave[i].z * sin(ph) * w;
    }
    vec2 ruv = (p.xz - uRingRect.xy) / uRingRect.z + 0.5;
    if(ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0){
      vec2 e = smoothstep(vec2(0.0), vec2(0.06), ruv) * smoothstep(vec2(1.0), vec2(0.94), ruv);
      sl += texture2D(uRings, ruv).xy * e.x * e.y;
    }
    vec3 n = safeNormalize(vec3(-sl.x, 1.0, -sl.y));
    vec3 r = reflect(d, n); r.y = abs(r.y) + 1e-3; r = safeNormalize(r);
    float c = max(dot(-d, n), 0.0);
    float F = 0.02 + 0.98 * safePow(1.0 - c, 5.0);
    vec3 refl = skyColor(r);
    vec2 muv = vUv + vec2(2.0 * sl.x * (-d.y) * uCam.x / uRes.x, 2.0 * sl.y * uCam.x / uRes.y);
    vec4 m = texture2D(uMirror, muv);
    refl = refl * (1.0 - m.a) + m.rgb;
    col = uDeep * (1.0 - F) + refl * F;
    col = mix(col, skyColor(safeNormalize(vec3(d.x, 0.004, d.z))), smoothstep(-0.01, 0.0, d.y) * 0.55);
  }
  gl_FragColor = vec4(col, 1.0);
}`; }

export const GLASS_VERT = /* glsl */ `
attribute float aRadius;
varying vec3 vWp, vN; varying float vR;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz; vN = mat3(modelMatrix) * normal; vR = aRadius;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

export const BACK_FRAG = /* glsl */ `
${GUARD}
varying vec3 vWp, vN; varying float vR;
void main(){ gl_FragColor = vec4(safeNormalize(vN), length(vWp - cameraPosition)); }`;

// ROUTE 0: full glass (two surfaces, reads the picture behind). 1: light glass (sky, sea and its own inside,
// no picture). 2: single surface with one copy of the picture (the named fallback).
export function glassFrag(route, split) { return /* glsl */ `
#define ROUTE ${route}
#define SPLIT ${split ? 1 : 0}
${GUARD}${ENV}${VAPOUR}
varying vec3 vWp, vN; varying float vR;
uniform sampler2D uBehind, uBack; uniform vec2 uRT; uniform mat4 uViewProj;
uniform float uWall, uIor, uReach, uSplit, uVSteps, uGlint, uGlintTight; uniform vec3 uAbsorb;
// The low sun as a light with a shape: a wide warm glow round its place, seen only in the glass.
vec3 sunGlow(vec3 d){ float mu = max(dot(d, uSunDir), 0.0); return uSunCol * uGlint * safePow(mu, uGlintTight); }
vec2 proj(vec3 p){ vec4 c = uViewProj * vec4(p, 1.0); return c.xy / max(c.w, 1e-5) * 0.5 + 0.5; }
bool inFrame(vec2 u){ return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0; }
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition);
  vec3 N = safeNormalize(vN);
  float ci = max(dot(-V, N), 0.0);
  float F = 0.04 + 0.96 * safePow(1.0 - ci, 5.0);
  vec3 rd = reflect(V, N);
  vec3 refl = env(rd) + sunGlow(rd);
  float R = max(vR, 0.02); float w = uWall * R; float Ri = R - w;
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float b = R * dot(N, dg);
  float t1 = -b - sqrt(max(b * b - (R * R - Ri * Ri), 0.0));
  vec3 P2 = vWp + dg * t1; vec3 N2 = (P2 - C) / Ri;
  vec3 dc = refract(dg, N2, uIor);
  float path = t1; vec3 trans;
  if(dot(dc, dc) < 0.5){
    // The ray stays in the wall and comes out further round: the rim's second line.
    vec3 r2 = reflect(V, N2);
    trans = env(r2) + sunGlow(r2) + sunGlow(dg);
    path += t1 + 6.0 * w;
  } else {
#if ROUTE == 1
    trans = env(dc);
    vec4 vp = marchVapour(P2, dc, uVSteps, ign(gl_FragCoord.xy));
    trans = trans * (1.0 - vp.a) + vp.rgb;
    path += t1;
#elif ROUTE == 2
    vec2 uv = proj(P2 + dc * uReach);
    trans = inFrame(uv) ? texture2D(uBehind, uv).rgb : env(dc);
    path += t1;
#else
    vec2 suv = gl_FragCoord.xy / uRT;
    vec4 bk = texture2D(uBack, suv);
    float cav = max(bk.a - length(vWp - cameraPosition) - 2.0 * w, 0.0);
    vec3 P3 = P2 + dc * cav;
    vec4 bk3 = texture2D(uBack, proj(P3)); if(bk3.a < 0.001) bk3 = bk;
    vec3 Nb = dot(bk3.xyz, bk3.xyz) > 0.01 ? safeNormalize(bk3.xyz) : dc;
    if(dot(Nb, dc) < 0.0) Nb = -Nb;
    vec3 dg2 = refract(dc, -Nb, 1.0 / uIor);
    float b2 = Ri * dot(Nb, dg2);
    float t2 = -b2 + sqrt(max(b2 * b2 + (R * R - Ri * Ri), 0.0));
    vec3 P4 = P3 + dg2 * t2; vec3 N4 = safeNormalize(P4 - (P3 - Nb * Ri));
    vec3 dout = refract(dg2, -N4, uIor);
    if(dot(dout, dout) < 0.5) dout = reflect(dg2, -N4);
    path += t2;
    vec2 uv = proj(P4 + dout * uReach);
    if(inFrame(uv)){
#if SPLIT == 1
      vec2 dv = (uv - suv) * uSplit;
      trans = vec3(texture2D(uBehind, uv - dv).r, texture2D(uBehind, uv).g, texture2D(uBehind, uv + dv).b);
#else
      trans = texture2D(uBehind, uv).rgb;
#endif
    } else { trans = env(dout); }
#endif
  }
  vec3 col = mix(trans * exp(-uAbsorb * path), refl, F);
  gl_FragColor = vec4(col, 1.0);
}`; }

export const VAPOUR_FRAG = /* glsl */ `
${GUARD}${ENV}${VAPOUR}
varying vec3 vWp, vN; varying float vR;
uniform float uVSteps;
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition);
  gl_FragColor = marchVapour(vWp, V, uVSteps, ign(gl_FragCoord.xy));
}`;

// Slots: one buffer, every drop a formula of its age (METHOD part 5).
const SLOT = /* glsl */ `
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
varying vec3 vWp, vN; varying float vA;
void main(){
  float land = slotAge() - uHang - aSlot2.w; float ac = land * uS;
  float k = clamp(ac / uCrownLife, 0.0, 1.0);
  vec4 cz = aSlot.w >= 2.0 ? uCrownTall : uCrownLow;
  float rad = mix(cz.x, cz.y, aSlot2.y) * (0.4 + 0.6 * sqrt(k));
  float hh = mix(cz.z, cz.w, aSlot2.z) * sin(3.14159265 * k);
  float yy = position.y + 0.5;
  float ang = safeAtan(position.z, position.x);
  float pts = 1.0 + 0.3 * yy * cos(ang * 7.0 + aSlot2.y * 6.0);
  float flare = 1.0 + 0.5 * yy;
  vec2 c = vec2(aSlot.y + slotLean() * slotY0(), aSlot.z);
  vec3 wp = vec3(c.x + position.x * rad * flare, yy * hh * pts, c.y + position.z * rad * flare);
  vWp = wp; vN = vec3(position.x, 0.35, position.z); vA = 1.0 - smoothstep(0.75, 1.0, k);
  float live = slotLive() * step(1.2, aSlot.w) * step(0.0, land) * step(ac, uCrownLife);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const CROWN_FRAG = /* glsl */ `
${GUARD}${ENV}
varying vec3 vWp, vN; varying float vA;
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition); vec3 N = safeNormalize(vN);
  if(dot(N, V) > 0.0) N = -N;
  float F = 0.02 + 0.98 * safePow(1.0 - max(dot(-V, N), 0.0), 5.0);
  vec3 col = env(reflect(V, N)) * (F + 0.2) + env(refract(V, N, 0.75)) * (1.0 - F) * 0.8;
  float a = 0.85 * vA;
  gl_FragColor = vec4(col * a, a);
}`;

export const BOW_VERT = /* glsl */ `
uniform vec4 uBow; // centre x, centre y, radius, plane z
varying vec3 vWp;
void main(){
  vWp = vec3(uBow.x + position.x * 2.3 * uBow.z, uBow.y + position.y * 2.3 * uBow.z, uBow.w);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0);
}`;

export const BOW_FRAG = /* glsl */ `
${GUARD}
uniform vec4 uBow; uniform vec4 uBowArc; // a0 (edge of glass), a1 (end), band share, end fade share
uniform vec4 uBowState; // lit share, strength, head, side
uniform float uLoop;
varying vec3 vWp;
vec3 spectrum(float s){ // STAND-IN: six blended colours, violet inside to red outside
  vec3 c0 = vec3(0.35, 0.1, 0.9), c1 = vec3(0.08, 0.3, 1.0), c2 = vec3(0.08, 0.85, 0.3);
  vec3 c3 = vec3(1.0, 0.85, 0.08), c4 = vec3(1.0, 0.45, 0.04), c5 = vec3(1.0, 0.07, 0.05);
  float x = clamp(s, 0.0, 1.0) * 5.0;
  vec3 c = mix(c0, c1, clamp(x, 0.0, 1.0));
  c = mix(c, c2, clamp(x - 1.0, 0.0, 1.0)); c = mix(c, c3, clamp(x - 2.0, 0.0, 1.0));
  c = mix(c, c4, clamp(x - 3.0, 0.0, 1.0)); c = mix(c, c5, clamp(x - 4.0, 0.0, 1.0));
  return c;
}
void main(){
  vec2 q = vWp.xy - uBow.xy; q.x *= uBowState.w;
  float r = length(q);
  float s = (r - uBow.z * (1.0 - uBowArc.z)) / (uBow.z * uBowArc.z);
  float ang = safeAtan(q.x, q.y);
  float u = (ang - uBowArc.x) / (uBowArc.y - uBowArc.x);
  float band = step(0.0, s) * step(s, 1.0) * safePow(sin(3.14159265 * clamp(s, 0.0, 1.0)), 0.6);
  float lit = uBowState.x;
  float body = smoothstep(0.03, 0.3, ang) * step(ang, uBowArc.y) * (u < 0.0 ? step(0.001, lit) : step(u, lit));
  float endFade = 1.0 - uBowArc.w * smoothstep(0.8, 1.0, u);
  float head = uBowState.z * exp(-80.0 * (u - lit) * (u - lit)) * step(ang, uBowArc.y);
  float open = lit < 1.0 ? smoothstep(0.0, 0.25, lit - u) : 1.0;
  vec3 col = mix(vec3(1.0, 0.9, 0.6), spectrum(s), open) * band * body * endFade * uBowState.y
    + vec3(1.0, 0.85, 0.5) * head * step(-0.3, s) * step(s, 1.3) * 1.5;
  col *= step(0.0, vWp.y);
  gl_FragColor = vec4(col, 0.0);
}`;

export const COPY_FRAG = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex;
void main(){ gl_FragColor = texture2D(uTex, vUv); }`;

export const POST_FRAG = /* glsl */ `
#include <common>
#include <tonemapping_pars_fragment>
${GUARD}
varying vec2 vUv; uniform sampler2D uTex;
uniform float uExposure, uContrast, uSat, uGrainSd, uDither; uniform vec2 uSeedFrame;
float hashf(uvec3 v){
  uint h = v.x * 1973u + v.y * 9277u + v.z * 26699u + 1u;
  h ^= h << 13; h ^= h >> 17; h ^= h << 5; h *= 2654435761u; h ^= h >> 15;
  return float(h & 0xffffffu) / 16777215.0;
}
void main(){
  vec3 c = texture2D(uTex, vUv).rgb * uExposure;
  if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0); // a not-a-number shows magenta
  c = AgXToneMapping(max(c, vec3(0.0)));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  c = vec3(safePow(c.r, uContrast), safePow(c.g, uContrast), safePow(c.b, uContrast));
  c = mix(c * 12.92, 1.055 * vec3(safePow(c.r, 1.0 / 2.4), safePow(c.g, 1.0 / 2.4), safePow(c.b, 1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  uvec3 k = uvec3(uint(gl_FragCoord.x), uint(gl_FragCoord.y), uint(uSeedFrame.y) + uint(uSeedFrame.x));
  float n1 = hashf(k), n2 = hashf(k + uvec3(7u, 3u, 11u));
  float fixedPat = hashf(uvec3(k.xy, uint(uSeedFrame.x))) - 0.5;
  c += ((n1 + n2 - 1.0) * 2.449 * uGrainSd + fixedPat * uDither) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;
