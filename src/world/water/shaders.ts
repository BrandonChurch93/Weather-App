// The sea with the sky above it in one full-frame pass, the rings stamped into a slope texture, the crowns.
import { GUARD } from '../shared/glsl';
import { ENV } from '../light/env';
import { FAR_GLSL } from './far';
import { SLOT } from '../weather/shaders';
import { CROWN, HOLLOW, RINGS, WATER } from './settings';
import { f } from './num';
import { DECK } from '../sky/constants';
import { GLOW_ROAD_GLSL } from './glowRoad';
import { shadeSceneLine } from '../shared/shade';
import { ICE_PLATE_COLOUR_GLSL, ICE_PLATE_EDGE_GLSL, ICE_PLATE_SLOPE_GLSL } from './ice';
import { PANS_COLOUR_GLSL, PANS_LIST_GLSL, PANS_SLOPE_GLSL } from './pans';
import { SLUSH_COLOUR_GLSL, SLUSH_PADS_GLSL } from './slush';
import { STORM_COLOUR_GLSL, STORM_SLOPE_GLSL } from './storm';
import { PAW_GLSL } from './paw';
import { BEAD_RING_GLSL } from './bead';
import { RAIN_FIELD_GLSL } from './field';
import { STRAY_RINGS_GLSL, STRAY_RINGS_UNIFORMS_GLSL } from './strays';
import { SHORE_GLSL, SHORE_UNIFORMS_GLSL } from './shore';
import { TUBE_COLOUR_GLSL, TUBE_UNIFORMS_GLSL } from './tube';

/** The tiling slope texture of the open sea: the sum of the waves of both sets, a set to each pair of channels. */
export function seaTileFrag(per: number): string { return /* glsl */ `
#define NS ${per}
${GUARD}
varying vec2 vUv;
uniform vec4 uSeaA[NS], uSeaB[NS]; // whole turns across the tile in x and z, the slope, whole turns in the loop
uniform float uSeaPhA[NS], uSeaPhB[NS]; uniform float uSeaLoop;
uniform float uSeaCalm; // the long set's slope times this: 1, or the swell's share under reduced motion (see settings, reduced)
void main(){
  vec2 a = vec2(0.0), b = vec2(0.0);
  for(int i = 0; i < NS; i++){
    a += safeNormalize2(uSeaA[i].xy) * uSeaA[i].z * sin(6.28318530718 * (dot(uSeaA[i].xy, vUv) - uSeaA[i].w * uSeaLoop) + uSeaPhA[i]);
    b += safeNormalize2(uSeaB[i].xy) * uSeaB[i].z * sin(6.28318530718 * (dot(uSeaB[i].xy, vUv) - uSeaB[i].w * uSeaLoop) + uSeaPhB[i]);
  }
  gl_FragColor = vec4(a * uSeaCalm, b) * ${f(WATER.tileGain, 2)} + 0.5;
}`; }

export function backgroundFrag(levels: number, footTaps: readonly number[] = WATER.footTaps.desktop, hueBy: number = WATER.steepCam.hueBy.desktop): string { return /* glsl */ `
#define NL ${levels}
#define TAPS ${WATER.columnTaps}
#define FOOTA ${footTaps[0]}
#define FOOTB ${footTaps[1]}
${GUARD}${ENV}
varying vec2 vUv;
uniform vec2 uRes; uniform vec3 uCam; uniform vec3 uCamPos; uniform float uPix; uniform mat4 uInvProj, uCamWorld;
uniform sampler2D uRings, uMirror, uSea; uniform vec3 uRingRect;
uniform sampler2D uFeetRings; uniform vec3 uFeetRect; // the feet's own field and its square, side 0 with none (./feet.ts)
uniform vec4 uBeadRing; // the ring where Humidity's bead lands (./bead.ts): x, z, age in real seconds, strength
uniform vec4 uRainField; // the rings that leave the rain's field (./field.ts): the half width and half depth of the place they leave, m, their strength, their turn
${STRAY_RINGS_UNIFORMS_GLSL}
${SHORE_UNIFORMS_GLSL}uniform sampler2D uMirrorDepth; uniform vec2 uMirrorNearFar; // the mirror's depth, 0 near to 1 far and 1 where nothing is drawn; the mirrored camera's near and far, m
uniform vec4 uTile;        // one over each set's tile side, then each set's texel on the water, m
uniform float uLostA[NL], uLostB[NL]; // the mean square slope each set has lost at each level of the texture
uniform float uSeaCalm;    // the long set's slope is times this in the tile (see settings, reduced), so what it lost is times its square
uniform vec4 uPlates[${WATER.platesMost}]; // each plate as a disc on the water: x, z, radius, and its top's height over the water, m (0: no plate there now)
uniform float uPlateHere[${WATER.platesMost}]; // how far each plate is here as a body, 0 to 1 (./stand.ts, plateShares): the dark close under it goes by it (the family's foreign line, Dec 12, 2026)
uniform vec2 uChop;        // the drawn slope's gain for this layout: the long set's, the fine set's
uniform vec4 uSteepCam;    // the relief the light under a steep camera reads, for this layout: the long set's gain, the fine set's, the crossed read's, and how many times shorter the crossed read's waves are
uniform vec4 uSteepLight;  // that light for this layout: the sun's gain, the sky's, then the cosine and sine of the crossed read's turn
uniform vec3 uHorizonWarm; // the row's red over blue (as an angle) where its share begins and is whole, and its share's part where it is cool
uniform float uStreak;      // how much of its light a crown's image keeps: 0 where the frame has no rain (see settings, streak)
uniform float uHollowMost;  // the most the hollows under landings may darken the water (see settings, HOLLOW)
uniform float uCrest;      // the share of a face's turn across the view that shows as a turn along it (see settings, crestAcross)
uniform vec3 uHorizonRow;  // how far under the horizon its own row reaches, in the ray's height, its share there, and the height it is read at, this layout's
uniform float uSkySpan;    // half the span of height the sky given back is read over, in the sine of the height, this layout's
uniform vec2 uSteep;       // the cosine from which the sky's share falls toward the frame's foot and the cosine over which it falls to 1 / e, this layout's
uniform vec3 uDeepFar;     // the deep colour's lift by the sky's own share, by kind and layout: nothing at the frame's foot (see ./sunny.ts, RAINBOW_SEA)
uniform float uSkyLow;     // the share of the mirrored ray's height the sky is read at with the camera come close (see settings, skyLow)
uniform vec2 uCloseChop;   // the two sets' gains with the camera close (see settings, closeChop)
uniform float uHorizonSoft; // the join's depth under the horizon, a share of the frame's height (see settings, horizonSoft)
uniform vec3 uFarLift; // the night's dark band under the line: the rise now, whole to and none by, shares of the frame's height under the line (see settings, farLift)
uniform vec4 uFarPatch; // the far sea's broad patches: their axes on the water, along the wind (x, z) and across it (x, z), each over its tile's length (see settings, farPatch)
uniform float uHorizonCurve; // the power of the join's depth before its smoothstep, this layout's (see settings, horizonCurve)
uniform vec4 uSwell; uniform vec2 uSwellAt; // the swell with the camera close: times longer, gain, its turn's cosine and sine; its offset, m (see settings, closeSwell)
uniform float uStorm;      // the storm's share of this frame's sea by kind: 0 for every kind but a storm's (see ./storm.ts)
uniform float uMud;   // the mud's share of this frame's sea by kind (./storm.ts, mud): 0 for every kind but dust
uniform vec2 uSwellClose; // the storm's swell with the camera close, by kind: the times it is read longer, the times its slope is steeper (./storm.ts, closeLongerBy, closeSteepBy)
uniform vec4 uStormLook;   // the storm kind's own look: its body's light times its share (rgb) and its foam's share times its share (a)
${TUBE_UNIFORMS_GLSL}#define TILE_GAIN_T ${f(WATER.tileGain, 2)}
uniform float uCloseCrest; // crestAcross with the camera close (see settings, closeCrest)
uniform float uPlateSoft;  // the share of the long waves alone in the push of a plate's tight image (see settings, plateImageSoft)
uniform vec3 uPlateDim;    // the share of its light a plate's tight image keeps, and the brightest channel from which and by which a glint keeps the whole (see settings, plateImageDim, plateImageGlint)
uniform float uCloseSoft;  // the footprint's softening with the camera close (see settings, closeSoft)
uniform vec3 uClose;       // the camera's stand from the axis on this layout's screen, metres, and the nearness (1 less the camera's distance over it) where the close read begins and is whole
uniform float uSteepShape; // the shape of that fall: 0 falls from its first cosine at once, 1 holds the sky first and then falls faster (see settings, steepShape)
uniform vec4 uBoltFoot;   // the bolt's foot on the water: its x and z, the glare's reach, m, and 1 while the channel is lit (0: none; see settings, boltFoot)
uniform vec3 uPans;      // the pans of ice on the water: the x and z of the sculpture's place and how far the sculpture is here (0: none; see ./pans.ts)
uniform vec4 uSlush;     // the pads of slush on the water: the x and z of the fall's middle, the fall's width, m, and how far the fall is here (0: none; see ./slush.ts)
uniform vec4 uIcePlate;  // the plate of ice on the water: its x and z, its radius, m, and how far it is here (0: none; see ./ice.ts)
uniform vec4 uBowFoot;    // the bow's foot on the water: its x, the bow's plane z, the band's width, m, and its strength there (0: none; see settings, bowFoot)
uniform float uOwnTall;   // the share by which a plate's own column is held to the stand's height, this layout's (see settings, columnOwn.tall)
uniform float uSkyAcross; // the half width the sky given back is read softly over across the bearing, in turns of the panorama (see settings, curtainsImage.across); 0 under every kind but the curtains'
uniform vec2 uPaw;         // the cat's paw of a gust: where its middle stands across the frame and its share; the share is 0 with no gust (see ./paw.ts)
uniform float uSwellLow; // the share of the night's level streaks on the sea's colour (see settings, nightSwell); 0 under a kind not named
uniform float uSkyLift;   // how much higher the sky given back is read, in the sine of the height, this layout's (see settings, skyLift)
uniform float uFootBy;    // this layout's share of the footprint's softening (see settings, footSoftBy)
uniform float uTapFold;   // row 340: how far this layout's reads along the view are folded onto two reads' places, 0 at rest (../pipeline.ts)
uniform float uColumnDim;  // how much of a standing thing's light its column keeps, this layout's
uniform float uTight;      // 1 where the standing things' images are tight images cut by the waves (Tonight's hours; ./stand.ts, standTight), 0 where they are columns: the sea as it was
uniform vec3 uTightFoot;   // x: the share by which, y and z: the band of the frame's height (0 at the foot) over which; before, a float: the share by which a detail page's tight image is quiet under the interface's rows at the frame's foot (see settings, tightFoot; ./stand.ts, standFoot)
uniform float uTightMost;  // Week: the most light a channel of the pillars' tight image holds (0: no ceiling, the sea as it was; see settings, tightFoot.weekMost)
uniform vec2 uMirrorGrid;  // how much higher the mirror is read than the frame's own place, a share of the frame's height, and the smallest of the mirror's copies whose texels are held on the scene (see settings, mirrorGridShare)
uniform vec2 uRow;         // the row where the plates meet the water, 0 to 1 up the frame; the widest plate's radius, m
uniform vec4 uSlabEdge;    // the slab's near edge on the water: its level normal toward the eye (x, z), where the edge lies along it, m, and the height of the slab's top over the water, m
uniform float uSlab;       // how far the storm's slab is here, 0 to 1 (./stand.ts, standSlab; see settings, slabFoot): 0 on every frame without it
uniform vec4 uStand;       // the plates' depth, the sculpture's depth, the blend's share before and behind the plates
// How far the mirrored picture moves for one turn of the mirrored ray, at the depth tz from the eye (see settings).
float standShare(float tz){
  float near = clamp((uStand.x - tz) / max(uStand.x, 1e-4), 0.0, 1.0);
  float mid = clamp((uStand.y - tz) / max(uStand.y, 1e-4), 0.0, 1.0);
  float s = mix(near, mid, smoothstep(uStand.x * (1.0 - uStand.z), uStand.x * (1.0 + uStand.w), tz));
  return mix(s, 1.0, smoothstep(uStand.y * (1.0 - uStand.z), uStand.y * (1.0 + uStand.z), tz));
}
float lostAt(float lost[NL], float lod){
  int i = int(floor(lod)); int j = i + 1 < NL ? i + 1 : NL - 1;
  return mix(lost[i], lost[j], fract(lod));
}
${PANS_LIST_GLSL}${SLUSH_PADS_GLSL}${ICE_PLATE_EDGE_GLSL}void main(){
  // The pixel's ray from the camera's own matrices: any pitch and yaw, the horizon wherever it falls.
  vec4 eye = uInvProj * vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
  vec3 d = safeNormalize(mat3(uCamWorld) * (eye.xyz / eye.w));
  vec3 col;
  if(d.y >= 0.0){ col = skySharp(d); }
  else {
    float t = -uCamPos.y / min(d.y, -1e-5);
    vec3 p = uCamPos + d * t;
    float foot = t * uPix / max(-d.y, 1e-4);
    // The camera come close (see settings, closeNear): 0 on every layout's own screen.
    float close = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));
    float footK = mix(${f(WATER.footSoft, 2)} * uFootBy, uCloseSoft, close); // see settings, closeSoft
    // The wind's waves, from the tiling slope texture at its two scales. A wave leaves the drawn slope as the
    // pixel's footprint nears its length (the texture's smaller copies); what leaves is the mean square slope lost.
    float top = float(NL - 1);
    float lodA = clamp(log2(max(foot * footK / uTile.z, 1.0)), 0.0, top);
    float lodB = clamp(log2(max(foot * footK / uTile.w, 1.0)), 0.0, top);
    // A pixel's footprint on the water is long along the view and one pixel across it. Each set's slope is the mean
    // of its reads along the view over the footprint's length (FOOTA for the long set, FOOTB for the fine), each
    // from the level whose texel is the step between two reads, so a wave is softened along the view alone and its
    // short crests keep their ends (see settings, footTaps). With one read it is the read at the footprint's level.
    vec2 along = safeNormalize2(d.xz); float reach = foot * footK;
    float tapA = clamp(log2(max(reach / float(FOOTA) / uTile.z, 1.0)), 0.0, top);
    float tapB = clamp(log2(max(reach / float(FOOTB) / uTile.w, 1.0)), 0.0, top);
    vec2 slA = vec2(0.0), slB = vec2(0.0);
#if FOOTA > 2
    // Row 340: in a change of size to or from a layout of two reads, this layout's reads fold in pairs onto
    // the two reads' places and level by uTapFold (0 at rest, 1 where the layout's word turns), so both sides of the
    // turn read the sea the same way. At rest uTapFold is 0 and every place and level is the layout's own.
    tapA = mix(tapA, clamp(log2(max(reach / 2.0 / uTile.z, 1.0)), 0.0, top), uTapFold);
    for(int j = 0; j < FOOTA; j++) slA += textureLod(uSea, (p.xz + along * (mix((float(j) + 0.5) / float(FOOTA) - 0.5, (float(j * 2 / FOOTA) + 0.5) / 2.0 - 0.5, uTapFold) * reach)) * uTile.x, tapA).rg - 0.5;
#else
    for(int j = 0; j < FOOTA; j++) slA += textureLod(uSea, (p.xz + along * (((float(j) + 0.5) / float(FOOTA) - 0.5) * reach)) * uTile.x, tapA).rg - 0.5;
#endif
    // The fine set's inner and outer reads stand to either side of the line (see settings, footAcross). With two
    // reads both sides are 0, so the old read stands there and such a layout pays nothing for it.
#if FOOTB > 2
    vec2 zig = vec2(-along.y, along.x) * (uTile.w * exp2(tapB) * ${f(WATER.footAcross, 2)}) * (1.0 - uTapFold); // row 340: the reads to either side of the line come onto it as the reads fold
    tapB = mix(tapB, clamp(log2(max(reach / 2.0 / uTile.w, 1.0)), 0.0, top), uTapFold);
    for(int j = 0; j < FOOTB; j++) slB += textureLod(uSea, (p.xz + along * (mix((float(j) + 0.5) / float(FOOTB) - 0.5, (float(j * 2 / FOOTB) + 0.5) / 2.0 - 0.5, uTapFold) * reach) + zig * (abs(float(j) - 0.5 * float(FOOTB - 1)) - 0.25 * float(FOOTB))) * uTile.y, tapB).ba - 0.5;
#else
    for(int j = 0; j < FOOTB; j++) slB += textureLod(uSea, (p.xz + along * (((float(j) + 0.5) / float(FOOTB) - 0.5) * reach)) * uTile.y, tapB).ba - 0.5;
#endif
    vec2 chop = mix(uChop, uCloseChop, close); // see settings, closeChop
    vec2 sl = (slA * (chop.x / float(FOOTA)) + slB * (chop.y / float(FOOTB))) / ${f(WATER.tileGain, 2)};
    // D227, the short crests (see settings, crestAcross): a face turned across the view shows as one turned away
    // from the eye by uCrest of that turn. The wind's waves alone: the rings stay round. The side of the turn is
    // the waves' own, the sign of uCrest (crestSide, ../pipeline.ts), one for the whole screen: never the sun's (the fan).
    vec2 acrossV = vec2(-along.y, along.x);
    // The swell with the camera close (see settings, closeSwell): the long set read once more, uSwell.x times
    // longer, turned by its own angle and moved by its own offset so its crests are not the long set's, by the same
    // nearness. On a screen it is not read.
    if(close > 0.0){
      mat2 turn = mat2(uSwell.z, uSwell.w, -uSwell.w, uSwell.z);
      float lodS = clamp(log2(max(reach / float(FOOTA) / max(uTile.z * uSwell.x, 1e-6), 1.0)), 0.0, top);
      vec2 slS = vec2(0.0);
      for(int j = 0; j < FOOTA; j++) slS += textureLod(uSea, (turn * (p.xz + along * (((float(j) + 0.5) / float(FOOTA) - 0.5) * reach)) + uSwellAt) * (uTile.x / max(uSwell.x, 1e-4)), lodS).rg - 0.5;
      sl += (slS * turn) * (close * uSwell.y / float(FOOTA) / ${f(WATER.tileGain, 2)});
    }
    // The sea seen from high up (see settings, high): the long set read once more, turned, longer and moved, so the
    // tile's repeat does not stand as a grid. Nothing read with the camera low.
    float high = 0.0, turnsH = 0.0; // the storm's swell reads them too (./storm.ts)
    if(uCamPos.y > ${f(WATER.high.fromM, 3)}){
      high = smoothstep(${f(WATER.high.fromM, 3)}, ${f(WATER.high.byM, 3)}, uCamPos.y);
      mat2 turnH = mat2(${f(Math.cos((WATER.high.turnDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.high.turnDeg * Math.PI) / 180), 5)}, ${f(-Math.sin((WATER.high.turnDeg * Math.PI) / 180), 5)}, ${f(Math.cos((WATER.high.turnDeg * Math.PI) / 180), 5)});
      float lodH = clamp(log2(max(reach / float(FOOTA) / (uTile.z * ${f(WATER.high.timesLonger, 3)}), 1.0)), 0.0, top);
      vec2 slH = vec2(0.0);
      for(int j = 0; j < FOOTA; j++) slH += textureLod(uSea, (turnH * (p.xz + along * (((float(j) + 0.5) / float(FOOTA) - 0.5) * reach)) + vec2(${f(WATER.high.offsetM[0], 3)}, ${f(WATER.high.offsetM[1], 3)})) * (uTile.x / ${f(WATER.high.timesLonger, 3)}), lodH).rg - 0.5;
      turnsH = smoothstep(${f(0.5 - WATER.high.soft, 3)}, ${f(0.5 + WATER.high.soft, 3)}, textureLod(uNoise, vec3(dot(p.xz, uFarPatch.xy) * ${f(WATER.farPatch.tileM[0] / WATER.high.patchM, 3)} - ${f(WATER.farPatch.turns, 1)} * uLoop, dot(p.xz, uFarPatch.zw) * ${f(WATER.farPatch.tileM[1] / WATER.high.patchM, 3)}, ${f(WATER.high.slice, 3)}), 0.0).r) * 1.5708;
      sl += high * ((slH * turnH) * sin(turnsH) - slA * (1.0 - cos(turnsH))) * (chop.x / float(FOOTA) / ${f(WATER.tileGain, 2)});
    }
    // The storm sea (./storm.ts): the waves steeper, a swell of its own and the white of its crests; nothing read with no storm.${STORM_SLOPE_GLSL}    sl += along * (mix(uCrest, uCloseCrest, close) * dot(sl, acrossV));
    float lost = lostAt(uLostA, lodA) * uSeaCalm * uSeaCalm + lostAt(uLostB, lodB); // the far read keeps the wind's own slope (see settings, chop)
    // The slow slope: the long waves alone, for the columns (the fine ripple would comb them, row by row).
    vec2 slow = (textureLod(uSea, p.xz * uTile.x, max(lodA, ${f(WATER.columnLevel, 2)})).rg - 0.5) * chop.x / ${f(WATER.tileGain, 2)};
    float hollowAt = 0.0; // the dark under a fresh landing (see settings, HOLLOW)
    float ringIn = 0.0; // inside the rain's square, soft at its edge (the crowns' images, see settings, streak)
    vec2 ruv = (p.xz - uRingRect.xy) / uRingRect.z + 0.5;
    if(ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0){
      vec2 e = smoothstep(vec2(0.0), vec2(0.06), ruv) * smoothstep(vec2(1.0), vec2(0.94), ruv);
      vec3 stamp = texture2D(uRings, ruv).xyz * e.x * e.y; vec2 ring = stamp.xy;
      sl += ring; slow += ring; hollowAt = stamp.z; ringIn = e.x * e.y;
    }
    // The feet's own field (./feet.ts): feet that stand outside the rain's square, read as the rain's field is; nothing read with none.
    vec2 fuv = (p.xz - uFeetRect.xy) / max(uFeetRect.z, 1e-4) + 0.5;
    if(uFeetRect.z > 0.0 && fuv.x > 0.0 && fuv.x < 1.0 && fuv.y > 0.0 && fuv.y < 1.0){
      vec2 fe = smoothstep(vec2(0.0), vec2(0.06), fuv) * smoothstep(vec2(1.0), vec2(0.94), fuv);
      vec3 foot = texture2D(uFeetRings, fuv).xyz * fe.x * fe.y;
      sl += foot.xy; slow += foot.xy; hollowAt = max(hollowAt, foot.z);
    }
    // The ring where Humidity's bead lands (./bead.ts): nothing read where none falls.${BEAD_RING_GLSL}    // The rings that leave the rain's field (./field.ts): nothing read with no rain.${RAIN_FIELD_GLSL}    // The single fine rings far out round the rain (./strays.ts): nothing read with no rain.${STRAY_RINGS_GLSL}    // The pans of ice (./pans.ts): where the water lies under one the waves' slope is held; nothing read with no pans.${PANS_SLOPE_GLSL}    // The plate of ice (./ice.ts): where the water lies under it the waves' slope is held; nothing read with no plate.${ICE_PLATE_SLOPE_GLSL}    vec3 n = safeNormalize(vec3(-sl.x, 1.0, -sl.y));
    vec3 r = reflect(d, n); r.y = abs(r.y) + 1e-3; r = safeNormalize(r);
    // The far mirror. Waves too small to draw still tilt the water. Seen at a grazing angle, the faces that show are
    // those tilted toward the eye, so far water returns the sky from above the horizon, not the horizon's own row:
    // the mean tilt of the faces seen, for slopes of mean square lost looked at from the angle th, is
    // lost / (th + rms * sqrt(2 / pi)); the ray leaves twice that higher and meets the face that much less flat.
    // The fine wind ripple the trains do not carry, lost to the eye once a pixel covers more than its length.
${FAR_GLSL}    // The near sea's calm (see settings, nearCalm): from the eye to behind the plates the share of the sky given
    // back swings with the wave's slope by less (the whole swing drew each wave's far face as a long light streak).
    // 0 with the camera close and under a steep camera.
    float cWave = dot(-d, n);
    float calmAt = ${f(WATER.nearCalm.share)} * (1.0 - close) * (1.0 - smoothstep(${f(Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.steepCam.byDeg * Math.PI) / 180), 5)}, uCamWorld[2].y))
      * (1.0 - smoothstep(uStand.x * ${f(WATER.nearCalm.behind[0])}, uStand.x * ${f(WATER.nearCalm.behind[1])}, dot(p.xz - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz))));
    calmAt *= 1.0 - uStorm; // a storm's sea has no calm (./storm.ts); times one with no storm
    if(calmAt > 0.0) cWave = mix(cWave, -d.y, calmAt);
    float c = min(max(cWave, 0.0) + tilt, 1.0);
    float F = 0.02 + 0.98 * safePow(1.0 - c, 5.0);
    // Close under a plate the plate hides the sky from the water: a dark line where the two meet.
    // A plate's tight image is no wider than the plate (LOOK): own is one where the water lies under a plate's
    // width, seen along the view, and falls to nothing beside it.
    float under = 0.0; float own = 0.0; float ownSoft = 0.0; float colOwn = 0.0;
    vec2 across = safeNormalize2(uCamWorld[0].xz);
    vec2 eyeRel = p.xz - uCamPos.xz; float eyeFar = max(length(eyeRel), 1e-4); vec2 eyeDir = eyeRel / eyeFar;
    float eyeRise = uCamPos.y / eyeFar + ${f(WATER.columnOwn.ripple)} * dot(sl, eyeDir); // the mirrored ray's rise from this place, with the waves' slope along the eye's line
    for(int i = 0; i < ${WATER.platesMost}; i++){
      float gap = max(length(p.xz - uPlates[i].xy) - uPlates[i].z, 0.0);
      under = max(under, step(1e-5, uPlates[i].z) * uPlateHere[i] * exp(-gap / ${f(WATER.underReachM, 5)}));
      float off = abs(dot(p.xz - uPlates[i].xy, across));
      own = max(own, step(1e-5, uPlates[i].z) * (1.0 - smoothstep(uPlates[i].z, uPlates[i].z * ${f(1 + WATER.tightEdge)}, off)));
      // The column's own width (see settings, columnOwn) is taken along the eye's ray, not along the view: the ray is
      // carried to the plate's depth, so the column stands under its plate on the screen down to the frame's foot.
      float offEye = abs(dot((p.xz - uCamPos.xz) * (dot(uPlates[i].xy - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz)) / max(dot(p.xz - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz)), 1e-4)) - (uPlates[i].xy - uCamPos.xz), across));
      // The column's own length (see settings, columnOwn.tall): whole while the mirrored ray passes the plate's middle
      // no higher than the stand, gone above it; by the layout's share (0: as it was, to the bit).
      float ownTall = mix(1.0, 1.0 - smoothstep(max(uPlates[i].z, 1e-5) * ${f(WATER.columnOwn.tall[0])}, max(uPlates[i].z, 1e-5) * ${f(WATER.columnOwn.tall[1])}, dot(uPlates[i].xy - p.xz, eyeDir) * eyeRise), uOwnTall);
      colOwn = max(colOwn, step(1e-5, uPlates[i].z) * (1.0 - smoothstep(uPlates[i].z * ${f(WATER.columnOwn.wide[0])}, uPlates[i].z * ${f(WATER.columnOwn.wide[1])}, offEye)) * ownTall);
      ownSoft = max(ownSoft, step(1e-5, uPlates[i].z) * (1.0 - smoothstep(uPlates[i].z * ${f(WATER.columnUnderWide[0])}, uPlates[i].z * ${f(WATER.columnUnderWide[1])}, off)));
    }
    // Toward the frame's foot the water gives the sky back less than Fresnel's law alone (see settings, steepFall).
    float fall = max(c - uSteep.x, 0.0) / max(uSteep.y, 1e-4);
    float steep = ${f(WATER.steepLeast)} + ${f(1 - WATER.steepLeast)} * exp(-fall * mix(1.0, fall, uSteepShape));
    // The sea under the storm's slab (see settings, slabFoot): where the fall has put the sky out and the slab
    // stands, the sea keeps the sky to the frame's foot. 0 without the slab: nothing is read and the sea is as it was.
    float slabHere = uSlab * (1.0 - smoothstep(${f(Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.steepCam.byDeg * Math.PI) / 180), 5)}, uCamWorld[2].y)); // none under a steep camera (the Map's, where the slab enters and leaves the frame's list whole)
    float slabW = slabHere * (1.0 - steep); steep += slabW;
    // The sky the water gives back is the light's soft read of the sky, the panorama's blurred copy, over a span of
    // height by layout (skySpan in ENV; see settings, skySpan). With a span of 0 it is the one read of skySoft.
    // With the camera close the sea gives back the low sky, a lit plane (see settings, skyLow).
    vec3 rSky = close > 0.0 ? safeNormalize(vec3(r.x, r.y * mix(1.0, uSkyLow, close) + uSkyLift * (1.0 - close), r.z))
      : (uSkyLift > 0.0 ? safeNormalize(vec3(r.x, r.y + uSkyLift, r.z)) : r); // on the screens with no lift: the old read, to the bit
    if(slabW > 0.0) rSky = safeNormalize(vec3(rSky.x, rSky.y * mix(1.0, ${f(WATER.slabFoot.skyLow)}, slabW), rSky.z)); // the low sky, the lit band over the line
    // The night's dark band under the line (see settings, farLift): far water reads the sky higher by uFarLift.x,
    // whole down to uFarLift.y of the frame's height under the line and none by uFarLift.z. By day uFarLift.x is 0
    // and the read is the old one, to the bit.
    if(uFarLift.x > 0.0){
      float underLine = (-d.y / max(dot(d.xz, safeNormalize2(-uCamWorld[2].xz)), 1e-4)) / max(2.0 * uInvProj[1][1], 1e-9);
      rSky = safeNormalize(vec3(rSky.x, rSky.y + uFarLift.x * (1.0 - smoothstep(uFarLift.y, uFarLift.z, underLine)), rSky.z));
    }
    vec3 sky = skySpan(rSky, uSkySpan) * (1.0 - ${f(WATER.underDark)} * under);
    // The road of light under a kind's warm sky light (./glowRoad.ts); nothing read in a kind without one.${GLOW_ROAD_GLSL}
    if(slabHere > 0.0){ // the slab's own image under its near edge (see settings, slabFoot): where the mirrored ray meets the slab's near face the sea holds the face, dark glass, and not the sky
      float aheadS = dot(p.xz, uSlabEdge.xy) - uSlabEdge.z; // metres in front of the near edge
      float hitS = aheadS / max(-dot(r.xz, uSlabEdge.xy), 1e-4) * r.y; // the height the mirrored ray meets the near face at
      sky *= mix(1.0, clamp(1.0 - ${f(WATER.slabFoot.relief)} * (r.y + d.y) / max(-d.y, 0.05), ${f(WATER.slabFoot.reliefLimits[0])}, ${f(WATER.slabFoot.reliefLimits[1])}), slabW); // the ripples' relief: a face leaned to the eye holds a higher, darker sky, a face leaned away the lit band
      sky *= 1.0 - slabHere * ${f(WATER.slabFoot.image)} * step(0.0, aheadS) * (1.0 - smoothstep(uSlabEdge.w * ${f(WATER.slabFoot.imageEdge[0])}, uSlabEdge.w * ${f(WATER.slabFoot.imageEdge[1])}, hitS));
    }
    if(uSkyAcross > 0.0){ // the curtains' image: the sky read softly across the bearing, in place of the one read (see settings, curtainsImage.across)
      vec3 sumT = vec3(0.0); float allT = 0.0;
      for(int i = 0; i < ${WATER.curtainsImage.across.taps}; i++){
        float o = (float(i) + 0.5) / float(${WATER.curtainsImage.across.taps}) * 2.0 - 1.0; float w = 1.0 - o * o; float ang = 6.28318530718 * o * uSkyAcross;
        float ca = cos(ang), sa = sin(ang);
        sumT += w * skySpan(vec3(rSky.x * ca - rSky.z * sa, rSky.y, rSky.x * sa + rSky.z * ca), uSkySpan); allT += w;
      }
      sky = sumT / max(allT, 1e-4) * (1.0 - ${f(WATER.underDark)} * under);
      // The image in upright columns (see settings, curtainsImage.columns): the low curtains at the mirrored ray's
      // bearing, near over wide, scale the image; far water keeps the whole image.
      float lowNear = 0.0, lowWide = 0.0; vec2 bear = mix(d.xz, rSky.xz, ${f(WATER.curtainsImage.columns.sway)}); float turnU = safeAtan(bear.x, bear.y) * 0.15915494309 + 0.5;
      for(int i = 0; i < ${WATER.curtainsImage.columns.taps}; i++){
        float o = (float(i) + 0.5) / float(${WATER.curtainsImage.columns.taps}) * 2.0 - 1.0; float w = 1.0 - o * o;
        lowNear += w * dot(textureLod(uPanoSoft, vec2(turnU + o * ${f(WATER.curtainsImage.columns.soft)}, ${f(WATER.curtainsImage.columns.low)}), 0.0).rgb, vec3(0.2126, 0.7152, 0.0722));
        lowWide += w * dot(textureLod(uPanoSoft, vec2(turnU + o * ${f(WATER.curtainsImage.columns.wide)}, ${f(WATER.curtainsImage.columns.low)}), 0.0).rgb, vec3(0.2126, 0.7152, 0.0722));
      }
      sky *= mix(1.0, mix(${f(WATER.curtainsImage.columns.gap)}, ${f(WATER.curtainsImage.columns.lift)}, smoothstep(${f(WATER.curtainsImage.columns.over[0])}, ${f(WATER.curtainsImage.columns.over[1])}, (lowNear - lowWide) / max(lowNear + lowWide, 1e-5))),
        (uSkyAcross / ${f(WATER.curtainsImage.across.soft, 5)}) * smoothstep(${f(WATER.curtainsImage.columns.from[0])}, ${f(WATER.curtainsImage.columns.from[1])}, -d.y));
      // The image in level dashes (see settings, curtainsImage.dash): a long swell, the long set read swell times
      // larger at the level of the pixel's footprint, tilts the mirror; the faces turned from the eye give back the
      // dark under the curtains' feet. Far water, where the swell is lost in the footprint, keeps the whole image.
      vec2 slD = (textureLod(uSea, p.xz * (uTile.x / ${f(WATER.curtainsImage.dash.swell, 2)}), clamp(log2(max(reach / (uTile.z * ${f(WATER.curtainsImage.dash.swell, 2)}), 1.0)), 0.0, top)).rg - 0.5) * (chop.x / ${f(WATER.tileGain, 2)});
      sky *= 1.0 - ${f(WATER.curtainsImage.dash.share)} * (uSkyAcross / ${f(WATER.curtainsImage.across.soft, 5)}) * (1.0 - smoothstep(${f(WATER.curtainsImage.dash.toward[0])}, ${f(WATER.curtainsImage.dash.toward[1])}, dot(slD, along)))
        * smoothstep(${f(WATER.curtainsImage.dash.seen[0])}, ${f(WATER.curtainsImage.dash.seen[1])}, length(slD));
    }
    float tz = dot(p.xz - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz));
    // The far sea's broad patches (see settings, farPatch): the sky given back is scaled by the world's noise read
    // on the water's plane, from the foot of the night's band and from before the eye; it drifts along the wind
    // by a whole number of tiles in a loop.
    float patchWin = smoothstep(uFarLift.y, uFarLift.z, (-d.y / max(dot(d.xz, safeNormalize2(-uCamWorld[2].xz)), 1e-4)) / max(2.0 * uInvProj[1][1], 1e-9))
      * smoothstep(${f(WATER.farPatch.fromM[0])}, ${f(WATER.farPatch.fromM[1])}, tz);
    if(patchWin > 0.0){
      float pn = textureLod(uNoise, vec3(dot(p.xz, uFarPatch.xy) - ${f(WATER.farPatch.turns, 1)} * uLoop, dot(p.xz, uFarPatch.zw), ${f(WATER.farPatch.slice)}), 0.0).r;
      sky *= 1.0 + ${f(WATER.farPatch.gain)} * (2.0 * smoothstep(${f(WATER.farPatch.centre - WATER.farPatch.soft)}, ${f(WATER.farPatch.centre + WATER.farPatch.soft)}, pn) - 1.0) * patchWin;
    }
    float share = standShare(tz);
    // A plate's tight image is moved by less of the fine waves than the sky is (see settings, plateImageSoft): by
    // the whole of them a thin bright line of a plate's edge was shredded row by row (kit/FAULTS.md 74).
    vec2 push = mix(sl, slow, uPlateSoft);
    push = mix(push, sl, uTight); // an hour's tight image (uTight) is moved by the whole of the fine waves, so the ripples cut it
    vec2 muv = vUv + share * vec2(2.0 * push.x * (-d.y) * uCam.x / uRes.x, 2.0 * push.y * uCam.x / uRes.y);
    vec2 mo = vec2(0.0, uMirrorGrid.x); // see settings, mirrorGridShare: every read of the mirror is moved by it
    vec4 m = texture2D(uMirror, muv + mo);
    // The column: a thing that stands over the water has no copy in it. It is read along the up-and-down line with
    // fixed offsets, spread by how high it stands (the same share), and dimmed (see settings; METHOD 3).
    float tall = max(share, ${f(WATER.columnShareLeast)}) * ${f(WATER.columnTallRad)} * uCam.x / uRes.y;
    vec2 cuv = vUv + share * vec2(2.0 * slow.x * (-d.y) * uCam.x / uRes.x, 2.0 * slow.y * uCam.x / uRes.y);
    vec4 soft = vec4(0.0); float sum = 0.0;
    float blur = min(log2(max(tall * float(textureSize(uMirror, 0).y) / float(TAPS) * ${f(WATER.columnSoft)}, 1.0)), uMirrorGrid.y);
    float behind = smoothstep(uStand.x, uStand.x * (1.0 + ${f(WATER.columnBehind)}), tz);
    for(int j = 0; j < TAPS; j++){
      float o = (float(j) + 0.5) / float(TAPS) - 0.5;
      float side = fract(float(j) * 0.61803399) - 0.5; // a fixed spread across, never a new random number
      float wj = 1.0 - 4.0 * o * o;
      vec2 tuv = cuv + vec2(side * tall * ${f(WATER.columnWide)} * uRes.y / uRes.x, o * tall);
      // Water behind the plates mirrors nothing that stands at the plates' row (the rows below uRow).
      // columnGuard: a read of a small copy takes in the rows a texel and a half of that copy below its own place, so
      // the read is judged that much lower: a small sun at the plates' row no longer bleeds into the water behind it
      // when the copy's grid does not stand on the row (a change of size: the grid moves frame by frame).
      float keep = 1.0 - behind * (1.0 - smoothstep(uRow.x - ${f(WATER.columnRowSoft)}, uRow.x, tuv.y - ${f(WATER.columnGuard)} * exp2(ceil(blur)) / float(textureSize(uMirror, 0).y)));
      soft += wj * keep * textureLod(uMirror, tuv + mo, blur);
      sum += wj;
    }
    // The tight image is a plate's alone (D88, D200). Fault 107, way one (the lead, Dec 6, 5:32 and 6:19 AM MT):
    // the mark is worked from the plate's own disc and height, with no read of the mirror's depth for its edge. The ray through
    // the read's place meets the water and rises as the mirrored ray; it shows a plate's own glass where it enters
    // one of the plates' discs (soft over plateEdge of the radius) no higher over the water than that plate's top
    // (uPlates.w, by plateTopShare). All else, a body on a plate with it, is read as the column: soft, drawn out
    // and dimmed, never a copy. The mark has no texels, so the image's edge has no stairs. Only under a plate's
    // width.
    float plate = 0.0;
    if(own > 0.0){
      vec4 meye = uInvProj * vec4(muv * 2.0 - 1.0, 0.0, 1.0);
      vec3 mdir = safeNormalize(mat3(uCamWorld) * (meye.xyz / meye.w));
      float lev = max(length(mdir.xz), 1e-6); vec2 level = mdir.xz / lev; float down = max(-mdir.y, 1e-6);
      float toWater = uCamPos.y / down * lev; // the level distance at which the ray meets the water
      // The image is the plate's alone, so a THING that stands behind a plate is no part of it (the tick by a plate
      // on iPad at night: see settings, plateBehind). The mark reaches a little past the plate's own outline; there
      // the mirror held a piece of the hour ring behind it. The mirror's depth is read, only under a plate's
      // width: where a thing is drawn farther than the plate's far side, the place is read as the column. A thing is
      // what stands on the eye's side of the bow's plane: the cleared depth lies far past it, and so does the bow's
      // own depth-only mark (which holds no colour; with it counted, every plate's edge in rainbow was cut to the
      // mirror's texels). Where no thing is drawn the mark is as it was, worked and not read: its edge still has no
      // stairs of the mirror's texels (fault 107).
      // The depth is read at its nearest texel and the colour smooth, so a thing's colour reaches half a texel past
      // its depth on each side (the pale row left on iPhone under the first plate in rainbow). The depth is read
      // twice, half above and below, and the thing is taken where either sees it: hit is its distance, 0 with none.
      float hit = 0.0;
      for(int k = -1; k < 2; k += 2){
        float hk = uMirrorNearFar.x * uMirrorNearFar.y / max(uMirrorNearFar.y - texture2D(uMirrorDepth, muv + mo + vec2(0.0, float(k) * ${f(WATER.plateBehind.half)} / float(textureSize(uMirror, 0).y))).r * (uMirrorNearFar.y - uMirrorNearFar.x), 1e-6) / max(dot(mdir, safeNormalize(-uCamWorld[2].xyz)), 1e-4) * lev;
        hit = max(hit, hk * step(${f(WATER.plateBehind.beforeBowM)}, (uCamPos.z + level.y * hk - uBowFoot.y) * sign(uCamPos.z - uBowFoot.y)));
      }
      for(int i = 0; i < ${WATER.platesMost}; i++){
        vec2 to = uPlates[i].xy - uCamPos.xz; float rad = uPlates[i].z; float top = max(uPlates[i].w, 1e-6);
        float mid = dot(to, level); float miss = length(to - level * mid);
        float halfChord = sqrt(max(rad * rad - miss * miss, 0.0));
        float first = max(mid - halfChord, toWater);
        float high = (first - toWater) * down / lev; // how high over the water the mirrored ray enters the disc
        plate = max(plate, step(1e-5, rad) * step(1e-5, uPlates[i].w) * (1.0 - smoothstep(rad, rad * ${f(1 + WATER.plateEdge)}, miss)) * step(first, mid + halfChord + 1e-6)
          * (1.0 - smoothstep(${f(WATER.plateTopShare[0])} * top, ${f(WATER.plateTopShare[1])} * top, high))
          * (1.0 - smoothstep(${f(WATER.plateBehind.pastRadii[0])} * rad, ${f(WATER.plateBehind.pastRadii[1])} * rad, hit - mid - halfChord)));
      }
    }
    // The bow's foot (D88; see settings, bowFoot): one read of the mirror's depth, only in a box round the foot and
    // only when the band has a foot. The world's depth-only mark stands at the bow's plane where the band has light.
    float bowImg = 0.0; vec4 bowM = vec4(0.0);
    if(uBowFoot.w > 0.0 && abs(p.x - uBowFoot.x) < uBowFoot.z * ${f(WATER.bowFoot.boxBands)}){
      vec2 bpush = mix(sl, slow, ${f(WATER.bowFoot.soft)});
      vec2 buv = vUv + share * vec2(2.0 * bpush.x * (-d.y) * uCam.x / uRes.x, 2.0 * bpush.y * uCam.x / uRes.y);
      vec4 beye = uInvProj * vec4(buv * 2.0 - 1.0, 0.0, 1.0);
      vec3 bdir = safeNormalize(mat3(uCamWorld) * (beye.xyz / beye.w));
      float bd = texture2D(uMirrorDepth, buv + mo).r;
      float bz = uMirrorNearFar.x * uMirrorNearFar.y / max(uMirrorNearFar.y - bd * (uMirrorNearFar.y - uMirrorNearFar.x), 1e-6);
      vec3 bq = uCamPos + bdir * (bz / max(dot(bdir, safeNormalize(-uCamWorld[2].xyz)), 1e-4));
      bowImg = (1.0 - smoothstep(${f(WATER.bowFoot.planeM[0])}, ${f(WATER.bowFoot.planeM[1])}, abs(bq.z - uBowFoot.y)))
        * (1.0 - smoothstep(${f(WATER.bowFoot.wideBands[0])} * uBowFoot.z, ${f(WATER.bowFoot.wideBands[1])} * uBowFoot.z, abs(bq.x - uBowFoot.x)))
        * (1.0 - smoothstep(${f(WATER.bowFoot.highBands[0])} * uBowFoot.z, ${f(WATER.bowFoot.highBands[1])} * uBowFoot.z, -bq.y)) * ${f(WATER.bowFoot.share)}
        // Only water before the bow's plane, on the eye's side, and only the bow over the water (see settings, frontM).
        * smoothstep(0.0, ${f(WATER.bowFoot.frontM)}, (p.z - uBowFoot.y) * sign(uCamPos.z - uBowFoot.y)) * smoothstep(0.0, ${f(WATER.bowFoot.frontM)}, -bq.y);
      bowM = texture2D(uMirror, buv + mo);
    }
    // The bolt's image (see settings, boltFoot): one tight read of the mirror, only while a strike is lit, only in
    // a box round the foot along the eye's ray and only of the mirror's brightest light. With no strike nothing is
    // read and m is what it was, to the bit. The image stands before the foot alone; the column's block is put out
    // on both sides of the foot (fault 298: the water just behind the foot read the channel through the column's
    // tall soft taps, a pale level slab).
    float boltImg = 0.0; float boltBlock = 0.0; vec4 boltM = vec4(0.0);
    if(uBoltFoot.w > 0.0){
      vec2 bfTo = uBoltFoot.xy - uCamPos.xz; float bfFar = max(length(bfTo), 1e-4); vec2 bfDir = bfTo / bfFar;
      vec2 bfRel = p.xz - uCamPos.xz; float bfAlong = dot(bfRel, bfDir);
      float bfOff = abs(bfRel.x * bfDir.y - bfRel.y * bfDir.x) * bfFar / max(bfAlong, 1e-4);
      float bfWiden = mix(${f(WATER.boltFoot.widen)}, 1.0, clamp(bfAlong / bfFar, 0.0, 1.0)); float bfReach = uBoltFoot.z * bfWiden;
      if(bfOff < bfReach * ${f(WATER.boltFoot.boxReach)}){
        vec2 bfPush = mix(sl, slow, ${f(WATER.boltFoot.soft)}) * ${f(WATER.boltFoot.pushGain)};
        boltM = texture2D(uMirror, vUv + share * vec2(2.0 * bfPush.x * (-d.y) * uCam.x / uRes.x, 2.0 * bfPush.y * uCam.x / uRes.y) + mo);
        boltBlock = 1.0 - smoothstep(${f(WATER.boltFoot.wideReach[1])} * bfReach, ${f(WATER.boltFoot.boxReach)} * bfReach, bfOff);
        boltImg = smoothstep(${f(WATER.boltFoot.key[0])}, ${f(WATER.boltFoot.key[1])}, max(boltM.r, max(boltM.g, boltM.b)))
          * (1.0 - smoothstep(${f(WATER.boltFoot.wideReach[0])} * bfReach, ${f(WATER.boltFoot.wideReach[1])} * bfReach, bfOff)) * ${f(WATER.boltFoot.share)} * step(bfAlong, bfFar);
      }
    }
    // Close before a plate, under its middle, the column keeps no less than columnUnderPlate of its light: the soft
    // light of the body on the plate, which the fall toward the frame's foot (steep) would put out. It is widest
    // under the plate's middle and gone at its edge (ownSoft), and gone by columnUnderReach of the way to the eye.
    float nearPlate = ownSoft * (1.0 - behind) * (1.0 - smoothstep(${f(WATER.columnUnderReach[0])}, ${f(WATER.columnUnderReach[1])}, share));
    // D210: water behind the plates carries no tight image (a wave there, turned to the eye, read the plate's glass
    // from behind as dark dashes over the bodies).
    // The tight image is near black with its glints (see settings, plateImageDim): its light is dimmed, its cover is
    // kept, and a glint keeps the whole of its light.
    vec4 mTight = m; // Tonight's hours (uTight): the tight image as the mirror holds it, neither dimmed as a plate's nor given to the column
    m.rgb *= mix(uPlateDim.x, 1.0, smoothstep(uPlateDim.y, uPlateDim.z, max(m.r, max(m.g, m.b))));
    m = mix(m, soft / max(sum, 1e-4) * max(uColumnDim * steep * mix(1.0, mix(${f(WATER.columnOwn.strip)}, 1.0, colOwn), (1.0 - behind) * (1.0 - close)), ${f(WATER.columnUnderPlate)} * nearPlate), 1.0 - plate * own * (1.0 - behind));
    mTight.rgb *= mix(1.0, ${f(WATER.tightFoot.least)}, uTightFoot.x * (1.0 - smoothstep(uTightFoot.y, uTightFoot.z, vUv.y))); // quiet under the interface's rows (see settings, tightFoot)
    m = mix(m, mTight, uTight);
    if(uTightMost > 0.0){ // Week: no fleck of light in the pillars' image, by either of its two ways; the ceiling follows the quiet under the words (see settings, tightFoot.weekMost)
      float mMost = uTightMost * mix(${f(WATER.tightFoot.weekFree)}, ${f(WATER.tightFoot.least)}, uTightFoot.x * (1.0 - smoothstep(uTightFoot.y, uTightFoot.z, vUv.y)));
      // Only inside a pillar's image: where the mirror is covered on both sides of this place. The lit lines at the image's edges keep their light.
      float mIn = min(texture2D(uMirror, muv + mo + vec2(${f(WATER.tightFoot.weekEdge)}, 0.0)).a, texture2D(uMirror, muv + mo - vec2(${f(WATER.tightFoot.weekEdge)}, 0.0)).a);
      m.rgb *= mix(1.0, min(1.0, mMost / max(max(m.r, max(m.g, m.b)), 1e-4)), mIn);
    }
    // The crowns' images with the camera close (see settings, streak): a small bright thing at the water is given
    // back whole by each wave's face between it and the eye, so its image is a column cut into flecks by the swell
    // and not a soft column. The mirror is read a few times more above the place, each moved up by the wave's own
    // slope, and what is bright there is kept. Only in a rain, with the camera close, inside the rain's
    // square: on Now no read is made (a body's light would be copied into the water there, D88).
    float streak = uStreak * close * ringIn * (1.0 - behind);
    if(streak > 0.0){
      vec3 st = vec3(0.0);
      for(int j = 0; j < ${WATER.streak.taps}; j++){
        vec3 t = texture2D(uMirror, vUv + vec2(share * 2.0 * sl.x * (-d.y) * uCam.x / uRes.x, abs(sl.y) * ${f(WATER.streak.reach)} * (float(j) + 0.5) / float(${WATER.streak.taps}) * uCam.x / uRes.y) + mo).rgb;
        st = max(st, t * smoothstep(${f(WATER.streak.from[0])}, ${f(WATER.streak.from[1])}, max(t.r, max(t.g, t.b))));
      }
      m.rgb += st * streak;
    }
    if(uBoltFoot.w > 0.0) m = mix(m * (1.0 - ${f(WATER.boltFoot.blockDim)} * boltBlock), boltM, boltImg); // the bolt's image, and the column's block put out behind it
    m = mix(m, bowM, bowImg); // the bow's foot: its own tight read (bowImg is 0 outside its box: m to the bit)
    // Water beyond the farthest mirrored thing mirrors none of them.
    m *= 1.0 - (1.0 - bowImg) * smoothstep(uStand.y + ${f(WATER.mirrorPastM[0])}, uStand.y + ${f(WATER.mirrorPastM[1])}, tz);
    // Where the water stops being a mirror of the sky it shows its own colour (never less than that: with the
    // sky's light dimmed and the mirror's share kept, the dark side of the sea stood darker than the frame's foot).
    // A mirrored thing keeps the whole share and covers the water's colour by it.
    float Fs = F * steep;
    Fs = mix(Fs, max(Fs, ${f(WATER.slabFoot.least)}), slabW); F = max(F, Fs); // under the slab the sea gives back at least this share of that sky
    col = (uDeep + uDeepFar * steep) * (1.0 - Fs - (F - Fs) * m.a) + sky * (Fs * (1.0 - m.a)) + m.rgb * F;
    if(uSwellLow > 0.0){ // the night's level streaks (see settings, nightSwell): the long set read in the camera's own frame, across the view and down it, so its marks lie level and straight from edge to edge
      vec2 fwdN = safeNormalize2(-uCamWorld[2].xz); float aheadN = dot(d.xz, fwdN); // how far ahead of the camera the ray runs: the marks are let go where it runs down or behind (a steep camera)
      float seaN = textureLod(uSea, vec2(dot(d.xz, vec2(-fwdN.y, fwdN.x)) * ${f(WATER.nightSwell.across / (2 * Math.PI), 5)}, -d.y * ${f(WATER.nightSwell.down, 2)}) / max(aheadN, 1e-4), ${f(WATER.nightSwell.level, 1)}).r - 0.5;
      float markN = smoothstep(${f(WATER.nightSwell.light[0])}, ${f(WATER.nightSwell.light[1])}, seaN);
      float downN = -d.y / max(aheadN, 1e-4) * uCam.x / uRes.y; float depthN = downN / max(downN + vUv.y, 1e-4); // how far down the sea's own height on the screen this place lies, 0 at the line, 1 at the foot
      float bandN = (depthN - ${f(WATER.nightSwell.band[0])}) / ${f(WATER.nightSwell.band[1])}, midN = (vUv.x - 0.5) / ${f(WATER.nightSwell.mid)};
      float spotN = exp(-midN * midN) * max(exp(-bandN * bandN), smoothstep(${f(WATER.nightSwell.foot[0])}, ${f(WATER.nightSwell.foot[1])}, depthN)); // one band and the foot, under the middle; the rest calm
      col *= 1.0 + uSwellLow * smoothstep(${f(WATER.nightSwell.flat[0])}, ${f(WATER.nightSwell.flat[1])}, length(uCamWorld[2].xz)) * smoothstep(${f(WATER.nightSwell.ahead[0])}, ${f(WATER.nightSwell.ahead[1])}, aheadN) * (1.0 - m.a) * (${f(WATER.nightSwell.calm)} * mix(-${f(WATER.nightSwell.dark)}, ${f(WATER.nightSwell.lift)}, markN) + spotN * mix(-${f(WATER.nightSwell.dark)}, ${f(WATER.nightSwell.glint)}, smoothstep(${f(WATER.nightSwell.glintAt[0])}, ${f(WATER.nightSwell.glintAt[1])}, seaN)));
    }
    // The cat's paw of a gust (./paw.ts); nothing read with no gust.${PAW_GLSL}    // The sea under a steep camera (fault 118; see settings, steepCam): the sun's light on the faces that turn the
    // eye's ray toward it and the sky's fill on the faces turned up, by the one light(). The camera's pitch alone
    // gates it (uCamWorld[2] is the camera's back, its height the sine of the pitch): 0 under a level camera.
    float steepCam = smoothstep(${f(Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.steepCam.byDeg * Math.PI) / 180), 5)}, uCamWorld[2].y);
    if(steepCam > 0.0){
      Light L = light(p, n);
      // The crossed read: the long set once more, its waves uSteepCam.w times shorter and turned, so the crests of
      // the few trains do not stand in rows (one read, under the steep camera alone).
      mat2 turnX = mat2(uSteepLight.z, uSteepLight.w, -uSteepLight.w, uSteepLight.z);
      float lodX = clamp(log2(max(foot * footK * uSteepCam.w / uTile.z, 1.0)) + ${f(WATER.steepCam.crossSoft, 3)}, 0.0, top);
      vec2 slX = (textureLod(uSea, (turnX * p.xz) * (uTile.x * uSteepCam.w), lodX).rg - 0.5) * turnX;
      vec2 slR = (slA * (uSteepCam.x / float(FOOTA)) + slB * (uSteepCam.y / float(FOOTB)) + slX * uSteepCam.z) / ${f(WATER.tileGain, 2)};
      vec3 nR = safeNormalize(vec3(-slR.x, 1.0, -slR.y));
      float side = max(dot(vec3(d.x, -d.y, d.z), L.sunDir), 0.0); // the level sea's mirrored ray toward the sun
      // The sky's fill falls most on the faces turned to the bright low sky on the sun's side (skyDeg up from the
      // sea), by the level sea's own share of the sky seen (1 - the eye's ray's fall), so the far rows take more.
      vec2 toSun = L.sunDir.xz / max(length(L.sunDir.xz), 1e-4);
      float faceSky = max(dot(nR, vec3(toSun.x * ${f(Math.cos((WATER.steepCam.skyDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.steepCam.skyDeg * Math.PI) / 180), 5)}, toSun.y * ${f(Math.cos((WATER.steepCam.skyDeg * Math.PI) / 180), 5)})), 0.0) / ${f(Math.sin((WATER.steepCam.skyDeg * Math.PI) / 180), 5)};
      float turned = min(safePow((1.0 - max(-d.y, 0.0)) / ${f(WATER.steepCam.skyAt)}, ${f(WATER.steepCam.skyPow, 3)}), ${f(WATER.steepCam.skyMost, 3)}) * (${f(WATER.steepCam.sky[0])} + ${f(WATER.steepCam.sky[1])} * safePow(side, ${f(WATER.steepCam.sidePow[1], 3)}));
      // The relief's own sun (see settings, steepCam.reliefSunMostDeg): under a high sun every face of a low wave
      // takes nearly the same light and the sea stood as a flat card; the faces are read under a sun no higher
      // than that, on the sun's own side. Under a lower sun it is the sun itself, to the bit.
      vec3 sunRead = L.sunDir.y > ${f(Math.sin((WATER.steepCam.reliefSunMostDeg * Math.PI) / 180), 5)} ? vec3(toSun.x * ${f(Math.cos((WATER.steepCam.reliefSunMostDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.steepCam.reliefSunMostDeg * Math.PI) / 180), 5)}, toSun.y * ${f(Math.cos((WATER.steepCam.reliefSunMostDeg * Math.PI) / 180), 5)}) : L.sunDir;
      float face = max(dot(nR, sunRead), 0.0) / max(sunRead.y, ${f(WATER.steepCam.sunLow)}); // 1 on the level sea
      // The sky's fill is read sharper away from the sun's side (see settings, steepCam.skySharpFar).
      float sharpSky = mix(${f(WATER.steepCam.skySharpFar, 3)}, ${f(WATER.steepCam.sharp, 3)}, safePow(side, ${f(WATER.steepCam.sidePow[1], 3)}));
      vec3 sunLit = L.sun * (uSteepLight.x * safePow(side, ${f(WATER.steepCam.sidePow[0], 3)})), skyLit = L.zenith * (uSteepLight.y * turned);
      float bend = dot(sunLit + skyLit, sunLit + skyLit) * ${f(1 / (WATER.steepCam.knee * WATER.steepCam.knee))}; // by the level sea's light, so the waves keep their relief
      bend = inversesqrt(sqrt(1.0 + bend * bend)); // what the knee keeps; what it folds away takes the deep sea's hue
      col += steepCam * (1.0 - m.a) * (sunLit * safePow(face, ${f(WATER.steepCam.sharp, 3)}) + skyLit * safePow(faceSky, sharpSky)) * bend * mix(vec3(1.0), uDeep * (${f(WATER.steepCam.hue, 2)} / max(uDeep.g, 1e-4)), min((1.0 - bend) * ${f(hueBy, 2)}, 1.0));
    }
    col *= 1.0 - min(hollowAt, uHollowMost); // D227: the hollow under a landing, never darker than its depth
    // The storm sea (./storm.ts): the white of a breaking crest; nothing read with no storm.${STORM_COLOUR_GLSL}    // The surf at the coast the storm's slab ends at (./shore.ts): nothing read with no coast on the slab.${SHORE_GLSL}    // Tonight's tube on the water (./tube.ts): the tube's own image by the sea's slope, pink, blue and gold along its run; nothing read with no tube.${TUBE_COLOUR_GLSL}    // The pans of ice (./pans.ts): the crust of frost on each, its bright lip and the water line round it; nothing read with no pans.${PANS_COLOUR_GLSL}    // The pads of slush (./slush.ts): each a low mound of snow afloat, its water line and its image; nothing read with no fall.${SLUSH_COLOUR_GLSL}    // The plate of ice (./ice.ts): its own pale colour over the wet face, and the water line round it.${ICE_PLATE_COLOUR_GLSL}    // The horizon's own row: read only where it has a share (the sky's own colour costs time on every pixel).
    // The sky's fall at the row (the sky's DECK.seaEdgeShade, whole at height 0, gated by the kind with the break):
    // the soft copy does not carry it, so the sea takes it here, or a light seam stands on the horizon.
    float skyFoot = 1.0 - ${f(DECK.seaEdgeShade)} * uBreakShape.z;
    float rowShare = smoothstep(-uHorizonRow.x, 0.0, d.y) * uHorizonRow.y; // see settings, horizonRow
    // It is read from the sky's soft copy (D210): from the sharp one, a single row of the panorama was drawn out
    // upright under the horizon, one texel wide, and stood as ticks.
    if(rowShare > 0.0) {
      vec3 row = skySoft(safeNormalize(vec3(d.x, uHorizonRow.z, d.z))) * mix(1.0, skyFoot, ${f(WATER.horizonRowFall)});
      // D227: the row has its whole share only where the low sky is warm (the glow's side); where it is cool the
      // sea keeps a clear navy edge (see settings, horizonRowWarm).
      float warm = smoothstep(uHorizonWarm.x, uHorizonWarm.y, safeAtan(row.r, row.b)); // red over blue, as an angle
      col = mix(col, row, rowShare * mix(uHorizonWarm.z, 1.0, warm));
    }
    // The join (see settings, horizonSoft): over its first rows under the horizon the sea passes into the sky's
    // lowest row, whole at the line itself, so the two meet without a step whatever light the sky has.
    float joinAt = (-d.y / max(dot(d.xz, safeNormalize2(-uCamWorld[2].xz)), 1e-4)) / max(2.0 * uInvProj[1][1] * uHorizonSoft, 1e-9); // the frame's height is 2 * uInvProj[1][1] in the ray's rise over run
    if(joinAt < 1.0) col = mix(skySoft(safeNormalize(vec3(d.x, uHorizonRow.z, d.z))) * skyFoot, col, smoothstep(0.0, 1.0, safePow(joinAt, uHorizonCurve)));
    ${shadeSceneLine('col')}
  }
  gl_FragColor = vec4(col, 1.0);
}`; }

export const RING_VERT = /* glsl */ `
${GUARD}
// One stamp of the list made from the rain's landings (./rings.ts): x, z in metres, age in real seconds, size in mm.
attribute vec4 aRing;
uniform vec3 uRingRect; uniform vec3 uReach, uLife, uCrests; uniform vec4 uHeight; uniform vec2 uClassMm; uniform float uRingSpeed, uRingPad, uRingFade, uCrestGap, uRingOut; uniform vec4 uHollow; uniform float uHollowDepth; uniform vec3 uClose; uniform vec2 uHollowBy;
uniform float uBold; uniform vec4 uPlates[${WATER.platesMost}]; uniform vec3 uRingAt, uCamPos; // LAB r25: 1 on the rain's own stamps (the feet's copy holds none); the plates of the frame; where the rain stands (the stamps are made about its axis); the eye
varying vec2 vP, vC; varying vec4 vRing; varying vec2 vHollow; varying float vBold;
void main(){
  float mm = abs(aRing.w); // LAB fit 2e: a size below nought is a large drop that waits (./rings.ts, ringStamps)
  int cls = mm >= uClassMm.y ? 2 : (mm >= uClassMm.x ? 1 : 0);
  float reach = uReach[cls]; float life = uLife[cls];
  float ar = aRing.z;
  // The stamp reaches as far as the ring's front and no farther than its reach: inside the front's circle is all
  // that the ring draws, so a young ring is a small square.
  float cover = min(reach, ${f(RINGS.frontStartM)} + uRingSpeed * ar + uRingPad);
  // The stamp is a flat ring (./rings.ts, ringStampShape): its inner corners on the train's tail, where the calm
  // disc begins, its outer corners far enough out for the sides to clear the front's circle.
  float front = ${f(RINGS.frontStartM)} + uRingSpeed * ar;
  float train = uCrests[cls] * uCrestGap * (0.5 + 0.5 * smoothstep(0.0, ${f(RINGS.growS)}, ar));
  vP = position.xy * mix(max(front - train - uRingPad, 0.0), cover * uRingOut, position.z); vC = aRing.xy;
  // The height by the drop's size (see settings, heightAtM): x at a drop of y mm, to the power z, never over w.
  float tall = min(uHeight.x * safePow(mm / max(uHeight.y, 1e-4), uHeight.z), uHeight.w);
  vRing = vec4(ar, reach, uCrests[cls], tall * exp(-ar / max(uRingFade, 1e-4)) * (1.0 - smoothstep(0.5 * life, life, ar)));
  // The hollow (see settings, HOLLOW): its radius by the crown's base, low or tall, and its depth, gone with the crown.
  // With the camera close it is wider and stands longer (HOLLOW.close); on a screen both gains are 1 exactly.
  float hClose = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));
  float hLife = uHollow.w * mix(1.0, ${f(HOLLOW.close.lifeTimes)}, hClose);
  // A foot's dark goes by how much of the foot stands over the water (./feet.ts, D1772): the share rides in the stamp's size over uHollowBy.x,
  // one size for none of it; the rain's stamps hold (0, 0) and read 1 exactly.
  float hBy = clamp(1.0 - (mm - uHollowBy.x) * uHollowBy.y, 0.0, 1.0);
  vHollow = vec2((mm >= uClassMm.y ? uHollow.z : uHollow.y) * max(hBy, 1e-3) * mix(1.0, ${f(HOLLOW.close.times)}, hClose), mm >= uHollow.x ? hBy * uHollowDepth * clamp(1.0 - ar / max(hLife, 1e-4), 0.0, 1.0) : 0.0);
  // LAB r25: a large drop whose landing the eye sees clear of the plates before it rings boldly (see settings, RINGS.bold).
  vBold = 0.0;
  if(uBold > 0.0 && aRing.w >= ${f(RINGS.bold.fromMm)}){
    vec2 way = aRing.xy + uRingAt.xy - uCamPos.xz; float far = length(way); way /= max(far, 1e-5);
    float clear = 1.0;
    for(int i = 0; i < ${WATER.platesMost}; i++){
      vec2 to = uPlates[i].xy - uCamPos.xz; float along = dot(to, way);
      if(uPlates[i].z > 1e-5 && along > 0.0 && along < far) clear = min(clear, smoothstep(uPlates[i].z * ${f(RINGS.bold.clear[0])}, uPlates[i].z * ${f(RINGS.bold.clear[1])}, abs(to.x * way.y - to.y * way.x)));
    }
    vBold = clear * uBold;
    // Its stamp is a whole disc, wide enough for the oval and for the tree's train it fades from.
    if(vBold > 0.0) vP = position.xy * (max(cover, ${f(RINGS.bold.alongView)} * min(${f(RINGS.bold.reachM)}, ${f(RINGS.bold.startM)} + uRingSpeed * ar + uRingPad)) * uRingOut * position.z);
  }
  gl_Position = vec4((aRing.xy + vP - uRingRect.xy) / uRingRect.z * 2.0, 0.0, 1.0);
}`;

export const RING_FRAG = /* glsl */ `
${GUARD}
uniform float uRingSpeed, uCrestGap, uPix, uRingPad; uniform vec3 uCamPos, uRingAt; uniform vec2 uHollowShape; uniform vec4 uKeep;
uniform float uRingSeen; // D1411 (a head by D1449): the share of the leaving fall that still stands; 1 for the feet's rings
varying vec2 vP, vC; varying vec4 vRing; varying vec2 vHollow; varying float vBold;
void main(){
  float r = length(vP); float ar = vRing.x;
  float rf = ${f(RINGS.frontStartM)} + uRingSpeed * ar;        // the front
  float Lp = vRing.z * uCrestGap * (0.5 + 0.5 * smoothstep(0.0, ${f(RINGS.growS)}, ar));
  float u = (rf - r) / Lp;                   // 0 at the front, 1 at the tail: a calm disc inside
  float inside = step(0.0, u) * step(u, 1.0);
  float uu = clamp(u, 0.0, 1.0);
  float ph = 6.2831853 * vRing.z * safePow(uu, 0.75);   // crests tightest at the leading edge
  float dph = 6.2831853 * vRing.z * 0.75 * safePow(max(uu, 0.02), -0.25) / Lp;
  float envl = sin(3.14159265 * uu) * (0.75 + 0.35 * sin(ph * 0.37 + 1.3));   // unequal crests
  float amp = vRing.w * sqrt(0.01 / max(r, 0.01)) * smoothstep(vRing.y, 0.6 * vRing.y, r);
  // A crest finer than the stamp's texture can carry is faded out, softly: the turn of the wave across one texel
  // (see settings, fineRad). Without it the tight crests at the front fell between texels and stood as speckle.
  float fine = 1.0 - smoothstep(${f(RINGS.fineRad[0])}, ${f(RINGS.fineRad[1])}, dph * fwidth(r));
  // And a crest finer than the frame can carry (see settings, seenRad): one pixel of the frame covers this much of
  // the water along the view and this much across it, and the wave turns along its own radius.
  vec2 out2 = safeNormalize2(vP);
  vec2 from = vC + vP - uCamPos.xz; float far = length(from); vec2 view = from / max(far, 1e-4);
  float alongM = (far * far + uCamPos.y * uCamPos.y) * uPix / max(abs(uCamPos.y), 1e-3), acrossM = far * uPix;
  float c = abs(dot(out2, view));
  float seen = 1.0 - smoothstep(${f(RINGS.seenRad[0])}, ${f(RINGS.seenRad[1])}, dph * (c * alongM + sqrt(max(1.0 - c * c, 0.0)) * acrossM));
  // D1882 (a), LAB: a crossing's ring keeps to its own foot (./feet.ts, crossKeep): along the row (xy) it thins from z to nothing at w, the
  // midline to its neighbour, so two rings never join into one line. The rain's and the feet's copies hold no such uniform: 0, and no cut.
  float keep = uKeep.w > 0.0 ? 1.0 - smoothstep(uKeep.z, uKeep.w, abs(dot(vP, uKeep.xy))) : 1.0;
  float slope = amp * envl * sin(ph) * dph * inside * fine * seen * keep;
  // The hollow under the landing (D227): a soft dark disc, its middle a little toward the eye, in the third channel.
  float hr = length(vP + view * (vHollow.x * uHollowShape.y));
  float hollow = vHollow.y * (1.0 - smoothstep(vHollow.x * (1.0 - uHollowShape.x), vHollow.x, hr));
  if(vBold > 0.0){
    // LAB r25: the bold ring (see settings, RINGS.bold). The place in the oval's own round measure, q; the way its
    // height falls on the water, g. A crest's top is lit and its faces slope as steeply all the way round.
    // Its stamp is wider than the tree's, which cut the hollow at its own edge: the hollow keeps that edge.
    hollow *= step(r, min(vRing.y, rf + uRingPad));
    vec2 vw = safeNormalize2(vC + uRingAt.xy - uCamPos.xz);
    vec2 q = vP - vw * (dot(vP, vw) * ${f(1 - 1 / RINGS.bold.alongView, 5)}), g = q - vw * (dot(q, vw) * ${f(1 - 1 / RINGS.bold.alongView, 5)});
    float rb = length(q), fb = ${f(RINGS.bold.startM)} + uRingSpeed * ar;
    // LAB fit 2d: the crest's breadth grows with the ring (a share of the front's distance out, from a floor, gapM at most).
    float lb = clamp(${f(RINGS.bold.breadth[0])} * fb, ${f(RINGS.bold.breadth[1])}, ${f(RINGS.bold.gapM)});
    float ub = (fb - rb) / (${f(RINGS.bold.crests)} * lb);
    float phb = 6.2831853 * ${f(RINGS.bold.crests)} * clamp(ub, 0.0, 1.0);
    float shape = step(0.0, ub) * step(ub, 1.0) * smoothstep(0.0, ${f(RINGS.bold.flat[0])}, ub) * smoothstep(1.0, ${f(RINGS.bold.flat[1])}, ub)
      * smoothstep(${f(RINGS.bold.reachM)}, ${f(0.7 * RINGS.bold.reachM)}, rb) * (1.0 - smoothstep(${f(RINGS.bold.fadeFrom * RINGS.bold.lifeS)}, ${f(RINGS.bold.lifeS)}, ar)) * smoothstep(0.0, ${f(RINGS.bold.riseS)}, ar);
    float top = exp(${f(RINGS.bold.ridge)} * (-cos(phb) - 1.0)) * (1.0 + ${f(RINGS.bold.narrowLit)} * (1.0 - lb / ${f(RINGS.bold.gapM)}));
    vec2 sv = safeNormalize2(g) * (-${f(RINGS.bold.slope)} * sin(phb) * shape);
    float tw = dot(sv, vw); // over 0: a face turned to the eye
    if(tw > 0.0) sv -= vw * (tw - ${f(RINGS.bold.faceMost)} * (1.0 - exp(-tw / ${f(RINGS.bold.faceMost)})));
    gl_FragColor = vec4(mix(out2 * slope, sv, vBold) * uRingSeen, (hollow - ${f(RINGS.bold.lit)} * top * shape * vBold) * uRingSeen, 1.0);
    return;
  }
  gl_FragColor = vec4(out2 * slope * uRingSeen, hollow * uRingSeen, 1.0);
}`;

export const CROWN_VERT = /* glsl */ `
${GUARD}${SLOT}
uniform float uCrownLife; uniform vec4 uCrownLow, uCrownTall; // the core's radius r0, r1; the high beads' rise h0, h1
uniform vec2 uPlace; // where the rain stands, metres from the sculpture's axis (the rain's own holder): a crown rises where its drop lands
uniform vec3 uClose; // the sea's own: the camera's stand on this layout's screen, and the nearness where the close read begins and is whole
varying vec3 vWp; varying vec4 vBurst; varying vec4 vSeed; varying vec3 vFall; varying vec3 vSpread;
void main(){
  float land = slotAge() - uHang - aSlot2.w; float ac = land * uS;
  float k = clamp(ac / uCrownLife, 0.0, 1.0);
  vec4 cz = aSlot.w >= 2.0 ? uCrownTall : uCrownLow;
  float core = mix(cz.x, cz.y, aSlot2.y); float rise = mix(cz.z, cz.w, aSlot2.z);
  // A crown is a burst of beads (the lead's ruling D107), each thrown its own way from the hit. It is drawn on one
  // card that faces the eye and stands on the sea: wide enough for the farthest bead at the crown's end, tall enough
  // for the highest. The card is the front half of the pipeline's ring of faces, laid flat.
  float halfW = ${f(CROWN.burst.outMS[1], 3)} * uCrownLife + ${f(1 + CROWN.burst.blobApart, 3)} * core + ${f(CROWN.burst.sizeM[1])};
  float tall = rise + 2.0 * ${f(CROWN.burst.sizeM[1])} + 2.0 * ${f(CROWN.burst.blobWide[1] * CROWN.burst.blobTall[1], 3)} * core;
  vec3 right = safeNormalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
  vec2 c = vec2(aSlot.y + slotLean() * slotY0(), aSlot.z);
  float qx = position.x * halfW; float qy = (position.y + 0.5) * tall;
  // The camera come close (see settings, CROWN.close): 0 on every layout's own screen.
  float close = smoothstep(uClose.y, uClose.z, 1.0 - min(length(cameraPosition.xz) / max(uClose.x, 1e-4), 1.0));
  vSpread = vec3(mix(1.0, ${f(CROWN.close.wide, 3)}, close), mix(1.0, ${f(CROWN.close.tall, 3)}, close), mix(1.0, ${f(CROWN.close.part, 3)}, close));
  qx *= vSpread.x; qy *= vSpread.y; // the card grows with the spread; its parts keep their own size
  vec3 wp = vec3(c.x + uPlace.x, 0.0, c.y + uPlace.y) + right * qx + vec3(0.0, qy, 0.0);
  vWp = wp; vBurst = vec4(qx, qy, ac, position.z);
  vSeed = vec4(aSlot2.y, aSlot2.z, core, sqrt(max(2.0 * uG * rise, 0.0))); // the highest bead's speed up, m/s
  // LAB, row 503: how much of the world the frame's height takes in at this landing, in metres; the spray's beads are
  // whole under the first of CROWN.burst.sprayFrameM and gone from the second (see settings).
  float frameM = 2.0 * max(-(viewMatrix * vec4(c.x + uPlace.x, 0.0, c.y + uPlace.y, 1.0)).z, 0.0) / projectionMatrix[1][1];
  vFall = vec3(uG, 1.0 - smoothstep(0.75, 1.0, k), 1.0 - smoothstep(${f(CROWN.burst.sprayFrameM[0], 3)}, ${f(CROWN.burst.sprayFrameM[1], 3)}, frameM));
  float live = slotLive() * step(${f(CROWN.fromMm, 3)}, aSlot.w) * step(0.0, land) * step(ac, uCrownLife) * (close > 0.0 ? step(abs(c.y) * close, ${f(CROWN.close.lineM)}) : 1.0);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const CROWN_FRAG = /* glsl */ `
${GUARD}${ENV}
varying vec3 vWp; varying vec4 vBurst; varying vec4 vSeed; varying vec3 vFall; varying vec3 vSpread; // how far the parts stand spread with the camera close (see settings, CROWN.close): 1 on a screen
uniform float uCrownNear; // the share of light()'s nearby lights the broken water shows: CROWN.near while a flash runs, 0 otherwise
uniform float uCrownStill; // 1 where the device asks for reduced motion (see settings, CROWN.reduced): low mounds, no thrown bead, no spray
uniform float uFallSeen; // D1411 (a head by D1449): the share of the leaving fall that still stands
uniform float uLand; // the rain's own share of its light (./weather/setup.ts), the one the marks are multiplied by: 1 where a rain keeps its light, so a crown is never brighter than the fall that raised it
uniform vec4 uBoltFoot; // the bolt's foot on the water: its x and z, the glare's reach, m, and 1 while the channel is lit (0: none)
void main(){
  if(vBurst.w < -1e-3) discard; // the back half of the ring of faces lies behind the card
  vec2 q = vBurst.xy; float t = vBurst.z; float g = vFall.x;
  // Every part's direction, speed and size come from the drop's own seed (no clock, no Math.random): it leaves the
  // hit at its own angle and speed, rises and falls back under g, and is gone when it meets the sea again. The
  // first few parts are the tall uneven blobs of broken water that stand at the hit; the rest are the fine spray,
  // a few of its beads thrown high.
  float beads = 0.0; float glint = 0.0;
  // The sun's glint on a part: a small bright place on its sun side and upper half, as on a ball of water.
  Light crownLight = light(vWp, vec3(0.0, 1.0, 0.0));
  vec2 glintAt = vec2(${f(CROWN.glint.at[0], 3)} * (dot(crownLight.sunDir, vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])) < 0.0 ? -1.0 : 1.0), ${f(CROWN.glint.at[1], 3)});
  float kAge = clamp(t / ${f(CROWN.lifeS, 3)}, 0.0, 1.0);
  float leastM = ${f(CROWN.burst.leastPx, 3)} * fwidth(q.x); // a bead is never under this share of a pixel in radius
  for(int i = 0; i < ${CROWN.burst.parts}; i++){
    float h1 = fract((float(i) + 1.0) * 0.1031 + vSeed.x * 7.31); h1 = fract(h1 * (h1 + 33.33) * 17.0);
    float h2 = fract(h1 * 61.7 + 0.37 + vSeed.y); float h3 = fract(h1 * 113.3 + 0.71);
    float h4 = fract(h2 * 47.9 + 0.13); float h5 = fract(h3 * 71.3 + 0.57);
    float ang = 6.2831853 * h1; float on; float shine;
    if(i < ${CROWN.burst.blobs}){
      float up = vSeed.w * mix(${f(CROWN.burst.blobUp[0], 3)}, ${f(CROWN.burst.blobUp[1], 3)}, h2) * mix(1.0, ${f(CROWN.reduced.rise, 3)}, uCrownStill);
      float away = ${f(CROWN.burst.blobOutMS, 3)} * h3;
      float y = up * t - 0.5 * g * t * t;
      float rx = vSpread.z * vSeed.z * mix(${f(CROWN.burst.blobWide[0], 3)}, ${f(CROWN.burst.blobWide[1], 3)}, h5);
      float ry = rx * mix(${f(CROWN.burst.blobTall[0], 3)}, ${f(CROWN.burst.blobTall[1], 3)}, h4) * mix(1.0, ${f(CROWN.reduced.tall, 3)}, uCrownStill);
      rx = max(rx, ${f(CROWN.reduced.leastPx[0], 3)} * leastM * uCrownStill); ry = max(ry, ${f(CROWN.reduced.leastPx[1], 3)} * leastM * uCrownStill); // a mound is never lost under a pixel (see settings, CROWN.reduced)
      vec2 at = vec2(cos(ang) * (away * t + ${f(CROWN.burst.blobApart, 3)} * h3 * vSeed.z), max(y, 0.0) + 0.8 * ry + sin(ang) * away * t * ${f(CROWN.burst.tilt, 3)});
      vec2 d = (q - at * vSpread.xy) / vec2(rx, ry);
      float edge = 1.0 + ${f(CROWN.burst.uneven, 3)} * sin(3.0 * safeAtan(d.y, d.x) + 6.2831853 * h2);
      on = smoothstep(edge, 0.55 * edge, length(d)) * (1.0 - ${f(CROWN.burst.blobFade, 3)} * kAge) * step(-0.25 * ry, y);
      shine = smoothstep(${f(CROWN.glint.wide, 3)}, 0.3 * ${f(CROWN.glint.wide, 3)}, length(d - glintAt));
    } else {
      float high = step(h4, ${f(CROWN.burst.highShare, 3)});
      float up = vSeed.w * mix(mix(${f(CROWN.burst.upShare[0], 3)}, ${f(CROWN.burst.upShare[1], 3)}, h2), mix(${f(CROWN.burst.highUp, 3)}, ${f(CROWN.burst.highMost, 3)}, h2), high);
      float away = mix(${f(CROWN.burst.outMS[0], 3)}, ${f(CROWN.burst.outMS[1], 3)}, h3) * mix(1.0, ${f(CROWN.burst.highOut, 3)}, high);
      float y = up * t - 0.5 * g * t * t;
      vec2 at = vec2(cos(ang) * away * t, y + sin(ang) * away * t * ${f(CROWN.burst.tilt, 3)});
      float rad = max(vSpread.z * mix(${f(CROWN.burst.sizeM[0], 5)}, ${f(CROWN.burst.sizeM[1], 5)}, h5 * h5), leastM);
      on = smoothstep(rad, rad * ${f(CROWN.burst.hard, 3)}, length(q - at * vSpread.xy)) * step(0.0, y) * mix(${f(CROWN.burst.dim, 3)}, ${f(CROWN.burst.most, 3)}, h5) * (1.0 - uCrownStill) * vFall.z;
      shine = h5 * smoothstep(${f(CROWN.glint.wide, 3)}, 0.3 * ${f(CROWN.glint.wide, 3)}, length((q - at * vSpread.xy) / rad - glintAt));
    }
    glint = mix(glint, shine, step(beads, on) * step(1e-3, on)); beads = max(beads, on);
  }
  // The fine spray: a field of beads in the space of their speeds. A bead that left the hit with the speed v stands
  // at v t - g t t / 2 now, so the speed a bead needs to stand at this pixel is known, and the field says whether
  // there is one: each place of the field holds at most one bead, by the drop's seed.
  float tt = max(t, 1e-3);
  vec2 v = vec2(q.x / vSpread.x, q.y / vSpread.y + 0.5 * g * t * t) / tt;
  vec2 cell = floor(v / ${f(CROWN.burst.fine.cellMS, 3)});
  float s1 = fract(cell.x * 0.1031 + cell.y * 0.3719 + vSeed.x * 5.3 + vSeed.y * 3.1); s1 = fract(s1 * (s1 + 33.33) * 17.0); s1 = fract(s1 * (s1 + 19.19) * 29.0);
  float s2 = fract(s1 * 61.7 + 0.37); float s3 = fract(s1 * 113.3 + 0.71); float s4 = fract(s2 * 47.9 + 0.13);
  vec2 vc = (cell + 0.5 + ${f(CROWN.burst.fine.stray, 3)} * (vec2(s2, s3) - 0.5)) * ${f(CROWN.burst.fine.cellMS, 3)};
  float plume = smoothstep(${f(CROWN.burst.fine.outMS, 3)}, 0.3 * ${f(CROWN.burst.fine.outMS, 3)}, abs(vc.x)) * smoothstep(vSeed.w, 0.8 * vSeed.w, vc.y) * mix(1.0, ${f(CROWN.burst.fine.high, 3)}, smoothstep(${f(CROWN.burst.fine.low[0], 3)} * vSeed.w, ${f(CROWN.burst.fine.low[1], 3)} * vSeed.w, vc.y));
  float fineRad = max(vSpread.z * mix(${f(CROWN.burst.fine.sizeM[0], 5)}, ${f(CROWN.burst.fine.sizeM[1], 5)}, s4 * s4), leastM);
  float fine = smoothstep(fineRad, ${f(CROWN.burst.hard, 3)} * fineRad, length((v - vc) * vSpread.xy) * tt) * step(s1, ${f(CROWN.burst.fine.share, 3)} * plume) * mix(${f(CROWN.burst.fine.cover[0], 3)}, ${f(CROWN.burst.fine.cover[1], 3)}, s4 * s4);
  fine *= (1.0 - uCrownStill) * vFall.z; // no spray under reduced motion (see settings, CROWN.reduced), none where the frame takes in too much (sprayFrameM)
  glint = mix(glint, s4 * s4 * ${f(CROWN.burst.fine.warm, 3)}, step(beads, fine) * step(1e-3, fine)); beads = max(beads, fine);
  // A splash is broken water: it scatters the sky's fills, and it is white where the one sun strikes it. A bead of
  // spray is a ball of water: it throws a glint of the sun from wherever it stands, some more than others.
  vec3 col = 0.5 * (crownLight.zenith + crownLight.horizon) * ${f(CROWN.sky, 3)};
  col += crownLight.sun * ${f(CROWN.sun, 3)} * mix(${f(CROWN.sunAll, 3)}, 1.0, glint);
  // A flash whitens the broken water (see settings, CROWN.near), by the bolt's foot: whole near it, a named share far
  // along the line and with no strike (CROWN.nearFoot).
  float nearFall = ${f(CROWN.nearFoot.far)};
  if(uBoltFoot.w > 0.0) nearFall = mix(1.0, nearFall, smoothstep(${f(CROWN.nearFoot.reach[0])}, ${f(CROWN.nearFoot.reach[1])}, length(vWp.xz - uBoltFoot.xy) / max(uBoltFoot.z, 1e-4)));
  col += crownLight.nearby * uCrownNear * nearFall;
  float a = vFall.y * clamp(beads, 0.0, 0.95);
  gl_FragColor = vec4(col * a, a) * uLand * uFallSeen;
}`;
