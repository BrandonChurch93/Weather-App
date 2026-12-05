// Glass: one code path, three routes of its own (kit/03-METHOD.md, part 1).
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR } from './vapour';
import { GLASS } from './settings';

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

// The solid body as it stands for every large solid (the sun's ball, the moon, the ring): unchanged by the small bodies' glass below.
const SOLID_BODY = /* glsl */ `  // A body with no hollow: in by the near face, across the glass, out by the far face of the ball that fits it here.
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float chord = 2.0 * R * max(dot(-N, dg), 0.0);
  vec3 P2 = vWp + dg * chord; vec3 N2 = safeNormalize(P2 - C);
  vec3 dout = refract(dg, -N2, uIor);
  if(dot(dout, dout) < 0.5) dout = reflect(dg, -N2);
  float path = chord; float F2 = 0.0; vec3 refl2 = vec3(0.0);
#if ROUTE == 1
  vec3 trans = env(dout);
#else
  vec2 uvs = proj(P2 + dout * uReach);
  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : env(dout);
#endif
  // sunLine by the path again: the path is shortest for the ray that grazes the outline, and the line stands there.
  float chordEdge = 2.0 * R * sqrt(1.0 - 1.0 / (uIor * uIor));
  float sunShare = safePow(clamp((2.0 * R - chord) / max(2.0 * R - chordEdge, 1e-6), 0.0, 1.0), uSunLine.w);
  float skyShare = sunShare;
`;

// The small bodies' glass (lead's ruling D80; the family's builder keeps it). A solid that knows three things more:
// its true radius under the floor (the floor is the dress's named setting), a slab where the ball that fits a face is
// thicker than the body (in at one face, across the thickness, out by the parallel face, so the leaving ray keeps the
// entering direction and the body shows what is under and behind it, shifted a little), and a reach of its own for
// each of the two ways out. Its tint is what the glass takes along the path it truly crosses.
const SMALL_SOLID = /* glsl */ `
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float cg = max(dot(-N, dg), 0.0);
  float chord = 2.0 * R * cg;
  float across = uSlabM / max(cg, 0.05);
  bool isSlab = uSlabM > 0.0 && across < chord;
  if(isSlab) chord = across;
  vec3 P2 = vWp + dg * chord; vec3 N2 = isSlab ? N : safeNormalize(P2 - C);
  vec3 dout = refract(dg, -N2, uIor);
  if(dot(dout, dout) < 0.5) dout = reflect(dg, -N2);
  float path = chord; float F2 = 0.0; vec3 refl2 = vec3(0.0);
#if ROUTE == 1
  vec3 trans = env(dout);
#else
  vec2 uvs = proj(P2 + dout * (isSlab ? uSlabReach : uOwnReach));
  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : env(dout);
#endif
  // sunLine by the path, as the large solid has it; a slab's flat face carries no line (its rolled rim does).
  float chordEdge = 2.0 * R * sqrt(1.0 - 1.0 / (uIor * uIor));
  float sunShare = isSlab ? 0.0 : safePow(clamp((2.0 * R - chord) / max(2.0 * R - chordEdge, 1e-6), 0.0, 1.0), uSunLine.w);
  float skyShare = sunShare;
`;

/** What the small bodies' glass is told when a shader is made. Nothing given: the glass as every large body has it. */
export interface GlassOwn {
  /** The least radius, metres, a face is bent by. GLASS.floorM where none is given. */
  floorM?: number;
  /** True for a solid drawn by the small bodies' branch (true radius, slab, reaches of its own). */
  small?: boolean;
}
const glslFloat = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v));

// ROUTE 0: full glass (two surfaces, reads the picture behind). 1: light glass (sky, sea and its own inside,
// no picture). 2: single surface with one copy of the picture (the named fallback).
// body: the cloud's own shell where nothing is said; 'solid' is a body with no hollow (platforms, the sun's ball, the
// moon, the ring). ownShape: true for the large cloud alone, whose lobes and vapour the shader knows; a mesh dressed
// through ./dress.ts takes its faces from its own normals and has no vapour inside yet.
export function glassFrag(route: number, split: boolean, body: 'shell' | 'solid' = 'shell', ownShape = true, own: GlassOwn = {}): string { return /* glsl */ `
#define ROUTE ${route}
#define SOLID ${body === 'solid' ? 1 : 0}
#define OWN_SHAPE ${ownShape ? 1 : 0}
#define SPLIT ${split ? 1 : 0}
${GUARD}${ENV_PANO}${VAPOUR}
varying vec3 vWp, vN; varying float vR;
uniform sampler2D uBehind, uBack; uniform vec2 uRT; uniform mat4 uViewProj;
uniform vec3 uSeam; uniform float uSeamLine, uWallM, uWall, uIor, uReach, uSplit, uVSteps, uInner, uSheen, uNormalStep; uniform mat4 uModel; uniform vec3 uAbsorb;
uniform vec4 uSunLine, uSunShares; uniform vec2 uSunGlint;
uniform vec4 uSkyLine, uLineWall; uniform vec3 uLineFirst, uCurve; uniform vec2 uLineSecond, uSkyDome;
${own.small ? 'uniform float uSlabM, uSlabReach, uOwnReach;\n' : ''}// The glass's bright lines (lead's ruling D63): all three are the ONE body of light(), its colour, its direction and
// its strength of the instant as light() gives them; nothing here gives light when that body gives none. What the
// sky's cover takes from the sun belongs in light() itself, so the vapour, the rain and these lines dim as one.
vec3 bodyLight(Light L){ return L.sun; }
// sunLine's lobe, a closed form and not a traced path: the wall turns the ray outward by a named share of the face's
// own direction; the line is bright where that turned ray points at the sun, so the body's side toward the sun is the bright one.
float lineLobe(vec3 V, vec3 N, vec3 S){ return safePow(max(dot(safeNormalize(V + N * uSunLine.z), S), 0.0), uSunLine.y); }
// skyLine (an addition to D63): the wall's second light, the sky's whole dome, read from the panorama's soft copy at
// its named level (a few texels for the whole dome) on the side the face looks to, lifted toward the zenith by its
// named share (always above the horizon, so the read is the sky's own and is exactly zero when the sky is black).
// Not a constant: no sky, no line.
vec3 skyDome(vec3 N){ return envLod(safeNormalize(vec3(N.x, abs(N.y) + uSkyDome.y, N.z)), uSkyDome.x); }
// The wall's place under a pixel: 0 at the outline, 1 where the hollow begins, more than 1 over the hollow: how far
// inside the outline the pixel stands, in walls. On a face of radius Rc that is Rc * (1 - sin) / w, sin being the sine
// between the view ray and the face. Rc is the face's own radius of bend toward the eye (faceRadius), read from the
// field, not the lobe's nominal one, so the lines keep one width on the picture all round the body and thin out in a
// valley between lobes. Three soft shapes stand on it: the first line at the outline, the wall's own band, and the
// second line where the hollow begins; between the band and the second line the wall is left darker (the thin dark
// line of a thick wall).
float wallPlace(float ci, float Rc, float w){ return Rc * (1.0 - sqrt(max(1.0 - ci * ci, 0.0))) / max(w, 1e-6); }
vec3 wallShapes(float s){
  float so = (s - uLineSecond.x) / max(uLineSecond.y, 1e-6);
  return vec3(uLineFirst.z + (1.0 - uLineFirst.z) * (1.0 - smoothstep(uLineFirst.x, uLineFirst.y, s)) , smoothstep(uLineWall.x, uLineWall.y, s) * (1.0 - smoothstep(uLineWall.z, uLineWall.w, s)), exp(-so * so));
}
// sunGlint: the sun's own mirror image on the outer face, where the face turns it to the eye.
float glintLobe(vec3 rd, vec3 S){ return uSunGlint.x * safePow(max(dot(rd, S), 0.0), uSunGlint.y); }
// The shell's own surface, lobe by lobe, so a seam between two lobes is as sharp as the shape and not as the mesh.
float lobeSdf(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w, uLobeK); } return d; }
vec3 lobeNormal(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec2 e = vec2(uNormalStep, -uNormalStep);
  vec3 g = e.xyy * lobeSdf(pl + e.xyy) + e.yyx * lobeSdf(pl + e.yyx) + e.yxy * lobeSdf(pl + e.yxy) + e.xxx * lobeSdf(pl + e.xxx);
  return safeNormalize(mat3(uModel) * g);
}
// The face's radius of bend toward the eye: how far one must go along the face for its direction to turn by one
// radian, read over a named step. Held between named shares of the lobe's own radius.
float faceRadius(vec3 p, vec3 V, vec3 N, float R){
  vec3 u = N * dot(V, N) - V; float ul = length(u); if(ul < 1e-4) return R;
  vec3 N2 = lobeNormal(p + u / ul * uCurve.x);
  return clamp(uCurve.x / max(length(N2 - N), 1e-6), uCurve.y * R, uCurve.z * R);
}
vec2 proj(vec3 p){ vec4 c = uViewProj * vec4(p, 1.0); return c.xy / max(c.w, 1e-5) * 0.5 + 0.5; }
bool inFrame(vec2 u){ return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0; }
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition);
#if OWN_SHAPE == 1
  vec3 N = lobeNormal(vWp); if(dot(N, vN) < 0.0) N = safeNormalize(vN);
#else
  vec3 N = safeNormalize(vN);
#endif
  float ci = max(dot(-V, N), 0.0);
  float F = 0.04 + 0.96 * safePow(1.0 - ci, 5.0);
  vec3 rd = reflect(V, N);
  Light L = light(vWp, N); vec3 sunNow = bodyLight(L);
  vec3 refl = env(rd) * uSheen + sunNow * glintLobe(rd, L.sunDir);
  float R = max(vR, ${glslFloat(own.floorM ?? GLASS.floorM)}); float w = min(uWall * R, uWallM);
#if OWN_SHAPE == 1
  float Rc = faceRadius(vWp, V, N, R);
#else
  float Rc = R;
#endif
  float seamAt = 0.0;
#if ROUTE == 0
  // One cast body: the wall's long path shows at the body's outer outline only. Where more of the body stands behind
  // this lobe on the same view ray, the lobe's edge is a seam, a thin bright line with a thin dark one beside it.
  vec2 suv = gl_FragCoord.xy / uRT;
  vec4 bk = texture2D(uBack, suv);
  float bodyBehind = bk.a - length(vWp - cameraPosition) - 2.0 * R * ci;
  seamAt = smoothstep(uSeam.y, uSeam.z, bodyBehind);
  w = mix(w, min(w, uSeam.x), seamAt);
#endif
#if SOLID == 1
${own.small ? SMALL_SOLID.slice(1) : SOLID_BODY}#else
  float Ri = R - w;
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float b = R * dot(N, dg);
  float t1 = -b - sqrt(max(b * b - (R * R - Ri * Ri), 0.0));
  vec3 P2 = vWp + dg * t1; vec3 N2 = (P2 - C) / Ri;
  vec3 dc = refract(dg, N2, uIor);
  float path = t1; vec3 trans; float F2 = 0.0; vec3 refl2 = vec3(0.0);
  // The lines by the wall's place (see wallPlace): the sun's and the sky's take the same three shapes, each with its own shares.
  float place = wallPlace(ci, Rc, w); vec3 shp = wallShapes(place);
  // A seam is one soft bright line with a soft dark one beside it: there the band and the second line are not drawn
  // and the first line keeps its named share.
  shp *= mix(vec3(1.0), vec3(uSeamLine, 0.0, 0.0), seamAt);
  float sunShare = uSunShares.x * shp.x * step(place, 1.0) + uSunShares.y * shp.y + uSunShares.z * shp.z + uSunShares.w * (1.0 - smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place));
  float skyShare = shp.x * step(place, 1.0) + uSkyLine.y * shp.y + uSkyLine.z * shp.z + uSkyLine.w * smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place);
  if(dot(dc, dc) < 0.5){
    // The ray cannot leave the wall into the hollow: it is thrown back by the inner wall, crosses the wall again
    // and leaves by the outer face further round. By the shell's symmetry the way out is as long as the way in.
    vec3 dr = reflect(dg, N2);
    vec3 P3r = P2 + dr * t1; vec3 N3r = safeNormalize(P3r - C);
    vec3 dor = refract(dr, -N3r, uIor);
    if(dot(dor, dor) < 0.5) dor = reflect(dr, -N3r);
    // Where that ray leaves toward the far side it shows the picture behind, bent, as the rest of the glass does;
    // where it is thrown back toward the eye's side it shows the sky or the sea there.
    vec3 seen = env(dor);
#if ROUTE != 1
    vec2 uvr = proj(P3r + dor * uReach);
    if(dot(dor, V) > 0.0 && inFrame(uvr)) seen = texture2D(uBehind, uvr).rgb;
#endif
    trans = seen;
    path += t1;
  } else {
#if ROUTE == 1
    trans = env(dc);
#if OWN_SHAPE == 1
    vec4 vp = marchVapour(P2, dc, uVSteps, ign(gl_FragCoord.xy));
    trans = trans * (1.0 - vp.a) + vp.rgb;
#endif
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
#if OWN_SHAPE == 1
    vec4 vp = marchVapour(P2, dc, uVSteps, ign(gl_FragCoord.xy));
    trans = trans * (1.0 - vp.a) + vp.rgb;
#endif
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
    refl2 = env(ro) * uSheen;
  }
#endif
  vec3 lines = sunNow * (uSunLine.x * lineLobe(V, N, L.sunDir) * sunShare) + skyDome(N) * (uSkyLine.x * skyShare);
  vec3 col = mix((mix(trans, refl2, min(F2, 1.0)) + lines) * exp(-uAbsorb * path), refl, F);
  gl_FragColor = vec4(col, 1.0);
}`; }
