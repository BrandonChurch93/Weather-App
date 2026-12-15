// The cloud inside the glass, marched (kit/03-METHOD.md, part 2). The numbers are ../vapour/settings.ts; the noise is
// ../vapour/noise.ts; the same density and light in plain numbers, for the tests, is ../vapour/model.ts.
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { SHADE_GLSL, shadeSceneLine } from '../shared/shade';
import { ENV_PANO } from '../light/env';
import { VAPOUR as V } from '../vapour/settings';

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const K = V.kinds[V.defaultKind];
// The mass's own form (settings: formRings): the bodies' places and sizes, found once a pixel before the march.
// A body whose read travels through it (uVTravel 1) holds the form at its half loop: gone round, its ring opened a dip
// in a long bank's chain at the loop's first frame (the lead's ruling of 9:58 PM MT, Dec 7; tests/cloud-body.test.ts).
const FORM_N = V.formRings.reduce((n, r) => n + r[4], 0);
const RIGHT = (share: number, from: number, to: number) => `${f(share)}, smoothstep(${f(from)}, ${f(to)}, u.x)`; // the right's fall, as vBody's mix takes it
const FORM_SET = (() => { let at = 0; return V.formRings.map(([cx, cy, ax, ay, n, turn, rBig, rSmall, bigAt, zAmp]) => { const from = at; at += n; return `  for(int k = 0; k < ${n}; k++){ float th = 6.2831853 * (float(k) + ${f(turn)} * mix(uVLoop * 1.0, 0.5, uVTravel)) / ${f(n)}; vBlob[${from} + k] = vec4(vec3(${f(cx)} + ${f(ax)} * cos(th), ${f(cy)} + ${f(ay)} * sin(th), ${f(zAmp)} * sin(2.0 * th + 1.3)) * uVMassR, uVMassR.x * mix(${f(rSmall)}, ${f(rBig)}, 0.5 + 0.5 * cos(th - ${f(bigAt)}))); }`; }).join('\n'); })();
const ROLLS = V.rolls.map(([cx, cy, r, mps]) => `  m = vTurn(m, vec2(${f(cx)}, ${f(cy)}) * uVMassR.xy, ${f(r)} * uVMassR.x, ${f(mps)}, T);`).join('\n');

export const VAPOUR = /* glsl */ `
#ifndef NL
#define NL 8
#endif
uniform vec4 uLobe[NL];
uniform mat4 uInvModel;
uniform float uVLen, uVSigma, uVTile, uVShrink, uLobeK, uVFace; uniform vec2 uVDeep; uniform vec3 uVGain;
uniform float uVSunStep, uVShade; uniform vec3 uVMassC, uVMassR;
// The vapour's own noise and its kind, set by vapourUniforms(). Where the drawer has not joined them (uVOwn is 0) the
// shared noise stands in and the kind is the default one.
// The last float of this line is the vapour's own share of the loop, the one word its text reads the loop by: the
// drawer sets it as the loop's own share at full motion and, under the reduced word (law M10), at half rate, closing
// over two loops (../pipeline.ts, state() and the frame; the lead's ruling of Dec 7, 2026, 2:24 PM MT).
uniform sampler3D uVapourNoise; uniform sampler2D uVBlue; uniform float uVOwn, uVLoopSec, uVTravel, uVLoop, uVEven, uVWide; uniform vec2 uVUp; uniform vec4 uVKind;
// The kind's own light numbers (settings.ts, VapourKind): uVFill the fill's shares of the zenith, the horizon and the
// sea, and .w how deep the six steps' shade counts; uVLit .x the light's turn toward the eye, .y the share taken of
// light()'s nearby lights along the ray (0: none). The read is compiled only where the material carries the define
// VAPOUR_NEAR (setVapourProgram sets it for a kind whose share is over 0): this machine's renderer pays for a branch on
// a uniform whether it is taken or not (MEASURED: 4.6 to 17.9 % of the cloud's draw in rainbow, where nothing is read).
// With uVGain and uVShade, set by the kind's name.
uniform vec4 uVFill; uniform vec3 uVLit; uniform float uVHaze, uVMilk, uVAir;
uniform float uVClear; // a kind's own share by which its bodies thin away toward the lobe the sun stands behind (settings.ts, clear, clearWay)
uniform float uVGrain; // a kind's own share of a step by which its rays are offset at their start (settings.ts, grain)
// The object's arrival (kit/spec/MOTION.md, 9.1 form and unform): x how far the glass is clear, y how far the vapour
// stands, z the object's opacity (the drawer's; read by a free body alone, as its whole answer's share, at the text's end). All 1 at rest: then every line below is the old one.
uniform vec3 uVArrival;
uniform vec4 uVWhite; // a body's own white light: x times its light's own strength, turned white and by the share y to the zenith's own tint; a the share (settings.ts, THE PUFF'S OWN WHITE LIGHT); a 0 where none is said
uniform vec2 uVWhiteAt; // the sun's heights (sines) between which that share falls from whole to none
uniform float uVNoFar; // the share of the long shade a body of its own leaves out (settings.ts, THE EGG ACROSS THE PUFF); 0 where none is said
uniform float uVSmooth; // the share by which a kept body out of its glass stands as one round mound: its folds' shade, creases, curls, heads, haze, carried edge and slope shade go and its bodies join wider (settings.ts, THE KEPT BODY STANDS SMOOTH); 0 where none is said
uniform float uVNight; // the share of itself a body's light grows by with the sun well under the horizon (settings.ts, THE KEPT BODY BY NIGHT); 0 in its glass and where none is said
uniform vec4 uVTone; // a kept body's dimming and how far this body is held at it (0 at rest: its own answer to the bit, 1: its own answer times that share, light and shade kept): a free body that forms in a kept body's place starts as dark as that body and pales (../vapour/parts.ts, THE KEPT SHARE)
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
vec3 vLitK(){ return uVOwn > 0.5 ? uVLit : vec3(${f(V.lightFront)}, 0.0, ${f(V.slopeShade)}); }
// uVWide (a row's own word, ../vapour/settings.ts, square; Dec 11, 2026): a body drawn out along its length (long, across)
// had every read drawn out with it, so a bank's reads stood as level streaks and its top as a ruled line. The reads of
// such a row are taken this many times finer along the length, a whole number (the nearest to the drawing out), so they
// stand square on the picture and the travelling read still closes its loop. 1: as it stood, to the bit.
// uVUp (a row's own words, ../vapour/settings.ts, lean and rise; Dec 11, 2026): the read sheared along the length by its
// height (x) and climbed by this share of a tile (y: whole tiles a loop, so the loop closes). (0, 0): as it stood, to the bit.
vec4 vNoise(vec3 p){ if(uVOwn > 0.5) return texture(uVapourNoise, vec3(p.x * uVWide + uVUp.x * p.y, p.y - uVUp.y, p.z)); return texture(uNoise, p).rggr; }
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
  vec3 m = u * uVMassR; m.y *= 1.0 + ${f(V.kept.squat)} * uVSmooth; float kj = ${f(V.formJoin)} * uVMassR.x * (1.0 + ${f(V.kept.join)} * uVSmooth); float e = 0.0; float d1 = 1e3; float d2 = 1e3;${V.formEdge > 0 ? ' float rw = 0.0;' : ''}
  for(int i = 0; i < ${FORM_N}; i++){
    vec3 q = m - vBlob[i].xyz; q.z *= ${f(V.formFlat)}; float di = length(q) - vBlob[i].w; ${V.formEdge > 0 ? 'float wi = exp(-min(di / kj, 60.0)); e += wi; rw += wi * vBlob[i].w;' : 'e += exp(-min(di / kj, 60.0));'}
    if(di < d1){ d2 = d1; d1 = di; } else if(di < d2){ d2 = di; }
  }
  float d = -kj * log(max(e, 1e-30));
  // The cleft between two bodies: where the nearest two are equally near the density dips, so each body is a mound
  // of its own for the light and the sun's steps find a way in between them.
  float cleft = 1.0 - ${f(V.formCleft)} * (1.0 - smoothstep(0.0, ${f(V.formCleftW)} * uVMassR.x, d2 - d1 + ${f(V.formCleftBump)} * uVMassR.x * (n0 - 0.5)));
  float dd = d + (1.0 - uVSmooth) * (${f(V.formBump)} * uVMassR.x * (n0 - 0.5) - ${f(V.formHead)} * uVMassR.x * vHead(pf));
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
  float val = (core + (1.0 - core) * thin) * cleft * (1.0 - (uVOwn > 0.5 ? uVClear : 0.0) * smoothstep(${f(V.clearWay[0])}, ${f(V.clearWay[1])}, u.x + ${f(V.clearWay[2])} * u.y + ${f(V.clearWay[3])} * (n0 - 0.5))); float hz = ${f(V.formHaze[0])} * (uVOwn > 0.5 ? uVHaze : 1.0) * smoothstep(${f(V.formHaze[1])}, ${f(V.formHaze[2])}, u.x) * (1.0 - uVSmooth);
  vHzS = clamp(2.0 - val / max(hz, 1e-4), 0.0, 1.0);
  return max(${f(V.formVeil)}, max(val, hz));` : `return max(${f(V.formVeil)}, (core + (1.0 - core) * thin) * cleft);`}
}
` : ''}// The heads travel (MOTION 2.4): the place the still read is taken at goes once round a small circle in one loop, each
// part of the mass at its own point of the round (a slow wave across it), so the heads roll past one another and the
// loop closes with no fade. A body whose read travels through it (uVTravel 1: ../vapour/body.ts) has no round: its
// heads go with the read, and a round laid by the mass's half width went forward and back faster than a long bank goes.
vec3 vSway(vec3 pl){
  float th = 6.2831853 * ((uVLoop * 1.0) + dot(pl.xy - uVMassC.xy, vec2(${f(V.formSwayWave[0])}, ${f(V.formSwayWave[1])})) / uVMassR.x);
  return pl + ${f(V.formSway)} * uVMassR.x * (1.0 - uVTravel) * vec3(cos(th), sin(th), 0.0);
}
// The curls (order of 2:32 AM, Dec 6: the body is smoke that turns, not cotton): the place the still read and the
// bodies are taken at is turned about the middle of its own cell of a lattice windM of the mass's half width wide: by
// up to windTurns turns at the middle (which hand and how far by the cell's own number), falling to nothing at
// windReach cells from it, so a round head that stands in a cell is drawn out into streaks that curl round its
// middle. The middle strays by up to windStray / 2 cells; windReach + windStray / 2 stays at or under half a cell,
// so no turn crosses a cell's rim. Arithmetic only, no read.
float vHash(vec2 p);
// THE EYES OUT (the lead's ruling of Dec 7, 2026, 4:28 PM MT): the turn round a named place of the mass went with
// its settings; none had stood since 4:41 AM MT, so no text of it was in a shader.
${V.windTurns > 0 ? `vec3 vWind(vec3 pl){
  float cm = ${f(V.windM)} * uVMassR.x;
  vec3 p = pl;
  vec2 cg = (p.xy - uVMassC.xy) / cm, ci = floor(cg + 0.5);
  vec2 co = cg - ci - (vec2(vHash(ci * 1.7 + 3.1), vHash(ci * 2.3 + 7.7)) - 0.5) * ${f(V.windStray)};
  float cw = max(1.0 - dot(co, co) / ${f(V.windReach * V.windReach)}, 0.0);
  float sv = vHash(ci * 4.7 + 2.9); sv = mix(${f(V.windSmall)}, 1.0, sv * sv);
  // windCalm: round a named place on the mass the lattice's curls die (none inside its inner reach, whole past its
  // outer one), so the lit body there is not ruled with ring lines.
  float calm = smoothstep(${f(V.windCalm[2])}, ${f(V.windCalm[3])}, length((pl.xy - uVMassC.xy) / uVMassR.xy - vec2(${f(V.windCalm[0])}, ${f(V.windCalm[1])})));
  float th = ${f(V.windTurns * 6.2832)} * (vHash(ci * 3.1 + 1.3) > 0.5 ? 1.0 : -1.0) * sv * cw * cw * calm;
  th *= 1.0 - uVSmooth; // a kept body out of its glass loses its curls by the same share (settings.ts, THE KEPT BODY STANDS SMOOTH); 0 in its glass, to the bit
  float sn = sin(th), cs = cos(th);
  return p + vec3(cs * co.x - sn * co.y - co.x, sn * co.x + cs * co.y - co.y, 0.0) * cm;
}` : 'vec3 vWind(vec3 pl){ return pl; }'}
// From the edge inward the density rises as the square: thin veils at the edge, dense cores.
float vRamp(float dn){ float x = clamp(dn / ${f(V.soft)}, 0.0, 1.0); return x * x; }
// The still mass: it rests on the body's floor up to a billowed level, higher on the left and thinner on the right,
// with thin veils climbing above it. 0 in clear air, 1 in the core. n0: the still low read at this place.
// The right's fall is the glass's cloud's own; a body of the vapour's own drawer keeps its own (rightBody, ../vapour/settings.ts).
#ifdef VAPOUR_BODY
#define V_RIGHT ${RIGHT(V.rightBody[0], V.rightBody[1], V.rightBody[2])}
#else
#define V_RIGHT ${RIGHT(V.rightShare, V.rightFrom, V.rightTo)}
#endif
float vBody(vec3 u, float n0, float fill, float pf){
  float level = ${f(V.levelMid)} - ${f(V.levelSlope)} * u.x + ${f(V.levelBump)} * (n0 - 0.5);
  float rs = mix(1.0, V_RIGHT);
  float b = (1.0 - smoothstep(level - ${f(V.levelBand)}, level + ${f(V.levelBand)}, u.y)) * rs;
  float veil = ${f(V.veil)} * (1.0 - smoothstep(max(level, ${f(V.veilFoot)}), ${f(V.veilTop)}, u.y)) * mix(1.0, rs, ${f(V.veilRight)});
  // The body is one cloud in depth too: it thins from depthIn to depthOut of the mass's own half depth either side of
  // its middle (its face follows the still read, depthBump), so its front is its own, not each lobe's bulge, and it
  // runs behind the lobes' walls as one. THE FACE AND THE STEP (uVFace): the heads push that face along the eye's way, so a march of
  // fewer steps than capture's cuts it into terraces (the rings on the live face). Where the frame marches fewer, the
  // ramp is widened about its own middle by the ratio of the two counts (../vapour/index.ts): nothing at capture's count.
  ${V.depthOut > 0 ? `float deep = 1.0 - smoothstep(${f(V.depthIn)} - uVFace, ${f(V.depthOut)} + uVFace, abs(u.z) + ${f(V.depthBump)} * (n0 - 0.5) - ${f(V.depthHead)} * vHead(pf));` : 'float deep = 1.0;'}
  // EVEN (a row's own word, ../vapour/settings.ts, even; Dec 11, 2026): over 0, the body stands at this one fullness all
  // through its masses and takes its outline from them alone (their own fade toward their wall, and the reads that eat
  // it), not from the level, the fall to the right and the one cloud form laid across its box: a long row under that one
  // form stood as one lens in the middle of its box. Under the thin share (soft), so the reads open it as they open a
  // body's edge. 0, and where the drawer has not joined: as it stood, to the bit.
  float whole = clamp(max(b * (${f(V.bodyMax)} + ${f(V.floorMore)} * (1.0 - smoothstep(-0.9, 0.1, u.y))), veil) * fill * deep, 0.0, 1.0)${FORM_N > 0 ? ' * vForm(u, n0, pf)' : ''};
  float ev = uVOwn > 0.5 ? uVEven : 0.0;
  return ev > 0.0 ? ev : whole;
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
vec3 vSunWay = vec3(0.0); // the way to the light the march shades by (set by the march; none before it, so no slope)
float vSlope = 0.0; // how much the carried read's low part rises toward the light at the last place read: over 0 where more body stands on the light's side
float vLit = 0.0; // the sun's side at the place the march stands on (set by the march before each read): the share by which the threads even out to one body there
float vLong = 0.0; // how long the march's step may be at the last place read: 1 outside the hollow and where the carried body is thin in both phases, 0 where it is thick, graded between
// The carried read at a place the flow has brought back (the body's lanes, threads and low part travel with it).
vec4 vCarried(vec3 at){ return vNoise(at * vec3(1.0, 1.0, ${f(1 / V.depthStretch)}) / uVTile * ${f(V.carryScale)}); }
float vapourDensityL(vec3 pl){
  ${V.wallJoin > 1 ? 'vec2 hw = vHollowW(pl); float d = hw.x, dWall = hw.y;' : 'float d = vHollow(pl), dWall = d;'}
  vFold = 0.0; vCrease = 0.0; vBump = 0.0; vLong = 1.0; vCarry = vec3(0.0); vSlope = 0.0;
  if(d > 0.0) return 0.0;
  vec3 pw = vWind(pl);
  vec4 s4 = vNoise(vSway(pw) / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)); float n0 = s4.r; float fill = vKind().z;
  // The eddies: standing bends of the place the reads are taken at, at two sizes (the rolls are the third and largest).
  vec3 bend = ${f(V.eddyLargeM)} * (s4.gba - 0.5)${V.eddySmallM > 0 ? ` + ${f(V.eddySmallM)} * (vNoise(pl / uVTile * ${f(V.eddyScale)} + vec3(0.71, 0.29, 0.53)).gba - 0.5)` : ''};
  float turn = uVLoop * ${f(V.phaseTurns)};
  float f0 = fract(turn + ${f(V.phaseSpread)} * n0);
  float dn = 0.0;${V.formHaze[0] > 0 || V.formEdgeWisp[0] > 0 ? ' float hzKeep = 0.0;' : ''}
  // The glass clouds over (MOTION 9.1): as it goes the gaps, the threads and the creases even out to one milk, each to
  // its own mean, so the milk is as dense and as shaded as the threaded mass was.
  float even = ${V.litEven > 0 ? `max(${f(V.formEven)} * vGone(), max(vLit, ${f(V.allEven)}))` : `max(${f(V.formEven)} * vGone(), ${f(V.allEven)})`};
  // A kind's own milk (uVMilk): a soft mist evens out the same way all through, at rest too, its thin edge with it
  // (the share stands over the edge's lift below).
  if(uVOwn > 0.5) even = max(even, uVMilk);
  for(int k = 0; k < 2; k++){
    float fk = fract(f0 + 0.5 * float(k));
    vec3 q = vBack(pw, ${f(V.windSeconds)} + (fk - 0.5) * vLoopSec()) + bend;
    // The carried and the fine reads are taken flat along the ray, by a share each: toward the place where the ray
    // meets the mass's middle plane, so the steps of one ray read nearly one place and the lanes, the threads and
    // the creases are drawn sharp, not summed to cotton through the depth (and not fanned, as a read stretched along
    // z was).
    float rz = abs(vRay.z) < 0.2 ? (vRay.z < 0.0 ? -0.2 : 0.2) : vRay.z; vec3 flatWay = vRay * ((uVMassC.z - pl.z) / rz);
    vec3 qc = q + ${f(V.carryFlat)} * flatWay; vec4 c = vCarried(qc);
    // The slope toward the light (the lead's ruling of 12:45 PM MT, Dec 8, 2026): the same read a short way toward
    // the light, less the read here. The mounds of the carried body get a lit side and a shaded side of their own.
    // The glass's body alone: a body free of glass (a bank, a haze, a mist) is even, reads nothing here and pays nothing.
    #ifndef VAPOUR_FREE
    vSlope += (1.0 - abs(2.0 * fk - 1.0)) * (vCarried(qc + vSunWay * (${f(V.slopeShadeM)} * uVMassR.x / ${f(V.massRefM)})).r - c.r);
    #endif
    // The level's billows travel with the body: a share of the bump is the carried read's own low part.
    float body = vBody((mix(pl, q, ${f(V.bodyCarry)} * (1.0 - uVSmooth)) + ${f(V.windForm)} * (pw - pl) - uVMassC) / uVMassR, mix(n0, c.r, ${f(V.bumpCarry)}), fill, s4.g);
    // Short steps through the veil where the march is drawn at half size (ruling D146): the drawer of the small
    // target defines VAPOUR_HALF, and the long step is then kept for the empty stretches alone.
    #ifdef VAPOUR_HALF
    vLong = min(vLong, 1.0 - smoothstep(${f(V.thinRampHalf)}, ${f(V.thickRampHalf)}, vRamp(body)));
    #else
    vLong = min(vLong, 1.0 - smoothstep(${f(V.thinRamp)}, ${f(V.thickRamp)}, vRamp(body)));
    #endif
    float thinS = 1.0 - clamp(body / ${f(V.soft)}, 0.0, 1.0);
    float eat = smoothstep(${f(V.eatLow)}, ${f(V.eatHigh)}, ${f(V.erodeWisp)} * c.g + ${f(V.erodeThread)} * (1.0 - c.b));
    vec3 qf = q + ${f(V.fineFlat)} * flatWay;
    vec4 f4 = vNoise(qf * vec3(1.0, 1.0, ${f(1 / V.fineStretch)}) / uVTile * ${f(V.fineScale)} + vec3(0.37, 0.11, 0.59));
    float fil = smoothstep(${f(V.filLow)}, ${f(V.filHigh)}, f4.b);
    ${V.formHaze[0] > 0 || V.formEdgeWisp[0] > 0 ? `// The haze is even (formHaze); a body's thin edge keeps its threads (formEdgeWisp: the evening is lifted by this
    // share where the body is between the two thin shares named, so the wisps stand at the edges, not in the cores).
    { float ev = max(max(even, vHzS) * (1.0 - ${f(V.formEdgeWisp[0])} * smoothstep(${f(V.formEdgeWisp[1])}, ${f(V.formEdgeWisp[2])}, thinS) * (1.0 - vHzS)), uVOwn > 0.5 ? uVMilk : 0.0); hzKeep = max(hzKeep, vHzS);
      if(ev > 0.0){ eat = mix(eat, ${f(V.formGap)}, ev); fil = mix(fil, ${f(V.formMilk)}, ev); } }` : `if(even > 0.0){ eat = mix(eat, ${f(V.formGap)}, even); fil = mix(fil, ${f(V.formMilk)}, even); }`}
    float w = 1.0 - abs(2.0 * fk - 1.0);
    vCarry += w * ${f(V.shadeCarry * V.bodyCarry)} * (q - pl);
    vCrease += w * (1.0 - smoothstep(0.0, ${f(V.creaseWide)}, abs(f4.a - ${f(V.creaseAt)}))) * (1.0 - thinS); vBump += w * c.r;
    vFold += w * eat;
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
  float turn = uVLoop * ${f(V.jitterTurns)};
  if(uVOwn > 0.5) return ${V.jitterShare < 1 ? `0.5 + min(${f(V.jitterShare)} + uVGrain, 1.0) * (fract(texture(uVBlue, (p + 0.5) / ${f(V.blueTile)}).r * ${f(255 / 256)} + turn) - 0.5)` : `fract(texture(uVBlue, (p + 0.5) / ${f(V.blueTile)}).r * ${f(255 / 256)} + turn)`};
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
  vec4 kind = vKind(), fk = vFillK(); vec3 lit = vLitK(); float sigma = uVSigma * kind.x;
${FORM_N > 0 ? '  vFormSet();\n' : ''}  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  Light Lt = light(ro, vec3(0.0, 1.0, 0.0));
  // THE KEPT BODY BY NIGHT (settings.ts): a body carried out of its glass has no night share handed, and its fills are near nothing
  // after dark, so it stood black wisps on the night's air. It takes more of its own light as the sun goes under the horizon, by the
  // sun's own height (the frame's light, read here and nowhere written). By day and in its glass (uVNight 0) to the bit.
  kind.w *= 1.0 + uVNight * (1.0 - smoothstep(${f(Math.sin((V.kept.nightDeg[0] * Math.PI) / 180))}, ${f(Math.sin((V.kept.nightDeg[1] * Math.PI) / 180))}, Lt.sunDir.y));
  // A kind's air (uVAir): the sky's own light behind the body, read once on the eye's line at the horizon and higher
  // from the frame's soft panorama. The place's light, sun, fill and small lights in their shade, does not stand under the
  // kind's share of it: a body in a lit air (Fog by night, when the fills are near nothing and the fog's sky is grey)
  // is not black against the air. The creases, the free body's dimming (formDim) and the strands' cover (coverShade)
  // fall on it as on the rest, so the body keeps its lines. No lamp: the sky's light.
  vec3 behind = uVOwn > 0.5 && uVAir > 0.0 ? envSoft(safeNormalize(vec3(rd.x, max(rd.y, 0.02), rd.z))) * (uVAir / max(kind.w, 1e-4)) : vec3(0.0);
  float mu = dot(rd, Lt.sunDir);
  // The path the shade is counted along: toward the light, turned by a share into the plane that faces the eye.
  vec3 lb = mix(Lt.sunDir, vec3(Lt.sunDir.xy / max(length(Lt.sunDir.xy), 1e-3), 0.0), ${f(V.lightBend)}); lb.y *= ${f(1 - V.lightLevel)};
  // And by a share toward the eye (lightFront): the face the eye sees is lit, so a head on it has a lit side.
  vec3 ld = safeNormalize(safeNormalize(lb) - lit.x * rd);
  float phase = min(mix(hgPhase(mu, ${f(V.hgBack)}), hgPhase(mu, ${f(V.hgForward)}), ${f(V.hgForwardShare)}) * 12.566, ${f(V.phaseTop)}); // the forward lobe's top (phaseTop)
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
#if defined(VAPOUR_BACK) && !defined(VAPOUR_HALF) && !defined(VAPOUR_BODY)
  // THE STEPS STAND BY THE BODY'S HULL ON A FILM FRAME (the ladder under the dome, fault 289; the lead's leave of 6:41 AM
  // MT, Dec 9, 2026, cell L1c, and the count ruled at 6:49 AM). The line above counts the steps from where the ray
  // begins on the glass, and the glass is not the body: under a lobe's dome each step's shell cut the body's wall at
  // its own height and ruled a ladder of rungs along the rim. Here the way in to the body's own smooth hull is found
  // from the ball's way in by filmHullSteps steps of vHollow (each no longer than the hull's own distance, so none
  // goes past the wall; no read of the density, no uniform), and the steps are counted from there, back to the first
  // that stands at or past the ball's way in: nothing before it is left out and the offset keeps its share.
  // MEASURED on Desktop Now, Rain With a Rainbow, frame 0, teeth under the dome (x 1300 to 1432, y 385 to 457): 1,688
  // before, 1,168 with 6 steps, 1,180 with 16; the edge box 55 and 55. THE LADDER IS MADE FAINTER, NOT ENDED
  // (RECKONED: at a slant the steps do not reach the hull), and the rungs that remain are bent where two lobes' hulls join. Only where
  // the material carries VAPOUR_BACK, in the glass's full-size march alone: every live page, the half-size march and a
  // body of its own keep the line above to the letter.
  { float th = max(tIn, 0.0), dq = sqrt(dd); for(int i = 0; i < ${V.filmHullSteps}; i++) th += max(vHollow(ol + dl * th), 0.0) / dq;
    s0 = th + ds * ceil((max(tIn, 0.0) - th) / ds - jitter); }
#endif
  // The shade toward the light is found by its six steps and then held for lightHoldM of the ray: the still body it
  // is counted through is smooth over far more than that.
  float tau6 = 0.0, tauL = 0.0, held = 1e3, cutUp = 1.0; vec3 ln = safeNormalize(ll); vRay = dl / sqrt(dd); vSunWay = ln;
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
` : ''}    float dn = vapourDensityL(pl); float fold = vFold, crease = vCrease, bump = vBump, slope = vSlope * (1.0 - uVSmooth); float here = len;
    fold *= 1.0 - uVSmooth; crease *= 1.0 - uVSmooth; // a kept body out of its glass loses its folds' shade and its creases by this share (settings.ts, THE KEPT BODY STANDS SMOOTH); 0 in its glass and where none is said, to the bit
    held += here; s0 += here; len = max(ds, mix(ds, ${f(V.longStepM)}, vLong));
#if defined(VAPOUR_BACK) && !defined(VAPOUR_HALF) && !defined(VAPOUR_BODY)
    // NO LONG STEP ON A FILM FRAME (the stair's cure, fault 289; the lead's ruling of 3:31 AM MT, Dec 9, 2026, in place of
    // the step back of Dec 8). A long stretch is one read for three of the capture's steps: where the body is thin, at
    // its edge, that cut the edge into level teeth, and where a long stretch's read landed in the body it ruled lines
    // across the cloud. MEASURED on Desktop Now, Rain With a Rainbow, frame 0, teeth on the edge (x 1205 to 1269,
    // y 307 to 359; a pixel over 3 from the mean of the one above and the one below): 320 with the long step, 55
    // without; the first step's offset (297) and the count doubled (277) do not end them. Only where the material
    // carries the define VAPOUR_BACK (setVapourProgram sets it on a frame whose count is the capture's, where the film
    // is drawn), and there in the glass's full-size march alone: on every live page, in the half-size march and in a
    // body of its own (VAPOUR_FRAG) the march is its lines of before to the letter once the fence is read (the lead's
    // ruling of 1:04 AM MT, Dec 9, 2026: the law held by the text, not by a timing). The loop's count stands: with no
    // long step a ray takes at most the frame's own count of turns.
    len = ds;
#endif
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
        far *= 1.0 - uVNoFar; // a body that says so takes no long shade: the ring's round bodies are not its own form (settings.ts, THE EGG ACROSS THE PUFF); 0 where none is said, to the bit
${V.glowFarM > 0 ? '        farL = far;\n' : ''}        tauL = far * sigma * ${f(V.shadeMean)} * safePow(far / (${f(V.shadeLenM)} * (uVMassR.x / ${f(V.massRefM)})), ${f(V.shadeBow)});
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
      tau6 *= 1.0 - ${f(V.kept.noSix)} * uVSmooth; // a kept body out of its glass takes this much less of the six steps' shade: on a loose round mound they stood as dark spots (settings.ts, THE KEPT BODY STANDS SMOOTH); in its glass times one
      float tau = max(tau6 * sigma * fk.w + ${f(V.foldShade)} * fold + lit.z * slope, 0.0);
      tau = max(tau, ${f(V.slopeFloor)} * (tau6 * sigma * fk.w + ${f(V.foldShade)} * fold)); // slopeFloor: the fall cannot take away more than this share of the shade standing here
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
      // The body's own white light (settings.ts, THE PUFF'S OWN WHITE LIGHT): with the sun low the light keeps its strength and takes the
      // row's tone, so a warm dusk sun and a blue shade do not tint a white cloud. Share 0 (every other body, a high sun): L to the bit.
      { vec3 wk = vec3(0.2126, 0.7152, 0.0722); vec3 wz = Lt.zenith / max(dot(Lt.zenith, wk), 1e-5);
        L = mix(L, dot(L, wk) * uVWhite.x * mix(vec3(1.0), wz, uVWhite.y), uVWhite.a * (1.0 - smoothstep(uVWhiteAt.x, uVWhiteAt.y, Lt.sunDir.y))); }
#ifdef VAPOUR_NEAR
      // The scene's small lights (a flash inside the cloud), by the kind's share, read at this place of the ray in one
      // loop (lightNearWay of the light's own text, a seam of Dec 6): the lights whole, the way they come from and how
      // far off they stand. Vapour is no face: no cosine. The body shades the light on the way from it to the place:
      // nearSteps steps of the still body. The body before the place hides it and the creases cross it, so a burst
      // inside reads as light in the body. No lamp of the vapour's own: where the scene holds none, nothing is lit.
      { vec3 gw; float far;
        vec3 Ln = lightNearWay(ro + rd * t, gw, far);
        if(Ln.r + Ln.g + Ln.b > 1e-7){
          far = min(far, ${f(V.nearReachM)} * (uVMassR.x / ${f(V.massRefM)}));
          vec3 gl = (uInvModel * vec4(gw, 0.0)).xyz; float tn = 0.0, sf = far / ${f(V.nearSteps)};
          for(int j = 0; j < ${V.nearSteps}; j++){ tn += vapourCoarseL(pl + gl * sf * (float(j) + 0.5)) * sf; }
          // The burst's heart (a falloff of the vapour's own from the light's place, the lead's ruling of 3:29 PM MT,
          // Dec 6): within nearHeart[1] of the mass's half width of the light, the light stands nearHeart[0] times
          // higher, falling as a bell: the white core at the bolt's root. Read from the light's place, no place of its
          // own. Round it the halo, the same bell wider and lower (nearHalo): the violet round the white.
          float fo = far * length(gl) / uVMassR.x, fh = fo / ${f(V.nearHeart[1])}, fw = fo / ${f(V.nearHalo[1])};
          L += Ln * (lit.y * exp(-tn * sigma * ${f(V.nearShade)}) * (1.0 + ${f(V.nearHeart[0])} * exp(-fh * fh) + ${f(V.nearHalo[0])} * exp(-fw * fw)));
        }
      }
#endif
      // A kind's air: the place's light in its shade does not stand under its share of the sky's behind it.
      L = max(L, behind);
      // The creases: dark lines between the ridges, where the carried read crosses its own middle.
      L *= 1.0 - ${f(V.creaseDepth)} * crease;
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
  // Held at a kept body's tone: the answer dimmed by that share, so the body's own light and shade stand at every frame (a flat tone
  // laid over the cover drew a flat card, the lead's D1834, Dec 14, 2026). The answer carries the frame's light, so no light is handed.
  float cover = 1.0 - Tc;
  return vec4(col * mix(vec3(1.0), uVTone.rgb, uVTone.a), cover);
}
`;

/**
 * WHERE A PIXEL STANDS AMONG THE TYPE, in a fragment shader that holds the shade's chunk (../shared/shade.ts): its place
 * in CSS px of the frame, from the top left, as the type's blocks are given. One text for every layer of vapour that
 * gives way under type: the free body below (its lift, by the scene's field) and the gust's spray (../vapour/sheet.ts,
 * by where the type stands; Dec 12, 2026, 7:40 PM MT: until then the line stood in the body's text alone).
 */
export const TYPE_PX_AT = /* glsl */ `vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4)`;

export const VAPOUR_FRAG = /* glsl */ `
#define VAPOUR_BODY
${GUARD}${ENV_PANO}${VAPOUR}
#ifdef VAPOUR_FREE
${SHADE_GLSL}
uniform float uVField;
#endif
varying vec3 vWp, vN; varying float vR;
uniform float uVSteps;
void main(){
  vec3 V = safeNormalize(vWp - cameraPosition);
  gl_FragColor = marchVapour(vWp, V, uVSteps, ign(gl_FragCoord.xy));
  // THE BODY LEAVES EVENLY (Dec 12, 2026, 8:15 AM MT; LAND's find on main 761a8e00, Places to Now: the jars' clouds
  // stood plain at a vapour share of 0.067 and were gone four instants on, a cut to the eye). The thinning of vWall
  // takes the share off the density, and a thick body's cover hardly falls until the share is next to nothing. So
  // the march's answer (colour times cover, and cover) also carries the share, squared: the light falls with it from
  // the first instant and softly to nothing at the last, and to the eye about evenly (by the share alone the stills
  // of the move still stood near half bright at a share of 0.12: the screen's curve). At rest the share is 1 and
  // nothing is changed.
  float stay = 1.0 - vThin();
  gl_FragColor *= stay * stay;
#ifdef VAPOUR_FREE
  // A free body that forms in a kept body's place comes in WHOLE, by its answer's share alone (uVArrival.z, the free body's drawer's):
  // marched at its whole depth, so its light and shade stand at every frame. Thinned to come in, it was a flat shape with no form.
  gl_FragColor *= clamp(uVArrival.z, 0.0, 1.0);
  // A body that stands free of glass is a layer behind type (kit/spec/SCREENS.md 8): under type it gives up light as the
  // sky behind it does, by the scene's one line, on its own colour (the march's answer is its colour times its cover).
  // In the frame's own picture alone (uVField): the mirror's copy is shaded by the water's line.
  // THE LIFT UNDER TYPE (the lead's ruling of 8:46 AM MT, Dec 8, 2026): the body's lift over the sky behind it falls with
  // the field's need at its place, to nought at its side's whole need: its cover times one less the field there over the
  // field far out on the same line from the showcase's middle, taken upward (both read with no ceiling: a light over
  // every level). The same line, so the two sides' blend is the place's own; upward, so the far place is never under the sea.
  if(uVField > 0.0 && uSoftShadeDepth > 0.0 && gl_FragColor.a > 0.0){
    vec3 own = gl_FragColor.rgb / gl_FragColor.a;
    ${shadeSceneLine('own')}
    vec2 at = ${TYPE_PX_AT};
    vec2 away = at - uSoftShadePool.xy;
    float need = softShadeScene(at, 1e9) / max(softShadeScene(uSoftShadePool.xy + vec2(away.x, -abs(away.y) - 1.0) * 1e6, 1e9), 1e-6);
    gl_FragColor = vec4(own, 1.0) * gl_FragColor.a * (1.0 - uVField * min(need, 1.0));
  }
#endif
}`;
