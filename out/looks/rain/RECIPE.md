# The rain's recipe (seat: rain; ground: src/world/weather/)

Written Dec 6, 2026, 3:51 PM MT, for the head that stands on tree 34 `6a680ecb`. Claims are labelled MEASURED,
STATED or UNKNOWN. Nothing here is a tint or a lamp: every colour is read from `light()` or from the small lights.

## What makes the look

The rain (rows `rain`, built):

- `slots.ts` `buildSlots`: the one seeded list. Every drop is a slot: where it is born on the cloud's underside,
  its size, its birth as a share of the loop. No clock, no `Math.random`.
- `shaders.ts` `RAIN_VERT`, `RAIN_FRAG`: a drop is a card drawn as a thread (its path in the shutter's time), with
  a body, a lens and a foot. `VEIL_VERT`, `VEIL_FRAG`: the column of fine rain under the cloud.
- `lean.ts` `rainLean`, `leanTan`: the lean is the wind's (D82, O31). Not to be changed without the lead's word.
- `births.ts` `rainBirths`: how many are born, and when, from the frame's object (`born`, the arrival, the rate).
- `hits.ts` `landings`: the landings the water's rings and crowns start from.
- `setup.ts` `rainUniforms`, `updateRainUniforms`, `updateRainWeather`: the frame's air into the uniforms.
- `near.ts` and `lightNearRound` (the light's, `src/world/light/env.ts`): what a drop takes of the small lights
  (the bolt), one reading at each corner of the card.

The snow (row `snow`, built in this head):

- `snow.ts` `buildFlakes`, `flakeAt`: the seeded list and the formula of the share of the loop (MOTION 3.9, 3.10).
- `flake.ts` `flakesMesh`: the closed six-armed crystal with a plate at its middle (`hubTriangles`); `grainTriangles`:
  the round grain of the small snow; `streakTriangles`: the driven flake as the shutter leaves it.
- `parts.ts` `createSnowDrawer`, `registerWeatherParts`: the drawer, through the glass's own dress (`dressGlass`).

## The settings that matter (src/world/weather/settings.ts)

- `RAIN.near.thread` 1.6: the thread's share of the small lights. The lead's ruling: it stays. At 40 every mark
  reads as a white grain (MEASURED earlier by frame mean, see the comment over the setting).
- `RAIN.near.body` 0.2: the body's share. At 1.6 fat lilac grains stood among the threads in a flash.
- `RAIN.near.under` [0.03, 0.1] m: how far a mark has fallen where it takes none of the small lights, and all.
- `RAIN.near.seen` [0.01, 0.09] m: by night, how far it has fallen where it comes to sight. Without it the marks
  that have only begun to fall crowd the belly as one pale band.
- `RAIN.land.from` 0.8: the share of a late land under which a boxed rain draws nothing (fault 132).
- `RAIN.rate`, `RAIN.reduced`: the count by the rate, half under reduced motion.
- `SNOW.count` 15, 28, 50 and `SNOW.smallPer` 2: large flakes by the snow's word, small ones to each.
- `SNOW.large.sizeM`, `SNOW.small.sizeM`: from the approved Snow against a 0.6 m cloud, over MOTION 3.9's start.
- `SNOW.lean.share` 0.05 up to `SNOW.lean.calmMph` 6: the share of the kit's lean law the path takes (ruled by the
  lead Dec 6, 4:27 PM MT: it stands, by the picture). From 6 mph the angle goes smoothly to the driving snow's path at
  35 mph: 4.9, 22.1, 59.4 and 80.0 degrees from the plumb at 6, 15, 25 and 35 mph (MEASURED by `snowLeanTan`).
- `SNOW.shape`: `wide` 0.06, `thick` 0.16 (the two sides of a ridge take the light apart), five pairs of barbs,
  `hub` 0.14, `grainSplit` 1 (a grain of 80 faces; 20 reads as a six-sided chip).
- `SNOW.glass`: `rim` 14, `glint.gain` 60, `frost.fill` [9, 70, 0], `frost.facet` 0.7. The frost's colour is the sky's
  fill of `light()`; under the snow's cover the sun adds next to nothing (with the fill at 0 and the sun at 400 the
  flakes went dark navy, MEASURED by the still).
- `SNOW.glass.frost`: the frosted body. `fill` is how much of light()'s horizon and zenith fills it throws back.
- `SNOW.driving`: from 35 mph of the object's own wind; `count`, `sizeM`, `wide`, `streak` shape the flecks.

## Tried and failed

- The small lights at 40 on the thread: every mark a white grain. At 4 the frame's mean rose past the rain's share.
- Six faced readings of the small lights where one round reading does: the same look, six loops for one.
- The body at the thread's share (1.6): fat lilac grains in a flash.
- The near light whole at the belly: a dense white fringe in the first 60 px under it.
- The snow as clear glass (no frosted body): dark silhouettes. With the zenith fill alone: saturated blue.
- The frost at twice the fill ([16, 120, 0], facet 0.5): near white, but every face clips, so the flake is flat again
  and glows. At rim 4 and glint 20 with a thin flake (thick 0.1): no glow, and a flat periwinkle cut-out.
- The rim at 30 with the glint at 120: white ridge lines, and a halo round every flake.
- The kit's lean law whole on the snow: every flake at the 60 degree cap at 6 mph, which the picture does not show.
- The driving snow as stars, and as the whole of the shutter's path: stars do not read as driven, whole paths read
  as long hard slivers.

## Cost

- The rain's round reading against the six faced readings: measured as a paired number for the report of
  Dec 6, 2:27 PM MT; the figure is not restated here (UNKNOWN in this file).
- The snow, MEASURED Dec 6, 2026, 4:48 PM MT, as a PAIRED number: `kind=snow` in capture from frame 241, one browser,
  a page on each build, the frames drawn turn about (base, make; make, base; ...), five pairs a size after one left
  out, every draw of a frame timed and summed. Base: the same tree with no flake handed to the drawer; make: the tree
  with the falling snow at `moderate` (28 large flakes and 56 grains, 11 draws a pass). This machine draws by
  software, so the figures are its own and only their ratio travels.
  - Desktop: base median 10,004 ms (9,925 to 10,231), make median 10,151 ms (10,105 to 10,230); make less base, pair
    by pair, median 174 ms (-126 to 305): about 1.7 in 100 of the frame, inside the pairs' spread.
  - iPhone: base median 6,623 ms (6,566 to 6,707), make median 6,678 ms (6,597 to 6,793); make less base, pair by
    pair, median -27 ms (-55 to 226): inside the spread.
  - The driving snow (240 flecks, 30 draws a pass): UNKNOWN, not measured.
  To measure again: a scratch on the pattern of `lab/glass/pt-pair.scratch.mjs` (scratch, not kept) with `SIZE`,
  `KIND=snow` and `BASE_DIST=<base>/dist`.

## How another unit takes it

- A falling or driven thing made of small bodies: register a drawer as `parts.ts` does
  (`register('<part>', factory)` inside `registerWeatherParts`), build the list with a named stream of
  `src/world/shared/seed.ts`, place by the loop's share, draw through `dressGlass` in groups of `GLASS.piecesMost`.
- The births of any falling thing: `import { rainBirths } from 'src/world/weather/births'`.
- The small lights on any mark: `lightNearRound(position)` in the shader (the light's), times a named share.
- A boxed rain over a land that comes late: the land's hearer calls `rainLandCame(frame.objects, share)`.
