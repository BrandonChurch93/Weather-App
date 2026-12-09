# The world's recipe: the large glass cloud, the bolt, the size key

Written Dec 6, 2026, 3:55 PM MT by the world's seat, for "Look lock". Each line says MEASURED (a number I took, and how), STATED (read from the code or kept from an earlier gated report, not taken again today) or UNKNOWN.

## 1. The large glass cloud (part `glass`, object `glass` or `glass-cloud`)

What makes it (STATED, from the code):
- Form: `fitLobes(lobes, k, widthM, lowM)` then `buildCloudGeometry(lobes, k, detail)` in `src/world/glass/shape.ts`. One smooth union of spheres; `GLASS.smoothK` (0.03) is how far two lobes melt into one crease. Moving it moves the vapour's mass and the rain's underside: tell both seats first.
- Dress: `dressGlass(renderer, mesh, opts)` in `src/world/glass/dress.ts` makes three materials per body: `glass-back` (the far face, kept for the eye's pass), `glass` (the eye's pass), `mirror` (the image in the sea). The shader text is `glassFrag(...)` in `src/world/glass/shaders.ts`; the shell branch is the world's, the SOLID branch is the family's.
- Light: every bright line comes from the one sun or moon of `light()` (D63) plus the small lights of `src/world/light/near.ts` (`NEAR.count` 10). Nothing stays lit when `light()` is dark.
- The settings that matter, all in `src/world/glass/settings.ts`: `ior` 1.52; `wallM` and `wallShare` (the wall's thickness, which sets how wide the bright rim reads); `absorbPerM` (the tint on a long path); `sunCore` (the sun's hot core through the glass: `gain`, `halfDeg`); `fold` (the lines in the creases between lobes; `fold.own.gain` is 0 by ruling, the code is kept); `innerRim` (the second, inner line of each lobe: which lobes, `widthM`, `peak`); `wallLens`, `wallPool`, `wallTurn` (how the wall bends and pools what is behind it); `GLASS_GROW_PX` 1 (the outline grown by one pixel so the edge is covered).
- Order of the passes in `src/world/pipeline.ts` `drawPart`: far faces, the picture behind, the vapour's half march, the eye's pass, bloom (`src/world/light/bloom.ts`), grade and post (`post.ts`). The bow stays behind the glass.

Tried and failed (STATED, from earlier reports and rulings):
- Filling the dome's top with light: ruled out ("Do not fill it").
- A crease line of the glass's own (`fold.own`): read as drawn-on lines; gain 0.
- A veil of light over the whole body: forbidden, held by `tests/no-veil.test.ts`.
- Commit `8de09e50`: never used again.

Cost: UNKNOWN in milliseconds per kind (not taken since the size key). MEASURED today: the frame `rainbow` 600 Desktop close-up is the same to the bit with and without the size key (md5 `a5a062f1` both).

## 2. The size key (how another unit takes the cloud)

- A scene claims the cloud by one line in `src/scenes/<kind>/index.ts`: part `'glass'` with object `'glass-cloud'`. The object's box in the layout gives the place and the width.
- `src/world/glass/size.ts`: `sculptureSize(glass, builtWidthM)` is `box[0]` over the built width. The cloud is not rebuilt: the camera is moved about the cloud's low point (`sizeCamera`), so the built body is seen at the kind's size, and the small lights and the flash's body follow (`sizeNear`, `toFrame`). No shader line changes. At the built width nothing changes.
- Width only: the height keeps the built proportion. The rain's births still read the built underside.
- For many small clouds in one frame (the Map's, the tower) do not claim the part: import `fitLobes`, `buildCloudGeometry`, `dressGlass` and draw each body with its own model matrix, as `src/world/family/geometry.ts` does.
- Tried and failed: none yet. UNKNOWN: two glass clouds in one frame (`cloudy-back-cloud` waits on it); iPad and iPhone not looked at with the key.

## 3. The bolt (part `thunderstorm-bolt`, `src/world/light/bolt.ts`)

What makes it (STATED from the code; widths MEASURED today):
- Path: `boltLines(seed, startBars, top, foot)`: the channel by midpoint splits (`splits` 6, `sway`, `rough`), then 5 to 8 forks (`forks`), 1 or 2 large (`largeLength` up to about a third of the channel), each leaning 30 to 50 degrees (`leanDeg`). A fork keeps `min(forkClear.most x channel, forkClear.rise x its run)` from the channel and crosses no earlier fork (it turns to the other side, or ends `forkShort` pieces short).
- Look: a ribbon that faces the camera, added light, core and sheath in one fragment: `corePx` 1.3 (core), `glowPx` 60 with `glowShare` 0.6 and `glowTail` 30 (the violet sheath), `vary` (the core's brightness along the run, with knots). Colours `core` and `glow` are divided by the hour's exposure.
- Light: `channelLights(...)` enters the channel in `light()` beside the heart's and the foot's (`lightning.ts`), so the glass, rain and sea take it with distance.
- The mirror's pass draws a wider, brighter image (`BOLT.image`; `footGain` 5, `footWide` 1, `footTall` 8, `bow` 3.7: the water's ask).
- For a caller (the storm tower): `const bolt = createBolt();` each frame `bolt.set({ seed, startBars, top: [x, y, z], foot: [x, y, z], share, grown, exposure, widthPx, heightPx })` or `bolt.set(null)`; while `bolt.lit`, `bolt.mirrored(false); renderer.render(bolt.scene, camera)` in the front pass (and `mirrored(true)` in a mirror's). `share` is `boltShare(strokes, sinceS)` times the hour's share, `grown` is `boltGrown(sinceS)`. The lights are separate: `channelLights(seed, startBars, top, foot, share, grown)` gives the places to push into the frame's near lights. `top` and `foot` may be any two points, so a bolt inside a column hands the column's top and base.

MEASURED today (px at 0.9, 0.75, 0.6, 0.45 of each row's peak, medians over 150 rows of the channel, Desktop close-up frame 1321, `/tmp/port/farl/core.py`): the picture 4 7 21 43; the head before 4 10 19 31; this head 3 6 18 31.

Tried and failed (MEASURED or STATED):
- A fixed clear distance from the first tenth of a fork (`forkClear { from, away }`): can only be met by a level jog at the root. Replaced by the rule that rises with the run.
- `corePx` 2.2 with `glowShare` 0.85: the shoulder beside the core was 10 px wide against the picture's 7, read as a heavy white line.
- A crown at the root: off by `BOLT.crown.drawn` until the vapour's burst stands.
- Forks under a pixel (`forkWide` [0.6, 0.4]): a fork's core was dimmed by its own width and the forks read faint. Now [0.85, 0.7] with `fineShare` 0.9, `largeShare` 1, and the light along a fork falls late (`forkFade` 2.5, was a straight fall). The lead's eye, 5:04 PM MT: now heavy and straight where the picture's are fine crinkled threads with twigs: the next mend is the fork's own roughness and twigs, not more width.
- A fork's knee (`forkKnee { at, keep }`: it leaves at its lean for `at` of its run, then falls on at `keep` of the lean): 0.4 / 0.4 hugged the channel like a frayed rope; 0.6 / 0.75 stands.
- The forks' sides by chance: two close parallel forks on one side. Now neighbours along the channel leave to opposite sides in turn.
- A smooth dome of spray at the foot: ruled out; the burst of short strokes is not built.

The light inside the cloud (`src/world/light/lightning.ts`; the vapour shows it by its own share, `VAPOUR_NEAR`): `LIGHTNING.rgb` [0.116, 0.084, 0.145] and `LIGHTNING.heart.at` [-0.02, -0.18, 0]. MEASURED on the close view's strike: with [0.105, 0.0875, 0.14] and -0.1 the lit vapour 80 to 130 px from the heart stood at 107, 103, 125 and the heart 0.60 of the glass's height under its top; now 134, 125, 149 and 0.68 (the picture 151, 140, 171 and 0.675). The colour is set redder and less green than the picture's own shares because the vapour that shows it is blue grey.

Cost: UNKNOWN (one ribbon and one quad, added blend; not timed).

## 4. The cap of snow (part `snow-cap`, `src/world/glass/cap.ts`)

What makes it (STATED from the code):
- `capMesh(positions, normals, radius, seed)` takes the cloud's own mesh (the pipeline's `cloud.geometry`: three points a face) and keeps the faces with snow on a corner. The depth at a point is `CAP.deepM` x smoothstep(`CAP.tilt`, the normal's y) x a seeded field of lumps (`grain`, `lumpM`). Each kept face is laid twice: out by the depth, and turned round `underM` inside the glass; where the depth is nothing the two meet, so the body is closed.
- It is dressed once by `dressGlass(renderer, mesh, { body: 'solid', grade: 'light', milk: { one mass that holds the whole body } })`, as the snow's flakes are, and drawn after the cloud in `mirror`, `glass-back` and `glass` with the cloud's own matrix scaled about its low point by the kind's size (`sized.share`, `sized.low`). No shader, lamp or colour of its own.

Tried (MEASURED by eye, Desktop frame 240 beside approved Snow):
- `tilt` [0.62, 0.93], `deepM` 0.012: thick pale domes over the top quarter of every lobe, read as paint.
- `tilt` [0.84, 0.985], `deepM` 0.007, and [0.86, 0.94], 0.009: thin slivers, nearly gone.
- `tilt` [0.72, 0.96], `deepM` 0.011: slabs with a saw edge (the mesh's faces show where the depth ends).
- Stands: `tilt` [0.78, 0.95], `deepM` 0.009, `cover` 0.9, lumps 8 mm across. Plain patches; no grain, not white (it takes the kind's deep blue light).
- The mass's cover does not follow the body's thickness (one large mass holds it all): a soft thin edge needs another way.

Cost: UNKNOWN, not timed apart (one more small body through the dress in three passes, on Snow only).

## 5. A body behind the cloud (the pipeline's glass pass)

Why: every glass reads ONE picture of what is behind it (`rtBehind`, made before the glass pass). A body of the glass pass that stands behind the cloud (the sun of partly cloudy and of showers) was not in that picture, and the cloud's depth hid it: the cloud covered the sun as a solid would.

What stands (STATED from `src/world/pipeline.ts`, MEASURED by the stills below):
- A drawer of the glass pass is "behind" when it is no stand-in, is not the cloud or its cap, has an object, and EVERY object of it stands `GLASS.behindShare` (0.1) of the frame's glass's width, or more, behind the glass's own middle.
- Such drawers are drawn first into the scene; the scene is copied into `rtBehind` (one copy of the frame); then the rest of the pass. With no such drawer nothing is copied and the pass keeps its one order: those kinds are equal by bytes to the tree before.
- Cost, MEASURED on software drawing, alternated pairs, `partly_cloudy`, frames 241 to 244: Desktop 10.80 s a frame without, 10.82 with; iPhone 7.37 without, 7.52 with. On a device: UNKNOWN.

What it lacks: the cloud's vapour and its milky wall still cover most of the sun's covered part (the picture's sun is large and seen through clear glass); the sea's image of the sun is still hidden by the cloud's image (the mirror pass has no such step); a body that stands partly behind and partly in front counts as in front.

## 6. A shell that forms (`dressGlass`, `arrival` on a shell)

A dress of `body: 'shell'` that names `arrival` is compiled with the large cloud's own forming (`uArrival`, `ARRIVAL_OUT` in `shaders.ts`): no second text. `dress.arrival(glass, vapour, opacity)` sets it; a shell has no vapour of its own, so `vapour` is not read and the body forms as clearing glass alone, from where it faces the eye out to its outline, by `arrival.spread` (left out: `GLASS.arrival.spread`). While forming it blends by its cover in the glass pass and in the sea's image. No built body names it yet (the stage's rod is a solid and forms by the small solid's text).

## 7. The second cloud of Cloudy (part `cloudy-back-cloud`, `src/world/glass/back.ts`)

What makes it (STATED from the code): the large cloud's own mesh (`backMesh`), dressed once by `dressGlass(renderer, mesh, backDress(height, middle))`: a solid body at the light grade, `blur` 1, with three slate masses by formula inside (`BACK.masses`, shares of the body's height). It is drawn in `mirror`, `glass-back` and `glass` at each object's place, as wide as the object's box. It stands behind the sculpture by section 5's rule, so the pass draws it before the cloud. No shader, lamp or colour of its own.

Tried (MEASURED by eye, Desktop frame 240 beside approved Cloudy):
- `fill` [4, 26, 0], `bright` 0.45, `sun` 0.2: a pale blue body, lighter than the front cloud.
- `fill` [1, 7, 0], `bright` 0.4, `sun` 0.1: a slate blue body.
- `fill` [0.3, 5, 0], `bright` 0.3, `sun` 0.1: a slate body in a pale skin, each lobe a soft dark ball; its darkest 90 115 136 against the picture's 27 42 55 (MEASURED).
- `bright` 0.1: darkest 59 81 102. `fill` [1.5, 2, 0] at the same `bright`: 58 76 93, less blue, so the fill's shares stand.
- Stands: `fill` [0.3, 5, 0], `bright` 0.05, `sun` 0.1: the slate between the picture's lit level (53 77 97) and its darkest. The pale skin round each ball is untouched by these numbers: it is the body's own soft light, and the next look's work (clear glass with a ragged mass).

What it lacks: the picture's clear glass with a ragged dark mass inside (ours is filled to the skin: the mass's cover follows the body's thickness, the `noise` shows no ragged edge at this size); the front cloud's wall lines; hover and turn. Cost: UNKNOWN, not timed apart.

## 8. The Storm tower's strike in light() (Dec 6, 2026, the lead's order of 7:08 PM MT)

What makes it (STATED from the code): `towerLights` in `src/world/pipeline.ts` reads the tower's boxes as the frame stages them (the stage's `towerPieces`, by import) and hands a body to `strikeLights` in `src/world/light/bolt.ts`: the anvil is the cloud the heart stands in, the column's under side is the level the channel ends on, the first object's place is the axis. `strikeLights` is the Now cloud's own `lightningLights` and `channelLights` with the flash's seeded place left out, so the heart, the foot and the channel's two places stand on the axis. They enter the group `lightning` of the stated order with the Now cloud's.

What it changed in the picture (MEASURED, Storm page with `kind=thunderstorm` in the query, Desktop, frame 1321): 399 pixels of 4,460,544, on the slab's lines beside the tower. The tower's glass and its cloud by formula do not read light()'s small lights; the lights are there for the vapour's own body in the tower.

What was tried and refused (the lead's ruling of 7:38 PM MT): the Now strike's one ball replaced by two or three small lights down the bolt's root inside the cloud. The white heart was lost and the light lay on the cloud's floor; on iPad and iPhone one or two of the week's suns lost their places for the stroke's length. The strike's light stays one ball at the heart.

## 9. The lit line of a body's rim (`rimLit` on a dress, Dec 6, 2026, the lead's ruling A of 8:55 PM MT)

What makes it (STATED from the code): one option on `GlassDressOptions`, `rimLit`, a share from 0 to 1, 0 where a dress names none. `rimLitOf(share)` in `src/world/glass/dress.ts` turns it into the four numbers of `uRimLit` from `GLASS.rimLit` (`from`, `to`: how far the rim must face the light before the band begins and where it is full; `wide`: how much broader the line is drawn there; the share last). The shader's three lines stand in the common tail of the glass in `src/world/glass/shaders.ts`: the rim's facing to the frame's one light (`Lt.sunDir`, so the sun by day and the moon by night), the line widened by `wide` on that side, and the lines brightened by `GLASS.rimLit.gain` there. The light is `light()`'s one sun or moon; where it is dark the band is dark (D63).

What it costs (MEASURED, Clear Night, frames 240 to 244, five frames less one over four, each order once, a machine that draws in software so for comparing only): with every dress at share 1 against the tree without it, Desktop 6.95 s a frame against 6.95, iPad 6.47 against 6.41 (+1.0%), iPhone 5.05 against 5.19 (-2.8%); one build's two runs differ by up to 7% on that machine, so no difference is shown. With the share at 0 the frame is equal by bytes on the three sizes.

What the eye finds at share 1 (the sheet `rimlit-crescents-and-day-bodies-desktop-head-beside-share-1.jpg`): the sculpture's crescent takes the broad white band on its left limb as the picture has it; the list's crescent and the ring's moon go pale over their whole lit half, too much at their size; by day the sun's ring gains a white swell at its top and a plate burns out to white. So the share is named by body, and a plate names none. The share and the tint by body are the small icons' to set.

## 10. Made behind the preloader (the door `warmBuffers`, fault 152)

The door (STATED from the code, `src/world/index.ts`): a drawer may carry `warmBuffers(renderer)`, which makes its buffers without drawing a pixel. The world's own `warmBuffers()` calls ONE part's a call and answers how many are left, so a preloader can hold it in its slices; with nothing left it does nothing. `info()` reads `warmed` and `warmLeft`.

Fault 152 (MEASURED by a count at the WebGL calls on the live page, Desktop): a page opened on the Map made 19 targets' textures and 2 depth buffers where Now made 21 and 4. The two were the vapour's half-size pair (`rtVapourHalf`, `rtVapourKey`, 1408 by 792 with a depth buffer each), made by the first frame that drew a cloud's vapour. The pipeline now makes them when it is made and again at a change of size (`renderer.initRenderTarget`), and sends the vapour's two seeded textures to the card then (`renderer.initTexture`). After it the Map alone and Now read the same list on Desktop and iPhone: 7 textures, 21 targets, 4 depth buffers, 198.9 MB and 73.6 MB.

The door's second seam (STATED from the code; the lead's orders of Dec 6, 2026, 9:38 and 9:58 PM MT): the door hands the size in hand, `warmBuffers(renderer, layout)`, and a part's door may answer `true` for "more", so the same part is met again on the next call and a long making goes in slices. The world's `warmBuffers(layout?)` takes the layout named, else the last drawn frame's, else the one nearest the canvas's shape; a new layout leaves every part again. `info()` reads `warmLayout` and `warmReady`: a 0 means "nothing left" only where `warmReady` is true (a frame was drawn, so the pipeline of that size stands).

The dress's door (`GlassDress.warmBuffers()` in `src/world/glass/dress.ts`): one material a call (mirror, glass-back, glass, then the ring's where the dress has one), drawn with a draw range of nothing, so its program and its geometry's buffers are made and no pixel changes. Where no pipeline stands yet it does nothing and answers "more". MEASURED on Cloudy, Desktop, on the back cloud's dress (a trial build, not kept): three calls made 3 programs and 4 buffers and the dress's draws after made none; without the door the first mirror draw made 1 program and 4 buffers and the glass draw 1 program; frame 240 the same by its hash either way.

## 11. The size of a pass's picture (`passSizePx`), and the stand-in drawer's kept materials (fault 161)

`passSizePx(pass, of, config)` in `src/world/pipeline.ts` (the lead's order of Dec 6, 2026, 10:57 PM MT, on the vapour's ask): a pure function, `pass` is `'behind'` (the frame's own size: the scene behind the glass, the over pass, the front and the back) or `'mirror'`, `of` is `{ layout, level, capture, width, height, pixelRatio }`. Behind is the size times `passRatio(of, config)` (the page's pixel ratio, held to the level's `pixelRatioCap` of `config.tiers.budgets` unless the frame is a capture), rounded, least `PASS_LEAST_PX` (2); mirror is that times `WATER.mirrorScale[layout]`, rounded, same least. The pipeline sizes its own targets by it when it is made and in `resize`, so a door behind the preloader that asks it gets the pipeline's number. A drawer's own share (the vapour's `VAPOUR.halfSize[layout]`, rounded up) is applied by that drawer to the answer. `tests/world-pass-size.test.ts` holds the numbers on the three layouts and three levels, and that the pipeline's text sizes by nothing else.

Fault 161 (the lead's order of the same hour): the stand-in drawer (`createStandInDrawer`, `src/world/standin/index.ts`) made two `LineBasicMaterial` at every draw and freed them at the draw's end, and a `material.clone()` for every body that faded, was dimmed by a night's light or took a strike's light; a line material made new is a program linked new, since the renderer drops a program with its last material. The mend: the drawer keeps its materials in three rows (`kept.clearLines`, `kept.solidLines`, `kept.faces` by the set's own material) and SETS them at each draw; a row grows only where a frame needs more than any before it; the rows are freed in the drawer's `dispose()`. The colour's operations stand in their old order, so no pixel moves. MEASURED (a count at the WebGL calls on the live page, `kind=tornado`, iPhone at `low`, 60 live frames after the first four): before, 60 programs made and 60 freed, all by the stand-ins; after, 0 made and 0 freed. Five stills are equal by bytes before and after (Tornado Desktop 240 and iPhone 30, Clear Night Desktop 240, the strike's still 1321, Cold iPad 240). `tests/standin-kept-materials.test.ts` holds it without a browser.

## 12. The bow on a screen change into Now and out of it (fault 168), and each owner's count (`byPart`)

The rule (STATED from the code, `bowShootAt` in `src/motion/events.ts`, changed under the lead's grant of Dec 6, 2026, 11:44 PM MT and his word of Dec 7, 12:24 AM MT): a screen change names its two screens in its spec (`screenMove`, kept by `reducedMove`). Into Now with `rainbow` there, the move brings the bow though the kind is `rainbow` at both ends: the event `bow.shoot` waits from the move's start (no bow) and launches 2 beats before the move's end, as in every move of 4 beats or more (kit/spec/MOTION.md, the ruling after 9.7). Out of Now the event is `leaving` (one optional mark on `RunningEvent` and on `WorldEvent`): its share runs over the move's first 2 beats and is held whole to the move's end. Search lies over Now and is no screen change: the bow stays.

What the bow shows for it (`bowRun` in `src/world/light/bow.ts`): a waiting event, no bow; a leaving one, the lit length `settle(1 - share)` from the edge of the glass, the run's own curve turned round in time, with no head and at the resting brightness, and no bow once the share is whole. In the shader the band opens from white-gold into its colours only behind a head (`uBowState.z > 0`), so a bow that thins keeps its colours to its end; with a head the text draws what it drew.

What it does not reach (UNKNOWN, not drawn): a kind change away from `rainbow` (the keeper's test holds it at no event, and the bow goes with the kind at the move's half); a screen change out of Now under reduced motion (no event: the bow goes with the screen's fade).

The look (`bow-on-a-screen-change-desktop-map-to-now-above-now-to-map-below-tree-mine.jpg`): Desktop, the same box of the page in every cell (0.20 to 0.68 of its width, 0.22 to 1 of its height), the tree above and this head below, Map to Now round the launch at beat 2 and Now to Map over its first 2 beats.

How to draw it: `lab/glass/arrival-strip.mjs` draws a kind change; for the screens, `window.drawn.setMove({ from: '/map?kind=rainbow&size=desktop', to: '/now?kind=rainbow&size=desktop', startedAtBars: 3 }, null, bars)` in a capture page, the launch at bar 3.5, an eighth of a beat is 1/32 of a bar.

Each owner's count (`info().byPart` of the pipeline, read by `node lab/glass/owners.mjs sizes=iphone q=kind=rainbow level=low` on a built tree): triangles and draw calls of each drawer's draws in the last frame, by its part, read from the renderer's own counter round each draw; the stand-ins are one row; what is left of the frame's total is the frame's own passes.

## 13. A step of level keeps the pipeline (`relevel`, faults 149 and 163), and the cloud's meshes by level and by draw

The rule (STATED from the code, `src/world/pipeline.ts`): `createFramePipeline` makes a pipeline for a layout and for capture or page, and for nothing else; at every frame it calls `relevel(level, pixelRatio)` and then `resize`. `relevel` sets again on what stands what a level names: the pixel ratio in force (the frame's own ratio is already capped by the level), with it the sized targets' storage (through `resize`, by `sizeStale`), the cloud's meshes, the count of the fall in use with its three scenes of runs and the list of drops of that count's own length (a drop's birth is its place in its list over the list's length, so a count read off a longer list draws other drops than a page begun at that level: MEASURED 94,307 device px over 8 on iPhone at `low` before the lists were kept one a length), the vapour's steps. It makes no program, no mesh, no texture and no target. A capture has one level and keeps it.

What a page holds from the start for it (MEASURED on iPhone by `info().heldBytes`, Dec 7): the cloud's mesh at every rung its layout names (3,402,000 B, 1,720,320 B and 813,120 B for 40,500, 20,480 and 9,680 triangles) and the fall's runs at both counts (4,362,560 B at 22,422 slots in use: 136,330 marks of 32 B in three sets, the drops, the mirrored drops and the crowns, over the whole pool of the heaviest rain; 2,178,816 B at 11,211). It also keeps one list of drops a list length its levels name (two on iPhone and iPad, one on Desktop); a list of 20,384 with its pool is 2,609,152 B of number arrays and takes about 100 to 110 ms to make in node on the build machine (MEASURED there; UNKNOWN on a phone). The coarser meshes and every run are drawn once behind the pipeline's making into the rings' stamp, which is cleared after, so the card holds them before a frame is seen.

The cloud's meshes (`GLASS.meshRungs`, `GLASS.meshBy` in `src/world/glass/settings.ts`): the cloud is drawn five times a frame (the mirror, the back wall, the vapour's half-size pair, the glass). The rungs are detail 44, 31 and 21: 40,500, 20,480 and 9,680 triangles. A layout and level name three rungs: the glass's own draw (it sets the outline), the mirror's, the three others'. Desktop is as it was (five draws of 40,500 at `high` and `medium`, of 20,480 at `low`). iPhone: 40,500 and four of 20,480 at `high` and `medium` (122,420); at `low` the outline 9,680, the mirror 20,480, three of 9,680 (59,200). iPad: as Desktop at `high` and `medium`; at `low` the outline 20,480 and four of 9,680 (59,200). The mirror keeps the second rung on iPhone at `low` because on the third the left third of the cloud's warm pool on the sea went out (MEASURED against the tree `e7729486`: 37,069 device px over 8 in the box 120,1560 to 1060,2060, mean red 1.78 down; with the mirror on 20,480: 26 px, mean red 0.26 up). `info().cloudMirrorTriangles` says the mirror's count; `tests/world-mesh-share.test.ts` holds the sums inside the shares ruled. A capture keeps one mesh (40,500; 20,480 at `low`) and one list.

How it was looked at: `lab/glass/_share.mjs` (untracked, a lab script) opens the LIVE page with the clock held (`gate=off`, the level and the kind in the address), steps it by hand to bar 12 and takes a still; two runs of one build are the same bytes (MEASURED: difference 0), so two builds are compared pixel for pixel. A trial build read `window.__mesh` to hand each of the five draws a mesh or to leave it out. Found (iPhone, `rainbow`, the cloud's box of 660 by 420 device px): none of the five draws can go at `low` (without the back wall 33,063 px differ by more than 8 of 255, the far wall's bright rim is lost; without the mirror the warm pool under the ring is lost); the meshes can (all five on 10,580 at `low`: 1,166 px over 8, single px along the outline at 2x; at `high` the four on 20,480: 27 px over 8, none over 24).

The count at a step: `lab/glass/_lv.mjs` (untracked) counts at the card's calls what a step of `window.drawn.stepLevel` makes (the page's address must name `level=`), and `info().madeByPart` says which owner's draws first drew a program, a mesh or a texture; `info().targetsResized` counts the sized targets handed a new size.

## 14. The door by name (`partsOf`, `warmPart`; Dec 7, 2026, the lead's order of 3:38 AM MT), the flash's line, the fire's swirl

The door by name (`src/world/index.ts`): `world.partsOf(frame)` names what `warmPart` may be asked for before `frame` is drawn and makes nothing: `'pipeline'` first, then the registered parts the frame's objects name, then the parts that draw with no object of their own (a part says so by the third word of `registerPart`). `world.warmPart(part, frame, step?)` meets that ONE part and answers `'more'`, `'wait'` (more is left and no work was done: yield a frame) or `'done'`. `'pipeline'` stands the pipeline of the frame's format with no frame drawn, then links one of its own programs a call by a draw of no triangle (`FramePipeline.warm`, `src/world/pipeline.ts`). The step `'empty'` is "make" and `'fill'` is "fill"; no door splits its work yet, so a part is met whole at `'empty'` and `'fill'` is done at once. A part's own door gets the frame that will be drawn as its third word, `warmBuffers(renderer, layout, frame)`: make what THAT frame's objects need, not what the frame last handed needed (before the first frame there is none).

How it was measured: a TRIAL build with a hook in `src/capture/drawn.ts` (never committed) asked `partsOf`, called every name until `'done'` before the first frame, then drew the frame; `lab/glass/_warm.mjs` (untracked) reads the counts at the card (`renderer.info.programs.length`, `renderer.info.memory`) before the doors, after them and after the frame, and `info().pipeline.madeByPart` for what the first frame still made, by part. With `hash=1` it prints the frame's pixel hash, which must be the hash with no door called.

The flash's line (`flashLine`, `src/world/light/bolt.ts`): for a body that shows a flash as one soft light inside it. Two uniforms in the set every material of the pipeline carries, written in the part `light`: `uFlashLine` (vec3[2], the world's own frame: a strike's top and foot, or the two ends of a glow's hidden path) and `uFlashWhole` (vec3, the light whole on it; all 0 where no flash gives light). A text that wants them declares them.

The fire's swirl (`fire.swirl` on a dress, `FIRE_SWIRL` in `src/world/glass/settings.ts`): a dress with a core names `swirl: { amount, threads: [first, second], white, ridge, tint? }`; with none the amount is 0 and nothing of it is run. The look's numbers are the family's (its sheets 47 to 49): the threads' strength is gathered into `arms[0]` broad arms, the sparks are dots along the threads. No dress in the tree names a swirl yet.

## 15. The ball's wall by dress (`fire.wall`, look C; Dec 7, 2026, the lead's ruling of 6:32 AM MT), and the doors' target

What makes it (STATED from the code, head 3ee3b617): a dress with a fire may name `wall: { in, rise, topIn, top, tint }` (`src/world/glass/dress.ts`), handed as `uFireWall` (in, rise, topIn, top) and `uFireWallTint`. In the fire's light (`fireLight`, `src/world/glass/shaders.ts`) the ball's own soft rise at the outline stays (`ballRim`, `ballRimThin`) and one branch, entered only where `rise` is over 0, cuts it inside `in` of the ball's radius across the sight over `rise`; over the top (`FIRE_WALL.top` in `src/world/glass/settings.ts`, by the height round the outline) the cut goes out to `topIn` and the amount falls to `top`; the lines then take `tint`, apart from the rays' `rimTint`. No wall named: 0 and white, the branch is not entered.

Who names one: Sunny alone (`KIND_SUNS.sunny.fire.wall` in `src/world/family/settings.ts`: in 0.88, rise 0.03, topIn 0.94, top 0.3, tint 1, 0.85, 0.8, with `ballRim` 20 to 5). The numbers are the family's to move. The mirror's dress takes the wall too, so the sun's column on the sea follows it.

MEASURED (frame 600, tree f11b8066 against head 990304ad, the gate's own build):
- Bytes: +216 B for the text, +25 B for Sunny's numbers (609,863 B to 610,104 B).
- No pixel where none is named: Hot and Smoke equal by hash on the Desktop close view and on Now at the three sizes.
- Pixels at 250 and over in all three channels in the sun's box, Now: Desktop 369 to 369 (the glint at the ball's top), iPad 68 to 68, iPhone 1,860 to 111. At 240 and over: 4,137 to 775, 2,681 to 239, 4,917 to 704.
- Words (`node tests/type-ground.mjs --route=now --kinds=sunny`): the lowest ratio is the same on tree and head at each size (Desktop 5.33, iPad 3.89, iPhone 5.19); only the SUN day's words over the sun's column move, and they rise.
- The week's small suns do not move (at most 1 of 255 inside their orange); they are dressed by `dressOf`, which reads the icon's `SUN`, not `KIND_SUNS`.

Tried and failed (by eye):
- A flat band of one amount in place of the rise (the first writing): read as a painted matt ring.
- The same numbers on Hot and Smoke: next to no change on either (their rings were thin already); Hot needs an amount and a colour of its own.
- What stands is a step, not the picture: a quiet grey hoop over the top on Desktop's close view, a thin grey ring on iPad, no hard bright line, no sparks. By the numbers alone the wall is the cream band OR a fine hard line (in 0.94, rise 0.015, topIn 0.955, top 0.6, `ballRim` 45, `ballRimThin` 10: a line 8 to 11 px wide at half its height on the close view, where the band is 29 to 32 px), not both: it is one rise. A line on top of the band needs a second term in the text.

How to draw a look of it without a commit: a trial line at the end of `kindSunDress` that reads `globalThis.__wall` (numbers: in, rise, topIn, top, tint's three, `ballRim`, `ballRimThin`) and an untracked `lab/glass/_wall.mjs` that sets it before the page loads and takes the still; the trial line is never committed.

The hard line (the lead's ruling of 7:16 AM MT, written by the family in its own head): Sunny's wall as in 0.94, rise 0.015, topIn 0.955, top 0.6, tint 1, 0.93, 0.88, with `ballRim` 45 and `ballRimThin` 10. MEASURED on 3ee3b617 with those numbers: 179 runs of type on Sunny Now at the three sizes, none under 3 to 1 and none falls; no pixel of the sea under the sun moves on iPhone; pixels at 250 and over in the sun's box 369 to 369 on Desktop, 68 to 68 on iPad, 111 to 155 on iPhone. By eye it is one even drawn circle: the picture's rim is uneven, wider and brighter low, with sparks and a second dark line inside over the top. At 310 px (iPhone) the sun reads flatter.

## 16. The doors behind the preloader: the target, the light, the rings (A, B; Dec 7, 2026, the lead's rulings of 7:06 and 7:22 AM MT)

What a card keys a program by (three's `WebGLPrograms`): the output's colour space and the tone mapping of the target bound when the material is first met. So a door met with the canvas bound links programs no frame uses.

A, the target: `World.warmPart` binds the pipeline's `doorTarget` (the rings' stamp, the first pass a frame draws) before a part's door is met, and puts back what was bound. MEASURED with a trial hook that asks every name of `partsOf(frame)` at `'empty'` before the first draw (capture page, iPhone, thunderstorm, one run): 82 programs stand after the doors; the first frame links 22 more without A and 9 with it. +35 B. No page calls the doors by name on tree a3090d58, so nothing is gained until the frame's preloader does.

B, the light: `lightOf(frame)` (`src/world/light/frame.ts`) is the one reckoning of the sun from a frame's instant, place and heading. The pipeline hands that object as `pass.shared.light`, from `frame.worldMs` itself. MEASURED: 16 stills of 8 kinds equal by hash against the tree. A door's pass that calls it (the small icons' `doorPass`, their line) makes the hour ring's dress for the frame's sun: the hour ring's 4 geometries of the first frame go to 0. It explains none of the 9 programs. +83 B.

The rings: the water's `ringGeo` joins the list the pipeline draws once with no triangle where nothing is seen (fault 181's block). MEASURED on a live iPhone Sunny page: buffers at ready 480 to 483 (12 B, 48 B and 358,752 B). +7 B.

The 9 programs left, STATED from the code and not yet measured: on a kind whose vapour reads the nearby lights (thunderstorm) the frame sets the define `VAPOUR_NEAR` on five of the pipeline's materials (`setVapourProgram`), which the pipeline's own door linked without it, having no frame; that would be the glass's 2. The small icons' 4 and the panels' 3 are UNKNOWN.


## 17. Tornado's funnel and spiral, a first making (Dec 7, 2026, the lead's rulings of 8:08 and 8:31 PM MT)

Both bodies are masses by formula (`milk`) seen through a card of clear glass (`src/world/glass/tornado.ts`), dressed by the glass's own dress, lit by light() alone. Three words of the dress carry them: `noDepth` (the card writes no depth, so what is drawn later behind its clear part is still seen), the card's own line in its text (`float F = 0.0;`: a card mirrors nothing; no other program's text changes, MEASURED over 6,000 asked texts of `glassFrag`, 710 distinct, 0 differ from the tree's), and `milk.tint` (what the masses keep of the light by colour; the line stands only in a dress that names one).

The funnel: 32 masses wound 1.5 turns round an axis from the water to the cloud, radius 0.15, 0.2 and 0.55 of the box's width at the foot, at 0.35 of the height and at the top. The draw leans the masses (x += 0.27 y) and turns them about the axis (two whole turns a loop, one under reduced motion); the card's piece undoes both, so the card only shifts and faces the eye. The spiral: two like arms of 24 masses and 12 close masses at the heart, in the plane of the card, twice as wide as high; it turns half a turn a loop (the arms are alike, so that closes), drawn LAST in the glass pass after the scene, the cloud in it, is copied into the picture behind (so it stands before the cloud; IN the glass is carried as a difference). No noise in the arms: noise would not close at half a turn.

The second head (Dec 8, 2026, the lead's order of 10:57 PM MT Dec 7), what changed:
- The spiral is cut by the cloud's own glass (`inside` on a dress: the card's depth test is turned round, so it is drawn only where a depth already stands before it; the card stands one cloud height behind the cloud and is 4 by 2 cloud heights, no number by eye). It is drawn in the glass pass only, STRAIGHT AFTER the cloud and before every other body of the pass, the scene with the cloud in it copied behind first. MEASURED (scratch build of this head's lines on tree cd9ba21f, the page with and without the spiral's draw, 8 instants of the loop, Desktop, iPad and iPhone, no glow and with it): the furthest changed pixel from the cloud's outline of the same instant is 1.0 device px on every one of the 24; 62 to 130 px lie in that one ring (of 139,000 to 327,000 in the outline).
- Tried and failed: the same cut with the spiral drawn LAST in the pass. MEASURED: the card was then drawn on every body that had written a depth in the pass (the interface's icons with no panel, the platforms' icons, the hour ring: 26,000 to 34,000 px outside the cloud on iPad, up to 313 px away). A depth turned round takes every depth, not one body's.
- The funnel as a dark rope: radii 0.225, 0.23 and 0.29 of the box's width at the foot, the waist and the top (0.15, 0.2, 0.55), `bright` 0.018 (0.1), `thinBright` 0 (4: it made the thin edges up to 1.5 times the core's light, the pale ghost). MEASURED on Desktop Now frame 0: the funnel's light over the sky's behind it 0.20 to 0.27 (the picture 0.25), its width at half depth 0.061 to 0.066 of the cloud's width (the picture 0.056 to 0.073). The light is light()'s own: on a navy sky the rope reads nearly black.
- UNKNOWN: reduced motion on this head (not run before the gate); the spiral's own look (a pale wide band where the picture has a dark swirl with fine violet threads) is not touched here.

The third head (take 98, Dec 8, 2026, the lead's rulings of 3:20 AM MT), what changed, entered here late (my fault: the look and this section stood stale for one take):
- THE TURN IS FLIPPED: the spiral turns the other way round, its lower edge from left to right, so the arms trail (`makeRotationZ(Math.PI * envU.uVLoop.value)`; before, the sign was minus). The winding stays the picture's (each arm winds out clockwise as the eye sees it). MEASURED on Desktop, bar 0 to bars 0.25 and 0.5: before minus 19 and minus 39 degrees, after plus 16.5 and plus 36.
- Reduced motion, MEASURED on that head: half the rate (the funnel one whole turn a loop, the spiral a quarter).

The fourth head (Dec 8, 2026, the lead's rulings of 3:20 and 5:26 AM MT): THE SPIRAL IS A DARK BODY WITH VIOLET ONLY NEAR ITS HEART.
- ONE dress, 60 masses as before (the loop a pixel is no longer): 7 large masses are the dark body and only cover (one at the middle, six in a ring of 0.8 of the radius, soft 0.7, so its outline holds while it turns), 5 the heart, two arms of 24. `TORNADO.spiral` and `TORNADO.arms` in `src/world/glass/tornado.ts` hold every number.
- The violet: about three lines in the masses' formula (`milkBody` in `src/world/glass/shaders.ts`), carried only by a dress that names a tint (the spiral alone; `tests/world-tornado.test.ts` holds every other text to the letter). The arms' and the heart's masses are summed apart from the body's (`lit`, past the first `unlit`), and where they stand the body keeps more of light()'s light, the more the nearer its own middle: `uMilkTint.rgb + uMilkHeart.rgb * (1 - exp(-uMilkTint.w * lit)) / (1 + d * d)`, d the way from the middle in the body's own frame in lengths of `uMilkHeart.w`. No lamp: a share of the sky's light, so it dims by night (MEASURED Desktop, the heart's ring 0 to 0.03 of the cloud's height: 169, 159, 196 at the test hour, 132, 109, 153 at 23:00). The lamp MOTION 3.19 names and its 5 percent wander are entered by the lead as a difference; so are the picture's grey streaks and fine threads.
- THE PLACE: the spiral stands in the cloud's own frame (the cloud's matrix and its share about its low point, as the cloud is drawn), its heart 0.016 of the sculpture's width left of the cloud's middle and 0.167 of the cloud's height under it, turned 0.33 rad (the long axis falls to the right) and laid 0.59 high for its width, then turned by the loop. It moves and scales with the cloud. The stage's box for it is not read for the place (it stood 0.3 of the depth nearer the eye and put the heart 0.06 of the cloud's height low on Desktop). The card is 4 by 4 cloud heights, a cloud's height behind the masses.
- MEASURED (Desktop Now, bar 0, with the glow; rings about the heart in shares of the cloud's height; mean red, green, blue; the picture, then this head): 0 to 0.03: 171, 156, 189 and 169, 159, 196. 0.03 to 0.06: 105, 98, 133 and 116, 107, 146. 0.06 to 0.10: 59, 60, 84 and 53, 49, 75. 0.10 to 0.15: 45, 47, 67 and 36, 35, 55. 0.15 to 0.20: 34, 38, 54 and 39, 37, 59. 0.20 to 0.26: 23, 28, 36 and 23, 25, 39. 0.26 to 0.35: 26, 33, 35 and 17, 23, 33. The heart's place: the picture 0.484 of the cloud's width and 0.667 of its height; this head 0.481 and 0.667.
- MEASURED again on this head's lines (builds of db7e50b1 on tree a46d3cd1, with and without the spiral's draw; 8 instants of the loop on Desktop, iPad and iPhone, no glow and with it): the furthest changed pixel from the cloud's outline of the same instant is 1.0 device px on all 24; 69 to 153 px lie in that one ring. The turn (the arms' pattern on rings in the spiral's own frame, Desktop): bar 0 to 0.25, 0.5, 0.75 and 1: plus 16, 31.5, 47 and 64 degrees (counterclockwise as the eye sees it, the lower edge from left to right; the measure reads about 0.7 of the angle set, as it did on take 98). Reduced motion: at bars 0.5, 1 and 2 the arms stand where the full page has them at 0.25, 0.5 and 1 (plus 15.5, 31.5, 65.5), and at 4 bars the picture closes (0.0).
- Tried and dropped, by eye: a small light of light() at the heart (the masses take such a light by their sides: a dark seam and two lobes through the heart, and the whole cloud flooded lilac); one body lit by its thickness alone (no dark and violet together); the dark body reaching the upper lobes (ring 1.25, soft 1.1 of the radius: the whole cloud a flat black with nothing of the glass left in it).

The look `tornado-spiral-dark-body-frame-0-approved-take-98-this-head-desktop.jpg`: the approved picture (crop 1049, 300 to 1749, 1100), take 98 (8c71ae2a) and this head on Desktop Now (995, 200 to 1695, 1000), each 700 px wide at 1:1, frame 0, with the glow. It replaces `tornado-funnel-rope-and-spiral-cut-frame-0-approved-head-a-this-head-desktop.jpg` (eight looks stand).
