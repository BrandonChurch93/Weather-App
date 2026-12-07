# The rain's recipe (seat: rain; ground: src/world/weather/)

Written Dec 6, 2026, 3:51 PM MT; the ice's lines added 6:11 PM MT for head `2ab1dfa5` on tree 34 `c2ac51d1`. Claims are labelled MEASURED,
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

The ice's fall (row `ice-fall`, built Dec 6, 2026, plain first):

- `ice.ts` `buildIceFall`, `iceAt`: one seeded list; a slot is an icicle's drip, a drop of the freezing rain or a
  pellet of sleet, dealt by share, and its place is a formula of the share of the loop (MOTION 3.11). `buildIceBeads`,
  `beadAt`: the beads that lie on the plate.
- `parts.ts` `createIceFallDrawer`: the drawer, round bodies through `dressGlass`. `icePlateOf`: the plate's place,
  read from the frame's `ice-plate` object, its top by the water's own `ICE_PLATE.thick` (an import, no copy).

The boxed rain's patch (the Map; added Dec 6, 2026, 11:55 PM MT for head `a046674d` on tree 34 `fac8297a`):

- `setup.ts` `patchLight`, `updateRainUniforms` (`uPatch`, `uPatchLight`): where the patch lies (the box's floor,
  past its foot by `RAIN.patch.reach`, its middle downwind by `leanTan` over the box's fall) and how strong it is
  (the rain's class by `byRate`, and the box's height by `fallM`: the Storm's and the Warning's 0.036 m throw none).
- `shaders.ts` `VEIL_VERT`, `VEIL_FRAG`: the veil's own draw laid flat on the floor when `uPatchLight.y` is over 0;
  a soft body opened by wisps along the wind, and two layers of sparks. No draw added.
- ITS LIGHT (changed Dec 7, 2026, 1:00 AM MT, head `c1c3cf33`; the lead's rulings of 12:33, 12:37 and 12:42 AM MT;
  `kit/03-METHOD.md` line 73: light the weather itself makes): `RAIN.patch.hue` times `RAIN.patch.light` (by the
  rain's class) over the frame's own exposure, which the pipeline hands on its one line (`exposure:` in the object
  `updateRainUniforms` takes; `uPatchWisp.z` holds one over it). It takes nothing of the sky's fills. On the screen
  it is one light under every kind and at every hour; it hides `hide` of the land, so on a paler land it adds less.
  Before this it was a gain of 250 on the zenith fill and burned white under `kind=rain` at 1:00 PM.
- To fit the hue and the level: draw Desktop `/map` frame 120 and read the box x780 y640 596x400 of the still
  against the same box of approved Desktop 09 (the shares at 80%, 90%, 95% and the brightest 3%), and the count of
  pixels at 250 or over with the patch on and off (`light` 0) under `kind=rain`.
- What it is not yet, by eye beside approved Desktop 09: see the sheet in this folder. Paler and flatter than the
  picture's (no bright core with dark wisps), and about 80 px higher on the frame (the stage's seat).
- Until the world enters the rain light in `light()` for every reader, the patch carries it alone (fault 113's row).
- KNOWN FAULT of head `c1c3cf33`, seen Dec 7, 2026, 1:45 AM MT on iPhone `/map?kind=rain` frame 120 (the burn sheet
  of iPhone in this folder): the patch is drawn in both of the rain's passes (the picture behind the glass, and the
  weather in front of it), at its own depth. In the first the land hides it wherever the relief stands higher than
  `RAIN.patch.liftM`, so the body shows a hard edge along the high ground (drawn once to its west, twice to its
  east), and where it is drawn twice its blue reaches 255. MEASURED: with `liftM` 0.05 the edge is gone. The mend
  is the patch's own depth in `VEIL_VERT` (one draw) and its level fitted again.

The runs by level (fault 144): `flight.ts` `sayRunsMost`, said by `slots.ts` `slotInUse`: a list that keeps a share
of its slots (the level `low`) is cut into `RAIN.flight.partsThinned` (32) runs, the others into `parts` (64).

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

- `ICE.fall.count` 80 at 2.5 mm/h, `ICE.pelletShare` 0.4 (MOTION 3.11's mix), `ICE.dripShare` 0.15: the rest are
  drops. By eye on the picture (about 18 beads and twice as many streaks in the air of one still).
- `ICE.rain.sizeM` 0.6 to 1.4 mm: the streak's width. At 1 to 2 mm the streaks read as fat bars.
- `ICE.glass.cover` 0.25: the thin body of frost in the water's bodies.
- `ICE.drip.long` 1.25, `ICE.beads.flat` 0.55: a falling drip a little taller than wide, a lying bead flatter.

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

- The ice's drips and beads as clear glass alone: dark holes against this kind's dark sky (the first look).
- A fall of drips and pellets only (40, no drops): a few dots in the air where the picture is full of streaks.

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
  - The ice's fall, MEASURED Dec 6, 2026, 6:10 PM MT, the same way (`kind=ice` from frame 240, five pairs a size).
    Base: tree 34 at `c2ac51d1` (the part a stand-in box); make: head `2ab1dfa5` (80 slots and 96 beads, round
    bodies of 80 faces, 8 a draw). Desktop: base median 10,643 ms (10,406 to 10,684), make median 10,548 ms (10,480
    to 10,671); make less base, pair by pair, median -131 ms (-163 to 149). iPhone: base median 6,967 ms (6,951 to
    7,077), make median 7,008 ms (7,002 to 7,039); make less base median 42 ms (-38 to 53). Both inside the spread.
  To measure again: a scratch on the pattern of `lab/glass/pt-pair.scratch.mjs` (scratch, not kept) with `SIZE`,
  `KIND=snow` and `BASE_DIST=<base>/dist`.

## How another unit takes it

- A falling or driven thing made of small bodies: register a drawer as `parts.ts` does
  (`register('<part>', factory)` inside `registerWeatherParts`), build the list with a named stream of
  `src/world/shared/seed.ts`, place by the loop's share, draw through `dressGlass` in groups of `GLASS.piecesMost`.
- The births of any falling thing: `import { rainBirths } from 'src/world/weather/births'`.
- The small lights on any mark: `lightNearRound(position)` in the shader (the light's), times a named share.
- A boxed rain over a land that comes late: the land's hearer calls `rainLandCame(frame.objects, share)`.
