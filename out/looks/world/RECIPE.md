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
