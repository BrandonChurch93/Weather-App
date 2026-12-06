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
// The kind's own light numbers (settings.ts, VapourKind): uVFill the fill's shares of the zenith, the horizon and the
// sea, and .w how deep the six steps' shade counts; uVLit .x the light's turn toward the eye, .y the share taken of
// light()'s nearby lights along the ray (0: none). The read is compiled only where the material carries the define
// VAPOUR_NEAR (setVapourProgram sets it for a kind whose share is over 0): this machine's renderer pays for a branch on
// a uniform whether it is taken or not (MEASURED: 4.6 to 17.9 % of the cloud's draw in rainbow, where nothing is read).
// With uVGain and uVShade, set by the kind's name.
uniform vec4 uVFill; uniform vec2 uVLit;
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
vec4 vFillK(){ return uVOwn > 0.5 ? uVFill : vec4(${f(V.zenithShare)}, ${f(V.horizonShare)}, ${f(V.seaShare)}, ${f(V.shadeDepth)}); }
vec2 vLitK(){ return uVOwn > 0.5 ? uVLit : vec2(${f(V.lightFront)}, 0.0); }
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
// The share of a soft round cloud that lies ahead on a way (1 at its middle, 2 with all of it ahead, 0 with all behind):
// the complementary error function, by Winitzki's closed form (within 2 parts in 10000).
float vErfc(float x){ float t = x * x; float e = sqrt(max(1.0 - exp(-t * (1.2732395 + 0.147 * t) / (1.0 + 0.147 * t)), 0.0)); return 1.0 - (x < 0.0 ? -e : e); }
// A head's height from the puff's value: below formHeadFloor all stand level, and the rise from there starts with no
// corner (formHeadRound), so the straight lines where two puffs' cells meet lie in a level bed and are not seen.
float vHead(float pf){ float t = max(pf - ${f(V.formHeadFloor)}, 0.0); return ${f(V.formHeadFloor)} + t * t / max(t + ${f(V.formHeadRound)}, 1e-6) - ${f(V.formHeadAt)}; }
// How far inside the bodies a place of the mass's own box stands: 0 outside (formVeil), 1 from formSoft inside a rim.
float vHzS = 0.0; // the share by which the last place read is the right lobe's even haze and not a body (formHaze)
float vForm(vec3 u, float n0, float pf){
  // The join is a sum over the bodies, so it does not hang on their order: a loop later each stands in the next one's
  // place and the mass is the same.
  vec3 m = u * uVMassR; float kj = ${f(V.formJoin)} * uVMassR.x; float e = 0.0; float d1 = 1e3; float d2 = 1e3;${V.formEdge > 0 ? ' float rw = 0.0;' : ''}
  for(int i = 0; i < ${FORM_N}; i++){
    vec3 q = m - vBlob[i].xyz; q.z *= ${f(V.formFlat)}; float di = length(q) - vBlob[i].w; ${V.formEdge > 0 ? 'float wi = exp(-min(di / kj, 60.0)); e += wi; rw += wi * vBlob[i].w;' : 'e += exp(-min(di / kj, 60.0));'}
    if(di < d1){ d2 = d1; d1 = di; } else if(di < d2){ d2 = di; }
  }
  float d = -kj * log(max(e, 1e-30));
  // formFoot: on the sun's side the bodies' under side stands off the floor (the picture's lit foot is ragged, with
  // the dark of the vessel under it): no body below formFoot[0] of the box at the left, back on the floor (-1.6: under
  // any body) from formFoot[1] to formFoot[2] across. One more surface for the same join; the heads and the thin
  // part below hang from it as from any body's.
  ${V.formFoot[0] > -1 ? `d = max(d, (mix(${f(V.formFoot[0])}, -1.6, smoothstep(${f(V.formFoot[1])}, ${f(V.formFoot[2])}, u.x)) - u.y) * uVMassR.y);` : ''}
  // The cleft between two bodies: where the nearest two are equally near the density dips, so each body is a mound
  // of its own for the light and the sun's steps find a way in between them.
  float cleft = 1.0 - ${f(V.formCleft)} * (1.0 - smoothstep(0.0, ${f(V.formCleftW)} * uVMassR.x, d2 - d1 + ${f(V.formCleftBump)} * uVMassR.x * (n0 - 0.5)));
  float dd = d + ${f(V.formBump)} * uVMassR.x * (n0 - 0.5) - ${f(V.formHead)} * uVMassR.x * vHead(pf);
  // formEdge (order of 12:25 PM, Dec 6: a body thins at its own edge): the density rises from nothing at the rim to
  // full over this share of the body's OWN radius (the joined bodies' radii weighed as the join weighs them), so the
  // edge is smoke that is seen through and no mass is opaque to its edge. 0: formSoft of the half width, as before.
  float core = 1.0 - smoothstep(-${V.formEdge > 0 ? `${f(V.formEdge)} * rw / max(e, 1e-30)` : `${f(V.formSoft)} * uVMassR.x`}, 0.0, dd);
  // The same body thinning out (order of 2:00 AM, Dec 6): past its heads the density does not stop, it falls from
  // formThin to nothing over formReach of the half width (further to the right and upward: formReachRight, formReachUp;
  // the heads stand on the thin part by the share formThinHead only, or it is a scatter of pale spots),
  // so the edge is soft and the thin parts are lit through. The upper lobe has its own share of it (order of 5:14 AM,
  // Dec 6): formThinUp of formThin above formThinUpTo of the box's height, graded from formThinUpFrom.
  float reach = ${f(V.formReach)} * (1.0 + ${f(V.formReachRight)} * smoothstep(-0.3, 0.5, u.x) + ${f(V.formReachUp)} * smoothstep(-0.3, 0.5, u.y));
  float thin = 1.0 - smoothstep(0.0, reach * uVMassR.x, dd + ${f((1 - V.formThinHead) * V.formHead)} * uVMassR.x * vHead(pf)); thin = ${f(V.formThin)} * (1.0 - ${f(1 - V.formThinUp)} * smoothstep(${f(V.formThinUpFrom)}, ${f(V.formThinUpTo)}, u.y) * (1.0 - smoothstep(${f(V.formThinUpRight[0])}, ${f(V.formThinUpRight[1])}, u.x))) * thin * thin;
  // The big hollow (order of 5:59 AM, Dec 6): a bore in the form, open toward the eye, its floor round.
  ${V.formHollow[3] > 0 ? `{ vec3 qh = (u - vec3(${f(V.formHollow[0])}, ${f(V.formHollow[1])}, ${f(V.formHollow[2])})) * uVMassR; qh.y *= ${f(1 / V.formHollow[4])}; qh.z = min(qh.z, 0.0);
    cleft *= 1.0 - ${f(1 - V.formHollow[6])} * (1.0 - smoothstep(${f(1 - V.formHollow[5])}, 1.0, length(qh) / (${f(V.formHollow[3])} * uVMassR.x))); }` : ''}
  ${V.formHaze[0] > 0 ? `// formHaze (order of 12:25 PM, Dec 6: the right lobe holds no bodies, only a thin even veil): a level share of
  // density from formHaze[1] to formHaze[2] across the box, of no form of its own; vHzS is the share by which the
  // place is that haze and not a body (the threads and gaps even out by it: no threads, no whorl in the haze).
  float val = (core + (1.0 - core) * thin) * cleft; float hz = ${f(V.formHaze[0])} * smoothstep(${f(V.formHaze[1])}, ${f(V.formHaze[2])}, u.x);
  vHzS = clamp(2.0 - val / max(hz, 1e-4), 0.0, 1.0);
  return max(${f(V.formVeil)}, max(val, hz));` : `return max(${f(V.formVeil)}, (core + (1.0 - core) * thin) * cleft);`}
}
` : ''}// The heads travel (MOTION 2.4): the place the still read is taken at goes once round a small circle in one loop, each
// part of the mass at its own point of the round (a slow wave across it), so the heads roll past one another and the
// loop closes with no fade.
vec3 vSway(vec3 pl){
  float th = 6.2831853 * ((uLoop * 1.0) + dot(pl.xy - uVMassC.xy, vec2(${f(V.formSwayWave[0])}, ${f(V.formSwayWave[1])})) / uVMassR.x);
  return pl + ${f(V.formSway)} * uVMassR.x * vec3(cos(th), sin(th), 0.0);
}
// The curls (order of 2:32 AM, Dec 6: the body is smoke that turns, not cotton): the place the still read and the
// bodies are taken at is turned about the middle of its own cell of a lattice windM of the mass's half width wide: by
// up to windTurns turns at the middle (which hand and how far by the cell's own number), falling to nothing at
// windReach cells from it, so a round head that stands in a cell is drawn out into streaks that curl round its
// middle. The middle strays by up to windStray / 2 cells; windReach + windStray / 2 stays at or under half a cell,
// so no turn crosses a cell's rim. Arithmetic only, no read.
float vHash(vec2 p);
// The eyes (orders of 3:13 and 4:26 AM, Dec 6: the ridges wind round a dark eye; the eye is shade, not a hole; two or
// three hollows, not one in every curl): settings windEyes names each by its place on the mass (shares of the mass's
// own half width and half height from its middle), its depth and its hand. Round each the place is turned as in a
// cell of the lattice (by windEyeTurns at its middle, to nothing at windEyeReach cells), and at its middle every
// light on the vapour dips by windEye times its depth, over windEyeR of a cell; both lengths times the eye's own size. The body is not thinned there, so
// nothing behind it shows and the hollow is the body's own colour, darker. Found with the place by vWind; vEyeAt is
// the eye at the last place the density was read at (the coarse reads on the sun's way ask vWind too, so the march
// takes it straight after its own read).
float vWEye = 0.0, vEyeAt = 0.0;
${V.windTurns > 0 ? `vec3 vWind(vec3 pl){
  float cm = ${f(V.windM)} * uVMassR.x;
  vec3 p = pl; vWEye = 0.0;
${V.windEyes.map((e) => `  { vec2 co = (pl.xy - uVMassC.xy - vec2(${f(e[0])}, ${f(e[1])}) * uVMassR.xy) / cm; float d2 = dot(co, co) / ${f(e[4] * e[4])}, cw = max(1.0 - d2 / ${f(V.windEyeReach * V.windEyeReach)}, 0.0);
    vWEye = max(vWEye, ${f(e[2])} * exp(-min(d2 / ${f(V.windEyeR * V.windEyeR)}, 60.0)));
    float th = ${f(V.windEyeTurns * 6.2832 * e[3])} * cw * cw, sn = sin(th), cs = cos(th);
    p += vec3(cs * co.x - sn * co.y - co.x, sn * co.x + cs * co.y - co.y, 0.0) * cm; }
`).join('')}  vec2 cg = (p.xy - uVMassC.xy) / cm, ci = floor(cg + 0.5);
  vec2 co = cg - ci - (vec2(vHash(ci * 1.7 + 3.1), vHash(ci * 2.3 + 7.7)) - 0.5) * ${f(V.windStray)};
  float cw = max(1.0 - dot(co, co) / ${f(V.windReach * V.windReach)}, 0.0);
  float sv = vHash(ci * 4.7 + 2.9); sv = mix(${f(V.windSmall)}, 1.0, sv * sv);
  // windCalm: round a named place on the mass the lattice's curls die (none inside its inner reach, whole past its
  // outer one), so the lit body there is not ruled with ring lines.
  float calm = smoothstep(${f(V.windCalm[2])}, ${f(V.windCalm[3])}, length((pl.xy - uVMassC.xy) / uVMassR.xy - vec2(${f(V.windCalm[0])}, ${f(V.windCalm[1])})));
  float th = ${f(V.windTurns * 6.2832)} * (vHash(ci * 3.1 + 1.3) > 0.5 ? 1.0 : -1.0) * sv * cw * cw * calm;
  float sn = sin(th), cs = cos(th);
  return p + vec3(cs * co.x - sn * co.y - co.x, sn * co.x + cs * co.y - co.y, 0.0) * cm;
}` : 'vec3 vWind(vec3 pl){ return pl; }'}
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
  vFold = 0.0; vCrease = 0.0; vBump = 0.0; vLong = 1.0; vCarry = vec3(0.0); vWisp = 0.0; vEyeAt = 0.0;
  if(d > 0.0) return 0.0;
  vec3 pw = vWind(pl); vEyeAt = vWEye;
  vec4 s4 = vNoise(vSway(pw) / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)); float n0 = s4.r; float fill = vKind().z;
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
  float dn = 0.0;${V.formHaze[0] > 0 || V.formEdgeWisp[0] > 0 ? ' float hzKeep = 0.0;' : ''}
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
    float body = vBody((mix(pl, q, ${f(V.bodyCarry)}) + ${f(V.windForm)} * (pw - pl) - uVMassC) / uVMassR, mix(n0, c.r, ${f(V.bumpCarry)}), fill, s4.g);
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
    ${V.formHaze[0] > 0 || V.formEdgeWisp[0] > 0 ? `// The haze is even (formHaze); a body's thin edge keeps its threads (formEdgeWisp: the evening is lifted by this
    // share where the body is between the two thin shares named, so the wisps stand at the edges, not in the cores).
    { float ev = max(even, vHzS) * (1.0 - ${f(V.formEdgeWisp[0])} * smoothstep(${f(V.formEdgeWisp[1])}, ${f(V.formEdgeWisp[2])}, thinS) * (1.0 - vHzS)); hzKeep = max(hzKeep, vHzS);
      if(ev > 0.0){ eat = mix(eat, ${f(V.formGap)}, ev); fil = mix(fil, ${f(V.formMilk)}, ev); } }` : `if(even > 0.0){ eat = mix(eat, ${f(V.formGap)}, even); fil = mix(fil, ${f(V.formMilk)}, even); }`}
    float w = 1.0 - abs(2.0 * fk - 1.0);
    vCarry += w * ${f(V.shadeCarry * V.bodyCarry)} * (q - pl);
    vCrease += w * (1.0 - smoothstep(0.0, ${f(V.creaseWide)}, abs(f4.a - ${f(V.creaseAt)}))) * (1.0 - thinS); vBump += w * c.r; vWisp += w * mix(f4.b, c.b, ${f(V.billowWispCarry)});
    vFold += w * eat * (1.0 - ${f(V.threadLift)} * smoothstep(${f(V.threadLow)}, ${f(V.threadHigh)}, c.b));
    dn += w * vRamp(body) * (1.0 - ${f(V.gapDepth)} * eat * (1.0 - ${f(V.coreKeep)} * body)) * (${f(V.haze)} + ${f(V.filGain)} * fil);
  }
  ${V.formHaze[0] > 0 || V.formEdgeWisp[0] > 0 ? `{ float evc = max(even, hzKeep); if(evc > 0.0) vCrease = mix(vCrease, ${f(V.formCrease)}, evc); }` : `if(even > 0.0) vCrease = mix(vCrease, ${f(V.formCrease)}, even);`}
  return vWall(dWall) * dn;
}
float vapourDensity(vec3 p){ return vapourDensityL((uInvModel * vec4(p, 1.0)).xyz); }
// The same body without its carried reads, for the six steps toward the light.
float vapourCoarseL(vec3 pl){
  ${V.wallJoin > 1 ? 'vec2 hw = vHollowW(pl); float d = hw.x, dWall = hw.y;' : 'float d = vHollow(pl), dWall = d;'}
  if(d > 0.0) return 0.0;
  // windShade: the share of the curls' winding that the light's own read takes. Wound whole, the shade it throws
  // stands as fine rings round each eye where the march has no offset (the stills of 8:08 AM, Dec 6). 0: the light
  // reads the body before it is wound.
  vec3 pc = pl + vCarry, pcw = ${V.windShade >= 1 ? 'vWind(pc)' : V.windShade > 0 ? `mix(pc, vWind(pc), ${f(V.windShade)})` : 'pc'}; vec2 st = vStill(pcw); float body = vBody((pc + ${f(V.windForm)} * (pcw - pc) - uVMassC) / uVMassR, st.x, vKind().z, st.y);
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
  vec4 kind = vKind(), fk = vFillK(); vec2 lit = vLitK(); float sigma = uVSigma * kind.x;
${FORM_N > 0 ? '  vFormSet();\n' : ''}  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  Light Lt = light(ro, vec3(0.0, 1.0, 0.0));
  float mu = dot(rd, Lt.sunDir);
  // The path the shade is counted along: toward the light, turned by a share into the plane that faces the eye.
  vec3 lb = mix(Lt.sunDir, vec3(Lt.sunDir.xy / max(length(Lt.sunDir.xy), 1e-3), 0.0), ${f(V.lightBend)}); lb.y *= ${f(1 - V.lightLevel)};
  // And by a share toward the eye (lightFront): the face the eye sees is lit, so a head on it has a lit side.
  vec3 ld = safeNormalize(safeNormalize(lb) - lit.x * rd);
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
${V.glowFarM > 0 ? '  float farL = 0.0; // the way toward the sun through the bodies at the last place the long shade was counted\n' : ''}  for(int i = 0; i < 128; i++){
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
` : ''}    float dn = vapourDensityL(pl); float fold = vFold, crease = vCrease, bump = vBump, wisp = vWisp, eyeS = vEyeAt; float here = len;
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
${FORM_N > 0 && V.shadeForm >= 0.5 ? `        // Through the mass's own smooth shape (order of 3:13 AM, Dec 6): the sun's way lost from here through the ring's
        // round bodies, without their heads, the whole way toward the sun. So the far side's shade and the foot's shade
        // are one term from one cause, and thin vapour on the sun's side, with no body between it and the sun, stays
        // lit. Each body counts as a soft round cloud (densest at its middle, fading over shadeSoftR of its radius,
        // the way straight through its middle as long as through the ball), summed in closed form (a sum over the ring's
        // soft clouds, not a march: ruled 4:06 AM, Dec 6; the model has it line for line): no rim is on the
        // way, so the shade grades and no line is ruled on the picture; two bodies in a row shade twice. The body is
        // thinner in depth than across (shadeDeepK), so a way turned toward the eye leaves it sooner.
        { vec3 lz = vec3(ln.xy, ln.z * ${f(V.shadeDeepK)}); float ra = sqrt(max(dot(lz, lz), 1e-6));
          for(int k = 0; k < ${FORM_N}; k++){
            vec3 oc = ps - uVMassC - vBlob[k].xyz; oc.z *= ${f(V.shadeDeepK)};
            float R = vBlob[k].w, sr = R * ${f(V.shadeSoftR)}, b = dot(oc, lz) / ra, h2 = max(dot(oc, oc) - b * b, 0.0);
            far += R / ra * vErfc(b / sr) * exp(-min(h2 / (sr * sr), 60.0));
          } }` : V.shadeOne >= 0.5 ? `        // Through the one body (ruling D182): the way's length to the far side of one smooth round body about the whole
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
` : ''}${V.glowFarM > 0 ? '        farL = far;\n' : ''}        tauL = far * sigma * ${f(V.shadeMean)} * safePow(far / (${f(V.shadeLenM)} * (uVMassR.x / ${f(V.massRefM)})), ${f(V.shadeBow)});
        // Deep in that shadow the six steps would find nothing more: they are not taken, and the place counts as shaded.
        if(tauL < ${f(V.shadeSkip)}){
${V.lightBodyTo > 0 ? `          // The light by the sample's own density (ruling of 7:24 AM, Dec 6): where the body stands (density from
          // lightBodyTo up) the six steps toward the light; in the thin part (under lightBodyFrom) ONE long step, a
          // read lightOneAtM toward the light counting for lightOneLenM, so a body between the place and the light
          // still shades it; between the two the two are blended, and neither is read where its share is nothing.
          // shadeNear: two of the six steps (from the step shadeNearAt, counted from 0) count for more, so a head has a
          // lit side and a dark side of its own (ruling 4 of 6:24 AM and of 7:24 AM, Dec 6: a shade that knows where
          // the light lies).
          tau6 = 0.0; float sl = uVSunStep, wb = smoothstep(${f(V.lightBodyFrom)}, ${f(V.lightBodyTo)}, dn);
          if(wb > 0.0){ float six = 0.0;
            for(int j = 0; j < ${V.lightSteps}; j++){ six += vapourCoarseL(pl + ll * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j))${V.shadeNear > 0 ? ` * (j >= ${V.shadeNearAt} && j < ${V.shadeNearAt + 2} ? ${f(1 + V.shadeNear)} : 1.0)` : ''}; }
            tau6 = wb * six; }
          if(wb < 1.0) tau6 += (1.0 - wb) * vapourCoarseL(pl + ll * ${f(V.lightOneAtM)}) * ${f(V.lightOneLenM)};
` : `          tau6 = 0.0; float sl = uVSunStep;
          for(int j = 0; j < ${V.lightSteps}; j++){ tau6 += vapourCoarseL(pl + ll * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
`}        } else tau6 = ${f(V.shadeSkipDepth)};
${V.skyCover > 0 ? `        // The sky's light in the shade is cut by the cover above the place: one read of the whole density a little
        // way up. Open above, the sky reaches it (a curl's upper side); under a thick strand it does not. Only where
        // the long shade lies, and brought in over its edge, so the lit side is as it was.
        cutUp = 1.0;
        if(tauL > ${f(V.skyCutFrom)}){
          vec3 kc = vCarry; float up = vapourDensityL(pl + vec3(0.0, ${f(V.skyUpM)}, 0.0)); vCarry = kc;
          cutUp = mix(1.0, ${f(V.skyOpen)} * exp(-${f(V.skyCover)} * up), smoothstep(${f(V.skyCutFrom)}, ${f(V.skyCutTo)}, tauL));
        }
` : ''}      }
      float tau = tau6 * sigma * fk.w + ${f(V.foldShade)} * fold;
      // Light scattered many times: two further terms, each a share of the one before and dying that much slower.
      float Tl = exp(-tau) + uVDeep.x * exp(-tau * uVDeep.y) + uVDeep.x * uVDeep.x * exp(-tau * uVDeep.y * uVDeep.y);
      // The fill: the zenith from above, the sea's light from below, the horizon all round; less of it in the shade
      // and, by the kind, at the mass's foot.
      float h = clamp((pl.y - uVMassC.y) / (2.0 * uVMassR.y) + 0.5, 0.0, 1.0);
      vec3 fill = Lt.zenith * fk.x * mix(0.6, 1.0, h) + Lt.horizon * fk.y + Lt.seaUp * fk.z * (1.0 - h);
      // The sun's reach: the six steps' and the long shade's, with a glow left in the deepest shade (light scattered
      // round the body). The sky's light comes the same way, or from above: more the higher the place stands.
      float top = smoothstep(${f(V.skyFromH)}, ${f(V.skyToH)}, h);
      float reach = max(Tl * mix(exp(-tauL), 1.0, ${V.skyCover > 0 ? `min(${f(V.shadeGlow)} * cutUp, 1.0)` : f(V.shadeGlow)}${V.glowFarM > 0 ? ` * exp(-farL / (${f(V.glowFarM)} * (uVMassR.x / ${f(V.massRefM)})))` : ''}), ${f(V.sunTop)} * top);
${V.sunFarCut > 0 ? `      reach *= 1.0 - ${f(V.sunFarCut)} * safePow(1.0 - exp(-tauL), ${f(V.skyFarBow)});\n` : ''}      float sky = max(safePow(min(reach, 1.0), ${f(V.skyBow)}), ${f(V.skyTop)} * top);
      // The blue goes with the shade (order of 3:13 AM, Dec 6): vapour the sun does not reach, in the mass's own long
      // shadow, takes the sky's light by the share skyFar; the heads' own shade and thin vapour on the sun's side stay warm.
      sky = max(sky, ${f(V.skyFar)} * safePow(1.0 - exp(-tauL), ${f(V.skyFarBow)}));
${V.zenithFar > 0 ? `      fill += Lt.zenith * (fk.x * ${f(V.zenithFar)}) * mix(0.6, 1.0, h) * safePow(1.0 - exp(-tauL), ${f(V.skyFarBow)});\n` : ''}      vec3 Lsky = fill * uVGain.z * ${f(V.skyBody)} * mix(uVShade${V.skyCover > 0 ? ' * cutUp' : ''}, 1.0, sky) * (1.0 - kind.y * (1.0 - h));
      vec3 L = Lt.sun * reach * (uVGain.x * phase + uVGain.y) + Lsky;
${V.billowM > 0 ? `      // The mounds shade every light on the body (the sun's, the sky's and the floors the top keeps): by the sun's side
      // where the long shade has not reached, by the upper side where it has. So the body has form at its top too.
      // A mound's shaded side is lit by the mass round it (order of 10:05 PM, Dec 5). By the share the mounds take
      // away, the body's own light is put back (billowBounce of it: the sun's, reaching into the long shade as the
      // sun's reach to the power billowBounceBow, and the sky's as it stands here), so a hollow in the lit part is
      // the mass's own colour, darker, and not the sky's navy, and the hollows of the far shade stay dark.
      { float mm = mix(moundSky, mound, exp(-tauL));
        L = L * mm + max(1.0 - mm, 0.0) * ${f(V.billowBounce)} * (Lt.sun * (uVGain.x * phase + uVGain.y) * safePow(min(reach, 1.0), ${f(V.billowBounceBow)}) + Lsky); }
` : ''}#ifdef VAPOUR_NEAR
      // The scene's small lights of light() (its nearby: a flash inside the cloud), by the kind's share, read at this
      // place of the ray. Vapour is no face: light() is read on the six sides of the place, and a side less its opposite
      // is the light times the way to it, so the three differences give the light whole (their length, by channel) and
      // the way it comes from. The body shades it on the way from the light to the place: nearSteps steps of the still body. The
      // body before the place hides it and the creases cross it, so a burst inside reads as light in the body, bright
      // in the gaps and dark behind the heads. No lamp of the vapour's own: where light() holds none, nothing is lit.
      if(lit.y > 0.0){ vec3 pw = ro + rd * t, ax = vec3(1.0, 0.0, 0.0), ay = vec3(0.0, 1.0, 0.0), az = vec3(0.0, 0.0, 1.0);
        vec3 nx = light(pw, ax).nearby - light(pw, -ax).nearby, ny = light(pw, ay).nearby - light(pw, -ay).nearby, nz = light(pw, az).nearby - light(pw, -az).nearby;
        vec3 Ln = sqrt(nx * nx + ny * ny + nz * nz);
        if(Ln.r + Ln.g + Ln.b > 1e-7){
          // How far the light is: light() read again one step to the side stands turned by the step over the way's
          // length, so the light on the face turned to it, over the light on the face turned back along the step, is
          // the way's length over the step. It holds inside the light's own ball too: at its heart the way is nothing.
          vec3 gw = safeNormalize(vec3(nx.r + nx.g + nx.b, ny.r + ny.g + ny.b, nz.r + nz.g + nz.b)); float sn = uVSunStep;
          vec3 gt = safeNormalize(cross(gw, abs(gw.y) < 0.9 ? ay : ax)), p2 = pw + gt * sn;
          vec3 nA = light(p2, gw).nearby, nB = light(p2, -gt).nearby;
          float far = min(sn * (nA.r + nA.g + nA.b) / max(nB.r + nB.g + nB.b, 1e-9), ${f(V.nearReachM)} * (uVMassR.x / ${f(V.massRefM)}));
          vec3 gl = (uInvModel * vec4(gw, 0.0)).xyz; float tn = 0.0, sf = far / ${f(V.nearSteps)};
          for(int j = 0; j < ${V.nearSteps}; j++){ tn += vapourCoarseL(pl + gl * sf * (float(j) + 0.5)) * sf; }
          // The burst's heart (a falloff of the vapour's own from the light's place, the lead's ruling of 3:29 PM MT,
          // Dec 6): within nearHeart[1] of the mass's half width of the light, the light stands nearHeart[0] times
          // higher, falling as a bell: the white core at the bolt's root. Read from light()'s place, no place of its own.
          // Round it the halo, the same bell wider and lower (nearHalo): the violet round the white.
          float fo = far * length(gl) / uVMassR.x, fh = fo / ${f(V.nearHeart[1])}, fw = fo / ${f(V.nearHalo[1])};
          L += Ln * (lit.y * exp(-tn * sigma * ${f(V.nearShade)}) * (1.0 + ${f(V.nearHeart[0])} * exp(-fh * fh) + ${f(V.nearHalo[0])} * exp(-fw * fw)));
        }
      }
#endif
      // The creases: dark lines between the ridges, where the carried read crosses its own middle.
      L *= 1.0 - ${f(V.creaseDepth)} * crease;
      // The eye of a curl: shade, not a hole.
      L *= 1.0 - ${f(V.windEye)} * eyeS;
      if(dim < 1.0) L *= dim;
      float a = 1.0 - exp(-(dn - ${f(V.emptyBelow)}) * sigma * here);
      // Where strands lie one behind another the light does not add up without bound: each is lit less by the share
      // of the ray already covered.
      col += T * a * L * kind.w * (1.0 - ${f(V.coverShade)} * (1.0 - T)); T *= 1.0 - a;
    }
  }
  // The march stops at stopLight, and what was left of the light behind then passed everywhere, through the fullest
  // body too (the rain's threads and the bow seen inside the hollow, order of 5:14 AM, Dec 6). The cover is counted
  // from the stop: nothing passes a body the march stopped in, all passes clear glass, graded between with no step.
  float Tc = max(T - ${f(V.stopLight)}, 0.0) / ${f(1 - V.stopLight)};
  return vec4(col, 1.0 - Tc);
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
