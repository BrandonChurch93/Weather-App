// The sky as GLSL: the air of ./air.ts in the same closed form, the sun's disc and glow, and the sky's own cloud
// lit from the sun's side. It answers for every direction above the horizon, behind and above the camera too.
// Declares the uniforms of the one light (see ../light/env.ts). kit/03-METHOD.md part 4.
import { AIR, BANK, DAY_HEAPS, CIRRUS, CLEAR_DAY, DECK, DECK_RELIEF, DECK_SHEET, DECK_SHUT, DECK_WALL, DUSK, LOW_GLOW, LOW_SUN, SUN_GLOW, LOW_VEIL, NIGHT, NIGHT_BROKEN, STARS, MILKY, AURORA, AURORA_MAP, SHORE } from './constants';
import showcase from '../../../config/showcase.json';
import { SHELL, HAZE_SHELL, depths, hazeDepth, nightAround, nightRing } from './air';
import { SHOWCASE_PLACE } from '../light/settings';
import { SHADE_GLSL, shadeSceneLine } from '../shared/shade';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const v3 = (a: readonly number[]) => `vec3(${a.map(f).join(', ')})`;
// The air's depths are those of the Showcase place's height. A later piece hands the place's height as a uniform.
const D = depths(SHOWCASE_PLACE.heightM);
// The stars' cells a radian (and a unit of the sine of the height): STARS.perSqDeg stars a square degree, one a cell.
const STAR_CELLS = (180 / Math.PI) * Math.sqrt(STARS.perSqDeg);
const STAR_SEED = showcase.seed >>> 0;
const band = (DECK.bandFromSunDeg * Math.PI) / 180;
const streakTurn = (DECK.streakTurnDeg * Math.PI) / 180;
// The haze thins with height: its mean share along a way that climbs from the ground to the cloud's base.
const hazeMean = (1 - Math.exp(-DECK.baseKm / AIR.hazeLayerKm)) * (AIR.hazeLayerKm / DECK.baseKm);
const frontTurn = (DECK.frontFromSunDeg * Math.PI) / 180;
const lowTurn = (LOW_VEIL.fromSunDeg * Math.PI) / 180;
// The cover from the data, parted into masses and the thin bands in the gaps between them.
const massCover = DECK.cover * DECK.massShare;
// The bank's three waves: across (v, right of the sun's bearing) and toward the sun (u), per km, and a phase from the seed.
const bankWaves = BANK.waveKm.map((km, i) => {
  const turn = (BANK.turnDeg[i]! * Math.PI) / 180;
  const frac = (BANK.seed.rainbow * BANK.seedSteps[i]!) % 1;
  return { kv: ((2 * Math.PI) / km) * Math.sin(turn), ku: ((2 * Math.PI) / km) * Math.cos(turn), phase: 2 * Math.PI * frac };
});
/**
 * The low veil over a sky, in plain numbers (the last line of the shader's skyBlend): sky the light there without
 * it, sun the sun where it meets the sky's cloud, mu the cosine of the angle from the sun, taken the share the veil
 * takes of what passes through it (1 - exp(-depth)), far what the low air before the veil passes.
 */
export function lowVeilOver(sky: readonly number[], sun: readonly number[], mu: number, taken: number, far: readonly number[]): number[] {
  const g = LOW_VEIL.forward;
  const lobe = (0.0795775 * (1 - g * g)) / Math.pow(1 + g * g - 2 * g * mu, 1.5);
  return sky.map((v, i) => v * (1 - far[i]! * taken) + sun[i]! * lobe * far[i]! * taken);
}
/** The bank's weight at a place in the sun's frame (v across, u toward the sun, km): the shader's skyBank, in plain numbers. */
export function bankAt(v: number, u: number): number {
  const b = bankWaves.reduce((sum, w) => sum + Math.cos(w.kv * v + w.ku * u + w.phase), 0) / bankWaves.length;
  const t = Math.min(1, Math.max(0, (b - BANK.edge[0]) / (BANK.edge[1] - BANK.edge[0])));
  return t * t * (3 - 2 * t);
}
// The data's cover is the mean over the sky: the masses' share of it, gathered into the bank, stands there this much thicker.
const bankMean = (() => {
  let sum = 0;
  let count = 0;
  for (let v = -DECK.fieldEdgeKm; v <= DECK.fieldEdgeKm; v += 1) for (let u = -DECK.fieldEdgeKm; u <= DECK.fieldEdgeKm; u += 1) {
    if (v * v + u * u > DECK.fieldEdgeKm * DECK.fieldEdgeKm) continue;
    sum += bankAt(v, u);
    count += 1;
  }
  return sum / count;
})();
const massPeak = massCover / Math.max(bankMean, 0.05);
const bandCover = (DECK.cover - massCover) / (1 - massCover);
// The masses' cover is capped (massCoverCap), so gathered into the bank they hold less of the sky than their share
// of the data's cover. The bands outside the bank make it up: their cover there is the one that brings the mean over
// the whole field back to the data's cover (the bands inside the bank keep bandCover, so the bank keeps its form).
/** The sky's mean cloud over the whole field with the cap binding, for a cover of the bands outside the bank. */
export function coverMean(outside: number): { masses: number; bands: number; all: number } {
  let masses = 0;
  let bands = 0;
  let count = 0;
  for (let v = -DECK.fieldEdgeKm; v <= DECK.fieldEdgeKm; v += 1) for (let u = -DECK.fieldEdgeKm; u <= DECK.fieldEdgeKm; u += 1) {
    if (v * v + u * u > DECK.fieldEdgeKm * DECK.fieldEdgeKm) continue;
    const w = bankAt(v, u), mass = Math.min(massPeak * w, DECK.massCoverCap);
    masses += mass;
    bands += (1 - mass) * (outside + (bandCover - outside) * w);
    count += 1;
  }
  return { masses: masses / count, bands: bands / count, all: (masses + bands) / count };
}
/** The cover of the bands outside the bank: the mean is linear in it, so two readings give the one that meets the data's cover. */
export const bandOutside = (() => {
  const at0 = coverMean(0).all, at1 = coverMean(1).all;
  return Math.min(1, Math.max(0, (DECK.cover - at0) / (at1 - at0)));
})();

// The uniforms of the one light, on their own for a shader that reads the sky from the panorama.
export const SKY_DECLARE = /* glsl */ `
uniform vec3 uSunDir, uSunCol, uSunSeen, uDeep;
// The sun where it meets the sky's cloud, and the haze's depth overhead by wavelength (from the visibility).
uniform vec3 uSunBand, uHaze;
// The haze's own light scattered many times (air.ts hazeOwnLight), before the sun's strength and the ozone.
uniform vec3 uHazeOwn;
// The break in the sky's cloud (its centre; the cosines of its open and closed angles and whether there is one), and
// the share of the sun's direct light that reaches the stage through the cloud.
uniform vec3 uBreakDir, uBreakShape, uSunShare, uLowGlow, uLowGlowGain, uLowGlowHide;
uniform vec3 uNightCloud;
// The northern lights' strength and the sine of the dark shore's highest top (index.ts setSky); 0, 0 in other kinds.
uniform vec3 uAurora;
// The sun through the deck's sheet, a share of the sun where it meets the sky's cloud (air.ts deckThrough).
uniform float uDeckThrough;
uniform float uDeckLit;
// The share of a day sheet's band kept at the frame's right (DECK_RELIEF lean, or the kind's own).
uniform float uDeckLean;
// A storm's heavy deck over its slot (DECK_RELIEF heavy): the sine of the height of the deck's under edge over the
// line, the chart's own count round the compass and the share of the slot's light kept at the frame's right in
// the sharp sky; the deck's own share by channel over that edge. 0, 0, 0 and 1, 1, 1 in a kind with none.
uniform vec3 uDeckHeavy, uDeckTint;
uniform vec3 uDeckSeen;
// How much of its high sun's sheet a kind has (DECK_SHEET.highByKind): 0 in every other kind and at the kind's own hour.
uniform float uDeckWhole;
// A day sheet's relief (the hollows' share, the masses' gain, the band's height) and its band's gain (DECK_RELIEF).
uniform vec3 uDeckRelief, uDeckBand, uDeckTop, uLowGlowOwn, uLowGlowWide;
uniform vec3 uLowSun;
// The warm light in the middle of a kind's sky and its place, a direction of the world (SUN_GLOW).
uniform vec3 uSunGlow, uSunGlowAt;
// The same light with the camera nearer than a rest (SUN_GLOW.near): the close form's share, how many times nearer
// the camera stands, and the rest camera's height over the camera's by the camera's distance. 0, 1, 0 at every rest.
uniform vec3 uSunGlowNear;
// The far wall's three gains by channel, its lean and its grain (DECK_WALL); a light gain of 0, 0, 0 is no wall.
uniform vec3 uWallDark, uWallMid, uWallLight, uWallLean, uWallGrain;
// The wall's own many-times light as the sun falls (FAR_AIR.swallow): 0, 0, 0 by the pictures' hour and in a kind with none.
uniform vec3 uWallOwn;
uniform vec3 uDeckDusk;
// The sheet's late light (DECK_SHEET.late): 0, 0, 0 by the pictures' hour and in a kind with none.
uniform vec3 uDeckLate;
// How far the sheet is drawn to its own luminance at sunset (DECK_SHEET.grey): 0 by the pictures' hours and in a kind with none.
uniform float uDeckGrey;
// The share of its own air mass a line of sight crosses of the ozone at this sun height (air.ts ozoneSeen).
uniform float uOzoneSeen;
uniform float uDusk;
uniform vec2 uNightHeld;
// What a clear kind's air is multiplied by where it is seen, by channel (CLEAR_DAY.deepen; 1, 1, 1 with the sun low).
uniform vec3 uClearDay, uClearDayLow, uHeaps;
// How much of the high cloud's streaks the kind has now (CIRRUS).
uniform float uCirrus;
// How much of the night's broken cloud the kind has (NIGHT_BROKEN).
uniform float uNightBroken;
uniform vec3 uZenithLight, uHorizonLight, uSeaUp;
uniform float uLoop;
// The sky's slow loop: the loop's own share at full motion; half as fast, over two loops, under reduced motion (M10).
uniform float uSkySlow;
uniform sampler3D uNoise;
`;

/**
 * Where type stands at a pixel of the sharp sky, each a text written once for the two places that ask (a day sheet's
 * lit masses and the windy day's high cloud). FRAME_AT: the pixel in CSS px from the frame's top left, as the
 * shade's blocks are given. STANDS_BLOCKS: the blocks' own nearness. STANDS_SWITCH: the column over the showcase's
 * box, the stand-in for the switch's own block.
 */
const FRAME_AT = 'vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4)';
const STANDS_BLOCKS = 'if(uSoftShadeBlockCount > 0) stands = softShadeStands(p);';
const STANDS_SWITCH = 'if(uSoftShadeDepth > 0.0 && uSoftShadePool.z > 0.0) stands = max(stands, (1.0 - uSoftShadeGone) * softShadeNear(softShadeOff(p, vec4(uSoftShadePool.x - uSoftShadePool.z, 0.0, 2.0 * uSoftShadePool.z, uSoftShadePool.y - uSoftShadePool.w)), uSoftShadeFallPx));';

export const SKY = /* glsl */ `${SKY_DECLARE}
// The soft shade behind the type (../shared/shade.ts): the shared chunk, whole, once. The sharp sky reads the scene's
// field through it as every layer behind type does (shadeSceneLine); a shader that includes SKY has the field with it
// and does not include the chunk a second time.
${SHADE_GLSL}
const vec3 SKY_RAYLEIGH = ${v3(D.rayleigh)};
const vec3 SKY_OZONE = ${v3(D.ozone)};
// THE WHOLE SKY TURNS BY ONE NUMBER (fault 180, the lead's ruling of Dec 7, 2026): the camera's heading less the rest
// heading of the frame's kind, here as its cosine and its sine (index.ts setSky, skyRestDeg). The stage turns with
// the camera, so the sun is already where the compass puts it; the sky's own parts were laid out in the stage at the
// kind's rest heading and stood still while the camera turned. Every sight line is turned about the upright into the
// rest frame at the sky's two doors (skyBlendWith, and the panorama's own main), and the sun with it (skySun), so
// the cloud, the glow, the stars and the northern lights stand to the compass as the sun does. At rest it is 1, 0
// and the line is itself to the bit.
uniform vec2 uSkyTurn;
vec3 skyTurn(vec3 d){ return vec3(d.x * uSkyTurn.x - d.z * uSkyTurn.y, d.y, d.x * uSkyTurn.y + d.z * uSkyTurn.x); }
vec3 skySun(){ return skyTurn(uSunDir); }
uniform sampler2D uAuroraMap;
vec3 skyAurora(vec3 up);
float skyShore(vec3 up);
float skyAirMass(float y){ float a = ${f(SHELL)} * max(y, 0.0); return sqrt(a * a + ${f(2 * SHELL + 1)}) - a; }
// The haze lies in its own shallow layer: how many times the overhead haze a ray crosses, and the mean of a fall along a way.
float skyHazeMass(float y){ float a = ${f(HAZE_SHELL)} * max(y, 0.0); return sqrt(a * a + ${f(2 * HAZE_SHELL + 1)}) - a; }
float skySlabK(float q){ return abs(q) > 1e-3 ? (1.0 - exp(-max(q, ${f(AIR.slabLow)}))) / q : 1.0 - 0.5 * q; } // held at slabLow: no infinity
// The haze on the sun's own way over the haze above the scene: the far low air it crossed first (AIR.sunFarHazeKm, authored).
const float SKY_SUN_HAZE = ${f(1 + AIR.sunFarHazeKm / AIR.hazeLayerKm)};
// The break is seen by everything the sky lights (the panorama, every mirror and every blurred copy, so the bow has its
// sun on the rain) and not by the sharp sky's own draw, which shows the deck shut there (skyBreakSeen 0): with the sun
// in frame the open hole stood as a white disc in a pale lamp where the approved pictures show cloud (fault 280).
float skyBreakSeen = 1.0;
float skyBreak(vec3 d){ return skyBreakSeen * uBreakShape.z * smoothstep(uBreakShape.y, uBreakShape.x, dot(d, uBreakDir)); }
float skyTwilight(){
  float d = -min(uSunDir.y, 0.0);
  // The slower fall (AIR.twilightSlow, air.ts twilightLinger), one law for every kind: 1.0 by day, down to the sun
  // inDeg[0] under and by night. The
  // exponent is at most (twilightFall - fall) * sin(toDeg), a small number.
  float gone = 1.0 - smoothstep(${f(Math.sin(-AIR.twilightSlow.outDeg[0] * (Math.PI / 180)))}, ${f(Math.sin(-AIR.twilightSlow.outDeg[1] * (Math.PI / 180)))}, d);
  // The law comes in evenly from inDeg[0] and meets its own line at inDeg[1]; the divisor is a constant over zero.
  float lawAt = d < ${f(Math.sin(-AIR.twilightSlow.inDeg[1] * (Math.PI / 180)))} ? ${f(Math.sin(-AIR.twilightSlow.inDeg[1] * (Math.PI / 180)))} * clamp((d - ${f(Math.sin(-AIR.twilightSlow.inDeg[0] * (Math.PI / 180)))}) / ${f(Math.sin(-AIR.twilightSlow.inDeg[1] * (Math.PI / 180)) - Math.sin(-AIR.twilightSlow.inDeg[0] * (Math.PI / 180)))}, 0.0, 1.0) : min(d, ${f(Math.sin(-AIR.twilightSlow.toDeg * (Math.PI / 180)))});
  float linger = 1.0 + (exp(${f(AIR.twilightFall - AIR.twilightSlow.fall)} * lawAt) - 1.0) * gone;
  // Never under the first form's (AIR.twilightWas, air.ts twilightWas): the greater of the two.
  float lawWas = 1.0 + ${f(AIR.twilightWas.gain - 1)} * smoothstep(${f(Math.sin(-AIR.twilightWas.inDeg[0] * (Math.PI / 180)))}, ${f(Math.sin(-AIR.twilightWas.inDeg[1] * (Math.PI / 180)))}, d) * (1.0 - smoothstep(${f(Math.sin(-AIR.twilightWas.outDeg[0] * (Math.PI / 180)))}, ${f(Math.sin(-AIR.twilightWas.outDeg[1] * (Math.PI / 180)))}, d));
  return exp(-d * ${f(AIR.twilightFall)}) * max(linger, lawWas);
}
// The night's own ground (NIGHT): nothing while the sun is over the end of civil twilight, all of it from the end of
// astronomical twilight. A dark zenith, a band on the horizon, and on the band the glow of a town off the stage's right,
// most of it a thin line on the horizon itself.
// The ground's share: the night's own by the sun's height, or the dusk's where that is greater (DUSK; uDusk is 0
// by day and deep in the night, and the greater of a share and 0 is the share itself). The stars come out by the
// night's own share alone: the dusk's ground is the air's light, which hides them.
float skyNightOwn(){ return 1.0 - smoothstep(${f(NIGHT.full)}, ${f(NIGHT.from)}, uSunDir.y); }
// LAB (NIGHT_HELD): never under the hold on the way to the night (uNightHeld.x), and no more than the kind's limit after it (uNightHeld.y; 0: none).
float skyNightShare(){ float share = max(max(skyNightOwn(), uDusk), uNightHeld.x); return uNightHeld.y > 0.0 ? min(share, uNightHeld.y) : share; }
vec3 skyNight(vec3 up){
  float share = skyNightShare();
  float h = max(up.y, 0.0);
  float band = exp(-h / ${f(NIGHT.bandUp)});
  float side = exp(-${f(NIGHT.glowTight)} * (1.0 - dot(safeNormalize2(up.xz), vec2(${f(Math.sin(NIGHT.glowBearingDeg * Math.PI / 180))}, ${f(-Math.cos(NIGHT.glowBearingDeg * Math.PI / 180))}))));
  vec3 ground = share * (mix(vec3(${NIGHT.zenith.map(f).join(', ')}), vec3(${NIGHT.horizon.map(f).join(', ')}), band)
    + vec3(${NIGHT.glow.map(f).join(', ')}) * side * (${f(NIGHT.glowLine)} * exp(-h / ${f(NIGHT.glowLineUp)}) + ${f(1 - NIGHT.glowLine)} * exp(-h / ${f(NIGHT.glowUp)})));
  return ground;
}
// Light scattered many times, before the sun's strength and the ozone: a deep blue, thrown evenly.
vec3 skyMany(float mv, float mvH, float ms){
  vec3 seen = SKY_RAYLEIGH * mv + uHaze * mvH;
  return ${f(AIR.manyTimesShare / (4 * Math.PI))} * (1.0 - exp(-SKY_RAYLEIGH * ms * ${f(AIR.manyTimesPath)})) * SKY_RAYLEIGH * mv / seen * (1.0 - exp(-seen));
}
vec3 skyOzone(float mv, float ms){ return ${f(AIR.sunAboveAir)} * skyTwilight() * exp(-SKY_OZONE * (ms + mv * uOzoneSeen)); }
// The share of the sun's light that reaches the air in the layer's shade: what the layer lets through on the sun's
// slant way, and all of it on a line of sight through the break or past the field's edge.
float skyThrough(){
  // The bands are thin and scatter mostly forward, so on the sun's slant way they pass most of the light on rather than
  // stop it: the two-stream share of a layer that takes nothing up, 2 / (2 + (1 - g) x depth), with the layer's
  // mean depth (the masses at six tenths of their depth on the mean, and the bands in the gaps) taken along the slant.
  float sy = max(uSunDir.y, 0.01);
  return 2.0 / (2.0 + ${f((1 - DECK.dropAsymmetry) * (massCover * DECK.massDepth * 0.6 + (DECK.cover - massCover) * DECK.bandDensity * DECK.depth))} / sy);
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
// What the fitted extra low air of light() leaves of the sun's light (AIR.lowSunAir; 1 once the sun stands high).
vec3 skyLowSun(){
  float low = 1.0 - smoothstep(${f(Math.sin((AIR.lowSunDeg[0] * Math.PI) / 180))}, ${f(Math.sin((AIR.lowSunDeg[1] * Math.PI) / 180))}, uSunDir.y);
  return exp(-(SKY_RAYLEIGH + uHaze * SKY_SUN_HAZE) * skyAirMass(uSunDir.y) * ${f(AIR.lowSunAir)} * low);
}
// Of the air's light on this line of sight, the share scattered under AIR.lowSunTopKm: only that crossed the extra low air.
vec3 skyLowSeen(float y){
  vec3 ext = SKY_RAYLEIGH / ${f(AIR.scaleHeightM / 1000)} + uHaze / ${f(AIR.hazeLayerKm)} * ${f((1 - Math.exp(-AIR.lowSunTopKm / AIR.hazeLayerKm)) * (AIR.hazeLayerKm / AIR.lowSunTopKm))};
  vec3 whole = 1.0 - exp(-(SKY_RAYLEIGH * skyAirMass(y) + uHaze * skyHazeMass(y)));
  return clamp((1.0 - exp(-ext * ${f(AIR.lowSunTopKm)} / (max(y, 0.0) + ${f(DECK.curve)}))) / max(whole, vec3(1e-4)), 0.0, 1.0);
}
vec3 skyUnderLit(vec3 d, out vec3 even){
  // Thin bands turn the light they throw only a little, so a share of the thrown light still comes from near the sun.
  float through = mix(skyBare(), skyThrough(), ${f(DECK.thrownKeeps)});
  // Past the field's edge the low air stands in the sun. Of the light the low air sends to the eye, the share that
  // comes from past the edge has crossed the shaded air before it, so it is the redder the farther the edge.
  float way = ${f(DECK.baseKm)} / (max(d.y, 0.0) + ${f(DECK.curve)});
  vec3 ext = skyLowExt();
  vec3 whole = 1.0 - exp(-ext * way);
  // The low sun reaches in under the layer's edge: its ray through a point of the low air meets the layer's base
  // baseKm / tan(sun's height) nearer the sun, so toward the sun's bearing the lit air begins that much nearer the eye.
  // On a sight line that climbs faster than the sun's ray, or turns from the sun, nothing changes.
  float sunTan = max(uSunDir.y, 0.01) / sqrt(max(1.0 - uSunDir.y * uSunDir.y, 1e-4));
  float reach = max(${f(DECK.fieldEdgeKm)} - ${f(DECK.baseKm)} / sunTan, 0.0);
  float gainOn = dot(d.xz, safeNormalize2(skySun().xz)) - max(d.y, 0.0) / sunTan;
  // The lit air begins reach / gainOn from the eye, and no farther than the field's edge. Written as a choice so that
  // nothing is divided by nothing: once the sun is so low that reach is 0, a sight line turned from the sun (gainOn 0
  // or less) takes the field's edge, as it does for every reach above 0.
  float litFrom = gainOn * ${f(DECK.fieldEdgeKm)} > reach ? reach / gainOn : ${f(DECK.fieldEdgeKm)};
  vec3 past = (exp(-ext * min(way, litFrom)) - exp(-ext * way)) / max(whole, vec3(1e-4));
  vec3 clear = max(past, vec3(skyBreak(d)));
  // The rest of what the layer lets through has been thrown about inside the bands and comes down from all sides.
  even = (skyThrough() - through) * (1.0 - clear);
  return mix(vec3(through), vec3(1.0), clear);
}
// The clear air: one even layer, light scattered once in closed form, and the light scattered many times.
// lit: the share of the sun's light on the air under the layer's shade (1 where no cloud stands over it). The air and
// the haze under shadeTopKm are that part of each by its own scale height.
vec3 skyAirLit(vec3 d, vec3 lit, vec3 even, out vec3 lowLoss){
  float mv = skyAirMass(d.y), ms = skyAirMass(uSunDir.y);
  float mu = dot(d, skySun());
  float pr = 0.0596831 * (1.0 + mu * mu);
  float g = ${f(AIR.hazeForward)};
  float breath = 1.0 + ${f(AIR.glowBreath)} * sin(6.28318530718 * uLoop);
  float pm = 0.1193662 * ((1.0 - g * g) * (1.0 + mu * mu)) / ((2.0 + g * g) * safePow(1.0 + g * g - 2.0 * g * mu, 1.5)) * breath;
  // The line of sight crosses the haze by the haze's own shallow layer; the sun on this air is the held sun of
  // light(), which crossed the far low air first.
  float mvH = skyHazeMass(d.y);
  vec3 q = SKY_RAYLEIGH * (mv - ms) + uHaze * (mvH - ms);
  vec3 slab = exp(-(SKY_RAYLEIGH + uHaze * SKY_SUN_HAZE) * ms) * vec3(skySlabK(q.x), skySlabK(q.y), skySlabK(q.z));
  vec3 dark = 1.0 - lit;
  // Light that comes from all sides is thrown on evenly (1 / 4 pi), with no bright ring round the sun.
  float lowAir = ${f(1 - Math.exp(-DECK.shadeTopKm / (AIR.scaleHeightM / 1000)))}, lowHaze = ${f(1 - Math.exp(-DECK.shadeTopKm / AIR.hazeLayerKm))};
  vec3 once = (SKY_RAYLEIGH * mv * (pr * (1.0 - lowAir * dark) + 0.0795775 * lowAir * even) + uHaze * mvH * (pm * (1.0 - lowHaze * dark) + 0.0795775 * lowHaze * even)) * slab;
  // The haze lies low and throws the sun's light mostly forward: its once-scattered light is the low sun's glow on
  // the sun's side. lowLoss is what the fitted extra low air of light() takes from that glow where it is scattered
  // under AIR.lowSunTopKm; the caller takes the share of it that lies that low on its line of sight.
  lowLoss = skyOzone(mv, ms) * (uHaze * mvH * pm * (1.0 - lowHaze * dark) * slab) * (1.0 - skyLowSun());
  // The haze's own many-times light, seen as far as the line of sight is filled with haze (Q38).
  return skyOzone(mv, ms) * (once + skyMany(mv, mvH, ms) + uHazeOwn * (1.0 - exp(-uHaze * mvH)));
}
vec3 skyAir(vec3 d){
  vec3 loss;
  vec3 air = skyAirLit(d, vec3(1.0), vec3(0.0), loss);
  return air - loss * skyLowSeen(d.y);
}
// The sun where it meets the sky's own cloud.
vec3 skyBandSun(){ return uSunBand; }
// The bank: where the layer's cover is gathered. A slow field of three long waves laid in the sun's frame (their
// phases come from the kind's seed), steady in time; 1 inside the bank, 0 in the clear.
float skyBank(vec2 p){
  vec2 s = safeNormalize2(skySun().xz);
  float u = dot(p, s), v = dot(p, vec2(-s.y, s.x));
  float b = (${bankWaves.map((w) => `cos(${f(w.kv)} * v + ${f(w.ku)} * u + ${f(w.phase)})`).join(' + ')}) / ${f(bankWaves.length)};
  return smoothstep(${f(BANK.edge[0])}, ${f(BANK.edge[1])}, b);
}
// The masses' stuff at a place q (km, in the bands' frame), 0 to 1: soft bodies whose edges the fine noise tears.
// w: the bank's weight there. fine 0.5 leaves the tearing out (the reads toward the sun).
float skyMass(vec2 q, float w, float fine){
  float m = texture(uNoise, vec3(q.x / ${f(DECK.massAcrossKm)}, q.y / ${f(DECK.massAlongKm)}, 0.53)).r;
  float mf = m * ${f(1 - DECK.massRagged)} + fine * ${f(DECK.massRagged)};
  float me = 0.5 - (min(${f(massPeak)} * w, ${f(DECK.massCoverCap)}) - 0.5) * ${f(DECK.fieldSpread)};
  return smoothstep(me - ${f(DECK.massEdgeSoft)}, me + ${f(DECK.massEdgeSoft)}, mf) * smoothstep(0.0, 0.25, w);
}
// D261, the bank's bodies stand with height (METHOD part 4): how tall the body over this point of the ground is, as a
// share of bodyTallKm. A dome over the same field of masses, read on the bodies' own tile and torn by the fine field.
float skyBodyDome(float mf, float w){
  float me = 0.5 - (min(${f(massPeak)} * w, ${f(DECK.bodyCover)}) - 0.5) * ${f(DECK.fieldSpread)};
  return sqrt(clamp((mf - me) / ${f(DECK.bodyDome)}, 0.0, 1.0)) * smoothstep(0.0, 0.25, w);
}
// t: the fine field that tears it (0.5 for none).
float skyBodyTop(vec2 q, float w, float t){
  float m = texture(uNoise, vec3(q.x / ${f(DECK.bodyAcrossKm)}, q.y / ${f(DECK.bodyAlongKm)}, 0.53)).r;
  return skyBodyDome(m * ${f(1 - DECK.bodyRagged)} + t * ${f(DECK.bodyRagged)}, w);
}
// The same body a little way toward the sun, by the masses' field alone (one read).
float skyBodyTopPlain(vec2 q, float w){ return skyBodyTop(q, w, 0.5); }
// A streak's top over a point of the ground (km from overhead), as a share of streakTallKm: the streaks' own field,
// its long way along lie, its edge torn by the fine field (streakRagged). mean 1 reads the field's mean (the
// blurred copy, and the far streaks, too thin for the eye to part: they close into one even shade).
float skyStreakTop(vec2 p, vec2 lie, float fine, float mean){
  float m = texture(uNoise, vec3(dot(p, vec2(-lie.y, lie.x)) / ${f(DECK.streakBodyAcrossKm)}, dot(p, lie) / ${f(DECK.streakBodyAlongKm)}, 0.31)).r;
  return smoothstep(${f(DECK.streakBodyEdge[0])}, ${f(DECK.streakBodyEdge[1])}, mix(m * ${f(1 - DECK.streakRagged)} + fine * ${f(DECK.streakRagged)}, 0.5, mean));
}
// The sky's own cloud, laid once where the ray crosses the layer: thin bands, and in the bank soft thick masses
// whose depth toward the sun is read at two more places on the sun's slant way. Returns its colour and how much of
// the sky it hides. soft: 0 sharp, 1 for a blurred copy (the fine noise is left out).
vec4 skyCloud(vec3 d, vec3 air, float soft, out vec3 under, out vec3 shade){
  float y = max(d.y, 0.0);
  vec2 p = d.xz / (y + ${f(DECK.curve)}) * ${f(DECK.baseKm)}; // km from overhead, Earth's curve keeps it finite
  float dist = length(p);
  vec2 s = safeNormalize2(skySun().xz);
  vec2 along = vec2(s.x * ${f(Math.cos(band))} - s.y * ${f(Math.sin(band))}, s.x * ${f(Math.sin(band))} + s.y * ${f(Math.cos(band))});
  vec2 q = vec2(dot(p, vec2(-along.y, along.x)), dot(p, along));
  vec2 qs = vec2(dot(s, vec2(-along.y, along.x)), dot(s, along)); // one km toward the sun, in the bands' frame
  float n = texture(uNoise, vec3(q.x / ${f(DECK.tileAcrossKm)}, q.y / ${f(DECK.tileAlongKm)}, 0.31)).r;
  // A low sight line runs a long way through the layer (its thickness over the line's slope), so it averages away
  // every band shorter than that run and only the layer's long swells are left: toward the horizon the bands' field
  // goes over to the same field read farBandTimes as large. The streaks stay broad there, not hair lines.
  float farRun = 1.0 - exp(-${f(DECK.topKm - DECK.baseKm)} / (y + ${f(DECK.curve)}) / ${f(DECK.farBandRunKm)});
  n = mix(n, texture(uNoise, vec3(q.x / ${f(DECK.tileAcrossKm * DECK.farBandTimes)}, q.y / ${f(DECK.tileAlongKm * DECK.farBandLongTimes)}, 0.67)).r, farRun);
  float fine = texture(uNoise, vec3(q.x / ${f(DECK.fineTileKm)} + 0.5, q.y / ${f(DECK.fineTileKm * 3)}, uLoop)).g;
  float still = texture(uNoise, vec3(q.x / ${f(DECK.fineTileKm)} + 0.5, q.y / ${f(DECK.fineTileKm * 3)}, 0.77)).g;
  fine = mix(0.5, mix(still, fine, ${f(DECK.billowShare)}), (1.0 - soft) * (1.0 - farRun)); // the long run averages the fine wisps away too
  float field = n * ${f(1 - DECK.fineShare)} + fine * ${f(DECK.fineShare)};
  // The shower's cloud ends nearest on the sun's side: its rim is measured part round, part as a front toward the sun's bearing.
  vec2 front = vec2(s.x * ${f(Math.cos(frontTurn))} - s.y * ${f(Math.sin(frontTurn))}, s.x * ${f(Math.sin(frontTurn))} + s.y * ${f(Math.cos(frontTurn))});
  float toward = mix(dist, max(dot(p, front), 0.0), ${f(DECK.frontShare)});
  float thick = smoothstep(${f(DECK.rimKm)}, ${f(DECK.thickWithinKm)}, toward); // 1 in the shower's own cloud, 0 past its front
  // A deck that is shut all round (DECK_SHUT, uNightCloud.y) is the thick sheet everywhere: no front, no gap, no edge.
  float shut = uNightCloud.y;
  thick = max(thick, shut);
  // In the bank the bands keep their gaps; out of it the shower's cloud closes them into one even sheet.
  float w = skyBank(p);
  float cover = mix(mix(${f(bandOutside)}, ${f(bandCover)}, w), ${f(Math.min(1, DECK.cover * DECK.coverThick))}, max(thick * (1.0 - w), shut));
  float edge = 0.5 - (cover - 0.5) * ${f(DECK.fieldSpread)};
  float open = skyBreak(d);
  // The shower's field ends at fieldEdgeKm; the bank is the sky's own cloud and runs on to the horizon.
  // The field's edge is no circle round the eye (D205: a circle draws a level line across the sky): how far out it
  // lies changes with the bearing, by a slow steady field read round the compass.
  // It lies at fieldEdgeKm toward the sun, where the field is open (the west at the hour), and fieldEdgeAwayTimes as
  // far round the compass away from the sun, where the cloud runs on down to the horizon.
  // Under a kind's high sun's sheet (DECK_SHEET.highByKind, uDeckWhole: the share of that sheet) the bank's far feet
  // go out past the field's edge: the bank is the low sun's own cloud, and with the sun high its feet, seen edge on
  // under the raining sheet's colour, stood as a bluer strip 3 px tall on the sea's line under the lit far air
  // (MEASURED on 7377eea1, Desktop Now at 5:00 PM, rows 486 to 488 of 792: 76, 90, 114 under 105, 107, 117; across
  // the bow's foot at 6:00 and 7:00 PM). 0 at the kind's own hour and in every other kind: the sky there to the bit.
  float toSunCos = dot(safeNormalize2(p), s);
  float rim = dist * (1.0 + ${f(2 * DECK.fieldEdgeRag)} * (texture(uNoise, vec3(safeNormalize2(p) * ${f(DECK.fieldEdgeRagTurns)}, 0.53)).r - 0.5)) / mix(${f(DECK.fieldEdgeAwayTimes)}, 1.0, smoothstep(${f(DECK.fieldEdgeSunCos[0])}, ${f(DECK.fieldEdgeSunCos[1])}, toSunCos));
  float inside = (1.0 - open) * mix(1.0 - smoothstep(${f(DECK.fieldEdgeKm - DECK.fieldEdgeSoftKm)}, ${f(DECK.fieldEdgeKm)}, rim), 1.0, w * (1.0 - uDeckWhole));
  inside = max(inside, shut * (1.0 - open));
  float dens = smoothstep(edge - ${f(DECK.edgeSoft)}, edge + ${f(DECK.edgeSoft)}, field) * mix(${f(DECK.bandDensity)}, 1.0, thick) * inside;
  // D261: where the bodies stand (the sun's side, in the kind with the break) the layer's cloud is gathered into
  // them, so the bands between are thin there and the sky shows in the gaps (bodyGap).
  float bodies = uBreakShape.z;
  float sunSide = smoothstep(${f(DECK.bodySunCos[0])}, ${f(DECK.bodySunCos[1])}, toSunCos);
  float gap = 1.0 - ${f(DECK.bodyGap)} * bodies * sunSide * (1.0 - thick);
  dens *= gap;
  // The bank thins toward its edge: a body there is shallow, so it stands pale and lets the sky through.
  float mass = skyMass(q, w, fine) * inside * w;
  // Toward the low sun the bank stands as layered sheets, not heaped bodies (D220): the field is open on that side
  // (see the field's edge above), so the bodies thin out round the compass toward the sun's bearing.
  float massOpen = 1.0 - ${f(DECK.massSunOpen)} * smoothstep(${f(DECK.massSunCos[0])}, ${f(DECK.massSunCos[1])}, toSunCos) * (1.0 - smoothstep(${f(DECK.massSunCos[2])}, ${f(DECK.massSunCos[3])}, toSunCos));
  mass *= massOpen;
  thick *= 1.0 - open;
  float slant = min(1.0 / (y + ${f(DECK.curve)}), ${f(DECK.slantCap)});
  // A low sight line runs a long way through the bank's layer (its thickness times the slant) and crosses band and gap
  // alike, so what it meets tends to the bank's mean: the gaps close toward the horizon and the bars thin.
  float runShare = w * (1.0 - shut) * (1.0 - exp(-slant * ${f(DECK.topKm - DECK.baseKm)} / ${f(DECK.runCloseKm)}));
  dens = mix(dens, ${f(bandCover * DECK.bandDensity)} * inside * gap, runShare);
  // Among the bodies the layer's lower cloud lies in long streaks, their long way turned from the sun's bearing
  // (streakTurnDeg), so they run off into the distance across the sight line and stand slanted on the sky, never
  // level. A streak is denser cloud hanging under the lit sheet: it stands in its own shade (streakShade) against
  // the under sides the low sun lights between. The long run and the blurred copy read the field's mean.
  float gathered = bodies * sunSide;
  vec2 lie = vec2(s.x * ${f(Math.cos(streakTurn))} - s.y * ${f(Math.sin(streakTurn))}, s.x * ${f(Math.sin(streakTurn))} + s.y * ${f(Math.cos(streakTurn))});
  float streakField = texture(uNoise, vec3(dot(p, vec2(-lie.y, lie.x)) / ${f(DECK.streakAcrossKm)}, dot(p, lie) / ${f(DECK.streakAlongKm)}, 0.19)).r;
  float streak = gathered * inside * (1.0 - ${f(DECK.streakFarShut)} * farRun) * (1.0 - smoothstep(${f(DECK.streakUp[0])}, ${f(DECK.streakUp[1])}, y)) * smoothstep(${f(DECK.streakEdge[0])}, ${f(DECK.streakEdge[1])}, mix(0.5, streakField, 1.0 - soft));
  dens += ${f(DECK.streakDensity)} * streak;
  float streakLit = 1.0 - ${f(DECK.streakShade)} * streak;
  // Lit from the sun's side: the sun's light comes through thin cloud and is thrown on, most toward the eye that faces the sun.
  float mu = dot(d, skySun());
  float g = ${f(DECK.sunForward)};
  float fwd = (1.0 - g * g) / safePow(1.0 + g * g - 2.0 * g * mu, 1.5);
  float lit = exp(-dens * mix(${f(DECK.bandShut)}, 1.0, thick) * ${f(DECK.shutOut)}) * (1.0 - thick * ${f(DECK.thickShut)});
  float ms = skyAirMass(uSunDir.y);
  vec3 zen = skyAir(vec3(0.0, 1.0, 0.0));
  // The horizon's ring as the day's air gives it. By night the fills hold the night's own ground too (for the bodies
  // and the sea, air.ts): the sky's cloud does not take it here, since by night it is drawn by the night's ground and
  // what hides it (below), and a clear night's picture shows no cloud.
  vec3 ringDay = max(uHorizonLight - skyNightShare() * vec3(${nightRing.map(f).join(', ')}), vec3(0.0));
  under = skyOzone(1.0, ms) * skyMany(1.0, 1.0, ms) * ${f(DECK.underGain)} + zen * ${f(DECK.throughShare)} + ringDay * ${f(DECK.underShare)} + skyBandSun() * uDeckThrough;
  // The sun enters the field from its open edge: cloud at the edge stands in the sun, cloud overhead only in what
  // the layer between lets through.
  float inField = 1.0 - smoothstep(0.0, ${f(DECK.fieldEdgeKm)}, dist);
  float sunIn = safePow(skyThrough(), inField), sunBare = safePow(skyBare(), inField);
  // The sun where it meets the layer (its colour carries the fitted low sun reddening of light(), see AIR.lowSunAir).
  vec3 sunOn = skyBandSun();
  // What comes straight from the sun is thrown on toward the eye that faces it; what the layer has already thrown
  // about lights the cloud evenly.
  // A far band is seen edge on, through the bands before it: of the even light its lit face sends, the eye gets the
  // less the longer the sight line runs through the layer (farRun, D205).
  // The shower's sheet toward its rim stands in the light of the open horizon under the field's edge and of the open
  // sky past it (D205): none of it overhead, the whole share from underEdgeKm[1] out. The bands past the rim have the
  // open sky's light already; the rain's own light below keeps the plain underside. The field is open on the sun's
  // side (the west at the hour), so the share falls away round the compass from the sun's bearing (underEdgeSunCos).
  vec3 underEdge = (ringDay * ${f(DECK.underEdgeShare)} + zen * ${f(DECK.underEdgeSky)}) * (thick * smoothstep(${f(DECK.underEdgeKm[0])}, ${f(DECK.underEdgeKm[1])}, dist) * smoothstep(${f(DECK.underEdgeSunCos[0])}, ${f(DECK.underEdgeSunCos[1])}, toSunCos));
  // The low sun skims in under the layer from the open side and lights the under sides the eye looks up at (D220):
  // the sun at the layer's base, by the sine of its height (the under side lies level), on the sun's side of the
  // compass and not under the shower's own sheet.
  vec3 underSun = (sunOn * (${f(DECK.sunUnder)} * max(uSunDir.y, 0.0)) + zen * ${f(DECK.sunUnderSky)}) * (smoothstep(${f(DECK.sunUnderCos[0])}, ${f(DECK.sunUnderCos[1])}, toSunCos) * (1.0 - smoothstep(${f(DECK.sunUnderCos[2])}, ${f(DECK.sunUnderCos[3])}, toSunCos)) * smoothstep(${f(DECK.sunUnderUp[0])}, ${f(DECK.sunUnderUp[1])}, y) * (1.0 - thick));
  // In the kind with the break the bank's far under sides, low on the sun's own bearing, stand in the light that
  // has come in level under the layer: the sun as the eye has it, reddened once more by the low air it ran through
  // on the way (the seen sun over the sun at the layer's base). It dies away in under the layer, so the under sides
  // higher up (nearer the eye) keep a share of it only (skimHigh), and it lies near the sun's bearing (skimCos).
  vec3 skim = uSunSeen * uSunSeen / max(sunOn, vec3(1e-4));
  float skimAt = bodies * smoothstep(${f(DECK.skimCos[0])}, ${f(DECK.skimCos[1])}, toSunCos) * smoothstep(${f(DECK.skimUp[0])}, ${f(DECK.skimUp[1])}, y) * (1.0 - ${f(1 - DECK.skimHigh)} * smoothstep(${f(DECK.skimUp[2])}, ${f(DECK.skimUp[3])}, y)) * (1.0 - thick);
  underSun += (skim * ${f(DECK.skimLit)} + zen * ${f(DECK.skimSky)}) * skimAt;
  // By layout, where the break stands (LOW_GLOW underDown; 0 leaves it to the bit): the warm under side brought down.
  underSun *= 1.0 - uLowGlowHide.y;
  vec3 colBand = (underSun + sunOn * lit * (${f(DECK.sunEven)} * (1.0 - farRun * ${f(DECK.farLitShut)}) * sunIn + ${f(DECK.sunPeak)} * 0.0795775 * fwd * sunBare) + under * mix(${f(DECK.bandUnder)}, 1.0, thick) + underEdge + zen * ${f(DECK.bandSkyShare)} * (1.0 - thick)) * streakLit + skim * (${f(DECK.streakWarm)} * streak * skimAt);
  // A mass is lit where little cloud stands between it and the sun: its own depth and two reads toward the sun.
  float a = skyMass(q + qs * ${f(DECK.probeKm[0])}, skyBank(p + s * ${f(DECK.probeKm[0])}), 0.5);
  float b = skyMass(q + qs * ${f(DECK.probeKm[1])}, skyBank(p + s * ${f(DECK.probeKm[1])}), 0.5);
  float toSun = ${f(DECK.massDepthPerKm)} * (mass * ${f(DECK.probeKm[0] * 0.5)} + a * ${f(DECK.probeKm[1] * 0.5)} + b * ${f(DECK.probeKm[1] * 0.5)});
  float litMass = exp(-${f(DECK.massShut)} * toSun);
  vec3 colMass = underSun + sunOn * litMass * (${f(DECK.massLit)} * sunIn + ${f(DECK.sunPeak)} * 0.0795775 * fwd * sunBare) + under * ${f(DECK.massUnder)} + zen * ${f(DECK.bandSkyShare * DECK.massSky)};
  // The masses hang under the bands and hide them.
  float hideMass = 1.0 - exp(-mass * ${f(DECK.massDepth)} * slant);
  float hideBand = 1.0 - exp(-dens * ${f(DECK.depth)} * slant);
  // D261: the bodies with height. The sight line climbs through the bodies' layer in bodySteps even steps of height;
  // at the height h over the base it stands over the ground point p x (base + h) / base, and it is inside a body
  // where the body's top there is over h (soft over bodySoftKm, so no step shows as a level bar). The steps are met
  // from the base up, the nearest first.
  // The bodies stand on the sun's side of the sky (bodySunCos: the cover falls away round the compass from the sun's
  // bearing), in the bank and from bodyRingKm out, and only in a kind whose break in the cloud is authored
  // (uBreakShape.z): every other kind keeps the flat masses as they were.
  vec3 bodyCol = vec3(0.0);
  float bodyClear = 1.0;
  // The streaks stand with their own height (METHOD part 4): low bodies streakTallKm over the layer's base, long
  // along lie. A low sight line climbs through them first (they hang lowest, so they are met before the bodies), at
  // streakSteps heights, and stands inside a streak where its top there is over that height (soft over
  // streakSoftKm). A streak is in its own shade: the light under the layer, the open sky's and the horizon's, and on its under
  // side a share of the level red light (streakWarm), so it is mauve, not slate.
  // Past streakFarKm a streak is too thin for the eye to part from its neighbours: the field reads its mean there,
  // and the far streaks stand as one even shade (streakFarShare of their depth), deeper the longer the sight line
  // runs in their layer, so deepest on the sea's edge (the pictures' darker rose band on the line).
  float sk0 = max(1.0, ${f(DECK.streakNearKm[0])} / max(dist, 1e-3));
  float sk1 = ${f(1 + DECK.streakTallKm / DECK.baseKm)};
  if (bodies > 0.0 && sk1 > sk0) {
    float dks = (sk1 - sk0) * ${f(1 / DECK.streakSteps)};
    float run = 1.0 / (y + ${f(DECK.curve)}); // the whole slant way: the far shade deepens down to the sea's edge
    // The level red light reaches a streak's under side from the sea's edge up (no opening over the horizon as on
    // the sheet: a streak hangs under it), and dies away in under the layer as there.
    float skimSide = bodies * smoothstep(${f(DECK.skimCos[0])}, ${f(DECK.skimCos[1])}, toSunCos) * (1.0 - ${f(1 - DECK.skimHigh)} * smoothstep(${f(DECK.skimUp[2])}, ${f(DECK.skimUp[3])}, y)) * (1.0 - thick);
    vec3 cs = under * ${f(DECK.streakUnder)} + zen * ${f(DECK.streakSky)} + ringDay * ${f(DECK.streakGlow)} + skim * (${f(DECK.streakBodyWarm)} * skimSide);
    cs -= zen * (${f(DECK.streakSky * LOW_GLOW.underDownSky)} * uLowGlowHide.y); // the same hand on its share of the sky (underDownSky)
    for (int j = 0; j < ${DECK.streakSteps}; j++) {
      float k = sk0 + dks * (float(j) + 0.5);
      float at = dist * k;
      float farAt = smoothstep(${f(DECK.streakFarKm[0])}, ${f(DECK.streakFarKm[1])}, at);
      float below = ${f(DECK.streakTallKm)} * skyStreakTop(p * k, lie, fine, max(soft, farAt)) - (k - 1.0) * ${f(DECK.baseKm)};
      float ds = clamp(below / ${f(DECK.streakSoftKm)}, 0.0, 1.0) * gathered * (1.0 - open) * smoothstep(${f(DECK.streakNearKm[0])}, ${f(DECK.streakNearKm[1])}, at) * mix(1.0, ${f(DECK.streakFarShare)}, farAt);
      float as = 1.0 - exp(-ds * ${f(DECK.streakPerKm * DECK.baseKm)} * dks * run);
      bodyCol += bodyClear * as * cs;
      bodyClear *= 1.0 - as;
    }
  }
  // The sight line is in the bodies' layer from the ground distance dist (at the base) to dist x (1 + tall / base)
  // (at their tops), and the bodies stand between bodyNearKm[0] and bodyFarKm[1] of the eye: the march runs over the
  // part of the line that is in both, so its steps are short on the ground where a low line runs far.
  float k0 = max(1.0, ${f(DECK.bodyNearKm[0])} / max(dist, 1e-3));
  float k1 = min(${f(1 + DECK.bodyTallKm / DECK.baseKm)}, ${f(DECK.bodyFarKm[1])} / max(dist, 1e-3));
  if (bodies > 0.0 && k1 > k0) {
    float dk = (k1 - k0) * ${f(1 / DECK.bodySteps)};
    // Of a body's sunlit half the eye sees the share (1 - cos) / 2 of the bearing between the sun and the sight
    // line: none of it looking at the sun, all of it with the sun behind.
    float seeLit = 0.5 - 0.5 * toSunCos;
    // What stands toward the sun is read once, at the middle of the bodies' height.
    float kMid = 0.5 * (k0 + k1);
    float wMid = max(skyBank(p * kMid), ${f(DECK.bodyRing)} * smoothstep(${f(DECK.bodyRingKm[0])}, ${f(DECK.bodyRingKm[1])}, dist * kMid)) * sunSide;
    float sunTopAll = ${f(DECK.bodyTallKm)} * skyBodyTopPlain(q * kMid + qs * ${f(DECK.bodyProbeKm)}, wMid);
    // The fine field that tears the bodies' edges, read once at the same height; the long run averages it away.
    float tear = mix(0.5, texture(uNoise, vec3(q.x * kMid / ${f(DECK.fineTileKm)} + 0.5, q.y * kMid / ${f(DECK.fineTileKm * 3)}, 0.77)).g, 1.0 - farRun);
    for (int i = 0; i < ${DECK.bodySteps}; i++) {
      float k = k0 + dk * (float(i) + 0.5);
      float hKm = (k - 1.0) * ${f(DECK.baseKm)};
      float at = dist * k;
      float wi = max(skyBank(p * k), ${f(DECK.bodyRing)} * smoothstep(${f(DECK.bodyRingKm[0])}, ${f(DECK.bodyRingKm[1])}, dist * k)) * sunSide;
      float below = ${f(DECK.bodyTallKm)} * skyBodyTop(q * k, wi, tear) - hKm;
      float di = clamp(below / ${f(DECK.bodySoftKm)}, 0.0, 1.0) * (1.0 - open) * smoothstep(${f(DECK.bodyNearKm[0])}, ${f(DECK.bodyNearKm[1])}, at) * (1.0 - smoothstep(${f(DECK.bodyFarKm[0])}, ${f(DECK.bodyFarKm[1])}, at));
      float ai = 1.0 - exp(-di * ${f(DECK.bodyPerKm * DECK.baseKm)} * dk * slant);
      // The sun stands low, so its light comes in from the side: a body is in the sun where no body stands over this
      // height bodyProbeKm toward the sun. The eye sees that lit face by seeLit, and everywhere the thin edge under
      // the body's own top, which the light comes through (bodyRimKm). The other sides get bodyEven of it, falling
      // with the depth under the top, so a deep core and the base are dark.
      float sunTop = sunTopAll - hKm;
      float inSun = 1.0 - clamp(sunTop / ${f(DECK.bodySoftKm)}, 0.0, 1.0);
      float face = inSun * max(seeLit, exp(-max(below + hKm, 0.0) / ${f(DECK.bodyRimKm)}));
      vec3 ci = sunOn * (${f(DECK.bodyLit)} * sunIn * mix(${f(DECK.bodyEven)} * exp(-${f(DECK.bodyShutPerKm)} * max(below, 0.0)), 1.0, face)) + under * ${f(DECK.bodyUnder)} + zen * ${f(DECK.bodySky)} + ringDay * ${f(DECK.bodyGlow)};
      bodyCol += bodyClear * ai * ci;
      bodyClear *= 1.0 - ai;
    }
  }
  // Where a flat mass stood the layer is deep: with the bodies it sends no light of its own, and the bands under it
  // stand in its shade by bodyMassShade.
  // Where the bodies stand (the sun's side) the flat mass is gathered into them: a level sheet read where the low
  // sight line crosses it draws a level edge across the sky, so there its pattern reaches no pixel. What shades and
  // what hides is its mean cover (the bank's weight, no pattern) and the bodies' own depth along the sight line.
  float meanMass = min(${f(massPeak)} * w, ${f(DECK.massCoverCap)}) * smoothstep(0.0, 0.25, w) * inside * w * massOpen;
  float flatMass = mix(mass, meanMass, gathered);
  float bandShade = 1.0 - ${f(DECK.bodyMassShade)} * bodies * mix(1.0 - exp(-mass * ${f(DECK.massDepth)} * slant), meanMass * (1.0 - exp(-${f(DECK.massDepth)} * slant)), gathered);
  hideMass = mix(hideMass, 1.0 - bodyClear, bodies);
  colMass = mix(colMass, bodyCol / max(1.0 - bodyClear, 1e-4), bodies);
  float all = 1.0 - (1.0 - hideMass) * (1.0 - hideBand);
  // The low sun behind the cloud: the cloud throws its direct light on through itself toward the eye that faces the
  // sun (D108). Two things decide it: the angle between the sight line and the sun (a forward peak, DECK.throwForward,
  // so nothing far from the sun's bearing or overhead), and the cloud's depth along the sight line (depth x exp(-depth):
  // brightest where the cloud is thin to middling, dark where a body is thick).
  float gt = ${f(DECK.throwForward)};
  float pt = 0.0795775 * (1.0 - gt * gt) / safePow(1.0 + gt * gt - 2.0 * gt * mu, 1.5);
  // Drops throw nearly all their light forward, so what counts on the way through is the depth less that share.
  float deep = ((flatMass * ${f(DECK.massDepth)} + dens * ${f(DECK.depth)}) * slant - bodies * log(max(bodyClear, 1e-4))) * ${f(1 - DECK.dropAsymmetry)};
  // Only the bank's cloud stands between the eye and the low sun with the sun on its far side (w, the bank's weight):
  // the cloud overhead lies deep in the field, where the direct light does not reach.
  // Nothing comes through the shower's own thick cloud.
  vec3 through = sunOn * (${f(DECK.throwGain)} * pt * deep * exp(-deep) * w * (1.0 - thick));
  // The sky behind shows through thin cloud (D119): the drops throw nearly all they take forward, so of the sky's
  // light from behind the cloud only the depth less that share is lost on the way to the eye. The bank's cloud is
  // shallow and lets it through; the shower's sheet is deep and stays shut. What the cloud itself sends is unchanged.
  float seen = mix(all, 1.0 - exp(-deep), w * (1.0 - thick));
  seen = max(seen, hideMass * bodies); // a body hides by its own depth (D261)
  vec3 col = (colMass * hideMass + colBand * hideBand * (1.0 - hideMass) * bandShade + through * bandShade) / max(seen, 1e-4);
  // The sheet at twilight (DECK_SHEET.duskByKind): on every under side alike, the masses' too, and in the air under it.
  vec3 dusk = zen * uDeckDusk;
  dusk += uDeckLate;
  col += dusk;
  // The cloud thins out over the last horizonFade toward the horizon, so no kind's deck ends in a hard line there.
  // In the kind with the break the far streaks run on to the sea's edge and stand to it (horizonHold): without them
  // the last rows over the line showed the bright sky behind, a light strip that the sky's soft copy does not hold,
  // and the sea's first row, which is read from that copy, stood a step under the sky's last.
  float hide = seen * mix(smoothstep(0.0, ${f(DECK.horizonFade)}, d.y), 1.0, max(bodies * ${f(DECK.horizonHold)}, shut));
  // The air between the eye and the cloud. Its haze lies low (hazeLayerKm), so a far cloud is veiled sooner than the
  // whole air's depth would say. The near part of the way lies under the shower's cloud: in its shade and in its
  // rain, as far as the front on this bearing. That part gives the
  // underside's colour; only the part past it is sunlit air.
  float c = dot(safeNormalize2(d.xz), front);
  // A deck that is shut has no front: the whole way to its cloud lies under it.
  float nearKm = min(dist, mix(${f(DECK.shadeFrontKm)} / max(c, 0.01), dist, shut));
  vec3 ext = skyLowExt();
  vec3 tn = exp(-(ext + ${f(DECK.rainPerKm)}) * nearKm);
  vec3 tf = tn * exp(-ext * (dist - nearKm));
  shade = (1.0 - tn) / max(1.0 - tf, vec3(1e-4));
  // The rain under the cloud is lit by the many-times light and by a share of the light from the open horizon.
  vec3 veil = (under + dusk) * ${f(DECK.rainUnder)} + ringDay * ${f(DECK.rainShare)};
  // D261: toward the low sun the air between the eye and a body stands in that body's shade (the sun's ray and the
  // sight line run nearly the same way there), so it sends bodyShadeAir less of its light where a body is behind it.
  col = col * tf + veil * (1.0 - tn) + air * (tn - tf) * (1.0 - ${f(DECK.bodyShadeAir)} * hideMass * bodies * sunSide);
  // The sheet at sunset loses its blue (DECK_SHEET.grey): the sheet, its rain and the air under it, drawn to their own luminance.
  col = mix(col, vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), uDeckGrey);
  veil = mix(veil, vec3(dot(veil, vec3(0.2126, 0.7152, 0.0722))), uDeckGrey);
  // The sheet as it is seen (DECK_SHEET.seenByKind).
  under = veil * uDeckSeen;
  return vec4(col * uDeckSeen, hide);
}
// The low veil (D140): thin cloud and haze low toward the sun, past the shower's front. The sight line meets it
// rangeKm out, at the height its slope and the Earth's curve give. Returns the light it throws once forward per unit
// of what it takes (the sun x its lobe at the angle), and the share it takes of what passes through it.
vec4 skyLow(vec3 d){
  float y = max(d.y, 0.0);
  float h = ${f(LOW_VEIL.rangeKm)} * y / sqrt(max(1.0 - y * y, 1e-4)) + ${f((LOW_VEIL.rangeKm * LOW_VEIL.rangeKm) / (2 * (AIR.earthRadiusM / 1000)))};
  vec2 s = safeNormalize2(skySun().xz);
  vec2 c = vec2(s.x * ${f(Math.cos(lowTurn))} - s.y * ${f(Math.sin(lowTurn))}, s.x * ${f(Math.sin(lowTurn))} + s.y * ${f(Math.cos(lowTurn))});
  vec2 b = safeNormalize2(d.xz);
  float ang = safeAtan(c.x * b.y - c.y * b.x, dot(c, b)) * ${f(180 / Math.PI)}; // degrees from the veil's middle, along the horizon
  float foot = smoothstep(${f(LOW_VEIL.coreDeg + LOW_VEIL.rightSoftDeg)}, ${f(LOW_VEIL.coreDeg)}, ang) * smoothstep(${f(-LOW_VEIL.coreDeg - LOW_VEIL.leftFallDeg)}, ${f(-LOW_VEIL.coreDeg)}, ang);
  // Its top is uneven: the height of the top changes along the veil.
  float rag = texture(uNoise, vec3(ang * ${f((LOW_VEIL.rangeKm * Math.PI) / 180 / LOW_VEIL.ragTileKm)}, 0.37, 0.83)).r;
  float top = ${f(LOW_VEIL.topKm)} + ${f(2 * LOW_VEIL.topRagKm)} * (rag - 0.5);
  float body = smoothstep(top, top - ${f(LOW_VEIL.topSoftKm)}, h) * smoothstep(${f(LOW_VEIL.baseKm - LOW_VEIL.baseSoftKm)}, ${f(LOW_VEIL.baseKm)}, h);
  float mu = dot(d, skySun());
  float g = ${f(LOW_VEIL.forward)};
  float lobe = 0.0795775 * (1.0 - g * g) / safePow(1.0 + g * g - 2.0 * g * mu, 1.5);
  return vec4(skyBandSun() * lobe, (1.0 - exp(-${f(LOW_VEIL.depth)} * body * foot)) * uBreakShape.z);
}
// The low sun's colour in the open sky (LOW_SUN): a warm light all round the horizon and a bell of gold at the sun's
// own bearing, the red standing highest. uLowSun: the sun's bearing in degrees and the share. Itself it only adds; the air under it gives way at the sky's last line.
vec3 skyLowSunColour(vec3 d){
  float az = safeAtan(d.x, -d.z) * ${f(180 / Math.PI)} - uLowSun.x;
  az -= 360.0 * floor((az + 180.0) / 360.0);
  float el = safeAtan(max(d.y, 0.0), length(d.xz)) * ${f(180 / Math.PI)};
  vec3 bell = exp(-0.5 * (az * az / ${f(LOW_SUN.bellDeg[0] * LOW_SUN.bellDeg[0])} + el * el / vec3(${f(LOW_SUN.bellDeg[1] * LOW_SUN.bellDeg[1])}, ${f(LOW_SUN.bellDeg[2] * LOW_SUN.bellDeg[2])}, ${f(LOW_SUN.bellDeg[3] * LOW_SUN.bellDeg[3])})));
  return uLowSun.y * (vec3(${LOW_SUN.ring.map(f).join(', ')}) * exp(-el / ${f(LOW_SUN.ringUpDeg)}) + vec3(${LOW_SUN.bell.map(f).join(', ')}) * bell);
}
// The warm light in the middle of a kind's sky (SUN_GLOW): two bells round its place, a core and a wide one, each
// measured in degrees along the line and in height, taller than wide. It only adds.
vec3 skySunGlow(vec3 d){
  float az = (safeAtan(d.x, -d.z) - safeAtan(uSunGlowAt.x, -uSunGlowAt.z)) * ${f(180 / Math.PI)};
  az -= 360.0 * floor((az + 180.0) / 360.0); // the short way round
  float el = (safeAtan(d.y, length(d.xz)) - safeAtan(uSunGlowAt.y, length(uSunGlowAt.xz))) * ${f(180 / Math.PI)};
  vec2 q = vec2(az * az, el * el);
  if (uSunGlowNear.x > 0.0) {
    // The close view: the light's place is the stage's point it stands over at rest, seen from the nearer camera,
    // and its measures grow as the showcase does. Nothing of this is read at a rest.
    float rest = safeAtan(uSunGlowAt.y, length(uSunGlowAt.xz));
    float near = safeAtan(uSunGlowNear.z + uSunGlowNear.y * uSunGlowAt.y / max(length(uSunGlowAt.xz), 1e-4), 1.0);
    float grown = 1.0 + uSunGlowNear.x * (max(uSunGlowNear.y, 1.0) - 1.0);
    float eln = (safeAtan(d.y, length(d.xz)) - mix(rest, near, uSunGlowNear.x)) * ${f(180 / Math.PI)};
    q = vec2(az * az, eln * eln) / (grown * grown);
  }
  return uSunGlow * (vec3(${SUN_GLOW.core.map(f).join(', ')}) * exp(-dot(q, vec2(${f(1 / SUN_GLOW.coreDeg[0] ** 2)}, ${f(1 / SUN_GLOW.coreDeg[1] ** 2)}))) + exp(-dot(q, vec2(${f(1 / SUN_GLOW.wideDeg[0] ** 2)}, ${f(1 / SUN_GLOW.wideDeg[1] ** 2)}))));
}
// The low glow (D148): authored, a painted light of the approved pictures, given by layout. A band on the horizon
// that only adds; its colour is the sun where it meets the low cloud, after the low air on the way.
vec3 skyGlow(vec3 d){
  float az = safeAtan(d.x, -d.z) * ${f(180 / Math.PI)} - uLowGlow.x; // degrees from the glow, along the horizon
  float el = safeAtan(max(d.y, 0.0), length(d.xz)) * ${f(180 / Math.PI)};
  // One smooth fall up and to both sides, with no flat top and no end: the distance from the glow's foot in its own
  // two measures, to the power LOW_GLOW.fall.
  // Toward the left of its foot the fall along the horizon is longer by the layout's leftReach (uLowGlowHide.z).
  float reach = uLowGlow.y * mix(1.0, uLowGlowHide.z, step(az, 0.0));
  // Where the light is the longer to the left (leftReach over 1) its short right side thins out the slower the
  // farther: past endFrom of its reach the distance along the horizon counts by its root, so the light has no end one
  // can point at (D190). The measure is unbroken at the foot and at endFrom.
  float ra = abs(az) / max(reach, 1e-2);
  ra = mix(ra, sqrt(max(ra, 0.0)), step(0.0, az) * clamp((uLowGlowHide.z - 1.0) / ${f(Math.max(...Object.values(LOW_GLOW.byLayout).map((row) => row.leftReach - 1), 1e-3))}, 0.0, 1.0) * smoothstep(${f(LOW_GLOW.endFrom[0])}, ${f(LOW_GLOW.endFrom[1])}, ra));
  float r = length(vec2(ra, el / max(uLowGlow.z, 1e-2)));
  float body = exp(-0.5 * safePow(r, ${f(LOW_GLOW.fall)}));
  // A kind's glow with a light of its own (LOW_GLOW.ownByKind); 0, 0, 0 in every other kind.
  // Its form is a level streak (LOW_GLOW.ownLiftDeg, ownEnd): one height along its length over the line, a soft end;
  // round the same foot the wide part of the same light, a smooth bell (LOW_GLOW.wideDeg).
  // Toward its end it thins as it dims (LOW_GLOW.ownThin), so the end is a point that goes out and not the square end of a bar.
  float ownLeft = 1.0 - smoothstep(${f(LOW_GLOW.ownEnd[0])}, ${f(LOW_GLOW.ownEnd[1])}, abs(az) / max(uLowGlow.y, 1e-2));
  float ownStreak = exp(-0.5 * safePow(abs(el - ${f(LOW_GLOW.ownLiftDeg)}) / max(uLowGlow.z * mix(${f(LOW_GLOW.ownThin)}, 1.0, ownLeft), 1e-2), ${f(LOW_GLOW.ownFall)})) * ownLeft;
  vec3 bell = exp(-0.5 * (az * az / ${f(LOW_GLOW.wideDeg[0] * LOW_GLOW.wideDeg[0])} + el * el / vec3(${f(LOW_GLOW.wideDeg[1] * LOW_GLOW.wideDeg[1])}, ${f(LOW_GLOW.wideDeg[2] * LOW_GLOW.wideDeg[2])}, ${f(LOW_GLOW.wideDeg[3] * LOW_GLOW.wideDeg[3])})));
  return skyBandSun() * exp(-skyLowExt() * ${f(LOW_GLOW.farKm)}) * uLowGlowGain * (body * uBreakShape.z) + uLowGlowOwn * ownStreak + uLowGlowWide * bell;
}
// The whole sky on a line of sight but for the sun's disc: the shaded air, the cloud, the low veil and the authored
// low glow; in a, the cloud's cover. It is the one sky: the per ray sky draws it and the panorama stores it, so the
// sea, the glass and the rain are lit by the sky that is seen (D158). pass: what is left of a light behind it all.
// The under side of a deck that is shut all round, by night (DECK_SHUT): its light as a share of the even deck's.
// Low, the masses are met at their sides: the field is read on a chart of bearing by the logarithm of the height.
// Overhead the base is seen flat on and the field is read on the base. soft: the blurred copy reads the mean.
// The heap of a deck that is shut: the masses and the round puffs on them, at a point of the chart.
float skyDeckHeap(float az, float h, float swing){
  return ${f(DECK_SHUT.mass.share)} * texture(uNoise, vec3(az * ${f(DECK_SHUT.mass.turns / (2 * Math.PI))}, h * ${f(DECK_SHUT.mass.turns * DECK_SHUT.mass.tall / (2 * Math.PI))}, 0.17 + ${f(DECK_SHUT.swing.mass)} * swing)).r
    + ${f(DECK_SHUT.puff.share)} * (texture(uNoise, vec3(az * ${f(DECK_SHUT.puff.turns / (2 * Math.PI))}, h * ${f(DECK_SHUT.puff.turns * DECK_SHUT.puff.tall / (2 * Math.PI))}, 0.41 + ${f(DECK_SHUT.swing.mass)} * swing)).g - 0.5);
}
// The billow of a heaped deck on a sight line: near 0 in a hollow, 1 and over on a lit mass. thick: how far the line
// stands toward the thick side. form: 0, the storm's one core to one side; 1, the day sheets' two thick sides with
// an open middle (DECK_RELIEF.form).
// The day sheet's billow as the sheet last read it on this pixel's sight line (0 where a kind has no relief): the sharp
// sky's lit side reads it here, so the heap is worked once a pixel.
float skyDeckSeen = 0.0;
// A heavy deck's share on this pixel's sight line as the sheet last read it (1 over its under edge, 0 in the slot;
// 1 where a kind has none): the sharp sky lets the deck hang over the slot where type stands.
float skyDeckOver = 1.0;
float skyDeckBillow(vec3 up, float soft, float form, out float thick){
  float y = max(up.y, 0.0);
  // The day sheets' masses are smaller: their chart is read finer (DECK_RELIEF.form.finer, a whole number so the
  // bearing closes on itself).
  float finer = mix(1.0, ${f(DECK_RELIEF.form.finer)}, form);
  // A heavy deck's masses are the chart's own size (DECK_RELIEF heavy finer, a whole number too).
  if(form > 0.5 && uDeckHeavy.y > 0.0) finer = uDeckHeavy.y;
  float az = safeAtan(up.x, -up.z) * finer;
  float h = log(y + ${f(DECK_SHUT.chart.floor)}) * finer;
  // The stream that returns each loop (MOTION 2.3): no drift, the field's third coordinate swings once a loop.
  float turn = 6.28318530718 * uLoop;
  float heap = skyDeckHeap(az, h, sin(turn));
  float rise = skyDeckHeap(az, h + ${f(DECK_SHUT.under.step)}, sin(turn)) - heap;
  heap += ${f(DECK_SHUT.fine.share)} * (texture(uNoise, vec3(az * ${f(DECK_SHUT.fine.turns / (2 * Math.PI))}, h * ${f(DECK_SHUT.fine.turns * DECK_SHUT.fine.tall / (2 * Math.PI))}, 0.83 + ${f(DECK_SHUT.swing.fine)} * cos(turn))).r - 0.5);
  float over = smoothstep(${f(DECK_SHUT.overhead[0])}, ${f(DECK_SHUT.overhead[1])}, y);
  if(over > 0.0){
    vec2 p = up.xz / (y + ${f(DECK.curve)}) * ${f(DECK.baseKm / DECK_SHUT.reliefKm)};
    heap = mix(heap, texture(uNoise, vec3(p, 0.83 + ${f(DECK_SHUT.swing.mass)} * sin(turn))).r, over);
    rise *= 1.0 - over;
  }
  // The storm's own shape (DECK_SHUT.side): thin toward one side of the frame, its thick raining core toward the other.
  vec2 level = safeNormalize2(up.xz);
  float toCore = mix(dot(level, vec2(${f(Math.sin(DECK_SHUT.side.coreDeg * Math.PI / 180))}, ${f(-Math.cos(DECK_SHUT.side.coreDeg * Math.PI / 180))})), abs(level.x), form);
  thick = smoothstep(mix(${f(DECK_SHUT.side.across[0])}, ${f(DECK_RELIEF.form.across[0])}, form), mix(${f(DECK_SHUT.side.across[1])}, ${f(DECK_RELIEF.form.across[1])}, form), toCore);
  heap += mix(mix(${f(DECK_SHUT.side.heap[0])}, ${f(DECK_SHUT.side.heap[1])}, thick), mix(${f(DECK_RELIEF.form.heap[0])}, ${f(DECK_RELIEF.form.heap[1])}, thick), form) * (1.0 - soft);
  float billow = smoothstep(${f(DECK_SHUT.edge[0])}, ${f(DECK_SHUT.edge[1])}, mix(heap, 0.5, soft));
  // The under side is lit: a mass is brighter where the heap rises over it on the chart.
  billow = clamp(billow * (1.0 + ${f(DECK_SHUT.under.gain)} * rise * (1.0 - soft)), 0.0, ${f(DECK_SHUT.under.most)});
  billow *= mix(1.0, ${f(DECK_SHUT.core.share)}, smoothstep(${f(DECK_SHUT.core.from)}, ${f(DECK_SHUT.core.to)}, y));
  return mix(billow, 1.0, ${f(DECK_SHUT.veil.most)} * (1.0 - form) * (1.0 - smoothstep(0.0, ${f(DECK_SHUT.veil.top)}, y)));
}
vec3 skyDeckRelief(vec3 up, float soft){
  float thick;
  float billow = skyDeckBillow(up, soft, 0.0, thick);
  float low = exp(-max(up.y, 0.0) / ${f(DECK_SHUT.side.lowUp)});
  vec3 side = mix(mix(vec3(${DECK_SHUT.side.thinHigh.map(f).join(', ')}), vec3(${DECK_SHUT.side.thinLow.map(f).join(', ')}), low),
    mix(vec3(${DECK_SHUT.side.coreHigh.map(f).join(', ')}), vec3(${DECK_SHUT.side.coreLow.map(f).join(', ')}), low), thick);
  return mix(vec3(${DECK_SHUT.dark.map(f).join(', ')}), vec3(${DECK_SHUT.light.map(f).join(', ')}), billow) * side;
}
vec4 skyBody(vec3 up, float soft, out vec3 pass){
  vec3 even;
  vec3 direct = skyUnderLit(up, even);
  vec3 loss;
  vec3 whole = skyAirLit(up, direct, even, loss);
  vec3 under, shade;
  // The air in front of the cloud lies under the cloud's base: of it, the part under AIR.lowSunTopKm takes the loss.
  vec4 cloud = skyCloud(up, whole - loss * ${f(Math.min(1, AIR.lowSunTopKm / DECK.baseKm))}, soft, under, shade);
  // The open air is seen to its top: only the share scattered that low takes it.
  vec3 air = whole - loss * skyLowSeen(up.y);
  // Where no cloud hides it, the air itself is seen through the same shade and rain.
  air = mix(air, under, shade);
  vec3 sky = mix(air, cloud.rgb, cloud.a);
  // A day sheet's relief (DECK_RELIEF): the hollows' share and the masses' gain of the sheet as it is seen. Then the
  // pale band low over the line: a gain by channel, less toward the frame's right; 0 in a kind with none.
  if(uDeckRelief.y > 0.0){
    float thick;
    skyDeckSeen = skyDeckBillow(up, soft, 1.0, thick);
    sky *= mix(uDeckRelief.x, uDeckRelief.y, skyDeckSeen);
  }
  sky *= 1.0 + uDeckBand * exp(-max(up.y, 0.0) / max(uDeckRelief.z, 0.001)) * mix(1.0, uDeckLean, smoothstep(${f(DECK_RELIEF.leanAcross[0])}, ${f(DECK_RELIEF.leanAcross[1])}, up.x));
  // A heavy deck (DECK_RELIEF heavy): over its under edge the sheet keeps the deck's own share by channel, so the
  // band under it is a slot with an upper edge; the edge is where the height over the line and the frame's noise, read by bearing and height (heavyRag), sum to one, so it is ragged in lumps.
  // The deck's top (DECK_RELIEF.heavyTop): the share kept grows with the height by channel, so the deck does not fall to near black overhead.
  if(uDeckHeavy.x > 0.0){
    float round = safeAtan(up.x, -up.z);
    float rag = texture(uNoise, vec3(round * ${f(DECK_RELIEF.heavyRag.turns[0] / (2 * Math.PI))}, up.y * ${f(DECK_RELIEF.heavyRag.turns[0] * DECK_RELIEF.heavyRag.tall / (2 * Math.PI))}, 0.61)).r + ${f(DECK_RELIEF.heavyRag.fine)} * texture(uNoise, vec3(round * ${f(DECK_RELIEF.heavyRag.turns[1] / (2 * Math.PI))}, up.y * ${f(DECK_RELIEF.heavyRag.turns[1] * DECK_RELIEF.heavyRag.tall / (2 * Math.PI))}, 0.23)).g - ${f(0.5 * (1 + DECK_RELIEF.heavyRag.fine))};
    skyDeckOver = smoothstep(${f(DECK_RELIEF.heavyEdge[0])}, ${f(DECK_RELIEF.heavyEdge[1])}, up.y / uDeckHeavy.x + ${f(DECK_RELIEF.heavyRag.hang)} * rag);
    sky *= mix(vec3(1.0), uDeckTint * mix(vec3(1.0), vec3(${f(DECK_RELIEF.heavyTop.gain[0])}, ${f(DECK_RELIEF.heavyTop.gain[1])}, ${f(DECK_RELIEF.heavyTop.gain[2])}), smoothstep(${f(DECK_RELIEF.heavyTop.up[0])}, ${f(DECK_RELIEF.heavyTop.up[1])}, up.y)), skyDeckOver);
  }
  // A clear kind (uNightCloud.z 0) has no deck at any hour: its sky is the clear air alone, with none of the shower's
  // cloud, shade or rain on the sight line. Every other kind is the sky as it was, to the bit.
  // A kind of broken cloud (a share between) is seen through its gaps, which close toward the horizon (DECK_SHEET).
  if(uNightCloud.z < 1.0){
    float part = uNightCloud.z > 0.0 ? 1.0 - safePow(1.0 - uNightCloud.z, 1.0 / max(up.y, ${f(DECK_SHEET.slantLeast)})) : 0.0;
    sky = mix(skyAir(up) * mix(uClearDay, uClearDayLow, exp(-max(up.y, 0.0) / ${f(CLEAR_DAY.lowUp)})), sky, part); cloud.a *= part;
  }
  // The far wall of dust and of smoke and the low sun's air of a hot evening (DECK_WALL): the stretched field's soft
  // share between three gains by channel. After the clear branch, so that a clear kind's air can take it too.
  if(uWallLight.x > 0.0){
    vec2 q = vec2(up.x, max(up.y, 0.0)) * uWallGrain.xy;
    float wide = texture(uNoise, vec3(q, 0.31)).r;
    float t = clamp(uWallGrain.z * (mix(wide, texture(uNoise, vec3(q * ${f(DECK_WALL.fine[0])} + vec2(0.0, ${f(DECK_WALL.fine[2])} * wide), 0.53)).r, ${f(DECK_WALL.fine[1])}) - 0.5) + dot(uWallLean, vec3(up.x, max(up.y, 0.0), 1.0)), 0.0, 1.0);
    sky += uWallOwn;
    sky *= mix(mix(uWallDark, uWallMid, min(2.0 * t, 1.0)), uWallLight, max(2.0 * t - 1.0, 0.0));
  }
  // The clear day's far banks (DAY_HEAPS): heaps met at their sides, low over the line. Where a bank stands along the
  // line its tops reach their share of the height; a head is the field over a level that rises from the feet to the
  // tops. The unlit cloud takes the air's light round it, the heads the sun's white, the more the higher.
  if(uHeaps.x > 0.0 && up.y > 0.0 && up.y < ${f(Math.sin(((Math.max(DAY_HEAPS.at[0]![2] + DAY_HEAPS.at[0]![3], DAY_HEAPS.at[1]![2] + DAY_HEAPS.at[1]![3]) * 1.5) * Math.PI) / 180))}){
    float az = safeAtan(up.x, -up.z) * ${f(180 / Math.PI)}, el = safeAtan(up.y, length(up.xz)) * ${f(180 / Math.PI)};
    vec4 at = az < 0.0 ? vec4(${DAY_HEAPS.at[0]!.map(f).join(', ')}) : vec4(${DAY_HEAPS.at[1]!.map(f).join(', ')}) + vec4(uHeaps.z, uHeaps.z, 0.0, 0.0);
    float thin = 1.0 - smoothstep(at.x, at.x + ${f(DAY_HEAPS.endDeg)}, az) * (1.0 - smoothstep(at.y - ${f(DAY_HEAPS.endDeg)}, at.y, az));
    float h = (el / max(uHeaps.y, 1e-2) - at.z + (az < 0.0 ? ${f(DAY_HEAPS.sink)} * (az - at.x) : 0.0)) / at.w;
    vec4 field = texture(uNoise, vec3(az, el, 4.0) / ${f(DAY_HEAPS.tileDeg)});
    float over = mix(field.r, field.g, ${f(DAY_HEAPS.fine)}) - mix(${f(DAY_HEAPS.cut[0])}, ${f(DAY_HEAPS.cut[1])}, h) - ${f(DAY_HEAPS.steep)} * max(h - 1.0, 0.0) - ${f(DAY_HEAPS.thin)} * thin - ${f(DAY_HEAPS.foot)} * max(1.0 - h / ${f(DAY_HEAPS.footSoft)}, 0.0);
    float body = smoothstep(0.0, ${f(DAY_HEAPS.edge)}, over) * uHeaps.x;
    sky = mix(sky, sky * ${f(DAY_HEAPS.grey)} + uSunSeen * ${f(DAY_HEAPS.white)} * mix(${f(DAY_HEAPS.dim)}, 1.0, smoothstep(0.0, ${f(DAY_HEAPS.litUp)}, h) * smoothstep(0.0, ${f(DAY_HEAPS.litIn)}, over)), body);
  }
  // The low veil is thin: it adds the light it throws forward and lets the rest of what lay behind it through. Of
  // the sky on this line of sight, the share that comes from behind the veil is what the low air before it passes;
  // the air's own light on the way to it stays as it was.
  vec4 low = skyLow(up);
  vec3 far = exp(-skyLowExt() * ${f(LOW_VEIL.rangeKm)});
  pass = (1.0 - cloud.a) * (1.0 - far * low.a);
  // The glow stands LOW_GLOW.farKm off: only the cloud nearer than that lies before it. The layer's base is that
  // near on a sight line from about 2 degrees up (hideFromKm to farKm), so the cloud hides the glow over it and not
  // the strip at the horizon.
  float nearer = 1.0 - smoothstep(${f(LOW_GLOW.hideFromKm)}, ${f(LOW_GLOW.farKm)}, ${f(DECK.baseKm)} / (up.y + ${f(DECK.curve)}));
  // In the kind with the break the bank runs on past the sea's edge: over the last quarter degree its far feet close
  // into one shaded line, so the lowest sky darkens into the sea (the pictures' fall begins about 8 px over the
  // horizon's row at 2816 wide). seaEdgeUp: the sine of the height it reaches; seaEdgeShade: the share it takes.
  float foot = 1.0 - ${f(DECK.seaEdgeShade)} * uBreakShape.z * (1.0 - smoothstep(0.0, ${f(DECK.seaEdgeUp)}, up.y));
  // The night's own ground comes last and is 0 by day. What stands before it hides it and sends the ground's own
  // light in its place (the mean of the ground over the whole dome, which is what lights a cloud or a fog from all
  // round by night): the sky's cloud by its cover in a kind that has cloud (uNightCloud.x: none in a clear kind, whose
  // pictures show no cloud on the band), and the haze over a clear night's by its depth on the sight line
  // (the ground is fitted through the clear night's air, so only a thicker air draws a veil: the fog's).
  vec3 night = skyNight(up);
  vec3 around = skyNightShare() * vec3(${nightAround.map(f).join(', ')});
  vec3 relief = uNightCloud.y > 0.0 ? skyDeckRelief(up, soft) : vec3(1.0);
  night = mix(night, around * ${f(NIGHT.cloudLit)} * relief, cloud.a * uNightCloud.x);
  night = mix(night, around * ${f(NIGHT.fogLit)}, 1.0 - exp(-max(uHaze - vec3(${hazeDepth(AIR.visibilityKm).map(f).join(', ')}), vec3(0.0)) * skyHazeMass(up.y)));
  // The dusk (DUSK): the ground and what hides it take the blue hour's colour and stand brighter toward the horizon,
  // most on the sun's side, and the last of the sun's colour lies low over the place where the sun went down. Nothing of it
  // is worked while the dusk's share is 0, so the day and the deep night keep their values to the bit.
  if(uDusk > 0.0){
    float low = max(up.y, 0.0);
    float toward = dot(safeNormalize2(up.xz), safeNormalize2(skySun().xz));
    night *= mix(vec3(1.0), vec3(${DUSK.tint.map(f).join(', ')}), min(uDusk * ${f(1 / DUSK.most)}, 1.0)) * (1.0 + ${f(DUSK.low)} * exp(-low / ${f(DUSK.lowUp)}) * exp(-${f(DUSK.lowTight)} * (1.0 - toward)));
    night += uDusk * vec3(${DUSK.rose.map(f).join(', ')}) * exp(-low / ${f(DUSK.roseUp)}) * exp(-${f(DUSK.roseTight)} * (1.0 - toward));
  }
  // The northern lights stand behind the sky's cloud; the dark shore stands before everything (AURORA, SHORE).
  if(uAurora.x > 0.0) night += skyAurora(up) * (1.0 - cloud.a * uNightCloud.x);
  if(uAurora.y > 0.0){ float shore = skyShore(up); foot *= shore; night *= shore; }
  // Where the low sun's colour lies the air's own light is the less by LOW_SUN.takes of the colour's brightness.
  if(uLowSun.y > 0.0) sky *= 1.0 - ${f(LOW_SUN.takes)} * min(dot(skyLowSunColour(up), vec3(${LOW_SUN.luma.map(f).join(', ')})) * (1.0 - ${f(LOW_SUN.hid)} * cloud.a) / max(dot(sky, vec3(${LOW_SUN.luma.map(f).join(', ')})), 1e-5), 1.0);
  // LAB only (D1494 item 6): the low glow's streaks. Bands of cloud along the horizon stand before the glow: a field of
  // two sizes read by the bearing and the height in degrees, many times longer than tall. A band hides its share of the
  // glow and takes a share of the sky's own light; between bands the glow shows the more. 0, 0, 0: the sky to the bit.
  vec3 glowLab = skyGlow(up);
  float streakEl = up.y * ${f(180 / Math.PI)} + ${f(DECK_RELIEF.streakLab.grain[2])} * safeAtan(up.x, -up.z);
  float streakField = 0.65 * texture(uNoise, vec3(safeAtan(up.x, -up.z) * ${f(DECK_RELIEF.streakLab.grain[0])} + 0.13, streakEl * ${f(DECK_RELIEF.streakLab.grain[1])}, 0.37)).r + 0.35 * texture(uNoise, vec3(safeAtan(up.x, -up.z) * ${f(DECK_RELIEF.streakLab.grain[0] * 2.3)} + 0.4, streakEl * ${f(DECK_RELIEF.streakLab.grain[1] * 2.1)}, 0.81)).g;
  float streakOn = smoothstep(${f(DECK_RELIEF.streakLab.edge[0])}, ${f(DECK_RELIEF.streakLab.edge[1])}, streakField) * (1.0 - smoothstep(${f(DECK_RELIEF.streakLab.edge[2] * 0.5)}, ${f(DECK_RELIEF.streakLab.edge[2])}, streakEl));
  float glowSeen = clamp(max(glowLab.r, max(glowLab.g, glowLab.b)) / max(max(sky.r, max(sky.g, sky.b)), 1e-4), 0.0, 1.0);
  sky *= 1.0 - ${f(DECK_RELIEF.streakLab.on[2])} * streakOn * glowSeen;
  glowLab *= (1.0 - ${f(DECK_RELIEF.streakLab.on[0])} * streakOn) * (1.0 + ${f(DECK_RELIEF.streakLab.on[1])} * (1.0 - streakOn));
  return vec4((sky * (1.0 - far * low.a) + low.rgb * far * low.a + glowLab * (1.0 - uLowGlowHide.x * cloud.a * nearer) + (uLowSun.y > 0.0 ? skyLowSunColour(up) * (1.0 - ${f(LOW_SUN.hid)} * cloud.a) : vec3(0.0)) + (uSunGlow.x > 0.0 ? skySunGlow(up) * (1.0 - ${f(SUN_GLOW.hid)} * cloud.a) : vec3(0.0))) * foot + night, cloud.a);
}
// The curtains together, read from their own map (AURORA_MAP; panorama.ts draws it once a frame at its own size, so a
// pixel of the frame pays one read for them), through the whole air on the sight line.
vec3 skyAurora(vec3 up){
  float across = safeAtan(up.x, -up.z) / ${f((2 * AURORA_MAP.spanDeg * Math.PI) / 180)} + 0.5;
  if(across <= 0.0 || across >= 1.0) return vec3(0.0);
  return uAurora.x * texture(uAuroraMap, vec2(across, up.y)).rgb * exp(-(SKY_RAYLEIGH * skyAirMass(up.y) + uHaze * skyHazeMass(up.y)));
}
// How much of the sky's light the dark shore lets show (SHORE): all of it over the ridge, SHORE.keep of it under.
float skyShore(vec3 up){
  vec2 h = up.xz / sqrt(max(1.0 - up.y * up.y, 1e-4));
  float ridge = uAurora.y * mix(${f(SHORE.leastShare)}, 1.0, texture(uNoise, vec3(h * ${f(SHORE.turns)}, 0.5)).r);
  return mix(${f(SHORE.keep)}, 1.0, smoothstep(ridge * ${f(1 - SHORE.edgeShare)}, ridge, up.y));
}
uint skyStarHash(uint x){ x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float skyStarUnit(uint h){ return (float(h >> 8) + 0.5) / 16777216.0; }
vec3 skyStars(vec3 up){
  float across = sqrt(max(1.0 - up.y * up.y, 1e-4));
  vec2 g = vec2(safeAtan(up.x, -up.z), up.y) * ${f(STAR_CELLS)};
  vec2 c = floor(g);
  uint h = skyStarHash((uint(int(c.x) + 4096) * 8191u + uint(int(c.y) + 4096)) ^ ${STAR_SEED}u);
  float u1 = skyStarUnit(h); h = skyStarHash(h);
  float u2 = skyStarUnit(h); h = skyStarHash(h);
  float u3 = skyStarUnit(h); h = skyStarHash(h);
  float u4 = skyStarUnit(h); h = skyStarHash(h);
  float u5 = skyStarUnit(h); h = skyStarHash(h);
  float u6 = skyStarUnit(h);
  float light = min(${f(STARS.least)} * safePow(u3, ${f(-1 / STARS.slope)}), ${f(STARS.most)});
  // The twinkle (STARS.twinkle): a whole number of swings a loop, the star's own, more toward the horizon.
  float swings = min(floor(mix(${f(STARS.twinkle.perLoop[0])}, ${f(STARS.twinkle.perLoop[1] + 1)}, u5)), ${f(STARS.twinkle.perLoop[1])});
  light *= 1.0 + mix(${f(STARS.twinkle.swing[1])}, ${f(STARS.twinkle.swing[0])}, smoothstep(${f(Math.sin((STARS.twinkle.lowDeg * Math.PI) / 180))}, 1.0, up.y)) * sin(6.28318530718 * (swings * uSkySlow + u6));
  float big = clamp(log(light / ${f(STARS.least)}) / ${f(Math.log(STARS.most / STARS.least))}, 0.0, 1.0);
  float half_ = mix(${f((STARS.sideDeg[0] * Math.PI) / 360)}, ${f((STARS.sideDeg[1] * Math.PI) / 360)}, big);
  // Kept inside its cell by its own half side, in the cell's measure along each way.
  float reach = half_ * mix(1.0, ${f(STARS.halo.times)}, big);
  vec2 keep = min(vec2(reach * ${f(STAR_CELLS)}) / vec2(across, 1.0 / across), vec2(0.45));
  vec2 at = c + keep + vec2(u1, u2) * (1.0 - 2.0 * keep);
  vec2 off = (g - at) / ${f(STAR_CELLS)} * vec2(across, 1.0 / across);
  float m = length(off);
  float seen = 1.0 - smoothstep(half_ * ${f(1 - STARS.edge)}, half_, m);
  // The halo: a soft cool light round a bright star, 0 at its reach and nothing round a faint one.
  float halo = max(1.0 - m / reach, 0.0);
  halo = halo * halo * ${f(STARS.halo.share)} * big;
  vec3 cool = vec3(${STARS.cool.map(f).join(', ')});
  vec3 own = mix(mix(cool, vec3(${STARS.warm.map(f).join(', ')}), u4 * u4 * u4), vec3(1.0), big * big);
  return (own * seen + cool * halo) * light;
}
// The Milky Way (MILKY), a first form: a band of light in the stars' chart, clumped by the noise, with a dark lane
// of dust down its middle and a finer field of the stars' own in it (the stars' chart read MILKY.dust.finer times
// finer, so its stars are as many times smaller). s lies across the band and l along it, in radians.
vec3 skyMilky(vec3 up){
  float turn = safeAtan(up.x, -up.z);
  vec2 p = vec2(turn - ${f((MILKY.bearingDeg * Math.PI) / 180)}, up.y - ${f(Math.sin((MILKY.heightDeg * Math.PI) / 180))});
  float s = p.x * ${f(Math.cos((MILKY.leanDeg * Math.PI) / 180))} + p.y * ${f(Math.sin((MILKY.leanDeg * Math.PI) / 180))};
  float l = p.y * ${f(Math.cos((MILKY.leanDeg * Math.PI) / 180))} - p.x * ${f(Math.sin((MILKY.leanDeg * Math.PI) / 180))};
  float n = texture(uNoise, vec3(s * ${f(MILKY.turns)}, l * ${f(MILKY.turns)}, 0.41)).r;
  float w = texture(uNoise, vec3(l * ${f(MILKY.lane.turns)}, s * ${f(MILKY.lane.turns)}, 0.73)).r;
  float a = s / ${f((MILKY.halfDeg * Math.PI) / 180)} + (n - 0.5) * ${f(MILKY.warp)};
  float glow = exp(-a * a);
  float b = (a - ${f(MILKY.lane.at)} + (w - 0.5) * ${f(MILKY.lane.warp)}) / ${f(MILKY.lane.half)};
  float lane = exp(-b * b);
  float mass = mix(${f(MILKY.floor)}, 1.0, smoothstep(0.25, 0.75, n)) * (1.0 - ${f(MILKY.lane.dark)} * lane * smoothstep(0.3, 0.6, w));
  vec3 own = mix(vec3(${MILKY.cool.map(f).join(', ')}), vec3(${MILKY.warm.map(f).join(', ')}), ${f(MILKY.warmShare)} * exp(-b * b * 0.2));
  float high = min(up.y * ${f(MILKY.dust.finer)}, 0.99);
  float wide = sqrt(1.0 - high * high);
  vec3 dust = skyStars(vec3(sin(turn * ${f(MILKY.dust.finer)}) * wide, high, -cos(turn * ${f(MILKY.dust.finer)}) * wide));
  return glow * (own * mass * ${f(MILKY.light)} + dust * ${f(MILKY.dust.gain)});
}
// stars: 1 in the sharp sky's own draw, 0 for every mirror and every blurred copy.
vec3 skyBlendWith(vec3 d, float soft, float stars){
  d = skyTurn(d);
  vec3 up = vec3(d.x, max(d.y, 0.0), d.z);
  vec3 pass;
  skyBreakSeen = 1.0 - stars;
  vec4 body = skyBody(up, soft, pass);
  float mu = max(dot(d, skySun()), 0.0);
  vec3 disc = uSunSeen * ${f(AIR.discGain)} * smoothstep(${f(AIR.discCos[0])}, ${f(AIR.discCos[1])}, mu) * (1.0 - soft);
  vec3 col = body.rgb + disc * pass;
  // The stars stand behind everything: 0 while the night's share is 0, hidden by the sky's cloud as the night's
  // ground is, and by the haze over a clear night's on the sight line, as the ground's own veil is (their light is
  // fitted through the clear night's air: the approved Clear Night keeps its count down to the horizon).
  float night = skyNightOwn() * stars;
  if(uAurora.y > 0.0) night *= step(uAurora.y, up.y); // no star under the dark shore's highest top
  if(night > 0.0 && d.y > 0.0){
    col += night * skyStars(up) * (1.0 - body.a * uNightCloud.x) * exp(-max(uHaze - vec3(${hazeDepth(AIR.visibilityKm).map(f).join(', ')}), vec3(0.0)) * skyHazeMass(up.y));
    if(uAurora.z > 0.0) col += night * uAurora.z * skyMilky(up) * (1.0 - body.a * uNightCloud.x) * exp(-max(uHaze - vec3(${hazeDepth(AIR.visibilityKm).map(f).join(', ')}), vec3(0.0)) * skyHazeMass(up.y));
  }
  return col;
}
vec3 skyBlend(vec3 d, float soft){ return skyBlendWith(d, soft, 0.0); }
vec3 skyColor(vec3 d){ return skyBlend(d, 0.0); }
// The night's broken cloud's pieces (NIGHT_BROKEN): the finer field at a place q, a turn round the horizon and a
// height in km. It moves a little way through its depth and back in a loop, so a piece keeps its place and its
// edges and inner shading change and come home with the loop (MOTION 2.3: billows, no drift).
float skyNightPiece(vec2 q){ return texture(uNoise, vec3(q.x * ${f(NIGHT_BROKEN.round[1])}, q.y / ${f(NIGHT_BROKEN.tallKm[1])}, 0.5 + ${f(NIGHT_BROKEN.swell)} * sin(6.28318530718 * uLoop))).g; }
// The sharp sky as the eye sees it: the far draw's own, with the stars. Where type stands on a bright kind it gives up
// the soft shade's share of its own light, in its own colour (SCREENS 8), block by block as far as the block's limit
// asks and no further; with no depth it is the sky to the bit.
// A day sheet in the sharp sky (DECK_RELIEF lit; the lead's ruling of 8:55 PM MT, Dec 6, 2026): its masses are lit
// where no type stands and keep the sheet's own level where it does, and the field ends over the band's height
// where no type stands. stands: the blocks' own nearness at this pixel, from the shade's chunk; 0 with no blocks.
// It is the blocks alone, with no keep-out in it (fault 174): a block that lies on the sculpture's box still counts
// as standing type, so the lit masses and the open band end by the blocks' own soft falls and not on the box's sides.
// A kind with no band works none of it and is the sky as it was, to the bit.
vec3 skySharp(vec3 d){
  vec3 col = skyBlendWith(d, 0.0, 1.0);
  // The windy day's high cloud (CIRRUS): streaks of ice cloud in one thin layer far over the deck's, met once where
  // the sight line crosses it; q is that place in km across and along the high wind, bowed a little by a slow field.
  // The deck's own streak field, read narrow and long, says where a streak stands; the fibres' field combs it along
  // its length and billows over the loop. Thin ice adds the sun's light and hides little of the air behind it.
  // It is the sharp sky's alone, as the stars are: no mirror, no blurred copy and no light reads it. Where type
  // stands there is none of it, by the blocks' own soft falls and the switch's column, as a day sheet's lit masses
  // (SCREENS 8, legibility over any sky: the calm zones first); asked only on a streak in a frame with a block, so
  // the close view, which has no type, keeps every streak.
  if(uCirrus > 0.0 && d.y > 0.0){
    vec3 up = skyTurn(d);
    vec2 q = mat2(${f(Math.cos(CIRRUS.lieDeg * Math.PI / 180))}, ${f(Math.sin(CIRRUS.lieDeg * Math.PI / 180))}, ${f(Math.sin(CIRRUS.lieDeg * Math.PI / 180))}, ${f(-Math.cos(CIRRUS.lieDeg * Math.PI / 180))}) * up.xz * ${f(CIRRUS.highKm)} / (up.y + ${f(Math.sqrt(CIRRUS.highKm / (2 * AURORA.earthKm)))});
    q.x += (texture(uNoise, vec3(q / ${f(CIRRUS.bend[0])}, 0.5)).r - 0.5) * ${f(CIRRUS.bend[1])};
    float fibre = texture(uNoise, vec3(q / vec2(${CIRRUS.fibre.map(f).join(', ')}), uLoop)).g;
    float wisp = skyStreakTop(q * vec2(${f(CIRRUS.acrossTimes)}, ${f(CIRRUS.alongTimes)}), vec2(0.0, 1.0), fibre * ${f(CIRRUS.thin)}, ${f(CIRRUS.soft)}) * (1.0 - smoothstep(${f(CIRRUS.side[0])}, ${f(CIRRUS.side[1])}, q.x / (length(q) + 1e-3))) * smoothstep(${f(CIRRUS.lowUp[0])}, ${f(CIRRUS.lowUp[1])}, up.y);
    if(wisp > 0.0 && uSoftShadeBlockCount > 0){
      vec2 p = ${FRAME_AT};
      float stands = 0.0;
      ${STANDS_BLOCKS}
      ${STANDS_SWITCH}
      wisp *= 1.0 - stands;
    }
    col += uSunSeen * (${f(CIRRUS.white)} * uCirrus * wisp * mix(${f(CIRRUS.fibreLeast)}, 1.0, fibre));
  }
  // The night's broken cloud (NIGHT_BROKEN): small cloud low and far off, seen from the side. q is a place in it: a
  // turn round the horizon and a height in km over the eye at the cloud's distance, the round earth counted. The
  // slow field says where the cloud gathers and stands still: over its level it adds to a piece, so a gathering
  // closes into one mass, and under it it takes from it, so the sky between stays clear. The band comes in over its
  // base and goes out under its top. A piece hides the stars and the night's ground by its own share, the night's
  // own share bringing it in, and sends its pale light in their place,
  // more from its upper side, where it thins toward the height and the moon behind the eye lights it, and less from
  // a gathering's deep middle. The sharp sky's alone, as the stars are.
  if(uNightBroken > 0.0 && d.y > 0.0){
    vec3 up = skyTurn(d);
    float level = max(length(up.xz), 0.01);
    vec2 q = vec2(safeAtan(up.x, -up.z) / 6.28318530718, up.y / level * ${f(NIGHT_BROKEN.farKm)} + ${f((NIGHT_BROKEN.farKm * NIGHT_BROKEN.farKm) / (2 * AURORA.earthKm))});
    float piece = skyNightPiece(q);
    float deep = piece + ${f(NIGHT_BROKEN.gather)} * (texture(uNoise, vec3(q.x * ${f(NIGHT_BROKEN.round[0])} + ${f(NIGHT_BROKEN.at[0])}, q.y / ${f(NIGHT_BROKEN.tallKm[0])} + ${f(NIGHT_BROKEN.at[1])}, 0.5)).r - ${f(NIGHT_BROKEN.gatherFrom)});
    // Toward its base and its top the band takes from the pieces' own field (NIGHT_BROKEN.edge), so a piece there is
    // smaller and stands apart and the band ends in pieces, not on a level line above and below.
    float band = smoothstep(${f(NIGHT_BROKEN.baseKm[0])}, ${f(NIGHT_BROKEN.baseKm[1])}, q.y) * (1.0 - smoothstep(${f(NIGHT_BROKEN.topKm[0])}, ${f(NIGHT_BROKEN.topKm[1])}, q.y));
    float shred = smoothstep(${f(NIGHT_BROKEN.fine[0])}, ${f(NIGHT_BROKEN.fine[1])}, deep - ${f(NIGHT_BROKEN.edge)} * (1.0 - band)) * clamp(band * ${f(NIGHT_BROKEN.edgeWhole)}, 0.0, 1.0);
    col = mix(col, vec3(${NIGHT_BROKEN.lit.map(f).join(', ')}) * mix(${f(NIGHT_BROKEN.dim)}, ${f(1 + NIGHT_BROKEN.rim)}, clamp((piece - skyNightPiece(q + vec2(0.0, ${f(NIGHT_BROKEN.stepKm)}))) * ${f(NIGHT_BROKEN.gain)} + 0.5, 0.0, 1.0)) * (1.0 - ${f(NIGHT_BROKEN.thick)} * smoothstep(${f(NIGHT_BROKEN.fine[1])}, ${f(NIGHT_BROKEN.core)}, deep)), shred * uNightBroken * skyNightOwn());
  }
  // LAB only (D1516): Ice's one broad pale bank, the sharp sky's alone as the high streaks are. One soft heap along a
  // slanted line by the bearing and the height, its edge moved by the slow field and its body thinned by a field of two
  // sizes, longer than tall; in it the sheet stands at its masses' level everywhere (no hollows, so no puffs), lifted
  // by channel. Where type stands there is less of it, by the blocks' own soft falls and the switch's column.
  if(uDeckTop.x + uDeckTop.y + uDeckTop.z > 0.0 && d.y > 0.0){
    vec3 up = skyTurn(d);
    float bankU = safeAtan(up.x, -up.z) - ${f(DECK_RELIEF.bankLab.at[0])};
    float bankV = up.y - ${f(DECK_RELIEF.bankLab.at[1])} - ${f(DECK_RELIEF.bankLab.at[2])} * bankU;
    float bankRag = texture(uNoise, vec3(bankU * 0.9 + 0.31, bankV * 2.5 + 0.17, 0.61)).r - 0.5;
    float bankGrain = 0.65 * texture(uNoise, vec3(bankU * ${f(DECK_RELIEF.bankLab.grain[0])} + 0.5, bankV * ${f(DECK_RELIEF.bankLab.grain[1])}, 0.23)).g + 0.35 * texture(uNoise, vec3(bankU * ${f(DECK_RELIEF.bankLab.grain[0] * 2.7)} + 0.2, bankV * ${f(DECK_RELIEF.bankLab.grain[1] * 2.3)}, 0.71)).r;
    float bankDeep = (bankV + ${f(DECK_RELIEF.bankLab.size[2] * 2)} * bankRag) / ${f(Math.max(DECK_RELIEF.bankLab.size[1], 1e-3))};
    float bankLong = bankU / ${f(Math.max(DECK_RELIEF.bankLab.size[0], 1e-3))};
    float bankOn = exp(-(bankLong * bankLong + bankDeep * bankDeep)) * mix(${f(DECK_RELIEF.bankLab.grain[2])}, 1.0, smoothstep(0.3, 0.7, bankGrain));
    if(bankOn > 0.002 && uSoftShadeBlockCount > 0){
      vec2 p = ${FRAME_AT};
      float stands = 0.0;
      ${STANDS_BLOCKS}
      ${STANDS_SWITCH}
      bankOn *= 1.0 - ${f(DECK_RELIEF.bankLab.keep)} * stands;
    }
    vec3 bankBare = col / max(mix(uDeckRelief.x, uDeckRelief.y, skyDeckSeen), 1e-3);
    col = mix(col, bankBare * mix(uDeckRelief.x, uDeckRelief.y, ${f(DECK_RELIEF.evenLab[1])}), ${f(DECK_RELIEF.evenLab[0])});
    col = mix(col, bankBare * uDeckRelief.y * (1.0 + uDeckTop), clamp(bankOn, 0.0, 1.0));
  }
  float open = 0.0;
  if(uDeckRelief.z > 0.0){
    vec2 p = ${FRAME_AT};
    // The blocks are asked only where their answer can reach the pixel: in a frame with a shade, under a lit mass
    // or inside the band's height. Elsewhere both terms below are the same with any answer, so none is worked;
    // with no block in the frame the walk is not entered at all.
    float stands = 0.0;
    if(uSoftShadeDepth > 0.0 && ((uDeckLit > 1.0 && skyDeckSeen > 0.0) || d.y < uDeckRelief.z || skyDeckOver < 1.0)){
      ${STANDS_BLOCKS}
      // A stand-in for the switch's own block, named as one: its words are no shade block, so the column from the
      // showcase's box up to the frame's top is taken as standing type in a frame with a shade.
      ${STANDS_SWITCH}
    }
    if(uDeckLit > 1.0) col *= 1.0 + (uDeckLit - 1.0) * skyDeckSeen * (1.0 - stands);
    // Under a heavy deck (DECK_RELIEF heavy) the sharp sky has two things of its own, as a day sheet's lit masses are
    // its own. Where type stands the slot is shut: the band is taken off and the deck's own share hangs over the
    // slot (on the open slot the judge of the type read eight words under 3 to 1 on Desktop, MEASURED Dec 11,
    // 2026). Where no type stands the slot's light stands right across the line (the row's slot share at the right
    // in place of the band's lean); the panorama, the sea's mirror and the glass keep the band as every sheet has
    // it, so the sea under the type is no brighter (with the slot's whole light in the one sky the iPhone's switch
    // read "Map" 2.22 to 1 where it read 3.57, MEASURED).
    if(uDeckHeavy.x > 0.0){
      vec3 fall = uDeckBand * exp(-max(d.y, 0.0) / max(uDeckRelief.z, 0.001));
      float across = smoothstep(${f(DECK_RELIEF.leanAcross[0])}, ${f(DECK_RELIEF.leanAcross[1])}, skyTurn(d).x);
      vec3 band = 1.0 + fall * mix(1.0, uDeckLean, across);
      vec3 shut = mix(uDeckTint, vec3(1.0), skyDeckOver) / band;
      vec3 wide = (1.0 + fall * mix(1.0, uDeckHeavy.z, across)) / band;
      // A block of a small share (the readings' tiles) shuts the slot whole: the type's share counts from heavyHold.
      col *= mix(wide, shut, smoothstep(0.0, ${f(DECK_RELIEF.heavyHold)}, stands));
    }
    open = (1.0 - smoothstep(0.0, uDeckRelief.z, d.y)) * (1.0 - stands);
  }
  vec3 bare = col;
  ${shadeSceneLine('col')}
  return mix(col, bare, open);
}
`;

// The northern lights' map (AURORA_MAP): the curtains alone, before their strength and the air on the sight line,
// for every bearing they can stand at and every height. Across is the bearing from north, up is the sine of the
// height, as in the panorama. The program's body; panorama.ts sets the guarded maths before it.
export const AURORA_CURTAINS = /* glsl */ `
uniform float uLoop;
uniform sampler3D uNoise;
varying vec2 vUv;
// One curtain of the northern lights (AURORA): an upright sheet on a line north of the eye (away km due north,
// lean km further for each km east), bent along its length. h: the level direction of the sight line; rise: its
// rise over its run; north: the cosine of its bearing. The place where the sight line meets the sheet is found by
// three steps toward it; the height there, over a round earth, gives the colour: nothing under the lower edge, the
// green from it up and brightest at it, the purple top above where the length has one.
vec3 skyCurtain(vec2 h, float rise, float north, float away, float lean, float fi, float topShare){
  float den = north - lean * h.x;
  if(den < 0.05) return vec3(0.0);
  float turn = 6.28318530718 * uLoop, t = away / den, x = h.x * t;
  for(int k = 0; k < 3; k++){
    t = (away + ${f(AURORA.bendKm)} * sin(x / ${f(AURORA.bendOverKm)} + fi * 1.7) + ${f(AURORA.foldKm)} * sin(6.28318530718 * x / ${f(AURORA.rayTileKm)} + fi * 2.9 - turn)) / den;
    x = h.x * t;
  }
  float above = t * rise + t * t / ${f(2 * AURORA.earthKm)} - ${f(AURORA.baseKm)};
  if(above < ${f(-(AURORA.liftKm + AURORA.ragKm) / 2)}) return vec3(0.0); // under the lowest the lower edge can stand: nothing, and nothing read
  vec2 lump = texture(uNoise, vec3(x / ${f(AURORA.patchTileKm)} + fi * 0.37, fi * 0.21 + 0.1, 0.3)).rg;
  float fine = texture(uNoise, vec3(x / ${f(AURORA.fineTileKm)} - uLoop + fi * 0.83, fi * 0.29 + 0.2, 0.1)).g;
  float ray = mix(texture(uNoise, vec3(x / ${f(AURORA.rayTileKm)} - uLoop + fi * 0.61, fi * 0.43 + 0.5, 0.7)).r, fine, ${f(AURORA.fineShare)});
  above -= ${f(AURORA.liftKm)} * (lump.g - 0.5) + ${f(AURORA.ragKm)} * (fine - 0.5);
  float lit = smoothstep(${f(AURORA.patch[0])}, ${f(AURORA.patch[1])}, lump.r) * mix(${f(AURORA.rayLeast)}, 1.0, smoothstep(0.3, 0.7, ray));
  float high = max(above, 0.0);
  float green = smoothstep(0.0, ${f(AURORA.edgeKm)}, above) * (exp(-high / (${f(AURORA.greenKm)} * (0.5 + ray))) + ${f(AURORA.edgeGain)} * exp(-high / ${f(AURORA.edgeGlowKm)}));
  float top = smoothstep(${f(AURORA.topKm[0])}, ${f(AURORA.topKm[1])}, above) * exp(-max(above - ${f(AURORA.topKm[1])}, 0.0) / ${f(AURORA.topKm[2])}) * smoothstep(${f(AURORA.topPatch[0])}, ${f(AURORA.topPatch[1])}, lump.g) * (0.5 + ray);
  return lit * (${v3(AURORA.green)} * green + ${v3(AURORA.top)} * (top * topShare)) * min(1.0 / den, ${f(AURORA.slantMost)}) * smoothstep(0.05, 0.3, den);
}
void main(){
  float y = clamp(vUv.y, 0.0, 1.0), run = sqrt(max(1.0 - y * y, 1e-4)), b = (vUv.x - 0.5) * ${f((2 * AURORA_MAP.spanDeg * Math.PI) / 180)};
  vec2 h = vec2(sin(b), -cos(b));
  vec3 sum = vec3(0.0);
${AURORA.farKm.map((km, i) => `  sum += skyCurtain(h, y / run, -h.y, ${f(km)}, ${f(AURORA.leanBy[i])}, ${f(i)}, ${f(AURORA.topShare[i])});`).join('\n')}
  gl_FragColor = vec4(sum, 1.0);
}`;
