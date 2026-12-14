// The storm sea (kit/spec/MOTION.md 3.20, picture Hurricane: "a storm sea"; approved Showcase Hurricane: tall
// peaked waves, white breaking crests with foam trailing behind them, on a dark slate sea). Drawn by the sea's own
// pass (./shaders.ts, backgroundFrag) as the pans of ice are (./pans.ts): no pass, no target and no body of its own.
// The pipeline hands one uniform, uStorm, the storm's share of this frame's sea by kind (1 for `hurricane`, 0 for
// every other kind, between the two across a change of kind); with 0 nothing of this is read, so every other
// kind's sea is what it was, to the bit. Before this file the water never read the wind: `hurricane` at 81 mph
// drew the sea of `rain` at 8 mph.
//
// A FIRST MAKING (the lead's order of Dec 11, 2026, 12:52 PM MT: a part that is MISSING is built first, the look
// after). What it lacks: the waves have no height (the sea is one level face, so no wave hides another and the
// horizon is a straight line where the picture's is broken by crests), the foam does not trail down the back of a
// wave or streak along the wind, no spray is torn from a crest, and the waves do not run faster in the wind.
// Every number below is a starting number, set by eye on one still beside the picture; none is measured.

import { f } from './num';
import { WATER } from './settings';
import { exposureOf } from '../sky/air';
import { isWarmKind } from './dusk';

export const STORM = {
  /** The kinds whose sea is a storm, each with its share (1: whole). */
  kinds: { hurricane: 1, blizzard: 0.8, tornado: 0.7, dust: 1, windy: 0.75 } as Readonly<Record<string, number>>,
  // Each storm kind's own look (a FIRST MAKING of Dec 11, 2026 for the film's shots 13, 16 and 18, whose seas stood
  // level where the approved Showcase Blizzard, Dust and Tornado have a rough sea): `body`, the light its waves'
  // faces give back (see `body` below; hurricane's is the one measured there), and `foam`, the share of the white
  // on its crests (dust's picture has tan crests and no white).
  looks: {
    hurricane: { body: [0.084, 0.2, 0.34], foam: 1 },
    blizzard: { body: [0.07, 0.16, 0.28], foam: 1 },
    tornado: { body: [0.05, 0.13, 0.12], foam: 0.7 },
    dust: { body: [0.3, 0.19, 0.08], foam: 0 },
    // Windy (28 mph: MOTION 2.2's row "white foam crests are more extensive"; approved Showcase Windy: a rolling blue
    // sea with white breaking crests under a bright sky).
    windy: { body: [0.05, 0.17, 0.36], foam: 1 },
  } as Readonly<Record<string, { body: readonly [number, number, number]; foam: number }>>,
  // The layout's own two sets of waves stand this many times steeper in a storm: the long set, then the fine
  // ripple. (With both at 3, the fifth still of Dec 11, 2026, the fine ripple stood near the foot in an even
  // crossed weave.)
  ownTimes: [3, 1.4] as [number, number],
  // The storm's swell: the long set read once more, `timesLonger` times longer, turned by its own angle and moved
  // by its own offset so its crests are not the long set's (as the close swell is, ./settings.ts closeSwell), its
  // slope times `gain`.
  // `peakM`: the swell is read not where the pixel lies but this far down its own slope (metres for a slope of one),
  // as a wave's water is carried toward its crest: the crests stand narrow and peaked, the troughs broad.
  swell: { timesLonger: 2.5, gain: 22, turnDeg: 41, offsetM: [0.9, 2.3] as [number, number], peakM: 0.35 },
  // The storm sea from high up (see ./settings, WATER.high): the swell's tile is 8 m a side and from Places' camera on
  // iPhone (2.047 m up) its repeat stood as dark columns to the horizon. With the camera above WATER.high.fromM the
  // swell is read once more, turned by its own angle, longer by its own share and moved, peak and foam with it, and
  // the two take turns by the same noise as the long set's two reads, the other way round. Nothing read with the camera low.
  high: { turnDeg: -23, timesLonger: 1.37, offsetM: [2.9, 5.3] as [number, number] },
  // `closeLonger` (the film's shots 13, 16, 18 and 19, the close view; the lead, Dec 11, 2026, 3:03 PM MT, "the
  // film's shots of the sea"). The close camera stands by the glass with a long lens, and the sea it shows lies far
  // behind the sculpture: the storm's swell, fitted to Now's foot, stood there as a level sea under a fine net of
  // ripples where the approved Showcase Blizzard, Dust, Tornado and Hurricane have a rough sea of waves a third of
  // the frame long. With the camera close the swell is read this many times longer, its
  // slope kept, so its waves stand that much higher and longer; its peak and its foam's step follow. 1 times with
  // the camera at rest: no pixel of Now moves. By eye on stills of hurricane and tornado (Dec 11, 2026): 4 times
  // stood as flat grey sheets with blue channels and white dabs, 2 times as a rolling sea.
  // `closeFrom`: the camera's nearness (1 less its distance from the axis over the screen's own stand) where the
  // longer swell begins and where it is whole. The sea's own close share is whole at nearness 0.3, half way through
  // the film's dive, where the water at the foot is still near: with the longer swell by that share the dive's
  // middle stood in flat white and blue sheets as wide as the frame (my still of Dec 11, 2026). MEASURED by a lab
  // build on Desktop: the nearness is 0.45 to 0.65 with the dive whole and under 0.45 at three quarters of it.
  closeLonger: 2, closeFrom: [0.3, 0.45] as [number, number],
  // `closeLongerBy`: a kind's own times, where its picture's close sea is not hurricane's rolling one. Tornado (the
  // film's shot 18; the lead, Dec 12, 2026, 1:49 PM MT: "a pale smooth mirror for the picture's dark chop"): the
  // approved Showcase Tornado has a chop of small wavelets, some 0.4 m long on this plane by the frame's own lens
  // (ESTIMATED from the picture), where the swell at 2 times is 2 m long and stood as smooth streaks the frame
  // wide. My three stills of Dec 12, 2026 with the close sky dark: 2 times long streaks, 1 time shorter crests
  // still broad, 0.5 times a net of small wavelets with small white dabs. A FIRST MAKING.
  closeLongerBy: { tornado: 0.5, dust: 1 } as Readonly<Record<string, number>>,
  // `closeSteepBy`: a kind's own times the swell's slope stands steeper with the camera close (1 for a kind with
  // none; the foam's reading is not touched). Tornado: at 0.5 times long its wavelets were a net of thin pale lines
  // on a dark sea, their faces too level to turn the mirrored ray off the dark sky; 2 times steeper the faces that
  // rise to the eye stand lit as areas, with dark between (my two stills of Dec 12, 2026). A FIRST MAKING.
  closeSteepBy: { tornado: 2 } as Readonly<Record<string, number>>,
  // The white of a breaking crest. A crest is where the swell's slope falls fastest across the water (its two
  // slopes' fall over `stepM` either way, summed): foam begins where that fall is `crest[0]` and is whole by
  // `crest[1]`. Its edge is broken by the fine set's own ripple (`ragged` of the fall). `white` is the foam's own
  // colour; its light is the low sky's soft read over the foam's own place on the screen (`lowSky`, the ray's
  // height), times `lift`, and the sun's by `sun`. (Lit by the zenith's and the horizon's light alone the foam
  // stood no paler than the sea's pale faces under this kind's dark sky: the first still, Dec 11, 2026.)
  // `lift` is large because this kind's low sky is dark navy today where the picture's is pale; it falls when the
  // kind's sky is made.
  // The wave's own body. A face that rises away from the eye is looked into, and gives back the light the water
  // scatters under it: `colour` (the pass's own linear light) added in full where the slope along the view is `by`
  // and over, nothing on a face that falls away. (Third still, Dec 11, 2026: the sea's middle fifth stood at rgb
  // 6 13 27 where the picture's is 39 60 76, with the darkest tenth alike, 5 12 25 and 9 22 33; with a third of
  // this colour, the fourth still, it stood at 13 27 43; with `by` 0.25 and the fine ripple at 1.4 times, the
  // sixth, at 15 30 47.)
  // `fitSunDeg`, `nightFall` (DATA, Dec 11, 2026, 6:55 PM MT, a live page with Denver windy after dark: "the Map's
  // sea is a frame-wide zebra of pale blue streaks"; "Now's water shows broad white streaks too"). The body's light
  // was one fixed light whatever the hour, and the night's exposure is 12 times the day's (the sky's `exposureOf`),
  // so after dark the faces stood 12 times as bright on a navy sea. The light is the kind's own with the sun at
  // `fitSunDeg` and over (the exposure is no greater anywhere above it, so no day frame moves); under it the light
  // falls as the exposure rises, by the power `nightFall` (over 1: the water gives back less after dark than a
  // lamp would). Starting numbers, by eye on one still.
  body: { by: 0.12, fitSunDeg: 7.5, nightFall: 1.6 }, // the colour is the kind's own (`looks`)
  // `closeSky` (the film's shot 18, the close view under tornado, judged against the approved Showcase Tornado: a
  // dark green sea under a pale band of sky at the line. Ours stood there as a smooth pale mirror: with the camera
  // close every sea gives back the LOW sky (./settings.ts, skyLow, fitted to rainbow's close-up), and this kind's low
  // sky is its one pale band). A FIRST MAKING of Dec 12, 2026 by order 278. By kind: the height the sky is read at
  // with the camera close, times the mirrored ray's own (over 1: the dark overhead, as a chop too fine to draw gives
  // back), in place of the layout's skyLow; by the nearness, so with the camera at rest nothing moves. A starting
  // number, by eye on one still beside the picture.
  // Tornado, Dec 12, 2026, with its finer chop (closeLongerBy): at 3 the wavelets' lit lines were hair thin, at 1.8 broader, by eye on two stills.
  closeSky: { tornado: 1.8, blizzard: 3 } as Readonly<Record<string, number>>,
  // `mud` (the film's shot 16, the close view under dust, judged against the approved Showcase Dust: a sea of dark
  // brown hollows under lit amber crests. Ours stood there as one level tan sheet: this kind's sky is tan all the way
  // round, its deep colour is tan and its body's light is tan, so a wave's face gave back the same tan whichever way
  // it leaned). A FIRST MAKING of Dec 12, 2026 by order 278 (a part that shows as a blank is built first, the look
  // after). Muddy water is not a mirror: a face that rises to the eye is in its own shade under a sky lit from
  // behind it. `kinds`: the share of this by kind (0 for every kind but dust: nothing of it is read). `keep`: the
  // share of the sea's colour such a face keeps where the slope along the view is `by` and over. `crest`: the colour
  // of the crest's own line, where another storm's foam would stand (the same fall across the water), lit by the low
  // sky before the eye times `lift`, laid over the sea by `share`. Starting numbers, by eye on one still beside
  // the picture; none is measured.
  mud: { kinds: { dust: 1 } as Readonly<Record<string, number>>, keep: 0.22, by: 0.08, crest: [0.95, 0.62, 0.28] as [number, number, number], lift: 3.2, share: 0.8 },
  // `steep` (the lead, Dec 11, 2026, 3:03 PM MT: "on the Map under hurricane the storm's sea reads as large light and
  // dark blotches at the Map's scale; a calmer first form there"). The storm's swell, its steeper chop, its body's
  // light and its foam are all fitted to Now's level camera, where a wave is a wall a few plates long. Under the
  // Map's camera, 60 degrees down, the same swell is as long as a state and stands as blotches with white bars. The
  // storm's own share of the slope, of the body's light and of the foam is multiplied by this under the steep
  // camera, by the same gate as WATER.steepCam (fromDeg to byDeg of the camera's pitch): 1 times under every level
  // camera (no pixel of Now moves), this share by the Map at rest. A first form: the storm still reads rougher
  // and darker than a calm day's Map, but as a chop, not as hills.
  steep: 0.3,
  // `before` (KINDS, Dec 11, 2026, 3:41 PM MT: "the week's words stand on white glints"; TYPE, 5:42 PM). On a frame
  // with plates the water nearer the eye than the plates is where the week's words stand. There a crest is a few
  // plates long on the screen and its foam stood as broad smooth white patches under the words (proven: with the
  // foam at 0 the white there was 0.0 % of the pixels, 1.4 to 2.8 % with it). The foam keeps the share `keep`
  // nearer the eye than `from` times the plates' depth and is whole by `by` times it. A frame with no plate (the
  // Map, the film's shots with no week) keeps all its foam. A first form: the picture's near foam is thin lace,
  // ours has no lace yet, so the near water goes dark rather than white.
  before: { keep: 0.15, from: 0.8, by: 0.97 },
  // By the page's pixel (KINDS, Dec 11, 2026, 10:57 PM MT, a still of iPhone Now under Windy at 3 times the pixels:
  // "the week's words stand on white foam"). The crest was read from the copy of the tile that fits the screen's
  // pixel, so a screen with 3 times the pixels read a sharper copy, whose slopes fall faster: MEASURED on main
  // f51c0441, iPhone Now under Windy, frame 0, the lowest 15 % of the frame, white 4.05 % of the pixels at 1 time and
  // 10.36 % at 3 times. The foam's two reads (the crest's fall and the ragged edge) take the copy that fits the
  // page's own pixel (the screen's pixel times the screen's pixels to one of the page's), so the sea carries the
  // same foam on every screen; at 1 time nothing moves.
  foam: { stepM: 0.05, crest: [0.2, 0.42] as [number, number], ragged: 0.5, white: [0.86, 0.9, 0.94] as [number, number, number], lowSky: 0.04, lift: 9, sun: 0.6 },
  // LAB (the lead's rulings D1841 and D1845, Dec 14, 2026; the type seat's find): the words over the sea on a phone on
  // its side. A breaking crest's white crossed the week row and the lower readings. Under a word's box alone the foam
  // keeps foamRow.keep of its share; everywhere else it is whole. The boxes are the type seat's MEASURED ones, CSS px:
  // under 375 px of height the row stands in the right column (from 333 px to 22 px short of the right edge, 69 to
  // 13 px over the foot); from 375 px it runs across the foot (0.035 of the width in from each side, 58 to 17 px
  // over the foot). The lower readings' line stands 12 to 214 px from the left, 273 to 292 px from the top.
  // Each box is padPx wider, and the foam comes back whole over softPx inside its edge. Off Short frames: no box.
  foamRow: { keep: 0.7, padPx: 8, softPx: 8, tallFrom: 375, column: { left: 333, right: 22, top: 69, foot: 13 }, across: { side: 0.035, top: 58, foot: 17 }, readings: { left: 12, right: 214, top: 273, foot: 292 } },
} as const;

/** The storm's share of a kind's sea: 0 for every kind but a storm's. */
export function seaStorm(kind: string | null): number {
  return kind == null ? 0 : (STORM.kinds[kind] ?? 0);
}

/**
 * What the sea's pass is handed for a kind: the storm's share, its body's light times that share (red, green,
 * blue) and its foam's share times that share. All 0 for every kind but a storm's, so a change of kind mixes them.
 */
export function seaStormLook(kind: string | null, warmDusk = 1): [number, number, number, number, number] {
  const share = seaStorm(kind);
  const look = kind == null ? undefined : STORM.looks[kind];
  if (share === 0 || !look) return [0, 0, 0, 0, 0];
  const body = isWarmKind(kind) ? share * warmDusk : share; // a warm kind's body is the sun's light in its air: gone at dusk (./dusk.ts)
  return [share, look.body[0] * body, look.body[1] * body, look.body[2] * body, look.foam * share];
}

/** The times a kind's storm swell is read longer with the camera close (see STORM.closeLonger, closeLongerBy). */
export function stormCloseLonger(kind: string | null): number {
  return kind == null ? STORM.closeLonger : (STORM.closeLongerBy[kind] ?? STORM.closeLonger);
}

/** The close swell of a kind for the frame: its times longer, then its slope's times steeper (see STORM.closeLongerBy, closeSteepBy). */
export function stormCloseSwell(kind: string | null): [number, number] {
  return [stormCloseLonger(kind), kind == null ? 1 : (STORM.closeSteepBy[kind] ?? 1)];
}

/** The height a storm kind's sea reads the sky at with the camera close (see STORM.closeSky), or null for a kind with none. */
export function stormCloseSky(kind: string | null): number | null {
  return kind == null ? null : (STORM.closeSky[kind] ?? null);
}

/** The mud's share of a kind's sea (see STORM.mud): 0 for every kind but dust. */
export function seaStormMud(kind: string | null): number {
  return kind == null ? 0 : (STORM.mud.kinds[kind] ?? 0);
}

/** The share of the body's light that stands with the sun at this height: 1 by day, less after dark (see `body`). */
export function stormBodyShare(sunAltitudeDeg: number): number {
  if (!Number.isFinite(sunAltitudeDeg)) return 1;
  return Math.min(1, exposureOf(STORM.body.fitSunDeg) / exposureOf(sunAltitudeDeg)) ** STORM.body.nightFall;
}

const TURN = (STORM.swell.turnDeg * Math.PI) / 180;
const TURN_HIGH = (STORM.high.turnDeg * Math.PI) / 180;

// The slope: read after the two sets and the close swell are summed into `sl`, before the normal is made. It
// leaves `stormFoam`, the foam's share at this pixel, and `stormFace`, the face the body's light reads, for the colour.
export const STORM_SLOPE_GLSL = /* glsl */ `
    float stormCrest = 0.0; // the mud's crest (settings above, mud)
    float stormFoam = 0.0, stormFace = 0.0, stormSteep = 1.0;
    if(uStorm > 0.0){
      stormSteep = mix(1.0, ${f(STORM.steep, 3)}, smoothstep(${f(Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180), 5)}, ${f(Math.sin((WATER.steepCam.byDeg * Math.PI) / 180), 5)}, uCamWorld[2].y)); // the Map's scale (settings above, steep): 1 under a level camera
      mat2 turnT = mat2(${f(Math.cos(TURN), 5)}, ${f(Math.sin(TURN), 5)}, ${f(-Math.sin(TURN), 5)}, ${f(Math.cos(TURN), 5)});
      float nearT = 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0);
      float closeT = mix(1.0, uSwellClose.x, smoothstep(${f(STORM.closeFrom[0], 3)}, ${f(STORM.closeFrom[1], 3)}, nearT)); // the close view's longer swell (settings above, closeLonger)
      float closeSteepT = mix(1.0, uSwellClose.y, smoothstep(${f(STORM.closeFrom[0], 3)}, ${f(STORM.closeFrom[1], 3)}, nearT)); // the close view's steeper swell, by kind (settings above, closeSteepBy)
      float longerT = ${f(STORM.swell.timesLonger, 3)} * closeT;
      float lodT = clamp(log2(max(reach / float(FOOTA) / (uTile.z * longerT), 1.0)), 0.0, top);
      vec2 qT = turnT * p.xz + vec2(${f(STORM.swell.offsetM[0], 3)}, ${f(STORM.swell.offsetM[1], 3)});
      vec2 alongT = turnT * along;
      float tileT = uTile.x / longerT;
      vec2 slT = vec2(0.0);
      float gainT = uStorm * stormSteep * ${f(STORM.swell.gain, 3)};
      // The peak: one read where the pixel lies gives the slope it is carried down by.
      qT -= (textureLod(uSea, qT * tileT, lodT).rg - 0.5) * (${f(STORM.swell.peakM, 3)} * closeT * gainT / TILE_GAIN_T);
      for(int j = 0; j < FOOTA; j++) slT += textureLod(uSea, (qT + alongT * (((float(j) + 0.5) / float(FOOTA) - 0.5) * reach)) * tileT, lodT).rg - 0.5;
      vec2 swT = slT * turnT;
      // From high up (settings above, high): the swell's second read, its own peak, and the share each takes here.
      float ownT = 1.0, otherT = 0.0; vec2 qU = vec2(0.0); float tileU = 0.0;
      if(high > 0.0){
        mat2 turnU = mat2(${f(Math.cos(TURN_HIGH), 5)}, ${f(Math.sin(TURN_HIGH), 5)}, ${f(-Math.sin(TURN_HIGH), 5)}, ${f(Math.cos(TURN_HIGH), 5)});
        float longerU = longerT * ${f(STORM.high.timesLonger, 3)};
        float lodU = clamp(log2(max(reach / float(FOOTA) / (uTile.z * longerU), 1.0)), 0.0, top);
        qU = turnU * p.xz + vec2(${f(STORM.high.offsetM[0], 3)}, ${f(STORM.high.offsetM[1], 3)});
        vec2 alongU = turnU * along; tileU = uTile.x / longerU;
        qU -= (textureLod(uSea, qU * tileU, lodU).rg - 0.5) * (${f(STORM.swell.peakM, 3)} * closeT * gainT / TILE_GAIN_T);
        vec2 slU = vec2(0.0);
        for(int j = 0; j < FOOTA; j++) slU += textureLod(uSea, (qU + alongU * (((float(j) + 0.5) / float(FOOTA) - 0.5) * reach)) * tileU, lodU).rg - 0.5;
        ownT = mix(1.0, sin(turnsH), high); otherT = high * cos(turnsH);
        swT = swT * ownT + (slU * turnU) * otherT;
      }
      sl += (slA * (chop.x * ${f(STORM.ownTimes[0] - 1, 3)} / float(FOOTA)) + slB * (chop.y * ${f(STORM.ownTimes[1] - 1, 3)} / float(FOOTB))) * (uStorm * stormSteep / TILE_GAIN_T) + swT * (gainT / float(FOOTA) / TILE_GAIN_T * closeSteepT);
      // The face the body's light reads: the slope toward the eye without the fine ripple, whose even rows near the
      // foot drew a weave in that light (seventh still).
      stormFace = dot(sl, along) - dot(slB, along) * (chop.y * ${f(STORM.ownTimes[1], 3)} / float(FOOTB) / TILE_GAIN_T);
      // The crest: the swell's slope falling across the water, by two differences either way.
      float eT = ${f(STORM.foam.stepM, 4)} * closeT;
      // The foam is read by the page's own pixel, not the screen's (settings above, foam: by the page's pixel).
      float pageT = 1.0 / max(uCam.x * uPix, 1e-6);
      float lodF = max(clamp(log2(max(reach * pageT / float(FOOTA) / (uTile.z * longerT), 1.0)), 0.0, top), 1.0);
      float fallT = (textureLod(uSea, (qT - vec2(eT, 0.0)) * tileT, lodF).r - textureLod(uSea, (qT + vec2(eT, 0.0)) * tileT, lodF).r
                   + textureLod(uSea, (qT - vec2(0.0, eT)) * tileT, lodF).g - textureLod(uSea, (qT + vec2(0.0, eT)) * tileT, lodF).g) * (gainT / TILE_GAIN_T);
      if(otherT > 0.0){
        float lodG = max(clamp(log2(max(reach * pageT / float(FOOTA) / (uTile.z * longerT * ${f(STORM.high.timesLonger, 3)}), 1.0)), 0.0, top), 1.0);
        fallT = fallT * ownT + (textureLod(uSea, (qU - vec2(eT, 0.0)) * tileU, lodG).r - textureLod(uSea, (qU + vec2(eT, 0.0)) * tileU, lodG).r
                   + textureLod(uSea, (qU - vec2(0.0, eT)) * tileU, lodG).g - textureLod(uSea, (qU + vec2(0.0, eT)) * tileU, lodG).g) * (otherT * gainT / TILE_GAIN_T);
      }
      float raggedT = (textureLod(uSea, p.xz * uTile.y, max(clamp(log2(max(foot * footK * pageT / uTile.w, 1.0)), 0.0, top), 1.0)).b - 0.5) * (${f(STORM.foam.ragged, 3)} * gainT / TILE_GAIN_T);
      stormFoam = uStormLook.a * stormSteep * smoothstep(${f(STORM.foam.crest[0], 4)}, ${f(STORM.foam.crest[1], 4)}, fallT + raggedT);
      // Before the plates (settings above, before): the foam's share under the week's words; whole with no plate (uRow.y 0).
      float beforeT = dot(p.xz - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz));
      stormFoam *= mix(1.0, mix(${f(STORM.before.keep, 3)}, 1.0, smoothstep(uStand.x * ${f(STORM.before.from, 3)}, uStand.x * ${f(STORM.before.by, 3)}, beforeT)), step(1e-4, uRow.y));
      // The mud's crest (settings above, mud): the same line a foam would stand on, with the kind's own share; nothing read with no mud.
      if(uMud > 0.0) stormCrest = uMud * stormSteep * smoothstep(${f(STORM.foam.crest[0], 4)}, ${f(STORM.foam.crest[1], 4)}, fallT + raggedT)
        * mix(1.0, mix(${f(STORM.before.keep, 3)}, 1.0, smoothstep(uStand.x * ${f(STORM.before.from, 3)}, uStand.x * ${f(STORM.before.by, 3)}, beforeT)), step(1e-4, uRow.y));
    }
`;

// The colour: read after the sea's own colour is whole, before the horizon's row. The wave's own body first, on
// the faces looked into. The foam is a white face turned
// up, lit by the low sky before the eye and the sun of the one light(); under a plate there is none.
/**
 * LAB (D1841, D1845): the words' boxes over the sea on a frame of `width` by `height` CSS px whose layout is Short, as
 * [x0, y0, x1, y1] shares of the picture from its left and its FOOT (the sea's own vUv), the week row's then the lower
 * readings'; and the soft edge as shares of the width and the height.
 */
export function foamBoxes(width: number, height: number): { row: [number, number, number, number]; readings: [number, number, number, number]; soft: [number, number] } {
  const R = STORM.foamRow, pad = R.padPx, tall = height >= R.tallFrom;
  const [left, right, top, foot] = tall ? [R.across.side * width, R.across.side * width, R.across.top, R.across.foot] : [R.column.left, R.column.right, R.column.top, R.column.foot];
  return {
    row: [(left - pad) / width, (foot - pad) / height, (width - right + pad) / width, (top + pad) / height],
    readings: [(R.readings.left - pad) / width, (height - R.readings.foot - pad) / height, (R.readings.right + pad) / width, (height - R.readings.top + pad) / height],
    soft: [R.softPx / width, R.softPx / height],
  };
}

export const STORM_COLOUR_GLSL = /* glsl */ `
    if(uStorm > 0.0) col += uStormLook.rgb * (stormSteep * (1.0 - m.a) * smoothstep(0.0, ${f(STORM.body.by, 3)}, stormFace));
    if(uStorm > 0.0) if(uMud > 0.0){
      // The mud (settings above, mud): the face that rises to the eye in its own shade, then the crest's lit line.
      col *= 1.0 - uMud * stormSteep * (1.0 - m.a) * ${f(1 - STORM.mud.keep, 3)} * smoothstep(0.0, ${f(STORM.mud.by, 3)}, stormFace);
      if(stormCrest > 0.0) col = mix(col, vec3(${f(STORM.mud.crest[0], 3)}, ${f(STORM.mud.crest[1], 3)}, ${f(STORM.mud.crest[2], 3)})
        * (skySoft(safeNormalize(vec3(d.x, ${f(STORM.foam.lowSky, 3)}, d.z))) * ${f(STORM.mud.lift, 3)}), stormCrest * (1.0 - under) * ${f(STORM.mud.share, 3)});
    }
    if(stormFoam > 0.0){
      Light Lf = light(p, n);
      vec3 foamLit = vec3(${f(STORM.foam.white[0], 3)}, ${f(STORM.foam.white[1], 3)}, ${f(STORM.foam.white[2], 3)})
        * (skySoft(safeNormalize(vec3(d.x, ${f(STORM.foam.lowSky, 3)}, d.z))) * ${f(STORM.foam.lift, 3)} + Lf.sun * (${f(STORM.foam.sun, 3)} * max(dot(n, Lf.sunDir), 0.0)));
      // LAB: the words over the sea on a phone on its side (settings above, foamRow): the foam thins under a word's box alone.
      vec2 rowIn = smoothstep(vec2(0.0), uFoamSoft, min(vUv - uFoamRow.xy, uFoamRow.zw - vUv)), readIn = smoothstep(vec2(0.0), uFoamSoft, min(vUv - uFoamRead.xy, uFoamRead.zw - vUv));
      col = mix(col, foamLit, stormFoam * (1.0 - under) * (1.0 - ${f(1 - STORM.foamRow.keep, 3)} * max(rowIn.x * rowIn.y, readIn.x * readIn.y)));
    }
`;
