# The stage's recipe

Kept by the stage's builder in its own branch (the lead's order D301 i, Dec 6, 2026, 3:46 PM MT). Every claim is
labelled MEASURED, STATED or UNKNOWN. Times are Mountain Time.

## What the stage is

The stage makes no pixel. It says, for one address at one instant on one layout, where the camera stands and what
stands in the world: a list of objects, each with a part, a place, a box and its values (`stageFrame`,
`src/scenes/index.ts`; the frame's type in `src/core/frame.ts`). A drawer of the world then draws each part. So the
stage's look is a look of placing: sizes read on the approved pictures, one camera a screen, nothing chosen to fit.

Since Dec 6, 2026 the stage also has built bodies of its own in `src/world/stage/`. The first is the Storm page's rod.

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

## The tower (not built; the Storm page's sculpture stays a named stand-in)

What was tried (looks of Dec 6, 2026, 3:33 to 3:42 PM; code held out of the gated head):

- Three pieces read from the three staged stand-in boxes (anvil, column, base disc), each a set of lobes fitted by
  the world's `fitLobes`, meshed by `buildCloudGeometry` (`src/world/glass/shape.ts`) and dressed by `dressGlass`
  as `{ body: 'shell', grade: 'full' }`, all by import.
- FAILED: a hollow ring of lobes. The world's mesh builder looks out from the lobes' mean centre, so a piece with
  nothing at its middle comes out as spikes. Each piece must be whole about its own middle (a lobe on the axis).
- FAILED: a gap between anvil and column when each piece kept to its own box. The column must run into the anvil
  and into the disc.
- FAILED by the eye: one mesh for the whole long anvil. Seen from its middle the end balls are a few points across,
  so the anvil reads as a scalloped bar, not as round balls with deep necks.
- FAILED by the eye: clear glass alone. With no cloud inside, no lightning and no lit rim it reads as pale outlines.
- COST, MEASURED (node, this machine): 37 + 64 + 40 lobes, 40,500 + 19,220 + 10,580 triangles, 1,756 + 1,405 +
  730 ms to build on Desktop. Not shippable (the lead, 3:46 PM): under 1 s together, by detail first.
- UNKNOWN: its build time and frame cost on a page.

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

## How the stage's looks are made

- A still: the built app in capture at one of the three sizes, `window.drawn.frame(n)` or `setAddress` before the
  picture (a page that drew no frame gives a black picture: this happened once).
- A live page (the late land's strip, the read ahead's timing): only through one door that lays a counted guard on
  the browser's context before a page exists; every call to an outside host is counted and stopped, the run fails at
  60, and the log prints the count (kit/agents/RULES.md line 43). A slip of Dec 6, 2026: one run was made without
  the count. The tools are scratch (`/tmp`), not in the repo: `tools/` is not the stage's ground.
- A pair: the approved picture beside mine at one size, then at full size (one CSS px to one px), JPEG at 85.
- A number is read with a 10 px grid laid on a crop round the staged centre, never by eye alone.
