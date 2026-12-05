// The sky as GLSL: the air of ./air.ts in the same closed form, the sun's disc and glow, and the sky's own cloud
// lit from the sun's side. It answers for every direction above the horizon, behind and above the camera too.
// Declares the uniforms of the one light (see ../light/env.ts). kit/03-METHOD.md part 4.
import { AIR, DECK } from './constants';
import { SHELL, depths } from './air';
import { SHOWCASE_PLACE } from '../light/settings';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const v3 = (a: readonly number[]) => `vec3(${a.map(f).join(', ')})`;
// The air's depths are those of the Showcase place's height. A later piece hands the place's height as a uniform.
const D = depths(SHOWCASE_PLACE.heightM);
const band = (DECK.bandFromSunDeg * Math.PI) / 180;
// The haze thins with height: its mean share along a way that climbs from the ground to the cloud's base.
const hazeMean = (1 - Math.exp(-DECK.baseKm / AIR.hazeLayerKm)) * (AIR.hazeLayerKm / DECK.baseKm);
const frontTurn = (DECK.frontFromSunDeg * Math.PI) / 180;
// The cover from the data, parted into masses and the thin bands in the gaps between them.
const massCover = DECK.cover * DECK.massShare;
const bandCover = (DECK.cover - massCover) / (1 - massCover);

// The uniforms of the one light, on their own for a shader that reads the sky from the panorama.
export const SKY_DECLARE = /* glsl */ `
uniform vec3 uSunDir, uSunCol, uDeep;
// The sun where it meets the sky's cloud, and the haze's depth overhead by wavelength (from the visibility).
uniform vec3 uSunBand, uHaze;
// The break in the sky's cloud (its centre; the cosines of its open and closed angles and whether there is one), and
// the share of the sun's direct light that reaches the stage through the cloud.
uniform vec3 uBreakDir, uBreakShape, uSunShare;
uniform vec3 uZenithLight, uHorizonLight, uSeaUp;
uniform float uLoop;
uniform sampler3D uNoise;
`;

export const SKY = /* glsl */ `${SKY_DECLARE}
const vec3 SKY_RAYLEIGH = ${v3(D.rayleigh)};
const vec3 SKY_OZONE = ${v3(D.ozone)};
float skyAirMass(float y){ float a = ${f(SHELL)} * max(y, 0.0); return sqrt(a * a + ${f(2 * SHELL + 1)}) - a; }
float skyBreak(vec3 d){ return uBreakShape.z * smoothstep(uBreakShape.y, uBreakShape.x, dot(d, uBreakDir)); }
float skyTwilight(){ return exp(min(uSunDir.y, 0.0) * ${f(AIR.twilightFall)}); }
// Light scattered many times, before the sun's strength and the ozone: a deep blue, thrown evenly.
vec3 skyMany(float mv, float ms){
  vec3 tau = SKY_RAYLEIGH + uHaze;
  return ${f(AIR.manyTimesShare / (4 * Math.PI))} * (1.0 - exp(-SKY_RAYLEIGH * ms * ${f(AIR.manyTimesPath)})) * SKY_RAYLEIGH / tau * (1.0 - exp(-tau * mv));
}
vec3 skyOzone(float mv, float ms){ return ${f(AIR.sunAboveAir)} * skyTwilight() * exp(-SKY_OZONE * (ms + mv * 0.5)); }
// The share of the sun's light that reaches the air in the layer's shade: what the layer lets through on the sun's
// slant way, and all of it on a line of sight through the break or past the field's edge.
float skyThrough(){
  // The bands are thin and scatter mostly forward, so on the sun's slant way they pass most of the light on rather than
  // stop it: the two-stream share of a layer that takes nothing up, 2 / (2 + (1 - g) x depth), with the layer's
  // mean depth (the masses at six tenths of their thickness on the mean, and the bands in the gaps) taken along the slant.
  float sy = max(uSunDir.y, 0.01);
  return 2.0 / (2.0 + ${f((1 - DECK.dropAsymmetry) * (massCover * DECK.massDepthPerKm * (DECK.topKm - DECK.baseKm) * DECK.massThick * 0.6 + (DECK.cover - massCover) * DECK.bandDensity * DECK.depth))} / sy);
}
// The share that comes straight through, never thrown: a slant ray is clear of the bands if it meets a gap at each
// band it crosses, the bare share to the power of the bands crossed (one, and as many more as the layer's thickness
// over the sun's slope carries the ray across them). Only this share still comes from the sun's own direction.
float skyBare(){
  float sy = max(uSunDir.y, 0.01);
  float run = ${f(DECK.topKm - DECK.baseKm)} * sqrt(max(1.0 - sy * sy, 0.0)) / sy * ${f(Math.abs(Math.sin(DECK.bandFromSunDeg * Math.PI / 180)))};
  return min(skyThrough(), safePow(${f(1 - Math.min(1, DECK.cover * DECK.coverBands))}, 1.0 + run / ${f(DECK.tileAcrossKm)}));
}
// The air and haze low down, per km of the way (the haze lies low, so its mean under the cloud's base is used).
vec3 skyLowExt(){ return SKY_RAYLEIGH / ${f(AIR.scaleHeightM / 1000)} + uHaze / ${f(AIR.hazeLayerKm)} * ${f(hazeMean)}; }
vec3 skyUnderLit(vec3 d, out vec3 even){
  // Thin bands turn the light they throw only a little, so a share of the thrown light still comes from near the sun.
  float through = mix(skyBare(), skyThrough(), ${f(DECK.thrownKeeps)});
  // Past the field's edge the low air stands in the sun. Of the light the low air sends to the eye, the share that
  // comes from past the edge has crossed the shaded air before it, so it is the redder the farther the edge.
  float way = ${f(DECK.baseKm)} / (max(d.y, 0.0) + ${f(DECK.curve)});
  vec3 ext = skyLowExt();
  vec3 whole = 1.0 - exp(-ext * way);
  vec3 past = (exp(-ext * min(way, ${f(DECK.fieldEdgeKm)})) - exp(-ext * way)) / max(whole, vec3(1e-4));
  vec3 clear = max(past, vec3(skyBreak(d)));
  // The rest of what the layer lets through has been thrown about inside the bands and comes down from all sides.
  even = (skyThrough() - through) * (1.0 - clear);
  return mix(vec3(through), vec3(1.0), clear);
}
// The clear air: one even layer, light scattered once in closed form, and the light scattered many times.
// lit: the share of the sun's light on the air under the layer's shade (1 where no cloud stands over it). The air and
// the haze under shadeTopKm are that part of each by its own scale height.
vec3 skyAirLit(vec3 d, vec3 lit, vec3 even){
  float mv = skyAirMass(d.y), ms = skyAirMass(uSunDir.y);
  float mu = dot(d, uSunDir);
  float pr = 0.0596831 * (1.0 + mu * mu);
  float g = ${f(AIR.hazeForward)};
  float breath = 1.0 + ${f(AIR.glowBreath)} * sin(6.28318530718 * uLoop);
  float pm = 0.1193662 * ((1.0 - g * g) * (1.0 + mu * mu)) / ((2.0 + g * g) * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)) * breath;
  vec3 tau = SKY_RAYLEIGH + uHaze;
  vec3 a = exp(-tau * ms), b = exp(-tau * mv);
  float dm = mv - ms;
  vec3 slab = abs(dm) > 0.02 ? mv * (a - b) / dm : tau * mv * a;
  vec3 dark = 1.0 - lit;
  // Light that comes from all sides is thrown on evenly (1 / 4 pi), with no bright ring round the sun.
  float lowAir = ${f(1 - Math.exp(-DECK.shadeTopKm / (AIR.scaleHeightM / 1000)))}, lowHaze = ${f(1 - Math.exp(-DECK.shadeTopKm / AIR.hazeLayerKm))};
  vec3 once = (SKY_RAYLEIGH * (pr * (1.0 - lowAir * dark) + 0.0795775 * lowAir * even) + uHaze * (pm * (1.0 - lowHaze * dark) + 0.0795775 * lowHaze * even)) / tau * slab;
  return skyOzone(mv, ms) * (once + skyMany(mv, ms));
}
vec3 skyAir(vec3 d){ return skyAirLit(d, vec3(1.0), vec3(0.0)); }
// The layer's cloud at a place p (km from overhead) and a height share t (0 at the base, 1 at the top). x: the masses'
// stuff, y: the thin bands' stuff, both 0 to 1. fineOn 0 leaves the moving fine noise out (the probes toward the sun).
// thick: 1 in the shower's own cloud, 0 past its front.
vec2 skyStuff(vec2 p, float t, float soft, float fineOn, out float thick){
  vec2 s = safeNormalize2(uSunDir.xz);
  vec2 along = vec2(s.x * ${f(Math.cos(band))} - s.y * ${f(Math.sin(band))}, s.x * ${f(Math.sin(band))} + s.y * ${f(Math.cos(band))});
  vec2 q = vec2(dot(p, vec2(-along.y, along.x)), dot(p, along));
  float dist = length(p);
  float fine = texture(uNoise, vec3(q.x / ${f(DECK.fineTileKm)} + 0.5, q.y / ${f(DECK.fineTileKm * 3)}, 0.77)).g;
  if (fineOn > 0.5) fine = mix(fine, texture(uNoise, vec3(q.x / ${f(DECK.fineTileKm)} + 0.5, q.y / ${f(DECK.fineTileKm * 3)}, uLoop)).g, ${f(DECK.billowShare)});
  // The shower's cloud ends nearest on the sun's side: its rim is measured part round, part as a front toward the sun's bearing.
  vec2 front = vec2(s.x * ${f(Math.cos(frontTurn))} - s.y * ${f(Math.sin(frontTurn))}, s.x * ${f(Math.sin(frontTurn))} + s.y * ${f(Math.cos(frontTurn))});
  float toward = mix(dist, max(dot(p, front), 0.0), ${f(DECK.frontShare)});
  thick = smoothstep(${f(DECK.rimKm)}, ${f(DECK.thickWithinKm)}, toward);
  float inField = 1.0 - smoothstep(${f(DECK.fieldEdgeKm - DECK.fieldEdgeSoftKm)}, ${f(DECK.fieldEdgeKm)}, dist);
  float inLayer = step(0.0, t) * step(t, 1.0);
  // The masses: bodies that fill the layer from its base and narrow upward, their edges torn by the fine noise.
  float m = texture(uNoise, vec3(q.x / ${f(DECK.massAcrossKm)}, q.y / ${f(DECK.massAlongKm)}, 0.53)).r;
  // Each body lies at its own height in the layer and is thickest at its middle, so far bodies stack as level bars.
  float mid = clamp(0.5 + (texture(uNoise, vec3(q.x / ${f(DECK.massAcrossKm * DECK.massHeightTiles)} + 0.37, q.y / ${f(DECK.massAlongKm * DECK.massHeightTiles)}, 0.19)).r - 0.5) * ${f(DECK.massHeightSpread)}, ${f(DECK.massThick * 0.5)}, ${f(1 - DECK.massThick * 0.5)});
  float off = abs(t - mid) / ${f(DECK.massThick * 0.5)};
  float mf = mix(m, m * ${f(1 - DECK.massRagged)} + fine * ${f(DECK.massRagged)}, 1.0 - soft) - ${f(DECK.massTaper)} * off * off;
  float me = ${f(0.5 - (massCover - 0.5) * DECK.fieldSpread)};
  float mass = smoothstep(me - ${f(DECK.massEdgeSoft)}, me + ${f(DECK.massEdgeSoft)}, mf) * (1.0 - smoothstep(0.8, 1.0, off)) * inField * inLayer;
  // The thin bands in the gaps between the masses.
  float n = texture(uNoise, vec3(q.x / ${f(DECK.tileAcrossKm)}, q.y / ${f(DECK.tileAlongKm)}, 0.31)).r;
  float bf = mix(n, n * ${f(1 - DECK.fineShare)} + fine * ${f(DECK.fineShare)}, 1.0 - soft);
  float be = ${f(0.5 - (bandCover - 0.5) * DECK.fieldSpread)};
  float bands = smoothstep(be - ${f(DECK.edgeSoft)}, be + ${f(DECK.edgeSoft)}, bf) * mix(${f(DECK.bandDensity)}, 1.0, thick) * inField * inLayer;
  return vec2(mass, bands);
}
// The sky's own cloud: a layer between its base and its top, crossed in steps along the ray from the base upward.
// At each step the stuff met is lit by the one sun, less what the cloud toward the sun takes (two probes on the sun's
// slant way), and by the sky; the nearer steps hide the farther. Returns its colour and how much of the sky it hides.
// soft: 0 sharp, 1 for a blurred copy (the fine noise is left out).
vec4 skyCloud(vec3 d, vec3 air, float soft, out vec3 under, out vec3 shade){
  float y = max(d.y, 0.0);
  vec2 perKm = d.xz / (y + ${f(DECK.curve)}); // km over the ground per km of height, Earth's curve keeps it finite
  vec2 p = perKm * ${f(DECK.baseKm)};
  float dist = length(p);
  vec2 s = safeNormalize2(uSunDir.xz);
  vec2 front = vec2(s.x * ${f(Math.cos(frontTurn))} - s.y * ${f(Math.sin(frontTurn))}, s.x * ${f(Math.sin(frontTurn))} + s.y * ${f(Math.cos(frontTurn))});
  // The height share the sun's ray gains for each km toward the sun.
  float rise = uSunDir.y / max(length(uSunDir.xz), 0.05) / ${f(DECK.topKm - DECK.baseKm)};
  float open = skyBreak(d);
  float slant = min(1.0 / (y + ${f(DECK.curve)}), ${f(DECK.slantCap)});
  // Lit from the sun's side: the sun's light comes through thin cloud and is thrown on, most toward the eye that faces the sun.
  float mu = dot(d, uSunDir);
  float g = ${f(DECK.sunForward)};
  float fwd = (1.0 - g * g) / safePow(1.0 + g * g - 2.0 * g * mu, 1.5);
  float ms = skyAirMass(uSunDir.y);
  vec3 zen = skyAir(vec3(0.0, 1.0, 0.0));
  under = skyOzone(1.0, ms) * skyMany(1.0, ms) * ${f(DECK.underGain)} + zen * ${f(DECK.throughShare)} + uHorizonLight * ${f(DECK.underShare)};
  // The sun enters the field from its open edge: cloud at the edge stands in the sun, cloud overhead only in what
  // the layer between lets through.
  float inField = 1.0 - smoothstep(0.0, ${f(DECK.fieldEdgeKm)}, dist);
  float sunIn = safePow(skyThrough(), inField), sunBare = safePow(skyBare(), inField);
  float clear = 1.0, thick = 0.0;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${DECK.steps}; i++) {
    float t = (float(i) + 0.5) / ${f(DECK.steps)};
    vec2 at = perKm * mix(${f(DECK.baseKm)}, ${f(DECK.topKm)}, t);
    float th;
    vec2 stuff = skyStuff(at, t, soft, 1.0, th) * (1.0 - open);
    th *= 1.0 - open;
    if (i == 0) thick = th;
    float inBand = i == ${DECK.bandStep} ? 1.0 : 0.0;
    float depth = (stuff.x * ${f(DECK.massDepthPerKm * (DECK.topKm - DECK.baseKm) / DECK.steps)} + stuff.y * inBand * ${f(DECK.depth)}) * slant;
    if (depth > 0.001) {
      float tp;
      float a = skyStuff(at + s * ${f(DECK.probeKm[0])}, t + rise * ${f(DECK.probeKm[0])}, 1.0, 0.0, tp).x;
      float b = skyStuff(at + s * ${f(DECK.probeKm[1])}, t + rise * ${f(DECK.probeKm[1])}, 1.0, 0.0, tp).x;
      float toSun = ${f(DECK.massDepthPerKm)} * (stuff.x * ${f(DECK.probeKm[0] * 0.5)} + a * ${f(DECK.probeKm[1] * 0.5)} + b * ${f(DECK.probeKm[1])});
      float lit = exp(-${f(DECK.massShut)} * toSun - stuff.y * inBand * mix(${f(DECK.bandShut)}, 1.0, th) * ${f(DECK.shutOut)}) * (1.0 - th * ${f(DECK.thickShut)});
      // What comes straight from the sun is thrown on toward the eye that faces it; what the layer has already
      // thrown about lights the cloud evenly, a mass more than a thin band.
      float body = stuff.x / max(stuff.x + stuff.y * inBand, 1e-4);
      vec3 c = uSunBand * lit * (mix(${f(DECK.sunEven)}, ${f(DECK.massLit)}, body) * sunIn + ${f(DECK.sunPeak)} * 0.0795775 * fwd * sunBare) + under * mix(1.0, ${f(DECK.massUnder)}, body) + zen * ${f(DECK.bandSkyShare)} * (1.0 - th) * mix(1.0, ${f(DECK.massSky)}, body);
      float hid = 1.0 - exp(-depth);
      sum += clear * hid * c;
      clear *= 1.0 - hid;
    }
  }
  float hide = (1.0 - clear) * smoothstep(0.0, ${f(DECK.horizonFade)}, d.y);
  vec3 col = sum / max(1.0 - clear, 1e-4);
  // The air between the eye and the cloud. Its haze lies low (hazeLayerKm), so a far cloud is veiled sooner than the
  // whole air's depth would say. The near part of the way lies under the shower's cloud: in its shade and in its
  // rain, as far as the front on this bearing. That part gives the
  // underside's colour; only the part past it is sunlit air.
  float c = dot(safeNormalize2(d.xz), front);
  float nearKm = min(dist, ${f(DECK.shadeFrontKm)} / max(c, 0.01));
  vec3 ext = skyLowExt();
  vec3 tn = exp(-(ext + ${f(DECK.rainPerKm)}) * nearKm);
  vec3 tf = tn * exp(-ext * (dist - nearKm));
  shade = (1.0 - tn) / max(1.0 - tf, vec3(1e-4));
  // The rain under the cloud is lit by the many-times light and by a share of the light from the open horizon.
  vec3 veil = under * ${f(DECK.rainUnder)} + uHorizonLight * ${f(DECK.rainShare)};
  col = col * tf + veil * (1.0 - tn) + air * (tn - tf);
  under = veil;
  return vec4(col, hide);
}
vec3 skyBlend(vec3 d, float soft){
  vec3 up = vec3(d.x, max(d.y, 0.0), d.z);
  vec3 even;
  vec3 direct = skyUnderLit(up, even);
  vec3 air = skyAirLit(up, direct, even);
  vec3 under, shade;
  vec4 cloud = skyCloud(up, air, soft, under, shade);
  // Where no cloud hides it, the air itself is seen through the same shade and rain.
  air = mix(air, under, shade);
  float mu = max(dot(d, uSunDir), 0.0);
  vec3 disc = uSunCol * ${f(AIR.discGain)} * smoothstep(${f(AIR.discCos[0])}, ${f(AIR.discCos[1])}, mu) * (1.0 - soft);
  return mix(air + disc, cloud.rgb, cloud.a);
}
vec3 skyColor(vec3 d){ return skyBlend(d, 0.0); }
`;
