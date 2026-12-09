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
- Clear glass is seen only by its bright outlines. Hot's glass has no frost, so it takes stronger ones of its own (`KIND_THERMOMETERS.hot.glass`: `rim` 22, `rimThin` 2.5); the frosted one keeps `THERMOMETER.glass` (4 and 6).

The ball moons on a plate, I37, I38 and I39 (`MOON_BALL`, `moonBallPieces`):

- Two bodies, two draws a pass: a clear ball (the sun's ball mesh, `sunBallMesh`) and a pearl in front of it, a half ball (`halfBallMesh`: a lathe dome with a flat face and a rounded edge).
- The pearl is 1.02 of the ball's radius (`coreShare`), so it stands just outside the clear ball. The glass writes depth: a pearl inside the ball (0.93) is hidden whole, the two stills were equal to the pixel.
- The phase is the half ball's turn about the upright axis (`turnDeg`): 0 shows the flat face edge on (the half, I37), 22 shows more than half (I38), 90 shows the whole dome (I39). The terminator is the half ball's own edge, so it is sharp.
- The clear ball bends what lies behind it: `MOON_BALL.ball.reachM` 2.5 (the glass's own for a small ball) lands its leaving ray far behind it, so the sea's line stands turned over across the clear half. At a finger's reach (0.06) the sight goes nearly straight on and the half is an empty outline.
- The drawer turns the pearl toward the eye (`towardEye`), so the half reads as a half on every plate of the row and not gibbous on the left ones.
- The pearl's light is the glass's `inner` light and nothing else (D91: a moon is a light): one bell high on the lit part (`light.at` 0.2 right and 0.25 up of the pearl's radius, `radius` 0.8, `amount` 0.85), so the pearl is brightest above and falls off below and reads as a ball, and the gleam's upright band (`moonGleam`). No lamp, no new shader text.

Cold's crystal (`CRYSTAL`):

- One mesh, one draw a pass: a hub smaller than a spine's foot (`hubShare` 0.02 against `spine.footShare` 0.04: it only closes the middle, the six arms meet in a small star and no ball is seen), six spines, six pairs of blades on each leaning 50 degrees outward, the three longest pairs each with a pair of smaller ones (`sub`). Every finger is a closed lathe with a cap at its root hidden in the body it grows from (the sun's rays' way), so the mesh is closed bodies laid through one another, not one skin.
- A blade is a blunt bar: `twig.swell` 0.3 keeps its sides nearly level, `wideShare` 0.17 of its length, a round end (`tipShare` 0.016). No blade is longer than its place on the arm is far from the hub and none leans more than 60 degrees, so no two arms' blades cross.
- The blades are longest about the arm's middle and step down toward the hub and the point (`twigs`: 0.07, 0.2, 0.33, 0.26, 0.15, 0.06 of the arm), so an arm's outline is a long diamond. That is what reads as a snow crystal and not as a feather.
- The fingers are 0.7 as deep as wide (`depthShare`): a plate of ice. The normals are tilted to match.
- The glass: `rim` 30 with `rimThin` 1 gives bright outlines; `blur` 0.5 lifts the body off the sky; `glint` gain 150 mirrors the sun of `light()` down each ridge; `opacity` 0.85. No body inside, no light of its own.
- It turns in its own plane one arm spacing a loop (`crystalTurn`), so the loop's end is its start. It starts three quarters of a spacing on (`startShare`), so an arm is upright at frame 600, which is 2.5 bars of the 2 bar loop (a quarter of the way through), as the picture has it.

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
- The crystal with blades of nearly one length (0.16 to 0.36) and wide leaf shapes (`swell` 0.8): a feather or a fern. With the mid blades 0.4 long at 60 degrees: the blades of two arms met and the outline was a hexagon.
- The crystal with a hub of 0.085 of the arm: a dark ball at the middle. At 0.046 (a little more than a spine's foot): still a bright dot in a dark ring. A seventh pair of blades at 0.95 of the arm, 0.03 long: not seen, the point stays a bare needle.
- The crystal's blades at `wideShare` 0.1: wisps, lost at the row's size.
- Hot's glass at the frosted one's lines (`rim` 4, `rimThin` 6): not seen at all on the sky. At 40 thinned 2: a white tube with a glow round it. At 40 thinned 1: a burned halo.
- The moon's pearl inside the clear ball: hidden by the ball's depth. The moon's phase by a light inside the ball alone: a soft bell, no terminator.
- The pearl's light at `amount` 1.6 and 0.8 with a wide bell (`radius` 1.2): burned white with a halo. At 0.3: a grey disc. The wide bell at 0.55: an even flat disc with no form. The bell on the clear side (`at` -0.25): a grey haze in the clear half. A tight bell (`radius` 0.55, `amount` 1.2): a hard lit ball with a dark lower half.
- I19's crescent by the measure the lead asked (median luma of the crescent, 0 to 255: the picture's 199 with the sky beside it 91; ours 65 at `lightShare` 0.03, 104 at 0.1, 128 at 0.2 with our sky 6): 0.2 is nearest and is set. By eye it is still a flat tan body: the picture's crescent is bright by what it mirrors of a bright dusk sky, ours stands in a night sky with nothing to mirror, so the light within can only make it paler, not glassier.
- The ball moon's clear half with more of the sky's mirror on its front (`sheen` 8): nothing more seen at night.
- The pearl not turned to the eye: the half read gibbous on the plates left of the middle.
- The kinds' sun with a ray's shoulder 1.5 foot radii high and bowed sides: drops or seeds. With the foot at 0.027 and bowed sides: petals. What stands: a shoulder 0.8 high, straight sides, the foot 0.024 of the span, the point 0.22 of the foot.
- Sunny's body with the glass's star (`fire.arms`) at 3 arms (`share` 0.85) or 5 (`share` 0.7): a propeller, a flower. With `bodyShare` 0.6 at `glow` 1.2: a matte brown ball. With `tint` [1, 1.6, 3] at `glow` 4: red brown, not gold. With `glow` 2.5 and the icon's core: one pale gold from middle to edge (the flat disc).
- Sunny's glint at the small bodies' own (gain 400, tight 60): a broad white cap on the ball's top. At 1,500 and 1,200: a dot, and the rays' lit streaks gone.
- The crystal's thickness (Dec 6, 2026, 7:41 to 7:52 PM MT): `wideShare` 0.28 with the old neck and swell, plump leaves, a fern; `rootShare` 0.85 with `swell` 0.12, tapered spikes; the glass at rim 12 thinned 2, blur 0.8, opacity 0.95, dark bodies; `depthShare` 0.45 or 1, no gain.
- The crystal without its image in the sea, to give a draw back: not seen on Desktop (30,816 px change by 3 levels of 765 at the most) but seen on iPad and iPhone (28,571 and 35,392 px by more than 6, 477 and 595 at the most): the mirror's draw stays.
- The crystal at the glass's `light` grade (no picture behind): by eye the same on the close view, and no cheaper by this machine's measure (inside the spread). Not taken.
- Hot's glass warmed by `rimTint` ([1, 0.75, 0.45], [1, 0.7, 0.4], [1, 0.6, 0.3]): the outline hardly warmer, still a cold white line (its light is mostly the sky's). Hot's liquid taking less green (`across` green 4 to 2.6, 1.5, 0.9): coral, then tan, then straw, never the picture's deep orange with a gold core; with the glass less whole (`opacity` 0.6) a brighter coral. Not taken (Dec 6, 2026, 8:33 PM MT).
- Sunny's bright threads as a swirl of the glass's inner lights (Dec 7, 2026, 12:25 to 1:22 AM MT): eight bands on two spiral arms, `own` [1, 0.7, 0.25]. At 1.8 of their light a pale S on the orange ball (the lead: a mark, not fire); at 0.5, 0.9 and 1.3 still an S by eye on Desktop Now. The glass adds a body's own lights after the body, in one flat colour, so a light strong enough to be seen is a sum over the orange and goes pale in the frame's tone map. Out, with its code (`KindSun.swirl`, `sunSwirl`).
- Sunny's seed bubbles with their ring at the sculpture's size: flat buttons. As small filled sparks with no ring (a third as wide, `KindSun.bubbles`) they stay.
- Sunny's `glow` over about 0.5: the body bleaches to one pale gold. `rayLight` over 0: a grey or milk fill of the shell and the rays.
- The week row without the plates' mirror pass (to give 7 calls back): a pale streak on a plate's top and a pale column under it, and the same with the top's own mirror share at 0 (the streak is the sea's picture seen through the clear plate). The plates stay in the mirror.
- For I06 and I07, see `TRIED-I06-I07.md` beside this file.

## Cost

- A kind's sun: 19,584 triangles for `sunny`, `hot`, `smoke` and `haze` since their rays have a round shoulder (4 more rings a ray: 3,840 more; 15,744 before, and still for the two suns behind a cloud's shoulder); the icon's sun 2,208. The larger ball covers 1.58 times the area of the old one in the same span; its cost a frame is not measured since (UNKNOWN).
- Sunny's fixed still, Desktop, a frame with the built sun against the same frame with the stand-in boxes, three alternated pairs of 3 frames: 4,079 against 4,105 ms, 4,053 against 3,993 ms, 4,202 against 4,062 ms. Mean 4,111 against 4,053 ms: 58 ms more, 1.4%, inside the spread of the pairs. One earlier pair of 9 frames: Desktop 4,091 against 4,050 ms; iPhone 3,384 against 3,298 ms (2.6%).
- The default screen, Desktop, one run of 3 frames each: all on 11,886 ms; the icons off 11,466 ms (the seven icons about 420 ms, 3.5%); the plates off 11,821 ms (the seven plates about 65 ms, 0.5%).
- A thermometer: 2 draws a pass; its cost a frame is not measured (UNKNOWN).
- The crystal: 13,120 triangles, 1 draw a pass (13,880 before the smaller twigs: fewer steps round a finger, 8 for 10, pay for them).
- Cold's fixed still with the crystal against the same build with the crystal's draw skipped (a lab line in a side tree, never committed), medians of 3 frames, three alternated pairs, Dec 6, 2026, 6:38 PM MT, this machine's software drawing: Desktop 4,556 against 4,575 ms, 4,704 against 4,479 ms, 4,615 against 4,410 ms (mean 4,625 against 4,488: 137 ms more, 3.0%); iPhone 3,626 against 3,522 ms, 3,601 against 3,547 ms, 3,564 against 3,632 ms (mean 3,597 against 3,567: 30 ms more, 0.8%, inside the spread of the pairs).
- The crystal with thicker blades and spine (Dec 6, 2026, 7:45 to 8:05 PM MT), the same 13,120 triangles and the same draws, against the crystal before, Cold's fixed still, medians of 3 frames, alternated rounds on this machine's software drawing while other builders' jobs ran: Desktop, seven rounds, before 4,474 4,469 4,571 4,671 4,664 4,519 4,616 ms (median 4,571), thicker 4,656 4,620 4,625 4,952 4,524 4,624 4,550 ms (median 4,624): 53 ms more, 1.2%, inside the spread of one setting (about 200 ms). iPhone, three rounds: before 3,599 3,676 3,598 ms, thicker 3,578 3,642 3,560 ms. So this machine does not tell the two apart; it gives nothing back.
- A ball moon: 2 draws a pass; its cost a frame is not measured (UNKNOWN).
- The week row on a live page (`ROW_COST` in `settings.ts`, read by `rowCost`; a capture, the `final` tier and Desktop draw it whole). Counted at the draw calls, `clear_night`, Dec 7, 2026, 12:40 to 1:10 AM MT. Before: iPhone 110,424 triangles in 54 calls (plates 96,768 in 21, icons 13,656 in 33), iPad 177,504 in 54, the same at every level. Now: iPhone `low` 23,368 in 25, `medium` 38,152 in 25, `high` 69,064 in 25; iPad `low` 50,432 in 25, `medium` 60,512 in 25, `high` 118,336 in 36. The levers: no `glass-back` pass for the row (the frame is equal to the bit with and without it, on every code and kind tried); the plates turned with fewer steps at `low` and `medium` (4,608 triangles whole; 2,400 at 48 round, 1,680 at 40, 1,344 at 32); the icons out of the mirror on iPhone and on iPad `low` and `medium`.
- What the row's levers cost the eye: the icons out of the mirror leave a faint warm glow in the sea under a sun's plate, behind the day's name, and no pale image of the moon under TODAY. The stepped edges and the beads on the rims at `low` are the level's pixel ratio 1, there with the whole meshes too.
- Seven plates as one call a pass: not reachable from this folder (the slab reads its own middle and lean from the draw's matrix); asked of the world by the lead.
- Sunny's fixed still, the whole frame of the head `e9904371` against the whole frame of `d766e452` (gate 26's head: the tree of that hour and the suns at 15,744 triangles), medians of 3 frames, four alternated pairs, Dec 7, 2026, 1:23 to 1:36 AM MT, this machine's software drawing: Desktop 5,191 against 4,926 ms, 5,111 against 4,775, 5,158 against 4,941, 5,089 against 4,901 (mean 5,137 against 4,886: 252 ms more, 5.1%); iPhone 4,051 against 3,805 ms, 3,906 against 4,008, 3,984 against 3,723, 4,066 against 3,751 (mean 4,002 against 3,822: 180 ms more, 4.7%). The two frames differ by every seat's work of those hours, not by the sun alone: the sun's own share of it is UNKNOWN.
- On a real graphics card: UNKNOWN.
- Sunny's body, Dec 7, 2026, 1:54 AM MT: the coin (glow 0.2, bodyShare 0.36, the core 0.6 and 1, four sparks with no ring) read flatter than the tree's body; the numbers went back to the tree's (`98a9f749`).
- A look only, the spare tree, never committed (2:08 to 2:17 AM MT): over the coin, eight lights on two spiral arms, and in the fire's text the body colours the fire less where a light stands (`exp(-uAbsorb * (uFireMore.x * fup) / (1.0 + gleamAt(vWp, dg)))`, the world's line, the lights no longer added after the body). At the lights' amounts 1, 3, 8 and 20 the coin pales toward a dull yellow, the pale S again from 3 up; thin bands (0.03 of the ball) read as pale straight bars with kinks, and four arms of two as a pinwheel of bars (thrown away). A thread can be no brighter than the body's own grey light, so it is pale, not gold. Beside it the core at three strengths (glow 0.3, 0.45, 0.7): a lit middle and a darker rim, a pearl, no threads; cream at 0.7. Sheet: `forty-sixth-sunny-look-the-worlds-line-and-the-core-three-strengths-each.jpg`.
- Ruled Dec 7, 2026, 2:21 AM MT: neither is built; the picture's threads are brighter than the orange beside them, so light is added, never taken. The next look (the spare tree, never committed): a pattern by formula in the fire's own text, where the world says an added term sits (in `fireLight`, after the core's line, as `fire += ...`, the same grey with less of the orange taken, in the body's own frame, a ridge never thinner than the drawn pixel): fine ridges along a spiral about the heart, uneven along the arm by a noise, densest at the heart and fading to the rim, sparks by a fine hash. A numpy model of the formula shows threads; the shader's stills wait for gate 29 to free the one lock.

### Sheet 47: the swirl by formula (a look only, spare tree, nothing committed; Dec 7, 2:22 to 2:58 AM MT)

Ruled on sheet 46: neither the world's line nor the core has the swirl's life. Tried next: a pattern by formula that ADDS light inside `fire`, in `fireLight` after the core's line and before `trans += mix(led, fire, bodyIn)` (the place the world named).

- The place: the point on the sight less the heart (`uFireCoreAt`), turned back into the body's own frame (`* mat3(modelMatrix)`), over the body's radius. The angle is taken once; `log` of the radius gives the spiral.
- Threads: two layers, N and floor(2.4 N) + 1 threads (the second at 0.6), phase `n * (angle + twist * log r)` with twist 0.25 and 0.35; each thread a narrow bell of width 0.014 of the body, widened to the drawn pixel by `fwidth` and dimmed by the same share so it fades to its mean; each thread's strength a smooth noise along its own arm (3 steps per e-fold of radius), squared; all under a bell of 0.75 of the body, so densest at the heart and fading to the rim.
- Heart: a bell of 0.12 of the body, 0.8 of the amount.
- Sparks: a hash on a grid of 24 cells across the body, one in seven cells lit, each a dot no finer than the drawn pixel.
- Colour: `uFire.rgb * mix(exp(-uAbsorb * (uFireMore.x * fup)), vec3(1.0), 0.7)` times the amount: no colour number of its own.
- The body under it: `glow 0.2, bodyShare 0.36, fire {coreReach 0.7, coreLeast 0.45, coreAt [-0.06, 0.04, 0]}`; four plain bright bubbles.
- Cells: best = amount 5, 9 and 22 threads; finer = amount 5, 14 and 34; stronger = amount 9, 9 and 22. Round 1 (amount 2 and 5, width 0.02, the flat coin) was fainter and is not on the sheet.
- MEASURED: text +536 B gzip (599,175 to 599,711 B on the spare tree's main script, +1,352 B as written), no new uniform in the look (it rides `uFireArms` while the star's share is 0), no new program. Body's box mean on Desktop Now (0.6 of the body wide): picture made small 231 181 124; best 233 177 113; finer 235 180 116; stronger 236 184 122.
- MEASURED, iPhone capture, frame's whole time by the headless drawer (not the live `low`): look 4,233.0 and 3,962.8 ms, amount 0 on the same build 3,978.3 and 3,868.2 ms; the pairs read +6.4% and +2.4%, and the same build differs from itself by 2.8%, so "within 3%" is not shown by this tool.
- NOT YET within the world's five limits: the angle has its own guard beside the arms' (limit 4), the hash is by `sin`, the glow's threshold was not tested (limit 2). The soft edge tried (`bodyIn` over the whole radius) leaves a thin olive outline.

The look's text, as it ran (lab numbers baked):

```glsl
    if(uFireArms.x > 0.0 && uFireArms.y == 0.0){
      vec3 sd = (fPm - (fCb - vec3(0.0, uFireBody.w * fRb, 0.0) + mat3(modelMatrix) * uFireCoreAt * fRb)) * mat3(modelMatrix);
      vec2 sq = sd.xy / fRa; float sr = length(sq) + 1e-4; float spx = length(fwidth(sq));
      float sa = (abs(sq.x) + abs(sq.y) > 1e-6 ? atan(sq.y, sq.x) : 0.0) / 6.2831853; float slr = log(sr); float thr = 0.0;
      for(int k = 0; k < 2; k++){
        float n = k == 0 ? floor(uFireArms.z) : floor(floor(uFireArms.z) * 2.4) + 1.0; float tw = k == 0 ? 0.25 : 0.35; float am = k == 0 ? 1.0 : 0.6;
        float u = n * (sa + tw * slr); float id = mod(floor(u), n); float f = fract(u) - 0.5;
        float v = slr * 3.0 + id * 7.31; float vi = floor(v); float vf = fract(v); vf = vf * vf * (3.0 - 2.0 * vf);
        float s = mix(fract(sin(id * 12.9898 + vi * 78.233 + float(k) * 3.7) * 43758.5453), fract(sin(id * 12.9898 + (vi + 1.0) * 78.233 + float(k) * 3.7) * 43758.5453), vf);
        float w0 = 0.014 * am * n / (6.2831853 * sr); float w = max(w0, n * spx / sr * (0.16 + tw));
        thr += am * s * s * exp(-f * f / (w * w)) * (w0 / w);
      }
      thr *= exp(-sr * sr / (0.75 * 0.75));
      vec2 sg = sq * 24.0; vec2 sc = floor(sg); float hc = fract(sin(sc.x * 127.1 + sc.y * 311.7) * 43758.5453);
      vec2 so = fract(sg) - 0.2 - 0.6 * vec2(fract(sin(sc.x * 269.5 + sc.y * 183.3) * 43758.5453), fract(sin(sc.x * 419.2 + sc.y * 371.9) * 43758.5453));
      float sw = max(0.08, spx * 24.0); float spk = hc > 0.86 ? exp(-dot(so, so) / (sw * sw)) * (hc - 0.86) / (1.0 - 0.86) * (0.08 / sw) : 0.0;
      fire += uFire.rgb * mix(exp(-uAbsorb * (uFireMore.x * fup)), vec3(1.0), 0.7) * (uFireArms.x * (thr + 0.8 * exp(-sr * sr / (0.12 * 0.12))) + 2.0 * spk);
    }
```

### Sheet 48: the swirl bent, spread, with its knot and a deeper body; Hot and Smoke with the same body (a look only, spare tree, nothing committed; Dec 7, 3:04 to 3:35 AM MT)

Ruled on sheet 47: a drawn pinwheel of even threads; one more round in this order: (1) the phase bent by a noise, (2) the spread of strength and a small bright knot, (3) orange brown toward the rim, (4) the edge riding the arms.

- (1) The place bent before the angle is taken: each of the two layers adds to the place three slow waves of the other coordinate (amount 0.06 of the body's radius, 6 waves per radius, a third finer one at a fifth of that), each layer with its own offsets, so the layers cross. This is what took the pinwheel away. No hash, no texture: sines of the place.
- (2) The spread: a thread's strength is its noise to the fourth power times 4 (a few strong, most faint) and a strong thread is up to 2.4 times as wide as a faint one (width 0.014 of the body times 0.6 + 1.4 of the strength, never wider than 0.22 of its own cell). The knot: a bell 0.06 of the body's radius, 2.5 of the amount. MEASURED on the look's close view: the white-gold knot (all channels over 215) is 0.073 of the body's width (the picture's 0.08: 35 x 38 px on a body about 400 px wide, 17 px under and 2 px right of the ball's middle).
- (3) A broad soft arm under layer one (0.08 of the amount) and the body deeper by its own numbers: `coreReach 0.5, coreLeast 0.1`, and the kind's tint from `[1, 1.1, 3]` to `[1.2, 1.6, 6]`. The tint is what deepens the body between the threads; `coreLeast` alone leaves the foot of the body pale (the body is coloured by its climb from the foot). Light is only added by the swirl's text.
- (4) The edge riding the arms, tried by hook in `fireShape` in two strengths: a saw blade with olive-black teeth, then soft dark notches. Not better than the circle: it LEFT (the lead's ruling of 3:14 AM MT). The dark comes from what stands behind the body, not from the edge's shape.
- The white share of the threads is a number by kind (0.7 for Sunny and Hot, 0.15 for Smoke); in the look it rode `uFireArms.y` as a negative number. The amount 8 to 14 by kind.
- Sunny's final cell: `tint [1.2, 1.6, 6], glow 0.2, bodyShare 0.425` (body 0.65 of the ball's width on Desktop Now, MEASURED 220 of 340 px), `fire {coreReach 0.5, coreLeast 0.1, coreAt [0.045, 0.04, 0]}`, amount 10, 9 and 22 threads, white share 0.7. The knot stood 0.043 of the body's width right and 0.022 under its middle; the picture's is 0.005 right and 0.043 under: `coreAt [-0.004, 0.013, 0]` puts it there (by sum, not yet run).
- Hot: `glow 0.3`, amount 14, its own tint. Smoke: `tint [3, 10, 24], glow 0.06, coreReach 0.4, coreLeast 0.03`, amount 14, white share 0.15: still far too bright and pink beside the picture's dark ember.
- MEASURED by the tools on a clean tree at `77b598f9` with this text alone: program 603,501 to 604,254 B (+753 B). No new program, no texture read. Body's box mean on Desktop Now: picture 231 181 124; (1) 235 183 121; (1)+(2) 240 195 137; final 244 185 134.
- STATED, per pixel of the body: no read of a texture; 58 statements counted in the text (21 in the loop, run twice, and 16 outside it): 19 sines, 2 arctangents, 2 logarithms, 10 exponentials, 3 square roots, one `fwidth`. MEASURED: the body on iPhone Now (capture, pixel ratio 3) is 142 px across, 15,837 px, 0.53% of the frame's pixels.

The look's text, as it ran with every part on (lab numbers baked):

```glsl
    if(uFireArms.x > 0.0 && uFireArms.y < 0.0){
      float SHR = -uFireArms.y; float bA = 0.06; float b2 = 1.0; float bBR = 0.08;
      vec3 sd = (fPm - (fCb - vec3(0.0, uFireBody.w * fRb, 0.0) + mat3(modelMatrix) * uFireCoreAt * fRb)) * mat3(modelMatrix);
      vec2 sq0 = sd.xy / fRa; float spx = length(fwidth(sq0)); float thr = 0.0;
      for(int k = 0; k < 2; k++){
        float c = float(k) * 2.0;
        vec2 sq = sq0 + bA * (sin(6.0 * sq0.yx + vec2(1.3, 2.9) + c) + 0.5 * sin(6.0 * vec2(2.1, 1.9) * sq0 + vec2(4.1, 0.7) + c) + 0.2 * sin(6.0 * vec2(3.7, 4.3) * sq0.yx + vec2(0.0, 1.9) + c * vec2(3.1, 2.3)));
        float sr = length(sq) + 1e-4; float sa = (abs(sq.x) + abs(sq.y) > 1e-6 ? atan(sq.y, sq.x) : 0.0) / 6.2831853; float slr = log(sr);
        float n = k == 0 ? floor(uFireArms.z) : floor(floor(uFireArms.z) * 2.4) + 1.0; float tw = k == 0 ? 0.25 : 0.35; float am = k == 0 ? 1.0 : 0.6;
        float u = n * (sa + tw * slr); float id = mod(floor(u), n); float f = fract(u) - 0.5;
        float v = slr * 3.0 + id * 7.31; float vi = floor(v); float vf = fract(v); vf = vf * vf * (3.0 - 2.0 * vf);
        float s = mix(fract(sin(id * 12.9898 + vi * 78.233 + c * 1.85) * 43758.5453), fract(sin(id * 12.9898 + (vi + 1.0) * 78.233 + c * 1.85) * 43758.5453), vf);
        float s2 = s * s; s2 = mix(s2, s2 * s2 * 4.0, b2);
        float w0 = min(0.014 * am * mix(1.0, 0.6 + 1.4 * min(s2, 1.0), b2) * n / (6.2831853 * sr), 0.22); float w = max(w0, n * spx / sr * (0.16 + tw));
        thr += (am * s2 * exp(-f * f / (w * w)) * (w0 / w) + (k == 0 ? bBR * s * exp(-f * f * 10.0) : 0.0)) * exp(-sr * sr / (0.75 * 0.75));
      }
      float sr0 = dot(sq0, sq0);
      vec2 sg = sq0 * 24.0; vec2 sc = floor(sg); float hc = fract(sin(sc.x * 127.1 + sc.y * 311.7) * 43758.5453);
      vec2 so = fract(sg) - 0.2 - 0.6 * vec2(fract(sin(sc.x * 269.5 + sc.y * 183.3) * 43758.5453), fract(sin(sc.x * 419.2 + sc.y * 371.9) * 43758.5453));
      float sw = max(0.08, spx * 24.0); float spk = hc > 0.86 ? exp(-dot(so, so) / (sw * sw)) * (hc - 0.86) / (1.0 - 0.86) * (0.08 / sw) : 0.0;
      fire += uFire.rgb * mix(exp(-uAbsorb * (uFireMore.x * fup)), vec3(1.0), SHR) * (uFireArms.x * (thr + mix(0.8 * exp(-sr0 / (0.12 * 0.12)), 2.5 * exp(-sr0 / (0.06 * 0.06)), b2)) + 2.0 * spk);
    }
```

### Sheet 49: the threads fine, through the world's seam; Hot and Smoke; the look of the rays and the shell (a look only, spare tree, nothing committed; Dec 7, 3:38 to 4:03 AM MT)

Ruled on sheet 48: the levels are there, the scale is not (the picture's threads 3 to 6 px wide at 1:1 with grain and sparks, ours soft bands 15 to 30 px). One more round, the last on the body by formula.

Two ways it was run:

1. THE LAB'S TEXT on `77b598f9` (rounds 9 to 14), before the seam came. Threads three times as many (27 and 65) and thin (width 0.006 of the body, the pixel floor at the twist alone), the third wave of the bend halved, the grid of sparks replaced by sparks ALONG the threads (one hash per cell of a thread, cells one thread's spacing long, 3 in 100 lit), and the threads' strength gathered into three broad arms (a squared cosine of the first layer's own phase at 3 arms, floor 0.15; the broad glow rides the same arm). MEASURED by the tools with this text alone: program 603,501 to 604,154 B (+653 B). It reads most like a swirl of light. Its text is at the foot of this section.
2. THROUGH THE SEAM (`agent/world-lightning-2`, `ccdd15c5`, the world's `fire.swirl` and `FIRE_SWIRL`; chance by a hash without sine, so other threads are the strong ones). The dress: `swirl: { amount, threads: [first, second], white, ridge, tint }`. `FIRE_SWIRL` as run for the sheet (the world's numbers, changed on the spare tree alone): `bend` 0.06 to 0.05, `width` 0.014 to 0.006, `pixel` 0.16 to 0, `broad` 0.08 to 0.05, `sparks` cells 24 to 40, none 0.86 to 0.9, light 2 to 4.

The cells on the sheet (through the seam, frame 600; every kind `bodyShare` as said, `coreAt [0.007, 0.027, 0]`, the star's `arms` count 0, the four bubbles as plain dots):

- Sunny: `tint [1.2, 1.38, 6.5], glow 0.14, bodyShare 0.425, fire { coreReach 0.5, coreLeast 0.1, swirl { amount 16, threads [24, 58], white 0.45, ridge 4, tint [1, 0.97, 0.85] } }`.
- Hot: `tint [1.1, 1.2, 30], glow 0.12, bodyShare 0.425, look.glint { gain 600, tight 300 }, swirl { amount 30, threads [24, 58], white 0.3, ridge 4, tint [1, 0.85, 0.4] }`.
- Smoke: `tint [3, 3.4, 2.4], glow 0.013, bodyShare 0.42, fire { coreReach 0.4, coreLeast 0.03, swirl { amount 4, threads [24, 58], white 0.4, ridge 4, tint [1, 0.55, 0.4] } }`.
- The look of the rays and the shell (Sunny, Desktop Now): `SUN.rayRimThin` 1 to 0.6 (the rays' lines flood the ray's body), `SUN.raySide` 0.8 to 0.3, `SUN.ballRimThin` 4 to 2 (the ball's line a broad soft band), `look { rim 16, ballRim 20, blur 0.9 }`. All the family's own numbers. Tried and not kept: the inner light led into the clear glass (`rayLight` 0.2 or 0.4, pale or coloured) fills the shell and the rays with one flat grey: a milky ring.

MEASURED (the 300 by 200 px crop at the body's middle, close view 1:1; the colour at the 10th, 50th and 90th share of luminance):

| | 10th | 50th | 90th | a thread's width, px (25th, median, 75th) |
|---|---|---|---|---|
| picture Sunny | 213 131 72 | 239 183 117 | 251 236 189 | 3, 4, 6 |
| sheet 48's cell (3) | 230 138 84 | 245 176 119 | 255 239 210 | 5, 7, 10 |
| sheet 49, the seam | 217 132 72 | 239 173 113 | 255 237 206 | 3, 4, 6 |
| sheet 49, the lab's text | 221 139 78 | 239 173 112 | 254 232 197 | 2, 4, 5 |
| picture Hot | 238 146 43 | 247 212 112 | 251 249 224 | |
| sheet 49 Hot | 218 149 82 | 245 195 137 | 255 245 222 | |
| picture Smoke | 63 30 26 | 107 38 30 | 159 70 51 | |
| sheet 49 Smoke | 121 28 0 | 123 30 0 | 167 53 14 | |

A thread's width is measured so: the ridges are the pixels more than 10 levels of luminance over their own blur of 8 px; for each the shorter of its run across and its run down; the quarter, the median, the three quarters.

- The knot at `coreAt [0.007, 0.027, 0]`, MEASURED on the close view: 0.071 of the body's width (all channels over 215; 0.087 over 200), 0.006 right and 0.047 under the body's middle (the picture: 0.08; about 0.005 right and 0.043 under). The first corrected place, `[-0.004, 0.013, 0]`, was wrong (0.006 left, 0.067 under): the place moves 1.0 of the body's width per unit across and 1.67 per unit down.
- The shell at the middle of its wall against the sky beside it (eight places between the rays, MEASURED): the tree's 1.05 times, the look 1.19, the picture 1.41 and pale (160 149 156).
- What my eye finds wrong: through the seam the body reads as combed wavy wires, evenly spread, with no bright masses and no grain; the sparks hardly show; Hot's blue came down 27 of the 60 asked and its top carries a white cap; Smoke has no blue at all and its threads are faint; the rays have no line along their middle and the shell's inside is still a dark ring.

The lab's text of way 1 (lab numbers baked; NOT the seam's text):

```glsl
    if(uFireArms.x > 0.0 && uFireArms.y < 0.0){
      vec3 sd = (fPm - (fCb - vec3(0.0, uFireBody.w * fRb, 0.0) + mat3(modelMatrix) * uFireCoreAt * fRb)) * mat3(modelMatrix);
      vec2 sq0 = sd.xy / fRa; float spx = length(fwidth(sq0)); float thr = 0.0; float e = 0.0;
      for(int k = 0; k < 2; k++){
        float c = float(k) * 2.0;
        vec2 sq = sq0 + 0.06 * (sin(6.0 * sq0.yx + vec2(1.3, 2.9) + c) + 0.5 * sin(6.0 * vec2(2.1, 1.9) * sq0 + vec2(4.1, 0.7) + c) + 0.1 * sin(6.0 * vec2(3.7, 4.3) * sq0.yx + vec2(0.0, 1.9) + c * vec2(3.1, 2.3)));
        float sr = length(sq) + 1e-4; float sa = (abs(sq.x) + abs(sq.y) > 1e-6 ? atan(sq.y, sq.x) : 0.0) / 6.2831853; float slr = log(sr);
        float n = k == 0 ? floor(uFireArms.z) : floor(floor(uFireArms.z) * 2.4) + 1.0; float tw = k == 0 ? 0.25 : 0.35; float am = k == 0 ? 1.0 : 0.6;
        float u = n * (sa + tw * slr); float id = mod(floor(u), n); float f = fract(u) - 0.5;
        float v = slr * 3.0 + id * 7.31; float vi = floor(v); float vf = fract(v); vf = vf * vf * (3.0 - 2.0 * vf);
        float s = mix(fract(sin(id * 12.9898 + vi * 78.233 + c * 1.85) * 43758.5453), fract(sin(id * 12.9898 + (vi + 1.0) * 78.233 + c * 1.85) * 43758.5453), vf);
        if(k == 0){ e = 0.5 + 0.5 * cos(6.2831853 * u * 3.0 / n + 1.0); e *= e; } float s2 = s * s; s2 = s2 * s2 * 4.0; float px = n * spx / sr;
        float w0 = min(0.006 * am * (0.6 + 1.0 * min(s2, 1.0)) * n / (6.2831853 * sr), 0.22); float w = max(w0, px * (0.0 + tw));
        float q = slr * n * 0.3 + id * 3.7; float dl = (fract(q) - 0.5) * 0.3 / 0.3; float sw = max(0.03, px * 0.25);
        thr += (am * s2 * exp(-f * f / (w * w)) * (w0 / w) * (0.15 + e) + (k == 0 ? 0.1 * e : 0.0) + (fract(sin(floor(q) * 37.7 + id * 91.3 + c) * 43758.5453) > 0.97 ? 6.0 * exp(-(f * f + dl * dl) / (sw * sw)) : 0.0)) * exp(-sr * sr / (0.75 * 0.75));
      }
      fire += uFire.rgb * mix(exp(-uAbsorb * (uFireMore.x * fup)), vec3(1.0), -uFireArms.y) * uFireArms.x * (thr + 2.5 * exp(-dot(sq0, sq0) / (0.06 * 0.06)));
    }
  if(uFireArms.y == 0.0 && fract(uFireArms.z) > 0.35){
    vec2 eq = ((foc - dg * fb) * mat3(modelMatrix)).xy / fRa; float er = length(eq) + 1e-4;
    float ep = 6.2831853 * floor(uFireArms.z) * ((abs(eq.x) + abs(eq.y) > 1e-6 ? atan(eq.y, eq.x) : 0.0) / 6.2831853 + 0.25 * log(er));
    float ee = 1.0 - 0.16 * (0.5 - 0.5 * cos(ep)) - 0.4 * 0.16 * (0.5 + 0.5 * sin(2.0 * ep + 1.0 + 3.0 * eq.x));
    bodyIn *= 1.0 - smoothstep(ee - 0.06, ee, er);
  }
```

### What is built of sheet 49 (Dec 7, 2026, 4:10 to 5:15 AM MT)

- The swirl is the world's: `fire.swirl` in the dress and `FIRE_SWIRL` in `src/world/glass/settings.ts`. This folder holds only each kind's numbers in `KIND_SUNS` and the dress lines that carry them: `look.rayRimThin`, `look.raySide`, `look.ballRimThin`, `look.bubbles`, `fire.coreAt`, `fire.arms`, `fire.swirl`. No shader text here.
- Sunny as built: `tint [1.2, 1.38, 6.5], glow 0.14, bodyShare 0.425, fire { coreReach 0.5, coreLeast 0.1, coreAt [0.007, 0.027, 0], arms none, swirl { amount 16, threads [27, 65], white 0.45, ridge 4, tint [1, 0.97, 0.85] } }`, `look { rim 16, ballRim 20, blur 0.9, skinTimes 4, glint { gain 600, tight 300 }, rayRimThin 0.6, raySide 0.3, ballRimThin 2, bubbles { size 0.4, fill 1, rim 0 } }`. Hot and Smoke as on sheet 49, with the same `coreAt`, no arms and the same bubbles.
- The plates' door: `createPlatesDrawer().warmBuffers(renderer, layout, frame, step)` dresses the frame's plates once at every level of `ROW_COST[layout]` when the step is `'empty'` or not given, and makes nothing at `'fill'` (`tests/family-door.test.ts`).

### Sheet 50: the sparks' light (a look only, spare tree, nothing committed; Dec 7, 4:36 to 4:48 AM MT)

Measured on the close view, frame 600, inside the body: the share of pixels at luminance 245 and over, split by the size of the piece they stand in (grains: small pieces; masses: large ones).

- The picture: 3.49% in all; grains 1.12% in 273 pieces, middle pieces 1.26%, masses 1.11%.
- Ours by `FIRE_SWIRL.sparks.light`: 14 gives 1.20% in all, grains 0.37% in 119 pieces; 24 gives grains 0.54% in 174; 40 gives 0.75%; 80 gives 0.99%; 110 gives 1.09% in 189 (the picture's share).
- At Now's size, outside the knot: light 14 leaves 4 px in 2 pieces on Desktop and none on iPhone; 24 leaves 23 px in 7; 110 leaves 529 px in 71 on Desktop and 294 px in 64 on iPhone, white grains to the eye. Fewer sparks made stronger (`none` 0.94 with light 40): 474 px in 134. A spark dimmed by the square of its size on screen: no gain.
- Ruled 4:52 AM MT: light 14. The grain share, a third of the picture's on the close view, is carried as a difference. A number moving toward the picture while the eye moves away is not a pass.
- On the world's head with the pixel's term out of the threads (5:09 AM MT): close view 1.43% in all, grains 0.39% in 133 pieces; Desktop Now 79 px in 19 pieces, the largest a bunch of threads and not a grain; iPhone Now 2 px.

### Sheet 51: the row's cloud by numbers (a look only, spare tree, nothing committed; Dec 7, 4:50 to 5:08 AM MT)

`rainbow`, frame 600, TODAY's and MON's plates, Desktop and iPhone; fourteen trials of `CLOUD.milk` and `CLOUD.tube` alone.

- The picture's cloud is a dark mauve glass body with a warm-white lip and glints (Desktop TODAY, middle 140 124 130; iPhone 83 67 75). The tree's is a white puff over an empty foot (164 147 156; iPhone 150 134 145).
- Trial N: `milk { softShare 0.95, drawIn 0.9, noise 0.7, cover 0.5, rimSoft 0.25, bright 2.5, thinBright 1.5, shade 1.5 }`, `tube { widthShare 0.05, smallWidthShare 0.05, bandShare 0.35, amount 1.0, smallAmount 1.3 }`. Nearer the picture's levels on Desktop (159 138 144) and an even body, but one flat mauve plate in a thick cold frame: putty, not glass. On iPhone the wrong way round (142 124 133 where the picture's middle is the sea's dark with bright lobe edges). Ruled 5:13 AM MT: not taken as a whole.
- Dropped on the way: the wall at 0.07 of the width (the lobes read as cut-outs); a wider wall for MON alone (the rim vanished); `billow` 0.6 (quilted on iPhone).
- Kept for one more look: the wall as three lines at 0.05 of the width.
- What numbers cannot give: the stepped outer edge of the small solid, MON's pale body round a dark core, the warm-white wall and its glints. These are the glass's.

## How another unit takes it

- A crystal for another kind: `crystalMesh(heightM)` from `geometry.ts` and `crystalDress(heightM)` from `index.ts` by import; the numbers are `CRYSTAL`'s. A second size or look needs a setting added there, not a copy.
- A thermometer for a kind: add one entry to `KIND_THERMOMETERS` naming the kind's row, its liquid's colour, its glass's `blur` and, for clear glass, its own `glass` lines; the stage places the box and gives the level.
- A ball moon elsewhere: `moonBallPieces(code, spanM, scale)` from `index.ts` gives the two pieces with their lights; dress each with `dressOf` and turn the pearl by `towardEye`. A new phase is one entry in `MOON_BALL.turnDeg`.
- A sun for a kind: add one entry to `KIND_SUNS` in `settings.ts` naming the kind's rows and its numbers. `registerFamilyParts` registers every row of every entry; nothing else is written. The stage places the first row's box; the sun is as wide as that box times `widthShare`.
- A small body of the family in another seat's drawer: import the mesh from `src/world/family/geometry.ts` and dress it with `dressOf` from `src/world/family/index.ts`, or with the seat's own options for `dressGlass`. Never a copy of the mesh or of the numbers.
- The plates' place in a frame: `plateAt(plate, frame, count)` and `here(object)` of `src/world/family/index.ts` (the water reads them; `tests/water-plate-top.test.ts` pins what they mean).

## Sheet 52: the row's sun through the seam (Dec 7, 2026, 6:22 AM MT)

- What: the icon's sun (`SUN` in `src/world/family/settings.ts`) takes the glass's `fire.swirl` as the swirling kinds do: `swirl: { amount: 0.12, threads: [27, 65], white: 0.45, ridge: 4, tint: [1, 0.97, 0.85] }`, about the kinds' knot (`SWIRL_AT`, no star). No new shader text, no new program: the swirl is a uniform inside the core's braces.
- Why the amount is small: `amount` is in the fire's own light, and the icon's `glow` is 20 where Sunny's is 0.14 with `amount` 16.
- Tried by eye at 4x on rainbow's Now, FRI, frame 600, Desktop and iPhone: 0.12 a pale gold middle with broad arms in an amber body; 0.5 a white middle with painted streaks.
- At an icon's size a thread finer than about two drawn pixels fades to its mean (the world's limit), so the broad arms and the knot are what reads.
- A kind's sun that names no swirl of its own (Haze, the suns at a cloud's shoulder) is unchanged: `kindSunDress` hands it the icon's old `coreAt` and `arms` and no swirl.
- Still wrong beside the picture: no thick clear shell with a pale lip, the middle paler than the picture's deep gold, grey rays, the seed bubbles as rings.
- The row's cloud, one more look (q1 to q7, nothing kept): the wall at 0.05 of the width is a flat cold ribbon, heavier on the right; `bright`, `thinBright` and `cover` bring the middle to the picture's level but darken the whole body with no bright lobe edges; the masses pushed out to the lobes (`drawIn` 0.95 to 1, `softShare` 0.4 to 0.45) give a row of balls. It waits for the glass.

## Sunny's wall as one hard fine line (sheet 53, Dec 7, 2026, 7:22 AM MT)

- The world's look, ruled yes by the lead at 7:16 AM MT, written here as the family's numbers in Sunny's one entry of `KIND_SUNS`: `wall: { in: 0.94, rise: 0.015, topIn: 0.955, top: 0.6, tint: [1, 0.93, 0.88] }`, `ballRim` 5 to 45, `ballRimThin` 2 to 10.
- What it mends: the wall of 6:32 AM read as a wide matte grey hoop; this one is a fine bright line at the ball's edge, of the rays' own kind (MEASURED by the world: 8 to 11 px wide at half its height on Desktop's close view, the band was 29 to 32 px).
- Still wrong beside the picture: one line where the picture's shell is a thick clear wall with two edges and warm gold glints in it; the line cold white where the picture's is cream and gold; the rays empty cones with white outlines (their middle line is a look, not built).

## Sunny's rays: a line of fire down the middle (sheet 54, Dec 7, 2026, 8:27 AM MT)

- What it is: the glass's `fire.rayLine` (`uFireRayLine`), named by Sunny alone: `rayLine: { amount: 24, thin: 10 }`, with the ray's outline thinner (`rayRimThin` 0.6 to 2) so the body clears to dark glass and the line is seen in it.
- The term: `foc` (the place from the ball's centre) runs along a ray's axis, so the normal's share across that axis as the eye sees it is 0 on the ray's middle and 1 at its outlines; one less it, to the power `thin`, is the line. Its colour: the body's own at the edges, light()'s sun at the middle (the line cubed), both times `amount`. No number of its own in the text; guarded by the amount, so a dress that names none pays nothing.
- What did not work (16 trials, close view, frame 600): by how the glass faces the eye (a cone faces the eye along a band, not a line: a grey metal cone with the sun's colour, one dot at the root with the fire's); the fire's colour alone (a dull orange line); the line in the old thick outline (`rayRimThin` 0.6: a line in a pale grey body).
- Still wrong beside the picture: one smooth even band where the picture's line is broken and sparkling; no bright tip, no lit bulb at the root; the outline thin and cold where the picture's is warm with glints; cream-white at Now's size, not gold.

## The pearl at the small size: the cut's rose, whole (sheets 68 and 69, Dec 8, 2026, 4:21 AM MT)

- The lead's ruling of Dec 8, 2026, 3:41 AM MT: at the ring's and the list's size the full moon read grey and, on the Desktop list, as a phase (its left third dark). The cut (approved Free full-moon) is a rose face, (232, 225, 225) on (8, 14, 34).
- What it is: `MOON_BALL.small` = `{ rgb: [0.45, 0.34, 0.34], radius: 1, amount: 1.25 }`, read by `moonBallPieces` where the scale is 'small' and the code is I37, I38 or I39 (never the Moon screen's ball): the pearl's own colour in place of the moon's light (0.32, 0.312, 0.292), the bell as wide as the pearl (was 0.8), brighter (was 0.85). The bell's place and the gleam's band keep what they had. No new shader text: the glass's `inner` light as it stands.
- MEASURED (kind=full_moon, frame 600, tree e0871326, head 0c36a0e0), by the sheets' own cells (a disc 0.22 of the cell wide): the iPhone ring (199, 199, 197) to (229, 222, 222); the Desktop list's 1 AM row, where the gleam's band stands, (216, 215, 213) to (235, 228, 228). At each ball's own centre: the ring's three plain moons (232, 225, 225), its two under the gleam (236 to 238, 230 to 232); the list's four plain rows (225 to 226, 217 to 218, 217 to 218), its two under the gleam (233, 226, 226). The list's plain rows are 6 to 8 under the cut: the list draws the same dress darker than the ring.
- What did not work (lab, the numbers by a query, never committed): the tan (0.40, 0.30, 0.21) at the old amount (tan); bell 1.4 (the wall lost); blue under green (cream, (229, 223, 217)); the gleam by the brighter bell's amount (the list's face (238, 233, 233) where it stood); the colour alone hardly moves the face once it is this bright, the amount does (1.3: list (236, 230, 230); 1.0: ring (224, 216, 216)). A cloud at this size: round lights read as spots, line lights as bands, negative line lights as veins (kept for the Moon screen's ball), milk and noise as a cool flat.
- It also moves the family's own week row on iPhone (TODAY's plate at night, the small scale): one colour with the ring's moon on the same page. Desktop's and iPad's rows are medium and do not move (iPad's still: the same pixels as the tree's).
- Still wrong beside the cut: no wall (the cut's thick clear rim with a warm glint; ours a flat disc on my plate, a dashed outline on the ring and the list, the small icons' differ); no cloud in the face; a soft pale halo round each ball, which on the Desktop list joins into one pale upright band behind the column; the list's ball an oval with corners.

## The Moon page's ball at the middle of its box (sheet 70, Dec 8, 2026, 10:22 AM MT)

- The lead's ruling of Dec 8, 2026, 9:12 AM MT: the ball stood 11 px low on Desktop and iPad beside the staged outline (the tools' ball box). It took the plate moon's place (`PLACES.I37`, 0.02 of its width down), which is right on a plate and wrong on the screen.
- What it is: `MOON_BALL.screen.places` = `{ moon: [0, 0, 0] }`, read by the drawer for a code with no place of its own (the Moon screen's ball). The plate icons keep theirs. The hover (4.8 px a loop, the kit's) stays.
- MEASURED (frame 0, cut 74422bc2 to head 0b248e0f, my own edge finder: the steepest step on 9 columns about the middle, CSS px of the reference frame), ball minus staged outline: Desktop top 11.3 to 0.8, foot 10.1 to 0.1; iPad top 11.3 to 0.8, foot 10.0 to 0.0; iPhone top 4.8 to 0.8, foot 4.2 to 0.2. Sides within 0.7 px before and after.
- Against the PICTURE's own ball (the lead's ruling of 10:27 AM MT: the picture decides, not the outline; the box's size and place are the stage's, open), ball minus picture, before to after (+ is lower or further right): Desktop top +7.5 to -3.0, foot +3.5 to -6.5, left -8.2, right +6.0; iPad top +14.5 to +4.0, foot +4.0 to -6.0, left -6.5, right +3.5; iPhone top +0.8 to -3.2, foot +2.1 to -1.9, left -0.6 to -0.9, right +0.1 to +0.5. iPhone stands FURTHER from the picture at the top after the mend (0.8 px below before, 3.2 px above after) until the box is mended. Ours 499 wide and 502 tall on Desktop, 502 and 504 on iPad, 220 and 220 on iPhone; the picture's 485 and 505.5, 492 and 513.5, 218 and 218.4: on Desktop and iPad the picture's ball is taller than wide, so no round ball fits its sides and its top and foot at once.
- The sheet was mended on Dec 8, 2026 (the sheet of 10:22 AM MT read the picture's ball on iPhone wrongly: top -3.0 to -7.0, left -5.4, right +3.6; the picture's edge there is the kit's 86..304 by 370..589). Every number of this sheet is my own finder's (the outer edge on the middle row and column) and is unproven until the tools read it again.
- Still wrong beside approved 08: the ball 14 px wider than the picture's on Desktop and 10 px on iPad (499 against 485, 502 against 492: the staged width, not this mend's); the picture's own box stands 4 to 7 px lower than the staged outline at its foot, so the ball is now above the picture's foot where it was below it; the top line cold blue-grey (100, 132, 155) where the picture's is pale and neutral (198, 193, 200); the left rim a clipped white band (255, 255, 244) where the picture's is a broken warm peach line (244, 214, 192); a flat dark disc where the picture is clear glass; grey squares for the glass stars, seen through the ball turned about its middle (right of it and above, staged left and below).

## The week row's cloud wall, the icon's size and its stand (sheets 73 to 76, Dec 8, 2026, 3:40 PM MT)

- The lead's rulings of Dec 8, 2026, 2:56, 2:58, 3:27 and 3:34 PM MT. Looks: `seventy-first-...` (Desktop TODAY to SUN) and `seventy-second-...` (iPhone), each the picture, the tree c3497621 at frame 600, the head 36c77518 at frames 600 and 240, at 1 to 1.
- THE WALL (sheet 73's cell U4, 27 lab grabs): `CLOUD.rim` 90 to 50, `rimThin` 10 to 4, `glint` 120, 60 to 10, 8; `CLOUD.tube` `widthShare` 0.032 to 0.045, `sideLean` 0.3 to 0, `footShare` 0.6 to 0.1, `amount` 0.6 to 1.5, `wideShare` 0.02 to 0.04, `bandShare` 0.45 to 0.1; the cream by the glass's three settings through the dress (`CLOUD.wall`: `rimTint` (1, 0.86, 0.7), `rimFacing` 0.4 with a floor of 0.6, `rimFar` the same cream, whole). No shader text. The storm's dark cloud keeps its width (`tube.smokeWidthShare` 0.032). I09's clear cloud keeps the wall it was fitted with (`NIGHT_CLOUD.wall`), not drawn with the new one.
- MEASURED by the tools' ruler (`node tools/week-wall.mjs`, frame 600, left | right px; picture, tree, head): Desktop TODAY 10 | 10, 6 | 9, 10 | 11; MON 5 | 6, 7 | 7, 8 | 5; TUE 10 | 10, 6 | 7, 10 | 10. iPad TODAY 6 | 8, 5 | 7, 7 | 8; TUE 9 | 7, 4 | 6, 8 | 7. iPhone TODAY 5 | 6, 2 | 4, 3 | 3.
- What did not work (lab): `tube.sunShare` 2.5 and 5 for the dim right wall (the right did not move, the left burnt); the body's try (U5); lines alone without the width.
- THE SIZE: the drawn span is the staged box's side under a plate too (index.ts, the drawer and the lights), so iPad's icon is 0.64 of its plate; `SUN.aloneShare` 1.08 to 1.145 (Desktop's ball to the picture's 110 px by the tools' hand measure).
- THE STAND: `ICON.gapShares` by layout, Desktop 0.065, iPad 0.075, iPhone 0.05 (it was 0.035 on every layout); the rain cloud's place 0.16 to 0.18 of the span (`PLACES` I12, I11, I13, I17). The sun's middle against the picture's (the tools' hand measure of the tree less the lift between our own stills; + low): Desktop FRI -1.0, SUN +1.8; iPad SUN +0.1; iPhone FRI +0.1, SUN +0.7. Desktop's clouds, top and foot by my ruler: TODAY -1, 0; TUE 0, +1.
- Still wrong beside the picture: the cloud is a cream outline drawn round a matte mauve card, not clear glass with sparks and a gloss; its right wall is our dimmest (151 138 128 for 220 200 191); on iPad the smaller box leaves the clouds narrower than the picture's (135 and 141 px for 148 and 150 by the ruler) while the suns' balls are still wide; the suns are opaque marbled orange balls with bronze blades; the sun behind a cloud is far smaller than the picture's; iPhone's wall is 3 | 3 px for 5 | 6.

## I03 on the row, the icon 0.68 of its plate again, 14 rays, the core's breath (sheet 78, Dec 8, 2026, 5:16 PM MT)

- The lead's rulings of Dec 8, 2026, 3:51 PM (way (i)), 3:59 PM (14 rays by numbers; the breath behind a red line) and 4:18 PM MT (I03 stood high). Look: `seventy-third-...` (Desktop SAT and WED, iPad TODAY, SAT and TUE; the picture, the head 3d2f69dd, the tree, frame 600, 1 to 1).
- I03: `PLACES.I03` cloud -0.07 to -0.155 of the span, sun 0.1 to 0.015 and 0.17 to 0.165; `SUN.behindShare` 0.76 to 0.875. Fitted on a 20 px grid in the still's px over the picture and ours (three lab grabs, 2, 3 and 2 draws): the cloud's top, foot and ends, the ball's top and right edge. The ruling's "about 0.045" left SAT's cloud top 14 px over the picture's.
- MEASURED by the tools' ruler (`node tools/week-wall.mjs`, across frame 240, height frame 600), the 27 widest rows' first, picture | head | tree: Desktop SAT 1216 | 1200 | 1218, WED 1202 | 1177 | 1191. WED and SAT differ in the picture by 14 rows and in ours by 27: our hover wave, not the place.
- WAY (i): under a plate the span is `ICON.spanShare` (0.68) of the plate on every layout; I01 alone is `SUN.aloneTimes[layout]` of it about its own middle (iPad 0.87: the ball the picture's 80 px; pinned 78 to 82 in the test); `ICON.gapShares.ipad` 0.075 to 0.055, which keeps each icon's middle. MEASURED by the ruler, picture | head | tree: iPad TODAY's body 148 | 141 | 150 px, TUE's 150 | 135 | 150; TUE's rows 1322 | - | 1324.
- 14 RAYS: `SUN.rays` 14, `SUN.kindRays` 12. The kinds' suns keep their 12 and their mesh. The icon's 14 cost the 12's triangles (1,680 at medium: three side rings a ray for four; small: none).
- THE BREATH: `SUN.breath` 0.04, by `fireLight` on Sunny's hero alone. Not seen in a still; pinned by `tests/family-core-breath.test.ts`.
- Still wrong beside the picture: the sun is an opaque marbled orange ball with dark blade rays where the picture's is clear amber with a bright inner ring and pale cones; the cloud hides the sun where the picture's shows it through its glass; the cloud is a cream line round a matte card; WED stands 11 rows over the picture's; iPad's TODAY stands 14 rows over the picture's (TUE 2 under): the hover's wave; iPad's drops are smaller and nearer the cloud than the picture's.

## The sun's shape: the ball 0.30 of its width, the rays shorter and plumper (sheet 79, Dec 8, 2026, 6:45 PM MT)

- The lead's yes of Dec 8, 2026, 6:31 PM MT to draw a2 of the lab cell of 6:27 PM (the row's sun at 3x beside approved Desktop 01 Now's FRI and SAT, two grabs of four draws): shape alone, no text, the swirl and the fire as they stood. Look: `seventy-fourth-...` (Desktop FRI, SAT and WED, iPad FRI and SAT; the picture, the head a0ea91b2, the tree, frame 600, 1 to 1). The sixty-sixth look is given up for it (eight kept).
- `SUN.ballShare` 0.27 to 0.30, `rayFromShare` 0.268 to 0.305, `rayFootShare.medium` 0.05 to 0.052, `rayTipShare` 0.25 to 0.4; `aloneShare` 1.145 to 1.03 and `behindShare` 0.875 to 0.79 (both times 0.27 / 0.30: the ball's size on the screen stays). The rays reach 1.67 ball radii from the middle where they reached 1.85; the picture's about 1.5. The kinds' suns name their own shapes and do not move; a sun behind a pair's or a trio's cloud keeps its width, so its ball is 0.30 / 0.27 as large.
- Tried and left: the rays rooted inside the ball (`rayFromShare` 0.285): a ray's foot stands before the ball's limb as a dark notch at rest. The ball through the dress (the amber body smaller in a clear shell, 0.5 and 0.42; `fire.wall` at 0.84 and 0.8): a cream ring round a flat gold disc, one yellow edge and no band. The ball's look is the glass's text (the wall's round three, the world's).
- MEASURED by the tools' ruler (across frame 240, height frame 600), picture | head | tree, the rows as before: Desktop SAT 1216 | 1218 | 1218, WED 1202 | 1191 | 1191, TODAY 1157 | 1146 | 1146, TUE 1156 | 1154 | 1154; iPad TODAY 1327 | 1313 | 1313, TUE 1322 | 1324 | 1324. The sun's shape moves no cloud.
- Still wrong beside the picture: the ball is an opaque marbled orange where the picture's is clear glass with two edges, a dark top and a hot core low right; the rays are grey blades with white wire edges for clear clubs; the cloud hides the sun and is a cream line round a matte card; WED stands 11 rows over the picture's; the hover's wave.

## The row's small sun keeps its longer rays; a row sun's fire comes with its glass (Dec 8, 2026, 8:36 PM MT)

- The lead's rulings of Dec 8, 2026, 7:31 PM, 7:52 PM, 8:18 PM and 8:29 PM MT. The ruler is kept: `python3 lab/family/rays.py 16 approved <still's name, @ for the layout>` (the ball: a circle through the amber's edge; the tips: the median of 12 tops on the picture, 14 on ours). FRI at frame 600, ball | tips in px: the picture Desktop 57.0 | 90.6, iPad 41.5 | 67.8, iPhone 31.0 | 53.5; b2ada391 54.5 | 87.2, 42.0 | 63.7, 30.0 | 47.8. iPhone's row alone is drawn at the word `small`, and its rays stood 5.7 px short.
- `SUN.rowSmall = { rayToShare: 0.556 }`: the icons' drawer hands it to a small icon with a plate under it and to no other (`iconPieces`' optional last argument). iPhone FRI then reads 29.5 | 53.7, SUN 30.0 | 53.5 (the picture's 31.0 | 52.4). Look: `seventy-fifth-...` (iPhone FRI, SAT, SUN, WED; the picture, b2ada391, the head; 1 to 1 and 2x).
- Tried and left: the longer reach by the size's word (`rayToShare: { medium, small }`). It reached the small icons' seat's hour ring (picture's tips 50.0 px on iPhone 01, 56.7 before, 62.5 with it) and /week's pillars on iPhone 03, where FRI (47 px, small) grew to 72.6 beside SUN's 67.7 (48.05 px, medium): two suns of two shapes on one page, both away from their pictures.
- Mended with it: b2ada391 raised `ballShare` and lowered only `aloneShare` and `behindShare`, so the suns behind a cloud that carry their own share (I02, I04, I14, I18) stood a ninth larger. Their shares are times 0.9 (0.684, 0.468, 0.468, 0.477): each ball is a0ea91b2's again.
- The fire: the level told to a row sun's glass is times the glass's share of its arrival (`glassHere`), as `sunLights` already gives a forming sun's light. Look: `seventy-sixth-...`, made on the close view's address (`diag=closeup&closeup=<share>`, Desktop, frame 600, nine shares 0.26 to 0.10), before 33c3e334 and after 0a840a1e; the film's own frames 5840 to 5897 on the app's page show the row whole. The brightest 21 px box's largest step between neighbouring shares: FRI 78 to 55, SAT 79 to 54. At rest the factor is 1.
- The sixty-seventh and sixty-eighth looks are given up for these two (eight kept).
- Still wrong beside the picture: every sun is a matte orange ball with a cream lamp at its middle where the picture's is clear dark amber with its bright zone low and right; 14 pale pointed cones for 12 clear clubs; iPhone's sun behind a cloud (SAT, WED) has a ball of 32.5 px for the picture's 27.5 and stands further out from behind the cloud; the plates are blue-grey discs with a white line for clear glass with gold glints; iPad's rays are 4 px short (63.7 for 67.8); on the arrival the step from share 0.18 to 0.16 is still 55 levels (the glass's own arrival, the world's road B).
