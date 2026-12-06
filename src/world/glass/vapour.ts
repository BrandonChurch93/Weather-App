// The cloud inside the glass, marched (kit/03-METHOD.md, part 2). The numbers are ../vapour/settings.ts; the noise is
// ../vapour/noise.ts; the same density and light in plain numbers, for the tests, is ../vapour/model.ts.
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR as V } from '../vapour/settings';

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const K = V.kinds[V.defaultKind];
// The mass's own form (settings: formRings): the bodies' places and sizes, found once a pixel before the march.
const FORM_N = V.formRings.reduce((n, r) => n + r[4], 0);
const FORM_SET = (() => { let at = 0; return V.formRings.map(([cx, cy, ax, ay, n, turn, rBig, rSmall, bigAt, zAmp]) => { const from = at; at += n; return `  for(int k = 0; k < ${n}; k++){ float th = 6.2831853 * (float(k) + ${f(turn)} * (uLoop * 1.0)) / ${f(n)}; vBlob[${from} + k] = vec4(vec3(${f(cx)} + ${f(ax)} * cos(th), ${f(cy)} + ${f(ay)} * sin(th), ${f(zAmp)} * sin(2.0 * th + 1.3)) * uVMassR, uVMassR.x * mix(${f(rSmall)}, ${f(rBig)}, 0.5 + 0.5 * cos(th - ${f(bigAt)}))); }`; }).join('\n'); })();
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
uniform sampler3D uVapourNoise; uniform sampler2D uVBlue; uniform float uVOwn, uVLoopSec; uniform vec4 uVKind;
// The object's arrival (kit/spec/MOTION.md, 9.1 form and unform): x how far the glass is clear, y how far the vapour
// stands, z the object's opacity (the drawer's; not read here). All 1 at rest: then every line below is the old one.
uniform vec3 uVArrival;
// How far the glass is gone, 0 at rest to 1 with no glass left, and how far the vapour is thinned away, 0 to 1.
float vGone(){ return uVOwn > 0.5 ? 1.0 - clamp(uVArrival.x, 0.0, 1.0) : 0.0; }
float vThin(){ return uVOwn > 0.5 ? 1.0 - clamp(uVArrival.y, 0.0, 1.0) : 0.0; }
// The fade toward the hollow's wall. At rest the glass's wall is the vapour's edge (wallSoftM). As the glass goes the
// fade widens inward, so a mass free of its glass has no cut edge: it falls to nothing well inside the silhouette, most
// at the lobes' middles, and it stands looser. As the vapour thins away its fade deepens further and its whole depth thins at once: it does not shrink to a ball.
float vWall(float d){
  float gone = vGone(), thin = vThin();
  if(gone > 0.0 || thin > 0.0){
    float keep = 1.0 - thin;
    return smoothstep(${f(V.formRimM)} * gone, ${f(V.wallSoftM)} + ${f(V.formSoftM)} * gone + ${f(V.formThinM)} * thin, -d) * keep * (1.0 - ${f(V.formLoose)} * gone);
  }
  return smoothstep(0.0, -${f(V.wallSoftM)}, d);
}
float sminf(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
vec4 vKind(){ return uVOwn > 0.5 ? uVKind : vec4(${f(K.dense)}, ${f(K.darkBase)}, ${f(K.fill)}, ${f(K.bright)}); }
vec4 vNoise(vec3 p){ if(uVOwn > 0.5) return texture(uVapourNoise, p); return texture(uNoise, p).rggr; }
// The hollow, 12% and the wall inside the lobes. Negative inside.
// Its lobes are joined hollowJoin times rounder than the glass's own (the roundness as handed, uLobeK): the balls are
// smaller than the glass's, so at the glass's own roundness the hollow's joins lay deeper than the glass's and the
// body ended short of them in cut edges, hidden under a glass with dark seams and bare under a round-joined one.
float vHollow(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink, uLobeK * ${f(V.hollowJoin)}); } return d; }
// The same hollow, and beside it the hollow with its lobes joined wallJoin times rounder (y): the wall's fade is
// measured to the rounder one, so the body does not thin along the cusp where two lobes' walls meet inside it and
// runs behind them as one cloud. The rounder hollow is nowhere smaller, and the vapour still ends at the true wall.
vec2 vHollowW(vec3 pl){ float d = 1e3, dw = 1e3; for(int i = 0; i < NL; i++){ float b = length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink; d = sminf(d, b, uLobeK * ${f(V.hollowJoin)}); dw = sminf(dw, b, uLobeK * ${f(V.wallJoin)}); } return vec2(d, min(d, dw)); }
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
${FORM_N > 0 ? `// The mass's own form (order of 12:03 AM, Dec 6): the body stands only inside a few large soft round bodies, joined
// softly, that go round their circuits and take one another's places in one loop. vBlob: each body's middle, metres
// from the mass's middle, and its radius, metres. Set once a pixel (vFormSet) before any read.
vec4 vBlob[${FORM_N}];
void vFormSet(){
${FORM_SET}
}
// A head's height from the puff's value: below formHeadFloor all stand level, and the rise from there starts with no
// corner (formHeadRound), so the straight lines where two puffs' cells meet lie in a level bed and are not seen.
float vHead(float pf){ float t = max(pf - ${f(V.formHeadFloor)}, 0.0); return ${f(V.formHeadFloor)} + t * t / max(t + ${f(V.formHeadRound)}, 1e-6) - ${f(V.formHeadAt)}; }
// How far inside the bodies a place of the mass's own box stands: 0 outside (formVeil), 1 from formSoft inside a rim.
float vForm(vec3 u, float n0, float pf){
  // The join is a sum over the bodies, so it does not hang on their order: a loop later each stands in the next one's
  // place and the mass is the same.
  vec3 m = u * uVMassR; float kj = ${f(V.formJoin)} * uVMassR.x; float e = 0.0; float d1 = 1e3; float d2 = 1e3;
  for(int i = 0; i < ${FORM_N}; i++){
    vec3 q = m - vBlob[i].xyz; q.z *= ${f(V.formFlat)}; float di = length(q) - vBlob[i].w; e += exp(-min(di / kj, 60.0));
    if(di < d1){ d2 = d1; d1 = di; } else if(di < d2){ d2 = di; }
  }
  float d = -kj * log(max(e, 1e-30));
  // The cleft between two bodies: where the nearest two are equally near the density dips, so each body is a mound
  // of its own for the light and the sun's steps find a way in between them.
  float cleft = 1.0 - ${f(V.formCleft)} * (1.0 - smoothstep(0.0, ${f(V.formCleftW)} * uVMassR.x, d2 - d1 + ${f(V.formCleftBump)} * uVMassR.x * (n0 - 0.5)));
  float dd = d + ${f(V.formBump)} * uVMassR.x * (n0 - 0.5) - ${f(V.formHead)} * uVMassR.x * vHead(pf);
  float core = 1.0 - smoothstep(-${f(V.formSoft)} * uVMassR.x, 0.0, dd);
  // The same body thinning out (order of 2:00 AM, Dec 6): past its heads the density does not stop, it falls from
  // formThin to nothing over formReach of the half width (further to the right and upward: formReachRight, formReachUp;
  // the heads stand on the thin part by the share formThinHead only, or it is a scatter of pale spots),
  // so the edge is soft and the thin parts are lit through.
  float reach = ${f(V.formReach)} * (1.0 + ${f(V.formReachRight)} * smoothstep(-0.3, 0.5, u.x) + ${f(V.formReachUp)} * smoothstep(-0.3, 0.5, u.y));
  float thin = 1.0 - smoothstep(0.0, reach * uVMassR.x, dd + ${f((1 - V.formThinHead) * V.formHead)} * uVMassR.x * vHead(pf)); thin = ${f(V.formThin)} * thin * thin;
  return max(${f(V.formVeil)}, (core + (1.0 - core) * thin) * cleft);
}
` : ''}// The heads travel (MOTION 2.4): the place the still read is taken at goes once round a small circle in one loop, each
// part of the mass at its own point of the round (a slow wave across it), so the heads roll past one another and the
// loop closes with no fade.
vec3 vSway(vec3 pl){
  float th = 6.2831853 * ((uLoop * 1.0) + dot(pl.xy - uVMassC.xy, vec2(${f(V.formSwayWave[0])}, ${f(V.formSwayWave[1])})) / uVMassR.x);
  return pl + ${f(V.formSway)} * uVMassR.x * vec3(cos(th), sin(th), 0.0);
}
// From the edge inward the density rises as the square: thin veils at the edge, dense cores.
float vRamp(float dn){ float x = clamp(dn / ${f(V.soft)}, 0.0, 1.0); return x * x; }
// The still mass: it rests on the body's floor up to a billowed level, higher on the left and thinner on the right,
// with thin veils climbing above it. 0 in clear air, 1 in the core. n0: the still low read at this place.
float vBody(vec3 u, float n0, float fill, float pf){
  float level = ${f(V.levelMid)} - ${f(V.levelSlope)} * u.x + ${f(V.levelBump)} * (n0 - 0.5);
  float rs = mix(1.0, ${f(V.rightShare)}, smoothstep(${f(V.rightFrom)}, ${f(V.rightTo)}, u.x));
  float b = (1.0 - smoothstep(level - ${f(V.levelBand)}, level + ${f(V.levelBand)}, u.y)) * rs;
  float veil = ${f(V.veil)} * (1.0 - smoothstep(max(level, ${f(V.veilFoot)}), ${f(V.veilTop)}, u.y)) * mix(1.0, rs, ${f(V.veilRight)});
  // The body is one cloud in depth too: it thins from depthIn to depthOut of the mass's own half depth either side of
  // its middle (its face follows the still read, depthBump), so its front is its own, not each lobe's bulge, and it
  // runs behind the lobes' walls as one.
  ${V.depthOut > 0 ? `float deep = 1.0 - smoothstep(${f(V.depthIn)}, ${f(V.depthOut)}, abs(u.z) + ${f(V.depthBump)} * (n0 - 0.5) - ${f(V.depthHead)} * vHead(pf));` : 'float deep = 1.0;'}
  return clamp(max(b * (${f(V.bodyMax)} + ${f(V.floorMore)} * (1.0 - smoothstep(-0.9, 0.1, u.y))), veil) * fill * deep, 0.0, 1.0)${FORM_N > 0 ? ' * vForm(u, n0, pf)' : ''};
}
vec2 vStill(vec3 pl){ return vNoise(vSway(pl) / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)).rg; }
// The whole density at a place in the world. The body and the read that eats it are both taken where the flow
// brought them from, so the mass's edge rolls and the read is wound into curls. Two phases of the carrying, half a
// loop apart, of the one pattern, are blended, each weightless where it starts again.
vec3 vCarry = vec3(0.0); // how far the flow has brought the body at the last place read (the two phases' weighted mean): the shade is counted on the body there
float vFold = 0.0; // the eaten share at the last place read: the fold between the filaments there
vec3 vRay = vec3(0.0, 0.0, -1.0); // the ray the march is on, the sculpture's own space (the fine read is taken flat along it)
float vBump = 0.0; // the carried read's low part at the last place read
float vCrease = 0.0; // the creases at the last place read: 1 on a crease's line, 0 off it
float vLit = 0.0; // the sun's side at the place the march stands on (set by the march before each read): the share by which the threads even out to one body there
float vWisp = 0.0; // the fine read's thread at the last place read, before it is evened: the mounds' rims are frayed along it
float vLong = 0.0; // how long the march's step may be at the last place read: 1 outside the hollow and where the carried body is thin in both phases, 0 where it is thick, graded between
float vapourDensityL(vec3 pl){
  ${V.wallJoin > 1 ? 'vec2 hw = vHollowW(pl); float d = hw.x, dWall = hw.y;' : 'float d = vHollow(pl), dWall = d;'}
  vFold = 0.0; vCrease = 0.0; vBump = 0.0; vLong = 1.0; vCarry = vec3(0.0); vWisp = 0.0;
  if(d > 0.0) return 0.0;
  vec4 s4 = vNoise(vSway(pl) / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)); float n0 = s4.r; float fill = vKind().z;
  // The eddies: standing bends of the place the reads are taken at, at two sizes (the rolls are the third and largest).
  vec3 bend = ${f(V.eddyLargeM)} * (s4.gba - 0.5)${V.eddySmallM > 0 ? ` + ${f(V.eddySmallM)} * (vNoise(pl / uVTile * ${f(V.eddyScale)} + vec3(0.71, 0.29, 0.53)).gba - 0.5)` : ''};
  // The round eddies (ruling D146): the place is turned about the middle of its own cell of a mid-size lattice, most at
  // the middle and not at all at the cell's rim, so the carried pattern is wound into a curl where it passes. One read,
  // at the cell's own place: which way and how far it turns, and where in the cell its middle lies.
  vec2 cg = pl.xy / ${f(V.curlM)}, ci = floor(cg + 0.5);
  vec4 cn = vNoise(vec3(ci * 0.173 + 0.31, 0.61));
  vec2 co = cg - ci - (cn.ba - 0.5) * ${f(V.curlStray)};
  float cw = max(1.0 - dot(co, co) / ${f(V.curlReach * V.curlReach)}, 0.0), cth = ${f(V.curlTurns * 12.566)} * (cn.g - 0.5) * cw * cw;
  bend.xy += (vec2(cos(cth) * co.x - sin(cth) * co.y, sin(cth) * co.x + cos(cth) * co.y) - co) * ${f(V.curlM)};
  float turn = uLoop * ${f(V.phaseTurns)};
  float f0 = fract(turn + ${f(V.phaseSpread)} * n0);
  float dn = 0.0;
  // The glass clouds over (MOTION 9.1): as it goes the gaps, the threads and the creases even out to one milk, each to
  // its own mean, so the milk is as dense and as shaded as the threaded mass was.
  float even = ${V.litEven > 0 ? `max(${f(V.formEven)} * vGone(), max(vLit, ${f(V.allEven)}))` : `max(${f(V.formEven)} * vGone(), ${f(V.allEven)})`};
  for(int k = 0; k < 2; k++){
    float fk = fract(f0 + 0.5 * float(k));
    vec3 q = vBack(pl, ${f(V.windSeconds)} + (fk - 0.5) * vLoopSec()) + bend;
    // The carried and the fine reads are taken flat along the ray, by a share each: toward the place where the ray
    // meets the mass's middle plane, so the steps of one ray read nearly one place and the lanes, the threads and
    // the creases are drawn sharp, not summed to cotton through the depth (and not fanned, as a read stretched along
    // z was).
    float rz = abs(vRay.z) < 0.2 ? (vRay.z < 0.0 ? -0.2 : 0.2) : vRay.z; vec3 flatWay = vRay * ((uVMassC.z - pl.z) / rz);
    vec4 c = vNoise((q + ${f(V.carryFlat)} * flatWay) * vec3(1.0, 1.0, ${f(1 / V.depthStretch)}) / uVTile * ${f(V.carryScale)});
    // The level's billows travel with the body: a share of the bump is the carried read's own low part.
    float body = vBody((mix(pl, q, ${f(V.bodyCarry)}) - uVMassC) / uVMassR, mix(n0, c.r, ${f(V.bumpCarry)}), fill, s4.g);
    // Short steps through the veil where the march is drawn at half size (ruling D146): the drawer of the small
    // target defines VAPOUR_HALF, and the long step is then kept for the empty stretches alone.
    #ifdef VAPOUR_HALF
    vLong = min(vLong, 1.0 - smoothstep(${f(V.thinRampHalf)}, ${f(V.thickRampHalf)}, vRamp(body)));
    #else
    vLong = min(vLong, 1.0 - smoothstep(${f(V.thinRamp)}, ${f(V.thickRamp)}, vRamp(body)));
    #endif
    float thinS = 1.0 - clamp(body / ${f(V.soft)}, 0.0, 1.0); float thin = ${f(V.veilSoft)} * thinS;
    float eat = smoothstep(${f(V.eatLow)} - thin, ${f(V.eatHigh)} + thin, ${f(V.erodeWisp)} * c.g + ${f(V.erodeThread)} * (1.0 - c.b));
    vec3 qf = q + ${f(V.fineFlat)} * flatWay;
    vec4 f4 = vNoise(qf * vec3(1.0, 1.0, ${f(1 / V.fineStretch)}) / uVTile * ${f(V.fineScale)} + vec3(0.37, 0.11, 0.59));
    float fil = smoothstep(${f(V.filLow)}, ${f(V.filHigh)}, f4.b);
    fil = mix(fil, ${f(V.fineMean)}, ${f(V.veilEven)} * thinS);
    if(even > 0.0){ eat = mix(eat, ${f(V.formGap)}, even); fil = mix(fil, ${f(V.formMilk)}, even); }
    float w = 1.0 - abs(2.0 * fk - 1.0);
    vCarry += w * ${f(V.shadeCarry * V.bodyCarry)} * (q - pl);
    vCrease += w * (1.0 - smoothstep(0.0, ${f(V.creaseWide)}, abs(f4.a - ${f(V.creaseAt)}))) * (1.0 - thinS); vBump += w * c.r; vWisp += w * mix(f4.b, c.b, ${f(V.billowWispCarry)});
    vFold += w * eat * (1.0 - ${f(V.threadLift)} * smoothstep(${f(V.threadLow)}, ${f(V.threadHigh)}, c.b));
    dn += w * vRamp(body) * (1.0 - ${f(V.gapDepth)} * eat * (1.0 - ${f(V.coreKeep)} * body)) * (${f(V.haze)} + ${f(V.filGain)} * fil);
  }
  if(even > 0.0) vCrease = mix(vCrease, ${f(V.formCrease)}, even);
  return vWall(dWall) * dn;
}
float vapourDensity(vec3 p){ return vapourDensityL((uInvModel * vec4(p, 1.0)).xyz); }
// The same body without its carried reads, for the six steps toward the light.
float vapourCoarseL(vec3 pl){
  ${V.wallJoin > 1 ? 'vec2 hw = vHollowW(pl); float d = hw.x, dWall = hw.y;' : 'float d = vHollow(pl), dWall = d;'}
  if(d > 0.0) return 0.0;
  vec3 pc = pl + vCarry; vec2 st = vStill(pc); float body = vBody((pc - uVMassC) / uVMassR, st.x, vKind().z, st.y);
  return vWall(dWall) * vRamp(body) * (1.0 - ${f(V.gapDepth * V.coarseErode)} * (1.0 - ${f(V.coreKeep)} * body)) * ${f(V.haze + V.filGain * V.fineMean)};
}
float vapourCoarse(vec3 p){ return vapourCoarseL((uInvModel * vec4(p, 1.0)).xyz); }
float hgPhase(float mu, float g){ return (1.0 - g * g) / (12.566 * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)); }
// The pattern each ray's first step is offset by: a hash of the pixel with its four neighbours' mean taken away (no
// low waves, no lines), moved on by a whole number of turns a loop. The same frame, the same pixels.
float vHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float ign(vec2 p){
  p = floor(p);
  float turn = uLoop * ${f(V.jitterTurns)};
  if(uVOwn > 0.5) return ${V.jitterShare < 1 ? `0.5 + ${f(V.jitterShare)} * (fract(texture(uVBlue, (p + 0.5) / ${f(V.blueTile)}).r * ${f(255 / 256)} + turn) - 0.5)` : `fract(texture(uVBlue, (p + 0.5) / ${f(V.blueTile)}).r * ${f(255 / 256)} + turn)`};
  float h = vHash(p) - 0.25 * (vHash(p + vec2(1.0, 0.0)) + vHash(p - vec2(1.0, 0.0)) + vHash(p + vec2(0.0, 1.0)) + vHash(p - vec2(0.0, 1.0)));
  return ${V.jitterShare < 1 ? `0.5 + ${f(V.jitterShare)} * (fract(0.5 + ${f(V.jitterSpread)} * h + turn) - 0.5)` : `fract(0.5 + ${f(V.jitterSpread)} * h + turn)`};
}
// The half-size march laid up to full size with care for edges (METHOD part 2). halfTex: the march's premultiplied
// colour and cover at half size; keyTex: in its red, how far from the eye each half-size pixel's own start on the
// inner wall lies, metres. uv: this pixel's place in the frame, 0 to 1; halfSize: the half-size targets' size in px;
// key: this pixel's own distance. The four nearest are weighed by nearness and by how close their distance is to
// this pixel's own, so the vapour does not run across a seam or the outline; where none is close, the closest stands.
vec4 vapourLift(sampler2D halfTex, sampler2D keyTex, vec2 uv, vec2 halfSize, float key){
  vec2 g = uv * halfSize - 0.5; vec2 b = floor(g); g -= b;
  vec4 sum = vec4(0.0), best = vec4(0.0); float ws = 0.0, bd = 1e9;
  for(int j = 0; j < 2; j++){ for(int i = 0; i < 2; i++){
    vec2 st = (b + vec2(float(i), float(j)) + 0.5) / halfSize;
    vec4 c = texture(halfTex, st); float dk = abs(texture(keyTex, st).r - key);
    float w = (i == 0 ? 1.0 - g.x : g.x) * (j == 0 ? 1.0 - g.y : g.y) * exp(-min(dk / ${f(V.liftDepthM)}, 40.0));
    sum += c * w; ws += w;
    if(dk < bd){ bd = dk; best = c; }
  } }
  return ws > 1e-4 ? sum / ws : best;
}
// Front to back; 6 short steps toward the sun or moon at each step (METHOD part 2). Premultiplied colour, and cover.
vec4 marchVapour(vec3 ro, vec3 rd, float steps, float jitter){
  vec4 kind = vKind(); float sigma = uVSigma * kind.x;
${FORM_N > 0 ? '  vFormSet();\n' : ''}  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  Light Lt = light(ro, vec3(0.0, 1.0, 0.0));
  float mu = dot(rd, Lt.sunDir);
  // The path the shade is counted along: toward the light, turned by a share into the plane that faces the eye.
  vec3 lb = mix(Lt.sunDir, vec3(Lt.sunDir.xy / max(length(Lt.sunDir.xy), 1e-3), 0.0), ${f(V.lightBend)}); lb.y *= ${f(1 - V.lightLevel)};
  // And by a share toward the eye (lightFront): the face the eye sees is lit, so a head on it has a lit side.
  vec3 ld = safeNormalize(safeNormalize(lb) - ${f(V.lightFront)} * rd);
  float phase = mix(hgPhase(mu, ${f(V.hgBack)}), hgPhase(mu, ${f(V.hgForward)}), ${f(V.hgForwardShare)}) * 12.566;
  // The ray in the sculpture's own space, and the stretch of it that lies inside the lobes' own bounds (each lobe's
  // ball, a little larger for the smooth join): the march starts at the first of its steps inside that stretch and
  // stops at the last. The steps stand where they stood: (a whole number + the offset) steps from the start.
  vec3 ol = (uInvModel * vec4(ro, 1.0)).xyz, dl = (uInvModel * vec4(rd, 0.0)).xyz, ll = (uInvModel * vec4(ld, 0.0)).xyz;
  float dd = max(dot(dl, dl), 1e-6), tIn = uVLen, tOut = 0.0;
  for(int i = 0; i < NL; i++){
    vec3 oc = ol - uLobe[i].xyz; float R = uLobe[i].w * uVShrink + ${f(V.boundPad)} * uLobeK;
    float b = dot(oc, dl), h = b * b - dd * (dot(oc, oc) - R * R);
    if(h > 0.0){ h = sqrt(h); tIn = min(tIn, (-b - h) / dd); tOut = max(tOut, (-b + h) / dd); }
  }
  tOut = min(tOut, uVLen);
  // A step's place is its own stretch's start plus the offset's share of its length, so long steps are offset over
  // their whole length and leave no bands.
  float s0 = ds * max(ceil(tIn / ds - jitter), 0.0), len = ds; tOut = min(tOut, uVLen - 0.5 * ds);
  // The shade toward the light is found by its six steps and then held for lightHoldM of the ray: the still body it
  // is counted through is smooth over far more than that.
  float tau6 = 0.0, tauL = 0.0, held = 1e3, cutUp = 1.0, mound = 1.0, moundSky = 1.0; vec3 ln = safeNormalize(ll); vRay = dl / sqrt(dd);
  // The clouded glass is no lamp: with its gaps and creases closed the milk would stand brighter than the mass did, so
  // its light is held down by a share as the glass goes.
  float dim = 1.0 - ${f(V.formDim)} * vGone();
  for(int i = 0; i < 128; i++){
    float t = s0 + jitter * len;
    if(t > tOut || T < ${f(V.stopLight)}) break;
    vec3 pl = ol + dl * t;
${V.litEven > 0 ? `    // The sun's side is one body (the picture's lit left is dense and pale, its threads are on the shaded side): the
    // long shade's own length through the one body, without the billows, read before the density, tells how lit
    // this place is, and by that share the gaps, the threads and the creases even out to their means.
    { float rz0 = abs(vRay.z) < 0.2 ? (vRay.z < 0.0 ? -0.2 : 0.2) : vRay.z; vec3 p0 = pl + vRay * (${f(V.shadeFlat)} * (uVMassC.z - pl.z) / rz0);
      vec3 er0 = uVMassR * ${f(V.shadeBody)}, oe0 = (p0 - uVMassC) / er0, de0 = ln / er0;
      float ea0 = max(dot(de0, de0), 1e-6), eb0 = dot(oe0, de0), ec0 = dot(oe0, oe0) - 1.0;
      float far0 = max((sqrt(max(eb0 * eb0 - ea0 * ec0, 0.0)) - eb0) / ea0, 0.0);
      vLit = ${f(V.litEven)} * exp(-far0 * sigma * ${f(V.shadeMean)} * safePow(far0 / (${f(V.shadeLenM)} * (uVMassR.x / ${f(V.massRefM)})), ${f(V.shadeBow)}) * ${f(V.litReach)}); }
` : ''}    float dn = vapourDensityL(pl); float fold = vFold, crease = vCrease, bump = vBump, wisp = vWisp; float here = len;
    held += here; s0 += here; len = max(ds, mix(ds, ${f(V.longStepM)}, vLong));
    if(dn > ${f(V.emptyBelow)}){
      if(held >= ${f(V.lightHoldM)}){
        held = 0.0;
        // The long shade (ruling D146): how far the way toward the sun runs inside the lobes' own balls from here,
        // times a mean density that grows with the length. The six steps reach a third of the body; this carries the
        // lit end's shadow across all of it. No reads: one ball's crossing a lobe.
        // It is measured from this place brought flat along the ray toward the mass's middle plane (shadeFlat), so the
        // shadow's edge is one line on the picture: a lit sheet thinner than a step in front of shade is hit by one
        // pixel's step and missed by the next, and shows as dots.
        float rzs = abs(vRay.z) < 0.2 ? (vRay.z < 0.0 ? -0.2 : 0.2) : vRay.z; vec3 ps = pl + vRay * (${f(V.shadeFlat)} * (uVMassC.z - pl.z) / rzs);
        float far = 0.0;
${V.shadeOne >= 0.5 ? `        // Through the one body (ruling D182): the way's length to the far side of one smooth round body about the whole
        // mass (the box's own ellipsoid, shadeBody times as large). No ball's rim is on it, so the shade has no jump in
        // depth to be hit by one pixel's step and missed by the next: it grades from the sun's side to the far side.
        vec3 er = uVMassR * ${f(V.shadeBody)}, oe = (ps - uVMassC) / er, de = ln / er;
        float ea = max(dot(de, de), 1e-6), eb = dot(oe, de), ec = dot(oe, oe) - 1.0;
        far = max((sqrt(max(eb * eb - ea * ec, 0.0)) - eb) / ea, 0.0);` : `        for(int k = 0; k < NL; k++){
          vec3 oc = ps - uLobe[k].xyz; float R = uLobe[k].w * uVShrink, b = dot(oc, ln), hh = b * b - dot(oc, oc) + R * R;
          // A way that only grazes a ball counts by how deep it cuts it (shadeGraze), so no ball's rim rules a line.
          if(hh > 0.0) far = max(far, (sqrt(hh) - b) * min(hh / (R * R * ${f(V.shadeGraze)} + 1e-6), 1.0));
        }`}
        far = max(far + ${f(V.shadeRoughM)} * (uVMassR.x / ${f(V.massRefM)}) * (bump - 0.5), 0.0); // the shadow's edge follows the billows, not a ruled line
${V.billowM > 0 ? `        // The broad billows (order of 5:18 PM, Dec 5): the body is lit as a field of round mounds, each a dome of its
        // own size about a strayed middle of a lattice's cell, standing toward the eye. A mound's side toward the light
        // is lit and its far side shaded; where two meet there is a crease; from above the sky lights each one's upper
        // side. Made by light, not cut in the density (a cut in a full ramp does not show). The domes are joined softly
        // (each counts by its height here, billowSoft), so no dome's rim is a jump for one pixel's step to hit and the
        // next to miss. The place is the long shade's own, carried with the body; the carried read's low part bends
        // the mounds' rims.
        {
          vec2 lxy = safeNormalize(vec3(ln.xy, 1e-4)).xy;
          float ws = 0.0, sd = 0.0, su = 0.0, hi = 0.0, sp = 0.0;
          // The mounds drift and re-form (order of 10:57 PM, Dec 5; fault 84, no fixed centre): MOTION 2.4's stream,
          // "rising in the middle and sinking along the walls". The field of mounds is read twice, each read moved along
          // that stream by its own phase of the loop (up at the body's middle, down at its sides, billowRise metres a
          // second at most), and the two are joined by weights that are nothing where a phase starts again: the loop
          // closes exactly (the Stream way, as the density's own two phases).
          float rise = ${f(V.billowRise)} * (uVMassR.x / ${f(V.massRefM)}) * cos(3.14159 * clamp((ps.x + vCarry.x - uVMassC.x) / uVMassR.x, -1.0, 1.0)) * vLoopSec();
          for(int k = 0; k <= 1; k++){
          float fk = fract((uLoop * 1.0) + 0.5 * float(k)), wk = 1.0 - abs(2.0 * fk - 1.0);
          vec2 bg = (ps.xy + vCarry.xy - vec2(0.0, rise * (fk - 0.5))) / (${f(V.billowM)} * (uVMassR.x / ${f(V.massRefM)})) + ${f(V.billowWarp)} * (bump - 0.5), bi = floor(bg - 0.5);
          // The four cells whose middles stand nearest: a dome reaches no farther (half billowStray and billowR are
          // under one cell together), so no other cell's dome stands here.
          for(int j = 0; j <= 1; j++){ for(int i = 0; i <= 1; i++){
            vec2 cell = bi + vec2(float(i), float(j));
            vec2 c = cell + 0.5 + (vec2(vHash(cell * 1.7 + 3.1), vHash(cell * 2.3 + 7.7)) - 0.5) * ${f(V.billowStray)};
            float size = mix(${f(V.billowSmall)}, 1.0, vHash(cell * 3.1 + 1.3));
            vec2 dv = (bg - c) / (size * ${f(V.billowR)});
            float z = size * sqrt(max(1.0 - dot(dv, dv), 0.0)), w = wk * exp(${f(V.billowSoft)} * z);
            // A cell counts less toward the edge of the four nearest and nothing where it leaves them (order of
            // 10:57 PM, Dec 5, the stepped edge): beyond its dome a cell still counted in full (z 0, weight 1), so
            // where the four nearest changed, one such cell left and another came, and the mounds' light jumped
            // along that line, stepped by the read that bends it (billowWarp).
            { vec2 aw = abs(bg - cell - 0.5); w *= (1.0 - smoothstep(${f(V.billowWinFrom)}, 1.0, aw.x)) * (1.0 - smoothstep(${f(V.billowWinFrom)}, 1.0, aw.y)); }
            ws += w; sd += w * clamp(dot(dv, lxy), -1.0, 1.0); su += w * clamp(dv.y, -1.0, 1.0); hi += w * z;
            // The threads wound round each curl (order of 9:33 PM, Dec 5): bands that run round the mound's own middle,
            // billowArms of them, turned billowWind radians from the middle to the rim, each mound its own hand. They
            // die at the middle (no pinch) and are joined between mounds by the same weights as the domes. Each curl
            // turns: its bands go round billowSpin whole times a loop (whole, so the loop closes), by its own hand.
            float rr = sqrt(dot(dv, dv) + 1e-8);
            sp += w * cos(${f(V.billowArms)} * safeAtan(dv.y, dv.x) + (${f(V.billowWind)} * rr + 6.2832 * (uLoop * ${f(V.billowSpin)})) * (vHash(cell * 4.7 + 2.9) > 0.5 ? 1.0 : -1.0) + 6.2832 * vHash(cell * 5.3 + 0.7)) * smoothstep(0.0, ${f(V.billowThreadIn)}, rr);
          } }
          }
          // The rims are frayed into wisps: the line between a mound's lit and shaded sides, and the crease between
          // two mounds, are moved along the fine read's own threads (billowWisp), so no mound has a cut outline.
          float fray = ${f(V.billowWisp)} * (wisp - 0.5) + ${f(V.billowThread)} * sp / ws;
          float seam = 1.0 - ${f(V.billowCrease)} * (1.0 - smoothstep(0.0, ${f(V.billowCreaseW)}, hi / ws + ${f(V.billowWispSeam)} * fray));
          far = max(far - ${f(V.billowFarM)} * (uVMassR.x / ${f(V.massRefM)}) * sd / ws, 0.0); // the long shade's edge runs round the mounds: a mound's far side lies deeper in it
          mound = mix(${f(V.billowDark)}, 1.0, smoothstep(-${f(V.billowWrap)}, ${f(V.billowFull)}, sd / ws + fray)) * seam;
          moundSky = mix(${f(V.billowSkyDark)}, ${f(V.billowSkyLit)}, smoothstep(-${f(V.billowWrap)}, ${f(V.billowFull)}, su / ws * smoothstep(0.0, ${f(V.billowSeamSoft)}, hi / ws) + fray)) * seam; // toward a mound's rim its upper and under sides come to the middle tone, so the upper side of one mound does not meet the under side of the next above it in a level line (the shelf low in the right lobes)
        }
` : ''}        tauL = far * sigma * ${f(V.shadeMean)} * safePow(far / (${f(V.shadeLenM)} * (uVMassR.x / ${f(V.massRefM)})), ${f(V.shadeBow)});
        // Deep in that shadow the six steps would find nothing more: they are not taken, and the place counts as shaded.
        if(tauL < ${f(V.shadeSkip)}){
          tau6 = 0.0; float sl = uVSunStep;
          for(int j = 0; j < ${V.lightSteps}; j++){ tau6 += vapourCoarseL(pl + ll * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
        } else tau6 = ${f(V.shadeSkipDepth)};
${V.skyCover > 0 ? `        // The sky's light in the shade is cut by the cover above the place: one read of the whole density a little
        // way up. Open above, the sky reaches it (a curl's upper side); under a thick strand it does not. Only where
        // the long shade lies, and brought in over its edge, so the lit side is as it was.
        cutUp = 1.0;
        if(tauL > ${f(V.skyCutFrom)}){
          vec3 kc = vCarry; float up = vapourDensityL(pl + vec3(0.0, ${f(V.skyUpM)}, 0.0)); vCarry = kc;
          cutUp = mix(1.0, ${f(V.skyOpen)} * exp(-${f(V.skyCover)} * up), smoothstep(${f(V.skyCutFrom)}, ${f(V.skyCutTo)}, tauL));
        }
` : ''}      }
      float tau = tau6 * sigma * ${f(V.shadeDepth)} + ${f(V.foldShade)} * fold;
      // Light scattered many times: two further terms, each a share of the one before and dying that much slower.
      float Tl = exp(-tau) + uVDeep.x * exp(-tau * uVDeep.y) + uVDeep.x * uVDeep.x * exp(-tau * uVDeep.y * uVDeep.y);
      // The fill: the zenith from above, the sea's light from below, the horizon all round; less of it in the shade
      // and, by the kind, at the mass's foot.
      float h = clamp((pl.y - uVMassC.y) / (2.0 * uVMassR.y) + 0.5, 0.0, 1.0);
      vec3 fill = Lt.zenith * ${f(V.zenithShare)} * mix(0.6, 1.0, h) + Lt.horizon * ${f(V.horizonShare)} + Lt.seaUp * ${f(V.seaShare)} * (1.0 - h);
      // The sun's reach: the six steps' and the long shade's, with a glow left in the deepest shade (light scattered
      // round the body). The sky's light comes the same way, or from above: more the higher the place stands.
      float top = smoothstep(${f(V.skyFromH)}, ${f(V.skyToH)}, h);
      float reach = max(Tl * mix(exp(-tauL), 1.0, ${V.skyCover > 0 ? `min(${f(V.shadeGlow)} * cutUp, 1.0)` : f(V.shadeGlow)}), ${f(V.sunTop)} * top);
      float sky = max(safePow(min(reach, 1.0), ${f(V.skyBow)}), ${f(V.skyTop)} * top);
      vec3 Lsky = fill * uVGain.z * ${f(V.skyBody)} * mix(uVShade${V.skyCover > 0 ? ' * cutUp' : ''}, 1.0, sky) * (1.0 - kind.y * (1.0 - h));
      vec3 L = Lt.sun * reach * (uVGain.x * phase + uVGain.y) + Lsky;
${V.billowM > 0 ? `      // The mounds shade every light on the body (the sun's, the sky's and the floors the top keeps): by the sun's side
      // where the long shade has not reached, by the upper side where it has. So the body has form at its top too.
      // A mound's shaded side is lit by the mass round it (order of 10:05 PM, Dec 5). By the share the mounds take
      // away, the body's own light is put back (billowBounce of it: the sun's, reaching into the long shade as the
      // sun's reach to the power billowBounceBow, and the sky's as it stands here), so a hollow in the lit part is
      // the mass's own colour, darker, and not the sky's navy, and the hollows of the far shade stay dark.
      { float mm = mix(moundSky, mound, exp(-tauL));
        L = L * mm + max(1.0 - mm, 0.0) * ${f(V.billowBounce)} * (Lt.sun * (uVGain.x * phase + uVGain.y) * safePow(min(reach, 1.0), ${f(V.billowBounceBow)}) + Lsky); }
` : ''}      // The creases: dark lines between the ridges, where the carried read crosses its own middle.
      L *= 1.0 - ${f(V.creaseDepth)} * crease;
      if(dim < 1.0) L *= dim;
      float a = 1.0 - exp(-(dn - ${f(V.emptyBelow)}) * sigma * here);
      // Where strands lie one behind another the light does not add up without bound: each is lit less by the share
      // of the ray already covered.
      col += T * a * L * kind.w * (1.0 - ${f(V.coverShade)} * (1.0 - T)); T *= 1.0 - a;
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
