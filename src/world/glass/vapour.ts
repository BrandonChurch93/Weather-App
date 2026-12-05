// The cloud inside the glass, marched (kit/03-METHOD.md, part 2). The numbers are ../vapour/settings.ts; the noise is
// ../vapour/noise.ts; the same density and light in plain numbers, for the tests, is ../vapour/model.ts.
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR as V } from '../vapour/settings';

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const K = V.kinds[V.defaultKind];
const ROLLS_FWD = [...V.rolls].reverse().map(([cx, cy, r, mps]) => `  m = vTurn(m, vec2(${f(cx)}, ${f(cy)}) * uVMassR.xy, ${f(r)} * uVMassR.x, ${f(mps)}, -T);`).join('\n');
const PUFFS = V.puffs.map(([x, y, z, r]) => `    vMoundOne(om, vec3(vFwd(vec2(${f(x)}, ${f(y)}) * uVMassR.xy, T), ${f(z)} * uVMassR.x), d, ${f(r * V.puffSize)} * uVMassR.x, lp, s, w);`).join('\n');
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
float sminf(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
vec4 vKind(){ return uVOwn > 0.5 ? uVKind : vec4(${f(K.dense)}, ${f(K.darkBase)}, ${f(K.fill)}, ${f(K.bright)}); }
vec4 vNoise(vec3 p){ if(uVOwn > 0.5) return texture(uVapourNoise, p); return texture(uNoise, p).rggr; }
// The hollow, 12% and the wall inside the lobes. Negative inside.
float vHollow(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w * uVShrink, uLobeK); } return d; }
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
// From the edge inward the density rises as the square: thin veils at the edge, dense cores.
float vRamp(float dn){ float x = clamp(dn / ${f(V.soft)}, 0.0, 1.0); return x * x; }
// The still mass: it rests on the body's floor up to a billowed level, higher on the left and thinner on the right,
// with thin veils climbing above it. 0 in clear air, 1 in the core. n0: the still low read at this place.
float vBody(vec3 u, float n0, float fill){
  float level = ${f(V.levelMid)} - ${f(V.levelSlope)} * u.x + ${f(V.levelBump)} * (n0 - 0.5);
  float rs = mix(1.0, ${f(V.rightShare)}, smoothstep(${f(V.rightFrom)}, ${f(V.rightTo)}, u.x));
  float b = (1.0 - smoothstep(level - ${f(V.levelBand)}, level + ${f(V.levelBand)}, u.y)) * rs;
  float veil = ${f(V.veil)} * (1.0 - smoothstep(max(level, ${f(V.veilFoot)}), ${f(V.veilTop)}, u.y)) * mix(1.0, rs, ${f(V.veilRight)});
  return clamp(max(b * (${f(V.bodyMax)} + ${f(V.floorMore)} * (1.0 - smoothstep(-0.9, 0.1, u.y))), veil) * fill, 0.0, 1.0);
}
float vStill(vec3 pl){ return vNoise(pl / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)).r; }
// The whole density at a place in the world. The body and the read that eats it are both taken where the flow
// brought them from, so the mass's edge rolls and the read is wound into curls. Two phases of the carrying, half a
// loop apart, of the one pattern, are blended, each weightless where it starts again.
vec3 vCarry = vec3(0.0); // how far the flow has brought the body at the last place read (the two phases' weighted mean): the shade is counted on the body there
float vFold = 0.0; // the eaten share at the last place read: the fold between the filaments there
vec3 vRay = vec3(0.0, 0.0, -1.0); // the ray the march is on, the sculpture's own space (the fine read is taken flat along it)
float vBump = 0.0; // the carried read's low part at the last place read
float vCrease = 0.0; // the creases at the last place read: 1 on a crease's line, 0 off it
float vLong = 0.0; // how long the march's step may be at the last place read: 1 outside the hollow and where the carried body is thin in both phases, 0 where it is thick, graded between
float vapourDensityL(vec3 pl){
  float d = vHollow(pl);
  vFold = 0.0; vCrease = 0.0; vBump = 0.0; vLong = 1.0; vCarry = vec3(0.0);
  if(d > 0.0) return 0.0;
  vec4 s4 = vNoise(pl / uVTile * ${f(V.baseScale)} + vec3(0.13, 0.41, 0.77)); float n0 = s4.r; float fill = vKind().z;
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
    float body = vBody((mix(pl, q, ${f(V.bodyCarry)}) - uVMassC) / uVMassR, mix(n0, c.r, ${f(V.bumpCarry)}), fill);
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
    float w = 1.0 - abs(2.0 * fk - 1.0);
    vCarry += w * ${f(V.shadeCarry * V.bodyCarry)} * (q - pl);
    vCrease += w * (1.0 - smoothstep(0.0, ${f(V.creaseWide)}, abs(f4.a - ${f(V.creaseAt)}))) * (1.0 - thinS) * ${f(V.creaseShare)}; vBump += w * c.r;
    vFold += w * mix(${f(V.foldMean)}, eat * (1.0 - ${f(V.threadLift)} * smoothstep(${f(V.threadLow)}, ${f(V.threadHigh)}, c.b)), mix(${f(V.threadShare)}, 1.0, thinS));
    // The carried threads are the wisps on the mounds, not the body (ruling D234): in the full body the gaps and the
    // filaments keep threadShare of their swing about their means; at the thin edge and in the veil they keep it all.
    float tk = mix(${f(V.threadShare)}, 1.0, thinS);
    dn += w * vRamp(body) * (1.0 - ${f(V.gapDepth)} * mix(${f(V.eatMean)}, eat, tk) * (1.0 - ${f(V.coreKeep)} * body)) * (${f(V.haze)} + ${f(V.filGain)} * mix(${f(V.fineMean)}, fil, tk));
  }
  return smoothstep(0.0, -${f(V.wallSoftM)}, d) * dn;
}
float vapourDensity(vec3 p){ return vapourDensityL((uInvModel * vec4(p, 1.0)).xyz); }
// The same body without its carried reads, for the six steps toward the light.
float vapourCoarseL(vec3 pl){
  float d = vHollow(pl);
  if(d > 0.0) return 0.0;
  vec3 pc = pl + vCarry; float body = vBody((pc - uVMassC) / uVMassR, vStill(pc), vKind().z);
  return smoothstep(0.0, -${f(V.wallSoftM)}, d) * vRamp(body) * (1.0 - ${f(V.gapDepth * V.coarseErode)} * (1.0 - ${f(V.coreKeep)} * body)) * ${f(V.haze + V.filGain * V.fineMean)};
}
float vapourCoarse(vec3 p){ return vapourCoarseL((uInvModel * vec4(p, 1.0)).xyz); }
float hgPhase(float mu, float g){ return (1.0 - g * g) / (12.566 * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)); }
// The pattern each ray's first step is offset by: a hash of the pixel with its four neighbours' mean taken away (no
// low waves, no lines), moved on by a whole number of turns a loop. The same frame, the same pixels.
float vHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float ign(vec2 p){
  p = floor(p);
  float turn = uLoop * ${f(V.jitterTurns)};
  if(uVOwn > 0.5) return fract(texture(uVBlue, (p + 0.5) / ${f(V.blueTile)}).r * ${f(255 / 256)} + turn);
  float h = vHash(p) - 0.25 * (vHash(p + vec2(1.0, 0.0)) + vHash(p - vec2(1.0, 0.0)) + vHash(p + vec2(0.0, 1.0)) + vHash(p - vec2(0.0, 1.0)));
  return fract(0.5 + ${f(V.jitterSpread)} * h + turn);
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
// THE MOUNDS (ruling D234): the body's round puffs are made by light, not by density. Each puff is a ball; where the
// ray meets its near face the normal is known by formula (no march, METHOD part 2), and the face is lit by how far
// it is turned to the light: 1 turned to it, 0 turned away. Past a ball's rim its outline's normal goes on, so the
// light grades between puffs. The nearest face rules, softly (puffSharp across, puffNearM in depth).
vec2 vFwd(vec2 m, float T){
${ROLLS_FWD}
  return m;
}
float vMoundQ = -1e3; // how deep inside the puff it passes deepest the last ray judged ran: 1 through a middle, 0 on a rim, under 0 outside all
void vMoundOne(vec3 om, vec3 off, vec3 d, float R, vec3 lp, inout float s, inout float w){
  vec3 oc = om - off; float b = dot(oc, d), pp = max(dot(oc, oc) - b * b, 0.0), q = 1.0 - pp / (R * R), hgt = R * sqrt(max(q, 0.0));
  vec3 n = (oc + d * (-b - hgt)) / max(R, sqrt(pp));
  float wi = exp(clamp(${f(V.puffSharp)} * q + (b + hgt - dot(om, d)) / ${f(V.puffNearM)}, -40.0, 40.0));
  s += wi * smoothstep(${f(V.puffLow)}, ${f(V.puffHigh)}, dot(n, lp)); w += wi; vMoundQ = max(vMoundQ, q);
}
// The puffs' middles ride the flow: each stands at its place of rest at its phase's middle and is carried through
// the rolls for half a loop before and after it, and the two phases are blended as the body's are, so the mounds
// turn over at the flow's own speed and the loop closes.
float vMound(vec3 ol, vec3 d, vec3 lp){
  float turn = uLoop * ${f(V.phaseTurns)}, sum = 0.0;
  for(int k = 0; k < 2; k++){
    float fk = fract(turn + 0.5 * float(k)), T = (fk - 0.5) * vLoopSec() * ${f(V.puffRide)};
    float s = 0.0, w = 0.0; vec3 om = ol - uVMassC; vMoundQ = -1e3;
${PUFFS}
    // Outside every puff (past puffSkirt of a radius squared) the light is the body's own: no mound, no shade.
    sum += (1.0 - abs(2.0 * fk - 1.0)) * mix(1.0, s / max(w, 1e-20), smoothstep(-${f(V.puffSkirt)}, 0.0, vMoundQ));
  }
  return sum;
}
// Front to back; 6 short steps toward the sun or moon at each step (METHOD part 2). Premultiplied colour, and cover.
vec4 marchVapour(vec3 ro, vec3 rd, float steps, float jitter){
  vec4 kind = vKind(); float sigma = uVSigma * kind.x;
  float ds = uVLen / steps; vec3 col = vec3(0.0); float T = 1.0;
  Light Lt = light(ro, vec3(0.0, 1.0, 0.0));
  float mu = dot(rd, Lt.sunDir);
  // The path the shade is counted along: toward the light, turned by a share into the plane that faces the eye.
  vec3 lb = mix(Lt.sunDir, vec3(Lt.sunDir.xy / max(length(Lt.sunDir.xy), 1e-3), 0.0), ${f(V.lightBend)}); lb.y *= ${f(1 - V.lightLevel)};
  vec3 ld = safeNormalize(lb);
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
  float tau6 = 0.0, tauL = 0.0, held = 1e3; vec3 ln = safeNormalize(ll); vRay = dl / sqrt(dd);
  // The mounds' light on this ray: the way to the light, turned by a share toward the eye so the near faces grade.
  float moundS = vMound(ol, vRay, safeNormalize(ln - ${f(V.puffFace)} * vRay)), mound = mix(${f(V.puffDark)}, 1.0, moundS);
  for(int i = 0; i < 128; i++){
    float t = s0 + jitter * len;
    if(t > tOut || T < ${f(V.stopLight)}) break;
    vec3 pl = ol + dl * t;
    float dn = vapourDensityL(pl); float fold = vFold, crease = vCrease, bump = vBump; float here = len;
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
        far = max(far + ${f(V.shadeRoughM)} * (bump - 0.5), 0.0); // the shadow's edge follows the billows, not a ruled line
        tauL = far * sigma * ${f(V.shadeMean)} * pow(far / ${f(V.shadeLenM)}, ${f(V.shadeBow)});
        // Deep in that shadow the six steps would find nothing more: they are not taken, and the place counts as shaded.
        if(tauL < ${f(V.shadeSkip)}){
          tau6 = 0.0; float sl = uVSunStep;
          for(int j = 0; j < ${V.lightSteps}; j++){ tau6 += vapourCoarseL(pl + ll * sl * (float(j) + 0.5) * (1.0 + 0.5 * float(j))) * sl * (1.0 + float(j)); }
        } else tau6 = ${f(V.shadeSkipDepth)};
      }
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
      float reach = max(Tl * mix(exp(-tauL), 1.0, ${f(V.shadeGlow)}), ${f(V.sunTop)} * top);
      float sky = max(pow(min(reach, 1.0), ${f(V.skyBow)}), ${f(V.skyTop)} * top);
      vec3 L = Lt.sun * reach * mound * (uVGain.x * phase + uVGain.y) + fill * uVGain.z * ${f(V.skyBody)} * mix(uVShade, 1.0, sky) * (1.0 - kind.y * (1.0 - h));
      // The creases: dark lines between the ridges, where the carried read crosses its own middle.
      L *= (1.0 - ${f(V.creaseDepth)} * crease) * mix(${f(V.puffFill)}, 1.0, moundS);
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
