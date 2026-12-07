# The small icons' craft: the recipe

Kept by the builder of the small icons (`src/world/small/`). Dec 6, 2026, 4:35 PM MT. Every number here is MEASURED, STATED or UNKNOWN and says which.

## What makes the look

Two drawers (`src/world/small/index.ts`: `createIconBoxDrawer` for the list's and the panel's icon boxes, `createHourRingDrawer` for the hour ring) draw every small body from one table of pieces (`piecesOf`) through the world's glass (`src/world/glass/`, read only) and lights it only through `light()`. A body is a `Piece`: a mesh, a glass dress (`GlassDressOptions`), a pose by the frame's motion time, and at most a few inner lights of the glass's own (`GlassInnerLight`, never over `GLASS.innerMost`). Every number is a named setting in `src/world/small/settings.ts`.

### The clear cloud (the lead's ruling of Dec 6, 2026, 3:00 PM MT, item 2)

- `clearCloudDress(family, spanM)` (index.ts): the ring's cloud. The mesh and the dress are the family's by import (`cloudMesh`, its masses, its forming, its glint); the table `CLEAR_CLOUD.ring` stands over it.
- `listCloudDress(mesh, scale)` (index.ts): the list's cloud on this folder's own plate (`plateMesh`), body by `LIST_CLOUD`, clear dress by `CLEAR_CLOUD.list`.
- `Piece.seeThrough`: the drawers call the glass's `GlassDress.arrival(1, 1, seeThrough)`. The dress must name `arrival`. Under 1 the body is mixed over what is drawn before it. This is the one path of the solid dress that shows what is behind a body at this size (the `light` grade reads the sky's soft copy, not the picture behind).

The settings that matter (`CLEAR_CLOUD`):

| key | what it does |
| --- | --- |
| `stands` | the list only: how much of the body stands before what is behind (0.92: the list's body is light in the picture, MEASURED median 96,104,121). The ring has none: RULED Dec 6, 4:14 PM MT, the ring's cloud is not seen through (both pictures hide the tube behind it) |
| `shrink`, `billow`, `shade` | the ring: the masses' radii times `shrink` so each stands apart as a pale mass with a darker crease between; each mass's near face lit by its own slope; the body's own shade away from the sun |
| `coverLight`, `absorbLight` | the ring on the `light` grade (iPhone): the vapour's cover and the body's colour there, where what is seen through is the sky's soft copy, pink at dusk |
| `glints` | the ring: still lights low in the body, as the list's |
| `cover` | the most the vapour hides (ring 0.25, a breath; list 0.42) |
| `wide` | the clear rim's width (ring: times the family's; list: a share of the cloud's width) |
| `join` | how roundly the forms are joined where the inner line is drawn in from them. Tighter: the line goes into each fold. Too tight with a wide rim: the forms part into rings (a fault, trial k11) |
| `line`, `soft`, `band` | the inner line's amount, its softness, and the share of it the band between outline and inner line keeps (the pale thick wall) |
| `rim`, `rimThin`, `tint`, `far` | the outline's bright line: amount, thinning, colour, colour on the side turned from the sun (ring only) |
| `absorb`, `fill`, `bright` | the colour the body takes from what is seen through it, and the vapour's own light (ring only) |

### The drops, the tears, the moon, the ring's tube

- The list's and the ring's drops are this folder's own `tearMesh` in a frosted dress (`TEAR`), three lanes, with an inner light at the point and the foot (`TEAR.*.light`).
- The crescents are this folder's own meshes by `MOON_SHAPES` (one shape a size, each with the lean of its own picture).
- The hour ring's tube and NOW mark are the part `hour-ring` (`RING`).

### The night bodies at the sculpture's size (D300, Dec 6, 2026)

- File `src/world/small/night.ts`: `createNightDrawer(part)` draws every object the frame stages of a part in `NIGHT_BODIES` (`src/world/small/settings.ts`): this folder's own two discs' crescent (`crescentMesh`) or four-pointed star (`starMesh`) in the one glass, lit by `light()` alone. It adds no shader text.
- The shape is cut from the approved picture: `lune` `outer`, `inner`, `offset` are shares of the body's height, `tiltDeg` the opening's angle; `trim` is how much of each horn's sweep is kept, `cap` the share of the way over which an end is rounded, `horn` the least half thickness (so a horn stays thick to a blunt round tip).
- The dress: `rim` 60 with `rimThin` 10 and `tint` gives the pale line at the outline, `tube` the inner line of a thick rim, `frost` (masses along the lower left, the glass's noise on) the white wisp. The gains follow the light of the unit's own sky: the clear night's (`rim` 60, frost `bright` 80) are fitted to a new moon's fill; the northern lights' (`rim` 2.5, the inner line's amount 0.6, frost `bright` 50) to the curtains' light, where 60 drew the whole body white.

## What was tried and failed

- Settings of the milk alone (a thinner body, more of it covered, each form shaded by itself): greyer middle and a blue patch the head lacked. MEASURED in `LIST_CLOUD`'s note. Ruled against Dec 6, 3:00 PM MT.
- The family's solid dress at any `cover`, `blur`, `reachM`, `absorb` or `rimThin` without `seeThrough` (trials k1 to k5, k7, k8): a flat even body, mauve on iPad, pink on iPhone. Only the outline's line changes.
- A shell (`body: 'shell'`, wall 0.12 to 0.25; trial k6): shows the mesh's real forms, but mirrors the sky pink, has a dark outline that steps, and has no forming, no inner light, no vapour, no edge cover.
- A wide soft inner line with a full band (k15, k17): a pale plate with a dark spot in each form.
- The ring's cloud seen through (`stands` 0.5 and 0.8, trials k9 to k22): a wide pale band round a hollow mauve field with the tube seen through it. At 1x it read as an outline, the picture as a body. Ruled against Dec 6, 4:14 PM MT.
- A smaller mass low in the middle for the picture's dark middle (k28): the tube's inner line is drawn in from the same masses and bulged up at the foot.
- `fillLight`, `sunLight` for iPhone's pink body (k31, k32): under 4 levels.
- `stands` 0.55 on the list (m1): the body's middle 52,57,80 where the picture has 96,104,121. Too dark.

- Night crescent, a row of ten frost masses of 0.042 of the span (nl6, cn7): a string of beads. Fewer, larger masses with the noise on read as one wisp.
- Night crescent, the frost's fill by the zenith (1.2, 1.6, 0.6): a blue-grey mass. By the horizon (0.6, 2.2, 0.6) it is nearer the pictures' white.
- Night crescent, the two discs alone: horns that thin to a point with a knob (the lead's eye, 5:20 PM MT). Mended by `horn` and `cap`.

## What it does not reach

- The lines between the forms INSIDE the body (the picture's folds across the middle) and the picture's light and dark places: the solid dress has no term by the face's normal inside the outline. The inner line is one outline of the joined forms.
- The ring's masses read as soft round puffs with blue-violet creases, where the picture has blown lobes with neutral dark folds and a dark middle low at the centre.
- The list's outline still steps (the edge's own fault, held).

- The night crescents: one even pale line where the pictures have broken white light beside dark bands of thick glass; the northern lights' colour is only what is seen through the glass (no swirl inside); the frost is vapour, not fine bright grains; the northern lights' upper horn does not curl in (two discs cannot); no swirl, drift, twinkle or glint motion.

## The cost

- Inner lights of the drops, frame time of 01 Now, alternated pairs, median of 15 a side, software GL: iPad off 8,648 ms, on 8,611 ms (-0.4%); iPhone off 7,244 ms, on 7,267 ms (+0.3%). MEASURED: nothing.
- The list's cloud's mixed draw (`seeThrough`): one alternated pair on iPad 01 Now before the ruling (off 8,698 ms, on 8,680 ms, medians of 5: nothing), then stopped: iPad 01 Now draws no list. UNKNOWN on Desktop (no Desktop frame-time runs, by the lead's order). The ring's filled body adds no draw and no blended read.
- Triangles and draws, MEASURED by the tests: ring I12 4,028 triangles in 2 draws; box I12 1,068 in 2 draws.

- The night bodies, MEASURED by a test run Dec 6, 2026, 5:30 PM MT: a crescent is 12,352 triangles, a star 16; each body is one dress (the glass's own passes). Frame time: UNKNOWN (not run; the night units are not on Now of iPad or iPhone 01).

## How another unit takes it

- Import from `src/world/small/index.ts`: `clearCloudDress` for a family cloud mesh, `listCloudDress` for a plate with `lobes`. Set `seeThrough` on the piece and name `arrival` in the dress.
- Read `CLEAR_CLOUD` in a test; never type its numbers.
- A unit with its own drawer calls `dress.arrival(1, 1, opacity)` on a solid dress that names `arrival`, and draws the body after what must be seen through it.
- A night body: add a row to `NIGHT_BODIES` and name the part in the unit's stage; `registerSmallParts` registers every row. For a mesh alone, `nightMesh(NIGHT_BODIES[part], spanM)`.

## Night bodies, Dec 6, 2026, 6:15 PM MT: what bends, what thins, what failed

- A sky behind a clear body is read by direction, so the solid's landing distance does not bend it: `reachM` 0.03, 20 and 150, `floorM` 0.004 and `blur` 0.45 each left the northern lights' stripes straight through the crescent (looked at, Desktop Now, frame 600). What bends a sky is the lean of the body's own faces: a section deeper than round (`shape.flat` 1.3 in `NIGHT_BODIES`) draws the curtains' colours in at the limbs. At 1.6 the body read as a chrome tube. The middle of the body still shows the stripes straight.
- A white thin rim at night: a high `rim` with `rimThin` 8 and a `tint` warm of white against the fill's blue. `rimThin` 14 and over breaks the line into dots where the face turns edge on; `rim` 400 and over shows the outline's facets as dashes at 4 times.
- A horn's tip: with `cap` wider than `horn` the tip is a knob; keep `cap` under `horn`.
- The hour ring's small drops on iPhone begin at the ring cloud's drawn foot only with `TEAR.gap` -0.05: the foot is taken from the family's cloud's height and the ring's clear cloud is drawn shorter.
- Cost, MEASURED on Desktop Now at frame 600 (15 reads each way, in turn, the stand-in boxes drawn in the off tree): northern_lights 4,699 ms off and 4,837 ms on by medians; clear_night 4,534 ms off and 4,668 ms on.

## The 22 glyphs, Dec 6, 2026, 7:25 PM MT: plain, on a lab grid

- The lab view: capture address `diag=small-glyphs` on Desktop draws the 22 names of `kit/spec/MOTION.md` 5 in a grid of 30 px boxes (`GLYPH_LAB`), whatever boxes the frame gives. Still: `diag=small-glyphs&kind=cloudy&time=19:42&ui=0`, frame 600. The ground for a cut is the same address without `diag=small-glyphs`.
- A glyph is lines of clear glass: tubes along a path (`src/world/small/glyphs.ts`, `line`), six sides round. A flat filled plate in the clear glass is a white shape at 30 px; its outline as a tube is the picture's bright rim round a clear middle. A closed outline with sharp corners is cut short at each corner (`cornered`), or the tube pinches there.
- An amber body (a needle, the hands, the liquid, the mark) is amber glass with a standing light of its own (`GLYPH.ember`, `GLYPH.amber`). Looked at on the grid: amber glass with no light is black; clear glass with the light is white; amber glass with the light at 1 is dark brown, at 3 amber, at 6 cream; at 20 it throws a halo past the body.
- A swing about a pivot: build the mesh about the pivot, place the pivot with the pose, and take the degrees from `swingDeg(kit degrees, reach, px)`, which holds the tip to 1.5 CSS px and 8% of the glyph (under 18.75 px the 8% holds alone).
- A gleam that circles a rim wraps its loop to 0..1 before the angle, or the instant one loop later differs in the sign of a zero.
- Sizes are set by one tool on the grid: what differs by more than 24 of 255 from the ground frame, against the picture laid at 30 CSS px on the box's ground colour.

## The 22 glyphs, Dec 6, 2026, 8:22 PM MT: one draw each, and a plate inside a rim

- ONE DRAW (Small's cap in `kit/03-METHOD.md` part 15; the lead's ruling of 7:58 PM MT). A glyph of several bodies is one mesh that names its pieces (`src/world/small/join.ts`, `joinMeshes`), under ONE dress made with the glass's own `pieceLook`; each piece gets a look, `[share of the pale mass, share of the colour]` (`ONE_DRAW`: a line `[1, 0]`, an amber body `[0, 1]`). The dress is the one of the piece that carries the look (the sun, the half sun, the cloud: the `anchor`), with a line's pale mass added; the joined body stands at the anchor's place, because the glass reads its fire and its pale lobes from the body's own middle. Every piece's lights are moved into the joined body's space (`lightIn`). MEASURED by the page's own counter (`smallReadout`, lab view, Desktop, frame 600): all 22 at 1 draw.
- What one draw costs the look: one dress has one inner colour, so the clock's rim gleam is amber like its hands' light; the crescent of moonrise and moonset wears the line's pale dress and is a pale flat crescent, not the list's dark one.
- Hail's balls under the cloud's dress were faint: one more pale lobe at each ball (`GLYPH.hail.ballMass`) and a look over 1 (`ballLook`) make them small beads with a rim.
- A PLATE INSIDE A RIM (`plateOf`: the outline extruded thin, `GLYPH.plate`): the star, pin, leaf, bolt, eye, the umbrella's canopy, the layers, the shield and the search's lens are a rim line and a thin clear plate at a look of `[0.2, 0]`, stood a little behind the rim so a vein or a hole's rim reads before it. This is nearer the pictures' bodies than a hollow line. A thick pillow body (five trials, g13 to g17) was a flat slab with a hairline at 30 px and was withdrawn.
- A light and a plate: one body has one set of lights, so a wide light floods the plate. The star's core (radius 0.09) is a soft glow in its plate: good. The warning's (radius 0.3) made the sign a cream slab and the mark an outline in three trials: the sign has no plate.
- A light that rises and falls (`kit/spec/MOTION.md` line 845: never more than 15% of its brightest part): `GLYPH.change` 0.1 is the WHOLE change, (high - low) / high; the swell about the middle is `change / (2 - change)`, 0.0526.

## The pass after the panels, Dec 6, 2026, 9:15 PM MT: measured first, then built

- THE RULING (the lead, 7:58 PM MT): `over-glass` for the icons that stand on a panel only if it costs 3% or under on iPad and iPhone, four alternated pairs.
- MEASURED (tool `out/work/ft3.mjs`: Now, the default kind, frame 600, six reads after two warm frames, capture frames in ms with no graphics card; off = the gated head `341b865e`, on = the same head with the icon boxes' drawer also in `over-glass`; medians of six):
  - iPad: off 9344, 9436, 9307, 9192; on 9375, 9515, 9514, 9272: +0.33%, +0.84%, +2.22%, +0.88%.
  - iPhone: off 7727, 7735, 7766, 7707; on 7945, 7865, 7793, 7806: +2.82%, +1.68%, +0.35%, +1.28%.
  - Every pair is at or under 3%; one set's own reads spread about 3%, so the cost is "about 1 to 2%", not finer. On both screens the one icon handed was `search` (readout), so the pass did run in every "on" read.
- BUILT: a box that names a panel (`WorldIcon.panel`, the interface's own word) is drawn in the pass after the panels, every other box in `glass` as before (`boxesOf` gives `over`; `createIconBoxDrawer` is in both passes). `HELD_GLYPH_PLACES` is empty.
- WHAT THE FIRST STILL SHOWED: on its panel the search's lens held a dark and green scrap. The glass lands a leaving ray far behind a body (its own `reachM`, read never typed), so a clear plate shows a small picture of the scene round it, and over the frame's top the sky's map. A reach of the glyph's own (`reachM` 0.4 of the span on the glyph's dress) changed nothing in the still and was taken out again. `search` and `pin` have no plate: hollow, the panel shows through.
- The same lab grid at northern lights (10 PM) showed two more things the dusk grid hides. (1) The six glyphs with an amber body (compass, gauge, thermometer, warning, clock, star) stood in an orange glow as wide as the box: their lights are now held to the hour as the suns' fire is (`GLYPH.hourHeld`, `./ownlight.ts`). (2) Every clear plate and tube shows a small picture of the scene behind (green and dark scraps in the umbrella, the eye, the leaf, the layers, the shield): NOT mended; it is the drop's own look, which stands by ruling.
- `search` AND `pin` HELD AGAIN, ALWAYS, Dec 6, 2026, 10:00 PM MT (the lead's ruling of 9:58 PM MT). At 10 times size the search on its field was two magnifiers 2 px apart: the glass one of this folder, and the interface's own flat one (`SearchGlyph`, `src/ui/controls/Controls.tsx`, row `control-glyphs`), which the page draws and which is the approved pictures' look there. The head `24f78feb` carried that fault; the note that the search "reads as a clean white ring" was wrong, the white ring was the interface's. THE LESSON: before a glyph is drawn in a place, read what else draws in that box (the page's markup and `data-standin`), and judge the cell at 10 times size, not 4.
- THE RULE STAYS LIVE for every other code: a box that names a panel and is not held is drawn in the pass after the panels. The drawer's `passes` is read by the pipeline at each pass of a frame, and `glass` comes first: the drawer names `over-glass` only in a frame whose `glass` pass found such a box (`boxPasses`), so a frame with none pays no copy. MEASURED by the readout, Now, frame 600, `view=now`: Desktop `icon-boxes passes ["glass"] notDrawn ["search"]`, ten boxes drawn; iPhone the same passes, no box. As a trial with `search` unheld for one build the readout named 11 boxes and the still showed the glyph over the field's panel. `search` and `pin` keep their plates, in the lab view alone.

## The gauge's needle, Dec 6, 2026, 9:05 PM MT

- The lead's ruling of 8:55 PM MT: the picture's needle is amber, ours was black. ONE steady light along the needle at plain motion (`GLYPH.ember`, the same amount at every share of the loop: the glyph still has one motion, the needle's own); with the reduced-motion word the needle is steady and that one light swells once a loop by `GLYPH.change`.
- It reads pale gold, not the picture's red with a white core: one dress has one inner colour (`GLYPH.amber`) and the gauge's horseshoe takes a little of it too.

## The ice crystals on the northern lights' crescent, Dec 6, 2026, 9:25 PM MT

- The pale block under the lower horn was the stage's stand-in box of `northern-lights-ice-crystals`. Built as `src/world/small/ice.ts`: 600 small cut grains (`ICE`), seeded on the crescent's face inside its outer rim along the lower limb, one mesh, one dress, one draw, placed by the crescent's own object.
- TRIED AND FAILED: 150 grains of 0.8 to 2.6% of the span read as confetti triangles. 600 grains of 0.3 to 1.2% as clear glass (`blur` 0, `rimThin` 6) read as DARK pepper: a grain's glass reads the picture behind all glass, the sky, not the pale crescent it stands on.
- WHAT WORKS: no image through a grain (`blur` 1) and the lit line not thinned toward the outline (`rimThin` 1), so a grain is all lit line: white frost dust.
- The sparkle (MOTION 3.25 `twinkle`): the six largest grains each catch a light in turn, a formula of the loop, and a `twinkle` of the runtime lights one more; these are the glass's inner lights, which light the grain alone. `ICE.sparkle.lights` 0 and `ICE.twinkle.most` 0 turn them off.
- What it does not reach: the picture's frost is many hundreds of grains gathered into white drifts and a bright seam on the rim, with rainbow fire; ours is a thin even dust.
- THE COST (the night rows are closed to cost; tool `out/work/ft3.mjs`, Now at northern lights, frame 600, six reads, capture frames in ms; off = the same head with the crystals' draw returning at once; medians): iPad off 4891, 4706, on 4932, 4820: +0.84%, +2.41%. iPhone off 3903, 3885, on 3956, 3867: +1.36%, -0.48%. Two pairs a screen, a set's own spread about 3%: "about 1%", and it gives back the stand-in box's draw.

## The crystals' drifts, Dec 6, 2026, 10:30 PM MT (the lead's order of 9:58 PM MT, 7)

- THE PICTURE: the frost is gathered, not strewn: a thick white bank on the outer rim low on the left, a long one on the rim under the belly, a thin chain along the inner edge, a few grains toward the lower horn, and a loose sprinkle between.
- BUILT (`ICE.drift`, `ICE.drifts`; `crystalsOf`): 0.88 of the 600 crystals stand in a drift, each a bell about its own place (`u` from horn to horn, `k` across the body), finer than the loose grains. The count, the mesh and the draw are as they were (7,200 triangles, one draw).
- THREE STILLS, each nearer (Desktop Now at northern lights, frame 600, `view=now`, beside the showcase's body): (1) the first table: the drifts in the right places and too thin to see; (2) spreads tighter and grains to 0.003 to 0.009 of the span: two drifts read at the body's size; (3) 0.88 in drifts, the banks tighter still: kept.
- COST, MEASURED (tool `out/work/ft3.mjs`, Now at northern lights, frame 600, six reads, medians in ms; off = `149af16d`, the even dust; on = the drifts; alternated): iPad 4776 and 4778 (+0.03%), 4654 and 4693 (+0.85%); iPhone 3927 and 3944 (+0.45%), 3897 and 3945 (+1.24%). The two "off" runs of iPad differ by 2.6% between themselves, so these are inside the tool's own spread; no pair says it costs less.
- WHAT MY EYE STILL FINDS WRONG: the picture's banks are solid white foam with a bright seam on the rim and a few clear beads; ours are separate fine grains, dots at four times size. The body under them is a broad pale band where the picture's is clear with a white swirl, so white frost has little to stand against.

## The gauge as a clear band, Dec 6, 2026, 10:45 PM MT (the same order)

- MEASURED on the cut-free picture (512 px): a band of clear glass, outer radius 218 px and inner 131 px about (254, 279), round ends at -31 and 211 degrees; six ticks ON the band at 192, 171, 150, 128, 90 and 40 degrees; a clear hub disc 48 px in radius about (252, 401); the needle 174 px, 33 degrees right of up. Ours stood a thick pale tube with five ticks in the hollow.
- BUILT: the band's edge and the hub's are thin lines (`gaugeOutline`, `gaugeHub`), the band and the hub clear plates inside them (`gaugePlateMesh`, look `GAUGE.plateLook`), the ticks on the band; one draw, 1,152 triangles of the 1,200 a small thing may have.
- THE NEEDLE'S LIGHT is now a thin band ALONG the needle (`GAUGE.ember`, `along`): the round light as wide as the needle is long filled the new band tan (first still). Its amount 3 read pale gold, 1.4 gold, 1 amber: kept at 1.
- IN ITS PLACE (Desktop Now, box 2106,912 to 2186,992 beside approved Desktop 01): the plate at the other plates' share (0.2) stood a grey fill; at 0.07 the band is clear.
- WHAT MY EYE STILL FINDS WRONG: the edge lines are thicker and whiter than the picture's thin warm ones and step a little; the needle is a flat amber where the picture's is deep orange with a dark core; no thick pillow of glass. On a busy ground (the lab grid at northern lights) the band shows green scraps, as every clear plate does.

## The sculptures' crescents and the lit side, Dec 6, 2026, 11:27 PM MT (the lead's order of 11:02 PM MT)

- The glass can swell a body's bright line on the side turned to light()'s sun (`rimLit`, the world's, in the tree since `ca544294`). A night body takes it by one number in its own dress (`NIGHT_BODIES[...].dress.rimLit`); none named, nothing changes.
- Clear night: share 1 with the tint 2.5, 1.8, 1.1 (the lead's ruling of 11:29 PM MT). It gives one even soft band along the lit limb. It does not give the picture's thin bright streaks, strongest at nine o'clock, nor the amber flare outside the limb.
- Northern lights: share 0. A share there only brightened the outline; the picture's crescent is lit by the curtains, which are the sky's to give.
- Cost, MEASURED (Now, clear night, six alternated reads, medians): iPad 4,895 to 4,811 ms and 4,823 to 4,934 ms; iPhone 4,061 to 4,014 ms and 3,990 to 3,967 ms. Inside the run's own scatter.
- The world's glow pass (`src/world/light/bloom.ts`) does spread the limb's light beyond the mesh, and this body's `tint`, `rim` and `rimLit` feed it; the light it adds is near neutral, not amber.

## Scraps and beads in the glyphs' clear glass, Dec 7, 2026, 12:28 AM MT (point 6; the lead's rulings of Dec 6, 11:54 and 11:59 PM MT and of Dec 7, 12:20 AM MT)

- The cause of the scraps, read in the glass and not guessed: a body at glyph size is `light glass` (METHOD part 15). A ray through it shows the sky in the bent leaving direction, never the ground behind it. Under a banded sky (northern lights) each pixel of a thin plate finds another band: green scraps on a dark blue ground. How far the ray is landed (`reachM`) changes nothing on this route; one trial, reverted.
- The mend: the glyphs' own blur (`GLYPH.blur`), the share of what is seen through that is the sky's soft light and no image. At 0.6 scraps stand; at 1 a plate is one even tone. At dusk nothing changes but the gauge's band, which loses its faint streaks. The tone under northern lights is the sky's sage, not the ground's blue: that is the route, and full glass for glyphs was not tried (METHOD part 15 stands).
- The cause of the beads: the glass's bright line (`rim`, 8 on clear glass) read once a pixel on a six-sided tube three pixels wide. Where a pixel's middle lands near the outline it is white, beside it not.
- First mend, refused: the line's amount alone, 8 to 2. The beads dim with the number (brightest pixel of the umbrella under northern lights, of 255: 240 at 8, 226 at 4, 218 at 3, 205 at 2, 102 at 0) and so does the edge at dusk, which is the approved picture's bright soft white. The lead: widen the line, do not dim it.
- The mend: the line's thinness (`GLYPH.rimThin`, a power; 1.2 on clear glass) to 0.5, a wider line that lights the whole tube, and the amount (`GLYPH.rim`) set where the dusk edge is the picture's. MEASURED in place on Desktop Now beside approved Desktop 01 (the brightest 3% of the box, ours less the picture's, gauge / wind): the tree +25.6 / +15.3; at thinness 0.5: amount 1: -2.6 / +6.6; 1.5: +0.9 / +9.6; 2: +2.3 / +12.3; 2.5: +4.7 / +14.6. Amount 1 is the pick: within 10 of 255 on both, and the fewest beads under northern lights (umbrella's brightest pixel 202).
- What is left: single pale dots on the tubes at 8 times size under northern lights, and dark dots at regular steps on the gauge's edge and the umbrella's ribs (a line near one pixel wide, not the bright line).
- The drop wears a dress of its own and keeps its scraps (the lead: the drop stands as it is).

## The gauge nearer the picture by numbers, Dec 7, 2026, 12:15 AM MT (the lead's eye of Dec 6, 11:15 PM MT)

- Judged in its place on Desktop Now beside approved Desktop 01, box 2106,912 to 2186,992, one cut for the picture, the tree and the look.
- Edge lines: `tube` 0.024 to 0.018, and the lines take 0.5 of the dress's pale mass in the one draw (`GAUGE.lineLook`). Lines: picture 154,139,151; before 195,180,187; now 169,152,161; their brightest 3% stand 2.6 of 255 under the picture's.
- Needle: its own light 2.4, 0.3, 0.04 (`GAUGE.own`) and more green taken by its glass (`amberAcross` 0.95 to 2.2). The 8 reddest pixels: picture 196,104,58; before 211,160,106; now 213,115,72.
- Hub: the needle's ONE light sits near the hub (`ember.at` 0.08), so the hub holds a warm core and the needle darkens to its tip. A second light at the hub was tried and dropped: a glyph's needle holds one light (tests/small-moves.test.ts).
- What it does not reach: lines two to three soft pixels wide with a warm glow at the lower ends (ours are one hard pixel); a hub that is a bright glass bead; a band that is clear with a pale haze.

## The door behind the preloader and the ring's share, Dec 7, 2026, 1:05 AM MT (kit/FAULTS.md 162; the lead's orders of 12:10, 12:20 and 12:22 AM MT)

- WHAT MAKES A PROGRAM, MEASURED on a card that only writes down what it is handed (`tests/small-door.test.ts`): the glass writes a dress's text from WHICH options it names, its grade, whether its mesh has pieces and how many pale masses it holds; three.js adds the side and whether the material blends. Every other number is handed with the draw. So a program is made by a code not drawn before, the step from small to medium at 48 px, a body that clouds over as it arrives, and a dress that names `arrival` drawn while not whole (it blends). Buffers alone: the mark's level, a width inside a size, the eye's and the sun's step, a fade, an arrival's level.
- THE DOOR (`door.ts`; `warmBuffers` of both drawers): the frame last handed is walked dry at rest (every body whole, the mark at its 13 levels, each level of `RING_SHARE`), then every wear a code can take is made on a mesh of one face. One dress or one program a call. A dress naming `arrival` is drawn once not whole at a size of nothing, so its blending program exists (to come out when the glass's own door makes it).
- THE DOOR BY NAME, Dec 7, 2026, 5:38 AM MT (the world's `partsOf` and `warmPart`; the lead's order of 4:41 AM MT). The icon boxes are no object of a frame, so the part says by the third word of its registering whether a frame has a box (`registerSmallParts`); without it the door was never met by name. The ring's door and the boxes' read the door's third word, the frame that will be drawn (`doorPass`, `door.ts`), and walk THAT frame at rest; before the first frame none had been handed and the door made holders alone. They read the fourth word: at `fill` they are done at once. MEASURED in capture with every door met by name before the first frame (a trial hook, never committed): iPhone thunderstorm, the ring's `fill` 92 calls and 12 geometries before, 1 call and nothing after; the ring's first frame 9 geometries before, 4 after; Desktop rainbow, the boxes' first frame 0 geometries.
- THE NIGHT BODIES' DOOR AND THE ICE CRYSTALS', the same three lines (6:05 AM MT), because their count rose: iPhone northern lights and clear night, each part's first frame made 1 geometry after its door (0 with the frame read), and the small stars' door called again at `fill` after a frame linked 2 programs (now done at once, nothing made).
- WHAT A DOOR BEFORE THE FIRST FRAME CANNOT MAKE, MEASURED the same way. (1) THE COLOUR SPACE: three.js keys a program by the output colour space of the target that is bound. Before the first frame none is bound, so a door's draw links for the canvas (`srgb`) and the frame, drawn into the pipeline's linear targets, links the same text again: the ring's 5 programs and the boxes' 9 differ from a door's in that one field alone. With a 1 by 1 linear target bound while the doors are met both are 0 (a trial; where the target is bound is the lead's to rule). To find such a thing: split `renderer.info.programs[n].cacheKey` at the commas and compare a frame's program with the nearest of the doors'. (2) THE LIGHT: the tube and its core are keyed by the sun's step and the half sun by the hour's light level, and a door before the first frame is handed no light (`shared.light` is the pipeline's, made when it runs a frame): those 4 geometries stay.
- THE COUNT: ring 58 programs, boxes 71, the two on one card 92: 25 texts before their defines, 45 with them, 54 with the piece and ring defines, 92 with side and blending. Without blending as a key 77; without side either 54.
- THE SHARE (`RING_SHARE`, `RING_BUDGET`; `tests/small-share.test.ts`): the lever that cost no look was the pass. The ring in the water was amber smears no approved picture has; light glass never reads the back pass, so iPhone's ring out of it changes no pixel. iPad's hours at 49 px are a pixel over the small things' line: their small recipes at medium and low differ at 1:1 by a flatter cloud and a brighter moon rim.
- WHAT FAILED OR IS LEFT: a day of twelve hours alike is over the share where the hour is a cloud with its weather (two draws). The lever left is a cloud and its weather as one draw (`join.ts`); it changes a look.
- 1:40 AM MT, the next head. The five stars of an hour (`I07`; an earlier line here called them suns in error) are 2,400 triangles at either size; twelve of them on iPhone were 34,996 against the ring's 30,000 at `low`. WHAT FAILED: four sides and four steps a spindle (1,040): on iPhone Now 30,033 px differed by more than 8, the edge turned white and the glow pass hung a halo on every star (the picture has none). WHAT WORKED: the section's six sides kept and half the steps (`RING_STAR_SMALL`, 1,440; the taper is all but straight): 8,746 px, the upright arms' edge a touch brighter. THE RULE: on a thin glass body the edge's line hangs on the section's sides, not on the steps along it; cut the steps first. An hour sculpture's cap is 6,000 (METHOD part 15), not a small thing's 1,200.
- The night parts' small stars at rest are ONE mesh a part (`night.ts` `asOne`): a call a pass where it was a call a star a pass; clear night Desktop Now, frame 600: no pixel differs by more than 8 (1,810 differ at all, by 7 at most). What a merged body gives up is whatever a dress holds once: here the pale mass's depth, the mean star's. The night bodies and the ice crystals have a door of their own (`plainDoor`).


## The crescent's amber flare by the body's three numbers, Dec 7, 2026, 1:45 AM MT (tried, not kept)

Asked: the amber flare outside the limb at nine o'clock of the clear night's crescent (approved showcase Clear Night), by `tint`, `rim` and `rimLit` of `NIGHT_BODIES['clear-night-crescent']` alone. One tool for the picture and ours: numpy over the PNG, Desktop Now, `kind=clear_night`, frame 600, each still on a fresh page; "amber" is a pixel with red over blue by more than 50.

- THE PICTURE: 1,152 amber px in the body's box (836, 181, 2114, 1246), their middle at 0.18, 0.41 of the box (just outside the limb, a little over nine o'clock), mean 168, 129, 108, strongest 195, 138, 109. The limb itself is white there (255, 250, 244) and white or cool everywhere else.
- AS IT STANDS (`rimLit` 1, `rim` 250, `tint` 2.5, 1.8, 1.1): no amber px. The glow pass, on beside off (`diag=no-glow`): 34,477 px of the box rise by more than 8; just outside the limb at nine o'clock the rise is 18.7, 17.6, 20.6: neutral.
- WHY NEUTRAL: the pass takes its light from the frame's own pixels brighter than 1, each in its own hue (`src/world/light/bloom.ts`, the cut). The limb's line is the night sky's blue line times the tint, and 2.5, 1.8, 1.1 is about that blue turned over: the product is white, and so is its glow.
- WHAT FAILED: `tint` 2.5, 0.9, 0.3: the glow outside turns warm but dim (the rise 17.4, 7.9, 6.1 of 255) and the WHOLE outline, far side and inner edge too, turns copper (4,600 amber px, their middle inside the body at 0.33, 0.33): farther from the picture. `rim` 2500 with `tint` 2.5, 1.2, 0.5: the line's heart white, its fall pink round the whole outline, the rise outside 24, 15, 13: ten times the line bought a quarter more glow.
- THE RULE: a tint has no place; it colours every line of the body. The lit band's place is where the face looks at `light()`'s sun (the glass's `rimLit` band, 0.45 to 0.95 of the facing), not a number of the body. A local flare of 195, 138, 109 outside a limb cannot come from a line that the pass spreads over 4% of the width at 0.15. The numbers stay as ruled.

## The hour's star at the small size: its stairs, Dec 7, 2026, 2:16 AM MT (the lead's order of 2:05 AM MT)

Asked: on iPhone at 1:1 the ring's stars had stepped arms and a stepped outline where approved iPhone 01 Now has smooth glass points with one bright heart. By numbers at the small size alone; no shader text, no mesh more. One tool for the picture, the tree and the look: capture Now, frame 600, a fresh page, `view=now`; the cut by numpy, the body being the connected piece at the box's middle whose r+g+b is over the box's median + 90 (picture box 893, 1125, 943, 1185; ours 880, 1122, 932, 1186).

- THE PICTURE's star: 37 by 46 px, 436 px, mean 157, 153, 165, heart white (249, 242, 248). BEFORE: 43 by 55 px, 516 px, mean 155, 146, 158, heart peach. AS IT STANDS: 38 by 49 px, 434 px, mean 147, 142, 160, heart white.
- WHY IT STEPPED: the hour is 32 CSS px (96 of the device's); the long arms' tips were 1 px wide and the short arms' 0.6 px, under the 1.5 px the glass's own edge fade needs, and the edge's line at `rim` 12 drew each step white against a body less bright than it.
- THE NUMBERS (`settings.ts`): `RING_STAR_SMALL.reach` times 0.86 and `taper.tip` 0.35 (tips 3 px and 1.7 px wide); `RING_STAR_SMALL_LOOK`: the outline fades over 3 px, the line `rim` 5 with the tint 0.85, 1, 1.2 (the dusk's line came peach), the body `bright` 0.62, the heart's light amount 3 over radius 0.014; `GLEAM.ringStar.own` 1.3, 1.3, 1.4: the heart's light in a colour of its own, held to the hour, as the list's moon's gleam is (a light inside a body otherwise takes the sun's colour: peach at dusk).
- TRIED, NOT KEPT: `sun` 0.8 with `bright` 0.72 (the body went blue: 142, 142, 164); `rim` 3 (no edge left, a flat body); the outline's fade alone (the stairs stay: the fade works inside the outline).
- WHAT IT COSTS: nothing of the share (1,440 triangles, 1 draw, as before); 106 B of the program.
- WHAT STILL DIFFERS: the outermost pixel of a body is on or off (no multisampling), so at 3x the arms still step; the picture's arm has a white spine with darker flanks where ours is one flat lilac; iPad's star at `high` (the medium recipe) keeps its hard edge, only its heart is white now.
- THE RULE: a body under a pixel and a half wide cannot be softened by its dress; give it the width first, then lower whatever draws its outline brighter than its body.

## A cloud and its weather as one draw, Dec 7, 2026, 3:40 AM MT (the lead's ruling of 3:19 AM MT, by the stills)

- WHAT: the ring's cloud and what hangs by it joined into one mesh under one dress (`join.ts`; settings `RING_JOIN`), each piece with a look of its own (the glass's `pieceLook`: its share of the body's pale mass and of its colour). No shader text of this folder's.
- WHICH: `I27` at every level and in capture; `I03` and `I12` at `low` alone (`RING_JOIN.upTo`: the highest level that joins; the lead's ruling of 3:39 AM MT: the joined `I03`'s base is whiter and flatter than the tree's clear glass). At `low` the hours are `small` on iPad too (48 px), so the ring draws the joined `I03` by its small recipe on both layouts; the medium one is the door's and the lab's alone. `I09` and `I17` never: joined, the moon lost its dark inside and the bolt its white and its halo.
- A JOINED BODY HAS ONE LIGHT COLOUR AND ITS LIGHTS LIGHT EVERY PIECE. So a bolt's own light smears the cloud's foot and the bolt turns the cloud's peach: not joined. A drop keeps its point and gives up its pale foot (with it a rain cloud would hold nine lights; the glass's most is eight).
- A BODY WITH A FIRE HAS NO HOLLOW. The small sun's dress carries the joined `I03`; the glass then draws the cloud solid, and the clear base under its vapour stood as a grey band. What moved it: the cloud's own lines (`rim` 30, `rimThin` 4) and its reach brought the foot's white line back; four pale masses low in the cloud (`RING_JOIN.sun.small.foot`, y -0.21 and radius 0.075 of the span) fill the base. Smaller or lower masses (radius 0.05 to 0.062) leave a white stripe over a grey one: worse. The sky's mirror whole (`fire.mirror` 1) paled the sun and did nothing for the band: not kept.
- WHAT IT COSTS AND GIVES: showcase day on the card, iPhone `low` 17 to 16 calls, iPad `low` 20 to 19; twelve hours of fog 27 to 15 calls on iPhone. Triangles unchanged.
- WHAT STILL DIFFERS: the joined fog's bars are whiter and flatter; the small joined `I03`'s cloud is white to its foot where the tree's base was clear glass, about 2 px of grey left above the line.

## The ring's crescent: two rows and a middle, and the shape by a cut, Dec 7, 2026, 5:00 AM MT (the lead's rulings of 4:12 and 4:41 AM MT)

- WHAT THE PICTURES SHOW: iPad 01's ring moon is a fat cream crescent with a bright line all round and a dark line just inside it; iPhone 01's is the same form with a darker blue silver face you see the tube through. Ours was a thin flat cream sickle on both.
- THE BODY IN THREE ROWS (`RIM_LIGHT.pearl`, `core`): small pale masses along the two outlines (76 and 50), a row of 24 larger ones a little inside the middle line. The clear glass left between the outer row and the middle row is the dark line. One row of large masses (what stood) gives no line; rows at the outlines alone give a hoop.
- THE COUNT IS THE LIST'S, 150: WebGL2 promises a fragment program only 224 uniform vectors. 184 and 236 masses looked a little smoother and were left for that.
- BEADS AT THE LOW LEVEL: on a live page at `low` the outline's masses stand as beads when they are small (0.08 and 0.12 of the half width). At the small scale they are 0.15 (`RIM_LIGHT.silver`); at the medium scale 0.12 keeps the dark line (0.15 fills it).
- THE SHAPE BY TWO CIRCLES: fit a circle to the outer limb and one to the inner (RANSAC, 1.5 px) in the picture and in ours with one tool, and move `size`, `lune.inner` and `lune.offset` by the ratios. Rows across the middle mislead (the crescent leans); the widest disc that fits is fooled by the tube behind. iPad 01: 42.4, 39.4, 30.4 apart; now 42.3, 38.9, 31.5. iPhone 01: 38.0, 31.7, 23.8; now 38.3, 31.5, 24.1.
- THE SILVER FACE at the small scale: less of its own light and less cover (`bright` 0.3, `cover` 0.55, `sun` 1.2). Face at the back: iPhone 01 137, 122, 132; now 134, 109, 111.
- WHAT IT COSTS: +136 B of program, no call, no program more (one text for one), no shader text, no lamp.
- WHAT STILL DIFFERS: no grain on iPad's face; the lit line is 5 px and only on the side to the sun where the picture's is 2 px all round; the dark line is soft (124 where the picture's is 112); iPhone's face is brown-mauve, not blue, and has no bright line round the hollow. iPad below the high level wears the small scale's silver and shape.
- THE LOOK: `ring-crescent-ipad-iphone-4x.jpg` (it took the place of the drops' sheet; the drops stand as ruled).

## The ring's whole sun: the family's dress by a table of multipliers, Dec 7, 2026, 7:15 AM MT (the lead's order of 6:44 AM MT and condition of 7:05 AM MT)

- WHAT THE PICTURES SHOW: iPhone 01's ring sun is a pale pink cream ball with a gold ring and short warm petals; iPad 01's is a dark copper ball with a bright line and a dark upper band. Ours on both was the family's sun as it stood: a dark orange edge, a hot patch, three white seed beads, long thin grey spikes.
- THE AMBER IS THE COLOURER: `RING_SUN.<size>.amber` times the family's amber depth, a colour at a time. All three at 0 is a white lilac pearl; all three at 0.4 is lemon yellow; red and blue low with green near 1 is peach to pink. The inner light's tint barely moves the hue; its amount (`glow`) sets the middle's brightness and, on iPad, the copper.
- THE GOLD LINE: the glass's own `rimTint` on the dress, with the ball's line kept low (`ballRim` 14): over about 20 the line clips to white whatever the tint. `ballRimThin` lower is a wider line.
- THE BEADS BY THEIR AMOUNT, NOT BY DROPPING THE OPTION: `beads` 0 times the family's `gain`. Dropping `bubbles` from the dress is another text of the glass, so more programs at the ring's door.
- THE FAMILY'S ROW SUN REACHES IT: on tree 34 a3090d58 the family's s1 (a centred core and threads) came through the family's dress and lit the ring's suns' middles more (iPhone inside 229, 178, 138 to 240, 195, 157; iPad 175, 104, 44 to 201, 127, 66 with the same rows), so `glow` went from 0.85 and 0.4 to 0.7 and 0.3. A row here is a multiplier: when the family's sun moves, read the ring's suns again.
- THE SIZE: 1.15 of the family's span on iPhone (the picture's ball 34 and 32 px, ours 28 and 27, now 29 and 31).
- WHAT WAS TRIED AND NOT KEPT: a frost mass in the iPhone ball (my `milky` at 0.6 of the ball's radius, `bright` 0.5 to 0.68, `cover` 0.8, `sun` 3). It gave the picture's colour best (an even pale pink cream body, inside 238, 184, 157 where the picture's is 224, 175, 146), but fire with milk is a text of the glass no other body has: MEASURED at the ring's door on Now, 63 programs and 57 geometries where the tree's door makes 58 and 54, and 9 programs in the ring's first frame where the tree's makes 8 (the beads' option was dropped in that trial too). A mass of 0.9 of the radius floods the rays' roots.
- WHAT IT COSTS: no call, no shader text, no lamp; the bytes and the door's count are in the gate's report.
- WHAT STILL DIFFERS: the rays (the family's mesh); no grain; on iPhone the band toward the edge is darker and more orange than the picture's and the line thinner than its gold ring; iPad's dark upper band is not drawn.
- THE LOOK: `ring-sun-picture-tree-head-4x.jpg` (it took the place of `ring-low-high-iphone-ipad.jpg`, the ring at the low and high levels, which no row and no line of this recipe named).

## The low level's cuts and the door's name, Dec 7, 2026, 8:10 AM MT (kit/FAULTS.md 185; the lead's rulings of 7:50 and 7:59 AM MT)

- WHERE THE RING'S TRIANGLES ARE, iPhone low under rain (MEASURED on the card and by the live readout): 19,972 in 15 calls. The tube's draw 2,704 (tube 1,024, sixty ticks 240, sixty glints 1,440), the core 3,268, the NOW mark 224, twelve joined rain hours 1,148 each (the family's cloud 500, three tears 216 each).
- THE TEARS AT LOW: `RING_LOW.tear`, 6 rings by 8 steps where a tear is joined with its cloud: 80 triangles in place of 216, 4,896 fewer on twelve hours. A tear is about 12 px wide at iPhone's 1:1 and the low level draws coarser still; laid on a grid at 93 px the outline differs on 8 of 172 covered px.
- THE RAIN HOUR'S CLOUD AT LOW: `RING_LOW.cloudDetail` 3 through the family's own argument of `iconPieces` (500 triangles to 320; outline 150 of 3,777 px at 93 px), for `RING_LOW.cloudOf` alone: the sun's cloud at low was not looked at and keeps the family's cut. Twelve rain hours with both cuts: 6,720 triangles, 560 each.
- NOT TAKEN: the glints 6 by 3 to 6 by 2 (a diamond in place of six sides) and the tube's sides 8 to 6 (the bright lines over three faces), each may be seen.
- CALLS: none to give by this folder. A body of the glass has one middle and its own pale masses, so twelve hours are twelve draws.
- A LIVE PAGE IS NOT A STILL: two runs never stand at one instant, so tears and the sky behind differ and no pixel count between runs means anything. Count the meshes; look at the stills for shape alone.
- THE DOOR'S NAME: a program's name here leaves `rimTint` out (the glass's text is the same with a tint and without). Counting it gave the ring's whole sun four one-face holders and 24 door calls with no program more.
- THE DOOR'S LIGHT (Dec 7, 2026, 8:23 AM MT; the world's line, the lead's word of 7:50 and 8:21 AM MT): `doorPass` hands the door the light the pipeline will reckon for that frame (the world's `lightOf`, src/world/light/frame.ts) in place of none. The bodies keyed by the light (the tube and its core by the sun's step, the half sun by the hour) are then made behind the cover, and the first frame makes nothing of the ring's. `RING.core.sunWhenNone` stays for a pass that hands no light.
- THE SUN'S CLOUD AT LOW (Dec 7, 2026, 8:53 AM MT; the lead's YES of 8:51 AM MT on the sheet of 8:50): `RING_LOW.cloudOf` names I03 beside I12, so the sun's cloud at low is cut at detail 3 too (500 triangles to 320). Looked at first: iPhone live, partly cloudy, low, the tree beside the trial at 1:1 and 4x on three hours; the outline and the three humps read the same. The page's last frames read 78 calls / 148,976 triangles on the tree and 78 / 147,716 with it: 1,260 fewer on seven hours.

## Cloudy (I05), first made, Dec 7, 2026, 9:05 AM MT (the lead's YES of 8:47 AM MT)
- WHAT IT IS: the family's rain cloud as the whole icon, taken through the family's own `iconPieces` as the rain hour takes it (`cloudAlone` in index.ts, which hail's cloud uses too). No copy, no new shader text, no light of this folder's: the list's cloud keeps the list's plate and its lights, the ring's cloud the ring's dress.
- THE SIZE AND PLACE, BY A CUT: Free cloud's body is 426 by 255 px of 512 from (41, 128); Free rain's cloud is 426 by 255 px from (41, 50). The same body, so `CLOUDY.cloud` is 1; its middle is the box's middle to half a pixel, so `CLOUDY.cloudUp` is 0. The family's cloud is one span wide, so the cut's 426 px are the span.
- THE MOTION: the light slides in the cloud (MOTION 4.5, I05), the sun-and-cloud hour's sliding light, asked of `familyPieces` by a word in place of the code.
- WHAT IT IS NOT: the cut is clear glass with a warm line on its right and three warm lights; the list's cloud by day is a pale plate with a white line and the ring's a pale blue body, as the rain hour's are in the same places. By night the body is dark with one broad pale mass. The picture's two clouds (icons/platform I05) are the sculpture's, not the small icon's.
- COST: one draw; the ring's cloud 500 triangles at the small scale (the family's count), the list's plate 6 by `LIST_CLOUD.outline.steps`. It took the stand-in bead's place on twelve hours of the cloudy ring.

## Snow (I20), sleet (I23) and drizzle (I11), first made by one table, Dec 7, 2026, 9:55 AM MT (the lead's YES of 9:49 AM MT)
- WHAT IT IS: one table (`UNDER` in settings.ts) and one maker (the `UNDER` block of `iconDef` in index.ts) for a code that is the family's rain cloud with a few like things under it. A row says the cloud's size and lift, the things' size and places, and whether a thing is a flake. A new code of the kind is a row, not a maker.
- THE SIZES AND PLACES, BY CUTS (alpha 128 and over, px of 512, one span = 426 px, the rain cut's cloud): snow's cloud 397 by 234 with its middle 102 px up, three flakes of 106 to 109 px; sleet's cloud 416 by 248, 87 px up, three balls of 73 px; drizzle's cloud 427 by 249, 74.5 px up, five beads of 46 px in rows of three and two. The table's numbers are these over 426.
- THE THINGS: a ball is the folder's `ball`; a flake is the crystal glyph's star (`snowMesh` with a shape) with no twigs and arms `FLAKE.tube` thick. No new shader text, no light of this folder's.
- THE GLASS, as the fog's: in the list the things are a second draw in `frostWide`; on the ring cloud and things are one draw (`withCloud`), the things pale by `RING_JOIN.looks.under` and `RING_JOIN.mass.under`. Tried and not kept: the things in the cloud's own dress (dark threads in the list), a share of 1 with no mass on the ring (dark threads).
- THE MOTION (MOTION 4.4): each thing falls from its place in the cut through `FALL_SHARE` of the span in the rain's loop, growing in at the top and fading at the foot by the tear's own rule (`tearAt`); a flake falls at a steady speed, sways `FLAKE.sway` each way and turns a sixth of a turn; a ball falls as a drop does. Under reduced motion the loop is the rain's slower one.
- WHAT IT IS NOT: the cuts' flakes are fat frosted crystals with twigs and a warm rim; these are plain six-armed stars, white on the ring and pale grey in the list. The cuts' beads are clear with a highlight and a warm rim; these are pale frosted beads. Things of one row fall in step, since each one's phase is its place in the cut.
- COST: the ring 1 draw, the list 2 (the second under `STAND_IN_ICON_BOX_DRAWS`, as the fog's); at most 1,200 triangles at the small scale (held in tests/small-shapes.test.ts).


## Gate 68: sleet's lanes, the list cloud's bar, the line by night, the door's passes, two rows more, Dec 7, 2026, 11:45 AM MT (the lead's rulings of 11:03, 11:05 and 11:23 AM MT)
- SLEET'S LANES (`UNDER.I23`): the cut's side balls stand 0.17 and 0.14 of the span from the middle one and a ball is 0.172 across; they clear in the cut only because the middle ball hangs lower, and touched as it fell past the sides' height (the list's three read as one lump). The sides stand 0.19 from the middle, not the cut's places. 0 B.
- THE LIST CLOUD'S WHITE BAR (`GLEAM.listCloudGlow`): the right rim's upright light is out, by night and day alike. It stood a straight white block 4 px wide and 10 rows tall outside the outline's line. Tried and not kept: the same light drawn in onto the line (x 0.36, radius 0.012, amount 2.5), still an upright block inside the lobe. NOT THE PICTURE'S: the picture's right rim is a curved cream thread round the lobe; ours has none. Hail's cloud wears the same lights and loses the bar with it.
- THE THIN GLYPHS' LINE BY NIGHT (`NIGHT_LINE`): the glass's own line level (`rimTimes`, light() alone with a named multiplier, no lamp) is 6 from the sun 6 degrees under the horizon downward and falls evenly to exactly 1 at the horizon, on the thirteen glyphs that are thin tubes in the pale dress and on no other. MEASURED (Desktop, diag=small-glyphs&ui=0, frame 240, numpy, the mean of a 60 px box's brightest 3%): under stars the twelve pale glyphs' mean 106.7 to 174.3 where the cut's over the same ground stand at 204; at 3, 6 and 12 one glyph stood at 146, 174 and 199, and at 12 it read as a white outline round a dark tube. Under northern lights the line is pale blue silver, not green. Tried and not kept: every glyph but the drop (the amber glyphs rose 10 to 18 levels under the lights). NOT THE PICTURE'S: the cut's tubes are pale silver glass all through and ours stay dark slate with a pale line; this closes the dimness, not the difference. The search's lens, the gauge's needle and the star's core are one draw with their tubes and take the line with them.
- THE DOOR'S PASSES (`RING_PASSES`; kit/03-METHOD.md line 304): the ring's door asks the glass for the passes `RING_SHARE` names on either layout and no other, one pass a call. The ring is in no `mirror`, so that pass's programs are not made: on the test's card the door made 80 programs and makes 59. Not built: the page's own layout alone (56 on iPhone), since a window widened after the door would make iPad's `glass-back` programs in a frame.
- HEAVY RAIN (I13) AND RAIN AND SNOW (I22), two rows of `UNDER` (the trial the lead ruled at 11:03 AM MT): the drop kind (`drop`: this folder's own tear, its height, widest place, tip and lean in the row) and a kind a thing (a place with a third word is a drop among flakes). BY CUTS (alpha 128 and over, px of 512, one span = 426 px): Free heavy-rain, five rods about 30 by 150 px leaned 10.5 degrees with their feet to the left; Free rain-snow, a cloud 413 by 236, drops 60 by 102 px each side of a flake 116 by 131 px. NOT THE PICTURE'S: the cut's rods are clear glass hanging joined to the cloud, the second longer than the rest; ours are five pale leaning dashes of one length with air under the cloud. The cut's flake is a fat frosted crystal with twigs; ours is the plain six-armed star. Heavy rain's lanes run at rain's period, not MOTION 4.4's half beat. COST: the rods' mesh is 6 by 6 so the whole stays within a Small thing's 1,200 triangles.
