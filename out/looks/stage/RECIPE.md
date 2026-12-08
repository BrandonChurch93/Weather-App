# The stage's recipe

Kept by the stage's builder in its own branch (the lead's order D301 i, Dec 6, 2026, 3:46 PM MT). Every claim is
labelled MEASURED, STATED or UNKNOWN. Times are Mountain Time.

## What the stage is

The stage makes no pixel. It says, for one address at one instant on one layout, where the camera stands and what
stands in the world: a list of objects, each with a part, a place, a box and its values (`stageFrame`,
`src/scenes/index.ts`; the frame's type in `src/core/frame.ts`). A drawer of the world then draws each part. So the
stage's look is a look of placing: sizes read on the approved pictures, one camera a screen, nothing chosen to fit.

Since Dec 6, 2026 the stage also has built bodies of its own in `src/world/stage/`: the Storm page's rod and its tower.

## The rod (built, plain first)

What makes it:

- `rodMarkShares(topFt)` in `src/scenes/storm/index.ts`: the marks the stage hands on the object `storm.rod` as
  `values.marks`, heights as shares of the rod's height from its foot. The round heights under the storm's top
  (`ROD_MARK_STEP_FT`, 10,000 ft) and the top itself; a round height nearer the top than `ROD_MARK_CLEAR_FT`
  (4,000 ft) is left out so two collars never touch. The page's type is placed by the same rule.
- `rodProfile(radiusM, heightM, marks)` and `rodMesh(...)` in `src/world/stage/geometry.ts`: an outline of radius
  against height, turned about the axis by `turned(profile, sides, fitM)`. One closed mesh, outward normals, as wide
  and as tall as the staged box.
- `ROD` in `src/world/stage/settings.ts`: `sides` (faces round the rod, 40), `topRoundShare` and `footRoundShare`
  (the rounding of the two ends as shares of the radius), `roundSteps` and `collarSteps` (points along a rounding and
  along a collar), `collarOutShare` and `collarTallShare` (how far a mark's collar stands out and how tall it is, as
  shares of the radius), `marksValue` (the name of the value the stage hands).
- `rodDress(radiusM)` in `src/world/stage/index.ts`: the options handed to the glass's own `dressGlass`
  (`src/world/glass/dress.ts`), by import: `{ body: 'solid', grade: 'full', floorM: radiusM, arrival: { radiusM } }`.
  Clear solid glass at the full grade, bent by its own radius, able to form in a move.
- `createRodDrawer(context)`: draws in the glass's three passes (`GLASS_PASSES`), keeps one dressed mesh per
  `rodKey` (radius, height, marks), tells the dress the object's arrival anew at each draw.
- `registerStageParts(registerPart)`: the one line in `src/world/index.ts`, before the panels.

Cost:

- MEASURED (node, this machine, Dec 6, 2026): the mesh is 3,680 triangles and 1,842 vertices with five marks; it is
  made in 0.89 ms (mean of 100 makes) and made once, then kept.
- UNKNOWN: its cost in a frame on a page (not timed), and on a real phone.

What it lacks (the lead's eye on approved 13, 3:29 PM): darker and heavier than the picture's clear rod; a plain cap;
no climbing point of light; no lit mark level with the storm's top.

How another unit takes it by import: stage an object of a part of your own with a box `[width, height, width]` and
`values.marks`, and register `createRodDrawer` for that part. For another turned body, hand `turned` an outline of
your own and dress the mesh with `dressGlass`. Do not copy the mesh or the dress.

## The tower (built, a first version, Dec 6, 2026)

What makes it (STATED; the numbers are `TOWER` in `src/world/stage/settings.ts`, the code `src/world/stage/tower.ts`,
the test `tests/stage-tower.test.ts`):

- `towerPieces(objects)`: the three staged pieces of the part `storm-sculpture` by `values.piece` (`top`, `tower`,
  `base`), each its box and the height of its under side over the water. The dish alone is taller than its box
  (`base.tallShare`, 1.25, upward).
- `towerLobes(piece, pieces)`: the balls. The anvil: balls evenly round a level oval, one at each end of the long
  axis, uneven by fixed tables (`anvil.swell`, `anvil.rise`), and a spine inside. The column: `column.levels` rings of
  `column.around` balls, each ring turned on, the foot's and the head's rings wider (`column.foot`, `column.head`).
  Fitted by the world's `fitLobes` asked of the three balls that reach the sides and the under side; the column stood
  to its height by `stretchLobes`.
- `towerMesh(piece, pieces, less)`: every ball its own closed body by the world's `buildCloudGeometry`; the dish an
  outline turned about the axis (`turned`, as the rod). `less` is `towerLess(format)`: at `medium` and `low` a ball
  under about 40 px wide is divided once less (iPad: the column; iPhone: both).
- `towerFill(piece, pieces)`: the cloud inside as soft masses for the dress's `milk`: five along the anvil, four up
  the column's axis.
- `towerDress(piece, pieces)`: the options handed to the glass's own `dressGlass`: solid glass at the full grade,
  thin `absorbPerM`, a white `rimFar`, `rimTint` at `linesLevel`, `milk`, `inner: { own: LIGHTNING.rgb }`, `arrival`.
- `createTowerDrawer`: draws the pieces in the glass's three passes; sets the world's bolt (`createBolt`) from the
  frame's `lightning.strike` and draws it in `mirror` and `glass`; hands the dress one band of inner light up the
  axis while a stroke is lit; tells each piece its forming.

What was tried and what it gave (MEASURED by looking, Desktop full size beside approved 13):

- Bubbles as a clear SHELL (the third look): clear glass with pale lines, the right glass, but a shell takes no
  `milk`, no `inner` and no `arrival`, so no cloud, no light inside and no forming.
- Bubbles as SOLIDS with `milk`: a cloud inside and a forming, but each ball is a lens. `bright` 4: dark marbles.
  13 and 19: navy marbles, the cloud hardly seen at frame 0. 34 and 38 with large masses: one flat pale lilac tone,
  frosted marbles. 27 with smaller masses stands, the middle.
- The bolt's light by 12 times the lightning's colour as an inner light: the whole body white. 0.6 in one band 0.045
  of the anvil's width: a soft lilac column round the channel.
- A solid rod with no absorb and lines at 2.2: still a navy bar. Only a shell is the clear tube.

Fewer triangles by size and level (fault 144): `rodShape(format)` and `towerLess(format)` read the frame's layout and
level. A frame draws each body three times (the glass's three passes), so a frame holds three times a mesh. The rod:
3,680 whole, 1,536 with 24 faces, 800 with 16. The tower: 35,752 whole on Desktop and iPad, 31,272 on iPhone; down to
17,852 at Desktop's and iPad's `low` and 13,232 at iPhone's. Tried and not kept: the column's balls as plain
icosahedra, which stand apart as hexagons with gaps. A look of a level is made with the level's shapes forced in a
look-only build, at the size's CSS pixels times the level's cap (config `tiers.budgets`), since no page sets a level yet.

What it lacks is in its row of `parts/PARTS.json`; the first of it (a cloud seen THROUGH clear glass) needs the
vapour's own body inside shells, which is the world's to grant.

How to look at it: the fixed still is `/storm` frame 0. No strike runs there unless the kind in view has lightning;
for a look of the strike the query `kind=thunderstorm` and frame 1328 (beat 22 of the showcase seed's schedule) show
one, and that query also puts the Map's type over the scene.

## The Map's late land, the stage's side

- `mapLandGiven(config, readers)` in `src/scenes/map/land.ts` hands the land what it needs from the stage: `read`
  (the land's files, each asked once and kept), `ahead(frame)` (the read ahead), `mayWarm(frame)`, `comeBars`,
  `came(share, frame)`, `riding(object)`, `underSun(frame, object)`.
- The settings that matter, in `src/scenes/map/settings.ts`: `LAND_AHEAD_REST_BEATS` (1: how long a live page must
  stand at rest, by the motion's own time, before the land's files are asked for ahead of the Map; it was 60 frames
  in a row, which a slow screen never reached); `LAND_COME_BARS_REDUCED` (0: no rise under reduced motion);
  `RIDES_THE_SLAB` (the parts that form by the land's share); `UNDER_SUN_STEP_MS` (how often the place under the
  sun is told anew).
- The length a late land rises over is the motion's own (`LATE_OBJECTS_BEATS`, `src/motion/settings.ts`).
- Tried and failed: a rest counted in frames (kit/FAULTS.md 128). Cost on a real phone: UNKNOWN.

## The Map's fall goes by Denver's cloud (kit/FAULTS.md 146)

- `src/scenes/map/fall.ts`: `FallHeard` (five states), `fallHeardNext(heard, word)` (what the hearer holds after a
  frame in which the land said its share), `fallHeardLeft(objects)` (after a frame with no slab), `fallByCloud(object,
  heard, bars, live)` (a falling part of the world with its three words), and the one cell (`hearFall`,
  `mapFallHeard`). The hearer (`mapLandGiven`, `came` and `ahead`) writes it; the Map's stage reads it.
- No number of its own: the birth is `weatherBorn` of `ridersForm(share)` (`land.ts`), the length a moment is kept
  is `FALL_HELD_BEATS` (`src/scenes/settings.ts`), the rise is `LATE_OBJECTS_BEATS`.
- A capture frame is as staged whatever the cell holds; a live frame is staged by what was heard the frame before.
- A strip of it (no late land comes by itself on a capture page): a LOOK-ONLY build, never in a head, with three
  lines: the stage's `live` also true where `globalThis.__fallLive` is; the hearer's given carries
  `get comeShare() { return globalThis.__comeShare; }` (the land's own door for a look); `fall.ts` puts `hearFall`
  and `mapFallHeard` on `globalThis`. The page is `/map?kind=rainbow`; the cell is set before frame 0, then for each
  frame drawn the share is set and `window.drawn.frame(n)` called (0 for 12 frames, then a rise over 120; every
  sixth frame is enough).
- Through a move (a tap from Now) the frame drawn is the mover's fold of the two stagings: a word one side lacks is
  the side left's until the words change hands. So the hearer is told whether the frame showed the stage's word
  (`fallSeenIn`), and the stop's moment follows the last frame that did not. In numbers, no picture: the case "A
  through the move itself" of `tests/map-fall-cloud.test.ts` counts the drops in the air frame by frame.
- Tried and failed: `born` 0 for the stop (the fold eased it against Now's 1 and thinned the drops in the air by
  their rank: 976 to 472 in one frame); a stop counted from the slab's first frame (the word was first shown a beat
  later and took that beat's drops out at once: 787 of 976 in one frame, frame 180 of the move).
- What the strips cannot show: with the land there the rain at Denver is not seen at all (it lands at the sea's
  level, under the land's top face); and a move from Now, which no capture page has.

## What stands behind a cloud on Now: placed as seen, one real size (Dec 6, 2026)

- The sun of Partly Cloudy and Showers and the back cloud of Cloudy are staged by `behindSculpture`
  (`src/scenes/now/boxes.ts`): the middle is given where the rest camera sees it on the sculpture's plane, in the
  picture's shares, and carried back on the line of sight; the size is real, one on every layout (SP35).
- How the numbers were read: the approved Showcase picture at 1408 wide with a 25 px grid (sun) and a 100 px grid
  (back cloud); every Showcase picture is a nearer view than the Now screen (the sculpture 669 px wide against the Now
  box's 405), so only shares of the sculpture are carried over, never px of the frame.
- Tried and left: the sun at the picture's own shares (it stood clear of our cloud, whose high lobe is 0.16 of the
  width left of the picture's); a size given as seen on each layout (rigid glass then had three sizes: the test of
  SP35 failed); the back cloud at the picture's 0.76 as seen on Desktop (9 px outside the Now box on iPad).
- What the sheets show wrong still: the sun is hidden by the cloud's pale glass, not seen through it; the back cloud
  is a dark body with a pale edge and no glass shell.

## The Map's fall in its own box (Dec 6, 2026)

- `fallUnderCloud` (`src/scenes/map/fall.ts`): under the cloud's middle, top the cloud's under face, foot the slab's
  flat top (a named stand-in number until the land hands its top's height), 0.74 of the cloud's width, the cloud's
  depth, its height said as the rain's own gap. A scene says its own staging of a fall by `fallOf`
  (`src/scenes/contract.ts`), and a held fall goes through the same door.

## How the stage's looks are made

- A still: the built app in capture at one of the three sizes, `window.drawn.frame(n)` or `setAddress` before the
  picture (a page that drew no frame gives a black picture: this happened once).
- A live page (the late land's strip, the read ahead's timing): only through one door that lays a counted guard on
  the browser's context before a page exists; every call to an outside host is counted and stopped, the run fails at
  60, and the log prints the count (kit/agents/RULES.md line 43). A slip of Dec 6, 2026: one run was made without
  the count. The tools are scratch (`/tmp`), not in the repo: `tools/` is not the stage's ground.
- A pair: the approved picture beside mine at one size, then at full size (one CSS px to one px), JPEG at 85.
- A number is read with a 10 px grid laid on a crop round the staged centre, never by eye alone.
