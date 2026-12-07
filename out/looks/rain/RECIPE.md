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
- `flake.ts` `flakesMesh`: the closed six-armed crystal; `streakTriangles`: the driven flake as the shutter leaves it.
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
- `SNOW.lean.share` 0.05: the share of the kit's lean law the path takes (1 is the law whole; the lead's to rule).
- `SNOW.glass.frost`: the frosted body. `fill` is how much of light()'s horizon and zenith fills it throws back.
- `SNOW.driving`: from 35 mph of the object's own wind; `count`, `sizeM`, `wide`, `streak` shape the flecks.

## Tried and failed

- The small lights at 40 on the thread: every mark a white grain. At 4 the frame's mean rose past the rain's share.
- Six faced readings of the small lights where one round reading does: the same look, six loops for one.
- The body at the thread's share (1.6): fat lilac grains in a flash.
- The near light whole at the belly: a dense white fringe in the first 60 px under it.
- The snow as clear glass (no frosted body): dark silhouettes. With the zenith fill alone: saturated blue.
- The kit's lean law whole on the snow: every flake at the 60 degree cap at 6 mph, which the picture does not show.
- The driving snow as stars, and as the whole of the shutter's path: stars do not read as driven, whole paths read
  as long hard slivers.

## Cost

- The rain's round reading against the six faced readings: measured as a paired number for the report of
  Dec 6, 2:27 PM MT; the figure is not restated here (UNKNOWN in this file).
- The snow: UNKNOWN. Not measured. STATED from the code: `SNOW.perDraw` 8 flakes a draw, so the falling snow at
  `moderate` (84 flakes) is 11 draws a pass and the driving snow (240) is 30 draws a pass, each through the glass's
  passes. To measure: `BASE_DIST=<base>/dist node lab/glass/pt-pair.scratch.mjs` drawn turn about (scratch, not kept).

## How another unit takes it

- A falling or driven thing made of small bodies: register a drawer as `parts.ts` does
  (`register('<part>', factory)` inside `registerWeatherParts`), build the list with a named stream of
  `src/world/shared/seed.ts`, place by the loop's share, draw through `dressGlass` in groups of `GLASS.piecesMost`.
- The births of any falling thing: `import { rainBirths } from 'src/world/weather/births'`.
- The small lights on any mark: `lightNearRound(position)` in the shader (the light's), times a named share.
- A boxed rain over a land that comes late: the land's hearer calls `rainLandCame(frame.objects, share)`.
