// Glass: one code path, three routes of its own (kit/03-METHOD.md, part 1).
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR } from './vapour';
import { GLASS } from './settings';
import { VAPOUR as V } from '../vapour/settings';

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
  // A slab's flat face that looks up mirrors the sky by at least its named share (still water with a film and beads on it mirrors more than bare glass).
  if(isSlab) F = max(F, uSlabMirror * max(N.y, 0.0));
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
  // A slab's flat face that looks up carries beads and a film: they scatter the sky's whole dome by a named share (0: bare glass).
  float skyShare = isSlab ? uSlabDew * max(N.y, 0.0) : sunShare;
`;

const glslFloat = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v));

// A small solid may have a body (the lead's ruling of 3:48 AM, Dec 5: glass with a body, not a new material), each
// part a named amount of the dress and none of it compiled in where the dress names none:
// - the read may be blurred until no image survives (uBodyRead.x of the read is the sky's soft copy at level .y);
// - the bright lines may be more or less (uBodyRead.z, the lit rim's amount);
// - an inner light may be added along the path (uBodyGlow: its colour and the path it is told across; uBodyRead.w:
//   how much lower in the body than its middle the light sits, as a share), which the glass's own colour then filters
//   as it does everything inside it. Only the small sun names one (METHOD line 73);
// - a white body by formula (METHOD part 2: no march). The body is the dress's own balls, each smaller than its lobe
//   by a named share so the rim stays clear glass; the length of the eye's own ray inside each ball (the straight ray,
//   as through a thin wall, so the rim keeps its true width) is a formula, summed, and
//   shaped by one noise read; its light is the large vapour's own terms (its phase rule, its deep light, its fill
//   from light()), with the way toward the sun read through the same balls. One pass, no steps.
const milkBody = (lobes: number): string => lobes > 0 ? /* glsl */ `
  {
    float thick = 0.0; float midT = 0.0; vec3 mc[${lobes}];
    for(int i = 0; i < ${lobes}; i++){
      mc[i] = (modelMatrix * vec4(uMilkLobe[i].xyz, 1.0)).xyz;
      vec3 oc = vWp - mc[i]; float bq = dot(oc, V); float hq = bq * bq - dot(oc, oc) + uMilkLobe[i].w * uMilkLobe[i].w;
      if(hq > 0.0){ float sq = sqrt(hq); float t0 = max(-bq - sq, 0.0); float t1 = max(-bq + sq, 0.0); thick += t1 - t0; midT += (t1 - t0) * 0.5 * (t0 + t1); }
    }
    if(thick > 0.0){
      float sigma = uMilk.x;
      // The place its light is reckoned at: the middle of what the ray crosses, each ball by its length (so it moves
      // smoothly from ball to ball); the way from there toward the sun is the longest through any one ball (balls
      // that overlap are one body, not two).
      vec3 Pm = vWp + V * (midT / thick);
      float toSun = 0.0;
      for(int i = 0; i < ${lobes}; i++){
        vec3 oc = Pm - mc[i]; float bq = dot(oc, L.sunDir); float hq = bq * bq - dot(oc, oc) + uMilkLobe[i].w * uMilkLobe[i].w;
        if(hq > 0.0){ float sq = sqrt(hq); toSun = max(toSun, max(-bq + sq, 0.0) - max(-bq - sq, 0.0)); }
      }
      thick *= mix(1.0 - uMilk.z, 1.0, vNoise((uInvModelOwn * vec4(Pm, 1.0)).xyz / uMilk.y).r);
      float tauS = sigma * toSun;
      float Tl = exp(-tauS) + uVDeep.x * exp(-tauS * uVDeep.y) + uVDeep.x * uVDeep.x * exp(-tauS * uVDeep.y * uVDeep.y);
      float mu = dot(dg, L.sunDir);
      float phase = mix(hgPhase(mu, ${glslFloat(V.hgBack)}), hgPhase(mu, ${glslFloat(V.hgForward)}), ${glslFloat(V.hgForwardShare)}) * 12.566;
      float hm = 0.5 + 0.5 * N.y;
      vec3 fill = L.zenith * ${glslFloat(V.zenithShare)} * mix(0.6, 1.0, hm) + L.horizon * ${glslFloat(V.horizonShare)} + L.seaUp * ${glslFloat(V.seaShare)} * (1.0 - hm);
      vec3 Lm = L.sun * Tl * (uVGain.x * phase + uVGain.y) + fill * uVGain.z * mix(uVShade, 1.0, min(Tl, 1.0));
      float am = 1.0 - exp(-sigma * thick);
      trans = trans * (1.0 - am) + Lm * (am * uMilk.w);
    }
  }
` : '';
const smallBody = (own: GlassOwn): string => own.body === undefined ? '' : /* glsl */ `
  trans = mix(trans, envLod(dout, uBodyRead.y), uBodyRead.x);${milkBody(own.body)}
  trans += uBodyGlow.rgb * clamp(path / max(uBodyGlow.w, 1e-6), 0.0, 1.0) * (1.0 - uBodyRead.w * N.y);
  sunShare *= uBodyRead.z; skyShare *= uBodyRead.z;
`;
const smallUniforms = (own: GlassOwn): string => !own.small ? '' : 'uniform float uSlabM, uSlabReach, uOwnReach, uSlabMirror, uSlabDew;\n' + (own.body === undefined ? '' : 'uniform vec4 uBodyRead, uBodyGlow;\n' + (own.body > 0 ? `uniform mat4 modelMatrix, uInvModelOwn; uniform vec4 uMilkLobe[${own.body}]; uniform vec4 uMilk;\n` : ''));

/** What the small bodies' glass is told when a shader is made. Nothing given: the glass as every large body has it. */
export interface GlassOwn {
  /** The least radius, metres, a face is bent by. GLASS.floorM where none is given. */
  floorM?: number;
  /** True for a solid drawn by the small bodies' branch (true radius, slab, reaches of its own). */
  small?: boolean;
  /** A small solid with a body (a blurred read, a rim amount, an inner light, a white body): the count of the white body's balls, 0 where it has none. Left out: clear glass. */
  body?: number;
}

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
uniform vec4 uSunLine, uSunShares; uniform vec2 uSunGlint; uniform vec4 uSunCore; uniform float uSunCoreLift;
uniform vec4 uSkyLine, uLineWall, uLineFirst; uniform vec3 uCurve, uLineShares; uniform vec2 uLineSecond, uSkyDome, uLinePeak, uSkyFace; uniform vec4 uSeamOut; uniform vec3 uSunFar; uniform float uSkyThere, uSkyUnder, uSeamSoft;
uniform vec4 uFaceSky, uWallWave; uniform vec3 uWallPool; uniform vec2 uWallLens, uWallTurn, uBody; uniform vec3 uFaceLook; uniform vec4 uFaceBand; uniform vec2 uFaceWall, uFaceUnder; uniform vec4 uLineBreak; uniform vec3 uFaceSun;
// Rec. 709's weights of a colour's brightness.
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
${smallUniforms(own)}// The glass's bright lines (lead's ruling D63): all three are the ONE body of light(), its colour, its direction and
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
// How much of the sky's line a face carries: all of it where it looks up, its named shares where it stands upright
// and where it looks down (the dome lights the top of the body; the sides and the underside carry less of it).
float skyFace(vec3 N){ return N.y > 0.0 ? mix(uSkyFace.x, 1.0, N.y) : mix(uSkyFace.x, uSkyFace.y, -N.y); }
// The sky's own value behind a place: the panorama's soft copy along the view ray (lifted the same way, so it is the
// sky's and is exactly zero when the sky is black), at its named level.
vec3 skyThere(vec3 V){ return envLod(safeNormalize(vec3(V.x, abs(V.y) + uSkyDome.y, V.z)), uSkyThere); }
// skyLine's light: the dome's colour on the side the face looks to, at the brightness of the sky that stands behind
// the place. The line's gain is so a share of the sky's own value there: the sky rises, the line rises with it.
// The wall is a lens laid along the outline: across it the world stands turned over. At the outline it looks to the
// body's side of the view ray, where the hollow begins it looks outward, by a named bend. So the wall's lines take
// the sky's light of the side they look to: on the sun's side the inner lines are the bright ones, on the far side
// the one line at the outline is, and at the top they stay near the sky behind.
vec3 wallLook(vec3 V, vec3 Ns, float s){ return safeNormalize(V - Ns * (uWallLens.x * (1.0 - 2.0 * clamp(s, 0.0, 1.0)))); }
// skyLine's light: the sky where the wall looks (look), its own colour by a named share and for the rest the dome's
// colour on the side the face looks to at that brightness. A share of the sky's own value: the sky rises, the line rises with it.
vec3 skyLight(vec3 N, vec3 look){ vec3 d = skyDome(N); vec3 t = skyThere(look); return mix(d * (dot(t, LUMA) / max(dot(d, LUMA), 1e-6)), t, uWallLens.y); }
// faceSky: the sky's light over the whole face of a lobe, not only in its wall. A blown bulb turns the low sky
// through itself: each face shows the panorama's soft copy on the side it is turned to across the view ray (Ns times
// the sine, so the middle of a face looks straight on), leaned forward by a named share and held toward the low sky
// by another: warm and bright on the faces turned to the low sun's sky, deep blue on those turned away. It stands
// over the hollow (from the second line inward) and by a named share over the wall too (so the wall is dark between
// its lines only where the sky it looks to is dark), a named share of it in the middle of the face and all of its
// gain toward the rim. The sky's own light: nothing when the sky is black.
vec3 faceSky(vec3 V, vec3 N, float ci, float place, vec3 sun, vec3 S){
  vec3 side = N - V * dot(N, V);
  vec3 d = safeNormalize(vec3(side.x, side.y * uFaceLook.y, side.z) + V * uFaceLook.x);
  // With it the ONE sun of light() (D63), broad and warm on the faces whose look is toward it: its own colour and
  // strength of the instant, zero when light() gives none.
  // Over the wall itself the sky's part keeps only a named share (the wall is clear glass, not frost) and the sun's
  // part its own: the rim turned to the low sun glows warm across its whole wall, the rim turned away stays clear.
  float past = smoothstep(uLineSecond.x, uLineSecond.x + uFaceLook.z, place);
  vec3 sky = envLod(d, uFaceSky.x) * (uFaceSky.y * mix(uFaceWall.x, 1.0, past));
  vec3 warm = sun * (uFaceSun.x * safePow(max(dot(d, S), 0.0), uFaceSun.y) * mix(uFaceWall.y, 1.0, past));
  // Its share over the face: a soft band just inside the second line (the bulb's own pale band, as wide as the wall
  // is thick there), a rise toward the rim beyond it, and a small named share left in the middle of the face.
  // The sun's part keeps to the rim by its own tighter power and has no share in the middle: the middle of a lobe
  // is clear, the sky's cool light alone, with no warm sheen across it.
  // The band is the dome's: whole where the face looks up across the view ray, its named share where it stands
  // upright or looks down (the top of a lobe carries the pale band; its sides stay clear).
  float band = uFaceBand.x * mix(uFaceBand.w, 1.0, max(safeNormalize(side).y, 0.0)) * (1.0 - smoothstep(uFaceBand.y, uFaceBand.y + uFaceBand.z, place));
  return sky * (uFaceSky.z + safePow(1.0 - ci, uFaceSky.w) + band) + warm * (safePow(1.0 - ci, uFaceSun.z) + band);
}
// The wall is blown, not turned on a lathe: thin at the top of the body, pooled thick low on it, and swelling and
// thinning slowly over it (two slow waves of the place on the body, a formula and no noise).
// With it (y) two more slow waves' product, 0 to 1: where the inner lines stand full and where they break off (see uLineBreak).
vec2 wallUneven(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float h = clamp((pl.y - uBody.x) / max(uBody.y, 1e-6), 0.0, 1.0);
  return vec2(mix(uWallPool.x, uWallPool.y, h) * (1.0 + uWallPool.z * sin(dot(pl, uWallWave.xyz)) * sin(dot(pl.zxy, uWallWave.xyz) + uWallWave.w)),
    0.5 + 0.5 * sin(dot(pl, uWallWave.yzx) * uLineBreak.y + uWallWave.w) * sin(dot(pl.yzx, uWallWave.xyz) * uLineBreak.y));
}
// The wall's place under a pixel: 0 at the outline, 1 where the hollow begins, more than 1 over the hollow: how far
// inside the outline the pixel stands, in walls. On a face of radius Rc that is Rc * (1 - sin) / w, sin being the sine
// between the view ray and the face. Rc is the face's own radius of bend toward the eye (faceRadius), read from the
// field, not the lobe's nominal one, so the lines keep one width on the picture all round the body and thin out in a
// valley between lobes. Three soft shapes stand on it: the first line at the outline, the wall's own band, and the
// second line where the hollow begins; between the band and the second line the wall is left darker (the thin dark
// line of a thick wall).
float wallPlace(float ci, float Rc, float w){ return Rc * (1.0 - sqrt(max(1.0 - ci * ci, 0.0))) / max(w, 1e-6); }
// The first line's crisp part: full to its named place, gone a named step further in.
float firstCrisp(float s){ return 1.0 - smoothstep(uLineFirst.x, uLineFirst.x + uLineFirst.y, s); }
vec3 wallShapes(float s){
  float so = (s - uLineSecond.x) / max(uLineSecond.y, 1e-6);
  float first = uLineShares.y * (1.0 - smoothstep(uLineFirst.z - uLineFirst.w, uLineFirst.z, s)) + (1.0 - uLineShares.y) * firstCrisp(s);
  float band = smoothstep(uLineWall.x, uLineWall.y, s) * (1.0 - smoothstep(uLineWall.z, uLineWall.w, s)) * (uLineShares.z + (1.0 - uLineShares.z) * (1.0 - smoothstep(uLinePeak.x, uLinePeak.x + uLinePeak.y, s)));
  return vec3(first, band, exp(-so * so));
}
// The band's bright leading part alone, without its plateau.
float wallPeak(float s){ return smoothstep(uLineWall.x, uLineWall.y, s) * (1.0 - smoothstep(uLinePeak.x, uLinePeak.x + uLinePeak.y, s)); }
// sunCore: the sun's hard heart on the rim, for the glow to stand round. Where the outline faces the sun's side
// across the view ray (raised toward the top of the outline by a named share, FITTED to where the picture's two flares
// stand) a round spot, a named half angle along the outline and a named reach into the wall, with a hard edge,
// carries the sun's light at a named gain. Only a sun that stands ahead of the eye shows through the rim. The ONE sun of light():
// its colour and strength, zero when it gives none.
float sunCore(vec3 V, vec3 Ns, vec3 S, float place){
  vec3 side = S - V * dot(S, V); vec3 up = vec3(0.0, 1.0, 0.0) - V * V.y;
  vec3 at = safeNormalize(safeNormalize(side) + safeNormalize(up) * uSunCoreLift);
  // A round spot: its distance from the heart counted along the outline (the angle, against the half angle) and into
  // the wall (the place, against the reach), full inside and gone at 1, over a named last share.
  float r = sqrt(max(2.0 * (1.0 - dot(Ns, at)), 0.0) * uSunCore.y + place * place * uSunCore.z);
  return uSunCore.x * max(dot(S, V), 0.0) * step(1e-6, dot(side, side)) * (1.0 - smoothstep(1.0 - uSunCore.w, 1.0, r));
}
// sunGlint: the sun's own mirror image on the outer face, where the face turns it to the eye.
float glintLobe(vec3 rd, vec3 S){ return uSunGlint.x * safePow(max(dot(rd, S), 0.0), uSunGlint.y); }
// The shell's own surface, lobe by lobe, so a seam between two lobes is as sharp as the shape and not as the mesh.
float lobeSdf(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w, uLobeK); } return d; }
// besideLobes: how far the view ray through a point passes inside the lobes' one shape: each lobe's nearest approach
// to the ray, joined by the same smooth minimum as the shape. 1 where the ray is inside, 0 outside, fading over
// uSeamSoft pixels at the point's distance.
float besideLobes(vec3 q, vec3 V, float dist){
  vec3 ql = (uInvModel * vec4(q, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  float d = 1e3;
  for(int i = 0; i < NL; i++){ vec3 c = uLobe[i].xyz - ql; d = sminf(d, length(c - vl * dot(c, vl)) - uLobe[i].w, uLobeK); }
  float soft = uSeamSoft * dist * 2.0 / (uRT.y * length(vec3(uViewProj[0][1], uViewProj[1][1], uViewProj[2][1])));
  return 1.0 - smoothstep(-soft, soft, d);
}
// behindLobes: how far along the view ray from a point on the shell the lobes still stand: the farthest way out of
// any lobe the ray passes through, 0 where it passes through none.
float behindLobes(vec3 p, vec3 V){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  float far = 0.0;
  for(int i = 0; i < NL; i++){ vec3 c = uLobe[i].xyz - pl; float tc = dot(c, vl); float h = uLobe[i].w * uLobe[i].w - dot(c, c) + tc * tc; far = max(far, step(0.0, h) * (tc + sqrt(max(h, 0.0)))); }
  return far;
}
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
// A touch (MOTION 9.6), read by the one body that is touched; a body that is handed none of the three reads zeros
// and is at rest. uTouchRim: how much brighter the wall's lines stand (0 at rest). uTouchRing: the ring of light of
// a press: its middle on the frame (x and y as shares, from the lower left), its radius and its strength; lengths
// in frame heights. Its light is the sun's of light() and the sky's own picture: dark where they are dark.
uniform float uTouchRim, uTouchWide; uniform vec4 uTouchRing;
float touchRing(vec2 at){
  if(uTouchRing.w <= 0.0) return 0.0;
  float x = (length((at - uTouchRing.xy) * vec2(uRT.x / uRT.y, 1.0)) - uTouchRing.z) / max(uTouchWide, 1e-4);
  return uTouchRing.w * exp(-x * x);
}
bool inFrame(vec2 u){ return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0; }
void main(){
  vec3 Wp = vWp;
  vec3 V = safeNormalize(Wp - cameraPosition);
#if OWN_SHAPE == 1
  // The mesh is flat triangles and stands in steps in a crease between two lobes: the point is moved along the view
  // ray onto the lobes' own smooth shape (a named count of steps, each no longer than the seam's roundness), so the
  // wall, its lines and the ray through it are the shape's and not the mesh's.
  for(int i = 0; i < ${GLASS.ontoShape}; i++){ Wp += V * clamp(lobeSdf((uInvModel * vec4(Wp, 1.0)).xyz), -uLobeK, uLobeK); }
  vec3 N = lobeNormal(Wp); if(dot(N, vN) < 0.0) N = safeNormalize(vN);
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
  float Rc = faceRadius(Wp, V, N, R);
#else
  float Rc = R;
#endif
  float whole = 1.0;
#if OWN_SHAPE == 1
  vec2 uneven = wallUneven(Wp); w *= uneven.x;
  // The inner lines of a blown wall are not drawn all round: they stand full over a part of the body and break off
  // to a named share over the next, by a slow wave of the place on the body.
  whole = mix(uLineBreak.x, 1.0, smoothstep(uLineBreak.z, uLineBreak.w, uneven.y));
#endif
  float seamAt = 0.0;
  float sunFar = 0.0;
  float sunHeart = 0.0;
  vec3 face = vec3(0.0); vec3 look = V;
#if ROUTE == 0
  // One cast body: the wall's long path shows at the body's outer outline only. Where more of the body stands behind
  // this lobe on the same view ray, the lobe's edge is a seam, a thin bright line with a thin dark one beside it.
  vec2 suv = gl_FragCoord.xy / uRT;
  vec4 bk = texture2D(uBack, suv);
#if OWN_SHAPE == 1
  // The large cloud asks its lobes how far the body reaches behind this point (the drawn back faces are flat
  // triangles, and their corners would show as steps in the wall's width beside a seam).
  float bodyBehind = behindLobes(Wp, V) - 2.0 * R * ci;
#else
  float bodyBehind = bk.a - length(Wp - cameraPosition) - 2.0 * R * ci;
#endif
  seamAt = smoothstep(uSeam.y, uSeam.z, bodyBehind);
  // A crease between two lobes side by side has no body behind it on the view ray, yet it is not the outline either:
  // one step outward across the view ray, past where this face's own outline would stand, the body is still there.
  // Asked only where lines are drawn (within the named count of walls of the face's own outline).
  float inM = Rc * (1.0 - sqrt(max(1.0 - ci * ci, 0.0)));
  vec3 No = safeNormalize(N - V * dot(N, V));
#if OWN_SHAPE == 1
  // The large cloud knows its lobes: the body stands on the view ray through the stepped point where the ray passes
  // inside the lobes' one smooth shape. Asked of the shape and not of a drawn target, so the answer has no stair:
  // it fades over a named count of pixels.
  float bodyBeside = besideLobes(Wp + No * (inM * uSeamOut.x + uSeamOut.y), V, length(Wp - cameraPosition));
#else
  // Four reads a named count of pixels apart, so the answer has a soft edge and not a stair.
  vec2 ub = proj(Wp + No * (inM * uSeamOut.x + uSeamOut.y)); vec2 ud = vec2(uSeamSoft) / uRT;
  float bodyBeside = 0.25 * (step(0.001, texture2D(uBack, ub + ud).a) + step(0.001, texture2D(uBack, ub - ud).a) + step(0.001, texture2D(uBack, ub + vec2(ud.x, -ud.y)).a) + step(0.001, texture2D(uBack, ub + vec2(-ud.x, ud.y)).a));
#endif
  seamAt = max(seamAt, bodyBeside * (1.0 - smoothstep(uSeamOut.z * w, uSeamOut.w * w, inM)));
  w = mix(w, min(w, uSeam.x), seamAt);
#endif
#if SOLID == 1
${own.small ? SMALL_SOLID.slice(1) + smallBody(own).slice(1) : SOLID_BODY}#else
  float Ri = R - w;
  vec3 C = Wp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float b = R * dot(N, dg);
  float t1 = -b - sqrt(max(b * b - (R * R - Ri * Ri), 0.0));
  vec3 P2 = Wp + dg * t1; vec3 N2 = (P2 - C) / Ri;
  vec3 dc = refract(dg, N2, uIor);
  float path = t1; vec3 trans; float F2 = 0.0; vec3 refl2 = vec3(0.0);
  // The lines by the wall's place (see wallPlace): the sun's and the sky's take the same three shapes, each with its own shares.
  // The lines' width on the picture follows the face's turn by a named share: wide on a slow curve, tight in a crease.
  float place = wallPlace(ci, mix(Rc, uWallTurn.x, uWallTurn.y), w); vec3 shp = wallShapes(place);
  // A seam is one soft bright line with a soft dark one beside it: there the band and the second line are not drawn
  // and the first line keeps its named share.
  vec3 keep = mix(vec3(1.0), vec3(uSeamLine, 0.0, 0.0), seamAt) * vec3(1.0, whole, whole);
  // The sun's light is many times the sky's: its lines take the thin parts of the shapes alone (the first line's
  // crisp part, the band's leading peak, the second line), so no shoulder or plateau of them clips to a pale band
  // and the wall stays clear between its lines on the sun's side too.
  vec3 thin = vec3(firstCrisp(place), wallPeak(place), shp.z) * keep;
  shp *= keep;
  float sunShare = uSunShares.x * thin.x * step(place, 1.0) + uSunShares.y * thin.y + uSunShares.z * thin.z + uSunShares.w * (1.0 - smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place));
  // Which side of the body the pixel stands on: the face's direction across the view ray (up at the top of the
  // outline, level at its sides, down under it), whatever the face's lean toward the eye.
  vec3 Ns = safeNormalize(N - V * dot(N, V));
  // Under the body (dn) the wall is no ring: it keeps the first line's crisp part and shows the bright sky behind it
  // at its own named share; the shoulder, the band and the second line fade out as the face turns down.
  float dn = max(-Ns.y, 0.0);
  float skyShare = ((mix(shp.x, shp.x * firstCrisp(place), dn) + mix(uLineShares.x, uSkyUnder, dn)) * step(place, 1.0) + (uSkyLine.y * shp.y + uSkyLine.z * shp.z) * (1.0 - dn)) * skyFace(Ns) + uSkyLine.w * smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place);
  // The sun stands behind the body: its light crosses the glass and comes out in the first line on the side of the
  // outline that faces away from it, a narrow warm line there with a named share of its shoulder. The sun's own light, zero when light() gives none.
  look = wallLook(V, Ns, place); face = faceSky(V, N, ci, place, sunNow, L.sunDir) * mix(1.0, uFaceUnder.x, dn) * mix(1.0, uFaceUnder.y, seamAt * (1.0 - max(Ns.y, 0.0)));
  sunHeart = sunCore(V, Ns, L.sunDir, place) * (1.0 - seamAt);
  sunFar = uSunFar.x * safePow(max(dot(Ns, -safeNormalize(L.sunDir - V * dot(L.sunDir, V))), 0.0), uSunFar.y) * shp.x * mix(firstCrisp(place), 1.0, uSunFar.z) * step(place, 1.0);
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
    float cav = max(bk.a - length(Wp - cameraPosition) - 2.0 * w, 0.0);
    vec3 P3 = P2 + dc * cav;
#if OWN_SHAPE == 1
    // The large cloud's far wall turns as its lobes do: the face there is asked of the shape, not read from the
    // drawn back faces, whose one answer a pixel the wall's bend would spread into stepped bands near the outline.
    vec3 Nb = lobeNormal(P3);
#else
    vec4 bk3 = texture2D(uBack, proj(P3)); if(bk3.a < 0.001) bk3 = bk;
    vec3 Nb = dot(bk3.xyz, bk3.xyz) > 0.01 ? safeNormalize(bk3.xyz) : dc;
#endif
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
  vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart) + skyLight(N, look) * (uSkyLine.x * skyShare);
  lines = lines * (1.0 + uTouchRim) + (sunNow + skyLight(N, look)) * touchRing(proj(Wp));
  vec3 col = mix((mix(trans, refl2, min(F2, 1.0)) + lines) * exp(-uAbsorb * path), refl, F) + face;
  gl_FragColor = vec4(col, 1.0);
}`; }
