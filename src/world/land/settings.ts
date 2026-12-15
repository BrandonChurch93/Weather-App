// The land's named settings (kit/03-METHOD.md part 13). Each is a start, tuned by the pictures; none is a config key.

/** METHOD 13: the relief is raised this many times over the land's own east to west scale. */
export const RELIEF_TIMES = 30;

/**
 * The mesh's lattice inland: one node every this many texels of the country's 2048 x 1206 picture. The body is a Large object
 * (kit/03-METHOD.md line 243: at most 120,000 triangles); what the mesh cannot carry at that size is carried by the picture
 * on the top (the normal and the lines).
 */
export const MESH_STEP_TEXELS = 8;

/**
 * THE SLAB BY THE LEVEL (kit/03-METHOD.md, the table of levels; `config/showcase.json` `tiers.budgets.maxTriangles`): the
 * lattice inland of the body a layout's frame draws at a level the device runs at, texels a node. The body is drawn in
 * three passes (its top and wall once, its foot and wall twice): at 8 that is about 167,000 triangles a frame, over
 * iPhone `low`'s 150,000 by itself; at 12 about 100,000, at 16 about 71,000, at 24 about 44,000 (MEASURED in a page on
 * iPhone, Dec 6, 2026; at 24 the frame differs from `high`'s in 1.3% of its pixels by more than 24 of 255, the coast
 * being cut fine at every step). `MESH_STEP_TEXELS` where the table has room; a capture is drawn as `high`. Each layout's other bodies are made ahead, after the first, in
 * slices, so a step of level makes nothing (./index.ts). No config key; STARTS of Dec 6, 2026.
 */
export const SLAB_STEP = {
  desktop: { high: MESH_STEP_TEXELS, medium: MESH_STEP_TEXELS, low: MESH_STEP_TEXELS },
  ipad: { high: MESH_STEP_TEXELS, medium: MESH_STEP_TEXELS, low: 12 },
  iphone: { high: MESH_STEP_TEXELS, medium: 12, low: 24 },
} as const;

/**
 * The lattice along the coast: `innerTimes` finer than inland (a power of 2), over the bevel and `bandTexels` further in, so
 * the wall follows the shore's line. `rootTimes` (a power of 2): the widest square of the foot, which is flat, in fine nodes.
 */
export const LATTICE = { innerTimes: 4, rootTimes: 64, bandTexels: 0 } as const;

/**
 * The outline is softened under a bell this wide before the mesh is made (texels, about 2.6 km each): a cast coast, not every
 * inlet. At 3 the arm of Cape Cod was lost and Maine's corner fell 4 px short on Desktop; at 1.2 the islands and channels of
 * Puget Sound and the Cape stood as blades of wall a pixel wide (both MEASURED by a look, Dec 6, 2026).
 */
export const SOFTEN = { coastTexels: 2 } as const;

/**
 * The relief's base and the mesh's share of it: the top is a broad base (the ground under a bell `baseTexels` wide) kept by
 * `baseShare`, plus what `RELIEF_BAND` raises on it; the mesh carries the top softened under `meshTexels` and the picture on
 * the top the rest. The ridge numbers are the first kind's (the ground less itself under a bell `ridgeOverTexels` wide, above
 * `floorM` with a knee `kneeM`, kept by `ridgeShare`, softened under `ridgeTexels`): read only where no band is given.
 * Each is a start, tuned by the pictures; the baked files keep the ground.
 */
export const RELIEF_KIND = { baseTexels: 14, baseShare: 0.35, ridgeOverTexels: 8, ridgeShare: 1.5, floorM: 80, kneeM: 150, ridgeTexels: 1, meshTexels: 3 } as const;

/**
 * The relief's kind (the lead's ruling of 10:05 AM, Dec 6, by a look against Desktop 09: long ranges, each with one lit edge):
 * ranges between two widths (the ground under a bell `narrowTexels` wide less itself under `wideTexels`, about 10 and 62 km,
 * above `floorM` with a knee `kneeM`), and on them the crests' own lines: found by the ground's bend at `findTexels`, each
 * piece shorter than `shorterTexels` (about 74 km) or nowhere as strong as `strong` left out, drawn as a lip `lipM` of ground
 * high under a bell `lipTexels` wide on a flank `flankM` under `flankTexels`. `near`: a crest is judged against the ground
 * near it, so the East's low long ridges stand as the West's high ones do. A lip twice as high and wider drew as worms with
 * broad dark sides (MEASURED by a look, Dec 6, 2026). `near.noneM`: where the ground stands less than this from its own wide
 * mean (under the same bell), it is a plain and holds no crest's line. SEEN Dec 12, 2026 on the capture page beside approved
 * Desktop 09: the plains from the Dakotas to Texas and about Chicago carried short raised squiggles, each a lip found in
 * near flat ground, where the picture's plain is smooth. At 30 they are gone there; the Appalachians, the Ozarks and the
 * West keep theirs, and the Storm page's frame over Atlanta is the same to the byte's hash (MEASURED, Desktop, capture).
 * A FIRST FORM: a line that runs from hills onto a plain is cut where the plain begins, and the pieces left shorter than
 * `shorterTexels` go with it.
 */
export const RELIEF_BAND = {
  narrowTexels: 4, wideTexels: 24, share: 1, floorM: 60, kneeM: 150,
  crest: { findTexels: 2, floorM: 30, least: 0.8, full: 14, shorterTexels: 28, strong: 0.6, lipM: 100, lipTexels: 0.7, flankM: 40, flankTexels: 2, near: { texels: 40, wholeM: 120, leastShare: 0.45, noneM: 30 } },
} as const;

/** The whole reading, as the baked land's samplers take it. */
export const LAND_READING = { ...RELIEF_KIND, coastTexels: SOFTEN.coastTexels, band: RELIEF_BAND } as const;

/**
 * The picture on the top (asked of the glass as `slabTop`): the top's normal and its lines, the country's own size. In the
 * picture a state line and the shore's line (standing `shoreAtTexels` in from the outline) are one soft bell, e to the minus
 * the square of the distance over `bellTexels`, so the distance to the line's middle can be read back between texels with no
 * beads. As drawn a line's width is the screen's and not the texel's: whole within `linePx[0]` pixels of its middle, none
 * beyond `linePx[1]`, so it is as fine on a phone as on a desk. `tilt`: below the first upward part of the mesh's normal a
 * face is not a top, above the second it wholly is. `size`: the size of the country's own top's two pictures, texels, which
 * is the size of the ground's reading (public/land/land.json, `country`; held to it by tests/land-door.test.ts): named here
 * so their storage is made behind the preloader, before a file of the land is in. `normalSpread`: the most texels the normal's picture is read along
 * where the top lies flat to the eye (anisotropy).
 * The line carries its own steady pale light and is not lit as relief (the lead's ruling of 8:53 AM, Dec 6): `lineColour` is
 * that light as the display has it (linear, after the exposure, before the tone curve) and `lineShare` how far a line's
 * middle is taken to it.
 * By the approved Desktop 09 and 10 (MEASURED Dec 6, 2026): a state line 1.9 to 2.6 device px wide at half its light, near
 * white (253, 233, 231 of 255 in the rose west; 238, 229, 244 east). Over every point where a line reads on the picture and
 * on ours (105 on Desktop, 80 on iPad, 38 on iPhone), the picture's middle width is 2.2, 2.5 and 2.2 device px.
 * THE BELL'S REACH (fault 177's tail, Dec 7, 2026): the picture holds 255 steps, so the farthest it can say of a line is
 * `bellTexels` times the root of ln 255 (2.354) texels. Where a pixel of the frame holds more texels than that reach over
 * `linePx[1]`, "no line near" reads as on a line and the whole top is lit as one. At 1.2 (2.82 texels) that was the far
 * half of the land on a phone at the low level's ratio 1, a white band for a third of the move to the Map (MEASURED:
 * brightest row 228 of 255, 42 of 852 rows over 200); at 2.4 (5.65 texels) it is gone there and at ratio 1.5 (162, none).
 */
export const TOP_PICTURE = { size: [2048, 1206], bellTexels: 2.4, shoreAtTexels: 1.5, tilt: [0.2, 0.5], lineColour: [6, 5.6, 5.8], lineShare: 0.8, linePx: [0.45, 1.0], normalSpread: 8 } as const;

/**
 * THE EDGE OF NIGHT (kit/03-METHOD.md part 13; kit/sheets/map.md 4.6; src/world/land/night.ts): the share of its own colour
 * the land keeps at a place, by the sun's height there at the instant shown. The line between day and night is the data's
 * own number (-0.833 degrees, DATA 5.6) and is not written here. `bandEndDeg`: the warm band runs from that line to where the
 * sun is this far down (the kit's 6 degrees; no config key); beyond it the land is `night`, cool and dim. `line`: the light
 * on the line itself. `pink` at `pinkDeg` up: the band's day side. `day` from `dayDeg` up: the day side, which takes the
 * sun of light() whole. Between two of them the light runs smoothly. Each is red, green, blue and, fourth, the share of
 * their own light the state lines keep there (approved Desktop 09: a line is near white in the west and dim in the east,
 * 100 to 215 of 255, MEASURED Dec 6, 2026). `picture`: the picture's size, texels (the country's shape, 2048 to 1206, a
 * thirteenth as fine: the sun's height turns by a degree in about 16 of the country's texels).
 * `lineLeast`: the least share of their own light the lines keep, where the sun's share (the fourth number) is 0.
 * `held` (kit/FAULTS.md 155; ./night.ts, heldLight): stops of the frame's own sun's height, degrees, and the share of
 * red, green and blue the whole land's light keeps there, smooth between two stops, whole under the first and the last
 * one's over it. The colours above are set at the approved moment, the sun 7.5 degrees up at Denver; the frame's light
 * grows several times over as the sun climbs, and unheld the top stood at 255, 246, 255 of 255 before the grade under
 * rain at 1:00 PM. The first stop is over that moment's sun, so the approved frame is as it was. No config key.
 * The fourth number is also the sun's share of the place: the glass lets the sun's glint on the relief fall by it, so a crest
 * on the night side catches none (the glass's seam of Dec 6, 2026, 1:09 PM MT).
 * The colours are set with the body's glass (LAND_GLASS) beside approved Desktop 09, Map at 7:42 PM (the look of Dec 6, 2026,
 * 1:04 PM MT, taken by the lead at 1:09 PM): the day and the band keep more red than blue and less green, which is the rose
 * and mauve of the picture's west; the night is navy. Over 13 patches of the land the mean distance to the picture is 15.4 of
 * 255 a channel, where the first numbers stood at 30.4 (MEASURED on the look's build, the place under the sun given).
 */
export const NIGHT = {
  bandEndDeg: -9, pinkDeg: 3, dayDeg: 9,
  night: [0.34, 0.68, 0.76, 0.08], line: [0.85, 1.2, 1.3, 0.25], pink: [3.0, 1.4, 1.9, 0.6], day: [2.8, 1.4, 1.9, 1],
  held: [[12, 1, 1, 1], [30, 0.45, 0.4, 0.3], [60, 0.36, 0.31, 0.22]] as readonly (readonly [number, number, number, number])[],
  picture: [320, 188],
  // The most a light thrown on the land (./night.ts, a cloud's rain light) may turn a place's own light to: the picture's bytes hold this much (at 14 the edge of night stands within 0.43% of the slab's width, MEASURED by tests/map-night.test.ts; the bytes' step moves it, so a new number is measured there first).
  thrownMost: 14,
  lineLeast: 0.3,
} as const;

/** How far under the resting water the slab's foot lies, metres, so its wall meets the sea with no gap under a wave's trough. */
export const FOOT_UNDER_M = 0.02;

/**
 * The bevel at the coast: the top falls by `dropM` over `widthM` in from the outline (a round-over that ends level), so the
 * straight wall begins `dropM` under the land's own height at the coast.
 */
export const BEVEL = { widthM: 0.007, dropM: 0.006 } as const;

/**
 * A state line: a groove `depthM` deep at its middle and `halfWidthM` to each side, with round shoulders. It is the land's
 * and so as wide as the land is shown (on iPhone the country stands about 2.3 device px to a texel): narrow and shallow, a
 * texel and a half to a side, so its lit flank does not thicken the line where the Map is shown large. A groove 4.2 mm to a
 * side and 1.6 mm deep read as a line 3.1 device px wide on iPhone against the picture's 2.2 (MEASURED Dec 6, 2026).
 */
export const GROOVE = { halfWidthM: 0.0022, depthM: 0.0005 } as const;

/** A lake: a flat at its own level (the bake lays it), sunk by `sinkM` with a shore `shoreM` wide, so the shore catches the light. */
export const LAKE = { sinkM: 0.0008, shoreM: 0.003 } as const;

/**
 * THE MAP'S WALL AS A ROLLED EDGE (./mesh.ts, `wallRoll`; approved 09: the coast's wall is a lit clear edge with a bright
 * line on its shoulder). A FIRST FORM of Dec 12, 2026. The glass takes a face as a slab's flat one where the ball that fits
 * it is thicker than the body, and with FLAT_RADIUS_M on every vertex the wall was such a face: the rim's lines of
 * LAND_GLASS (`slabLine`) were never drawn on it. `radiusM`: the wall's own radius; `top`, `foot`: the upward part of the
 * normal at the wall's top and at its foot, so the tilt runs from one to the other down the wall.
 */
export const WALL_ROLL = { radiusM: 0.035, top: 0.8, foot: -0.8 } as const;

/**
 * THE WALL BY THE SUN'S HEIGHT (the glass's `slabTop.light.wallDay`, src/world/glass/shaders.ts SLAB_WALL_DAY). The rolled
 * wall is clear glass: it shows the day behind it and takes the land's own light, so with the sun up it stood as a pale pink
 * outline round the whole country, brighter than the land's crests (SEEN at FRI 8 AM, 12 hours past NOW, Dec 12, 2026;
 * approved 09 shows the wall at dusk alone). The wall keeps 1 less `share` of its colour as the sine of the sun's altitude
 * goes from `from` to `to`: nothing at NOW (the sun about 8 degrees up, 0.14), the whole of it from about 27 degrees up.
 * A SCALE, not a cap. A START.
 */
export const WALL_DAY = { share: 0.8, from: 0.15, to: 0.3 } as const;

/** The radius the glass is told for a face it should read as flat (a slab's face, not a ball's): the family's own figure. */
export const FLAT_RADIUS_M = 100;

/**
 * How the slab is dressed: one solid of cast glass at the full grade, a slab between its top and its foot, with the glass's own
 * slab options. Set beside approved Desktop 09 with the edge of night (NIGHT), by the look of Dec 6, 2026, 1:04 PM MT:
 * `slabMirror` the least share of the sky's mirror on a face that looks up (under 1: at 1 what stands over the land is not
 * seen through its top); `slabFill` the shares of the zenith's and the horizon's light the top scatters, the body's own
 * colour under the glint; `slabDew` the share of the dome it scatters; `glint` the sun mirrored on the relief: tight enough
 * that a crest is a bright edge on a glossy body (at a gain of 3 and a tightness of 5 the land read as tan clay, and wider
 * still as plaster; MEASURED by looks); `slabEdge` the light the wall leads out (at a share of 0.7 the east coast's wall
 * read bright blue; at 0.1 it is dark under the top's line); `slabLine` the two bright lines of the rim. Since the wall is a
 * rolled edge (WALL_ROLL, Dec 12, 2026) the share is 0.3: the wall is seen through and carries the two lines, and at 0.1 it
 * stood a little darker between them (one look beside approved 09).
 * `slabSparkle`: the wall's warm upright glints (approved 09: short warm strokes of light standing in the coast's wall).
 * A FIRST FORM of Dec 12, 2026, by two looks: on the rolled wall alone (`top.times` 0: none on the top), cells 1 cm wide
 * and 5 times as tall. At cells 2 cm wide and 3 times as tall the points stood as a few round beads. With them the wall's
 * own light stood at 0.6 for one head, the glints at an amount of 50 and 3 of the sky: a pink-orange glow lay on the sea at
 * the south-west wall's foot, which approved 09 lacks (the lead's look, Dec 12, 2026). So the wall's light is 0.3 again and
 * the glints are 10 and 2 of the sky; by day the wall goes by WALL_DAY above.
 */
export const LAND_GLASS = {
  body: 'solid', grade: 'full',
  slabMirror: 0.6, slabFill: [0.6, 0.7, 0], slabDew: 0.3,
  glint: { gain: 6, tight: 10 },
  slabEdge: { share: 0.3, footShare: 0.2, times: 1.5, fill: [11, 0.8, 0] },
  slabSparkle: { amount: 10, sky: 2, cellM: 0.01, share: 0.6, size: 0.22, depthM: 0.01, least: 0.2, tall: 5, top: { cells: 1, times: 0 } },
  slabLine: { share: 2.5, tilt: 0.5, width: 0.1, footTilt: -0.75, warm: 0.5 },
} as const;

/**
 * THE LAND'S WORK AHEAD (kit/05-ARCHITECTURE.md, Load order: after the first frame, in slices between frames; ./baked.ts,
 * WORK IN SLICES). One slice of the reading gives way to the frame after about `sliceSums` sums of a texel under a bell,
 * or `plainTexels` texels of a plain pass (one value a texel). `shownSlices`: slices done in a live frame that shows the
 * Map before the land is whole, of the body's build in hand (BUILD) or else of the reading. `aheadSlices`: slices of the
 * work ahead after a frame at rest. No config key; STARTS of Dec 6, 2026.
 * THE BUDGET OF TIME (./budget.ts; the lead's ruling 3 of Dec 6, 2026, 4:10 PM MT): a live frame's slices may take
 * `budgetShare` of the last frame's time and never under `budgetFloorMs` (the two slices of a fast frame, MEASURED about
 * 4 ms); at the floor the counts above still rule. `frameMostMs`: the most of a frame's time that is counted where the
 * frame before it was not as long (a page that slept). `shownShare`: where the frame in hand shows a body that is not made
 * (the Storm's slab asked first by a move to the Storm, the Map's land by a move to the Map), the slices may take this
 * share of the last frame's time: MEASURED live on a machine that draws in software, Dec 11, 2026, low level, Map to
 * Storm under reduced motion: with a tenth the Storm page stood with no slab from the fade's end for 7 frames of about
 * 2.4 s each, the body made over 14 frames.
 * THE DOOR BEHIND THE PRELOADER (./door.ts, doorPiece; ./index.ts, ./storm.ts, `warmBuffers`; part 16: a slice of the
 * warm-up is 50 ms at most): `doorSlices` slices of the land's work in one call of the door, by count. MEASURED in node,
 * Dec 6, 2026: with 1 the Map's door on iPhone is 392 calls (18 of them the dresses' own), the longest 21 to 23 ms; the
 * Storm's 303 calls, the longest 28 to 34 ms run alone and 44 to 62 ms beside other test files; with 2 the Storm's
 * longest call is 50 ms run alone. Each of these figures is a door's LONGEST single call in node, not its mean call.
 */
export const WARM = { sliceSums: 1_500_000, plainTexels: 120_000, shownSlices: 2, aheadSlices: 1, budgetShare: 0.1, shownShare: 0.5, budgetFloorMs: 4, frameMostMs: 250, doorSlices: 1 } as const;

/**
 * THE BODY'S BUILD IN SLICES (./mesh.ts, `buildLandMeshSteps`, `picturesSteps`; ./index.ts): a live frame does one slice of
 * the build and is drawn. A slice gives way after about `sliceNodes` nodes of the lattice read, or `sliceVertices` vertices
 * made, or `sliceTexels` texels of the top's pictures (each about the time of a slice of the reading, MEASURED in node).
 * No config key; STARTS of Dec 6, 2026.
 */
export const BUILD = { sliceNodes: 150_000, sliceVertices: 4_000, sliceTexels: 30_000 } as const;

/**
 * THE LAND THAT COMES LATE (./index.ts, `comeBars`): it rises out of the water as one rigid body. `underM`: how far under
 * the resting water its highest point starts, metres, so no crest shows in a wave's trough before it comes (no config key;
 * a START of Dec 6, 2026).
 */
export const COME = { underM: 0.02 } as const;

/**
 * THE LAND'S HIGHEST POINT over the slab's top, as a share of the land's width coast to coast (`camera.map.slabWidthM`, the
 * same on every layout): the stage starts the slab this much deeper, so the first peak touches the water as the rise begins
 * (no config key; MEASURED on the body built on the stage's own laying, tests/map-relief.test.ts).
 */
export const LAND_HIGH_SHARE = 0.013512;

/**
 * THE WATERLINE (the glass's `waterCut`, ./index.ts): the sea is a picture and hides nothing, so the land is cut at the
 * resting water: what stands under `levelM` (the stage's metres; the resting water is the stage's level 0) is not drawn,
 * in the eye's pass and in the sea's image. So the land that comes late is seen to rise out of the sea, its ranges first,
 * and the land at rest ends at the waterline (its foot lies `FOOT_UNDER_M` under it). `softPx`: the waterline's soft edge,
 * pixels of the frame. No config key; STARTS of Dec 6, 2026.
 */
export const WATER_CUT = { levelM: 0, softPx: 1 } as const;

/**
 * THE SMALL FIRST BODY (./first.ts; scripts/land/first.mjs writes its file). `per`: texels of the country's picture to one
 * of the file's. `topOffsetM` and `topStepM`: the top's height in the file's two bytes, in the ground's metres (a tenth of a
 * metre a step; the country's own ground is in whole metres, its soft top is between them). `stepTexels`: the first body's
 * lattice, one node every this many of the country's texels inland (the country's own body: MESH_STEP_TEXELS).
 * `noLineTexels`: how far the nearest state line is held to be, everywhere: beyond any groove. No config key; STARTS of
 * Dec 6, 2026.
 */
export const FIRST = { file: 'first.png', per: 4, topOffsetM: -100, topStepM: 0.1, stepTexels: 16, noLineTexels: 255 } as const;

/**
 * THE READING BAKED (./baked.ts; scripts/land/read.mjs writes its files): the steps the reading's three summed fields end
 * on, which are the steps their files keep in two bytes a texel. `topOffsetM` and `topStepM`: the top's height, in the
 * ground's metres (a sixteenth of a metre a step, from 100 m under the sea to 3,995 m over it; the tallest top read is
 * 2,239 m, MEASURED Dec 6, 2026). `coastOffsetTexels` and `coastStepTexels`: the softened distance to the outline (a
 * 1,024th of a texel a step, 32 texels to each side; the picture's own reach is 16). `folder` and the three names: where
 * the files lie under the land's folder. No config key; STARTS of Dec 6, 2026.
 */
export const LAND_READ = { topOffsetM: -100, topStepM: 0.0625, coastOffsetTexels: -32, coastStepTexels: 1 / 1024, folder: 'read/', tops: 'tops.png', mesh: 'mesh.png', coasts: 'coasts.png' } as const;

/** The addresses of the baked files, from the app's own address (public/land/ in the repo). */
export const LAND_FILES = { sheet: 'land/land.json', folder: 'land/' } as const;

/**
 * THE TOWNS' LIGHTS (kit/spec/MOTION.md 8.2, the edge of night: "dark with city lights beyond"; ./towns.ts). The night side's
 * towns as small warm specks of light on the top. No config key holds any of these: the kit names the specks, their
 * turns to brighten and their fade as the edge passes, and no number of their look.
 * A town of `perSpeckThousands` people is one speck and the count grows as the root of the people, `most` at most. The
 * specks lie within `spreadKm[0]` km plus `spreadKm[1]` km times the root of the people in hundred thousands, thicker at
 * the middle. A town of the shore that stands off the slab's softened outline is moved to the nearest land within
 * `shoreTexels` texels of the country's picture. A speck is a square `sizeM[0]` to `sizeM[1]` metres of the stage from
 * its middle to its side, never under `leastPx` pixels of the frame, round and soft inside, `liftM` over the top.
 * `fullPxPerM`: 0 for the towns (few, far apart: each keeps its light at its least size). A FIELD of specks drawn by the
 * same drawer (./burst.ts: the rain's grain, a cell's burst) says FIELD_FULL_PX_PER_M: on a frame with fewer pixels to a
 * metre of the stage than that, a speck held at its least size is as much fainter as its drawn area is larger. A
 * town of `glowThousands` people or more has one wide soft speck more at its middle, `glowReach` of the town's reach
 * from middle to side and `glowShare` of its brightest: the glow of a city. A small town is dimmer: a town's specks
 * keep `smallShare` of their light and gain the rest with the root of its people, whole at `wholeThousands`.
 * `light`: a speck's colour as the scene's light (before the exposure), `gain` times at a town's brightest speck.
 * `soft`: the share of a speck's half side inside which it is whole (it falls to nothing at its side); `core`: inside this
 * share of its half side a speck is brighter, by this many times at its very middle.
 * `lit`: the sun's share of a place (the fourth number of NIGHT, as the light's picture holds it) at which a speck is
 * out and at which it is whole: the specks fade up between the line of day and night and the band's end. `twinkle`:
 * how many times brighter the town whose turn it is stands at its peak (an event `twinkle` of the frame's, MOTION 8.2),
 * `turns` at once at most; `among`: the turn goes to one of this many largest towns that stand on the land. `swell`:
 * under reduced motion there is no turn; every speck swells by this share once a loop of `loopBars` bars (law M5).
 */
/**
 * A FIELD OF SPECKS ON A SMALL FRAME: the pixels a metre of the stage at and over which a field's specks keep their
 * light whole. The three approved sizes stand over it (their pictures are equal with and without it, by the pixels'
 * hash); a phone held sideways (667x375) stands under it, where the grain's thousands summed to one white oval.
 */
export const FIELD_FULL_PX_PER_M = 450;
export const TOWNS = {
  perSpeckThousands: 8, most: 40,
  spreadKm: [4, 7],
  sizeM: [0.0014, 0.0026], leastPx: 1.1, fullPxPerM: 0, liftM: 0.0015, shoreTexels: 4,
  glowThousands: 300, glowReach: 0.4, glowShare: 0.08,
  smallShare: 0.6, wholeThousands: 1000,
  light: [1, 0.6, 0.28], gain: 7, soft: 0.3, core: [0.5, 1.6],
  lit: [0.22, 0.1],
  twinkle: 1.5, among: 120, turns: 8,
  swell: 0.2, loopBars: 2,
} as const;

/**
 * THE WIND'S FLOW MARKS (./flow.ts; kit/spec/MOTION.md 8.2, the row Wind layer, and 8.1, the map's clock). The kit's own:
 * `milesWide` (the slab's width for motion), `lengthBeats` (a streak's length, beats of travel: a start), `lifeBeats`,
 * `fadeBeats`, `loopBeats` (law M5's loop), and of `gust` its `ratio`, `beats` and `scheduleBeats` (2 a schedule: `at`, the
 * beats they begin). No config key holds the rest; STARTS of Dec 9, 2026: `streaks` and `gust.streaks` seeded births, `tries`
 * seeded points a birth, none in a wind under `leastMph`; `steps` pieces a way; `heights` over the highest ground under a
 * streak, shares of the land's width; `halfPx` half a streak's width in the page's pixels; `light` by `gain`, the dimmest
 * streak `share` of the brightest; `head` and `taper`, the streak's shape along its length; `bytes`, what is added to the
 * picture's east, north and gust bytes for mph (the data's meta); `gust.overMph`, the gust over `ratio` times the wind at
 * which every seeded point bears a gust's streak; `band`, under reduced motion the band's gain and its width in lengths.
 * THE STREAMS, A SECOND FORM (Dec 12, 2026; approved 11: bold streams, each bright at its head and thin down a
 * long tail, where ours were thin even lines): `streaks` 220 to 240, `halfPx` 1.3 to 2, `thin` (new): the share of
 * its width a stream keeps at its tail's end and between two bands (./flow.ts narrows it from the head back), `tail` 0.45
 * to 0.75, `taper` 1.5 to 3.2, `head` 0.08 to 0.04, `headTimes` 3 to 1.8, `rest` 0.22 to 0.14, `core` 9, 1.2 to 14, 3 (a
 * finer, brighter thread), `gain` 1 to 1.8. Numbers by five looks beside the picture.
 */
export const FLOW = {
  milesWide: 2800, gapMiles: 0, pathBeats: 40, ends: 0.18, headTimes: 1.8, rest: 0.14, tail: 0.75, thin: 0.3, passes: [2, 4, 8], passMph: [7, 18], core: [14, 3], lengthBeats: 3, lifeBeats: [4, 8], fadeBeats: 1, loopBeats: 8,
  streaks: 240, tries: 8, leastMph: 3, steps: 48,
  heights: [0.001, 0.003, 0.005],
  halfPx: 2, light: [0.75, 0.9, 1], gain: 1.8, share: 0.6, head: 0.04, taper: 3.2,
  bytes: [-127, -127, 0],
  gust: { ratio: 1.5, beats: 2, scheduleBeats: 32, at: [6, 22], streaks: 0, overMph: 40 },
  band: [1.5, 0.15],
} as const;

/**
 * THE STORM'S PIECE OF THE LAND (kit/spec/MOTION.md 8.3: "a wet glass map slab"; 12.8: "a piece of the map ... cut by both
 * side edges"; ./piece.ts, ./storm.ts). No config key holds any of these; STARTS of Dec 6, 2026.
 * `texelM`: one texel of the piece's own picture, metres of the stage. `rimTexels`: the sea left round the box in that
 * picture (the machine's picture has no land on its rim). `stepTexels`: the mesh's lattice inland, one node every this
 * many of the piece's texels (finer along its edge by `LATTICE`). `reliefTimes`: the ground's heights over the laying's
 * own scale: the Map's own `RELIEF_TIMES` (the lead's word of Dec 6, 2026, 4:10 PM MT: the picture wins over the rod's
 * true measure, the relief is drawn raised, by the Map's factor if it reads). At 1 the highest ground under Atlanta's
 * box stood 7.3 mm over the slab and the plate read as flat; at the Map's factor the hills north of Atlanta read as low
 * ridges at the slab's far side on Desktop, iPad and iPhone (MEASURED by looks beside approved 13, Dec 6, 2026, 4:08 to
 * 4:20 PM MT). `shoreAtTexels`: where the shore's line stands from the outline (TOP_PICTURE has it inside): far
 * outside, so the box's cut edges carry no line.
 * `valleyCells`: the fine lines over the face (approved 13: fine pale lines) are the ground's own valleys: a texel of
 * the country's reading that gathers the water of this many texels or more is on a line (./piece.ts); 0: no such line.
 * No state line lies in the box about Atlanta, and the app ships no line finer than a state's.
 */
/**
 * THE STORM'S LIGHTS GIVE WAY TO TYPE (the lead's row of 4:38 PM MT, Dec 12, 2026: on Short phones, 393 x 660 and 360 x 640, thin
 * white lines on the lit slab ran through the facts row; TYPE's find of 3:17 PM: on phones on their side they passed under
 * the left column's words, which then measured under 3 to 1). Every light laid on the slab's top (the cracks' light side, the
 * face's glints, the edge's and the shore's lines) keeps `keep` of itself inside a text block that stands on the open scene
 * and has the whole from `fallPx` CSS px off it (./valleys.ts, `clear`). The dark cracks stay: they take light. `keep` 0: at 0.08 a
 * glint's point still stood between CLOUD and TOP at 393 x 660 (SEEN 6:20 PM MT). `runPx`: the fall along a line's own way on
 * the frame (the lead's D686 of Dec 12, 2026: at 667 x 375 a pale line started again close after "ft" and read as broken; a
 * flat 18 px fall ends a line beside the words). A line that runs out from under the words comes back over `runPx` of its
 * own run; one that passes beside them is dimmed only within `fallPx`. A FIRST FORM.
 */
export const STORM_CLEAR = { fallPx: 18, keep: 0, runPx: 56 } as const;

export const STORM_SLAB = {
  texelM: 0.006, rimTexels: 3, stepTexels: 12, reliefTimes: RELIEF_TIMES, shoreAtTexels: -1000, valleyCells: 5,
  /**
   * THE VALLEYS' LINES AS DRAWN (./valleys.ts): thin ribbons on the top. `widthM`: a line's width on the stage.
   * `liftM`: how far over the top it lies. `cuts`: the parts a piece is cut in, to follow the relief. `dark`: the line
   * is a crack, and `colour` is what it leaves of the face's light along its middle (approved Desktop 13's cracks,
   * MEASURED Dec 6, 2026 at three of them: 15,22,38 and 22,37,61 and 32,51,75 on a face of about 128,144,166).
   * `leastPx`: a line is never drawn narrower than this many pixels of the frame (it is as much fainter instead), so
   * far off it stays a line.
   */
  valley: { widthM: 0.004, liftM: 0.007, cuts: 4, colour: [0.03, 0.06, 0.11], gain: 1, leastPx: 1.5, dark: true, uneven: [0.45, 1.7], unevenM: 0.17, crinkleM: 0.006 },
  /**
   * THE CRACKS' LIGHT SIDE (approved 13: a dark crack with a thin glint on one side): the same lines once more, thin and
   * pale, added to the frame, each `shiftM` aside of its crack on the stage, its width uneven so the glint comes and goes.
   * A FIRST FORM of Dec 12, 2026 (SEEN beside approved Desktop 13: its cracks read first by their warm pale light, where
   * ours at 0.0012 m, a gain of 0.22 and a cold blue read as rows of dots beside a dark hair): wider, warm and brighter.
   * `fullAtPx`: that was judged on the Desktop's picture, 1,584 pixels high; on a short frame (667 x 375, 740 x 360) every
   * crack's light stood as a pale scratch on the ground, so under that height it has as much less light (./valleys.ts,
   * lightOnFrame). The three approved sizes' pictures are all that high or higher: nothing changes on them. A FIRST FORM.
   */
  valleyGlint: { widthM: 0.0024, liftM: 0.0072, cuts: 4, colour: [1, 0.92, 0.8], gain: 0.55, leastPx: 1.4, fullAtPx: 1584, uneven: [0.3, 1.5], unevenM: 0.11, shiftM: [0.0016, 0.0012], crinkleM: 0.006, clear: STORM_CLEAR },
  /**
   * THE FACE'S GLINTS (approved 13: fine points of light over the wet face, denser near the eye): short pale dashes on
   * the top, by the same drawing as the lines. Rows from the near edge, `everyM` apart there and wider by the way from
   * it (twice at `growM`), as far apart along a row; `share` of the places hold one, each `longM` long. Few, of uneven
   * size and level, and next to none on the far half (the lead's eye, Dec 6, 2026, 6:04 PM MT: the first read as salt).
   */
  faceGlints: { widthM: 0.003, liftM: 0.007, cuts: 1, colour: [1, 0.93, 0.8], gain: 0.9, leastPx: 2.6, uneven: [0.05, 2.0], unevenM: 0.045, everyM: 0.03, growM: 0.15, share: 0.2, longM: 0.002, clear: STORM_CLEAR },
  /**
   * THE FACE'S SMALL SWELLS (./swell.ts; approved 13: the face is broken into small swells, denser near the eye): slopes
   * laid over the top's own picture of normals, so the glass's mirror of the sky breaks on them.
   */
  swell: { slope: 0.2, wavesM: [0.012, 0.017, 0.024, 0.034, 0.05, 0.07, 0.1], farShare: 0.3, bend: 1.7, rows: 2 },
  /**
   * THE SWELLS BY THE SIZE: what a layout sets over `swell`. iPhone looks down on the face from higher, and at the
   * Desktop's slope its swells stood as rows of dark dashes over a flat blue face (SEEN beside approved iPhone 13,
   * Dec 11, 2026: there the face is smooth wet glass with faint ripples). A START. Desktop since Dec 12, 2026: at 0.2 the
   * swells stood as dark pits all over the face (SEEN beside approved Desktop 13); at 0.12 they are faint ripples.
   */
  swellBy: { desktop: { slope: 0.12 }, ipad: { slope: 0.1 }, iphone: { slope: 0.08 } } as Partial<Record<'desktop' | 'ipad' | 'iphone', { slope: number }>>,
  /** THE FOOT (./mesh.ts, THE FOOT AS A FAN): flat and under the water, one triangle a piece of the outline; false: the lattice's squares, as the Map's land has them. */
  footFan: true,
  /**
   * BY THE LEVEL (kit/03-METHOD.md, the table of levels; fault 144: the Storm frame over the table, and `medium` the same
   * frame as `high`). What the piece sheds at a level the device runs at; a capture is drawn as `high`. `lineCuts`: the
   * parts a valley's piece is cut in (`valley.cuts` at `high`); `glints`: whether the cracks' light side is drawn.
   * The lattice inland stays `stepTexels` at every level: at 16 the near edge moves and thickens (SEEN, Dec 6, 2026).
   */
  byLevel: { high: { lineCuts: 4, glints: true }, medium: { lineCuts: 2, glints: true }, low: { lineCuts: 1, glints: false } },
  /** THE NEAR EDGE BY THE SIZE (./piece.ts, NearEdgeSet): a size named here has its near edge an outline of bays; a size not named: the box's straight side. */
  nearEdgeBy: { iphone: { depthM: 0.05, ground: 0.3, bayM: 0.15, sharp: 1.6 } } as Partial<Record<'desktop' | 'ipad' | 'iphone', { depthM: number; ground: number; bayM: number; sharp: number }>>,
  /**
   * THE LIGHT BY THE SIZE (approved iPhone 13: the face is brightest round the tower's foot and falls off toward the
   * near edge and toward the far). A size named here has its face's light times `times`, and by the way from the far
   * edge to the near: `far` of it at `farReach` (of the depth) and more before the foot's row, whole at the foot's row,
   * `near` of it at the near edge; and across, `lean` more at `leanReach` (of the width) left of the foot and as much
   * less right of it. A size not named: the light as it is.
   */
  lightBy: {
    // Approved Desktop 13 and iPad 13: the face is dark wet water toward the far edge and right of the tower, lit left
    // of it (MEASURED Dec 11, 2026 on Desktop 13 at 1408 across, boxes clear of the tower, the rod and the chips: the
    // far left 66,63,84, the near right 25,64,93, the far right 24,52,73, where the face unlit by the size stood at
    // 140,123,140 and 53,87,118 and 38,74,103). A FIRST FORM: the same fall as the iPhone's, by the numbers below.
    desktop: { times: 0.85, far: 0.22, farRight: 2.4, farReach: 0.55, near: 0.85, lean: 0.4, leanReach: 0.3 },
    ipad: { times: 0.85, far: 0.22, farReach: 0.55, near: 0.85, lean: 0.4, leanReach: 0.3 },
    iphone: { times: 0.85, far: 0.5, farReach: 0.45, near: 0.45, lean: 0.35, leanReach: 0.1 },
  } as Partial<Record<'desktop' | 'ipad' | 'iphone', { times: number; far: number; farRight?: number; farReach: number; near: number; lean: number; leanReach: number }>>,
  /**
   * THE LINE ON THE NEAR EDGE'S TOP (approved 13: a thin pale rim on the clear edge's top at the right, none at the
   * left; the lead's measure of Dec 6, 2026, 4:46 PM MT: about 110 to 117): one more ribbon, a faint light added along
   * the near side of the box from `fromShare` of the way across, `insetTexels` in from the outline, a part every
   * `everyTexels` of the piece's texels. On the land alone: a part stands where the piece's own distance to its outline
   * (the box's side or the coast) is over `landShare` of `insetTexels`, so the line stops at the shore where the sea
   * cuts the near side (a hurricane at the coast) and never runs out over the open sea.
   */
  edgeLine: { widthM: 0.005, liftM: 0.001, cuts: 1, colour: [0.9, 0.95, 1], gain: 0.03, leastPx: 1.5, insetTexels: 1.5, everyTexels: 16, fromShare: 0.52, landShare: 0.5, clear: STORM_CLEAR },
  /**
   * THE SHORE'S LINE, A FIRST FORM (Dec 12, 2026; under a hurricane the piece is cut about Miami, and its right end is
   * Florida's own east coast: with no line on it that end read as a plate's cut with the open sea beyond): where the
   * piece's outline is the country's coast and not the box's cut, one pale ribbon follows the coast `insetTexels` of
   * the piece's texels in from it, traced over squares of `everyTexels` (./piece.ts, `shoreLines`). The box's cut
   * sides carry none; about Atlanta no coast lies in the box and nothing is drawn.
   */
  shore: { widthM: 0.014, liftM: 0.002, cuts: 2, colour: [0.9, 0.95, 1], gain: 0.4, leastPx: 1.5, insetTexels: 4, everyTexels: 8, clear: STORM_CLEAR },
  /**
   * THE SHEEN: a light of the piece's own over its face, handed to the glass as `slabTop.light` (the picture the Map's
   * edge of night is carried by). Approved 13's face is a lit pale steel blue, warm and brightest left of the middle
   * and a deeper blue at the right, where the sky's own fill gives one even blue (MEASURED by the lead on approved
   * Desktop 13, 4:21 PM MT: the face 130,132,152 at the left, 106,134,159 in the middle, 47,83,111 at the right).
   * `size`: the picture, texels (across, then from the far edge to the near). `most`: the greatest share a byte holds.
   * `least`: the share of its own colour the face keeps everywhere, red, green and blue. `lobes`: what is added, each a
   * bell `reach` of the piece's width wide about `at` of the way across from the left. `from`: left of this share of
   * the way across the light is as it is there. `edge`: the same for the last `rows` rows, the near edge's wall and the
   * top beside it (the picture's clear edge: dark clear glass). It holds no bell: the picture's warm lights in the wall
   * are thin, broken and seen through glass, and twelve narrow bells read as flat cream bars (the look of Dec 7, 2026,
   * 9:56 AM MT, beside approved 13 at 1:1), further from the picture than the dark wall alone.
   */
  light: {
    size: [1024, 256], most: 36, from: 0.42,
    least: [0.41, 0.62, 0.54],
    lobes: [{ at: 0.49, reach: 0.07, more: [2.0, 2.96, 2.66] }, { at: 0.42, reach: 0.06, more: [2.78, 0.56, 0] }],
    edge: { rows: 2, least: [0.2, 0.42, 0.4], lobes: [] },
  },
} as const;
/**
 * THE STORM PIECE'S GLASS, laid over LAND_GLASS (kit/spec/MOTION.md 8.3: "a wet glass map slab"; approved 13: a glossy
 * pale steel blue face, lit). No config key; STARTS of Dec 6, 2026, chosen by looks beside approved 13. `slabEdge`: the
 * near wall leads out half the top's light (the Map's a tenth: dark under the top's line). The face differs from the
 * Map's land by the sheen alone (STORM_SLAB.light): a top that mirrors the sky wholly (`slabMirror` 1) with less
 * of its fill read as dark water under the Storm's dusk (a quarter of the picture's level on the face, MEASURED by the
 * lead, 4:21 PM MT).
 */
export const STORM_GLASS = {
  slabEdge: { share: 0.5, footShare: 0.3, times: 1.5, fill: [11, 0.8, 0] },
  } as const;

/**
 * THE MAP'S GLASS CLOUDS (./clouds.ts: the parts `map-clouds` and `storm-cells`; kit/spec/MOTION.md 8.2; approved 09: a
 * clear glass cloud with white vapour inside over Denver, a darker grey one over each warned storm). The body is the
 * world's own cloud by import (the glass's lobes and its builder), fitted to the box the stage hands; these are its
 * dress, the land's own numbers. No config key; STARTS of Dec 6, 2026, by a look beside approved 09.
 * `detail`: how fine the builder cuts the body (20 times the square of one more, triangles: 4,500), and `grade`, the glass's
 * grade (two surfaces and the picture behind): one body and one grade at every level of the device, since a change of
 * level may make nothing new (kit/03-METHOD.md part 16). `offFrameOver`: a body is not drawn when its box lies wholly off
 * the frame taken this many times as wide and as high (./clouds.ts, `offFrame`).
 * `hour`: the sun's height the cell's own lights (its bolt, its burst) are fitted at, the Map's own hour (7.54 degrees at
 * frame 600, MEASURED), and the most they are raised by where the exposure is under that hour's (./burst.ts, `burstHour`).
 * `cloud`, `cell`: the body and the dress of each. `height`: 'own', the lobes as the glass heaps them (0.60 as high as
 * wide as built; approved 09's cloud is about 0.6), the box's height not read; 'box', the lobes drawn together to the box's
 * height; a number, drawn together to that share of the width (approved 09's cell is a flatter body: 0.372 here, the
 * 0.44 it stood at times 88 over 104, so that the cell is seen 88 px tall on Desktop from the stage's seat as the picture's
 * is, where it was seen 104; the lead's ruling of Dec 7, 2026). `seamShare`: how round a join between two lobes is, a share of the body's
 * width (the glass's own is 0.05 at this size: under it the lobes stand apart with deep seams, as the picture's).
 * `leanDeg`: how far the body leans back from upright about its foot, so the pitched view (60 degrees down) meets its side
 * as the picture's does. `rim`, `rimThin`: the bright lines at the outline and the power that thins them.
 * `tube`: the clear rim's inner line (`widthShare`, `joinShare`: shares of the body's width). `milk`: the vapour, one
 * soft mass a lobe, drawn `drawIn` of the way in to the body's middle, `softShare` of its lobe's radius (never under
 * `leastShare` of the width), the light taken to 1/e `depthAcross` times across the widest; the rest are the glass's own
 * words (src/world/glass/dress.ts, `milk`). `arrival`: the glass's own forming, handed how far the body has come
 * (./clouds.ts, `cloudCome`): `cover`, `fill`, `sun`: the vapour a body gathers from and thins to (fault 376: a cloud
 * that left the Map went in one frame; it now thins to vapour in lumps and the vapour thins away); `vapour`: that vapour's
 * lumps, the glass's own grain (src/world/glass/dress.ts, `arrival.grain`): the body's radius as a share of its width,
 * lumps across the width, how far a lump eats the cover in from the outline, how far it leads the cover's light down, the
 * cover's soft edge, and `power`, the curve the vapour gathers by over the first half of the body's coming (under 1: sooner);
 * `spread`: how soft the clearing's front is, from where the body faces the
 * eye to its outline; `body`, `lines`, `glow`: the windows of its coming (0 to 1) over which its body stands (the vapour
 * over the first half of it, the clear glass over the second), its bright
 * lines rise and its light on the land and in itself rises (the grains under it by their number, ./towns.ts); `light`: the window over which its vapour comes from
 * `milkFrom` (the sculpture's level and tone) to `milk`; `rimFrom`: the share of the kind's bright lines a body has
 * before they rise; `stand`, `leanFromDeg`: the window over which a handed body comes from the sculpture's stand (upright
 * at `leanFromDeg`, as high as the stage's box) to its own (`leanDeg`, its own height; ./clouds.ts, `cloudStand`).
 * `cell.inner`: the violet light a cell holds (`lightning.glow`): its colour, its radius as a share of the width, where
 * it stands in the body (shares of the width from the middle) and its amount at rest.
 * `glow`: the light a body throws on the land under it, in the land's picture of its light (./night.ts): the light it
 * turns a place's own toward (red, green, blue in the body's own colour's measure, as NIGHT.day) and how far at its middle,
 * its radius as a share of the body's width, and how far toward the near edge of the place right under the body its middle
 * lies (a share of the width).
 * `cell.burst`: the grain of the cell's light on the land (./burst.ts; approved 09: a burst of fine violet points, white at
 * its middle): `specks` specks within `reachShare` of the cell's width of the place under it (`deepShare`: its depth as a
 * share of its width; `gather`: over 1, thicker at the middle), each a square `sizeM` from middle to side, the dimmest
 * `least` of the brightest, dimmer by `fall` at the reach; `cores`: the wide soft ones at the middle (half side as a share
 * of the cell's width, share of the brightest). `light`, `gain`, `soft`, `core`, `leastPx`: as the towns' (TOWNS).
 * `liftM`: how far over the top they lie; `sideShare`, `nearShare`: as the glow's (the picture's burst lies by Atlanta, right of
 * the cell's middle as the eye sees it).
 */
/**
 * THE GLOW ON A SMALL FRAME (kit/FAULTS.md row 569; LAB): where the frame holds few pixels to a metre of the stage (the
 * Map at 667x375: the whole country some 270 pixels wide) the glow's middle, whole white on a wide frame under its dust,
 * stands as a hard white bar a few pixels deep. By the frame's CSS pixels to a metre at the glow's place: whole at
 * `fullPxPerM` and over, at `fromPxPerM` and under `share` of its share and `to` of its light, even between; `field`: what
 * the field of grains under the same cloud (./burst.ts) keeps of its light there, every grain of it; `cores`: what its few
 * wide soft ones at the middle, the white of the bar, keep of what `field` left them (the grains are the patch a visitor
 * reads as rain; the wide ones sum to a white core hard by the town's dot). In CSS pixels, not the buffer's: the bar is as
 * wide to the eye at pixel ratio 1 as at 3.
 * THE NUMBERS (MEASURED Dec 13, 2026, CSS pixels to a metre at Denver's cloud): a phone on its side 568x320 69, 667x375 97,
 * 740x360 118, 812x375 138, 844x390 147, 896x414 162, 932x430 172; 375x667 upright 113; 1024x600 198; 1024x768 286,
 * 1280x720 288, the approved iPhone 393x852 293, iPad 1194x834 333, Desktop 1408x792 334 (the same day, later, on main
 * 5bde33d2: 667x375 98, 844x390 151, 1024x600 202, iPad 342, Desktop 342). So every phone on its side and 1024x600, where
 * the white middle stood on at part of the rule, are under `fromPxPerM` and the approved sizes are over `fullPxPerM`, whole.
 */
export type GlowSmall = { fromPxPerM: number; fullPxPerM: number; share: number; to: number; field: number; cores: number; number?: number };
/** The light a cloud throws on the land: what it turns a place's light toward and how far, its radius, its width over its depth (none: 1) and its place as shares of the body's width; `by`: what a layout sets its own. */
type GlowPlace = { radiusShare: number; wideTimes?: number; sideShare: number; nearShare: number };
export type CloudGlow = { to: readonly [number, number, number]; share: number; small?: GlowSmall; by?: { readonly [layout: string]: Partial<GlowPlace> & { to?: readonly [number, number, number]; share?: number } } } & GlowPlace;
export const MAP_CLOUDS = {
  detail: 14, grade: 'full',
  floorM: 0.0002, reachM: 0.06, edgeCoverPx: 1.5, offFrameOver: 1.1,
  hour: { fitSunDeg: 7.5, most: 3 },
  arrival: { cover: 0.85, fill: [12, 0.2, 0], sun: 0.5, spread: 1, body: [0, 1], lines: [0.3, 1], glow: [0, 1], light: [0, 1], rimFrom: 0.1, stand: [0, 1], leanFromDeg: 0, vapour: { radiusShare: 0.8, lumps: 4, eat: 0.15, dim: 0.2, soft: 0.2, power: 0.7 } } as { cover: number; fill: readonly [number, number, number]; sun: number; spread: number; body: readonly [number, number]; lines: readonly [number, number]; glow: readonly [number, number]; light: readonly [number, number]; rimFrom: number; stand: readonly [number, number]; leanFromDeg: number; vapour: { radiusShare: number; lumps: number; eat: number; dim: number; soft: number; power: number } },
  cloud: {
    height: 'own' as 'own' | 'box' | number, seamShare: 0.008, leanDeg: 45,
    // Its lobes: the glass's own cloud (null).
    lobes: null as readonly (readonly [number, number, number, number])[] | null,
    // THE THIRD LOOK (the lead's order of Dec 7, 2026, 12:08 AM MT: toward approved 09's clear glass with a cloud inside,
    // away from the hard white outline): the bright lines low and broad, a clear band of glass inside the outline,
    // so the cloud the stage carries onto the Map and this one are one cloud to the eye where the part changes.
    // THE SHELL AND THE TWO SIDES (the lead's ruling of Dec 7, 2026, 8:08 AM MT, by a look beside approved 09 at 1:1 on
    // Desktop and iPhone): the shell a fine clear wall with a second line inside it where it was one soft pale outline
    // (the bright lines higher and thinner, the clear band wider with a thin strong inner line), the vapour's soft start
    // at the wall short so the wall stays clear.
    rim: 60, rimThin: 3, blur: 0.1, glint: { gain: 15, tight: 60 },
    tube: { inShare: 0.3, amount: 4, wideShare: 0.02, bandShare: 0.1, widthShare: 0.1, footShare: 0.7, sideLean: 0.3, joinShare: 0.09 },
    // AT REST (the lead's ruling of Dec 7, 2026, 1:20 AM MT: approved 09 wins at rest): the vapour fills the body low and
    // is as bright as the picture's, lit from the sun's side; its tone the picture's pink to lavender (the sun's share low,
    // the zenith's and the sea's fill high: the lead's order of 1:49 AM MT).
    // THE TWO SIDES (the same ruling): a cream side toward the sun and a blue far side (the sun's share, the shade and
    // the billow up, the light taken to 1/e sooner across), the masses larger and drawn further in so the lower half lets
    // less of the land through. The noise's amount stays 1: over it the thin places turn to dark smudges (1.3) and to
    // black (1.4 and over), MEASURED by drawing.
    milk: { softShare: 0.66, leastShare: 0.12, drawIn: 0.55, depthAcross: 16, cover: 0.99, tileShare: 0.22, noise: 0.75, bright: 3.6, sun: 0.5, fill: [5, 0.6, 3], thinBright: 0.1, rimSoft: 0.3, billow: 4, shade: 6 },
    // ON THE FRAME THE PART CHANGES: the vapour's level and tone as the sculpture's it is handed from; it comes to `milk`
    // by the share of its way (./clouds.ts, `cloudLight`).
    milkFrom: { bright: 2.2, cover: 0.55, sun: 0.15, shade: 4, fill: [1.6, 0.6, 0.8] } as { bright: number; cover: number; sun: number; shade: number; fill: readonly [number, number, number] } | null,
    // LAB (the lead's D1810 item 1, Dec 14, 2026): THAT TONE BY THE FRAME'S KIND, where the sculpture's vapour is not the pale one `milkFrom` was set against.
    // SEEN on Fog at 9:30 PM, iPhone, frames 177 to 180: the sculpture's body near black (its row's own light is 0.02 of the others') standing as a dark figure
    // inside this cloud's pale vapour. The two are one tone while they cross; the cloud pales to `milk` after the sculpture is gone, by the same share of its way.
    // `coming`: the same for the vapour the body gathers as while its glass is clouded (`MAP_CLOUDS.arrival`'s cover, fill and sun), which is what is seen on the frames the two cross.
    // Rain's and heavy rain's sculptures are dark grey too (their rows' own light 0.24 and 0.08; SEEN on Rain at noon, iPad, frames 179 and 180: a dark grey heap in a white cloud).
    // By eye against the sculpture on the frames they cross; heavy rain's NOT DRAWN, set between rain's and the fog's.
    milkFromBy: {
      // LAB (the lead's D1810 item 2: at frames 183 and 186 the Map cloud read as a flat body with the state lines straight through it). Fog's cover is 1 (it was 0.97 at both):
      // SEEN on iPad, Fog at 9:30 PM, frames 183 to 189: at 0.97 the land's lines and the towns' lights, many times brighter than the body, stood through it; at 1 none does.
      fog: { bright: 0.1, cover: 1, sun: 0, shade: 4, fill: [0.5, 0.2, 0.2], coming: { cover: 1, fill: [0.4, 0.1, 0], sun: 0 } },
      // The same for rain and heavy rain (SEEN on iPad, Rain at 1 PM, frames 183 to 189: the lines and the fall's streaks through a heap paler than the sculpture's): cover 1
      // (rain's were 0.85 and 0.93, heavy rain's 0.93 and 0.95), and rain's a step darker (bright 1 to 0.7, the coming fill 2.6 to 1.7).
      rain: { bright: 0.7, cover: 1, sun: 0.05, shade: 4, fill: [0.9, 0.35, 0.45], coming: { cover: 1, fill: [1.7, 0.1, 0], sun: 0.05 } },
      heavy_rain: { bright: 0.4, cover: 1, sun: 0, shade: 4, fill: [0.6, 0.25, 0.3], coming: { cover: 1, fill: [1, 0.1, 0], sun: 0 } },
    } as Record<string, { bright: number; cover: number; sun: number; shade: number; fill: readonly [number, number, number]; coming: { cover: number; fill: readonly [number, number, number]; sun: number } }>,
    // THE RAIN'S FIELD under a rain cloud (approved 09, the milk; the rain's grain lies in it): a cyan white light longer
    // west to east than it is deep (`wideTimes`), by the town, at the picture's size on each layout (`by`).
    glow: { to: [5, 13, 14], share: 2.4, radiusShare: 0.17, wideTimes: 2.1, sideShare: 0.09, nearShare: 0.015, small: { fromPxPerM: 215, fullPxPerM: 280, share: 0.6, to: 0.5, field: 3.5, cores: 0, number: 0.1 }, by: { ipad: { to: [4, 12, 13.5], share: 2, radiusShare: 0.2, wideTimes: 1.9, sideShare: 0.28, nearShare: 0.2 }, iphone: { to: [3, 12, 14], radiusShare: 0.22, wideTimes: 1.7, sideShare: 0.33, nearShare: 0.12 } } } as CloudGlow,
  },
  cell: {
    height: 0.372 as 'own' | 'box' | number, seamShare: 0.03, leanDeg: 45, sheen: 0.5, rimFacing: { share: 1, floor: 0 }, groups: { count: 3, lap: 0.25 },
    // The cell's own lobes (x, y, z of the centre and the radius, before fitting to its width, the form of the glass's
    // CLOUD_LOBES): a wide low row, the near studs, a heap and its top, read by eye off approved 09. More than the
    // glass's cloud has, so the cell is drawn by a program of its own, made at its door.
    lobes: [
      // the right, which only covers: of the low row, the near studs, the heap and the small ones
      [0.085, 0.335, -0.01, 0.07], [0.165, 0.332, 0.01, 0.058], [0.232, 0.328, 0, 0.042], [0.03, 0.345, 0.072, 0.042], [0.11, 0.33, 0.065, 0.04], [0.185, 0.335, 0.045, 0.032], [0.115, 0.385, 0.005, 0.045], [0.18, 0.37, 0, 0.034], [0.08, 0.425, 0.02, 0.032],
      // the lit: the low row
      [-0.255, 0.33, 0, 0.045], [-0.185, 0.335, 0.01, 0.062], [-0.1, 0.335, -0.01, 0.07], [-0.01, 0.335, 0.01, 0.075],
      // the near studs
      [-0.2, 0.325, 0.05, 0.035], [-0.135, 0.345, 0.06, 0.04], [-0.06, 0.33, 0.07, 0.045],
      // the heap
      [-0.14, 0.395, 0, 0.05], [-0.06, 0.41, 0.015, 0.066], [0.035, 0.4, 0, 0.058],
      // the top and the small ones on the heap
      [-0.1, 0.45, -0.01, 0.04], [-0.03, 0.47, -0.005, 0.055], [0.04, 0.45, -0.01, 0.04], [-0.175, 0.375, 0.03, 0.032], [0, 0.42, 0.045, 0.036], [-0.075, 0.385, 0.055, 0.034],
    ] as readonly (readonly [number, number, number, number])[] | null,
    // THE TONE (the lead's ruling of Dec 8, 2026, 8:44 PM MT, after three sheets beside approved 09 at 1 to 1: the lavender
    // loaf and its white outline out; a step, the cell's fault stays open). The lines low and only on the faces turned to
    // the sun (`rimFacing`), the glint small and hard, no tube. The vapour takes its colour from the light by `tint` and
    // holds a warm `heart` that falls across the body (`litAcross`: what the body's width takes of it); the first `unlit`
    // masses, the right, only cover, so the side away from the sun stands dark as the picture's.
    // A HEAVIER BODY (Dec 12, 2026, by three trials beside approved 09 on the capture page, Desktop): the body stood as a
    // soft tan blur whose right third was clear glass balls with the land seen through them, where the picture's is a
    // solid heap, warm on the sun's side and dark slate away from it and under it. `depthAcross` 6 to 14 (the body covers
    // what is behind it across its whole outline), `shade` 0 to 5 (the side away from the sun loses it), `billow` 1 to 3
    // (each mass takes the sun on its own near face), `noise` 0.55 to 0.45. At `billow` 12 the masses stood as dark
    // spots on a pale ground (SEEN); at 5 the smudges are harder than at 3. Still open: the billows have no crisp crease
    // between them and no bright rim; the body is soft where the picture's is cut.
    rim: 8, rimThin: 3, blur: 0.1, glint: { gain: 30, tight: 300 },
    tube: { inShare: 0.3, amount: 0, wideShare: 0.015, bandShare: 0.1, widthShare: 0.012, footShare: 0.6, sideLean: 0, joinShare: 0.04 },
    milk: { softShare: 0.6, leastShare: 0.02, drawIn: 1, depthAcross: 14, cover: 0.995, tileShare: 0.07, noise: 0.45, bright: 1.1, sun: 0.25, fill: [3, 0.3, 0], thinBright: 0.8, rimSoft: 0.05, billow: 3, shade: 5, facet: 0.25, tint: [0.2, 0.42, 0.6], heart: [2.15, 1.2, 1.4, 1.5], unlit: 9, litAcross: 30 },
    // A cell is handed over from no sculpture of its own look: its vapour's light is its own on every frame.
    milkFrom: null as { bright: number; cover: number; sun: number; shade: number; fill: readonly [number, number, number] } | null,
    inner: { colour: [0.62, 0.32, 1.0], radiusShare: 0.07, at: [0.04, -0.17, 0.08], amount: 1.6 },
    // THE BOLT (the world's own channel, src/world/light/bolt.ts; approved 09: one white channel from the cell's belly to the
    // land by Atlanta). `topAt`: its top in the body (shares of the width from the middle); `underM`: how far under the
    // body's place the land's top lies; `foot`: where it meets the land (shares of the width, to the side and toward the
    // eye, as the glow's); `wide`: its width, times the world's; `share`: its light; `shape`: the start that names its form;
    // `grown`: how far it has run, held just under the world's `BOLT.foot.from` so the glare the world lays at a foot in
    // the sea is not lit over the land (the burst is the light at this foot).
    bolt: { topAt: [0.03, -0.06, 0.06], underM: 0.215, foot: [0.075, 0.045], wide: 0.5, share: 2, shape: 3, grown: 0.99 } as { topAt: readonly [number, number, number]; underM: number; foot: readonly [number, number]; wide: number; share: number; shape: number; grown: number } | null,
    glow: { to: [3.4, 0.8, 3.6], share: 1.3, radiusShare: 0.16, sideShare: 0.125, nearShare: 0.15 } as CloudGlow,
    burst: {
      specks: 2400, reachShare: 0.22, deepShare: 0.75, gather: 2.6, sizeM: [0.0012, 0.003], least: 0.5, fall: 0.5,
      cores: [[0.13, 0.2], [0.07, 0.5], [0.035, 1]] as readonly (readonly [number, number])[],
      light: [0.85, 0.2, 1.0], gain: 10, soft: 0.3, core: [0.5, 1.8], leastPx: 1.2, liftM: 0.002, sideShare: 0.125, nearShare: 0.15,
    },
  },
} as const;

/**
 * THE BELL JARS OF PLACES (./domes.ts; approved 16), first making. `steps`: the turns of the lathe about the vertical;
 * `arc`: the rings of the half ball over the wall (triangles a jar: `steps` times twice `arc` and one more: the foot is open).
 * `footShare`: how far the open foot's edge lies under the jar's box, as a share of the jar's radius: it lies in the
 * plate, so the wall stands straight in its light down to the plate's top.
 * `wall`, `wallM`: the glass's wall as a share of the jar's radius, and its cap in metres, the jar's own (LAB, Dec 14,
 * 2026; the lead's find of 3:13 PM MT: a thin double line where approved 16 has thick glass). At 0.0345 the wall was 14.5 mm,
 * the glass's own cap (GLASS.wallM), and no larger share showed; with a cap of its own (the world seat's yes, 4:46 PM MT,
 * src/world/glass/dress.ts `wallM`) 0.07 gives 29 mm: an outer line, a clear band and an inner line (SEEN on iPad Places
 * at 7:42 PM beside approved 16; 0.095 with 40 mm was heavy). Starting numbers, by eye. `grade`: the
 * glass's grade (`full`: the jar bends the picture behind it, so what stands inside is seen; at `light` the glass reads
 * no picture and the weather inside was gone, SEEN Dec 7, 2026).
 * `rimFacing`: the lit rim dims where the face turns from the sun, to `floor` of itself at the least (the glass dress's
 * own option; LAB, Dec 14, 2026). With the thick wall the rim's lines stood equally bright all round, three white lines
 * by day under Fog; approved 16 has one bright rim on the sun's side and a dim clear one on the far side (SEEN at
 * 7:42 PM with it: the left rim warm and bright, the right dim). Starting numbers, by eye.
 * `ease`: the power the jar's share is raised to before its glass is mixed over what is behind it (./domes.ts). The rim's
 * light stands far over white, so mixed in by the bare share it was still plain at a share of 0.067 and the jar left in
 * one frame (SEEN Dec 12, 2026, Places to Now, instants 116 and 120 of 240); 1: the bare share.
 */
export const DOMES = { steps: 48, arc: 12, footShare: 0.02, wall: 0.07, wallM: 0.03, grade: 'full', rimTint: [1, 0.86, 0.72], rimFar: { rgb: [1, 0.78, 0.55], share: 1 }, rimFacing: { share: 1, floor: 0.3 }, ease: 2 } as const;

/**
 * WHAT STANDS INSIDE A JAR (./dome-inside.ts; MOTION 7.5 and 12.6, approved 16). Each number read on Desktop stills of
 * Places at frames 600 and 660 beside the picture, Dec 8, 2026.
 * - `icons`, `iconsSmall`: the parts the family's and the small things' icons drawers are asked by.
 * - `clouds`: a kind whose jar holds a cloud of vapour and no icon: the vapour's row, and its box's width and height in
 *   jar widths (the body's own reach; the cloud seen is narrower than its box).
 * - `rain`: the fall under the body of a kind that rains (the config's `rateMmH`) and holds no cloud of vapour: its
 *   width and depth as shares of the body's box; `drop`: the one size its drops are drawn at, mm, and `born`: the
 *   share of the rain's drops that fall (the rain's row for a miniature, ../weather/settings.ts RAIN.box.drops:
 *   approved 16's few fat teardrops). One size on every layout: MEASURED on iPhone, Dec 9, 2026, at 6 and at 3.5 mm
 *   the drops go to a few specks (the rain draws no body under its own least size in px), so 10 stands there too,
 *   where the picture's are finer.
 * - `lights`: a kind's light, its colour at its ball's face and where it hangs in the fall's box (0 the plate, 1 the
 *   body's base, over 1 in the body); `lightRadiusM`: the ball's radius.
 * - `bolt`: in the jar of its `kind`, from `topShare` of the fall's box (over 1: in the body's belly) to the plate, `sideM` aside at each end;
 *   `share` of the flash's light, `wide` of the channel's width, `shape` the bar its lines are seeded by.
 * - `air`: the air a jar holds (approved 16: the fog's jar is filled to its middle with fog; the storm's holds a violet
 *   mist at its foot, the moon's a cool one, the rain's a wet grey; the sun's holds none: the lead's ruling of Dec 9,
 *   2026): half walls turned to the eye, one inside another at `rings` of the jar's radius, of `steps` by `rows`, each
 *   to `tops` of the air's top and none higher than the jar's straight wall. A kind's air (`kinds`; `wet` for a kind
 *   that rains and has none of its own; any other kind: none): its top at `top` of the jar's height (0: no air), its
 *   `colour` times the frame's horizon light (never over 1), laid over the frame so that it hides what is behind it
 *   by as much as it lights; and what it says of the form in place of `mist`, the form of a low mist:
 *   `most`: over 1, the air is a body of its own colour: it takes the strength of the horizon light and not its hue,
 *     its light may be this much in the frame's measure, and it hides what is behind it by its cover (./valleys.ts);
 *   `bumps`: over 0, the top's lift is this many round heads from glass to glass, the walls' nearly one over another
 *     (`lean` apart), in place of the sine along each wall;
 *   `cover`: what a wall covers of what is behind it at the plate (an inner wall less toward its two sides);
 *   `fall`: the cover falls with height by this power of the height left, to nothing at the top;
 *   `rise`: and grows by this much of itself over the height (0: thickest at the plate);
 *   `lump`: it goes up and down by this much of itself at the top (nothing at the plate) along the wall, a sine of
 *     `waves[1]` turns, begun `phase[1]` a row apart (0: no lumps);
 *   `lift`: the wall's top is lifted and dropped along it by a sine of `waves[0]` turns, this much of its height,
 *     begun `phase[0]` a wall apart;
 *   `round`: the top falls to nothing toward the wall's two ends by this power of the sine of the way along, a mound
 *     (0: the air's sides are the jar's walls).
 *   `edge`: the outer wall's cover falls toward its two ends by this power of the sine of the way along (0: whole
 *     from side to side): a body of air seen from the side is thin where the eye's line only grazes it.
 *   THE FOG, A FIRST FORM (Dec 12, 2026, under order 278: a missing part runs before it is judged): its number was 0
 *   by the lead's ruling of Dec 9, 2026 (at the jar's two sides low down it showed an upright edge where it met the
 *   glass's rim), so the fog's jar held a cloud and no fog. Its first form of that morning stood as a plain column
 *   with straight sides short of the glass: a grey box in a jar. A SECOND FORM (the same day): as wide as the jar,
 *   thickest at the plate, its top lifted and lumped as a mist's is, and an `edge`: the outer wall thins toward the
 *   glass and the inner walls sooner (./dome-inside.ts), so no upright line stands at a wall's end. Still one grey.
 *   A THIRD FORM (the same day; approved 16: a white fog, soft at its top): white by `most` in the dusk's blue
 *   light, its sides still thinning toward the glass (whole to the glass it stood as a white box with an upright
 *   edge short of the glass's outer line: SEEN and left), its cover falling sooner with height so the top is soft,
 *   its top two low heads (`bumps`) in place of the peaks.
 *   THE HAZE IN THE SUN'S JAR, A FIRST FORM (Dec 12, 2026, the same order; approved 16: a warm haze low in the sun's
 *   jar): the fog's form, lower and at less cover, in a warm colour kept under the frame's light's limit; in the
 *   third form warm by its own hue (`most`), not by what the limit left of it.
 *   THE MIST, A SECOND FORM (Dec 12, 2026): the first (cover 0.7, 0.6, 0.6, `fall` 0.5, `round` 0.2, `edge` 0) is
 *   whole to the jar's sides and nearly whole to its top. Behind a standing jar's glass, which bends and softens it,
 *   that read as a mound; in the jar that lifts on the way from Places to Now, whose glass does not bend the frame, it
 *   stood as a pale box with a hard top and hard sides from instant 40 to 80 (MEASURED by the air drawn red). Now the
 *   cover falls sooner with height (`fall`), the outer wall thins toward its two ends (`edge`) and the top comes down
 *   toward them (`round`): a low wide haze, soft at its top and its sides, seen raw or through the glass.
 *   THE MIST'S HEIGHT (Dec 12, 2026; approved 16: the haze stands to about a jar's middle): the storm's `top` 0.34 to
 *   0.6, the clear night's 0.3 to 0.55, the wet kinds' 0.22 to 0.5. SEEN and left: in the jar that lifts on the way to
 *   Now the taller haze is a larger pale wash over the dark sea.
 *   THE DROPS ON THE GLASS, A FIRST FORM (Dec 12, 2026, the same order; approved 16: fine drops stand on every jar's
 *   glass, more on the rain's): `drops`: `count` small pale dots on the near half of a jar's wall (`wet`: on the jar
 *   of a kind that rains), each `sizeM` wide (least, most) and `tall` times as high, soft at its rim, covering `cover`
 *   at its middle, at `ring` of the jar's radius, from `from` to `to` of the jar's height and no nearer the jar's two
 *   sides than `sides` of the half turn. Their places are told by the drop's number alone: the same every frame.
 *   BEADS, LAB (the lead's D1776 item 2, Dec 14, 2026; approved 16: wet beads on the glass, each dark above and bright
 *   at a point below, where ours was a pale scatter of dots 1 to 2 px wide): fewer and larger (`count`, `wet`, `sizeM`);
 *   `point`: the bright point's width, a share of the bead's; `rim`: the dark of the bead, as wide as the bead, its
 *   middle `up` of the bead's half height over the point's, leaving `colour` of the frame under it by `cover` at its middle.
 */
export const JARS = {
  icons: 'jar-icons',
  iconsSmall: 'jar-icons-small',
  clouds: { fog: { part: 'jar-puff', wide: 0.85, high: 0.44 }, thunderstorm: { part: 'jar-thunder', wide: 1, high: 0.5 } },
  // LAB ONLY (the lead's D1770 item 3, the rain seat's number of Dec 14, 2026, 8:03 AM MT): `born` 0.3 to 0.13, for about a dozen drops high under the cloud's foot (by its arithmetic: 27 marks in the upper half at 0.3).
  rain: { wide: 0.6, deep: 0.3, drop: 10, born: 0.13 },
  // A kind whose jar holds another code's body than its place's own: the rainbow's jar holds the rain's cloud and drops, with no bow (approved 16's first jar; the lead's ruling of Dec 9, 2026).
  inside: { rainbow: 'I12' },
  lights: { thunderstorm: { colour: [65, 35, 150], at: 0.6 }, sunny: { colour: [30, 15, 4.5], at: 1.35 } },
  lightRadiusM: 0.06,
  // THE KIND AS SHOWN (LAB, Dec 14, 2026, evening; ./dome-inside.ts, shownKind): the clear sky's two kinds, and the kind each of their icons' codes shows (src/data/codes.ts: I01 and I02
  // the sun's, I06, I08, I37 and I38 the moon's). At a typed night hour a `sunny` place shows a moon, and its jar then holds the moon's air and no sun's light.
  shown: { kinds: ['sunny', 'clear_night'], codes: { I01: 'sunny', I02: 'sunny', I06: 'clear_night', I08: 'clear_night', I37: 'clear_night', I38: 'clear_night' } },
  // `under`: the shares of the jar's own cloud's vapour between which the bolt comes in under it (./dome-inside.ts, `boltUnder`; D1525: nothing falls under no cloud; working).
  bolt: { kind: 'thunderstorm', topShare: 1.12, share: 2.5, shape: 3, sideM: 0.02, wide: 1.1, ease: 2, under: [0.8, 1] },
  air: {
    // LAB (the lead's D1776 item 2, Dec 14, 2026: the air a low soft pool on the jar's floor, no upright pillar, no hump that reads as a body). The two inner walls stood at
    // 0.75 and 0.5 of the jar's radius and were seen as a pillar in the jar's middle: they stand at 0.95 and 0.9, so the body ends at the glass and no side of it is seen
    // inside the jar; every top is lower and the cover falls sooner over the height (`fall`). The fog's own light is brought down (`most` 1.7 to 1.15): at 1.7 its soft top
    // was burnt to one white and read as the top of a box.
    // LAB (D1776 round 2, Dec 14, 2026): the air is drawn after the jar's glass (./dome-inside.ts), so it is seen where it stands and not through the glass: the walls
    // stand at 0.97, 0.9 and 0.8 of the jar's radius, the outer one at the glass, and a kind's `edge` thins every wall to its two ends, so the pool lies from glass to glass
    // with no upright side. The beads (`drops`) stand on the glass's outer face (`ring` over 1), each a round of `corners` points: a dark body (`rim`) and a bright point in it.
    rings: [0.97, 0.9, 0.8], tops: [0.8, 1, 0.9], steps: 24, rows: 5, footRows: 2, waves: [1, 2], phase: [2.4, 1.7], lean: 0.45,
    // `night` (LAB, Dec 14, 2026): the power of the frame's night share (the glass's uNight: 1 by day and at the showcase's dusk) the air's and the beads' light takes. SEEN on iPhone and iPad at
    // 10 PM: with none the fog's air stood blown white in a night jar; at 1 it was all but gone. Starting number, by eye.
    night: 0.5,
    // `seat` (LAB, Dec 14, 2026, evening; ./dome-inside.ts, jarSeat): the air is whole with its jar's foot on the plate and none with the foot this share of the jar's height over it.
    // Dec 14, 2026, later: 0.5 to 0.9, so a quarter of it stands on the plate at frame 196 of Now to Places on iPad (the foot 0.45 of the jar up), with the kept tuft.
    seat: 0.9,
    // `seatEase` (LAB, Dec 14, 2026, late evening): the power of that way. 2 to 1: at frame 196 the air stood at a quarter and was not seen before about frame 208 (the lead's order 2).
    seatEase: 1,
    // `zenith` (./dome-inside.ts): how far the air's light turns from the horizon's tint to the zenith's own, at the horizon's strength. By eye beside approved 16.
    zenith: 0.6,
    // `tint` (./valleys.ts, ValleySet.tint): how far the air takes that light's hue. By eye beside approved 16.
    tint: 0.18,
    // `under` (./dome-inside.ts, underMesh): what the dark under a floor leaves of the plate's light where it is whole. By eye.
    under: [0, 0, 0], underTo: 0.4, underBy: 2.5,
    // `above` (./dome-inside.ts): how much thinner a body with a dark under it stands to an eye straight over it. By eye.
    above: 1,
    // THE DRIFT (LAB, Dec 14, 2026, evening; ./dome-inside.ts): a body with billow is two bodies, the second's lumps and heads apart (radians) from the first's, each drawn
    // at share, swaying swayRad each way about the jar's upright once in periodBars of the frame's bars, the second the other way at counter of it. By eye.
    drift: { apart: 2.2, share: 0.62, swayRad: 0.3, periodBars: 2, counter: 0.7 },
    // THE HEAPS (LAB, Dec 14, 2026, late evening; ./dome-inside.ts, heapsMesh): the soft rounds in a pool with `heaps`: their half widths (shares of the jar's half width),
    // how tall to wide, their middles' heights (shares of the pool's top), how deep fore and aft they stand (share of the jar's half width), their cover at the middle,
    // the points round one, and their roll (`roll`: each set's ring, `slide` of the jar's width each way and `rise` of its height each way, once in `periodBars`). By eye.
    // `shade` (LAB, Dec 14, 2026, late evening; the lead's eye on b7786ddd: "a paler thinner even pool for the picture's dense heaped fog"): each heap's own shade, a dark
    // round `size` times the heap's, its middle `drop` of the heap's height lower, leaving `colour` of the frame at `deep` of its middle. By eye beside approved 16.
    // Dec 15, 2026, 12:00 AM MT (the lead's D1948, pool terms 1, 4, 5): the fog's walls fall off faster and are lumped less (`fall` 1.2 to 2, `lump` 2 to 1: their tall lumped
    // columns stood as upright streaks over the heaps while the jar rode in, SEEN on iPad at frames 196 to 208, gone with the pool not drawn), and the heaps carry the body
    // (`cover` 0.7 to 0.88, the fog's `most` 1.1 to 1.005, `tint` 0.25 to 0.18). MEASURED on iPad: dusk mid 132, 137, 150 beside approved 16's 133, 134, 150; at 1 PM the
    // hollows 15 and 17 under the air over the pool.
    // Dec 15, 2026, 2:16 AM MT (the lead's D1948, pool term 2: "at least three heaps of unlike heights with shaded blue hollows between, no even fade"; SEEN on iPad at
    // 086681a1: one wide round at the top's middle over level blue streaks): more and smaller heaps, as tall as wide, their middles higher (the fog's `heaps` 10 to 16,
    // `sizeR` [0.28, 0.5] to [0.14, 0.38], `tall` 0.8 to 1, `at` [0.45, 0.82] to [0.45, 0.9], `cover` 0.88 to 0.8). By eye beside approved 16: five heaps can be told.
    // Dec 15, 2026, 2:43 AM MT (pool term 5; SEEN at 1 PM: the hollows stood blue in a grey scene): the shade's `colour` [0.4, 0.47, 0.66] to [0.5, 0.53, 0.6]. MEASURED on iPad:
    // a hollow at 1 PM 140, 144, 149 (was 136, 142, 152), 16 under the air over the pool; at dusk 96, 93, 111 (was 92, 91, 113; approved 16's darkest hollows 82, 78, 96).
    // `lower` (LAB, Dec 15, 2026, 12:43 AM MT; SEEN on iPhone, whose eye stands high over the jar: the heaps hung as a haze in the air over a flat pale round on the floor,
    // no pool to tell): to an eye more than `from` (the sine of its height over the jar's floor) the heaps stand lower, their heights times 1 less `by` for each 1 of that
    // sine past `from` and never under `least`, so they lie on the floor's round as heaps on a pool. iPad's eye is under `from`: its frames are the same to the bit (MEASURED, Places at 7:42 PM and
    // Fog at 1 PM, 0 px changed); Desktop's is a little over (heaps a little lower).
    // `shade.body` (LAB, Dec 15, 2026, 3:52 AM MT; the lead's D1948, pool term 5: "at 1 PM on the pale frame the pool reads as a body by shade under its heaps, 15 levels or
    // more against the air above it inside the jar, never by a whiter white". MEASURED at head d7f5bc77, Fog at 1 PM on iPad: the body under the heaps stood 2 to 6 OVER the
    // air above it; a pool the tone of the fog round it is told by its hollows alone): the pool's body, not its heaps, keeps 1 less `body` of its light where no direct sun
    // reaches the stage (the frame's uSunShare 0: a covered sky lights a pool from over it, and its heaps shade what lies under them), and all of it under a whole sun, which
    // lights a pool through its side. MEASURED on iPad: Places at 7:42 PM 0 px changed; Fog at 1 PM at 0.45 the body 15 to 23 under the air over the pool, at 0.3 9 to 17.
    // `wisps` (LAB, Dec 15, 2026, 4:16 AM MT; the lead's D1986, "then wisped heap edges"; wispsMesh): a heap's `count` thin rounds, each `wide` and `tall` of the heap's size
    // (half its length and half its height), tilted up to `tiltRad` either way, `side` of the heap's size to its sides and `up` of its height over its middle, of `cover` of
    // the heap's own cover. SEEN in scratch on iPad at dusk: 2 a heap 1.1 to 1.7 long and 0.16 to 0.26 high stood as straight scratch lines; these read as one soft mass.
    // `least` (4:47 AM MT; SEEN on iPhone: lowered with their heaps to a high eye, the wisps lay as thin flat lines): the wisps thin as the heaps are lowered (`lower`) and
    // are gone where the heaps keep this share of their height or less. With the heaps' own least (0.4) a faint line was still seen on iPhone at the roll's frame 240.
    // THE FLAT LINES' CAUSE, AND A HIGH EYE'S POOL (Dec 15, 2026, 5:21 AM MT; FOUND by five scratch stills on iPhone, Fog at 7:42 PM): the lines were not the lowering's.
    // In a squat jar (iPhone's: as high as wide) a wisp's upper corners were held under the glass's shoulder one by one, so its top was cut level and hard. A wisp now
    // stands whole under the shoulder by its place (wispsMesh), and the lines are gone at every height of the heaps. SEEN with them gone: at the old figures (the heaps
    // at 0.6 to 0.75 of their height on iPhone, no wisp) the heaps lay as flat pale ovals with dark gaps, pads on a pond; `lower.least` 0.8 with the wisps' `least`
    // 0.5 (iPhone: 0.6 of the wisps) is one torn mass over the floor's round with the cloud free over it; no lowering at all stood up into the cloud's foot.
    // MEASURED on iPad, Places at 7:42 PM and Fog at 1 PM: 0 px changed.
    // THE POOL DARKENS TOWARD ITS FOOT (`sink`; Dec 15, 2026, 5:50 AM MT; MEASURED on approved iPad 16 down the fog jar's middle against ours, by px over the plate:
    // approved 56, 64, 82 at 4 px to 130, 132, 148 at 64; ours stood 159, 162, 169 to 140, one even pale slab; with it 51, 60, 77 to 125, 129, 140). A dark of the
    // body's own form (sinkMesh): `top` of the body's height, the three walls' covers `cover` at the plate falling to nothing at its top by `fall`, a round on the plate
    // of `floor` out to `floorTo` of the jar's half width, thinning to the two sides as the far wall does, its tone `colour` (what is left of the frame under a whole cover: the dusk sea's blue, not black).
    // `shut` of it is gone under a covered sky (Fog at 1 PM stood 55, 60, 70 at the foot with the whole of it: a dark pit in a pale jar; with half, 90, 93, 99), and
    // `high` of it for each 1 of the eye's sine past `lower.from` (iPhone's eye looks down on the pool's lit top: MEASURED there at rest, Fog at 7:42 PM and at 1 PM, 0 px changed by it). By eye.
    // A LOWER POOL, FREE OF THE CLOUD (LAB, Dec 15, 2026, 11:20 AM MT; MEASURED on approved iPad 16 down the fog jar's middle, green by row at our px: 91 at row 510 under
    // the cloud's foot, 98, 100, 103, then 118 at row 550, 133, 138, 136, 134, 128 at row 600, 118, 105, 92, 80, 71, 58 at row 660: clear air for 40 px under the cloud,
    // the pool's top at about row 550, dark by even steps to its foot. Ours stood 122 at row 510, 150 at rows 520 and 530, 128 at rows 580 to 600, 71 at row 660: the
    // pool's top lay in the cloud's foot as one level pale band). The fog's `top` 0.56 to 0.44, the heaps down through more of the body (`at` [0.45, 0.9] to
    // [0.3, 0.9]: with them over its upper half alone the dark's top stood as a level step under them, 135 to 115 in 10 rows) and thinner (`cover` 0.8 to 0.66), and
    // the dark as high over the plate as it was (`sink.top` 0.45 to 0.6). MEASURED with them: 95 at row 510, 98, 105, 120, 141 at row 550, 143, 136, 131, 135, 134 at
    // row 600, 124, 102, 95, 86, 79, 70 at row 660; the dusk mid 136, 136, 147 beside approved 16's 133, 134, 150.
    // LESS OF THE DARK UNDER A COVERED SKY (LAB, Dec 15, 2026, 11:55 AM MT; SEEN on iPad, Fog at 1 PM, with the lower pool and the dark's higher top: a dark grey pit
    // under pale heaps in a pale jar; MEASURED green down the jar: the air over the pool 163, the heaps 147 to 155, the foot 89 to 103): `sink.shut` 0.5 to 0.85.
    // MEASURED with it: the foot 113 to 124, 39 to 50 under the air over the pool; the heaps as they were; Places at 7:42 PM on iPad 0 px changed.
    // THE POOL'S LIT SIDES (`sides`; Dec 15, 2026, 7:25 AM MT; MEASURED on approved iPad 16 across the fog jar 60 px over its plate, 16 px steps from the glass on the
    // sun's side: 198, 158, 150, then 159, 139, 143, then 140, 129, 143, the middle 123, 124, 142, and by the other glass 142, 136, 147, then 155, 136, 144; ours stood
    // 134, 124, 134, then 113, 116, 129, then 108, 111, 125, the middle 123, 127, 138, then 112, 116, 130, then 93, 90, 106; with them 168, 148, 139, then 150, 135, 131,
    // then 134, 123, 125, the middle as it was, then 137, 136, 142, then 148, 140, 142; restated Dec 15, 2026, 7:52 AM MT and 8:15 AM MT: laid whole over the heaps
    // and tan across a broad band they flattened the heaps by the glass; the picture's body is pale and cool, pink by the sun's side glass; now 163, 143, 140, then
    // 142, 131, 133, then 128, 122, 128, the middle as it was, then 134, 129, 137, then 131, 118, 122; MEASURED: a draw in the frame at 7:42 PM shows no lighter than
    // about 169, 155, 140, so the picture's 198, 158, 150 by the glass is not to be had by a cover of this file's). Thin lit walls by the glass (sidesMesh), where
    // direct sun reaches the stage: the `rim` on both sides, pale, under the heaps (its cover falls from the glass's side by the cosine to `power`), and the `sun`,
    // warm, of a lesser cover, over the heaps, whole on the side that looks to the sun and `least` of it on the other. Each is a light that covers (`most` over 1),
    // its `colour` taken `tint` of the way to the sun's hue after the air, its cover `foot` of the whole at the plate, whole at `peak` of the wall's height (by the
    // share of the way to the power `rise`) and nothing at its top (`top` of the body's top). Whole from a sun of 1 over `per`; none at night. By measure and by eye.
    // `high`: an eye over the jar has them less by this much a unit of its height's share past `lower.from` (their own, under the dark's `sink.high`: on iPhone,
    // Places at 7:42 PM, the dark is none and the sides are about seven parts in ten).
    heaps: { sizeR: [0.14, 0.38], tall: 1, at: [0.3, 0.9], deep: 0.5, cover: 0.66, corners: 16, roll: { slide: 0.05, rise: 0.035, periodBars: 2 }, lower: { from: 0.1, by: 1.8, least: 0.8 }, shade: { size: 1.25, drop: 0.55, deep: 0.9, colour: [0.5, 0.53, 0.6], body: 0.5 }, wisps: { count: 3, wide: [0.8, 1.4], tall: [0.28, 0.5], tiltRad: 0.45, cover: 0.45, side: [0.3, 0.8], up: [0.25, 0.75], least: 0.5 }, sink: { top: 0.6, cover: [0.9, 0.5, 0.3], fall: 0.8, floor: 0.45, floorTo: 0.97, colour: [0.07, 0.1, 0.17], shut: 0.85, high: 5 }, sides: { top: 1.05, peak: 0.6, per: 1, most: 2, high: 1.5, rim: { power: 2, cover: 0.6, foot: 0, rise: 3, colour: [1.5, 1.5, 1.6], tint: 0.1 }, sun: { power: 2, cover: 0.8, foot: 0.6, rise: 1, colour: [1.5, 1.35, 1.4], tint: 0.7, least: 0.25 } } },
    // THE MIST AT A JAR'S FOOT (LAB, Dec 14, 2026, evening; approved 16: a violet mist at the storm jar's plate, a blue one under the moon, a pale one under the rain).
    // Drawn after the glass, the mist of main's numbers was all but unseen (SEEN at 7:42 PM and 10 PM beside main, which draws it before the glass and through it). So
    // the three colours 2.5 times over: thunderstorm 1.4, 1, 2.4 to 3.5, 2.5, 6; clear_night 0.1, 0.3, 0.7 to 0.25, 0.75, 1.75; `wet` 1.2, 1.2, 1.3 to 3, 3, 3.25; and
    // the shape: `round` 0.5 to 0.2 and `edge` 1.15 to 0.6, so it lies from glass to glass as a low pool and not as a mound in the middle. Starting numbers, by eye.
    mist: { cover: [0.55, 0.4, 0.35], fall: 1.8, lift: 0.1, lump: 0.8, round: 0.2, rise: 0, edge: 0.6, most: 1, bumps: 0 },
    kinds: {
      // THE FOG'S POOL (LAB, Dec 14, 2026; the lead's term: the picture's fog is a soft pool low in the jar; approved 16's third jar: white and dense from the plate to about
      // half the jar, from glass to glass, a soft uneven top, the cloud clear over it). MEASURED on iPad, Fog at 1 PM, at rest: round 2's pool stood at 167 of 255 on the
      // jar's floor in a sky at 164 and was not seen; its colour 1.7 times over changed no bit (it stood at its limit, `most`). So: the limit 1.15 to 1.45; the covers 0.55,
      // 0.4, 0.4 to 0.95, 0.45, 0.35 and `fall` 1.7 to 0.9, so the body is whole at the plate and thins evenly to its top (SEEN at 7:42 PM and 10 PM with covers 0.9, 0.8,
      // 0.8 and `fall` 0.55: a flat pale slab to half the jar; with all three walls dense and `fall` 1.1 the middle, where the walls lie one before another, stood as a
      // pillar up to the cloud: the outer wall carries the body); `tops` of its own (the outer wall the tallest: with the shared tops the middle wall stood over the others
      // as a hump under the cloud); `top` 0.68 to 0.52; `lift` 0.3 to 0.08 (at 0.25 with three heads the top stood as three peaks); `edge` 0.6 to 0.15 (the walls less
      // thinned to their ends: a pool, not a mound). Starting numbers, by eye beside approved 16.
      // SOFTER, AND ROUND THE FAR SIDE (LAB, Dec 14, 2026, evening): at covers 0.95, 0.45, 0.35 and `fall` 0.9 the three walls, one before another, were whole to near the
      // top and the pool stood as a flat grey fill with a line for a top (SEEN at 7:42 PM beside approved 16, whose fog thins over a third of the jar and lets the horizon
      // through its upper part). So: the inner covers 0.45, 0.35 to 0.3, 0.25; `fall` 0.9 to 1.5; `top` 0.52 to 0.62 (the body thins over a longer way and ends as high
      // to the eye); `lift` 0.08 to 0.1. With the outer cover at 0.8 the jar's pale floor showed through at the plate by day (SEEN), so it stays 0.95. `back` 0.6: the
      // outer wall goes on round the far side at this share of the near side's cover (./dome-inside.ts, airMesh): on iPhone, seen from above, the half wall stood over
      // the jar's floor and no higher, and the jar was empty over it (SEEN, Fog at 1 PM); with it the fog stands to under the cloud. Starting numbers, by eye.
      // THE FOG'S POOL (LAB, Dec 14, 2026, evening; the lead's eye: "a grey block with straight sides", then "a flat pale grey fill with a nearly level top and no billows";
      // approved iPad 16: the fog pooled low and soft at the floor, seen through, in heaps). Old (main's): top 0.62, tops [1, 0.95, 0.85], most 1.45, cover [0.95, 0.3, 0.25],
      // fall 1.5, lift 0.1, round 0.1, edge 0.15, back 0.6. New: lower and thinner, soft to the glass at its two sides (edge 1.6), a little softer the higher it stands (pool,
      // ./dome-inside.ts, airMesh), thicker a way up than at the plate (rise), lumped (billow), its top in two heaps a body (bumps 1.5, lift 0.25), the inner walls low (tops),
      // and a floor of its own tone on the plate (floor, floorAt). Drawn twice, drifting (JARS.air.drift). By eye.
      // THE JOINED CELL (LAB, Dec 14, 2026, late evening; the lead's D1948, pool terms 1, 5 and 6): denser and less white (most 1.75 to 1.1 with cover [0.42, 0.34, 0.26] to
      // [0.8, 0.7, 0.6]: at dusk the mid stands by approved iPad 16's 133, 134, 150, and at 1 PM the pool is no whiter than the air over it), and a soft foot (foot 0).
      fog: { top: 0.44, tops: [1, 0.75, 0.6], colour: [32, 32.5, 34], most: 1.005, bumps: 1.5, cover: [0.9, 0.8, 0.7], fall: 2, lift: 0.25, lump: 1, round: 0.1, rise: 0.3, edge: 1.6, back: 0.5, pool: 0.15, billow: 0.6, floor: 0.06, floorAt: 0.02, under: 0.92, heaps: 16, foot: 0 },
      // THE OTHER JARS' AIRS (LAB, Dec 15, 2026, 12:45 PM MT; MEASURED against approved iPad 16 at dusk, the jar's middle 60 px, by px over the plate; starting numbers):
      // the storm's stood pale grey toward the plate (142, 145, 167 at 8 px against the picture's 106, 104, 156): a light this strong is cut at the frame's own most, so
      // its hue was lost; a weaker violet keeps it. The night's was a bright blue slab (53, 97, 162 against 15, 73, 121): it has a `dark` of its own under its light (what a
      // whole cover of it leaves of the frame; ./dome-inside.ts, darkOf), a dimmer teal light and a softer, higher top that ends under the moon. The sun's haze was dim
      // (112, 96, 106 at 60 px against 151, 122, 126): more cover, pinker, and thicker a way up (rise, fall).
      // `above` (1:21 PM MT): how many times the sine of the eye's height over the jar's floor these airs thin by (./dome-inside.ts); on iPhone they are faint, on iPad nearly whole.
      thunderstorm: { top: 0.36, colour: [0.5, 0.2, 1.2], above: 2.3 },
      clear_night: { top: 0.6, colour: [0.1, 0.26, 0.35], cover: [0.9, 0.8, 0.7], fall: 2.2, dark: [0.55, 0.75, 0.9], above: 2.3 },
      sunny: { top: 0.49, colour: [44, 27, 24], most: 1.5, bumps: 2, cover: [0.34, 0.22, 0.22], fall: 1.15, lift: 0.25, lump: 0.3, round: 0.2, rise: 0.2, edge: 0.9, above: 2.3 },
    },
    // The rain's mist (LAB, Dec 15, 2026, 12:45 PM MT): it lay pale at the plate and thin in the middle (116, 101, 119 at 60 px against the picture's 140, 125, 146): now
    // thickest a way up (rise 4 over a fall of 1.3), higher, and a warmer, weaker light that the frame does not cut to white.
    wet: { top: 0.45, colour: [1.9, 1.2, 1.25], cover: [0.3, 0.22, 0.19], fall: 1.3, rise: 4, above: 2.3 },
  },
  // `rim.cover` 0.92 to 0.5 (LAB, Dec 14, 2026, evening): by day under Fog a bead's bright point is the sky's own white and only its dark was seen, a dark speck on the
  // glass (SEEN, Fog at 1 PM, iPad and iPhone); at 0.5 it is a faint ring. Starting number, by eye.
  drops: { count: 30, wet: 64, sizeM: [0.016, 0.05], tall: 1.25, corners: 8, colour: [40, 38, 36], cover: 0.95, ring: 1.004, from: 0.04, to: 0.86, sides: 0.07, point: 0.42, rim: { colour: [0.12, 0.13, 0.18], cover: 0.5, up: 0.04 } },
} as const;

/**
 * LAB (the layers' cell, Temperature; never committed): the field's own light. `stops`: the legend's colours as the interface
 * draws its bar (a share of the bar, then red, green, blue of 255); `fromF` and `toF`: the degrees at the bar's two ends;
 * `gain`: the light a texel takes over the linear colour of its stop, in the measure of `NIGHT.day`; `share`: how far the
 * field takes the day's place (1: wholly); `night`: the share of the night's dimming the field keeps (the kit: lit from within);
 * `lapseFKm`: degrees F the field falls a km of height over the broad ground (the field is laid from few points and knows no
 * range); `broad`: that ground's reach, a share of the picture's width; `glow`: the share of the legend's colour, at the frame's
 * white, that comes out from inside the body where its face mirrors nothing (the kit: the light inside the slab).
 * THE RANGES IN THE COLOUR, A FIRST FORM (Dec 12, 2026; approved 10: the ranges stand deep and dark in the field's colour,
 * where ours was two flat tones): `lapseFKm` 11.7 to 18 (more than the air's own, by one look: the picture's ranges are
 * that much colder than their basins), and `shade`: a place whose ground falls toward the south-east by `overM` metres over
 * its two neighbours keeps `deep` less of the field's light (a light from the north-west), in step between.
 */
export const FIELD = {
  /** How long a layer's colour or marks take to come or go, in bars of the motion's time (./cross.ts): the two beats of the Map's move from one layer to another (kit/spec/MOTION.md, tab to tab). A starting number. */
  cross: { bars: 0.5 },
  temp: {
    glow: 0.6,
    swell: { rise: 0.04, driftBeat: 0.01, wide: 0.08, loopBars: 2 },
    ground: { flatKm: 60, anchors: [[39.7392, -104.9903, 1609, 0], [33.749, -84.388, -1, 0], [40.7128, -74.006, -1, 0], [47.6062, -122.3321, -1, 0], [33.4484, -112.074, -1, 0], [41.8781, -87.6298, -1, 0], [25.7617, -80.1918, -1, 0], [32.7767, -96.797, -1, 0], [34.0522, -118.2437, -1, 0], [37.7749, -122.4194, -1, 0], [44.9778, -93.265, -1, 0], [41.2565, -95.9345, -1, 0], [35.0844, -106.6504, -1, 0], [31.7619, -106.485, -1, 0], [43.615, -116.2023, -1, 0], [77 / 2, -100.6, -1, 0], [41.4, -101.2, -1, 0], [40.485, -106.8317, 2052, 300], [41.3114, -105.5911, 2184, 300], [38.5458, -106.9253, 2348, 300]] as readonly (readonly [number, number, number, number])[] },
    fromF: -10, toF: 110, share: 1, night: 0.25, lapseFKm: 18, broad: 0.06, shade: { deep: 0.55, overM: 900 },
    stops: [[0.0, 222, 232, 248], [0.083333, 170, 150, 224], [0.208333, 112, 84, 190], [0.333333, 58, 54, 160], [0.458333, 44, 78, 186], [0.583333, 63, 113, 213], [0.625, 65, 134, 211], [0.6875, 69, 169, 208], [0.75, 133, 194, 179], [0.791667, 195, 205, 148], [0.833333, 243, 209, 120], [0.895833, 240, 164, 85], [0.958333, 230, 116, 69], [1.0, 220, 84, 62]],
    gain: [0.7, 2.0, 3.73],
  },
  /**
   * THE RAIN OVER THE LAND BY THE HOUR (./field.ts, `rainLight`; kit/spec/MOTION.md 8.1: "The time shown decides where
   * clouds, rain, storms, colours and the edge of night are"; approved 09: a pale blue light on the land where light
   * rain falls, a violet one where it is heavy). A FIRST FORM of Dec 11, 2026, numbers by one look: a light ADDED to the
   * land's own where the data's picture of the hour tells a rate. `fullAtMmHr`: the rate at which the light is 63 % of
   * its most; `heavyAtMmHr`: the rate at which the colour is the heavy end's; `light` and `heavy`: the two ends, in the
   * measure of the land's light (`NIGHT.day`); `least`: a rate under this, mm an hour, is no rain.
   * THE FALL UNDER A CLOUD BY THE HOUR: a glass cloud's fall on the land (its thrown light and its grains) is there where
   * the hour's picture rains over the place's own cell, a rate at or over `least` (./field.ts, `rainOver`; kit/FAULTS.md
   * row 579), and not there under it, so at an hour with no rain over the place the cloud throws no rain on the land.
   */
  rain: { fullAtMmHr: 1.5, heavyAtMmHr: 10, least: 0.1, light: [1.3, 2.3, 4.2], heavy: [3.2, 1.2, 5.4] },
} as const;
