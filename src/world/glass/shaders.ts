// Glass: one code path, three routes of its own (kit/03-METHOD.md, part 1).
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR } from './vapour';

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
export function glassFrag(route: number, split: boolean): string { return /* glsl */ `
#define ROUTE ${route}
#define SPLIT ${split ? 1 : 0}
${GUARD}${ENV_PANO}${VAPOUR}
varying vec3 vWp, vN; varying float vR;
uniform sampler2D uBehind, uBack; uniform vec2 uRT; uniform mat4 uViewProj;
uniform vec3 uSeam; uniform float uWallM, uWall, uIor, uReach, uSplit, uVSteps, uGlint, uGlintTight, uCore, uCoreTight, uInner, uMirror, uNormalStep, uRimGuide; uniform mat4 uModel; uniform vec3 uAbsorb;
// The low sun as a light with a shape: a wide warm glow round its place, seen only in the glass.
// The glow is wide; the core is the sun's own small bright image, the highlight of cast glass.
vec3 sunGlow(vec3 d){ float mu = max(dot(d, uSunDir), 0.0); return uSunCol * (uGlint * safePow(mu, uGlintTight) + uCore * safePow(mu, uCoreTight)); }
// The sun's own small image alone, for a ray that has crossed the wall and left it: the broad glow is the mirror's.
vec3 sunDisc(vec3 d){ float mu = max(dot(d, uSunDir), 0.0); return uSunCol * uCore * safePow(mu, uCoreTight); }
// The shell's own surface, lobe by lobe, so a seam between two lobes is as sharp as the shape and not as the mesh.
float lobeSdf(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w, uLobeK); } return d; }
vec3 lobeNormal(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec2 e = vec2(uNormalStep, -uNormalStep);
  vec3 g = e.xyy * lobeSdf(pl + e.xyy) + e.yyx * lobeSdf(pl + e.yyx) + e.yxy * lobeSdf(pl + e.yxy) + e.xxx * lobeSdf(pl + e.xxx);
  return safeNormalize(mat3(uModel) * g);
}
vec2 proj(vec3 p){ vec4 c = uViewProj * vec4(p, 1.0); return c.xy / max(c.w, 1e-5) * 0.5 + 0.5; }
bool inFrame(vec2 u){ return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0; }
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition);
  vec3 N = lobeNormal(vWp); if(dot(N, vN) < 0.0) N = safeNormalize(vN);
  float ci = max(dot(-V, N), 0.0);
  float F = 0.04 + 0.96 * safePow(1.0 - ci, 5.0);
  vec3 rd = reflect(V, N);
  vec3 refl = env(rd) * uMirror + sunGlow(rd);
  float R = max(vR, 0.02); float w = min(uWall * R, uWallM);
#if ROUTE == 0
  // One cast body: the wall's long path shows at the body's outer outline only. Where more of the body stands behind
  // this lobe on the same view ray, the lobe's edge is a seam, a thin bright line with a thin dark one beside it.
  vec2 suv = gl_FragCoord.xy / uRT;
  vec4 bk = texture2D(uBack, suv);
  float bodyBehind = bk.a - length(vWp - cameraPosition) - 2.0 * R * ci;
  w = mix(w, min(w, uSeam.x), smoothstep(uSeam.y, uSeam.z, bodyBehind));
#endif
  float Ri = R - w;
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float b = R * dot(N, dg);
  float t1 = -b - sqrt(max(b * b - (R * R - Ri * Ri), 0.0));
  vec3 P2 = vWp + dg * t1; vec3 N2 = (P2 - C) / Ri;
  vec3 dc = refract(dg, N2, uIor);
  float path = t1; vec3 trans; float F2 = 0.0; vec3 refl2 = vec3(0.0);
  if(dot(dc, dc) < 0.5){
    // The ray cannot leave the wall into the hollow: it is thrown back by the inner wall, crosses the wall again
    // and leaves by the outer face further round. By the shell's symmetry the way out is as long as the way in.
    vec3 dr = reflect(dg, N2);
    vec3 P3r = P2 + dr * t1; vec3 N3r = safeNormalize(P3r - C);
    vec3 dor = refract(dr, -N3r, uIor);
    if(dot(dor, dor) < 0.5) dor = reflect(dr, -N3r);
    // STAND-IN for the light carried round inside the wall and let out at the rim (edge-lit glass): a share of the sun's glow, not a traced path.
    // Where that ray leaves toward the far side it shows the picture behind, bent, as the rest of the glass does;
    // where it is thrown back toward the eye's side it shows the sky or the sea there.
    vec3 seen = env(dor);
#if ROUTE != 1
    vec2 uvr = proj(P3r + dor * uReach);
    if(dot(dor, V) > 0.0 && inFrame(uvr)) seen = texture2D(uBehind, uvr).rgb;
#endif
    trans = seen + sunDisc(dor) + sunGlow(dg) * uRimGuide;
    path += t1;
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
    // The glass's own inside is read where it is, from the inner wall (as the light route reads it), and only the
    // world behind is read far off: the inside keeps its true size (the check glass-bend).
    vec4 vp = marchVapour(P2, dc, uVSteps, ign(gl_FragCoord.xy));
    trans = trans * (1.0 - vp.a) + vp.rgb;
#endif
    // The inner wall mirrors the sky too: the second rim line of a thick shell, one wall inside the first.
    float ci2 = max(dot(-dg, N2), 0.0);
    // Seen from inside the glass the inner wall turns to a full mirror at the angle where the ray can no longer leave,
    // not at grazing: the mirror strength is read by the angle the ray would leave at, in the hollow.
    float ct2 = sqrt(max(1.0 - uIor * uIor * (1.0 - ci2 * ci2), 0.0));
    F2 = uInner * (0.04 + 0.96 * safePow(1.0 - ct2, 5.0));
    // The mirrored ray's true way: thrown back by the inner wall, across the wall again and out by the outer face.
    vec3 ri = reflect(dg, N2);
    vec3 Nri = safeNormalize(P2 + ri * t1 - C);
    vec3 ro = refract(ri, -Nri, uIor);
    if(dot(ro, ro) < 0.5) ro = reflect(ri, -Nri);
    refl2 = env(ro) * uMirror + sunGlow(ro);
  }
  vec3 col = mix(mix(trans, refl2, min(F2, 1.0)) * exp(-uAbsorb * path), refl, F);
  gl_FragColor = vec4(col, 1.0);
}`; }
