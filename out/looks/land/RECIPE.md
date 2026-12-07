# The land's recipe

What makes the look of the Map's land (`map-slab`, `map-night`) and of the storm's piece of it (`storm-slab`), kept by the land's seat for the lead's "Look lock". Times are Mountain Time, Dec 6, 2026. A claim is MEASURED (run here, with how), STATED (said by a named source) or UNKNOWN.

## What makes the look

One closed glass body in the shape of the lower 48 states, with the ground's real relief on its top, lying in the water. The mesh carries the broad shape; a picture on the top carries the fine relief and the state lines; the glass's own dress draws both.

| Step | File and function | What it does |
| --- | --- | --- |
| Bake, ahead of time | `scripts/land/fetch.mjs`, `scripts/land/bake.py` | Cuts height, outline, state lines and lakes onto the fields' own grid (the fields' Lambert), into `public/land/relief.png`, `lines.png`, `land.json` |
| Bake the reading | `scripts/land/read.mjs` | Writes the ground's reading (tops, mesh tops, coasts) into `public/land/read/` so the app need not make it |
| Bake the first body | `scripts/land/first.mjs` | Writes `public/land/first.png`, a small picture a quarter as fine, for the body that stands while the country's own is made |
| Bake the towns | `scripts/land/towns.mjs` | Writes 679 towns into `land.json` |
| Read | `src/world/land/baked.ts`: `loadLandWhole`, `landReadSteps`, `landSamplers` | The ground as samplers: `topM`, `meshM`, `coast`, `state`, `lake` |
| Mesh | `src/world/land/mesh.ts`: `buildLandMeshSteps` | A lattice inland, finer along the coast; top, wall and foot; a bevel at the coast; grooves at state lines |
| Top's pictures | `mesh.picturesSteps()` | The top's normal and its lines as two pictures, handed to the glass as `slabTop` |
| Night | `src/world/land/night.ts`: `nightPicture` | The light of each place by its own sun's height, a small picture handed to the glass as `slabTop.light` |
| Towns | `src/world/land/towns.ts`: `townSpecks`, `drawTowns` | Warm specks of light on the night side, lit by the same picture of the light |
| Dress and draw | `src/world/land/index.ts`: `landPart` | Hands the mesh to `dressGlass` (`src/world/glass/dress.ts`), draws in the glass's passes, cuts the body at the water's level |
| The storm's piece | `src/world/land/piece.ts`: `pieceSteps`, `grownLay`; `src/world/land/storm.ts`: `stormSlabPart` | The ground under a box of the stage, by the same machine |

## The settings that matter

All in `src/world/land/settings.ts`. None is a config key.

| Setting | What it does |
| --- | --- |
| `RELIEF_TIMES` 30 | How many times the relief is raised over the land's own scale on the Map |
| `MESH_STEP_TEXELS` 8, `LATTICE` | The lattice's step inland and how much finer it is at the coast; they set the triangles |
| `SOFTEN.coastTexels` 2 | How far the outline is softened before the mesh: a cast coast, not every inlet |
| `RELIEF_KIND`, `RELIEF_BAND` | The relief's kind: a broad base kept by a share, ranges between two widths, and the crests' own lines drawn as a narrow lip on a soft flank |
| `TOP_PICTURE` | The lines' bell, their width on the screen in px, their own pale light |
| `NIGHT` | The colours of the day side, the warm band, the line and the night side; the band's end in degrees |
| `LAND_GLASS` | The glass's options: `slabMirror`, `slabFill`, `slabDew`, `glint`, `slabEdge`, `slabLine` |
| `BEVEL`, `GROOVE`, `LAKE` | The round-over at the coast, the state line's groove, the lake's sunk flat |
| `WATER_CUT`, `COME` | The cut at the water's level; how far under the water a late land starts |
| `WARM`, `BUILD` | The size of one slice of the work on a live page |
| `FIRST`, `LAND_READ` | The steps the small first body and the baked reading are stored by |
| `TOWNS` | A speck's size, count per people, spread, light, and the twinkle |
| `STORM_SLAB` | The storm's piece: its texel on the stage, its rim, its lattice step, its relief's times |
| `STORM_GLASS` | The storm piece's own glass over `LAND_GLASS`: the near wall leads out half the top's light (the Map's a tenth) |
| `STORM_SLAB.light` | The sheen: a light of the piece's own over the face, a picture handed to the glass as `slabTop.light`; `least` everywhere, `lobes` added as bells across the width, `edge` for the near wall |
| `STORM_SLAB.valleyCells`, `.valley`, `.edgeLine` | The fine lines: a texel of the ground that gathers the water of this many texels is on a line; the ribbon's width and lift, `dark` and what a crack leaves of the face's light, its least width in pixels; the faint rim on the near edge's top and where across it begins |
| `WARM.budgetShare`, `.budgetFloorMs`, `.frameMostMs`, `.shownSlices`, `.aheadSlices` | The land's slices in a live frame: the share of the last frame's time they may take, never under the floor; the counts that rule a fast frame; the most of a frame's time that is counted |

## What was tried and failed

All MEASURED by looks on Dec 6, 2026, beside approved Desktop 09.

- Softening the coast under 3 texels: Cape Cod's arm was lost and Maine's corner fell 4 px short on Desktop.
- Softening under 1.2 texels: the islands and channels of Puget Sound and the Cape stood as blades of wall a pixel wide.
- A crest's lip twice as high and wider: the crests drew as worms with broad dark sides.
- A glint at a gain of 3 and a tightness of 5: the land read as tan clay; wider still, as plaster.
- The wall's light at a share of 0.7: the east coast's wall read bright blue.
- A state line's groove 4.2 mm to a side and 1.6 mm deep: a line 3.1 device px wide on iPhone against the picture's 2.2.
- The first numbers of the night's colours: a mean distance to the picture of 30.4 of 255 a channel over 13 patches; the numbers kept stand at 15.4.
- The storm's piece at the rod's true measure (relief times 1): the highest ground under Atlanta's box stood 7.3 mm over the slab and the plate read as flat. At 3 and at 8 times the ridges showed only as thin dark marks at the far side. Kept: the Map's own 30 times, by the lead's word of 4:10 PM (the picture wins over the rod's measure).
- The storm's piece in the Map's own glass (`LAND_GLASS`) with no light of its own: an even blue plate at 69,87,123 to 52,71,105 where approved Desktop 13's face stands at 130,132,152 to 47,83,111.
- A darker, wholly mirrored top (`slabMirror` 1, `slabFill` 0.4 and 0.45, `slabDew` 0.15): dark water, a quarter of the picture's level on the face. The sky's mirror at the Storm's dusk is dark, and the glint finds no sun (a gain of 20 at a tightness of 2 changed nothing).
- The fine lines in the top's own picture (as the Map's state lines are): near the eye one texel of the picture is about 11 pixels of the frame, and a line broke into single points. Kept: ribbons on the top, of one width on the stage.
- The lines as a white light added to the face (gain 0.45) with a white line on the near edge's top (gain 2.5, 238 a channel) and a pale lit wall (66 to 147): approved 13's lines are dark cracks, its edge's top is dark at the left and a thin pale rim at the right (110 to 117), and its wall is dark clear glass (20 to 60).
- The wall's warm lights as ten even bells: a row of even bars.
- A land not cut at the water's level: the sunk body showed through the water as it rose (fault 136, mended by `WATER_CUT`).

What still differs from the picture, by the lead's eye: the wall is a flat slate band where the picture has a tall clear glass wall; the night land is flat navy where the picture has dark glass with its relief lit; the towns are sparser and dimmer than the picture's lit coast.

## The cost

| What | Number | How |
| --- | --- | --- |
| The Map's body | 113,348 triangles, 66,812 vertices (limit 120,000) | MEASURED, the app's readout at frame 600 on Desktop |
| The towns | 2,943 specks, 5,886 triangles | MEASURED, the same readout |
| The Map's frame | Desktop 264,020, iPhone 275,480, iPad 292,774 triangles (limit 300,000) | MEASURED, the app at frame 600 |
| The storm's piece | 69,898 triangles on Desktop | MEASURED, a look's build at frame 240 |
| The reading from the baked files | 121 slices, 227 ms in all | MEASURED in node, `landReadSteps` |
| The first body | 29 slices (18 of the mesh, 11 of the pictures) | MEASURED in node and on a live page |
| The country's own body | 215 slices (50 of the mesh, 165 of the pictures), about 1.2 s in all | MEASURED in node |
| A slice on a live page | read: median 1.9 ms; build: median 2.4 ms, most 10.7 ms | MEASURED, headless Chromium with a software renderer, Desktop |
| The files | `public/land/`: 50 files, 12,856,790 bytes | MEASURED, `du -sb` |
| A frame's time on a real device | UNKNOWN | No device was run |

## How another unit takes it by import

- THE STORM'S PIECE, THIRD LOOK (Dec 6, 2026, 5:25 to 5:55 PM MT; settings in `STORM_SLAB`, `src/world/land/settings.ts`). Small swells: `swell` (slope 0.12, seven waves from 0.012 to 0.1 m, `farShare` 0.3), laid into the top's picture of normals by `src/world/land/swell.ts`. Cracks: `valley` (0.004 m wide, uneven 0.45 to 1.7 times every 0.17 m, crinkled by 0.006 m at a piece's inner cuts, 0.007 m over the top) and their light side `valleyGlint` (0.0012 m, 0.0016 and 0.0012 m aside). Glints: `faceGlints` (rows 0.03 m apart at the near edge, twice that at 0.15 m, one place in five holds one, widths from 0.05 to 2 times; at half the places and a growth of 0.3 m they read as salt, the lead's eye of 6:04 PM MT). A line's least width is measured across its own way on the frame and it is never fainter than half. iPhone alone: the light about the tower's foot (`lightBy.iphone`: 0.85 of the light, half of it far, 0.45 at the near edge, 0.35 more to the left) and the near edge's bays (`nearEdgeBy.iphone`: 0.05 m deep, 0.15 m a bay). The lattice inland at 12 texels (`stepTexels`), the foot a fan (`footFan`), what a level sheds in `byLevel`. A trial without a build: `LOOK_QUERY='storm={"given":{"set":{...whole objects of STORM_SLAB...}}}'`; a level: `level=medium`; the stand-ins not drawn: `standins=off`.
- A piece of the same ground under any box of a stage: `pieceSteps(read, country, rectangle, cellMetres, lay, box)` from `src/world/land/piece.ts`, then `buildLandMeshSteps` and `dressGlass`. `stormSlabPart` in `src/world/land/storm.ts` is the whole of it as a drawer; a stage gives it a `StormSlabGiven` (a reader, the fields' grid, a laying).
- A laying at another scale about a place: `grownLay(lay, about, times, to)`; the scale of a laying: `layStretch(lay, rectangle)`.
- Where a place lies on the fields' grid: `landGrid(grid, latitude, longitude)` from `src/world/land/index.ts`.
- The towns' lights on another body: `townSpecks` then `drawTowns` from `src/world/land/towns.ts`, with the body's `topAt` and the light's picture.
- The light of each place by the sun: `nightPicture` from `src/world/land/night.ts`.
- The body is never copied: a seat that needs it claims it through this folder's own drawer, by a seam the lead grants by name.
