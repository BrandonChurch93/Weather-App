# The family's recipe

The family's builder keeps this (the lead's D301 i, Dec 6, 2026, 3:46 PM MT). It says what makes the look of the family's two crafts, what was tried and failed, what each costs, and how another unit takes it by import. Every number is MEASURED on the build machine (software drawing, 2 CPUs) unless it says STATED or UNKNOWN.

The two crafts:

1. A plate with its small icon (the week row; at 48 CSS px and under the same bodies at the lighter grade).
2. A sculpture that is the family's sun (the kinds `sunny`, `hot`, `smoke`, `haze`, `partly_cloudy`, `showers`).

Both are bodies of the world's one glass. The family writes no glass shader: every body is a closed round mesh handed to `dressGlass` of `src/world/glass/dress.ts` with a set of numbers.

## Where a new part is made

| What | File | Function |
| --- | --- | --- |
| A shape | `src/world/family/geometry.ts` | `plateMesh`, `sunMesh(widthM, scale, fine, shape)`, `cloudMesh`, `dropMesh`, `boltMesh`, `moonMesh`, `starsMesh`: closed meshes, faces outward |
| An icon's pieces | `src/world/family/index.ts` | `iconPieces(code, spanM, scale, 'one')`: each piece is one mesh, one draw |
| A piece's dress | `src/world/family/index.ts` | `dressOf(piece, scale, fire, mirror)`: the glass's options from the piece and `settings.ts` |
| The row's drawers | `src/world/family/index.ts` | `createPlatformsDrawer`, `createIconsDrawer` |
| A kind's sun | `src/world/family/index.ts` | `createKindSunDrawer(kind, draws)` with `kindSunDress(kind, widthM, fire, mirror)` |
| A kind's thermometer | `src/world/family/index.ts` | `createThermometerDrawer(kind)` with `thermometerPieces(kind, widthM, heightM, level)`; the shape `bulbTubeMesh` in `geometry.ts` |
| Cold's crystal | `src/world/family/index.ts` | `createCrystalDrawer()` with `crystalDress(heightM)`; the shape `crystalMesh(heightM)` in `geometry.ts`; the turn `crystalTurn(loop)` in `motion.ts` |
| Every number | `src/world/family/settings.ts` | `PLATE`, `ICON`, `SUN`, `CLOUD`, `MOON`, `BOLT`, `KIND_SUNS`, `THERMOMETER`, `KIND_THERMOMETERS`, `CRYSTAL` |
| Registering | `src/world/family/index.ts` | `registerFamilyParts(register)`: one line a part, no line in `src/world/pipeline.ts` |

A part is built when it is registered there and its row of `parts/PARTS.json` says `built` with what it lacks in `says` (then `node parts/restamp.mjs --all`).

## What makes the look

A plate with its small icon:

- One round mesh a piece and one draw a pass in the glass's three passes (`mirror`, `glass-back`, `glass`). Grade `full` on Desktop and iPad, `light` at 48 CSS px and under (D77).
- The plate is a slab: the sight goes in by one flat face and out by the parallel one (`slabM`), with its bright lines, its points (`PLATE.sparkle`) and its wet top set in `PLATE`.
- The sun is one body: a clear ball, an amber body inside it (`SUN.bodyShare`), the one inner light of the family low in it (`SUN.glow`, entered in `light()` as a nearby light by `sunLights`), and twelve clear rays.
- A cloud is clear glass with a mass of vapour cast in it (`piece.milk`), lit by `light()` and by a sun standing near.
- In the mirror's pass a sun is dressed lower (`SUN_MIRROR`), so its image in the water is a faint haze and not a column.

A kind's sun at the sculpture's size (`KIND_SUNS[kind]`):

- `rows`: the stand-in rows it retires. The first row draws the one body at the middle and width of its box; the others are in that draw and take no pass.
- `fine` 4: the rounds are cut four times finer (96 steps round the ball). At the icon's 24 steps the outline shows its sides at this size.
- `shape`: ball, ray start, ray foot and tip as shares of the whole width, where they differ from the icon's.
- `tint` (one number, or one each for red, green and blue), `glow`, `bodyShare`: the amber, the inner light and the body's size. Smoke is red by the amber taking the green; haze is peach by keeping some blue with an even low light.
- `look.rayLight` 0: no inner light is led into the clear glass. `look.blur` 0 and `reachTimes` 3: the sky and the sea are seen through the shell and the rays, bent.
- `look.rimTint`: the bright lines of the rim and the rays times a colour (the glass's own dress option `rimTint`). Sunny, hot, partly_cloudy and showers [1, 0.5, 0.15] with `rim` 12 and `ballRim` 14: warm cream lines. Smoke [1, 0.35, 0.2]: ember lines. Haze [1, 0.85, 0.65]. The shell's top glint and the rays' brightest streaks stay white: `rimTint` does not reach them, and why is not found yet.
- `fire`: the glass's own names of the inner light a kind sets its own (`coreReach`, `coreLeast`, `climb`, `reach`, `under`).

A kind's thermometer (`THERMOMETER`, `KIND_THERMOMETERS[kind]`):

- Two meshes of one shape (a bulb under a round-topped tube), two draws a pass: the liquid first, then the glass round it.
- The glass is less than whole (`glass.opacity` 0.8), so the liquid drawn before it shows through. A glass body does not show another glass body through it by itself.
- The liquid is a white body lit by `light()` (the glass's milk) with a colour taken from it (`across`): red keeps the red, blue keeps the blue. It has no light of its own.
- The liquid's bulb is 0.62 of the glass's, so clear glass stands round it, as in the pictures.
- Cold's frost is a thin white body cast in the glass itself (`frost.cover` 0.1, `bright` 3) with `blur` 0.7.
- The level is the stage's (`values.levelShare`).

Cold's crystal (`CRYSTAL`):

- One mesh, one draw a pass: a round hub, six spines, six pairs of blades on each leaning 60 degrees outward. Every finger is a closed lathe with a cap at its root hidden in the body it grows from (the sun's rays' way), so the mesh is closed bodies laid through one another, not one skin.
- A blade is narrow at its root, widest near its middle (`twig.wideShare` 0.16 of its length) and pointed. No blade is longer than its place on the arm is far from the hub, so no two arms' blades cross.
- The fingers are 0.7 as deep as wide (`depthShare`): a plate of ice. The normals are tilted to match.
- The glass: `rim` 30 with `rimThin` 1 gives bright outlines; `blur` 0.5 lifts the body off the sky; `glint` gain 150 mirrors the sun of `light()` down each ridge; `opacity` 0.85. No body inside, no light of its own.
- It turns in its own plane one arm spacing a loop (`crystalTurn`), so the loop's end is its start. At frame 600 it stands half a spacing turned (an arm lying level), where the picture has an arm upright.

## Tried and failed

- The icon's dress unchanged at the sculpture's size: an opaque orange ball with grey rays. The amber body at 0.63 of the ball fills it, and the inner light led into the clear glass (`rayLight` 0.03) is a flat grey fill of the shell and the rays at this size.
- A little inner light led back into the clear glass to warm the rim and rays (`rayLight` 0.01 to 0.04 with `rayPale` 0, `rayEdge` 0.8 to 1): at 0.01 a muddy grey-brown shell, at 0.04 a flat tan fill of the shell and the rays. The bright lines stayed white, because they take the colour of `light()`'s sun. What does warm them is the dress's `rimTint` (below).
- Two and three swirl arms from the glass's `fire.arms` at a larger share: hard wedges and purple lines across the ball, not a swirl.
- A stronger light for `hot` (`glow` 5): a white disc. With the amber taking more green, a salmon disc.
- A second dress of the sun in the mirror's pass at the row's own light: an orange column under each plate (before `SUN_MIRROR`).
- The thermometer's liquid as tinted clear glass with no white body: nearly invisible against the sky.
- The thermometer's glass with the small glass's own glint (gain 400): a white bar from top to bulb that hid the liquid; at 40 a tan bar. It is off.
- Cold's frost at `cover` 0.45 with `bright` 8: a white stick that hid the liquid.
- The crystal's twigs as needles widest at the root (the spine's own shape, seven pairs): a fir twig, not the picture's fat blades.
- The crystal at `depthShare` 0.45 with `rim` 6, `rimThin` 8 and no glint: hardly seen on the sky, a dark soft edge with one faint streak. At `depthShare` 1 with `rim` 14, `rimThin` 3: thin grey outlines.
- The crystal with the small glass's glint at gain 400: every ridge a white bar and the outlines lost.
- For I06 and I07, see `TRIED-I06-I07.md` beside this file.

## Cost

- A kind's sun: 15,744 triangles (the icon's sun 2,208), the mesh made once in 11.7 ms.
- Sunny's fixed still, Desktop, a frame with the built sun against the same frame with the stand-in boxes, three alternated pairs of 3 frames: 4,079 against 4,105 ms, 4,053 against 3,993 ms, 4,202 against 4,062 ms. Mean 4,111 against 4,053 ms: 58 ms more, 1.4%, inside the spread of the pairs. One earlier pair of 9 frames: Desktop 4,091 against 4,050 ms; iPhone 3,384 against 3,298 ms (2.6%).
- The default screen, Desktop, one run of 3 frames each: all on 11,886 ms; the icons off 11,466 ms (the seven icons about 420 ms, 3.5%); the plates off 11,821 ms (the seven plates about 65 ms, 0.5%).
- A thermometer: 2 draws a pass; its cost a frame is not measured (UNKNOWN).
- The crystal: 13,880 triangles, 1 draw a pass; its cost a frame is not measured (UNKNOWN).
- On a real graphics card: UNKNOWN.

## How another unit takes it

- A crystal for another kind: `crystalMesh(heightM)` from `geometry.ts` and `crystalDress(heightM)` from `index.ts` by import; the numbers are `CRYSTAL`'s. A second size or look needs a setting added there, not a copy.
- A thermometer for a kind: add one entry to `KIND_THERMOMETERS` naming the kind's row, its liquid's colour and its glass's `blur`; the stage places the box and gives the level.
- A sun for a kind: add one entry to `KIND_SUNS` in `settings.ts` naming the kind's rows and its numbers. `registerFamilyParts` registers every row of every entry; nothing else is written. The stage places the first row's box; the sun is as wide as that box times `widthShare`.
- A small body of the family in another seat's drawer: import the mesh from `src/world/family/geometry.ts` and dress it with `dressOf` from `src/world/family/index.ts`, or with the seat's own options for `dressGlass`. Never a copy of the mesh or of the numbers.
- The plates' place in a frame: `plateAt(plate, frame, count)` and `here(object)` of `src/world/family/index.ts` (the water reads them; `tests/water-plate-top.test.ts` pins what they mean).
