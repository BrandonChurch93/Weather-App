# The small icons: heads for a next clock

Kept by the builder of the small icons (`src/world/small/`). Dec 9, 2026, 10:06 AM MT (clock read); the cap's place mended in the scratch and measured at 10:14 AM MT (clock read). Every number here is MEASURED, STATED or UNKNOWN and says which. Nothing in this file is in the program: the two patches beside it are LAB SCRATCH (they read lab settings from `globalThis.__labg`) and are kept only so a next clock can start from them. Both apply on the head cf78f384.

## 1. The crossing of two night bodies (faults 313 and 324): `next-clock-soft64.patch`

What is wrong on the tree (MEASURED, Desktop, crescent to full moon, mean step of 255 a frame over the body's box 512 x 576 px at x 1088, y 192 of the 2816 x 1584 frame): the arriving ball is not drawn for frames 61 to 63 and arrives whole in one frame, 63 to 64, a step of 25.4 (most 181). Cause, read in `arrival.ts`: `gradeOf` rounds vapour x opacity to eighths, so nothing is drawn below one sixteenth and level 1 is a whole body of vapour.

The pick of the lab (the settings `{ levels: 64, smooth: true, soft: true, far: true, now: true, pow: 0, gain: 2, ease: 1.5, frost: 1, nightCap: 1 }`):

- `ARRIVAL.levels` at 64.
- A night body on its way in or out keeps its level's thinned edge AND is mixed over the frame by the stage's continuous share (vapour x opacity) through the plain arrival its dress names.
- The arriving body's mix is (twice its share, at most 1) to the power 1.5.
- The leaving body is drawn in its own turn, in place: not after the arriving body and not pulled nearer. No added blur.
- The leaving body's frost cover is its own times its share.
- The edge thinning of a night body is at most one width of the body. This cap stays in the night drawer (the scratch setting `nightCap`, in `night.ts`): in `thinPx` (the scratch setting `thinCap`, left in the patch only so the wrong place can be drawn again) it reaches the list (see 2). MEASURED, one run each, with `nightCap: 1` in place of `thinCap: 1`: the Desktop frame's body box is equal pixel for pixel at frames 60, 61, 62, 64, 68, 69, 75, 76, 82 and 90, and the whole iPhone frame at 60, 61, 62, 64, 68, 69, 75, 82 and 90, so the numbers below hold for it; and the list's box at 64 levels (clear night to full moon, Desktop, frames 60, 61, 62, 64) is equal pixel for pixel to the list at 64 levels with no cap, so the cap in the night drawer does not reach the list.

MEASURED on the pick, one run each: Desktop steps 1.98, 2.58, 2.78 (62 to 64), 2.78 (64 to 68), 2.89, 2.29 (69 to 75), 2.20, 3.10 (76 to 82), 2.44 (82 to 90). iPhone (box 370 x 380 px at x 400, y 1070): 1.71, 2.20, 2.32, 2.31, 2.45, 1.99, 2.49, 1.87. No step above 3.1. Programs equal to the way 4 head (99 Desktop, 112 iPhone), draws and triangles equal from frame 68; the ball's three draws begin at frame 61. A night drawer held 3 dresses for one body in the crossing (soft at 64 levels, frame 68). The standing frame 60 is equal (the body's box pixel for pixel on Desktop, the whole frame by hash on iPhone). With `ARRIVAL.levels` at 64 and no lab setting, all 19 files of `tests/small-*` pass (183 passed, 1 expected fail).

What my eye still finds wrong in the pick: the old kind's four-point star shows through the ball until about frame 80; the crescent's limb is thin beside its frost at frame 68; the ball is a soft round cloud with no edge until late.

Its first steps as a head: the number 64 with the stage, the ring and the boxes; the order of draw; the blur line of `tests/small-night.test.ts`; the scratch settings turned into named settings in `settings.ts`.

UNKNOWN: iPad; frame time and the cost of a new dress nearly every frame of a move; the sea's image of the crossing; the ring at 64 levels; why a leaving body drawn AFTER the arriving one changes its own look (MEASURED: it does, a step of 11.4 at a ball's share of 0.019; drawn in its own turn the step is the trend's 4.96).

## 2. The list at 64 levels (MEASURED, not asked for: the hourly column, Desktop, clear night to full moon, 130 x 430 px at x 2200, y 300)

- 8 levels: 60 to 61 0.57, 61 to 62 0.57, 62 to 64 7.70 a frame (most 230), then 0.17.
- 64 levels: 60 to 61 6.30 (most 174), 3.27, 2.16, 1.72. The old icons still go in ONE frame, only earlier, and each new moon begins as a bright knot in its middle.
- 64 levels with the thinning capped at one width in `thinPx`: 60 to 61 27.42 (most 238): the new icons arrive whole in one frame. So the cap is not for the boxes.
- STATED: 64 levels alone does not mend the list. A box needs its own crossing of the old icon and the new.
- The ring at 64 levels, MEASURED at 10:31 AM MT (clock read), one run each, iPhone, clear night to full moon, the scratch build with no lab setting and with `{ levels: 64 }` alone: the whole frame is equal by hash at frames 60, 61, 62, 63, 64, 66 and 68, and all twelve hours of the ring stand whole (glass 1, here 1) in every one of them: the ring's hours do not move in the frames where the list's icons do. UNKNOWN: the frames where the ring's hours cross (not found in the time), and so what 64 levels does to them there.

## 3. The list's sun at noon (fault 319): `next-clock-list-sun.patch`

The cell lsN, named for I01 and I03 alone: `{ size: 0.85, rays: 1.2, foot: 0.07, glow: 0.45, amber: [0.12, 1, 0.045], ballRim: 20, ballRimThin: 1.5, rim: 16, rimThin: 1, tint: [1, 0.5, 0.1], beads: 0, skinTimes: 2, rayLine: { amount: 1.4, thin: 2.2 } }`, handed as `globalThis.__labg.listSun`. MEASURED, Desktop Now 12:00, frame 600: pixels with red at 250 or over, 59 on the tree and 2 in the cell; draws 114, programs 86, triangles 407,748 equal. Wrong in it by my eye: an opaque copper-pink ball where the picture has clear glass with an amber smear and a double rim; petals filled cream where the picture's are clear with a copper outline; a grey warm haze round the icon; I03's rays dark. UNKNOWN: iPad and iPhone lists; every other code that holds the family's sun in a box.

## 4. The ring's medallions in a live change of size (the frame's word, frames 392 to 410, iPad to Desktop)

STATED from the code, NOT drawn: `index.ts` picks a thing's recipe by its width as drawn, `px <= SMALL_PX ? 'small' : 'medium'` (`SMALL_PX` is 48), and the ring's sun has two looks (`RING_SUN.small`, `RING_SUN.medium`). In a live change of size each hour crosses 48 px at its own frame and changes its whole look in that frame, one by one. The eighths of fault 324 act only where the stage hands an arrival. It is entered as fault 338.

MEASURED at 10:24 AM MT (clock read), in the lab on the scratch build (the head cf78f384's ring and its `SMALL_PX`; lab settings off), each size its own page at pixel ratio 2, the ring's own readout of every hour (`hour-ring`, `px` and `scale`), the page as it opens (Light rain, 7:42 PM, twelve hours: six of I07, two of I01, one each of I12 and I09, two of I06):

- 1194 x 834 (iPad): 49.00 to 49.41 px, all twelve `medium`.
- 1248 x 824: 48.41 to 48.82 px, all twelve `medium`.
- 1275 x 818: 48.06 to 48.46 px, all twelve `medium`.
- 1290 x 815: hours 2, 3, 4 (I07, 47.98, 47.88, 47.98 px) and 9 (I09, 47.91 px) are `small`; the other eight are `medium` (48.00 to 48.28 px).
- 1296 x 814: hours 2, 3, 4, 8, 9, 10 `small` (47.83 to 47.94 px), the other six `medium` (48.12 to 48.23 px).
- 1260 x 800: 47.00 to 47.40 px, all twelve `small`. The width of an hour follows the frame's height (49.41 x 800 / 834 is 47.40).
- 1301 x 813, opened as its own page: the layout is Desktop's and the ring holds no hours.

So the hours do not cross 48 px together: across the ring they are 0.41 px apart, and the width falls about 0.6 px for each quarter of the way from iPad to Desktop. By my eye on two frames side by side at 1 to 1, all twelve `medium` (1275 x 818) and all twelve `small` (1260 x 800), the hours one px apart in width: `small` has the suns as pale peach glassy discs with dim rays, `medium` as deep orange balls with clear amber rays; the moons are dark grey in `small` and pale in `medium`; the light rain's cloud (I12) has three drops under it in `small` and none seen in `medium`; the stars change little. These are the frame's words (glassy pale discs become flat orange suns, the moons go from grey to white) read as `small` to `medium`. `ARRIVAL.levels` has no part in it, so this is not the eighths of fault 324.

UNKNOWN: the live change itself (I drew pages opened at a size, not the frame's change of size, where the layout is kept and the ring lives past 1301 px); why the ring's hours grow through 48 px there when the height falls from 834 to 792 between the two sizes (the frame's words are `small` to `medium`; on my pages a lower frame gives a smaller hour); iPhone (its hours are 32.3 to 32.4 px, far under).

A mend is not in this file. STATED as ways only: one look held for the whole of a live change of size (the look of the size the change began at), or a crossing of the two looks over a band of widths. Either adds dresses to the door and needs the picture's size named for each look first.

## 5. Row 340, the ring in a change of size: lab cells on lead/tree35 3407463b (Dec 9, 2026, 10:44 to 11:24 AM MT, clock read)

Lab only; nothing here is a head. Every number is MEASURED in one worktree (/tmp/main-wt) unless it says STATED or UNKNOWN.

### 5.1 Fault 338, the cell `over` (`lab-f338-over-scratch.patch`, the whole lab scratch; it reads its settings from a global and is not a clean form)

Both looks of an hour are drawn while it is between 44.0 and 48.9 px wide and mixed by one share of that width (the medium look first at `min(1, 5t)`, the small look over it at `1 - t`); above the band the medium look alone, below it the small look alone.

- Capture's own size move iPhone to iPad, 120 frames. Tree: all twelve small through f107, ten small at f108, six at f109, none at f110. The low sun goes from pale peach to deep orange between f107 and f108.
- Cell: both looks in every hour from f98 (44.9 px) to f112; the hours' draws 28 against 14, calls 169 to 171 against 141 to 143; f113 26 draws, from f114 22; f116 and f120 equal to the tree.
- Wrong in the cell, by eye at 1 to 1: the sun wears two looks at once (the small look's pale rim round the medium look's orange disc, about f102 to f107). The cell hides the switch; it does not make the two looks one.
- Clip: `small-f338-ring-iphone-to-ipad` (frames 98 to 116, tree beside cell, crop 620,270,1100,980 of the 2816 x 1720 still, 2.53 s), sent to the lead at 11:24. Not in the repo.
- Price in bytes: UNKNOWN (no clean form built).

### 5.2 The glass's own share as a word (`lab-ring-shares.patch`, applies on 3407463b)

`ringShares(objects)` in `src/world/small/arrival.ts`, and `drawn.info().world.parts['hour-ring'].shares`: each hour and each mark by its object's id, and the tube, `glass` and `here`, 0 to 1; 0 and 0 where nothing is drawn.

- iPad to Desktop, f0, 24, 36, 48, 56, 60 of 120: every hour's share equal to the readout's row. f0 glass 1 here 1; f24 glass 0.25 here 1; f36 glass 0 here 0.75; f48 0 and 0.375; f56 0 and 0.125; f60 no hour and no mark staged.
- Price: tree 35 is 1,868,002 B as written and 611,499 as sent; with the cell 1,868,368 and 611,681: +366 written, +182 sent.
- Ruled by the lead at 11:16: held in the lab until the frame says which of its cells reads it.

### 5.3 The ring's leaving, as built (my fault, found on the lead's question of 11:03)

- The stage hands the ring's hours an `unform` on the first half of the move (`src/motion/stageMove.ts` line 77) and stages nothing from share 0.5.
- At f55 and f58 of 120 (move share 0.458 and 0.483) the hours stand at glass 0, here 1/8; at f59 none is drawn (vapour under 1/16).
- Seen at f58 at 1 to 1: the tube is a wide solid pale blue bar, its ticks hard, the moons whole and solid. The glass has clouded over (beat 1), but the thinning (beat 2) mixes a body away from its outline inward only, so the middle of the tube and of a moon stays whole; then the last eighth goes in one frame.

### 5.4 Fault 347: a frame near the flip leans on what was drawn before it

- f108 first on a page and f108 after f112 to f115 and f107: 2e0709d44c. f108 after f100 and f104: 1eb129d846 (70,441 px differ, 58,438 of them by 1 of 255, most 5). f107 after f106 against f107 after f115: 69,984 px, most 10.
- Not every first frame: f20 first = f20 after f0 and f10 (77ffa48dc4); f112 first = f112 after f100, f104, f108 (ba63b86148).
- Where: the ring's tube alone, its two lit arcs left and right and the bloom round them; no hour, no label.
- Cause: UNKNOWN.

### 5.5 Cell `one`: one recipe by the ring's share (lab, on tree 35 at 3407463b; not a head)

Patch: `lab-f338-one.patch` (25,649 B). The ring's own width (the mean of its shown hours' px) says the scale for all twelve and a band share from 44 to 48.9 px in 16 steps; the sun's row and the moon's shape and rim go that far from the small row to the medium row.

MEASURED 11:31 to 11:40 MT, iPhone to iPad, frames 98 to 116 and 0 and 120:
- programs 113 at every frame of the band (the tree 113; cell `over` 121); hours' draws 14 (the tree 14; `over` 28); calls 141 to 143.
- all twelve small through f108, none small from f109 (the tree: twelve at f107, ten at f108, six at f109, none at f110).
- f116 equal to the tree's by every pixel; f120 hash f2d9fbeeb1 as the tree's.
- price 1,869,253 B written, 611,942 B sent: +1,251 written, +443 sent over tree 35 (611,499). 2,458 B free of 614,400 after it.

What my eye finds wrong: the sun and the moons cross without a step; the clouds, the stars and the drops still change in ONE frame (f108 to f109), all together now, not one by one. The band starts at 44 px, so f98 already differs from the tree (band 0.22); frames before f98 are not drawn.

### 5.6 Cell `one+`: the same for the clouds, the stars, the moon's lights and the drops' size (lab, on tree 35 at 3407463b; not a head)

Patch: `lab-f338-oneplus.patch` (51,172 B; it holds cell `one`). No second mesh and no added draw: the ring's cloud dress, the star's shape, glass and heart, the moon's still glint against its sliding gleam and the ring's tear height each go the band's share from the small row to the medium row. The grade word, the mesh's detail and the drops' motion formula stay the drawn scale's and step at 48 px.

MEASURED 11:48 to 12:12 MT, iPhone to iPad, frames 0 and 90 to 116:
- programs 113 at every frame; hours' draws 14; calls 141 to 143 (the tree's).
- f0 and f90 to f95 equal to the tree's by hash (f0 0ca6c33089); the first frame that differs is f96 (band 1 of 16); f114, f115, f116 equal to cell `one`'s by hash, and `one`'s f116 equals the tree's by every pixel.
- largest step of a box's mean colour between two frames, of 255, tree against cell: rain cloud body 22.3 (f109 to f110) against 12.6 (at f91 to f92, where the two builds are equal: the box's own drift); stars 12.7 against 6.6; moon 37.8 against 16.1; sun 47.9 (f108 to f109) against 14.3 (f91 to f92).
- price 1,869,940 B written, 612,238 B sent: +1,938 written, +739 sent over tree 35. 2,162 B free of 614,400 after it.
- my tests: 19 files, 183 passed, 1 expected fail.
- f120 drawn after another row of frames differed from the tree's by the tube alone (fault 347's pattern, 68,019 px, 3 px over 8 of 255).

### 5.7 Cell `one+` with two named ends (lab, on tree 35 at 3407463b; not a head; the lead's rulings of 12:18 PM MT)

Patch: `lab-f338-oneplus2.patch` (58,432 B; it holds 5.5 and 5.6, and a lab knob `globalThis.__labBand` that is flagged LAB and is not for a tree). The band's two ends are two named numbers, `LOOK_BAND.fromPx` 43.8 and `LOOK_BAND.toPx` 47.8, with `stepPx` 0.3 and `sparePx` 1; the mesh and the grade word change once, for all twelve, at `toPx`, where the share is 1. In the band the drops' state goes the share from the small formula to the medium one.

MEASURED 12:23 MT, without a browser (`tests/small-band.test.ts` in the patch, 12 passed):
- iPhone's ring at rest: 12 hours, 32.10 to 32.40 px, mean 32.25: share 0, small (day, clear night and snow alike).
- iPad's ring at rest: 12 hours, 49.00 to 49.41 px, mean 49.21: share 1, medium (the three kinds alike). 1.41 px above the band's upper end.
- desktop stages no hour of the ring; the test says so by its count and passes there.
- price 1,870,238 B written, 612,371 B sent: +872 sent over tree 35 (+133 over 5.6, the lab knob with it; the knob's own share UNKNOWN until built without it).

Not yet drawn at the time of this line: the three bands side by side (43.8, 40 and 33.4 to 47.8).

### 5.8 The ring drawn round its circle (lab, on tree 35 at 3407463b; not a head; the lead's order of 12:46 PM MT; clock read 12:57 PM MT)
STATED, nothing of it drawn or built yet at this line (typecheck alone passes):
- `lab-arc1-unbuilt.patch`: the arc cut in the mesh, my files only. `arcTubeMesh` (a length of the tube with exact end rings and half-ball caps), ticks and glints kept by angle, the core's band and edge lines narrowed to nothing at the whole glass's end, `arcAt`, settings `RING_ARC` (240 steps, 4 soft lengths of 3 degrees at grades 6/8, 4/6, 2/4, 0/2 of 8, cap of 4 rings, lines' taper 6 degrees), `values.drawn` read from any thing of the ring that carries it, lab knob `globalThis.__labDrawn` (not for a tree).
- `lab-f338-oneplus3.patch`: cell one+ as it stood when parked (band 43.8 to 47.8 px, floor in place of round, the lab knob `__labBand` with it).
UNKNOWN: bytes, draws, programs, the head's look, whether `drawn` 1 equals the tree to the pixel.

### 5.9 The arc, built and first drawn (lab, on tree 35 at 3407463b; not a head; clock read 1:11 PM MT)
`lab-arc3.patch` replaces the unbuilt one of 5.8 (8 soft lengths of 1.5 degrees in place of 4 of 3; the bright lines thin into the soft length; two lab knobs, `__labDrawn` and `__labNoHours`, not for a tree).
MEASURED, iPad at 2x, capture frame 600, one page per run under the lock:
- `drawn` 1 and no `drawn` at all: 385676d6f2, the same hash as tree 35's own build on the same frame (385676d6f2). 142 calls.
- `drawn` 0: no tube and no core, 138 calls (4 fewer: the tube and the core in two passes); the mark's bead stands by its own share.
- `drawn` 0.1, 0.4, 0.7 with no hour drawn: 130 calls against 110 at 0 (20 more: the tube, 8 soft lengths and the core, in two passes).
- programs by the linker's count: 99 on that page at every value, none new.
- price: 1,870,418 B written, 612,409 B sent with both knobs: +910 over tree 35. First build (4 lengths, one knob) 612,349, +850.
- `tests/small-`: 20 files, 191 passed, 1 expected fail at the first build; `tests/small-arc.test.ts` 8 passed after the change to 8 lengths.
WRONG AT THIS LINE: at 3x of the 2x still the soft length still shows faint bands, about 10 px each; the edge lines look dashed inside it. Not yet looked at: the low level, the dresses' time, the clip.

### 5.10 The arc: grades by the lead's ruling, the clip, the first still at low (lab, tree 35; clock read 1:27 PM MT)
`lab-arc5.patch` replaces `lab-arc3.patch` (the stage holds arc3; the difference: the 8 lengths' grades are glass 7.5, 7, 6.5, 6, 5, 4, 2, 0 and here 8, 7.75, 7.5, 7, 6, 5, 3, 1 of 8, and a third lab knob `__labGrades`).
MEASURED:
- the clip `clips/small-arc-alone-ipad-2s.mp4`: 60 frames at 30 a second, iPad at 1x cropped to 372,147 450x450 css, `drawn` 0 to 1 by smoothstep (my stand-in for the stage's ease), no hour drawn; 4.7 to 5.5 s a frame.
- price 1,870,477 B written, 612,422 B sent with three lab knobs (+923 over tree 35).
WRONG:
- the close pops: clip frame 57 has the soft tip 1.5 degrees short of the NOW seat, frame 58 is the whole ring.
- AT THE LOW LEVEL (a live page, iPad at 2x, `drawn` 0.4) the head is a hard dark knob with a stepped outline: the lead's PASS at low is NOT met. Cause UNKNOWN at this line.
- the ticks pop in one by one; the tip is pale blue on the dusk.

### 5.11 The arc, patch 4, and the gaps at the seats (lab, tree 35 at 3407463b; not a head; clock read 1:53 PM MT)
`lab-arc4.patch` (42,925 B) replaces `lab-arc5.patch`; it is what the stage holds since 1:35 PM. By the lead's rulings of 1:30 PM MT: the head runs one soft length (12 degrees) past home, so the last step before 1 is all but whole; each tick and its point of light grow from the tube as the head passes; the soft tip at half milk (grades [glass, here] of 8: 7.75/8, 7.5/7.75, 7.25/7.5, 7/7, 6.5/6, 6/5, 5/3, 4/1).
MEASURED (one build; iPad 2x, capture frame 600):
- price 1,870,686 B written, 612,523 B sent (+1,024 over tree 35, three lab knobs in it).
- no `drawn` = `drawn` 1 = hash 385676d6f2 at 142 calls; `drawn` 0 = 138 calls, no tube and no core; programs 99 at each.
- `tests/small-`: 20 files, 192 passed, 1 expected fail.
WRONG:
- at true size (2x) the soft tip still shows its bands: at half milk a pale stub narrower than the tube inside a soft halo; with a clear tip (glass whole, only `here` falling) a hard outlined empty capsule.
- THE GAPS AT THE SEATS (the stage's live clip on arc3, 1:40 PM): with the tube whole and an hour forming on it, the hour's whole outline shows the picture behind, which holds no tube. The cause is in the forming itself (`./arrival.ts`, `thinPx`: at `here` 3 of 8 a body 49 px wide is mixed toward the picture behind 41 px in from its outline) and in what that picture holds (the world's answer of 1:46 PM, from its text: filled once before the glass is drawn). Not a missing length of the tube.
- the same cause at low over the rainbow (that picture holds a quarter of the bow).
In the lab, not yet judged at this line: the tube's own length and its lit lines drawn once more over a forming hour's seat, before the hour to the eye (`RING_ARC.seat`), with a lab knob for an hour's arrival; 1,872,333 B written, 612,889 B sent with five lab knobs.

### 5.12 Road (i) and the two-pane clip (lab, tree 35 at 3407463b; not a head; clock read 2:27 PM MT)
- ROAD (i) (a forming hour of the whole ring drawn in `over-glass`; `lab-arc6-over.patch`): NOT CARRIED (the lead's ruling of 2:25 PM MT). It cures the cut of the tube; the forming cloud is striped by the tube's bright lines bent through its body (vapour 0.4 to whole) and the tube shows as a line through the pearly cloud until the frame it is whole. The stars pass. MEASURED at capture frame 600 with the ring listed in the pass every frame: iPad 142 = 142 calls (hash 385676d6f2), iPhone 124 = 124 (hash 7c088583dc); the level of those counts UNKNOWN.
- THE CLIP `clips/small-arc-halfmilk-beside-clear-ipad2x-15fps.mp4` (1,707,120 B) and its strip: two panes of lab arc4 at iPad 2x, 450 by 450 css px of the ring (900 px a pane), 2 s at 15 a second (30 frames; the 30 between them are being drawn). Left: the tip at half milk (`RING_ARC.grades`). Right: the clear tip (glass 8 of 8, only `here` falls). `drawn` is the smooth step of the clip's frame, my stand-in for the stage's `swell` (the same formula by the stage's word of 1:32 PM MT); no hour is drawn.
- WRONG in both panes: the bands of the soft tip stand at true size. Half milk: a pale stub narrower than the tube inside a soft halo. Clear tip: a hard outlined empty capsule.

### 5.13 Road (ii): a forming hour by the glass's own forming (lab, tree 35 at 3407463b; not a head; clock read 2:41 PM MT)
`lab-arc7-roadii.patch` (the whole lab; knob `__labRoad`: `'ii'` the vapour of `ARRIVAL.clouded` times `__labDusk`, the stage's numbers on every pixel; `'iif'` the family's own `ARRIVAL` by import, cover 0.28). A forming hour of the ring wears its dress at rest with the glass's `arrival` named and is handed the stage's glass, vapour and opacity unstepped each frame.
MEASURED (iPad 2x, capture frame 600, one run each; the hour's box 98 px square; mean of 255):
- programs 99 on the tree's road, 101 with road (ii) on cloud with moon, stars and sun; calls 142 = 142; rest after it hash 385676d6f2 (the tree's).
- bytes 1,873,101 written, 613,192 sent with eight lab knobs (+1,693 over tree 35).
- vapour whole, glass 0, no hour / tree's road / (ii) at 0.68 / at 30 / rest: cloud 93 / 84 / 129 / 205 / 105; stars 44 / 55 / 65 / 164 / 60; sun 65 / 83 / 92 / 171 / 77.
- `'ii'` at 0.34, the seven frames, cloud: 110, 116, 117, 118, 113, 107, 105 (whole); glass 0.93 against whole a mean step of 2.43 (most 44). Stars 0.85.
- `'iif'`, cloud: 95, 98, 98, 98, 105, 105, 105; glass 0.93 against whole 0.45 (most 33); stars 0.14 (most 11). Pixels darker than the box with no hour by more than 8: 0 at vapour 0.4, 317 of 9,604 at vapour whole (mean 9.6 darker, where the veil lies over the tube's lit lines).
WRONG: `'ii'` is a flat pale paper shape that hides the tube and is brighter than the body at rest (0.68) or a flat mauve shape (0.34); at 30 it is blown white. `'iif'` is a thin flat veil with a hard outline, no lumps; while the glass clears the tube shows through the body and goes as the glass comes whole. UNKNOWN: the other codes' programs; the door; iPhone; low; the stage's own frames.

### 5.14 The tip: the tube itself thins to nothing (lab, tree 35 at 3407463b; not a head; clock read 2:53 PM MT)
`lab-arc8-tip.patch` (57,850 B; the whole lab) by the lead's ruling of 2:35 PM MT (neither the milk stub nor the outlined capsule is carried): ONE body in the tube's own dress. The tube's width and wall fall together to nothing over its last 15 degrees (`RING_ARC.tipDeg`, by `swell`), no cap, no outline, no milk; as it thins its faces turn to the eye, so the glass's bright rim lines fall away with the width; the lit core and the two edge lines narrow to nothing over the 6 degrees before the taper begins (`lineInto` 0.5 to 0: at 0.5 they ran beside the narrowed tube as loose dotted lines). Each tick grows from the tube over `waveDeg` 18 behind the taper's start, the next beginning 6 degrees behind (three growing at once); the graded lengths and their draws are gone (one draw `arc|...`). Knob `__labTip` ({deg, wave}) in place of `__labGrades`.
MEASURED (iPad 2x, capture frame 600, no hours drawn, one run):
- bytes 1,872,898 written, 613,211 sent with all the lab's knobs (+1,712 over tree 35's 611,499; 1,189 under the line).
- calls 114 at `drawn` 0.1, 0.4, 0.7, 0.99 and 1; `drawn` 1 without hours hash 9a83120d56 on each of three builds. (With no hours and no `drawn` the tree draws no tube at all, since it stands by its hours: hash 64eea9e231 = `drawn` 0, 110 calls.)
- mean difference from the frame without the ring, across the tube, by degrees behind the head (tip / the whole ring in the same place): at 0.1: 0 to 3: 0.8 / 52.6; 3 to 6: 4.0 / 57.1; 6 to 9: 7.2 / 51.8; 9 to 12: 12.5 / 45.6; 21 to 30: 12.2 / 12.5. At 0.4: 0.1 / 7.2; 1.4 / 8.2; 3.1 / 8.2; 5.1 / 8.6; 11.1 / 11.2. At 0.7: 0.1 / 14.8; 0.3 / 20.9; 0.5 / 23.2; 3.2 / 26.8; 36.9 / 38.6.
- `tests/small-arc`: 7 passed (the lab's own file, rewritten for one body). The whole of `tests/small-` NOT run on this build.
Still: `lab-arc8-tip3-beside-whole-ipad2x.png` (the whole ring and the tip in the same boxes, true size above, the last 22 degrees at 2x below; `drawn` 0.1, 0.4, 0.7).
WRONG: the head is a flat blade, a pale spike on the dusk sky and a dark spike on the sea, with two tones in it at 2x (a darker left facet); the two bright lines end side by side as a fork about 15 degrees behind the point, their ends stepped at 2x as the whole ring's lines are; the first ticks stand right behind the fork. Not yet seen moving: no clip at this line. UNKNOWN: low; iPhone; with hours.

### 5.15 The tip's clip, and what road (ii) costs in programs and in its first frame (lab, tree 35 at 3407463b; not a head; clock read 3:27 PM MT)
THE CLIP `clips/small-arc-tip-thins-wave18-beside-36-ipad2x-15fps.mp4` (1,701,961 B) and its strip: two panes of the lab's tip cell (`lab-arc8-tip.patch`, build arc15) at iPad 2x, 450 by 450 css px of the ring, 2 s at 15 a second (30 frames; the 30 between are not drawn at this line), no hours drawn, `drawn` the smooth step of the clip's frame. Left: the ticks grow over 18 degrees behind the taper (three growing at once). Right: over 36 degrees (about 10 frames of 60 a second at the stage's mean pace). Still `lab-arc8-tip-frames-22-to-30-ipad2x.png`: five frames of each pane at true size about the head.
WRONG in both panes: where the tube runs toward the sun its two cream lines end as a fork of short bright dashes behind the point (frame 30); the point is a flat blade (5.14); the close of the ring is not judged here.
ROAD (ii), MEASURED for the lead's rule 2 of 2:45 PM MT (one run each; tools in /tmp, in no tree):
- LIVE, iPad at 2x, `level=low`, `kind=rainbow`, a pixel read after each frame: at rest 2,173, 2,177, 2,115 ms, programs 98; the tree's forming on all twelve hours (glass 0.5, vapour 0.6) 2,158, 2,081, 2,132, 2,148 ms, programs 98; road (ii) with the family's numbers 3,932, 2,170, 2,023, 2,117 ms, programs 98 to 101 in its first frame. THE FIRST FORMING FRAME HITCHES: the door does not make the forming dress's programs.
- CAPTURE, iPad at 2x, frame 600, programs at rest / the tree's forming / road (ii): rain 99 / 99 / 100; thunderstorm 99 / 99 / 99; snow 100 / 100 / 100; fog 102 / 102 / 102; the dusk screen 99 / 99 / 101. Rest after each = rest before it to the hash.
UNKNOWN: which program texts; the one call more with road (ii) named on the live page (89 to 90); a real iPad.

### 5.16 The tip by the lead's ruling of 3:30 PM MT: 12 degrees at most, never more than half of what is drawn (lab, tree 35 at 3407463b; not a head; clock read 3:39 PM MT)
`lab-arc9-tip5.patch` (59,351 B; the whole lab, in place of `lab-arc8-tip.patch`, which it holds). Rulings of 3:30 PM: road (ii) is NOT carried (it hitches and fails the puff line); the taper is kept, 12 degrees at most and half of what is drawn at most, "a lab pick, not a head"; way A against way B waits on the lead.
Built: `RING_ARC.tipDeg` 15 to 12; the taper is `min(12 degrees, head / 2)` (tip 4). Then the lit core and the two edge lines run out over 12 degrees before the taper (`lineTaperDeg` 6 to 12), fading by their cover as they narrow (the width by the root of the share shown, the cover by the share) in place of by width alone (tip 5).
MEASURED (iPad 2x, capture frame 600, no hours, one run): 1,872,975 B written, 613,233 B sent with all the lab's knobs (+1,734 over tree 35); calls 114 at every `drawn`; `drawn` 1 = hash 9a83120d56 (the whole ring untouched); `tests/small-arc` 8 passed (the lab's own file: the first case reworded by the ruling, a case added for the half rule). The whole of `tests/small-` NOT run on this build.
Stills: `lab-arc9-tip4-beside-whole-ipad2x.png` (0.02, 0.05, 0.1, 0.4, 0.7), `lab-arc9-tip5-beside-tip4-ipad2x.png`.
WRONG: at 0.02 the bud is a short bullet with a slanted flat end (a taper of 3.9 degrees, about 26 px, on a tube 22 px wide); at 0.05 and 0.1 the taper is still a pale blade of two tones on the dusk sky; tip 5's lines still end as two prongs, finer than tip 4's, stepped at 2x; at 0.25 a short dotted end of the inner line at 2x. UNKNOWN: moving; low; iPhone; with hours; the close.
On the disk: the failed tips' frames removed at 3:30 PM (92,007,393 B by du).

## 5.17 Tip 6, the end of a glass rod (lab on tree 35; begun Dec 9, 2026, 3:54 PM MT as read; the stamp first written here, 3:57 PM, was reckoned and is mended)

The lead's ruling of 3:40 PM MT closed the taper (tips 3, 4, 5 not carried) and ordered tip 6: the tube at its
full width to its end, a round cap, the two edge lines round it and meeting, the core ending inside as a glint.

- FIRST BUILD (arc18), cap 1.15 widths long (5.0 degrees): `lab-arc10-tip6-first-cap115-ipad2x.png`.
  WRONG by my eye: the cap is a long nose, so at `drawn` 0.4 and 0.7 the two lines meet in a point, not a round;
  the lit core ends as a long spike inside the cap; at 0.02 the piece is a teardrop, not a round bead.
  MEASURED: 613,486 B as sent (+253 B over tip 5's 613,233: over the +150 B term); 114 calls at every `drawn`;
  `drawn` 1 = hash 9a83120d56.
- SECOND BUILD (arc19), the cap a half ball of the tube's own radius, the core ending round over one cap's length:
  MEASURED 613,380 B as sent (+147 B over tip 5). WRONG by my eye: the core still ended in a point about two of its
  steps long.
- THIRD BUILD (arc20, 4:02 PM MT as read), the build of the sheets: the lines' and the core's steps round the circle
  12 times the ring's own while the arc is drawn (768; 3.1 px a step on iPad capture), the core ending round over
  half a cap's length. Sheets: `lab-arc10-tip6-beside-whole-ipad2x.png` (drawn 0.02, 0.1, 0.4, 0.7, 0.97; whole
  ring and tip in the same 150 px box at 1:1 and 2x, the tip's middle half at 4x) and
  `lab-arc10-tip6-close-ipad2x.png` (steps 226 to 229, 239 and rest at the NOW seat). Patch: `lab-arc10-tip6.patch`
  (the whole lab on tree 35 at 3407463b; replaces `lab-arc9-tip5.patch`, whose taper is closed).
  MEASURED: 613,384 B as sent (+151 B over tip 5's 613,233: ONE byte over the +150 B term; tree 35 is 611,499;
  the line 614,400); 114 calls at every `drawn` (110 with no tube, 114 at rest without hours); `drawn` 1 = hash
  9a83120d56; the cap half a tube's width long (2.19 degrees; the ruling's most is 1.5 widths); the join's box
  (819,902 150x150), frame to frame, mean step of 255: 226 to 227 0.592, 227 to 228 0.220, 228 to 229 0.088,
  229 to 239 0.164, 239 to rest 0.718 (largest single step 129); `tests/small-arc.test.ts` 8 of 8 (lab file).
  WRONG by my eye: (1) at rest the tree's core shows its own stair pattern beside the NOW ball (its 64 steps) and
  the arc's core at step 239 is smooth: the pattern appears in the last frame; (2) a white speck stands inside
  the cap at `drawn` 0.7: STATED a starting tick's glint, not proven; (3) the tube's start under the NOW ball has
  no line round it (hidden by the ball in every still: UNKNOWN whether it ever shows); (4) the close takes three
  steps (226 to 229): at the screen's pace that is under two frames, so the cap's opening into the tail's lines
  is seen in a still, not in motion; (5) the mesh of the lines and core is 12 times its rest size while forming:
  the frame's time on the live page is NOT yet measured.

### 5.18 Tip 6's follow-ups and Way B's first build (lab, no head) — written 4:20 PM MT as read

The lead passed tip 6's (a) and (b) by eye at 4:14 PM MT (lab's form for the arc's end; motion ruled from the clip).

- CLIP PANE of tip 6: `clips/small-arc-tip6-roundcap-wave36-ipad2x-15fps.mp4` (2.00 s, 15 a second, ONE pane, ticks
  over 36 degrees, 859,903 B as written) and its strip. It was drawn on build arc20, BEFORE the tick mend below.
- THE FIRST THREE STEPS of the drawing (`drawn` 1/240, 2/240, 3/240, no hours, build arc22):
  `lab-arc11-tip6-first-three-steps-ipad2x.png` (NOW seat's box 819,902 150x150 at 4x). MEASURED by eye on the
  stills: step 1 the NOW ball with a thin rim of glass at its upper left; step 2 a cap half out from under the ball
  with its line round it; step 3 a short capsule. No capsule comes whole in one frame.
  WRONG by my eye: at step 3 a blue pointed wedge stands inside the capsule (the core's end), a blade in small.
- TICK MEND (arc22): ticks begin two caps behind the cap's foot, so no tick or glint stands in the cap.
- WAY B, first build (arc21, then arc22 with a lab knob for the puff's numbers): the hours stay in the glass pass and
  wear their rest dresses; a forming hour is fronted by ONE soft ball of vapour (the world's small arrival, no depth
  written) that fades as the hour's glass comes. `lab-arc11-wayB-first-hour188-ipad2x.png`: hour at 188 degrees at
  form 0.2, 0.5, 0.8, way B over road (ii). `lab-arc11-wayB-puff-knobs-ipad2x.png`: the puff alone at full vapour
  with three sets of numbers beside the tree at rest.
  WRONG by my eye: with the numbers as first set (cover 0.8, soft 0.7) the puff is thin and dark and the tube's
  bright lines run through it: it FAILS the term "no bright stripes through the puff". With soft 0.2 to 0.5 and
  cover 1 the lines are covered at the puff's middle and show only at its soft rim. The numbers are NOT fitted.
  MEASURED (capture, iPad 2x): 146 calls with two hours forming against 142 at rest (+2 a forming hour); 112
  programs at every still (road (ii)'s capture 101 in a build without the door's forming wears); 613,669 B as sent
  for arc21 (tip 6 with its trim and way B), 613,720 B for arc22 (the lab knob and the tick mend added); the line is
  614,400. NOT yet measured: the first forming frame's time on the live page.
- Patch: `lab-arc11-tip6-wayB.patch` (the whole lab on tree 35 at 3407463b; replaces `lab-arc10-tip6.patch`).

### 5.19 Way B's time on the live page, and the follow-up stills — written 4:30 PM MT as read

- WAY B with a fuller puff (lab knob: cover 1, soft 0.5, fill x3, sun 1.5; NOT in settings):
  `lab-arc11-wayB-puff2-hour188-beside-road-ii-ipad2x.png` and `...hour278...`, form 0.2, 0.5, 0.8 over road (ii).
  WRONG by my eye: at 0.2 (vapour 0.4) the puff is a thin mist and the tube's lines run through it bright; at 0.5
  the lines are covered in the puff's middle and show at its ragged lower rim; the puff sits on the hour's whole
  box, so up and right of the cloud's body; at 0.8 (glass 0.6) the body already reads all but whole.
- TIME, live page, iPad 2x, level low, kind rainbow, this machine (no graphics card), one run each. MEASURED.
  AFTER the entrance (17 ms steps): rest 2,205 / 2,153 / 2,157 ms; way B, all 12 hours set forming at once, first
  frame 3,652 ms then 2,105 / 2,176 / 2,104 (1.70 times the rest's median: FAILS the term of 1.5); the tree's road
  the same way 2,215 / 2,058 / 2,117 / 2,106; calls 89 at rest, 101 with 12 forming on way B (+1 an hour at low);
  programs 111 at every frame (none linked in a frame). The arc's 12-fold mesh at `drawn` 0.5: 2,137 / 2,121 /
  2,148 / 2,080 ms: no cost seen against rest.
  INSIDE the entrance itself (250 ms steps from the page's first frame; every step one frame): the TREE's road:
  first frame with the hours 5,552 ms, first frame at rest 3,816 ms, median 2,129; way B: 5,927 ms and 5,068 ms,
  median 2,190. So the tree itself fails the term in its own entrance on this machine (2.6 and 1.8 times), and
  way B is worse (2.7 and 2.3 times). STATED cause: a program's first DRAW is dear here whether or not it was linked
  at the door (the after-entrance run of the tree is smooth only because the entrance drew its programs first).
  NOT measured: iPhone; a real device.
- `tree35-rest-now-seat-1to1-ipad2x.png` (300 x 300 at 1 to 1) and `...-4x...` (150 box): the tree at rest at the
  NOW seat. By my eye the core's stair pattern is not seen at 1 to 1; at 4x it is a dotted patch about 8 px long.
- `lab-arc11-tip6-tickmend-drawn07-ipad2x.png`: the cap at `drawn` 0.7 before and after the tick mend: the speck
  at the core's end is gone.

### 5.20 The lead's ruling of 4:34 PM MT: the ticks' rule, the core's ends, way B cell 2 (lab, no head) — written 4:52 PM MT as read

The lead re-set the time term (a road's first frame with the hours and its first frame at rest no more than 1.15 times
the tree's on the same run and step; way B holds the first at 1.07 and fails the second at 1.33), carried way B as the
forming hour's road by eye (not passed), ordered way B cell 2 and the tip's mends, and ruled no row for the tree's core
at rest (not seen at 1 to 1).

- TICKS (the lead's rule: none before 0.08 of the turn, each in behind the tip): `RING_ARC.ticks = { from: 0.08, catch:
  0.16 }`: no tick grows before the arc is 0.08 of the turn long; over the next 0.16 the ticks' front runs from the seat
  to the tube's end and then rides behind it, each tick growing over `waveDeg` (18) as the front passes.
  `lab-arc12-tip6-ticks-from-008-nobead-ipad2x.png`: `drawn` 0.0125 to 0.2 with no bead and no hours (build arc23).
  "Over 2 frames" is NOT a number of mine: a tick's growth is a length of the arc, and its frames are the stage's pace.
- THE CORE'S ENDS: the lit core ends over an eighth of a cap each side of the tube's end (was a quarter: it read as a
  blue point), and begins the same way at the seat, which stands bare until the stage's bead comes (after 0.08).
  `lab-arc12-tip6-first-8-steps-nobead-ipad2x.png`: `drawn` 1/240 to 8/240, no bead, box 835,918 100 x 100 at 4x
  (build arc24). WRONG by my eye: the core's end at the seat still reads as a straight cut with a corner (one step of
  the mesh); step 1 is a whole bead of glass the tube's width across in one step (its birth is the stage's form).
- WAY B CELL 2 (build arc26): the puff is ONE soft ball over the box of the hour's own standing bodies (their meshes
  where they stand; falling things left out; the hour's box where all are joined), not a ball of the hour's box at
  its seat; it covers from its first frame and comes by growing from a point (whole at half the vapour's share); it
  stays whole until the hour's glass is half way and goes over the rest. `lab-arc12-wayB-cell2-hour188-ipad2x.png`:
  form 0.05, 0.2, 0.35, 0.5, 0.65, 0.8 beside rest and road (ii), box 737,656 180 x 180 at 3x. The puff's numbers are
  a lab knob (cover 1, soft 0.5, eat 0.15, lead 0.5, fill x2, sun 2.5), NOT in settings.
  WRONG by my eye: the puff is pinker than the sky's vapour; its outline has straight runs (the ball's 24 steps); at
  0.8 a whole pink ball still stands behind an all but whole hour and must go in the last fifth; the tube's line
  shows faint where it enters the puff's soft rim at the top; frames between 0.05 and 0.2 (the growing) not drawn.
  MEASURED: calls 146 with two hours forming (142 at rest), programs 112; bytes as sent arc23 613,765, arc24 613,784,
  arc25 614,037, arc26 614,060 (the line 614,400; lab knobs are in all of them).
- Patch: `lab-arc12-tip6-ticks-wayB2.patch` (the whole lab on tree 35 at 3407463b; replaces lab-arc11).

### 5.21 Tip 6 with the ticks' rule: the pane at 30 a second; the first-use count of way B's rest frame — written 5:08 PM MT as read

- CLIP (lab, no head; build arc24, no bead, no hours, wave 18): `clips/small-arc-tip6-ticks008-nobead-ipad2x-30fps.mp4`
  and its strip (every 4th of 60 frames, 2.00 s at 30 a second, real speed; `drawn` = swell(f/59); box css 372,147
  450 x 450 of the iPad capture at 2x). The pane before it (`...roundcap-wave36...15fps`) was drawn BEFORE the tick mend.
  WRONG by my eye on the strip: the first 12 frames are a small capsule alone at the seat (no bead in this pane: the
  bead is the stage's); the seat end stays an open round end until the head closes over it at frame 52.
- THE CAP'S LINE AT 0.4 (the lead's point 4): at 6x by eye (box 1299,342 120 x 120) the cap's line is one smooth round
  with single-pixel steps; no 8.9 px step is on the still. The step was the finder's.
- WAY B'S DEAR REST FRAME (the lead's point 1, one line): MEASURED (run e3-B, 5:01 to 5:03 PM, live iPad low, 250 ms
  steps): programs given their FIRST draw call: 111 in step 0 (the door's) and 0 in every later step, the first frame
  with hours (5,284 ms) and the first frame at rest (4,305 ms) among them; buffer data 329 KB and 93 KB in those two;
  dresses made 14 and 1. So nothing is made, linked or first called in B's rest frame. STATED, not measured: the
  door's warm draw has an empty range, so a program's first SHADED pixel falls in a frame; way B's forming bodies wear
  the arrival variants, so the rest programs shade first at rest. The world builds a lab warm draw to test it
  (4:58 PM); nothing of mine is built for it. The tree's road was NOT re-run with this count.
- THE STAGE'S FINDING (5:05 PM, in my file): at `drawn` 0 the ring's grade is null, so the tube's radius stays 0 and
  the NOW mark takes its box size and no lift to the eye; with the first step of glass it takes the tube's. Half-scale:
  7 x 7 px alone, 6 x 5 px in the first frame with glass. Owed in the lab: one size and one place for the mark while
  a ring of hours stands under it.

### 5.22 The mark one size; way B cell 2 with the puff's leaving and colour (lab, no head) — written 5:22 PM MT as read

- THE MARK (the stage's finding of 5:05 PM): the ring's place and the tube's radius are now read from the staged hours
  whether or not any glass is drawn, so the NOW mark takes `tube x RING.markTubes` and its lift to the eye from its
  first frame. MEASURED (build arc30, iPad capture 2x, with the bead and the hours, `drawn` 0, 1/240, 3/240;
  `lab-arc13-mark-one-size-drawn-0-1-3-of-240-ipad2x.png`, box 845,928 100 x 100 at 4x): 26 x 26 px in all three,
  512, 515 and 513 px over 200 of 255, centres within 0.06 px. `drawn` 1 with no hours is still hash 9a83120d56.
  WRONG by my eye on the same strip: at 3/240 a blue point of the core stands inside the capsule between the seat and
  the bead (the core's start at the seat, still a cut).
- WAY B CELL 2, the puff (builds arc28 to arc30): mesh 32 x 24 (was 24 x 12); it goes between the hour's glass at 0.4
  and 0.8 (`stay`, `gone`), drawing in to 0.6 of its size (`ends`), and is not drawn after; the bodies' own lights
  are whole on this road (thinned a second time they stood darker than the ball).
  `lab-arc13-wayB-cell2-hour188-9-cells-fill3-ipad2x.png` (knob fill x3, sun 1.2; form 0.05 to 0.9, with the line's
  measure under each cell) and `lab-arc13-wayB-cell2-two-hours-fill18-ipad2x.png` (knob fill x1.8, sun 1.0; the hour
  at 188 degrees and the stars' hour at 60 degrees, the same box in every cell).
  MEASURED (hour at 188, form 0.5, a row through the ball's middle): the ball 150 to 170 of 255 where the bare line
  is 232: the line is hidden in the ball's body. Within 13 px of its rim the line stands at 207 against the ball's
  brightest 178 (at 0.2: 227 against 180): the soft rim is thin there and the line shows through it. The lead's term
  (no line through the puff brighter than the puff's own brightest) is met in the body and NOT in the rim.
  WRONG by my eye: at the stars' hour the ball is a pale mauve balloon twice the stars' area on a dark blue sky; the
  stars at glass 0.3 are darker than the ball; at 0.8 a half-strength ball stands behind bodies that look whole, and
  it is gone at 0.9 with no still between; the ball is even all over, with no lit side; iPhone and low unseen.
  MEASURED bytes as sent (tree /tmp/main-wt, one run each, lab knobs and the lab's counter in all): arc28 614,121,
  arc29 614,137, arc30 614,139 (written 1,874,956); the line 614,400. Calls 146 with two hours forming, 142 once the
  ball has gone, programs 112.
- Patch: `lab-arc13-tip6-mark-wayB2b.patch` (the whole lab on tree 35 at 3407463b; replaces lab-arc12).

### 5.23 The lead's ruling of 5:26 PM MT: the core's start; way B cell 3 (lab, no head) — written 5:42 PM MT as read

The lead ruled: the line's term binds in the hour's body, not in a soft margin outside its outline; no harder rim and
no gap in the tube's lines; cell 3: the mist takes the hour's own outline (soft by about 0.12 of its box), at most 1.25
times the hour's box in area, a lit and a shaded side, its colour read from the scene's vapour and not a knob; the
forming body never darker than the mist round it; the mist gone by glass 0.5; the open end at the seat is no work if the
stage's mark covers it (the stage, 5:32 PM: YES on both legs, STATED from its clock).

- THE CORE'S START (build arc31): the lit core takes its width as the tube lengthens, whole at three tubes' widths of
  tube (was whole from its first step: a blue point inside the capsule at step 3).
  `lab-arc14-tip6-core-start-first-8-steps-with-bead-ipad2x.png`: `drawn` 1/240 to 8/240 with the bead and the hours.
- WAY B CELL 3 (builds arc32, arc33): the mist is each standing body's own mesh once more (`mistMesh`, geometry.ts:
  every vertex takes the mean of the normals at its place, so a faceted body turns smoothly to its outline and the
  cover by the face's turn is soft there; and stands 0.05 of the hour's box out along it), in the body's own dress
  with the cover alone, no depth written, drawn before the bodies. It covers whole from its first frame, growing from
  the hour's middle (whole at 0.8 of the vapour's share), and goes between glass 0 and 0.5. Inside its own outline
  the body's own cover takes the mist's place as the glass comes (whole at a quarter of the glass), so the tube's
  lines stay under a whole cover where the hour will stand. Colour: the family's own numbers for a small body's
  vapour, by import (`ARRIVAL`: fill 12, 0.2, 0 of light()'s zenith, horizon and sea; sun 0.5), the glass's floor 0.35
  away from the sun; no knob.
  `lab-arc14-wayB-cell3-ten-shares-two-hours-ipad2x.png` (arc33; ten shares, two hours, brightest of body and of mist
  under each); `...first-build...` (arc32: the meshes as they are, scaled 1.1: the stars a cut card, the tube's lines
  through the half-made cloud at 0.6; kept to show why).
  MEASURED (arc33): body against mist outside it, of 255: 203/133, 236/126, 245/126 at 0.6, 0.7, 0.8 (hour at 188
  degrees); 222/110 at 0.6 on the stars, no mist outside from 0.7. The mist's box against the body's at rest: 1.26
  in area at 188 degrees (124 x 120 against 115 x 103 px), 1.10 on the stars. The scene's own vapour (box 1040,600
  300 x 160): luma median 115, lit tenth 187, mean of the brighter half 177,150,149; the mist: median 114, lit tenth
  125, mean 119,103,123. Calls 148 with two hours forming, 142 at rest; programs 114 (112 before the mist).
  Bytes as sent: arc31 614,153; arc32 614,153; arc33 614,335 (1,875,475 written); the line 614,400.
  WRONG by my eye: the stars' mist is fat rounded stars run together, an even mauve with no lit side (dough, not
  mist); the mist's lit side is 125 against the scene's 187; it stands still between 0.4 and 0.5; 1.26 is 0.01 over
  the line of 1.25; two programs more than the tree, not yet known to be warmed at the door; low, iPhone, joined
  bodies (no mist there) and the other codes unseen.
- Patch: `lab-arc14-tip6-wayB3.patch` (the whole lab on tree 35 at 3407463b; replaces lab-arc13).

### 5.24 The clip of one hour forming, in drawing (5:54 PM MT, clock as read)

LAB, no head. The lead's order of 5:26 PM: a 2 s clip of one hour forming beside the tree's road, to go to Brandon,
named lab, with what fails. Frames at form f = k/29 for k 0 to 29 (STATED pairs: glass = max(0, (f - 0.5) x 2),
vapour = min(1, 2f)) on staged hours 1 and 9, from the frozen build arc33: way B's pane whole (30 of 30), the tree's
road 9 of 30 at this line. Mailed to the lead at 5:54 PM with the wrongs of cell 3 first.
In the lab's source and NOT built: the mist smaller (`grow` 1.25 to 1, `over` 0.05 to 0.03), against wrongs
"stands still between 0.4 and 0.5" and "1.26 over 1.25".
Owed: the clip composed and what fails in it; build arc34 with its ten-share strip (a lit side tried by the lab knob,
shown to be ruled, no number to settings before the cell passes); the tree's road once with the first-draw count; a
hand-stripped patch priced, to say what the lab knobs cost (the counter alone: 24 B, MEASURED); the stage's bright
pixel on the mark's own mist.

### 5.25 The clip of one hour forming; the lab stripped; cell 3's bars (6:17 PM MT, clock as read)

LAB, no head. The lead's bars of 5:58 PM for cell 3: a lit side (the mist's lit tenth 160 or over, its darker half 95
or under); no two of the ten shares the same picture; the mist's box 1.25 or under of the body's; bodies that are one
draw take one mist round the group; at no share the body darker than its mist.

- THE CLIP: `clips/small-wayB-cell3-hour-forming-beside-tree-ipad2x-15fps.mp4` (2.00 s, 30 frames at 15 a second,
  build arc33; four panes: the tree's road and way B on the hour at 188 degrees and on the stars), its strip, and
  `lab-arc14-wayB-cell3-hour-forming-beside-tree-11-frames-ipad2x.png` (11 of its frames at 200 px a cell).
  WRONG by my eye: way B's mist is a flat mauve cut-out of the hour, putty and not vapour, lighter than the night
  behind the stars; on the stars the tree's road reads better than way B (thin stars that fatten). The tree's road
  on the cloud: a dark cloud, darker than the dusk, for half the move. MEASURED: the tree's road gives 17 pictures in
  30 frames (frames come in equal pairs by their hashes). CORRECTED 6:19 PM MT: this line first said 15, and said way B
  gives 30; way B's count was not taken (its last three frames are three pictures, no more is MEASURED).
- THE LAB STRIPPED of the roads that are not carried (A, (i) with its pass, (ii), iif, the dusk knob, the seats'
  numbers): `__labRoad` is 'B' or unset. Bytes as sent, one tree, one run each, lab knobs in: arc33 614,335;
  arc34 (stripped, the joined bodies' mist added) 613,930; arc35 (a lean of the mist's normals) 614,088; arc36
  (the key's way read for a still's tool) 614,119; arc37 (the mist lit from behind, a knob) 614,150. Line 614,400.
- CELL 3 as built at arc36: `grow` 1, `over` 0.03, `dome` 0.7. `lab-arc15-wayB-cell3-arc36-ten-shares-two-hours-ipad2x.png`:
  the nine shares are nine pictures (by hash); the mist's box at its largest 1.11 (188 degrees) and 1.00 (stars) of
  the body's; body over mist 203/126, 236/126, 245/126 at 0.6 to 0.8. Still an even mauve: no lit side.
- WHY NO LIT SIDE (MEASURED): the key's way in this scene is (-0.605, 0.131, -0.785) from the eye at (0, 0.14, 3):
  the key stands beyond the ring, to the left. The glass's cover takes the sun by the face's turn to it, and every
  face of a ring's body looks to the eye, away from the key: all of it stands at the cover's floor (0.35 of the sun).
  Raising the sun's share only made an even tan (`fill` 0.45, `sun` 2.05: lit tenth 133, darker half 100).
- TRIED, a knob, not ruled: the mist's normals look away from the eye and lean out from its middle (`back`, `dome`),
  so it takes the key as vapour lit from behind does, most on the key's side.
  `lab-arc15-wayB-cell3-mist-lit-from-behind-5-trials-ipad2x.png`: with the family's own numbers lit tenth 151,
  darker half 105 (188 degrees); with fill 0.5 and sun 2: 170 and 115; fill 0.3 and sun 3.5: 191 and 143 (tan).
- Patch: `lab-arc15-tip6-wayB3-stripped.patch` (the whole lab at arc37 on tree 35 at 3407463b; replaces lab-arc14).

### 5.26 The lead's rulings of 6:22 and 6:26 PM MT; the mark's smooth numbers FIRST (written 6:35 PM MT, clock as read)

- WRONG FIRST. The fog still (MEASURED, drawn 6:19:32 to 6:21:35 PM MT, `lab-arc16-fog-joined-mist-ipad2x.png`): the
  mist over the fog's cloud reads as soft white vapour, but the three fog bars get NO mist and pop in as hard white bars
  at glass 0.2. That is not "one mist round the group". The mist cell (arc38, normals by the key's way) at 188 degrees
  reads as a tan biscuit with a paler rim on the key's side, not a lit side and a shaded side: p90 177, darker half 120,
  15% of its pixels under level 110 (bars: 160 or more, 95 or less, a third or more). NOT passed. A trial of 6:28 PM MT
  (shares of the way across between which it turns, `shadeTo`, `litFrom`) drew NO mist at all (calls 142, five equal
  pictures): its cause is not found; it waits behind the mark.
- The lead's ruling of 6:22 PM MT: GO on the mist's normals by the key's way as a lab cell; bars at 188 degrees and one
  hour by night; colour fit to the scene's vapour within 20 a channel (MEASURED aim: lit 177,150,149, shade 84,76,98);
  the vapour seat names no lit or shade colour (its word of 6:24 PM MT), so the aim stays MEASURED; STARS: way B does
  not dress stars (done in the lab: `I07` forms by the tree's road); the stepping on the tree's road is 17 pictures in 30
  frames because an arrival is drawn in `ARRIVAL.levels` = 8 levels each of vapour and of glass (STATED from the text).
- The lead's order of 6:26 PM MT, FIRST: the NOW mark takes the stage's opacity and a radius as smooth numbers. The
  stage MEASURED on its base: peaks over the sky 6, 7, 39, 107 at frames 66 to 69; a grey bead in the cross. Cause in
  `arrival.ts`: 8 levels and `thinPx` reaches the ball's radius at 4 of 8, so only levels 5 to 8 are seen.
  LAB (in `lab-arc17-mark-smooth.patch`): the mark's dress names the glass's `arrival`; its glass, vapour and opacity
  go to the dress as numbers each frame (no levels, no dress made for a move); its ball is scaled by `values.radius` on
  the mark (none: 1), never under `RING_MARK.leastPx` = 1.5 CSS px wide; its light into light() by the same numbers.
  In drawing at 6:34 PM MT; NOT MEASURED yet.
- BYTES as sent, tree `/tmp/main-wt`, one run each (MEASURED): tree 35 611,499; the head candidate with every lab knob
  and the counter out (arc37's content) 613,879 (+2,380; 521 under the line 614,400); arc38 614,280; arc39 614,335; the
  lab with the mark's cell on top 614,455 (a lab build, over the line by 55: no tree).
- GIVEN BACK 6:23 PM MT on the lead's word: `/tmp/s110/seat`, 131,710,976 B.

### 5.27 The mark's smooth numbers, measured and handed to the stage (written 6:54 PM MT, clock as read)

- WRONG FIRST (my eye): at full radius the gathering mark is a flat grey coin that brightens, hard at its outline: even
  in level, not yet a light (the bead of lit glass is another cell). Its halo comes in the last two tenths (width where
  it stands 8 levels over the sky, 2x capture: 28, 41, 73 px at opacity 0.8, 0.9, 1.0). CAUSE, STATED from the numbers:
  the halo's width follows the glass's own opacity (plain mix: 27, 31, 47, 59, 67, 73 px at 0.2, 0.35, 0.5, 0.7, 0.85,
  1), so it is the bright ball's light over white, and the fit keeps the glass's opacity under 0.25 until share 0.8.
  A reckoning from the two tables (not drawn): q 0.15, power 1.5 would give peak steps of 23 at most and the halo
  27, 30, 48, 73 over the last three tenths. Over the tube's bright line the mark is darker than the line behind it
  by up to 17 levels (at rest by 14: the ball covers the line). Not drawn at the stage's true size.
- MEASURED (tree `/tmp/main-wt`, tool `/tmp/s110/marksheet.py`, iPad 2x, frame 600; peak of the mean of the channels in
  the mark's box over the same pixels with no mark). Plain mix, opacity 0.002, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1, 0.2,
  0.35, 0.5, 0.7, 0.85, 1: 8, 18, 31, 49, 63, 83, 110, 137, 155, 165, 173, 176, 179. With the fit
  (`RING_MARK.even`: q 0.1, power 1.3), opacity 0.1 to 1.0 in tenths, radius 1: 18, 39, 58, 77, 95, 112, 128, 144, 162,
  179 (steps 16 to 21). Opacity and radius together over the sky at 0.2, 0.4, 0.6: 32, 77, 112, the ball 5, 10, 16 px
  wide of 26. Over the tube with the hours at rest, together at 0.1, 0.2, 0.4, 0.6, 0.8, 1: 2, 10, 42, 106, 139, 174.
  Sheets: `lab-arc17-mark-even-ten-shares-ipad2x.png`, `lab-arc17-mark-plain-mix-eight-ipad2x.png`,
  `lab-arc17-mark-opacity-and-radius-over-tube-and-sky-ipad2x.png`.
- THE CELL ALONE ON TREE 35 (`mark-only-on-tree35.patch`, 13,656 B, 2 files): 611,724 B as sent (+225; written
  1,868,407); programs linked at rest 98 (tree 35: 99); calls 142 both; the frame at rest the same to the pixel
  (hash 385676d6f2); small-door, small-ring, small-arrival 33 of 33 green. The other small tests NOT run.
- TO THE STAGE 6:48 PM MT: `small-mark-smooth-on-9e40448d.patch` (54,245 B, sha1 f262dbbab5), a diff from my four files
  as they stand in its base to the lab as it stands; `values.radius` on the mark is the radius' seam.
- The five equal pictures of 6:28 PM MT: CAUSE NOT FOUND. (This line said "MY staging (`drawn: 1`)" when pushed at
  6:54 PM MT: WRONG, corrected 7:09 PM MT.) MEASURED 6:56 to 6:57 PM MT without `drawn`: form `{1:[0,1]}` alone still
  gives the picture at rest (hash a5a57e214b, 142 calls, nothing made); `{1:[0,1],9:[0,1]}` makes the mist (146 calls,
  keys `mist|I09|...`); `{1:[0.3,1]}` alone gives another picture (5924673af7). Suspects, neither shown: the picture
  lags one label in my tool, or one hour alone at glass 0 is not staged.

### 5.28 The halo, the two-phase map, the lead's ruling of 6:55 PM MT (written 7:09 PM MT, clock as read)

- WRONG FIRST: the halo bar is NOT met. With opacity = radius = one share the mark's width over the sky (8 levels over
  the sky, px at 2x) runs 2, 5, 8, 10, 13, 16, 20, 34, 52, 73 by tenths: 1.7 times at 0.7 to 0.8 and 1.53 at 0.8 to
  0.9. The first three tenths step 33, 33, 25 levels of peak a tenth (peaks 11, 44, 77, 102, 124, 146, 151, 162, 172,
  179). The mark is still a flat coin, hard at its outline. Over a forming cloud: UNKNOWN (not drawable in my capture;
  the stage's frames 183, 184 will say).
- MY ERROR to the stage (6:48 PM MT): I wrote that the knob unset gives way B. Unset is the TREE's road; corrected at
  7:03 PM MT. The stage now sets `__labRoad = 'B'` before its first frame: a lab road, its mist NOT passed.
- THE HALO'S CAUSE (STATED, read in `src/world/pipeline.ts` 671 to 683 and from my widths): the world's glow
  (`./light/bloom`) of what is brighter than the config's threshold. The ball is 26 px; what is wider is that glow. Its
  width follows the glass's own opacity: plain mix 0.2, 0.35, 0.5, 0.7, 0.85, 1 gives 27, 31, 47, 59, 67, 73 px.
  Nothing of mine draws it ("Glints: no bloom of your own" holds).
- THE TWO-PHASE MAP (lab, `RING_MARK.even` q 0.1, power 1.3, knee 0.6, top 0.81): under the knee the fit that gives
  even peaks, over it a square to full so the glow comes in over four tenths. MEASURED 7:03 to 7:06 PM MT, numbers in
  the first bullet. Single fit before it: halo 28, 41, 73 px in the last three tenths.
- THE STAGE at its true size 1408 x 852 with the single fit (7:00 PM MT, its numbers): gather over a quarter beat peaks
  2, 5, 29, 60, 89, 113, 128, 131, 131, 131 (steps 31 and 29 over the bar), width 0, 0, 4, 6, 10, 12, 24, 25, 27, 26;
  leaving over half a beat every step 16 or under, last seen 17. STATED: both bars together want a gather of about 10
  frames or more.
- THE LEAD 6:55 PM MT: the smooth numbers right ("ten even steps, no dark bead over the sky, one program fewer"); next
  opacity and radius together over the tube and a forming cloud and the halo's cause; bars: halo no more than 1.5
  times a tenth from the first tenth it is seen, never a dark bead over tube or cloud, never under 1.5 CSS px; then
  the bead of lit glass as its own cell; then the mist's five equal pictures. No head asked; the cell alone is +225 B
  as sent on tree 35.
- THE PICTURE'S MARK, MEASURED 7:08 PM MT (`references/approved/screens/ipad/Weather App - iPad 01 Now`, rings of
  1 px from the mark's middle at 908.9, 966.4): 254 to radius 8, then 245, 227, 212, 202, 191, 171, 164, 156, 152, 148,
  143, 136 at radius 20, 128 at 29: a white core about 17 px wide and a warm glow falling over some 12 px more
  (rgb 219,212,204 at radius 11; 187,171,156 at 14; 153,133,121 at 20). OURS at rest (lab, share 1): 241 to radius 10,
  229, 208, then 126 at radius 13: a coin with a hard edge and a grey-violet glow (102,99,111 at 14).
- GIVEN BACK 6:58 PM MT on the lead's word: `/tmp/s110/seat` stills, 225,390,301 B. Free after: 5,086,515,200 B.

### 5.29 The mark hidden by a forming hour: cause and a lab mend; the five pictures' cause FOUND (written 7:22 PM MT, clock as read)

- THE FIVE EQUAL PICTURES: MY INDEX. Hour index 1 is the STARS at box 1290,328; the cloud and moon at 188 degrees is
  index 9. I formed index 1 and cropped index 9's box. (5.27's "cause not found" and every "index 1 (I09)" in my notes
  were wrong.) MEASURED 7:17 PM MT: the pictures of form `{1: ...}` differ only inside 1308 to 1448, 341 to 495.
- THE LEAD 7:15 and 7:16 PM MT: the light at NOW is cut on way B (one frame, 173 to 174; back in one, 210 to 211, the
  stage's 57 frames at true size); bar: the light leaves over 6 frames or more, is never darker than what forms over
  it, and shrinks as it dims. The mist is a bright even mist, whiter than the tube: say what sets its level and one
  cell that brings it to the tube's. The halo in over at least 3 frames by the same share; the stage's
  `RING_ENTRANCE.markFormBeats` goes 0.25 to 0.5. RULED: where the bead bars and the picture differ, the picture's: a
  white core about 0.63 of the ball at 254, a paler ring to about 1.6 of the core's radius, a WARM glow beyond (near
  187,171,156 at radius 14). The 245 and "half the width" are withdrawn. The dark bead over the tube at rest (-14)
  is a fault of rest, for a row.
- CAUSE, MEASURED 7:19 to 7:21 PM MT (lab build "mark5", iPad 2x, frame 600, the mark staged at hour 9's seat by a lab
  knob, way B): the mark is drawn after the hours at the hours' own distance before the tube; a forming hour's bodies
  write their depth from their first frame, so the mark fails the depth test inside them. With the hour at vapour 1,
  glass 0 and the mark at 0.6 the mark is not in the picture at all.
- LAB MEND (`RING_MARK.before` 0.6): a mark in a move (opacity or radius under 1) stands 0.6 of an hour's span nearer
  the eye along the sight, and smaller by as much, so its place and size in the picture are the same; it is then drawn
  over the forming hour and leaves by its own opacity and radius. Seen at six steps: the mark over the mist, smaller
  and dimmer each step. NOT yet measured against the bars.
- THE GLOW'S THRESHOLD (read, not mine): `config.look.bloom` in config/showcase.json: threshold 1.0, strength 0.15,
  radiusShare 0.04, maxVeil 0.03; `BLOOM_CUT_FRAG` in src/world/light/bloom.ts keeps of each pixel the share of its
  brightest channel over the threshold, after exposure.
- THE PICTURE'S MARK AGAINST ITS GROUND, MEASURED 7:16 PM MT: lowest pixel inside radius 14 is 160; the ground's mean
  at radius 20 to 40 is 126 to 134. At every 30 degrees the level at radius 16 (140 to 186) is over the level at
  radius 30. No dark ring.
- THE MEND MEASURED 7:22 to 7:24 PM MT (same build and seat; each step beside the same step with no mark; a box of
  80 px about the seat; the mean of the channels). Hour's glass, vapour / mark's share (opacity = radius): 0, 0.05 /
  0.99; 0, 0.4 / 0.8; 0, 1 / 0.6; 0.3, 1 / 0.4; 0.6, 1 / 0.2; 0.9, 1 / 0.05. Most over the ground: 140, 123, 115, 59,
  6, 0. Width over 8 levels: 54 (with its glow), 24, 17, 10, 0, 0 px. Darkest against the ground: -41 (the whole ball
  over the tube's bright line, rest's own fault), -8, -4, -11, on 4 pixels or fewer under -3 from the second step:
  at the ball's outline. So "never darker than what forms over it" is NOT met to the pixel. It shrinks as it dims.
  WRONG by my eye: at 0.4 the mark is a faint pale spot at the cloud's shoulder, not a light; the mist under it is a
  flat pink-brown lump. Without the mend, hour at 0, 1 and mark at 0.6: the ball is not in the picture (most over 49,
  its light on the mist alone). Sheet: `lab-arc18-mark-before-forming-hour-six-steps-4x.png` (4 times; upper row with
  the mark, lower row the same step without it; a crop of 80 px about the seat, no picture beside it: the approved
  pictures hold no hour forming at NOW).
- STATED: a mark that goes from share 1 to 0.99 moves by less than a pixel as it steps nearer the eye (with and without
  the step, mark at 0.6 over the sky: 23 pixels differ by over 3 levels, the most 32). Lab build "mark5" 614,768 B as
  sent (a lab, over the line, no tree). (Appended 7:25 PM MT, clock as read.)

### 5.30 The bead by the picture: two draws (written 7:47 PM MT, clock as read)

- THE LEAD 7:16 PM MT, RULED: where the bead bars and the picture differ, the picture's. To the stage 7:25 PM MT:
  `small-mark-before-on-9e40448d.patch` (57,662 B, sha1 6ba4d4b187); it stands there as markBase7 a45c7da4.
- WRONG FIRST (best trial F1 beside the picture, the mark at rest on the tube, rings of 1 px): ours 252 to radius 7,
  249, 238, 220, 221, 204, 177 at 13, 151, 144, 140, 136, 132, 128, 124 at 20. The picture 254 to 8, 245, 227, 212,
  202, 191 at 13, 171, 164, 156, 152, 148, 143, 136 at 20. The core is 252, not 254, and a pixel small; the ring falls
  too fast at its edge; the glow beyond is wider than the picture's (over the ground at radius 20: ours 29, the
  picture's 12); in a move the ring's outline shows as a thin grey line; the core is cream by 6 levels of blue.
- MEASURED 7:28 to 7:45 PM MT (lab builds mark6 to mark10, iPad 2x, frame 600, tool `/tmp/s110/radial.py`):
  - one light, five trials (light 12 to 40, the bell's reach 0.45 to 0.6, its least 0.015 to 0.05): the ball stays white
    to radius 10 and falls in its last 2 px. The glass's bell cannot make a core with a paler ring. `bodyShare` 0.63
    does not bound the light (white to radius 11).
  - two draws: a core ball (0.65 to 0.78 of the radius, light 22 to 60) and the ball once more as a shell at its whole
    radius with a faint light, set 1.1 radii behind the core along the sight. Programs linked 110 both ways; draw calls
    144 from 142. Drawn after the core the shell left a dark line at the core's outline (225 at radius 9 between 245
    and 240); drawn BEFORE it the line is gone.
  - the tone curve, from these: light 2.1 reads 202, 2.6 207, 5.7 229, 10 241, 22 248, 40 252, 60 254.
- STATED: the lab's numbers are a knob (`__labBead`), in no settings file; they go there when the cell passes.
- Sheets: `lab-arc19-bead-trials-C-beside-ipad01-4x.png`, `lab-arc19-bead-trials-F-beside-ipad01-4x.png` (the picture
  first; every cell a box of 88 px about the mark's middle, 4 times; the last three of each over the bare sky in a move).
- GIVEN BACK 7:43 PM MT (the lead: "clear idle frames of your own before you draw"): 270,088,649 B of my own stills
  in `/tmp/s110/seat`. Free after: 5,079,867,392 B.

### 5.31 The bead nearer the picture; the light's map; the stage's frames of the cut's mend (written 7:59 PM MT, clock as read; the heading first said 8:00, reckoned, corrected 7:59 PM)

- WRONG FIRST (trial L2 beside iPad 01 Now, the mark at rest on the tube, sheet `lab-arc20-bead-J-L-beside-ipad01-4x.png`):
  a dotted dark line of single pixels stands on the core's lower outline (seven pixels of 153 to 173 at radius 10,
  between 30 and 157 degrees); two trials did not cure it (the shell 1.8 radii behind; the core's edge 2.5 px); cause
  UNKNOWN. A grey haze reaches to radius 30 round ours; the picture has none past radius 20 (the world's glow, not
  mine). The picture's ring is warm to radius 20 (186,169,154 at 15; 156,137,126 at 20); ours is grey-violet there
  (169,162,158; 133,126,127). The core is 253, the picture's 254. My earlier "core 0.63 of the ball" was taken about a
  middle 0.3 px off; by the picture's own middle (908.6, 966.6) its core's radius by area is 9.87 px at 250 or over.
- MEASURED 7:50 to 7:58 PM MT (lab build mark11, 614,988 B as sent, written 1,876,818, tree /tmp/main-wt, one run; a
  lab, over the line; iPad 2x, frame 600; tool `/tmp/s110/core.py`, rings of 1 px about the middle found from the
  pixels of 250 or over):
  - the picture, rings 9 to 20: 248, 230, 217, 206, 197, 185, 170, 158, 153, 150, 146, 140; core's radius 9.87.
  - L2 (core 0.8 of the radius, light 40; shell light 12, reach 0.5, least 0.1, 1.3 radii behind, edge 3 px, size
    1.25, tint 1, 0.8, 0.5): 248, 232, 216, 213, 204, 182, 163, 148, 140, 136, 132, 129; core's radius 8.90. The
    largest difference 14 (radius 17 to 19, where our ground is 20 darker than the picture's). Colour at 11: ours
    225,218,206, the picture 223,217,211; at 13: 212,205,195 against 207,197,187.
  - J2 (shell light 10, reach 0.6, size 1.1): 248, 232, 222, 218, 199, 173, 152, 146, 141, 136, 132, 129.
  - the bead J1 over the whole tube against the same frame without the mark, shares 0.3, 0.5, 0.8, 1: most over
    31, 80, 175, 187; darkest against -6, -8, -4, 0; width 7, 14, 50, 102 px. At rest the darkest is 0: the dark
    bead of rest (-14 on the tree) is not there with the shell.
  - the bead over a forming hour on way B (the mark staged at hour 9): hour glass 0, vapour 1, mark 0.6: most over
    106, darkest 0, 17 px wide; hour glass 0.3, mark 0.4: 46, -7, 11 px.
  - the light's map `markSeen(o) = (r^o - 1)/(r - 1)`, r 600, behind the bead's knob (run m7, over the bare sky,
    tenths): peak 11, 36, 72, 103, 129, 151, 168, 179, 186, 191; width at 8 levels 2, 4, 8, 11, 14, 17, 32, 52, 81,
    105 px at 2x. The halo comes over four tenths; its growth a tenth is 1.9, 1.6, 1.56, 1.3 from the sixth: the bar
    of 1.5 a tenth is NOT met at 2x.
- THE STAGE 7:57 PM MT, MEASURED on its markBase7 a45c7da4 (my patch of 7:25 PM, true size, way B): the core by frame
  171 to 190: 124, 124, 123, 123, 120, 115, 108, 102, 94, 81, 74, 65, 53, 39, 23, 15 …; back 199 to 211: 24, 40, 55,
  67, 76, 83, 93, 102, 109, 116, 121, 124, 125; largest step 16 a frame: the one-frame cut is gone. Gather 71 to 81:
  27, 45, 68, 88, 100, 108, 116, 122, 126, 127, 128; largest rise 23; first seen 27 (the bar of 20 FAILS by 7); frames
  66 to 70 and 314 to 318 show nothing while the share moves. Halo widths coming 2, 4, 6, 6, 8, 10, 12, 14, 19, 22;
  leaving the same backwards; largest step 5 px a frame.
- To the stage: `small-bead-on-9e40448d.patch` (59,844 B, sha1 d6811dc383; applies on its base) and the knob
  `globalThis.__labBead`, in no settings file.
- LATE: the push 20902935 (7:47:08 PM) came 22 minutes after a97e2e02, two minutes over the 20.

### 5.32 The lead's rulings of 8:03 PM MT; the mist's level cell; the bead's core to the picture's size (written 8:17 PM MT, clock as read)

- THE LEAD 8:03 PM MT, RULED: the cut's mend taken as a LAB mend; in order (a) the light begins in the five empty
  frames under 20, (b) the halo comes WITH the light from its first frame, its width changing by no more than 5 px a
  frame, (c) the disc's edge soft, a glow, not a coin; the mist's level cell GO (settings only, a 4x pair beside the
  tree); the bead by two draws GO to the picture's numbers, priced alone on tree 36 (d9feae16, 601,697 B as sent by
  the lead's measure); nothing of the lab build is a head; hour-ring's row is restamped only when a patch becomes a head.
- WRONG FIRST: the mist's lit p90 is 149 with the cell (the bar 160): NOT met; by sun and fill alone no pair met the
  bars and the high-sun pairs turned the mist tan (lit 204,170,147 and warmer against the aim 177,150,149). Dark
  blots stand in the moon's mist with the lumps at 0.8. The bead keeps five single dark pixels on its core's lower
  outline (see below).
- MEASURED 8:00 to 8:13 PM MT, mist's level (lab mark11, iPad 2x, frame 600, way B, hour 9 at vapour 1 and glass 0;
  tool `/tmp/s110/mist.py`: the mist's pixels are those over 6 levels from the same frame without the hour, in the
  box 717,636 220 x 220; the tube under them: body 93, bright line 231):
  - as it stood (sun 1, fill 1, turn 0.3 to 0.8, lumps' lead 0.5): lit p90 154, darker half 104, share under 110
    0.24, mean +15 over the tube; lit 188,161,157, shade 64,64,90.
  - sun and fill alone, 12 pairs (sun 0.35 to 2, fill 0.3 to 1): the level comes to the tube's at sun 0.7, fill 0.6
    (mean 0, p90 135, darker half 92, 0.46); with the sun up the p90 passes 160 only at sun 2 and over, where the
    darker half is 99 to 106 and the lit colour 210,176,149.
  - THE CELL (X6): sun 1 and fill 1 kept (the family's own numbers), the turn's shares 0.6 to 0.85 (were 0.3 to 0.8),
    the lumps' lead 0.8 (was 0.5): lit p90 149, darker half 88, share under 110 0.50, mean 0 over the tube; lit
    191,164,160 (within 14 of the aim), shade 64,62,86 (red 20 under the aim).
  - sun 1.3, fill 0.8 with the same turn and lumps: 153, 89, 0.48, mean +2, lit 197,167,157.
  - STATED (read, src/world/glass/shaders.ts line 703 and dress.ts line 448, not mine): the sun on a small arrival
    never falls under `GLASS.smallArrival.sunFloor` 0.35 of itself on a face turned from it, so more sun lifts the
    shade too; that floor is no option of a dress.
  - Sheet `lab-arc21-mist-level-three-4x.png`: the tree's road, way B as it stood, the cell; each the box 717,636
    220 x 220 of the iPad 2x frame, 4 times.
- MEASURED 8:13 to 8:15 PM MT, bead (run d9): core 0.88 of the radius: the core's radius by area 9.97 px (the
  picture's 9.87); rings 9 to 20: 252, 249, 231, 215, 205, 185, 168, 153, 147, 142, 139, 134 (the picture 248, 230,
  217, 206, 197, 185, 170, 158, 153, 150, 146, 140); the largest difference 19 at radius 10 (the picture's ring is
  not about the core's middle: it stands further out to the lower left). The dark pixels stay with the core's mirror
  0 and with its skin's share 0.06. The picture itself has no single dark pixels there.
- To the stage 8:15 PM MT: the patch ATTACHED (my 7:59 PM mail carried a path of my own disk only: my fault), the
  bead's knob with core 0.88 and the mist's knob `__labPuff = {shadeTo: 0.6, litFrom: 0.85, lead: 0.8}`; it stands
  there as markBase8 by the lead's word of 8:06 PM.

### 5.33 written 8:34 PM MT, Dec 9 (clock as read)

- WRONG FIRST: the bead's single dark pixels on the core's lower outline stand; no cure found in my ground. The
  haze about the bead is 2 to 5 times the picture's. The ring is too bright by 12 to 19 levels at radius 10 to 15.
- MEASURED 8:17 to 8:27 PM MT (runs e4, e5): the shell's back at 0.9 takes away the 14 pixels where the tube showed
  through the shell (19 dark pixels to 5). R1 (core 0.88, light 40, shell 12, back 0.9, size 1.25) rings 9 to 20:
  252, 249, 231, 218, 211, 200, 183, 159, 147, 143, 139, 134. The core drawn alone carries the same dark pixels as
  the two draws (to 1 level); the shell alone reads 225 there.
- MEASURED 8:28 to 8:31 PM MT (run e6, shell 9, back 0.9), the peak and the level over the bare sky at radius 20
  by the core's light: 40: 254, +59; 30: 252, +48; 22: 249, +38; 16: 245, +29; tree 35's mark (light 10): 242, +25.
  The picture: about +6 to +12. Rings 9 to 20 at light 22, shell 9: 247, 241, 221, 204, 199, 186, 167, 139, 128,
  124, 121, 117. The dark pixels deepen as the light falls: 157 at 40, 145 at 30, 132 at 22, 120 at 16.
- STATED (read, src/world/glass/shaders.ts lines 56 and 350 to 360, config/showcase.json look.bloom; none mine): the
  haze is the world's bloom (threshold 1.0, strength 0.15, radius share 0.04); the fire's lit body is bounded by the
  way through the mesh along the sight, 2 R max(dot(-N, sight), 0), so a pixel on the mesh's outline carries no
  light and shows what stands behind it without the shell. That fits all 16 trials (not cured by the shell's back
  0.9 to 1.8, the core's edge cover, mirror 0, skin 0, body share 1 or 1.2, rim 0.3 to 3, blur 0, the ball of light
  1.15 or 1.3 times the mesh). It is the same thing as the tree's dark bead at rest (-14).
- MEASURED 8:32 to 8:33 PM MT (run e7): a finer ball (32 by 16, 64 by 32 in place of 16 by 8) is NO cure: 6 and 7
  dark pixels, 136 to 196 beside 200 to 229; with the ball of light at 1.15 the same. The dots move with the mesh
  (now at 904,981; 905,981; 911,981; 915,979; 917,977; 896,970).
- Lab build mark13: 615,007 B as sent, 1,876,853 written, tree 35 with the lab (a lab, over the line; no head).
- Sheet lab-arc22-bead-R1-beside-ipad01-and-tree-6x.png: the picture, R1, tree 35, each the same box 6 times.

### 5.34 written 8:54 PM MT, Dec 9 (clock as read)

- WRONG FIRST: a haze stands round the bead (+30 at radius 20, +8 at radius 40 with a light of 16; the picture none).
  The disc is one flat 244 (the picture 255 to 240 across it). The ring is greyer than the picture's. markBase8's
  knob (r 600) FAILS the coming by my own measure; I handed it to the stage: my fault.
- The lead, 8:34 PM MT (read 8:41): the mist's 160 yields ("not whiter than the tube", the shade and the colour aim
  hold; the cell's level is accepted as the level; the cell NOT passed: brown blots; next cell the lumps' lead 0.65
  then 0.5, turn 0.6 to 0.85 kept, by eye on hour 9, a sun hour and a cloud hour at three shares). Bead order: haze
  against light (no haze wins, the core may read 245), the ring see-through, the dark pixels capped at 20 minutes.
- The stage, 8:37 PM MT (STATED by it, its stage.ts lines 194 to 202 on markBase7): values.radius IS arrival.opacity;
  opacity = swell((f - 66) / 15) coming, 1 - swell((f - 303) / 15) leaving, swell = 3t^2 - 2t^3. Frames 67 to 81:
  0.0127, 0.0486, 0.104, 0.1754, 0.2593, 0.352, 0.4501, 0.5499, 0.648, 0.7407, 0.8246, 0.896, 0.9514, 0.9873, 1.
- The world, 8:42 PM MT (STATED by it from tree 36): uBehind is filled before the glass pass and holds no glass of the
  same pass; a whole body's glass draw is unblended, only an arriving body is blended; the cover as alpha is the
  mirror's road only; edgeCoverPx 0 on the core is the road by dress alone. 8:45 PM MT: no dress and no pass leaves a
  body out of the glow; a pixel at or under 1.0 gives it nothing.
- MEASURED 8:45 to 8:47 PM MT (run e8, iPad 2x, frame 600): the core with edgeCoverPx 0: no dark pixel (0 under the
  frame without the mark by 3 or more inside radius 19, darkest +2). Haze over the frame without the mark at radius
  20 / 30 / 40: light 16: +29 / +15 / +7 (peak 246); light 10: +19 / +9 / +4 (peak 238); the ring's light 6 or 9
  changes none of it.
- MEASURED 8:48 PM MT, the picture's bead anew (iPad 01, pixels of 240 or over; my 9.87 px of 7:58 PM counted only
  250 or over on a shaded disc and was wrong): the disc's middle 910.4, 964.6, radius 11.9 px (x 899 to 922, y 953 to
  976), one-pixel edge; shaded 255 at the lower left to 238 at the upper right; the ring 6 px wide to radius 18, 163
  to 172 over a ground of 135 to 140, one-pixel outer edge, the tube's lines seen through it.
- MEASURED 8:52 PM MT (run e10), lab K1 = core 0.915 of the ball, light 16, edgeCoverPx 0, coreLeast 0.9, skin 0.01,
  tint 1, 0.85, 0.55; ring size 1.385, light 1.5, its own opacity 0.3, coreReach 3, coreLeast 1 (flat), edge 1 px,
  back 0.9, tint 1, 0.85, 0.65: disc radius 11.79 at 244; ring 156 to 163 (row), 150 to 155 (column); ring rgb
  165,156,149 (the picture 184,167,153). Sheet lab-arc23-bead-K-beside-ipad01-5x.png: the picture, K1, K2 (ring
  light 2.5, opacity 0.2), K3 (1, 0.4), K5 (K1 with a core light of 10), each the box 872,932 72 x 72, 5 times.
- MEASURED 8:39 to 8:44 PM MT, the coming at iPad 1x (1194 x 834, the ball 13 px; SIZE=1408x852 draws no ring on my
  seat: the Desktop's layout), the stage's fifteen shares, peak over the ground by frame 67 on:
  - markBase8's knob (r 600): 0, 0, 1, 3, 13, 29, 56, 93, 144, 159; width over 6 levels 0, 0, 0, 0, 2, 5, 6, 9, 12,
    22; darkest -15. FAILS (nothing in 67 to 70, steps 27, 37, 51).
  - lab h1 (size from 0.6 at the first light; core q 0.06, ring q 0.15, light 16 and 9; the old soft core edge): 1,
    8, 18, 34, 53, 73, 93, 110, 126, 141, 154, 164, 171, 176; width 0, 3, 8, 10, 11, 12, 13, 13, 15, 16, 18, 27, 34,
    39; darkest -14 to -20 from frame 72. A knee of 1 in the lab's map made the opacity not a number at share 1 (a
    magenta disc on my seat's last label): my lab knob's fault, mended in the lab (share 1 returns 1).
- Lab build mark15: 615,047 B as sent, 1,876,918 written (tree 35 with the whole lab; over the line; no head).

## 5.35 The bead priced alone on tree 36; the coming's map; the mist's lead in two steps (9:09 PM MT, Dec 9)

WRONG first, by my eye on the sheets of this record:
- The bead cell beside the picture (lab-arc24, box 872,932 72 x 72 of both, 6 times): my disc is flat 244 where the
  picture's runs 255 lower left to 238 upper right; my ring is greyer (165,156,149; the picture 184,167,153) and its
  lower right is cut by the tube's blue ladder where the picture's ring is whole; a pale haze stands round my ring
  (+30 at radius 20, +8 at radius 40 over the frame without the mark) where the picture has none; my bead sits 2.4 px
  left and 5.3 px lower than the picture's.
- The mist at lead 0.65 and 0.5 (lab-arc25, 3 times, hour 9 beside lead 0.8, hours 8 and 7): the brown blots of lead
  0.8 are gone at both steps, but what is left reads as smooth pink putty with no clear shaded SIDE on hours 8 and 7;
  on hour 9 the shade is the right fifth only. The tube's line shows through the sun hour's mist at both steps.
- The coming on my seat (h3): the halo's width steps by 6 px at frames 77 to 79 and 81 (bar 5); single dark pixels
  of -10 on the tube's line at the ball's outline (cause UNKNOWN).

MEASURED:
- THE BEAD AS A CELL ALONE ON TREE 36 (worktree at d9feae16, no knob, two files of mine: settings.ts RING.mark glow
  16, skinShare 0.01, coreLeast 0.9, rim 0, mirror 0; new RING.bead core 0.915, tint 1, 0.85, 0.55, ring size 1.385,
  back 0.9, glow 1.5, seen 0.3, tint 1, 0.85, 0.65; index.ts beadCoreDress, beadRingDress, the ring drawn first):
  one worktree, one run each, 9:06 PM MT: tree 36 as it stands 1,828,004 B written, 601,697 B as sent; with the bead
  1,828,718 B written, 601,929 B as sent: +714 written, +232 as sent; 12,471 B under the line of 614,400.
  Patch small-bead-cell-on-d9feae16.patch (8,449 B). Typecheck clean. The nineteen tests/small-*.test.ts green (185
  cases, 1 expected fail); tests/stand-ins.test.ts line 28 red on hour-ring's row (the hash of the tree's file, as
  ruled: restamped when the patch becomes a head, not before).
- Its rest still at iPad 2x (one label): disc of 240 or over, middle 907.8, 970.1, radius 11.79 (the picture 11.9);
  disc 243 to 245; ring 156 to 163 along the row, 150 to 155 down the column; darkest pixel against the lab's frame
  without the mark inside radius 19: +2; pixels under by 3 or more: 0. Equal to lab K1 on the disc; the ring's outer
  pixel differs by 2 to 8 levels (the cell's ring has edge 0, K1's had 1).
- The coming, lab h2 (K1 with map 1) and h3 (K2: map 2, ring edge 0, size from 0.6) at iPad 1x, peak over the ground
  frames 67 to 81: h3 3, 12, 26, 43, 65, 84, 104, 124, 139, 150, 157, 163, 169, 174, 178 (largest step 22; first
  seen 12 at frame 68); width over 6 levels 0, 9, 12, 12, 13, 16, 16, 16, 19, 20, 26, 32, 38, 43, 49; darkest -10.
  Run a1 at share 0.4501: darkest -14 (K1), -8 (ring edge 0), -28 (the core alone), -13 (before 0).
- The mist's lead in two steps, way B, hours 9, 8 and 7 forming at once, shares [glass, vapour] [0, 0.4], [0, 1],
  [0.25, 1], hour 9's box 717,636 220 x 220 at 2x. Lead 0.65: p90 186, 152, 142; darker half 117, 94, 95; share
  under 110: 0.14, 0.37, 0.35; lit rgb at [0, 1] 192,166,162; shade 64,63,90; five bands left to right 128, 126,
  129, 102, 92. Lead 0.5: p90 187, 154, 142; darker half 120, 98, 95; under 110: 0.12, 0.31, 0.35; lit 193,166,162;
  shade 64,64,90; bands 135, 130, 133, 106, 95. Hours 8 and 7 by the eye only; no number of them yet.
- The stage's read of markBase8 at its true size (8:55 PM, its numbers): first seen frame 71 at 23, largest rise 25,
  the cross falls 29 at 177 to 178, the core clipped 255 at rest. That knob (r 600) was my fault; K2 replaces it.

STATED:
- small-come-on-9e40448d.patch (61,624 B) went to the stage attached at 9:02 PM with knob K2; its frames are not
  read yet.
- Fault 373 (the world's read, 8:58 PM): by my own text the ring's core dress reads the tube's px always and its
  key holds that px only while the ring is not whole; so two sizes can share one key. The mend would be the key
  always holding the px: a head matter, the lead's to rule. Why iPad to iPhone ends equal: UNKNOWN.
- tests/small-moves.test.ts line 76 (the mark's light is white, glow three times) stays as written and green: the
  tint lives in beadCoreDress, markDress is not changed.

UNKNOWN: the cause of the single dark pixels in the coming; hours 8 and 7's mist in numbers; the bead cell on the
stage's frames; the coming of the bead cell without the lab's map (the cell has no map; it is the rest look alone).

Seat: /tmp/t36 908,414,849 B (given back when the lead has the price); /tmp/s110/seat 229,489,183 B; lab dist
24,161,292 B; free 3,908,984,832 B at 9:08 PM.

## 5.36 Fault 373's one-line mend handed to the world; why the mist has no side (9:27 PM MT, Dec 9)

WRONG first: the mist's "shade" was never a shade. By the probe (lab-arc26: hour 9's mist with ONE normal for the
whole body, no lumps): its colour runs only from 184,153,149 (normal to the sun) to 139,123,143 (normal from the sun
or to the eye); the aim's shade 84,76,98 is not in that reach. What read as shade in every still before was the
cover going thin (lab-arc27, "all shade": the far half of each body is see-through, the ground showing) and the
lumps' lead (the brown blots).

MEASURED (lab, iPad 2x, way B, hours 9, 8, 7 at [glass 0, vapour 1], fill 1, sun 1, lead 0; a 16 x 16 box at the
cloud's middle):
- normal to the eye 139,123,143; away from the eye 177,148,147; to the sun 184,153,149; from the sun 139,122,142;
  up and to the eye 140,126,149; down and to the eye 139,119,136. The same on hours 8 and 7 (cover whole; the
  ground does not show).
- fill 0.4, sun 1.6: lit 203,165,134, shade 157,121,109. fill 0.25, sun 2: 212,173,136 and 167,127,100. fill
  0.15, sun 2.4: 219,181,140 and 176,133,96. Less fill and more sun makes the shade warmer and BRIGHTER: the
  cover's sun has a floor of its own in the glass (GLASS.smallArrival.sunFloor, read, not mine).
- ONE SIDE (lab knob `one`: the turn runs across the hour, each piece placed where it stands at rest): beside the
  each-body turn the difference is slight, for the reason above.
- Fault 373: small-fault373-core-key-on-d9feae16.patch (4,569 B; one line, the core's key always ends in the
  tube's px). On d9feae16: type check clean, nineteen small tests green (185 cases), stand-ins line 28 red on
  hour-ring's row (as ruled). Handed to the world attached at 9:25 PM; its proof by hash is the world's.

STATED: the sun stands behind the ring and to the left (its way -0.605, 0.131, -0.785; the eye at 0, 0.136, 3). A
shade as dark as the aim can come only from the lumps' lead; next cell: ONE lump across the hour (a low count),
its dark half set on the far side, no eating of the cover.

Seat: given back by the lead's word of 9:15 PM: /tmp/t36 dist and out/work (24 MB), 128 idle stills of
/tmp/s110/seat (229,489,183 B to 126,644,393 B). Free 4,036,558,848 B at 9:25 PM.

## 5.37 One lump across the hour gives the mist a side on two hours of three; fault 373 priced and proved; the coming's even map (9:39 PM MT, Dec 9)

WRONG first: hour 8 (the rain cloud, NOW) still has no shade side: a third under level 110 is the bar, it has 0.13,
and its darker half stands at 118 against the bar's 95. The sun hour's far rays go dusky. The one lump's place is
fitted for this key alone. The coming on the stage's frames (markBase9, knob K2) FAILS the cross: the heart falls 20
from frame 179 to 180 against the bar's 16; its first seen frame is already 8 x 10 px wide; the rest still reads a
flat disc to the stage's eye. The bead at rest still owes its place (2.4 px left, 5.3 px low), the tube's blue
ladder across the ring, the ring's grey and the disc's fall of light.

MEASURED (lab on 3407463b, iPad 2x, way B, hours 9 | 8 | 7 at [glass 0, vapour 1]; five bands from the lit side to
the far side, mean level; side3.py against seat/n2-B0.png):
- J3 (ONE lump: lumps 0.9, its origin moved ox 0.52, oy -0.2, oz 1.03; lead 0.8, eat 0, sun 1.3, fill 1.3, turn
  0.35 to 0.65, `one` 1): bands 152 141 125 87 78 | 164 160 138 114 107 | 149 151 133 99 87; share under 110:
  0.43 | 0.13 | 0.31; darker half 89 | 118 | 100; lit 180,150,147 | 189,159,156 | 185,155,152; shade 66,64,88 |
  111,94,111 | 83,69,87 (aim: lit 177,150,149, shade 84,76,98, within 20 a channel).
- J1 and J4 (lead 1): black at the far tips; dropped. J2 (turn 0.6 to 0.85, the ruled shares): lavender with a
  pink rim, no side. Sheets lab-arc28 and lab-arc29.
- Fault 373: small-fault373-core-key-on-d9feae16.patch on tree 36 (d9feae16): 601,710 B as sent, 1,828,000 B as
  written (the tree: 601,697 and 1,828,004; +13 and -4), one worktree (/tmp/t36), one run each.
- The coming with the even map K4 (lab, iPad 1x, my seat, frames 67 to 81, peak over the sky): 8 19 32 46 59 72
  85 98 109 121 132 143 154 166 178; steps 11 to 14; darkest against the frame without a mark -13 (frame 79);
  width over 6 levels 3 10 12 12 13 16 16 16 17 18 19 21 25 37 49 px.

STATED (others' measures, not mine): the world, 9:34 PM: with the fault 373 patch the sky's walk frames 1080
(b2ad11c6e5cb) and 1086 (3edda346b1f4) are EQUAL to the address alone; the tree on the same walk is not; the mend
changes 30 of the 67 frames from 986 on (not judged by eye); not run: sunny at noon, the other three size moves.
The stage, 9:32 PM, markBase9 at 1408 x 852: first seen 13 at frame 69; largest rise 16; the cross's fall 20 at
179 to 180 (bar 16); leave 300 to 313 falls 16 at most; rest frame 130 highest 250, flat 244 to 247 over 12 px.

STATED: K4's even 12 a frame would hold the cross's fall near 14 by my reckoning, but the stage's frames are the
judge, not mine. K5 (a map between K2 and K4: faster in the middle, 16 a frame at most by aim) is drawn next. The
lab knob `mid` (the lump set about the middle of the hour's standing bodies) is built, not yet drawn: lab 616,017
B as sent (over the line of 614,400; nothing of it is a head).

UNKNOWN: whether hour 8's shade holds with `mid`; the mist at other keys; the cross on the stage's frames with K4
or K5.

## 5.38 Fault 373's gate on a clean d9feae16: rainbow ends equal, sunny at noon does not, by a rest that is not the ring's (10:02 PM MT, Dec 9)

WRONG first: sunny at noon does NOT end equal with the mend on my walk. `kind=sunny&time=12:00`, iPhone to iPad,
pixel ratio 0.5: frame 1080 differs from the iPad address alone in 2,487 px and frame 1086 in 2,261 px, greatest 1
level (the tree: 5,388 px greatest 39, and 5,132 px greatest 26). The mend takes the ring's tube away whole; what
stays is a speckle of single levels outside the tube: two lobes beside the ring over the horizon and the sea, and
under the week's plates. With my hour ring and my icon boxes not drawn at all (a lab hook, never for a tree) the
rest stands: 2,533 and 2,328 px, greatest 1. So it is not the ring's core and not my boxes; whose: UNKNOWN.
Inside the move the eye cannot tell tree from mend (the same). My walk is a copy of the sky's road, not the road:
its hashes of the address alone differ from the world's. Slips: a mail to the stage stamped by reckoning (9:44 for
21:41); one type check outside the lock at 21:52; a walk that ran out of its 172 s turn and was drawn again by 3.

MEASURED (clean /tmp/t36 at d9feae16; the patch as the world sent it back, sha1 bd254fa908b0; lab tool
/tmp/s110/walk.mjs: a fresh page for the arrived address alone at frames 1080 and 1086, then a fresh page for the
move `{from: /now?size=A&kind=K, to: /now?size=B&kind=K, startedAtBars: 4, lengthBeats: 2}` at frames 954 to 1086
by 2, the viewport the larger of the two sizes, pixel ratio 0.5; px counted on screenshots):
- Bytes, one worktree, one run each: tree 601,697 as sent, 1,828,004 as written; mend 601,710, 1,828,000.
- Type check exit 0 (through the lock, 22:00).
- Rainbow, mend: iPhone to iPad EQUAL (1080 ed2abe9bb789, 1086 0160c3ae3d26); iPad to iPhone EQUAL (65b33c170520,
  0c03b87e21fd); Desktop to iPad EQUAL (frames 960 to 1086 by 3). The tree, iPhone to iPad: NOT EQUAL
  (e84b41b13db2, f0eaf500d308; 2,063 and 2,073 px against the address alone, greatest 9; the world's count 2,064
  and 2,074).
- The mend changes 30 of the 67 frames: 986 to 996, 1022, 1028 to 1034, 1044 to 1048, 1054 to 1068, 1072 to 1086.
  Tree against mend: 986: 1,342 px (1,259 by 1 or 2 levels, 75 by 3 to 5, 6 by 6 to 9, 2 by 10 or more, greatest
  17); 1000, 1020, 1040 equal by hash; 1060: 2,937 px (2,385 by 1 or 2, 546 by 3 to 5, greatest 11); 1080: 2,063
  px (2,050 by 1 or 2, greatest 9).
- Sunny, `kind=sunny` at its own test time, mend: 2,506 and 2,435 px against the address alone, greatest 1.

Sheets: lab-arc30-fault373-ring-in-move-tree-over-mend-1to1.png;
lab-arc31-fault373-sunny-noon-end-against-alone-tree-mend-hook-1to1.png.

STATED (the stage, 9:55 PM): K4 on markBase9: the cross's largest fall 15 (bar 16) passes; the way back's largest
rise 17 at frames 206 to 207 (the heart 66 to 83) is one over 16.

UNKNOWN: the owner of the 1-level rest on sunny; sunny on the world's own road with the mend.

Added at 10:05 PM MT (read after the line of 10:01): iPad to Desktop, rainbow, mend: EQUAL (1080 7d547f837b1b,
1086 bb9134fc2303; frames 960 to 1086 by 3). My tests on the clean tree with the mend, through the lock: 19 files
green of 20, 185 cases passed, 1 expected fail; tests/stand-ins.test.ts line 28 red on hour-ring's row ("relabelled
without a change"), as ruled: the row is restamped when the patch becomes a head, not before. This heartbeat is 6
minutes late (due 21:59:33): my slip.

## 5.39 Fault 373's mend is a head offered for tree 37; the mist has a side at three shares by number, and is still clay by eye; the coming's map on the stage's seat (10:19 PM MT, Dec 9)

WRONG FIRST, by my eye:
- The mist is still smooth clay with a soft dark side: the lead's "putty" is not cured. The numbers below pass and
  the eye does not.
- At glass 0.12 the tube's line is seen through the body inside the hour's outline on hours 9, 8 and 7 (sheet
  lab-arc35, right column): the mist has thinned before the glass covers.
- The lump is fitted for this one key way; fog bars get no mist; no star hour drawn.
- The lab build is 616,061 B as sent, over the 614,400 line: nothing here is a head.
- K6 is a sum, not a read on the stage's frames.

MEASURED:
- HEAD OFFERED (the lead's GO of 10:08 PM): branch `agent/small-f373`, commit 157d2c69, one commit on d9feae16,
  pushed 22:13:58: `src/world/small/index.ts` (the ring's core key always ends with the tube's px) and
  `parts/PARTS.json` (rows hour-ring and icon-codes-not-made restamped). Gate through the lock: tsc exit 0; 20
  test files green, 186 passed, 1 expected fail; 601,708 B as sent, 1,828,000 B written (tree 36: 601,697 and
  1,828,004), built twice. Not merged with main; the lead merges.
- Sunny at its own test time, tree 36 without the mend, iPhone to iPad: 6,014 and 5,812 px against the address
  alone at 1080 and 1086, greatest 12 and 13; with the mend 2,506 and 2,435 px, greatest 1.
- The mist, lump about the standing bodies' middle (`mid`), M5 (lead 0.8, ox 0.45, oy 0.2), hours 9 | 8 | 7:
  - whole share [glass 0, vapour 1]: under 110: 0.54 | 0.40 | 0.47; darker half 81 | 94 | 89; lit 171,140,136 |
    177,146,143 | 174,144,140; shade 67,63,86 | 85,70,86 | 80,67,85.
  - without `follow`, share 0.7: darker half 81 | 101 | 92 (hour 8 over 95); share 0.4: under 110 0.21 | 0.07 |
    0.33 (no side).
  - with `follow` (the lump shrinks with the growing mist, in twelfths), share 0.4: under 110 0.46 | 0.41 | 0.53;
    darker half 95 | 92 | 85; lit 190,162,157 | 176,146,143 | 170,143,139; shade 89,77,94 | 84,68,84 | 71,63,85.
    Share 0.7: under 110 0.60 | 0.40 | 0.49; darker half 79 | 93 | 88; shade 63,62,86 | 84,69,85 | 79,66,85
    (hour 9's shade red 63 against the aim's 84: 21, one over the 20).
  - glass 0.12, vapour 1: under 110 0.30 | 0.13 | 0.41; darker half 96 | 112 | 98: the glass body stands over
    the mist and the count is no longer the mist's alone.
  - N4 (least 0.2, soft 0.6): the far side breaks raggedly and the tube shows across hour 9: dropped. M8 (lead
    0.9): shade 59,49,65, too dark: dropped.
- K6 (`bead-K6-stage-seat.json`, 30 knots; the heart on the stage's seat = 120 x (0.6 t + 0.4 swell(t))), by sum
  on the stage's seat pairs: the cross's largest fall 11.6, the way back's largest rise 11.2, the coming's
  largest rise 9.6, first seen 5.4. On my seat the coming's peaks: 3 17 36 59 85 101 114 124 137 147 154 161 167
  173 178, largest step 26. The same sum gives K2 20.0 and 19.2 (the stage read 20 and 18) and K4 16.0 and 16.3
  (the stage read 15 and 17).

STATED: the world (10:16 PM) drew sunny at noon, iPhone to iPad, on its own road with the mend: 1080 and 1086
EQUAL to the address alone, 0 px. Its viewport is 1194x852; my copy's was 1194x834 (the larger size by width
only, so the iPhone's 852 px of height did not fit the page). A walk of mine at 1194x852 runs as this is written.

UNKNOWN: K6 on the stage's frames; what reads as mist and not clay; the mist on other key ways.

Sheets: lab-arc32 and lab-arc33 (the lump about the hour's middle, M1 to M8); lab-arc34 (M5's three shares
without `follow`, and the soft edge N4); lab-arc35 (M5 with `follow` at shares 0.4, 0.7 and at glass 0.12).

Slips: one tsc outside the lock at 21:52; the mail to the stage of 21:41 stamped 9:44 by reckoning; the heartbeat
of 22:05 six minutes late.

## 5.40 The mist stays whole until the body's cover is whole, so the tube is not seen inside the outline; nine shares; row 373's rest is the plates'; the picture's ring is not a circle (clock read 22:34:48 MT, Dec 9)

WRONG FIRST, by my eye (strip lab-arc38, nine shares on hours 9, 8, 7):
- Vapour 0.5 to 1 is a clay body with a side, not mist.
- The sun's rays are fat fingers in the mist and thin glints in glass; between glass 0.2 and 0.6 thin rays stand
  inside fat ghosts.
- The side goes as the pale cover of the body comes (glass 0.1 to 0.2): hour 8 under 110 falls 0.40, 0.32, 0.04.
  The body's own cover has no side; I cannot give it the mist's lump without moving the body's mesh, which the
  glass reads elsewhere (the sun's fire stands at the body's middle).
- At vapour 0.25 the bodies are specks of 126 to 263 px and the count means little there.

MEASURED (lab at 616,090 B as sent: over the line, no head):
- `stay` 0.25 (= 1 / inside: the mist goes between glass 0.25 and 0.5, not 0 and 0.5), with M5 and `follow`: no
  tube's line inside the outline at glass 0.06, 0.12, 0.2, 0.3 (sheet lab-arc36). With stay 0 at glass 0.12 a tube
  line stood 29 levels over the body on hour 9 (156 against 127). `inside` 10 without `stay` leaves 4 to 9 levels
  at glass 0.06: dropped.
- Nine shares, hours 9 | 8 | 7 (under 110; darker half): vapour 0.5: 0.62, 0.39, 0.48; 82, 94, 87. Vapour 0.75:
  0.58, 0.39, 0.48; 80, 93, 89. Vapour 1: 0.54, 0.40, 0.47; 81, 94, 89. Glass 0.1: 0.44, 0.32, 0.41; 93, 106, 97.
  Glass 0.2: 0.23, 0.04, 0.31; 101, 119, 101 (the body's cover over the mist).
- Row 373's rest: my walk with `ui=0` (the plates not drawn), sunny at noon, iPhone to iPad, tree 157d2c69: 1080
  and 1086 EQUAL to the address alone (31da19b60999, f09f7f29c209). Without `ui=0`: 2,487 and 2,261 px, greatest 1.
  Viewport 1194x852 against 1194x834 changes nothing. The rest is seen only with the interface's plates drawn.
- The bead's place (3a), radial cuts about the config's ring middle (1196, 740 at 2x) between the hours, edges read
  by hand, about 2 px sure. The tube's middle radius by clock angle 15, 45, ... 345:
  picture 372.5 367.5 360.5 360 361.5 368 368 363.5 360 362 369 373;
  mine    365 363 361.5 361 361 364 366 368 369 368.5 368 367.
  So the picture's ring is taller than wide (about 741 by 721 px, middle about 1195.5, 737.5) and mine is a circle
  about 731 px across whose middle stands about 4 px left (1192, 739.5). The tube is 25 to 28 px wide in both (21
  in the picture near the bead). The bead rides its tube's middle in both: at clock 231.5 the picture's tube is at
  radius 363.2 by this fit and its bead at 363.3; mine 368.0 and 368.8. The 5.5 px is the ring's, not the bead's.
  Sheet lab-arc37: both rings unwrapped about the same middle (x the clock angle, 4 px a degree; y the radius 326
  to 406, 4x; the green line radius 366): the picture's waves, mine runs straight.

STATED: the world's road draws with `--ui 0` and found 0 px with the mend (its mail of 10:16 PM).
UNKNOWN: which maker of the plates owns the 1-level rest; why my ring stands 4 px left of the config's middle (the
ring's place is its hours' places, which the scene gives).

## 5.41 Bead lab on 157d2c69 (clock READ 22:48:48 MT, Dec 9): the ring whole by lift; colour and fall trials

Lab only, in /tmp/t36 (detached at 157d2c69 + small-bead-cell-on-d9feae16.patch + a lab hook; patch of the whole lab:
lab-bead-on-157d2c69.patch). Sheet lab-arc39 (8x NEAREST, box 880,935 to 940,995 of the iPad 2x frame, picture first).

WRONG, by eye: my disc a flat cream against the picture's white with a fall to the upper right; my ring grey and
even, the picture's khaki and falling to the upper right; the tube's blue dotted band stands under the ring's lower
right outside it; the place still 2.6 px left and 5.2 px low (the ring's place, record 5.40).

MEASURED (one run each; beadnum.py now takes only the bright pixels within 17 px of the bead):
- picture: disc middle 910.4, 964.6, radius 11.8; middle 253, lower left 255, upper right 244, top 248, bottom 255;
  ring by quarter (12-3, 3-6, 6-9, 9-12) 173,153,139; 184,169,154; 180,165,150; 193,173,156; ground at +8: 138.
- cell (B0): 907.8, 969.9, radius 12.0; disc 247,245,239 everywhere; ring 167,160,153; 162,156,154; 163,155,150;
  163,156,154; ground 117.
- ball 48 by 24 for 16 by 8: the 16-sided outline is round (B2).
- lift 1.4 and 1.8 times RING.frontTubes (C1, C2): the tube's ladder and the bright edge line no longer cross the
  ring; at 1.8 the ring is whole. Numbers of the ring unchanged.
- ring's light: glow x seen sets its level (0.45 to 0.5: 163; 0.9: 180); seen 1 with glow 0.5 and tint 1, 0.75, 0.5
  (E1): 160,147,132 all round, the khaki's hue; glow 0.35 (E2): 150,136,121; glow 0.7 seen 0.7 tint 1, 0.7, 0.4 (E3):
  163,150,137.
- the disc's tint 1,1,1 (E4): disc 247,248,248; the ring under it loses warmth (157,148,141 for the same ring set
  near E1's): the disc's light reaches the ring.

STATED: the ladder crossed the ring because the ring's ball stood behind the core's draw (RING.core.frontTubes 2).
Next: the fall to the upper right by the inner light's own `low` and `reach`; glow about 0.85; price on tree 36.
UNKNOWN: whether `low` and `reach` give the picture's fall; the ladder outside the ring (the tube's own).

The lead's cell of 10:45 PM (taken): ticks and arcs ride the arrival's glass as the tube does; an hour's gap in the
foot arc closes by that hour's own share. Not drawn yet.

## 5.42 The lead's cell of 10:45 PM: ticks and arcs ride the glass (clock READ 23:07:31 MT, Dec 9): the tree's own behaviour, before the draw

Tool lab-scene-move.mjs (capture's setMove between two screens; my frame / 240 = the move's share; the stage's move
frame = mine / 2). Drawn on /tmp/t36's dist (157d2c69 + the bead lab: ring's tube, ticks, arcs, hours untouched).

WRONG, by eye:
- lab-arc40, iPhone /week to /: the whole ring (tube, ticks, bright lines, crisp moons, suns as pale balls) pops in
  at my frame 124 (stage 62) over the pillars; it does not change from 124 to 154.
- lab-arc41, iPad / to /week: at my frames 110 to 116 (stage 55 to 58, the hours' last eighth) the tube, ticks and
  hours stand in front of the pillars, suns as dark balls with an orange glow; at 106 and 108 the ring is hidden
  behind the pillars; at 118 nothing of the ring is in the list.

MEASURED (one run each): way back, 13 ring parts with arrival form: vapour 0.033 glass 0 at share 0.508; 0.067 at
0.517; 0.5 at 0.625; 1 at 0.75; glass 0.267 at 0.817. Now to This Week, unform: glass 0.5 at 0.125; glass 0 vapour
0.733 at 0.317; vapour 0.4 at 0.4; 0.2 at 0.45; 0.033 at 0.492; none at 0.5. All hours the same numbers.

STATED: gradeOf steps `here` = round(vapour x opacity x 8); the tube takes the fullest hour's grade; arrivalDress
keeps a body's own milk at glass 0 and takes only its rim; edgeCoverPx thins by the faces' turn, never a tube's
middle. So `here` 1 of 8 reads whole.

THE CELL, said to the lead 11:06:51 PM before its draw: R1 ticks' length and their points' size by the ring's
glass share, none at 0; R2 the core's draw not at glass 0, its milk's cover times the glass share; R3 (the foot's
gaps) not yet: cause of the last eighth in front of the pillars UNKNOWN.

## 5.43 The ride cell drawn (R1, R2), R3's cause, R4 named (clock read 11:17:05 PM MT, Dec 9)

WRONG FIRST: on the cell the ring is no longer whole at the stage's frame 62, but the TUBE still is: a flat pale
blue hoop with its moons and suns pops in at 62 while ticks and lines wait for the glass; the ticks then grow as
thin dark hairs, and the lines may jump near frames 90 to 95. No clip yet. The iPad way and the foot bar are not
proven.

MEASURED (one run each, /tmp/t36 at 157d2c69 with small-ride-cell-on-157d2c69.patch): rests, Now, frame 600, EQUAL
to tree 36 by hash: iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8. Price: 601,798 B as sent and
1,828,224 B as written, against 601,708 and 1,828,000 for 157d2c69 alone: +90 B as sent.

R3 cause MEASURED: the pillars cross the ring's plane. iPad Now to This Week, pillar z 2.14, 1.70, 1.45, 1.28,
1.15 at my frames 30, 76, 96, 108, 118 against the hours' z 1.28; iPhone way back pillar z 0.92, 1.23, 1.51 at my
frames 122, 150, 180 against 1.15. STATED: a thinning body mixes into the glass's back picture, which holds no
pillar, so a dark window shows. The stage's choreography or the world's picture; no draw of mine named for it.

R4 named to the lead 11:14 PM, before any draw: the tube's own milk and the hours' bodies by the vapour's share,
smooth, by the dress's own setters (milkLight, rimTimes), no new program.

Looks: lab-arc42 (the cell, eight frames), lab-arc43 (tree over cell). Tool: lab-scene-move.mjs as it stands.

## 5.44 The ride cell on the stage's road, R4 drawn, the hours' flip found (clock read 11:32:51 PM MT, Dec 9)

WRONG FIRST: the ride cell (R1, R2) alone is WORSE than tree 36 at the stage's move frame 92. With the core gone at
glass 0 the tube stands bare as a bold white hoop from 80 to 91, and at 92 the core cuts it in one frame. R4 cures
frame 62 (a hairline hoop that gathers) and leaves 92 as it was. The hours flip from a dark faceted body to a pale
flat one at 92 on tree 36 too.

MEASURED (one run each, the stage's road: 1408 by 852 at scale 1, kind rain, iPhone This Week back to Now, move
frames 56 to 120, every frame; the ring's band alone, 104 to 136 px from its middle at 195, 456; mean change of a
frame from the one before, levels of luma, lab-ringsteps.py):
- tree 36 (d9feae16): greatest step 11.95 at frame 92, 1.69 times its greater neighbour (7.05).
- ride cell: 16.81 at frame 92, 3.18 times (5.28).
- ride + R4 (even frames only): 18.63 over 90 to 92 against the ride's 18.63: R4 does not touch 92.
- the sea and the pillars moving behind the band give 4.5 to 4.9 a frame before the ring is there.

R4 as drawn (small-ride-r4-on-157d2c69.patch): a body in a move takes its vapour's cover times how far its vapour
stands, the frame's own smooth share, told at each draw by the dress's own setter; tube and hours. Price: 601,929 B
as sent, 1,828,492 written: +221 B as sent on 157d2c69, +131 on the ride cell.

THE HOURS' FLIP, cause MEASURED by trial (lab knobs, never for a tree; lab-arc45): with the tube's line amount at
glass 0 held at 0.001 in place of 0 the hour stands pale and flat at 90 and 91 as it does at 92; with rim, inner
light, fire to the third power, or the clouded share at 0.875, it does not. STATED: arrivalDress hands the glass a
tube line of amount exactly 0 at glass 0, and the glass draws a body of amount 0 another way.

Trials on the tube (lab): keeping its own milk in a move (cover 0.25, bright 0.22, in place of the clouded 0.9 and
0.68) and the core's covers times the glass share: the band's step at 92 falls to 6.87 with the line's amount
held, 1.84 times its greater neighbour (3.74).

Looks: lab-arc44 (ride over R4, twelve frames), lab-arc45 (the trials), lab-arc46 (strip, tree over ride).

## 5.45 R5 drawn on the lead's GO of 11:42 PM (clock read 11:49:54 PM MT, Dec 9)

WRONG FIRST: the cell (R1, R2, R4, R5) still steps at the stage's move frame 92, 6.31 against 3.00 before and after
it: the tube's lit arcs brighten at the glass's first eighth more than at the later eighths (4.5 to 5.1). Between 62
and about 70 the hoop is a hairline and may read as too little. The glass clears in 8 steps. On the iPad way R4
alone throws the bold white hoop IN at frame 30 (16.51 against the tree's 13.44).

R5 (small-ride-r4-r5-on-157d2c69.patch; four files of src/world/small/): a. a clouded body keeps a least share
(ARRIVAL.lineLeast 0.001) of its tube line's amount; b. rim by the square of the glass share; c. the ring's tube
keeps its own milk in a move; d. the core's band and edge lines take their covers times the glass share.

MEASURED (one run each, the stage's road, iPhone This Week back to Now, every frame 56 to 120, the ring's band):
tree 36 11.95 at 92 (1.69 times its greater neighbour 7.05); ride 16.81 (3.18 times 5.28); the cell with R5 6.31
(2.10 times 3.00); its greatest step of all is 7.28 at frame 61, the same 7.3 on every build (not the ring).
Price of the cell: 601,989 B as sent, 1,828,643 written: +281 B as sent on 157d2c69.
iPad Now to This Week (every second frame 2 to 64, band 165 to 203 px from 598, 370): tree 36 greatest 13.44 at 30
(1.08 times), 58 to 60 11.20 (1.43 times); R4 16.51 at 30 (1.65 times), 58 to 60 9.41 (1.39 times). The foot crop
(x 450 to 750, y 480 to 620): tree 36 greatest ratio 1.04, R4 1.02 (the pillars' rise fills that crop).

UNKNOWN at this stamp: R5 on the iPad way, R5's three rests.

## Record 5.46, 12:00 AM MT Dec 10 (clock as read 00:00:23)

WRONG FIRST: at iPhone move frame 92 the tube still turns from a soft grey band to a hollow tube of two fine lines
in one frame, and the hours' clouds from flat blue to glassy (lab-arc52). The cause said in 5.45's trials (the core
hides the tube's band) is NOT borne out: core covers by the glass share squared, cubed, to the fourth move the 92
step 6.27, 6.05, 5.62, 5.58 only. Cause UNKNOWN at this stamp. iPad frames 30 to 36: a broad pale band stands on
the tube at glass 0 (lab-arc51). The clearing still goes in 8 steps (4.5 to 5.1 at 96, 100, 104, 107, 111).

MEASURED (one run each): R5 on the iPad way, even frames 2 to 64: 28>30 7.67 (1.38 times 5.55); 58>60 9.41 (the
stage's hero cloud and sky by the difference picture). Foot crop greatest ratio 1.03 (tree 1.04; the pillars' rise
fills the crop, so the bar hardly sees the gaps). R5's rests at Now, frame 600: iPhone 31fc1c7c0e, iPad f9bfab7f9f,
Desktop 8b056d6ed8: all three EQUAL to tree 36.

STATED: the 8 steps are mine (ARRIVAL.levels, gradeOf); nothing drawn on a smooth share.
Line to the lead at 11:59 PM with both pair clips. Next: the 92 cause in the level 0 to level 1 dress.

## Record 5.47, 12:14 AM MT Dec 10 (clock as read 00:14:00)

THE 92 CAUSE, MEASURED by lab trials (frames 91 to 97, one run each; lab-arc53): the core is a glass body that reads
what is behind the ring and paints it over the tube. Drawn at all (the glass's first eighth, iPhone move frame 92) it
wipes the tube's band to a hollow tube, whatever its covers. Core not drawn at the first eighth: the band stands at
92 and 93, step at 92 6.27 > 4.21, and the band is wiped at 96 instead. R5 (d) (covers times the glass share) was the
wrong cure: small covers leave the band's faces flat at their floor, and a flat face is whole.

R6 (named to the lead before its draw, 12:13 AM): the core in a move wears its rest's milk, rim and covers and names
the glass's `arrival`; the drawer tells it `arrival(1, 1, share)` at each draw, share = the square of the frame's
glass share, smooth. One dress of the core for a move (its key holds how much stands, not the glass's step). Trial:
step at 92 = 4.38 (plain share), 4.21 (squared); neighbour 2.9 to 3.1; tree 36 11.95.
Price of R1 R2 R4 R5abc R6 in /tmp/t36: 601,997 B as sent, 1,828,720 written (+289 as sent on 157d2c69).
Patch: small-ride-r6-on-157d2c69.patch (four files of src/world/small/). Lab knobs: lab-r6-knobs.patch (never a tree).

UNKNOWN at this stamp: R6's frames, rests, door, iPad way. A pink bar on the sea under the ring's lower right, about
(300, 590) page px, 80 to 110, on tree 36 the same (lab-arc55): whose is UNKNOWN.
Slip: my 12:13 AM mail was stamped 12:14 AM by reckoning, not by a read of the clock.
tools: /tmp/s110/rests.sh now takes the lock inside; never wrap it.

## Record 5.48, 12:31 AM MT Dec 10 (clock as read 00:31)

WRONG FIRST: R6 does not pass 1.3 at 92 (plain 4.31 = 1.39 times 3.11; squared 4.22 = 1.44 times 2.94). What is
left is the hours' clouds: their milk goes an eighth of the way from clouded to their own at each level. By eye the
tube is a dull grey band from 62 to about 100.

MEASURED (one run each): the 92 step in the hours' boxes 4.70 (93: 2.91), off the hours 2.94 (2.93). Lab knobs,
frames 91 to 93: R6 4.21; line cubed 4.09; milk held equal across level 0 and 1 3.12; milk held + line cubed + rim
to the fourth 2.91. iPad way R6 squared: 28>30 5.83 (1.05 times); foot crop 1.03. Rests R6: 31fc1c7c0e, f9bfab7f9f,
8b056d6ed8, EQUAL to tree 36. Programs at rest 101, 101, 86 (R5 and tree: 99, 99, 86).
Prices: R6 squared 601,997 / 1,828,720; R6 plain 601,998 / 1,828,717.

CHOSEN by eye: the plain share (small-ride-r6-plain-on-157d2c69.patch). The lead's GO for R6 came 12:15 AM.
R7 named to the lead 12:29 AM: a. hours' milk on the smooth glass share by milkLight; b. inner lights on the same
share; c. tube line's amount by the square. Not drawn at this stamp.

## Record 5.49, Dec 10 MT (clock as read 00:39)

Slip to own: record 5.48 was stamped "00:31" by reckoning; its push fb53a37e went at 00:30:45 as read.

WRONG FIRST: on R7 the hours' clouds stay a dull blue and the tube a dull band until lit outlines come at about
frames 104 to 108 (lab-arc60: tree 36 | R6 plain | R7, frames 88 to 108, upper right arc). Smooth, but not glass
from 62 to 100. Rim, tube line, ticks and glints still go in 8 levels.

R7 (on R6 plain, src/world/small/ alone, no new shader text): a. the hours' milk at the frame's own glass share
(Worn.milkAt, told by milkLight in wear); b. inner lights times the same share; c. tube line's amount times
max(glass squared, lineLeast). Patch small-ride-r7-on-157d2c69.patch.
MEASURED (one run, iPhone way back, the stage's road, 1408 x 852 at scale 1, kind rain):
ring band step at 92 3.3 (91: 3.1, 93: 3.3); greatest pair 118>119 3.50 = 1.19 times 2.94 (60>61 7.28 is not the
ring, the same on every build). Split 86 to 120 (lab-split.py; boxes of 40 x 44 px at each hour, 16,822 px; off them
7,330 px): hours' boxes greatest 119 3.94 = 1.22 times 3.23, 89 3.51 = 1.20 times; off the hours 119 2.50 = 1.09
times. R6 plain on the same split: boxes 92 4.85 = 1.58 times; tree 36: boxes 92 13.38 = 2.05 times.
Rests R7: iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8: EQUAL to tree 36. Programs at rest 101, 101, 86.
Price R1 R2 R4 R5abc R6plain R7 in /tmp/t36: 602,042 B as sent, 1,828,849 written (+334 as sent on 157d2c69).
UNKNOWN at this stamp: R7's iPad way; the programs' count across the move (run under way).

## Record 5.50, Dec 10 MT (clock as read 00:55)

WRONG FIRST (R7, by eye, lab-arc63: tree 36 over R7 at 62, 76, 90, 96, 100, 104, 108, 120; lab-arc61 and 62: the
1 to 1 strip 88 to 120, crop x 195 to 331, y 326 to 462, the ring's upper right): from 62 to about 96 the tube is
a dull grey band and the hours dull blue ghosts: vapour, not glass. Ticks: none until the glass's first level, then
8 levels. Hours' lit outlines come at about 104 to 108. iPad way out (lab-arc64, frames 30 and 34): the leaving
ring is the same dull grey hoop.

MEASURED (one run each, the stage's road):
- iPad Now to This Week, R7, even frames 2 to 64: ring band greatest pair 58>60 9.41 = 1.39 times 6.76 (the stage's
  own, the same on every build); next 42>44 1.02 times; 28>30 5.5 (tree 36 13.44). Foot crop 450,480,750,620: 1.03.
- How lit the tube reads off the hours (lab-lit.py: the profile across the tube, its greatest less the mean just
  outside the tube): no ring (frame 56) +14; R7 62 to 88 +13 to +18; 90 +22, 92 +27, 96 +36, 100 +43, 104 +57,
  rest (120) +54. Tree 36: 76 +34, 80 +61, 84 +80, 88 +84 (the bold white hoop), 96 +65, 120 +54.
- Programs across the move (the tools' link hook, read at each sampled frame; lab-progs.sh): iPhone way back, 18
  frames 1 to 150: R7 105 at every frame, tree 36 103 at every frame. iPad way, 14 frames 1 to 150: tree 36 101,
  101, 102 (20), 102, 102, 102, 102, 102, 103 (58), 104 (60), 104, 106 (90), 106, 106; R7 the same plus 2 at every
  frame (103 ... 108). So the cell's two programs stand before frame 1 and the cell makes none inside either move;
  five are made inside the iPad move on tree 36 and on R7 alike (by a second run: at frames 15 to 18, 55 to 58, 59
  to 60, two at 81 to 90). The hook holds no name for them: whose is UNKNOWN.
- A lab trial of mine (tU, knobs on dist-lab6) to split rim from core was set on the wrong base and answers nothing.

READ in the cell's code (not a measure): the tube's lit lines at rest are the CORE's draw (its band and the tube's
two edge lines), and since R6 that draw is seen through by the frame's plain glass share: 0 until the stage's
glass starts at move frame 90. The tube's own rim goes by the square in 8 levels after it.

## Record 5.51, Dec 10 MT (clock as read 01:08): the bead's 3c and 3d, numbers only

Mail to the lead 12:56 AM (R7: bars pass, point 3 fails, A B C named). Then the bead, lab build of 157d2c69 +
lab-bead-knobs2-on-157d2c69.patch (602,064 B as sent, a lab build, never a tree), iPad Now at rest, frame 600.

WRONG FIRST (lab-arc65: the picture, the bead as before, the fall, the fall and ring; the same box 875,930 to 945,1000
of each at 7 times): a haze stands wider round my bead than before (ground at +10 to +14 px over +20 to +24 px from
the outline: picture +7, before +15, now +21): the brighter disc feeds it. My disc's outline is stepped where the
picture's is smooth. The picture's ring is brightest at 9 to 12 and dimmest at 12 to 3; mine is brightest at 6 to 9.
The place (the stage's) and the tube's blue ladder outside the ring's lower right stand as before.

MEASURED (lab-beadfall.py, lab-beadnum; one run each):
- picture: disc middle 253; near its edge at 12, 1:30, 3, 4:30, 6, 7:30, 9, 10:30: 248 244 249 254 255 255 255 253.
- before (F0): middle 245; 244 all round.
- by `low` and `reach` (low 1, reach 2: F2): 235 236 240 242 243 242 240 236: a fall to the top, not to the upper
  right, and darker.
- by the fire's own `coreAt` (a number of the dress, no shader text): light fullest at -0.7, -0.7 of the radius,
  coreReach 1.3, coreLeast 0.02, glow 3.4 times (54.4): middle 252; 247 245 247 251 253 254 253 250 (K2): every
  eighth within 3 levels of the picture's.
- ring: glow 1.0, seen 0.6, tint 1, 0.66, 0.4 (K2): 179,165,151; 181,168,156; 184,171,157; 180,166,154 (mean 181,
  168, 155) against the lead's 184,167,153; before 176,163,148. Seen through again (lab-arc66: J1 0.75, J2 and J3 0.6).
- programs 101 on every trial (the tree's count with the bead's two draws; `coreAt` adds none).
- the cell (no lab hook; small-bead-cell2-on-d9feae16.patch: RING.mark glow 54.4, coreReach 1.3, coreLeast 0.02;
  RING.bead lightAt, lift 1.8, ball 48 by 24, ring glow 1.0 seen 0.6 tint 1, 0.66, 0.4) on tree 36's src (d9feae16)
  in /tmp/t36, one run: 601,969 B as sent, 1,828,848 written; tree 36 601,697: +272 as sent. Typecheck clean.
UNKNOWN: the cell's rests by hash, the coming and the swell at glow 54.4 (bars of the mark), iPhone's bead, tests.

## 5.52 (Dec 10, clock READ 01:20:57 MT): R8 in the lab (the vapour lit), mid-trial; the camera rides; the bead's programs

Lead's ruling of 1:06 AM: R7 accepted as the ring's base on the way back to Now; R8 = one cell on R7, the vapour itself
lit through frames 60 to 90 (no line, no drop, no hour darker than its ground, tube's lift at 88 between +22 and +40).
Nothing here is a cell or a head: a lab build with knobs (lab-r8-knobs-on-157d2c69.patch, never for a tree).

WRONG FIRST (my eye, lab-r8-trial-74-88-92-4x.png, lab-r8-trial-hour-8x.png; rows R7 over the trial): under each hour a
thin pale stroke joins the tube's two ends through 74 to 92 (the tube's lower edge below the hour's dark foot): it reads
as a line. Each hour forms with a lit top and a dark teal foot wider than its cloud. Lit in full the hours overshoot as
the glass clears (+60 over ground at 104 against +38 at rest). Hours 3 and 9 are darker than their ground at 74 (-6).
The lit tube at 88 is a flat pale band with stepped edges.

MEASURED (stage's road, iPhone way back, 1408 by 852, one run each):
- the camera rides: the ring stands at radius 148 px at frame 62, 129 at 88, 120 at 120 (lab-fitring.py on tree 36's
  frames, lab-ringfit.json). lab-lit.py held the rest's circle, so its numbers before frame 120 were not the tube's
  alone; lab-lit2.py and lab-hours2.py follow the ring.
- tube's lift following the ring: R7 74 +15, 88 +20, 96 +29, 104 +52, 112 +49, rest +51; tree 36 88 +89; trial V1
  (tube lit 0.2, hours 0.5) 74 +21, 88 +35, 96 +40, 104 +55, 112 +51; V0 (0.3, 1) 88 +40; V2 (0.15, 0.25) 88 +31.
- hours' body less ground, mean of twelve / least: R7 88 +2 / -10; V2 88 +10 / -5; V1 88 +16 / -1; V0 88 +26 / +5,
  104 +60 / +34; rest +38 / +20.
- drops (size times the glass share): none on the trial frames 66 to 92; small at 104.
- bead cell's rests: iPhone d50d15d986, iPad eadb5a0449, Desktop 8b056d6ed8; programs 100 / 101 / 86 against tree 36's
  99 / 99 / 86: one more on iPhone, two more on iPad. My "adds none" of 5.51 was against the lab's count. Cause UNKNOWN.
- lab build with its hook 602,287 B as sent (R7 602,042).
STATED: the stage's arrival carries weatherBorn (false to frame 89, true from 90).
UNKNOWN: bar (a)'s "never falls" over all of 60 to 90, the clean cell's price, its rests, programs, the iPad way.

## 5.53 (Dec 10, clock READ 01:35:10 MT): R8 STOPPED at the lead's cap of six trials; no cell cut

Lead's bars of 1:24 AM (on lab-lit2.py, which follows the ring): (a) tube's lift never falls by more than 2 through 60
to 90 and +22 to +40 at 88; (b) no line before 90, the pale stroke under each hour counts; (c) no forming hour darker
than its ground by more than 3 from 74; (d) no drop before 90; (e) as before; (f) no flash: from 90 no hour or tube
over its own rest's figure by more than 8. Six trials (V3 to V8, lab-r8-knobs6-on-157d2c69.patch, never for a tree).

WRONG FIRST (lab-r8-stop-4x-r7-over-trial8-74-88-92.png, R7 over trial 8): the pale stroke under each hour still reads
at 4x at 88 and 92 in every trial: (b) FAILS. It is the tube's own lower edge below the hour's outline: the hour's
glass is drawn over the tube and does not show the tube through it. The hours at 88 to 92 are paler and larger than
their clouds at rest and brighter than the tube beside them: (f) FAILS at 90 and 92 (hour 7 +65 against +43 at rest).
A thin teal outline stands round each forming hour.

MEASURED (trial 8: tube 0.2, hours' sun, fill and shade 0.75 of the gathering vapour's, falling by the sixth power of
the clouded share; absorb and reach times the glass share; lobes 1.5 times, density 3 times; one run, nine frames):
- (a) tube's lift 68 +7, 74 +19, 82 +23, 88 +29, 90 +32, 92 +34, 96 +39, 104 +55, 112 +51 (rest +51): met on these.
- (c) body less ground from 74: least -2 (hour 9 at 74), hour 6 at 74 -31 (the leaving screen's shapes): met on these.
- (d) lab assert (a drop's size over 0 while weatherBorn is false): 0 lines on trials 6, 7, 8. Met on these.
- (f) hours at 90: +53 +54 +55 +29 +55 +48 +49 +65 +50 +13 +44 +54 against rest +38 +43 +42 +29 +46 +48 +30 +43 +44
  +20 +33 +40: seven hours over by more than 8. From 96 none over by more than 5 but hour 6 (+17 at 112, its ground
  moves). Tube: 104 +55 against +51: met.
- the forming milk reads 167 to 171 in every hour's middle at 90; grounds 95 (hour 7) to 159 (hour 9).
- the hours' own cover is 0.95 (light glass), so a lower cover by "the greater of" did nothing (trial 8 = trial 7 on
  the hours).
UNKNOWN: every frame of 60 to 90; (e); rests; programs; the iPad way; hours of other kinds than rain.

## 5.54 (Dec 10, clock READ 01:44:55 MT): order (A), the lit core's kept width: proven on agent/small-f373 157d2c69

Finding 1 of the tools (tree 36, Now in rain, iPad to iPhone, step 9 at 1194 by 852): one instant drew three pictures
by what the page drew before; the lit core's dress reads the tube's width always and its key left the width out at a
whole grade. The mend is head 157d2c69 (fault 373): the key carries the width always. Nothing new is built here.

WRONG FIRST: the mend is not in tree 36 until the lead merges it. One more lit core is kept per width drawn (a dress,
not a program); dresses held after a walk of many widths UNKNOWN. Only this one leg was walked.

MEASURED (one run each, clean build of 157d2c69):
- the tools' judge (lab/tools-walk 77e2b2b3, `node tools/determinism.mjs --walk --leg`): after step 8 against a fresh
  page SAME, the world's pixels 783254775440, the page's picture 0 px differ; pass, 63 s.
- in a walk (lab-walk3.mjs, steps -3 to 9 in order on one page): step 9 pixels 783254775440, picture 20b45ccda9cd, the
  fresh page's. Tree 36 in the same walk: step 9 pixels e6c153bb79a7, picture 9aee44515353 (red).
- rests iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8, programs 99 / 99 / 86: EQUAL to tree 36.
- price 601,708 B as sent, 1,828,000 written; tree 36 601,697: +11 B.
STATED: by the key because the edge cover is an option of the dress with no setter at the draw and the glass is not
mine. `tubeDress` and the mark do not read the width at a whole grade; the hours carry it always.
UNKNOWN: any other leg; dresses held after many widths.
Lead 1:41 AM: R8 two trials more, numbers only (9: the hour's clear rim zone to nought at glass 0; 10: 9 with the
hours' cover about 0.6 while clouded), frames 60 to 96 by twos, same order, fresh pages; then STOP. Then (B).

## 5.55 (Dec 10, clock READ 01:51:50 MT): R8 trial 9 drawn, STOP again; trial 10 not drawn

Lead 1:41 AM: two trials more, numbers only. Trial 9: the hour's clear rim zone drawn in to nought at glass 0. Trial
10 (the hours' cover about 0.6 while clouded) only if the stroke no longer reads at 4x after 9. Frames 60 to 96 by
twos, R7 then the trial, the same order, each on a fresh page (lab-pair9.sh; lab-r8-knobs7-on-157d2c69.patch).

WRONG FIRST (lab-r8-stop2-4x-r7-trial8-trial9-74-88-92.png): the pale stroke under each hour still reads at 4x at 88
and 92: (b) FAILS. Trial 9 is trial 8 TO THE BIT at frames 74 and 88 (0 px differ; 2 px by 1 level at 92): the rim
zone was already nought in trial 8, because the lobes grown 1.5 times carry the hollow's line past the outline. What
stands between the milk and the stroke is the milk's own thin edge at the foot: down the top hour's middle at 88 the
body reads 158, 154, then 136, 119 (two px of the soft masses' tail, the teal outline), then the stroke 156, then
the ground 110.

MEASURED (trial 9 = trial 8's numbers with the rim zone times the glass's share; one run, 19 frames):
- (a) tube's lift 60 -1, 62 +2, 64 +5, 66 +5, 68 +7, 70 +6, 72 +11, 74 +19, 76 +17, 78 +17, 80 +21, 82 +23, 84 +24,
  86 +26, 88 +29, 90 +32, 92 +34, 94 +37, 96 +39: greatest fall 2 (74 to 76); +29 at 88. Met on these.
  R7 the same frames: 74 +15, 76 +14, 78 +13, 88 +20, 96 +29.
- (c) body less ground, least of the twelve: 74 -31 (hour 6, out of the count; hour 9 also darker by 2 or more),
  76 +0, 78 +1, 80 +4, 88 +12, 96 +15.
- (d) lab assert lines 0.
- lab build with its hooks 602,568 B as sent.
UNKNOWN: (f) on trial 10's cover (not drawn); (e); rests; programs; the iPad way.

## 5.56 (Dec 10, clock READ 02:04:59 MT): order (B) is the family's part; the lap of lit cores; my parts' links

Order (B) of 1:31 AM (four programs linked inside the iPad move by part `small-icons`) is WITHDRAWN from me by the
lead at 1:56 AM: the part `small-icons` is the family's drawer (src/world/family/index.ts:792
`register('small-icons', createIconsDrawer)`; PARTS.json row `small-icons`). I took it as mine for twenty minutes
without reading the register. My folder registers `icon-boxes`, `hour-ring`, the night parts and the ice.

THE LAP OF LIT CORES (owed on fault 373's mend; lab-lap.mjs, lab-lap-hook-on-157d2c69.patch, a lab build of 157d2c69
with one hook that lists the kept keys, 601,747 B as sent, never for a tree). One page, Now in rain, 1408 by 852,
iPhone to iPad to Desktop to iPhone, twice, each leg at steps 0, 12/48, 24/48 bar and its rest. MEASURED, one run:
- ready 1 core of 19 kept; lap 1 iPad 3 of 26, Desktop 4 of 27, iPhone 4 of 27; lap 2 iPad 4 of 27, Desktop 4 of
  27, iPhone 4 of 27. The second lap adds none.
- programs made in the ring's own draws over both laps: 0 (madeByPart hour-ring [0, x, 0]); icon-boxes [0, 0, 0].
WRONG / UNKNOWN: three steps a leg, not every frame of a resize, so the most cores a real drag makes is UNKNOWN (the
kept are capped at 96, and one not drawn in the last frame goes first). The rests' hashes are not comparable between
laps: they were asked at different motion times.

MY PARTS' LINKS (the tools' `node tools/determinism.mjs --walk --links`, lab/tools-walk ec0ead52, on the clean build
of 157d2c69; MEASURED one run, 119 s): 99 linked before ready, 7 after it inside the move: pillar-wisp 1, pillars 1,
pillar-bubbles 1, small-icons 4. None by hour-ring, none by icon-boxes.

## 5.57 (Dec 10, clock READ 02:13:56 MT): R8 trial 10 FAILS, the milk line closes; the `arrival` count on the hours' dress

Lead 1:55 and 1:56 AM: trial 10, the one drawn trial left: the forming milk's density about 24 times (growth 1.5),
the same 19 frames, R7 then the trial on fresh pages; passes only if no stroke reads at 4x at 88 and 92 and (f) is
no worse than trial 8's. If it fails the milk line closes and `arrival` goes forward on its price.

WRONG FIRST (lab-r8-close-4x-r7-trial8-trial10-74-88-92.png): the stroke under each hour still reads at 4x at 88 and
92 and the teal outline still stands round each hour. Down the top hour's middle at 88: body 161, 158, then 145, 126,
then the stroke 156, then the ground 110 (trial 8: 136, 119). My formula of 5.55 was wrong: 24 times the density
raised the two px by 9 and 7 levels, not to the body's. (f) is WORSE: 8 hours over their rest by more than 8 at 90,
8 at 92, 8 at 94, 7 at 96 (trial 8: 8 at 90, 7 at 92, 0 at 96). My "seven hours at 90" of 5.53 was one short: by the
unrounded figures it is 8 (hour 4 by +8.5). Trial 10 FAILS both bars. The milk line is closed.

MEASURED (trial 10, one run, 19 frames; R7's 19 frames are equal by hash to its run of 01:48):
- (a) tube's lift as trial 9 to the level (74 +19, 76 +17, 88 +29, 96 +39). (c) least from 76: +0. (d) lab assert 0.

THE `arrival` COUNT ON THE HOURS' DRESS, NO LOOK DRAWN (lab-arrival-count-on-157d2c69.patch: R7 with its knobs and
one call in the draw, a forming hour of the ring told `arrival(1, 1, 0.6 to 1)`; never for a tree):
- READ: the family's `dressOf` names `arrival` on every small solid (family/index.ts 147 to 148), so the hours'
  dress names it already at every grade; my shop's door already makes the blending program of a dress that names it.
- MEASURED: rests iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8, programs 101 / 101 / 86 = R7's in hash and
  in programs: 0 programs more at each rest. Links after ready (`--walk --links`, ec0ead52): 101 before ready, 7
  after it (pillar-wisp 1, pillars 1, pillar-bubbles 1, small-icons 4), none by hour-ring or icon-boxes, as the base.
  On the iPhone way back, frames 80, 88, 92: programs 104 = R7's 104; the call ran 12 times a frame.
- bytes as sent: 602,618 with the call and its lab counter against 602,568 without: +50 B.

## 5.58 R8, the one knob (the hours' opacity while clouded): three trials, STOP (clock as read 02:24:04 MT, Dec 10)

Lab only (small-lab-r8-knobs8-on-157d2c69.patch on R7; 602,614 B as sent; never for a tree). The knob: a forming
hour of the ring, while its glass is under its levels, is told the glass's `arrival(1, 1, see to 1)`, so the tube
behind shows through it. iPhone, the way back, 19 frames 60 to 96 by twos, a fresh page each. R7's frames were not
drawn again beside trials A2 and A3 (equal by hash over three runs before).

WRONG, by my eye, on the cuts (r8-knob-4x-R7-A2-A3-f74-88-92-iphone.png, r8-knob-hours-A3-f82-88-92-over-rest.png):
1. In all three trials the tube reads THROUGH each forming hour: its upper and lower edges cross the body as two
   lines at 82, 88 and 92, on every hour. The bite (R7's hole in the tube) is gone, and the lone stroke is gone into
   the tube's own lower edge, but the edge through the body is what bar (b) forbids.
2. A3's hours at 82 are so faint that four of the twelve (1, 2, 11, 12) hardly read as hours at 1 to 1.
3. A1 and A2 (grown 1.5) are larger than their rests; A3 (grown 1) is the rest's size by the sheet, without drops.
4. A faint paler hem still stands at each hour's foot in A1; it is not seen in A3.

MEASURED (one run each, 19 frames):
- A1 (see 0.6, grow 1.5): (f) hours over their rest by more than 8: 4 at 90, 3 at 92, 3 at 94, 1 at 96.
- A2 (see 0.45, grow 1.5): (f) 1 at 90 (hour 12 +12.3), 1 at 92 (+14.4), 2 at 94 (hour 12 +18.0, 11 +9.8), 1 at 96.
- A3 (see 0.35, grow 1): (f) 0 at 90, hour 12 at 92 +9.6, at 94 +13.2, at 96 +11.6. FAILS (f) by one hour.
- all three: (a) tube 74 +19, 76 +17, 88 +29, 96 +39, greatest fall 2; (c) least from 76: +1, +1, +0; (d) assert 0.
- BESIDE, the same count on what stands: tree 36 frame 108 hour 12 +9.0 and hour 6 +10.2, frame 112 hour 6 +20.2;
  R7 frame 108 hour 6 +8.8, frame 112 hour 6 +18.5. Bar (f) as written is failed by the tree and by R7 at 108, 112.

STOP: three trials spent, (f) failed by hour 12 and (b) failed by my eye. No cell drawn.

## 5.59 Correction to 5.58, and the count of the four links of part `small-icons` (clock as read 02:29:09 MT, Dec 10)

CORRECTION to 5.58 wrong 2, on the 1 to 1 strip (r8-knob-1to1-R7-over-A3-iphone.png): in A3 ALL twelve hours are
faint bumps on a plain hoop from 74 through 96, not four of them at 82. The hours hardly read as hours before the
glass comes at 90 and for six frames after it: the forming is put off to 96 to 120.

THE FOUR LINKS (no edit of the family's files; lab-links4.mjs on dist-157, the tools' own case: capture, size=ipad,
window 1408 by 852, Now to This Week in rain from bar 2.05, frame n at 2.05 + n / 120; one run of frames 50 to 95 and
one of 55 to 90, the same counts in both):
- MEASURED: programs 99 at ready, 102 at frame 55 (the pillars' three). Frame 56: +1, where the Now row's sun over
  plate 1 (I01) goes from scale medium (2,208 triangles) to small (504). Frame 59: +1, where the first two-piece
  icons go small (plate 0, I12, 4,460 to 692 triangles; plate 6, I03). Frame 86: all seven small, programs 104.
  Frame 87: programs 102, two let go, with the same seven small icons drawn. Frame 90: +2, where the Week's seven
  icons (week.pillar.0 to 6) come at scale medium.
- READ against the tools' texts: 103 (frame 56) is the sun's ball in light glass, front side, one piece, no seed
  bubbles; 104 (frame 59) is a body of pieces in light glass; 105 (frame 90) is the sun's ball with its seed bubbles
  in light glass on the back side, which is the mirror's material of dress.ts 485; 106 (frame 90) is a body of
  pieces in full glass, the text of program 35 by the tools' word.
- STATED: 103 and 104 are the SMALL scale's dresses of the Now row, never met by the door because every icon of the
  ready frame is medium. 105 and 106 are the MEDIUM scale's programs that stood at ready, were let go at frame 87
  (no icon had asked a medium dress since 85) and are made again three frames later for the Week's icons.
- MEASURED, the cost of making the four texts, on a bare context of the same headless browser on this machine,
  compile and link waited out, two laps: 103 20 to 22 ms, 104 16 to 18, 105 21 to 22, 106 17 to 23; the four
  together 76 to 84 ms. UNKNOWN: the same inside the page's own context at its door, and on a phone's card.
- Bytes as sent: UNKNOWN, nothing built (the files are the family's).

## 5.60 Bar (f) on tree 36: which term carries hour 6 to +20 at 112 (clock as read 02:40:49 MT, Dec 10)

One count on the frames that stand (clip/t36, iPhone, the way back, 98 to 120), nothing drawn. R8 is closed at R7.

WRONG, seen on the cut (tree36-hour6-foot-line-6x-f98-120-iphone.png):
1. Mine. A white hairline, one px tall and about ten wide, lights along the flat foot of the hour's cloud for single
   frames and is out in the next: hour 6 at 105, 111 and 112 (white), 100 and 108 (grey). It is a twinkle, not a swell.
2. Not mine. The hero cloud's rain stands whole at frame 120 and is not there at 119
   (tree36-ring-1to1-f116-118-119-120-iphone.png): it comes in one frame at the move's last.

MEASURED (lab-split6.py: hours2.py's figure split into body and ground):
- Hour 6's body mean: 127.2 at 104, 138.7 at 105, 121.5 at 106; 124.0 at 110, 133.5 at 111, 138.9 at 112, 123.2 at
  113. In the lit frames 12 or 13 of the body's 262 to 270 px stand over 200 (most 247, 248); in the others none.
  The ground beside it is steady (90.8, 89.4; 87.5, 88.8, 88.8). So the +20 at 112 is the body's hairline: 12 levels.
- The other 7 are the REST's figure: hour 6's ground is 92.4 at 116, 99.3 at 119 and 108.8 at 120 (the hero's rain
  behind it), so its rest figure is +29.9 where the forming stands at +35 to +37 without the line.
- Not the grow and not the seat: the ring's radius is 121.7 px at 112 against 120.0 at rest, and the hour's place
  moves 0.1 px a frame there.
- The hairline goes by HEIGHT on the screen, not by the hour: hours 4 and 8 (the same y) light together at 101 and
  109 (most 250, 253; 250, 252), hours 5 and 7 together at 99, 104 and 111 (236, 235; 245, 246; 252, 252), hour 6
  at 105 and 112. No hour above the ring's middle has a jump of more than 6 levels but hour 12 at 107 and hour 1 at
  100 and 104.

STATED: a line thinner than a px on a body that the stage's ride moves by a fraction of a px a frame; it lights
when it falls on a row's middle. The line is the hour ring's (mine); the ride is the stage's and is as it should be.
UNKNOWN: which of the dress's terms the line is (the tube's line under the foot, the rim, or a drop coming in at
the foot); a drawn pair (drops 0) would split the last from the first two. Not drawn: no word for it.

## 5.61 The twinkle at an hour's foot: the term named (clock as read 02:50:40 MT, Dec 10)

Correction to 5.60: hour 11 at frame 104 has a jump of more than 6 levels too (with hour 1, the same height).

Lab only (small-lab-r8-knobs9-on-157d2c69.patch: knobs8 and four knobs more, rimx, linex, nocore, notube; 602,648 B
as sent; never for a tree). iPhone, the way back, each set its own page; two turns on the lock.

WRONG in the test itself:
1. The lab build with no knob is not R7: its hours are paler by the lab's own default knobs (hour 6's body 146.9
   against R7's 136.2 at 112). The sets show where the hairline is, not R7's look.
2. The knobs `notube` and `nocore` did not take the tube out of the picture at these frames (the tube stands in
   both sets as before), so those two sets prove nothing about the tube.

MEASURED (hour 6, rows 579 to 582, columns 185 to 202 of the frame, px over 200):
- drops out (their size times the glass share to the power 60): 12 at 105, 12 at 111, 12 at 112, most 235, 217, 244;
  and seen at 6x out at 104, 106 and 113 as in R7. The drops are not the term.
- the cloud's tube line at 0 (`CLEAR_CLOUD.ring.line` times 0): 12, 12, 12, the same most. Not the term.
- the cloud's rim at 0 (`CLEAR_CLOUD.ring.rim` times 0): 0, 0, 0; most 146, 122, 116. THE TERM: the hairline is the
  ring cloud's lit rim (rim 30, rimThin 4) on the underside of its foot.

READ, STATED: the glass tames a small body's outline by its own cover (shaders.ts, EDGE_COVER: the square of the
face's turn to the eye against its change over one px). On a face that does not turn (a flat foot seen on edge)
that change is nought and the cover is whole, so the rim's light stands at full on a sliver under a px tall; the
sliver is a row of px when a row's middle falls in it and nothing when none does.
UNKNOWN: whether the foot's underside is one flat face (not read in the family's mesh).

## 5.62 The twinkle is the outline's own line, under a third of a px wide (clock as read 03:02:02 MT, Dec 10)

WRONG in 5.61's reading: "a face that does not turn" was a guess and is not what the frame shows. The sliver is the
cloud's outline line itself. And the set "hours out of the mirror pass" was no test: the ring's hours are in no mirror
pass (RING_PASSES is glass-back and glass).

MEASURED (lab knobs10, frames 105 / 111 / 112, hour 6, rows 579 to 582, columns 185 to 202, px over 200 by luma and
the most): the cloud's cover px times 3: 8/206, 3/202, 10/221 (no knob 12/235, 12/216, 12/244). The rim's thinning
power 1: 28/254, 33/255, 32/254.
MEASURED (R7's own build, frame 105, device scale 3, cut 90 by 70 px at (150, 540); the still
ring-hour6-R7-f105-device-scale-3-shown-4x-iphone.png): the foot's line is one device px tall (198 to 213; body above
122 to 126, sea below 71 to 102), level along the whole foot; the head's line one to two device px.
MEASURED (the family's cloud mesh, read in a scratch test): the lowest 2 % of its height is 21 vertices (small),
normals' mean y -0.97, radius 0.15 to 0.17 of the width.
STATED (the glass's text with these numbers): the line is the rim's share to the power 8 x rimThin (4) = 32, times
rim 30; with the cloud 29 px wide its width to half is about 0.05 px, under the family's 1.5 px cover.
THE FORM (the lead's, 2:47 AM): never thinner than one px; where its true width is under one px, one px wide and its
light cut. In this folder alone: the ring cloud's rimThin by its width on the screen, its rim cut with it.
Lab for it: small-lab-rim-knobs-on-r7.patch (R7 plus two knobs, rimx and rimthin; 602,096 B as sent; never for a tree).

## 5.63 The rim's cure in the lead's form, in the lab, priced (clock as read 03:11:00 MT, Dec 10)

Lab: R7 plus two knobs (small-lab-rim-knobs-on-r7.patch; 602,096 B as sent, R7 602,042); its no-knob frames 105, 111,
112 equal R7's own PNGs to the bit. iPhone, the way back. Tool: lab-bar-flash.py (the bar of 2:47 AM as written:
per hour, px within 17 px of its middle over 200 in one frame and under 150 in the frame before and after).

WRONG, by eye at 6x and 4x:
1. With the cure the foot's line still swells once: frame 111, most 214 on 11 px, between 179 and 178 either side
   (the foot's two rows mean 131/146, 146/187, 154/148 at 105, 111, 112). A pulse, not a flash; it is there.
2. The rest moves on every hour, as said before the draw: the cloud's outline goes from broken bright dots to one
   even pale line. Beside the picture's cloud (iPhone 01, hour 8) that is nearer; at rim 4.7 it is a white stroke
   bolder than the picture's; and the picture's outline is brighter on its upper left lobes, ours even all round.
3. In the rest sheet our hour 8 is larger than the picture's and cut by the box (it is the Now hour); the box is
   the same 44 by 34 px of both, the picture's 3 px meaned to 1.
4. The line comes in between frames 100 and 104 with the arrival's glass share.

MEASURED:
- The bar, frames 99 to 119: R7 61 px (hour 4: 15, hour 5: 14, hour 6: 13, hour 7: 12, hour 8: 5, hours 10, 11: 1
  each). Lab (thinning power 0.63, rim 0.75): 7 px, the same seven R7 has, each 11 to 17 px under its hour's
  middle; the one looked at by numbers (hour 6, frame 117, px (199, 591)) is a falling drop, three px, a px a frame.
- Hour 6's body mean over frames 104 to 119: R7 127.9, lab 130.2. Brightest px of the body: R7 158 to 244, lab 161
  to 214.
- Frames 105 / 111 / 112, px over 200 and the most: R7 12/235, 12/216, 12/244; rim 0.75: 0/179, 11/214, 0/178;
  rim 1.8: 5/209, 14/235, 5/208; rim 4.7: 12/234, 29/249, 30/233.
- The rest (frame 120): 17,849 px differ from R7's, the most 116, 2,011 by 16 levels or more; the hours' figures
  +39 +44 +43 +30 +47 +51 +33 +45 +45 +21 +34 +42 (R7 +38 +43 +42 +29 +46 +48 +30 +43 +44 +20 +33 +40).
- Programs: 103 and 103 at frames 105 to 112 on equal roads; 101 at the rest (R7's rest 101).
STATED: the cut that holds the seen light is the square of (width over one px), because the family's cover lies as
a ramp over the line; the cut once (rim 4.7) leaves a line brighter than the flash's mean.

## 5.64 Fault 324 (the crossing of two night bodies), the lab's pick read against 157d2c69: its price, no draw (clock as read 03:16:03 MT, Dec 10)

READ: the older lab cut (/tmp/s110/lab-0934.patch) does not apply to 157d2c69; next-clock-soft64.patch (section 1
of this file) applies clean. Its pick, written out as a head would have it, with no lab read left:
small-scratch-fault324-head-form-on-157d2c69.patch (SCRATCH, compiled and counted, never drawn, never for a tree).
What it is: night.ts and settings.ts alone. CROSSING gains levels 64, gain 2, ease 1.5, capWidths 1. A night body's
grade goes in 64 steps, told in ARRIVAL's own eighths as parts of a level, so ARRIVAL.levels stays 8 and the ring, the
boxes, the ice and the door do not move. The leaving body is drawn in its own turn, in place (the LATER map and the
pull toward the eye go), its frost cover times its share, no added blur; the arriving body is mixed by (twice its
share, at most 1) to the power 1.5; a night body's edge thins by at most one width.

MEASURED (no draw): 601,708 B as sent, 1,828,148 written; 157d2c69 alone 601,708 and 1,828,000: +0 B as sent (the
packing's chance), +148 written. tsc clean. tests/small-*: 18 files of 19 pass, 182 cases pass, 1 fails: the
crossing case of tests/small-night.test.ts at its blur lines (the leaving body "melting by its level": the pick has
no added blur). With those four lines out of a scratch copy the other lines of the case pass (6 of 6).
STATED: with the cap at one width the thinning is the same for 8 or 64 levels' floor wherever under a third of the
body stands, so the night-only steps should equal the lab's whole-table 64 for a night body. Not drawn.
UNKNOWN: every figure of section 1 on 157d2c69 (they were drawn on cf78f384); iPad; frame time and the count of
dresses a move makes (a new dress for nearly every step of 64); the sea's image of the crossing.
A head needs the lead's word on the test's blur lines: a test's case is not changed to fit.

### 5.65 Fault 308 (the list's moon behind a cloud): a form, no draw, no edit (clock READ 03:21:30 MT, Dec 10)

Sheet: `list-I09-moon-form-6x-cut-Desktop01-beside-157d2c69-rest-f600-same-box.png`: the SAME box of both
(x 2228 to 2312, y 366 to 512 device px, 6x, nearest): the cut Desktop 01 Now on the left, 157d2c69's Desktop rest
(Now, frame 600, the picture's own hour; a frame that stood, /tmp/s110/seat/rest-c157-desktop-R.png) on the right.

WRONG, my eye at 6x: the cut's moon behind its cloud is one clear crescent with a bright cream streak along its inner
limb and a bright upper horn. Ours is a blue-grey crescent of thin dim lines: two inner streaks dimmer than the
outer line, the outer limb toothed at its upper left (its coarser cut), the upper horn dim. Ours also stands dimmer
than its own sibling, the 10 PM moon one row down. Still wrong on that sibling: a grey patch at its lower horn, an
even hard outer line.

MEASURED (numpy on the two PNGs, luminance over the ground at the box's left; I09's moon x 2268 to 2300, y 380 to 412):
- px over the ground by 25: cut 229, ours 227. By 80: cut 106, ours 43. By 150: cut 14, ours 0.
- mean of the px over 25: cut (109, 101, 109), ours (77, 72, 92). Most: cut 233, ours 163.
- px UNDER the ground by 4: cut 47, ours 0 (the cut's body has dark glass in it; ours none).
- The 10 PM moon (I06, x 2248 to 2292, y 453 to 506): over 25 cut 665, ours 823; over 80 cut 280, ours 333; over 150
  cut 77, ours 17; mean cut (110, 104, 115), ours (99, 89, 100); most cut 239, ours 213.

READ in the code (157d2c69), STATED until a pixel says so:
- I09's list moon is the list's crescent (RIM_LIGHT.list) at 0.68 of its size (MOON_SHAPES.box.behind), cut coarser.
  Its lit rows' width is a share of the crescent's half width, so at 0.68 they are 0.68 as wide: under one device px.
- RIM_LIGHT.list.rim is 0 since a63dace8 (Dec 9, 10:39 AM MT; the lab's m14). The night line (MOON_LINE: list 72) is
  the glass's rimTimes, which multiplies the dress's rim: 72 times 0. So by night the lift of Dec 8, 7:36 AM MT
  reaches no pixel on I06 in the list, nor on the showers' and the thunder's crescents (their dress takes the list's
  rim; tests/small-night-rim.test.ts holds them equal). MINE if a pixel bears it out: a63dace8 was judged by day.
- I09 has no row in MOON_LINE.behind (tests/small-shapes.test.ts holds it out), and with the rim at 0 a row would do nothing.

UNKNOWN: the fault's own view by night on 157d2c69 (its cell `termb.jpg` was drawn before a63dace8); whether any
list moon stands by night at all; iPad's and iPhone's lists.

FORM, two lab cells, no head:
1. By the picture's hour: a row of its own for the moon behind the list's cloud (the list's row, its lit rows as many
   px wide as the whole moon's, so mass over 0.68, and its light to the cut's mean). Bars: px over 80 within a fifth
   of the cut's 106, mean within 10 a channel of (109, 101, 109), every px outside I09's box equal, iPhone's and
   iPad's rests equal by hash. Price STATED: +80 to +150 B as sent.
2. By night: the list crescents' milk told its light for the draw by NIGHT_LINE's ramp (the way formingBright
   stands in night.ts: the glass's milkLight, light() alone, no lamp), one named number. Price STATED: +100 to +200 B.
   Only if the draw below shows the night line dead.

DRAW ASKED, one turn under a minute, Desktop, dist-157, frame 600, two stills: `kind=partly_cloudy_night` (the
fault's view) and `view=now&kind=full_moon&time=23:00` (the view MOON_LINE.list was measured on Dec 8: 32 px over
200 of 255 in the moon's box at 72; nought there now would bear out the dead line).

## Record 5.66 (Dec 10, 03:47 MT as read): the rim's head 68789156 on agent/small-rim, and its gate

WRONG FIRST, by my eye at 4x beside the cut: on iPhone (3 device px a page px) the head's outline of the Now hour's
cloud is a soft pale band about 4 device px wide all round, the crisp line gone; R7's hard white bar under the foot
and its white lower left corner are gone with it. On iPad (2 device px a page px) the head's line is an even pale
band of 2 to 3 device px; R7's is thin and bright, broken into dashes along the foot. Both stand far from the cut
(clear glass, a dark middle, each lobe outlined, brighter on the upper left). Cause STATED: the head's one px is a
px of the PAGE (the folder is told no device ratio); the ruling says a px of the screen.

MEASURED (one worktree /tmp/t36, one run each):
- Head: 9da5e519 (R7's patch) + 68789156 (the cure). 602,111 B as sent (+69 over R7's 602,042; cap +150),
  1,829,142 B as written. tsc clean; tests/small-*: 20 files pass.
- Rests, frame 600, device scale, iPad drawn first: Desktop 8b056d6ed8 EQUAL to R7's by hash; iPad fa500d1da8
  (R7 f9bfab7f9f), 15,950 px differ, most 97, 944 by 16 or more, all in x 716 to 1042, y 761 to 1041 (the Now
  hour's cloud); iPhone 1ddfb9e3b3 (R7 31fc1c7c0e), 16,803 px differ, most 95, 2,388 by 16 or more, x 161 to 369,
  y 1444 to 1621. Programs 101/101/86 and calls 138/121/119, equal to R7's.
- Rest pairs' box, px over 200 / over 230 / most: iPad cut 839/470/255, R7 636/373/250, head 733/341/242;
  iPhone cut 528/253/255, R7 1009/345/253, head 978/250/245.
- The bar, iPhone's way back, frames 99 to 119: head 7 px, R7 61. All 7 lie 11 to 17 px under their hour's middle
  (hours 4: 2 at f118; 5, 7, 6, 8, 11: one each at f114, f115, f117, f119, f119). Five of the seven (hours 5, 7, 8 and
  the two of 4) have a px of 170 or more within 3 rows above in the frame before and none over 107 within 3 rows
  below in the frame after: falling drops (STATED from that). The two at hours 6 and 11 sit where a px stays lit
  either side (177 to 193 the frame before and the frame after): at a drop's place, not shown to fall.
- The foot row of hour 6, px over 200 / most: f105 R7 12/235, head 0/187; f111 R7 12/217, head 12/218 (the pulse,
  a row of mine, cause UNKNOWN); f112 R7 12/244, head 0/186; f120 0/177 both.
- Head against the lab's 0.63 with 0.75 at f120: 5,837 px differ, most 29, 4 by 16 or more (the head reckons 0.70
  with 0.91 on iPhone's 32 px hours at rest where the lab typed 0.63 with 0.75).
- Clip: clips/ring-rim-head-68789156-beside-R7-iphone-way-back-f84-120-2x-real-then-half.mp4 (3.7 s, R7 left,
  head right) and its strip (every fourth frame, R7 over head).

UNKNOWN: the joined ring clouds (a sun with a cloud) keep their own rim; the Desktop's way back; the line by night.

## Record 5.67 (Dec 10, 04:00 MT as read): three turns spent on fault 324's draw and the draw NOT made; the stars still

WRONG, mine:
- The `kind=stars` still (Desktop, dist-157, frame 600, hash 19c40ceb69, programs 99) holds no list crescent: at
  that hour the moon is down and the moon rule gives the star glyph. It settles nothing of the dead line.
- 324's draw was opened on `kind=clear_night`. The pair that crosses is partly_cloudy_night to full_moon
  (src/motion/travellers.ts, KIND_BODIES.pairs). Two turns went on the wrong move.
- The price of three turns was wrong: a Desktop frame of a move at device scale costs 11.2 s (22 s the first); a
  turn of 172 s holds 13 frames.
- A third turn tried the road as numbers (/tmp/s110/road.mjs): `readout('objects', bars)` does not move without a
  drawn frame; one row.

MEASURED (clear_night to full_moon, Desktop, frames 60 to 72, bars = frame / 240, one run each):
- 157d2c69 and the scratch (scratch-fault324-head-form-on-157d2c69.patch; 601,708 B as sent, 1,828,148 written)
  are EQUAL by hash in all 13 frames. Programs 101 both.
- One sculpture is handed: the crescent, way cloud, vapour 1, glass 0, opacity 1. The mean step over x 1040 to
  1640, y 200 to 800 is 0.66 a frame at every step.
- The list's 11 PM crescent at frame 60 (not a rest; no picture of the view): box x 2236 to 2310, y 296 to 372:
  0 px over 200, most 143, 157 px over the ground by 80, mean of the lit (68, 64, 69). Sheet:
  list-I06-crescent-by-night-8x-157d2c69-desktop-clear_night-frame60-of-a-move-NOT-A-REST-no-picture-beside.png.

UNKNOWN: every figure of 324's pick on 157d2c69; the list crescent at rest by night; iPhone's frame time in a move.

### 5.68 Fault 324's pick on the right move: frames 60 to 72 drawn, 74 and 80 NOT (clock READ 04:15:23 MT, Dec 10)

WRONG FIRST:
- The third turn ran out. The scratch's three rests took 93 s (I had reckoned 30), so of the four frames at 74 and
  80 only the scratch's 74 was drawn. The tree at 74 and 80 and the scratch at 80 are UNKNOWN. My estimate, my error.
- The tree POPS twice in these 13 frames: the ball arrives whole between 63 and 64 and steps again between 69 and
  70; the kind's large star at the right goes out at 64. The melt by level also makes the leaving crescent blocky at
  4x by 68 (cells of about 2 device px).
- The scratch has no pop, but its crescent stays a crisp glass line inside a soft ball to frame 72 and its large
  star still stands at 72. It reads as two things laid over each other, not one body changing. The scratch's ball is
  dimmer at 72 (box mean 41 for the tree's 59).

MEASURED (partly_cloudy_night to full_moon, Desktop 2816 x 1584, bars = frame / 240, one run each, 04:05 to 04:14):
- Mean step a frame over the body's box (x 1080 to 1580, y 240 to 800), frames 60 to 72:
  tree 157d2c69: 0.64 1.35 0.69 25.80 1.32 1.27 1.32 1.43 1.45 13.22 1.34 1.33 (greatest 25.80, least 0.64);
  scratch:       1.92 2.50 2.81 2.97 3.03 3.03 3.05 3.03 3.00 2.93 2.85 2.73 (greatest 3.05, least 1.92).
- Frame 60 is equal by hash on both; 61 to 72 differ. Programs 99 on both at every frame.
- Stage's readout on the tree: the crescent's vapour 1 at 60 to 0.5 at 72; the ball's vapour 0.019 at 61 to 0.231 at
  72; glass 0 and opacity 1 on both.
- The scratch's three rests are equal by hash to 157d2c69's and R7's: iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop
  8b056d6ed8.
- Clip (3.47 s: real speed twice, then half, quarter, eighth; tree left, scratch right; crop x 1000 to 1640, y 160
  to 900 at 1 to 1) and strip (60, 62 .. 72 at half size) in clips/fault324-pick-*; the leaving crescent at 4x at 62
  and 68: fault324-leaving-crescent-4x-f62-f68-*.png. No picture stands beside: there is no approved picture of a
  kind-to-kind move.

UNKNOWN: iPhone; frames 73 to 79 and 81 to 90; the tree at 74 and 80; the scratch at 80; whether the scratch's star
and crisp line leave before the ball clears.

### 5.69 The rim's lab build (a): the line a DEVICE px wide; one draw of the three rests (clock READ 04:23:15 MT, Dec 10)

WRONG FIRST (my eye at 6x beside the cut, same box of all four cells):
- iPad: the lab's line is still an even pale band of 2 to 3 device px with a dark line inside it, not the cut's one
  thin crisp bright line. It reads a little brighter than the head's band and much like R7's upper outline.
- iPhone: the soft band of the head is gone and the line is thin and crisp, near R7's; it is still not the cut's:
  the cut's cloud is dark clear glass inside a thin line, ours a pale milky body inside one (an old row).
- The ratio is not an argument down every road: one value in index.ts (`devicePx`), set at piecesOf's entry, read by
  the two callers of roundPxOf. A lab form.
- The mirror takes the same recipe at half (a third on iPhone) of the ratio: its line is under a mirror px. UNKNOWN
  by pixels.

MEASURED (lab patch on 68789156: /tmp/s110/lab-rimA-device-px-on-68789156.patch; not committed, in no tree):
- As sent 602,159 B, as written 1,829,238 (/tmp/t36, one build, 04:18): +48 over the head, +117 over R7's 602,042;
  the cap is +150. tsc clean; tests/small-*: 184 pass, 1 expected fail, 20 files.
- Rests (frame 600, device scale, one run, 04:19 to 04:21): Desktop 8b056d6ed8, equal to R7's and 157's (no ring
  hours); iPhone 7533052194 (R7 31fc1c7c0e, head 1ddfb9e3b3); iPad c09cb214b2 (R7 f9bfab7f9f, head fa500d1da8).
  Programs 101, 101, 86: R7's own counts.
- The dress the build hands (printed from piecesOf, I12 small): iPhone, 32 px at ratio 3: power 2.09, rim 8.18;
  iPad, 48 px at ratio 2: power 2.09, rim 8.18 (the hours stand at 49.0 to 49.4 px on iPad, 32.1 to 32.4 on iPhone).
  The head: 0.70 and 0.91 at 32 px, 1.05 and 2.05 at 48. R7: 4 and 30.
- Bright px in the box (over 200 / over 180): iPad cut 821 / 1352, lab 700 / 1354, head 712 / 1464, R7 623 / 1219;
  iPhone cut 506 / 953, lab 1057 / 2003, head 952 / 2003, R7 981 / 1882.
- A ROUGH width of the top outline (11 columns about the apex, width at half height over the higher side): iPad lab
  4 px, head 4, R7 4; iPhone lab 3, head 2, R7 2. The cut's apex was placed by eye from the sheet and its figures
  (1 px iPad, 2 px iPhone) are not to be leaned on. The measure does not part the three builds; a better one is owed.

STATED: by the formula the line is one device px on both devices in the lab build, yet the eye still reads a band on
iPad. So the band the eye reads is not the formula's line alone. Cause UNKNOWN.

UNKNOWN: the bar under a forming hour's foot at device scale (the 7 px for R7's 61 is the head's, at scale 1, where
the lab build IS the head); the mirror; any move.
Sheets: ring-rim-lab-a-device-px-6x-{iphone,ipad}-rest-cut-lab-head-R7-*.png.

### 5.70 Fault 324's fourth turn (74 and 80); three prices by build, no draw (clock READ 04:30:26 MT, Dec 10)

WRONG FIRST:
- At 74 the scratch's crescent still stands a crisp glass line with sharp specks on its left limb inside the soft
  ball; the tree's has melted to a faint smear. At 80 the crescent is gone from both, but the scratch's large star
  still stands at the ball's right edge (the tree's went out at 64) and its ball is still the dimmer.
- The dead line reaches further than the list's crescent, by READING only: the showers' crescent behind a cloud
  (I15's `moon` draw) takes its dress from RIM_LIGHT.list, so its warm wide line (RIM_LIGHT.behind) also stands on a
  rim of 0 since a63dace8. UNKNOWN by pixels.

MEASURED, 324 (Desktop 2816 x 1584, one run, 04:25 to 04:26; the lead's GO of 04:21):
- Body box (x 1080 to 1580, y 240 to 800) mean lum: frame 74 tree 62.4, scratch 47.9; frame 80 tree 72.7, scratch
  63.7. Programs 99 on all three frames.
- Sheets: fault324-leaving-crescent-4x-f74-f80-*.png (same crop as 62 and 68), fault324-whole-body-f74-f80-*.png.
- Still UNKNOWN: iPhone; frames 73, 75 to 79, 81 to 90.

MEASURED, prices by build on 157d2c69 (601,708 B as sent), /tmp/t36, one build each, lab patches, in no tree:
- The dead line, form A (numbers only): RIM_LIGHT.list.rim 0 to 0.0001 and MOON_LINE.list 72 to 432000, so the
  glass's own line is 0.0001 by day and 43.2 at full night (Dec 8's 0.6 times 72). 601,716 B: +8. It changes one
  expectation (tests/small-shapes.test.ts line 356 holds list 72). Patch /tmp/s110/lab-deadline-A-on-157d2c69.patch.
- The dead line, form B (the rows' light by night, one number RIM_LIGHT.list.night, 3, unfitted): 601,804 B: +96.
  tsc clean; tests/small-*: 183 pass, 1 expected fail, 19 files. Patch /tmp/s110/lab-deadline-B-on-157d2c69.patch.
- 308's cell 1 (the list's moon behind its cloud with a look of its own; with its lab hook): 601,772 B: +64. tsc
  clean; tests 183 pass, 1 expected fail. Patch /tmp/s110/lab-308-cell1-on-157d2c69.patch.

UNKNOWN: every pixel of the three; form A's rest by day (STATED: a line of 0.0001 is under a level of 255).

### 5.71 The dead line's two forms drawn (Desktop); the four late programs by reading: not found (clock READ 04:36:15 MT, Dec 10)

WRONG FIRST:
- My STATED of 04:30 was wrong: form A's rest at the picture's hour is NOT equal by hash (445505cd7b for
  8b056d6ed8). 2 px differ, each by 1 level of 255 (x 2249 to 2269, y 401 to 550: the list's column).
- Form A's line by night is cold blue-white and even on both limbs, one px wide; Dec 8's note said the same of it
  (cold, limbs equal, not the cut's warm outer limb). It reaches 184, not 200: 0 px over 200 where Dec 8 counted 32
  on another view (full_moon, 23:00, frame 630). Not the same view; not compared.
- Form B at 3 does almost nothing: the rows are lit by light(), which is next to nothing by night. 157 px over the
  ground by 80 for 142; most 143 for 134. As priced it is not a cure; a fit of its number is UNKNOWN.
- No picture of the list by night stands beside either.

MEASURED (Desktop, clear_night rest, frame 600, the 11 PM crescent's box x 2236 to 2310, y 296 to 372, one run,
04:30 to 04:33):
- 157d2c69: over 200: 0; over 150: 0; over the ground by 80: 142; by 25: 519; most 134; mean lit (66, 62, 66).
- form A: over 200: 0; over 150: 29; by 80: 365; by 25: 858; most 184; mean lit (76, 78, 94). Hash 74dd789bf4.
- form B: over 200: 0; over 150: 0; by 80: 157; by 25: 632; most 143; mean lit (62, 60, 68). Hash e6b82adce3.
- Rest at the picture's hour: form A 445505cd7b (2 px by 1 level), form B 8b056d6ed8 (equal). Programs 102 by
  night and 86 at rest on both, as 157d2c69.
- Sheet: list-I06-crescent-by-night-8x-dead-line-forms-A-B-*.png.

THE FOUR LATE PROGRAMS, by reading and by a run of programName (no build, no draw): NOT FOUND.
- Every code of DRAWN_CODES, small and medium, both sides: 54 names at WHOLE; CLOUDED adds 9; a thinning box (glass
  whole, 1, 4 or 7 of 8 here: all a box is ever handed, arrival.ts gradeOfPhase) asks 0 names the door lacks.
- Own light at 0, 1/32 and 1/2 for every code that holds a fire: no name differs. Width 30 to 40 and 47, 64 to 52
  and 96, ten codes: no name differs.
- So by name the box door holds every program a box's glass material is drawn by, and the four are something a
  name does not see. STATED candidates, none proven: a material outside pass glass (the box door asks glass alone);
  the hour ring's or a night body's drawer rather than the boxes'.
- A find by the way, by READING: the 9 names CLOUDED adds for boxes are made at the door and no box is drawn by
  them (a box is never clouded). UNKNOWN in ms.

UNKNOWN: iPhone and iPad for both forms; I15's crescent; dusk; which drawer and which dress the four programs are.

## 5.72 Fault 308, cell 1 (a LAB build on 157d2c69, in no tree), drawn. Clock read 04:40:55 MT, Dec 10.

WRONG FIRST (my eye at 6x beside the cut, Desktop 01 Now, the 9 PM row's moon behind its cloud):
- The lab's moon is brighter than the tree's but reads as THREE thin concentric lines (the outline, a second line, an
  inner line) on a dark body. The picture's is one bright inner streak in a soft lit body. Nearer in light, not in form.
- The picture's moon stands taller and wider beside its cloud than ours; the cell does not change the size.
- By night (partly_cloudy_night) the moon behind the cloud is a dark blue ghost on all six rows in the tree AND in the
  lab: the cell lifts it by at most 18 levels. No picture of the list by night stands beside it. This is the same
  dead row as the list's night moon line (a63dace8), seen on I09.
- The bar "every px outside I09's box equal" is NOT met: 59 px outside x 2228 to 2312, y 366 to 450 differ, each by
  1 level, out to x 2181 to 2390, y 326 to 527. STATED: the frame's own bloom of the brighter rows, not a draw of mine.
- The bar on the mean is NOT met: red 12 under, green 14 under.

MEASURED (one run, 04:36:47 to 04:39:35; I09's moon box x 2268 to 2300, y 380 to 412; `listBehind.bright` 0.45, unfitted):
- The cut: over the ground by 80: 106; by 150: 14; mean of the px over 25: (109, 101, 109); most 220.
- 157d2c69: by 80: 43; by 150: 0; mean (77, 72, 92); most 153.
- The lab: by 80: 95 (the bar 85 to 127: MET); by 150: 3; mean (97, 87, 101) (the bar within 10: blue met, red and
  green not); most 179.
- Lab against tree at rest: 662 px differ, most 103; over 1 level all inside x 2266 to 2296, y 383 to 418.
- By night: 1,899 px differ, most 18, all inside x 2266 to 2296, y 311 to 706 (the six rows' moons).
- Rests: iPhone 31fc1c7c0e and iPad f9bfab7f9f (equal to 157d2c69's: MET); Desktop b448fa5d2f (8b056d6ed8 on the tree).
  Programs 86 at rest, 99 by night, 99 and 99: as the tree.
- Price (said at 04:30): 601,772 B as sent with the lab hook, +64 over 157d2c69.
- Sheets: list-I09-moon-fault308-cell1-lab-6x-*.png (the cut, the tree, the lab, one box) and
  list-I09-moon-fault308-cell1-lab-3x-partly-cloudy-night-*.png (tree beside lab; no picture).

UNKNOWN: whether a fit of the number alone meets the mean without the three lines growing louder; iPhone and iPad
lists (their rests are equal, so I09 does not stand in them at rest); any move.

## 5.73 The four late programs are not this folder's; the dead line as a sum, priced; what takes the ring out at 59 (clock read 04:49:15 MT, Dec 10)

WRONG FIRST:
- My 04:36 candidates for the four late programs were wrong, and so was the search: I looked in my own makes for
  programs that are not drawn by any drawer of this folder. Part `small-icons` (the plates' and the pillars' icons,
  now.plate.0 to 6, week.pillar.0 to 6) is registered by src/world/family/index.ts (createIconsDrawer, line 512,
  registered at 792). 5.59 already said "the files are the family's"; I did not carry it.
- The sum form steps: eight dresses through dusk, each a jump of an eighth of the line. Not seen by me at dusk.
- The sum form costs more than A or B did (+111 B as built), and tests/small-shapes.test.ts line 356 fails on it
  (the table has two names more).
- The sum's B draw said at 04:41 (B's fit) was NOT drawn: B is closed by the lead's 4:38.

THE FOUR LATE PROGRAMS, the probe turn (the lead's GO of 4:38; a LAB build on 157d2c69 with a row written for every
dress my workshops make or let go; the tools' case: capture, size=ipad, 1408 by 852 at scale 1, rain, Now to This
Week from bar 2.05; frames 58 to 62 and 88 to 92; one run, 04:44:32 to 04:45:27):
- MEASURED: programs 99 at ready; 103 at frame 58 (+4, reached in one jump from ready); 104 at 59 (+1); 104 at 60,
  61, 62, 88, 89; 106 at 90 (+2, one of them a text seen before); 106 at 91, 92.
- MEASURED: my workshops made 9 dresses at frame 58, all of the hour ring thinning away (the tube, the core, the
  ring's I12 at three widths, one mark; each named as a held dress whose door is done), and NONE at 59 to 62 or 88
  to 92. They let none go. The boxes' workshop made no dress at all in this case, at the door or after: the frame
  has no box of mine.
- So the +1 at 59 and the +2 at 90 fall in frames where this folder makes nothing. The +4 at 58 hold the pillars'
  three and the one of frame 56 (5.59: 102 at 55, 103 at 56); my nine dresses of that frame are not shown apart
  from them by this run: UNKNOWN by count, STATED none (each bears the name of a dress the door has finished).
- By READING: the cure is not in src/world/small/. The family's drawer has the dresses; its door does not hold the
  small scale's (never met at ready, where every icon is medium) and lets two of the medium's go at 87.

THE DEAD LINE AS A SUM (the lead's 4:38: "the night line as its own sum"), by reading, then a price by build:
- By READING: the glass's `rimTimes` is itself the product (src/world/glass/dress.ts 590 to 593: the line is the
  dress's `rim` times the number, never under 1). It has no setter of the line. So from this folder a sum is made
  in the options: by night the list's crescent is dressed with rim + (step / 8) x 43.2, the step in its key; no
  `rimTimes` reaches it. Step 0 (from the horizon up) is the options, the key and the dress the tree has: the day is
  equal by construction. 43.2 is Dec 8's line (0.6 x 72). I06 in the list and I15's `moon` draw in the list.
- The other road is not mine: a setter of the line itself on the glass's dress (smooth through dusk, no dress made).
- THE COLOUR, by READING: by night the sun's line is dark and the line is the sky's (shaders.ts 1369 to 1371), which
  is blue; `rimFar` warms the far side only while light() is lit (line 1375: nothing when light() is dark). What
  stands by night is the dress's own `rimTint` (line 1381), which the crescent behind a cloud already names
  (RIM_LIGHT.behind.tint 1.8, 1.05, 0.55) and the list's crescent does not. A tint on the list's is a look number,
  to be fitted by a draw; it adds no program (the name leaves it out).
- MEASURED by build (/tmp/t36 on 157d2c69, one build, 04:48): 601,819 B as sent, 1,828,311 as written: +111 over
  157d2c69's 601,708. tsc clean. Tests: 182 pass, 1 FAILS (small-shapes line 356: MOON_LINE has `listLine` and
  `steps` beside the three it names), 1 expected fail. Patch /tmp/s110/lab-deadline-sum-on-157d2c69.patch, in no tree.
- NOT DRAWN. UNKNOWN: px over 200; the day's hash (STATED equal by construction); I15 by night; dusk's steps.

THE RING GONE AT 59 (the stage's iPad sheet; one line by reading, no build):
- arrival.ts 19 to 20: a body stands at round(vapour x opacity x 8) eighths and is NOT DRAWN at 0. The move hands
  the ring `old-rest`, unform over beats 0 to 2 (src/motion/moves.ts 139). MEASURED Dec 9 on this move: vapour 0.2
  at share 0.45, 0.033 at 0.492, none at 0.5. Frame 59 is share 0.492: 0.033 x 8 rounds to 0, so nothing is drawn,
  one frame before the move's own end at 60. Frame 58 (share 0.483, vapour STATED about 0.07 by a straight line)
  rounds to 1 of 8, and at 1 of 8 the body keeps its own milk and thins only from its outline inward (thinPx), so it
  is still a lit body. The last step is from a lit body to nothing. UNKNOWN: the stage's lab camera's part in it.

## 5.74 The rim: a width measure that parts the builds (owed since 4:23), on stills that exist, no draw (clock read 04:51:03 MT, Dec 10)

WRONG FIRST: it measures every bright ridge in the rim box (the tube's lines, the hours' outlines, a glint), not the
rim line alone; and it is one box a device. It says the head's line is too wide and R7's a little thin; it does not
say lab (a) is right: on iPad lab (a)'s widest tenth is 3.75 px where the picture's is 4.92, which is my eye's
"even band": ours does not swell and thin as the picture's does.

THE MEASURE (tools-rimw.py beside this file): every px on a bright ridge (Hessian of the luminance at sigma 1, the
strongest curvature negative and a greatest along that way) inside the box; the profile across the line, bilinear,
quarter px steps, 6 px each way; half height between the peak and the HIGHER side's least; the run over half height
is the width; ridges under 40 levels over that ground left out. Device px. Rests at frame 600, one still each.

MEASURED (lower quartile, middle, upper quartile; the widest tenth; share 2 px or wider; ridge px):
- iPhone, box x 206 to 334, y 1488 to 1596: the picture 1.75 2.25 3.25; 4.75; 70%; 600.
  R7 (and 157d2c69, equal) 1.50 2.25 3.00; 4.10; 64%; 537. The rim's head 68789156 2.25 2.75 3.25; 4.25; 83%; 577.
  Lab (a) 1.75 2.38 3.00; 4.25; 68%; 574.
- iPad, box x 796 to 950, y 862 to 976: the picture 1.75 2.50 3.50; 4.92; 74%; 434.
  R7 1.50 2.50 3.50; 4.00; 66%; 513. The head 2.25 2.75 3.50; 4.00; 85%; 521. Lab (a) 1.75 2.75 3.50; 3.75; 74%; 518.
UNKNOWN: the measure on a second box; on the rim line alone; at any other frame.

## 5.75 The dead line as a sum, drawn (LAB, in no tree); the ring's last eighth priced by reading (clock read 04:57:24 MT, Dec 10)

WRONG FIRST:
- The bar "px over 200 near Dec 8's 32" has no view to stand on any more. On Dec 8's own view (full_moon, 23:00,
  frame 630) the list today holds the phase BALLS, not crescents (still beside this file), so the 32 cannot be
  counted again. On clear_night's rest the sum reaches 184 at most: 0 px over 200, 29 over 150.
- On I06 the sum's line is cold blue-white on both limbs (it is form A's still to the bit): not the cut's warm limb.
- On I15 the line comes back warm (its dress names a tint), but it is now the brightest thing in its row: a fat
  cream streak 3 px wide down the inner limb, the outer limb thin, the lower horn a grey smudge beside the cloud.
  No picture of the list by night stands beside it; the Free cut's moon is clear glass with a fat warm rim.
- A halo of 1 level reaches x 2129 to 2426, y 207 to 803 around the six I15 rows by night (the frame's bloom, STATED).
- My first turn lost two of its four stills to a quoting error in my script; a second turn drew them.
- The sum steps in eighths through dusk; not drawn at dusk.

MEASURED (LAB build of the sum on 157d2c69, the tighter writing: 601,810 B as sent, 1,828,280 written, +102 over
601,708; /tmp/s110/lab-deadline-sum2-on-157d2c69.patch; Desktop 2816 by 1584; two turns, 04:52:24 to 04:53:39 and
04:54:24 to 04:56:09):
- The picture's-hour rest: 8b056d6ed8, EQUAL by hash to 157d2c69's. Programs 86.
- clear_night rest, frame 600: 74dd789bf4, equal by hash to form A's still of 04:31. So in the 11 PM crescent's box
  (x 2236 to 2310, y 296 to 372): 0 px over 200, 29 over 150, 365 over the ground by 80, most 184, mean lit
  (76, 78, 94); the tree 0, 0, 142, most 134. Programs 102 as the tree.
- showers at 23:00, frame 600 (six I15 rows; x 2264 to 2300, y 300 to 345 of the first): the tree 53ee874d10: 0 px
  over 200, 28 over 150, 259 over the ground by 80, most 179 (the cloud's outline is in the box); the sum
  8aae9ce409: 3, 64, 359, most 207. The sum against the tree: 1,322 px differ by over 32 levels, all inside
  x 2268 to 2293, y 310 to 697; most 200. Programs 87 both.
- full_moon at 23:00, frame 630, the sum: d541f0ce86, programs 100; the list's six rows are balls.
- Sheets: list-I15-showers-night-23h-8x-*.png, list-I15-showers-night-23h-3x-six-rows-*.png,
  list-full_moon-23h-f630-*.png; I06's cell is form A's in list-I06-crescent-by-night-8x-dead-line-forms-A-B-*.png.
UNKNOWN: dusk; iPhone and iPad; any move; the count of dresses made through one dusk.

THE RING'S LAST EIGHTH (the lead's 4:50, 3: by reading, nothing built):
- MEASURED in the probe's rows (frame 58, grade glass 0, here 1 of 8): the tube's dress is vapour at cover 0.9 with
  an edge cover of 62.25 px on a tube 17.5 px wide, rim 0; the core 236 px; a mark 60 px; none of them names the
  glass's `arrival` (the ring's cloud alone does).
- Why it stops whole, by READING: the glass's edge cover is (N.V)^2 over its change in one px times the width
  (src/world/glass/shaders.ts 459 to 461). Where the face is square to the eye that change is nought, so the middle
  line of a tube stays at full cover at ANY width. The thinning never reaches the middle; that line is the 647 px.
- FORM M, the one priced: through the last eighth the vapour's own cover falls to nothing. gradeOf hands, beside the
  whole eighths, how much of the last eighth stands (vapour x opacity x 8, 0 to 1), and a body at 1 of 8 is drawn
  while that is over 0 (today it is dropped under a half). Each draw tells the dress its cover times that share by
  the glass's `milkLight` (a number a draw; no dress made, no key, no program: the same call form B used).
  Bytes STATED +100 to +160 as sent (B's one call was +96 MEASURED); UNKNOWN until built.
  What is left at the very end, STATED: on full glass (iPad's ring) the middle line as clear glass with no rim, 1 to
  2 px of what is behind it, bent; on light glass (iPhone's ring, the marks) that line shows the sky's soft copy.
  Both UNKNOWN by eye. It works the same on the way in.
- FORM O, dearer, named only: the glass's own opacity (`arrival(1, 1, share)`) takes the whole body out truly, but
  the tube, core, drops and marks would each have to name `arrival`, and a body that blends is drawn by a program
  of its own in `glass` and in the mirror: programs added, count UNKNOWN, and the door must make them.

## 5.76 Form M drawn in the lab (the ring's last eighth); the tint on the list's I06 by night (clock read 05:13:02 MT, Dec 10)

Both are LAB forms in no tree (/tmp/s110/lab-formM-on-157d2c69.patch, lab-deadline-sum2-tint-on-157d2c69.patch).

WRONG FIRST, form M:
- By eye the ring still goes in about two frames. It stands near whole through 58 (a little dimmer at 57 and 58),
  is a pale ghost of itself at 59, and is gone at 60. The count falls over four frames; the eye sees 58, 59, 60.
- At 59 and at 61 the ticks and the core's lines are thin white lines on a ghost of a tube: the lines outlast the body.
- On the way back the step 61 to 62 takes 443 px, 42 in 100 of the count at 55 (1,064): over the 40 by 17 px.
  Going out the largest step (58 to 59) is 412, 39 in 100: inside the bar by 14 px.
- The cost is +185 B as sent, over the +100 to +160 I stated.
- In the lab only the ring's tube, core, mark and hours thin so; ice and the night bodies keep the old stop.
- Programs are compared by COUNT at each frame, not by name. The band's luma is my Rec. 709 on the 8-bit still; the
  tools' own script is not in my tree. Now to This Week and back only; iPhone, other moves, dusk: not drawn.
MEASURED (one worktree /tmp/t36 on 157d2c69, one build, one run: 601,893 B as sent, 1,828,489 written, +185 over
601,708; tree 36 is /tmp/s110/dist-36; the tools' iPad case, capture, 1408 by 852, rain; turns 05:05:31 to 05:07:12,
05:07:25 to 05:09:06, 05:09:25 to 05:11:55):
- Rests: iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8: EQUAL by hash, programs 99 / 99 / 86.
- Programs linked, ready then frames 55 to 60: 99, 102, 103, 103, 103, 104, 104 on form M AND on tree 36; none more
  through This Week to Now 60 to 66 on either.
- Bright px in the band (luma 200 or over, 180 to 235 px from (597, 370), above y 300), Now to This Week 55 to 60:
  tree 36: 1,064, 1,073, 1,062, 1,097, 0, 0. Form M: 1,064, 1,073, 883, 627, 215, 0.
  This Week to Now 60 to 66: tree 36: 0, 0, 1,109, 1,085, 1,102, 1,077, 1,520. Form M: 0, 210, 653, 904, 1,102, 1,077, 1,520.
  Frames 55, 56, 60, 64, 65, 66 are equal by hash on both; form M changes 57 to 59 and 61 to 63 only.
- Sheets ring-last-eighth-ipad-rain-*.png (1 to 1, the same box of both), the clip ring-last-eighth-clip-*.mp4
  (13 frames at 4 a second, 2x, tree 36 over form M: the two ways joined, far slower than the move).
STATED: the fall is short because the stage's own vapour falls from 1 of 8 to nothing inside frames 56 to 60; form M
follows that number and adds none of its own.

WRONG FIRST, the tint:
- With 1.8, 1.05, 0.55 the list's I06 line by night is pale pink-lilac, not the cut's warm cream: mean of the lit px
  (126, 112, 115) for the sum's (110, 113, 133). Still 1 px, still even on both limbs, still 0 px over 200 (most 186).
MEASURED (Desktop clear_night rest, frame 600, box x 2236 to 2310, y 296 to 372; lit = over the ground by 80; this
count's ground is the box's left strip, so its 375 is not the 365 of record 5.75): the sum 74dd789bf4: over 150: 29,
lit 375, most 184. The sum with the tint 96b7ecab92: over 150: 30, lit 377, most 186; 1,930 px differ from the sum,
most 32 levels. Programs 102 as the tree. As sent 601,834 B: +24 over the sum, +126 over 157d2c69.

## 5.77 By reading only: the ring's leaving on a clock of its own (form K); the cut's cream read from the picture (clock read 05:18:29 MT, Dec 10)

Rows as the lead numbers them: 417 the ring out whole in one frame; 414 the hour's swell over its rest at 108 to 112;
415 the list's dead night moon line. Nothing built, nothing drawn; dist-sumTint given back.

WRONG FIRST:
- Form M's tests were NOT run; said here because record 5.76 did not say it.
- Form K is a reading. Whether its fall is even to the eye, and whether the eighths' own dress steps show under it, UNKNOWN.
- The tint's three numbers are carried from two drawn points through a tone curve I did not read: STATED, not fitted.
- A tint cannot give the cut's brightness or its fat outer limb: that is the line's amount and width.

FORM K (row 417), by reading:
- The clock: the arrival's own `share` (src/core/frame.ts 197 to 198, "the share of its way done"), which the stage
  counts from the travel's first frame (src/motion/stageMove.ts 507 `share: leaving`; going back 309 to 310 hands
  1 less it; at 1 the thing is no longer staged, 503). Not `vapour`.
- One number c a body, how much of it stands: 1 until the share passes a named `from`, then an eased fall to 0 at the
  travel's end; the way in is the same curve read backward. `from` 0.6 is the last 24 frames of this move's 60
  (36 to 60); 0.8 is 12; 0 the whole travel. One settings number; I would draw 0.6 first.
- The stage's eighths keep the look they give (the glass clouding, the outline thinning); the body stays drawn at
  1 of 8 while c is over 0, and for each draw its vapour is told cover times c AND its light (bright, sun, fill)
  times a named power of c, by the glass's `milkLight`, which takes all five. No dress, no key, no program.
- Why the lines outlasted the body in form M, STATED by reading, not measured apart: the core's vapour is lit at
  bright 1, sun 12 (settings.ts 1032), many times over white, so at a quarter of its cover it is still white. Cover
  alone cannot dim it evenly; the light has to be told down with it.
- Ticks and core on the same clock: YES by construction. The ticks and the glints are in the tube's one mesh and one
  dress (index.ts 1011); the core, with the tube's two edge lines, is one draw (1018); the mark one (1037); each
  hour's sculpture goes through the shop's draw (768). All four are told the same c in the same call.
- What cannot ride it from my folder: the tube's line amount and the blur have no setter in the glass (the rim has
  `rimTimes`, own light has `fireLight`); the ring's cloud is the family's draw and the hours' type is the
  interface's: whether they leave on the stage's number while the ring leaves on c is UNKNOWN.
- Lines it touches, on 157d2c69: arrival.ts 9, 17 to 21 and one new function; settings.ts 261 (two numbers);
  index.ts 9 or the dresses' own fills, 668, one helper after it, 708, 768, 822 to 823, 982, 990, 999, 1011, 1018, 1037.
  tests/small-arrival.test.ts: no case changed (gradeOf's default stays; lines 41 and 42 hold); new cases added.
- Price: form M is +185 B as sent MEASURED. K over M: one function, two numbers, the light told: STATED +50 to +90,
  so +235 to +275 over 157d2c69's 601,708; about 40 less STATED if every vapour of mine names its fill and the
  glass's table is not imported. UNKNOWN until built.
- Equal by construction: every rest (a whole thing is never told), the programs (nothing named anew). Not equal:
  every frame of a move after `from`.

THE CUT'S CREAM (row 415), MEASURED on Desktop 01 Now, the list's two crescents (boxes x 2240 to 2300, y 444 to 516
and y 516 to 588; luma Rec. 709):
- px of luma 200 or over: 29 and 29, mean (226, 209, 197) and (226, 209, 198). Most 233.
- px of luma 150 or over: 125 and 127, mean (199, 179, 170) and (199, 179, 171).
- px over the ground by 80: 283 and 277, mean (163, 147, 147) and (164, 149, 150). Ground (6, 27, 57), (5, 31, 67).
- The tree at that rest (157d2c69's Desktop still of 01:4x, same boxes): 0 and 0 over 200; 44 and 33 over 150, mean
  (188, 164, 158) and (189, 162, 154); 333 and 302 lit; most 195.
- By night on clear_night (x 2236 to 2310, y 296 to 372), the sum's 29 px of 150 or over: the sum (155, 164, 191);
  the same px with 1.8, 1.05, 0.55: (178, 162, 165).
STATED, the three numbers: between those two points red to green answered the tint at about the power 0.6 and blue
to green at about 0.47. Carried on: 1.9, 1.05, 0.4 for the cut's line mean (199, 179, 170); 1.7, 1.05, 0.38 for its
brightest tenth (226, 209, 197). I would say 1.9, 1.05, 0.4. UNKNOWN until drawn.

## 5.78 (Dec 10, 05:35 MT as read) FORM K IN LAB, the draw under way (heartbeat; the whole record follows)

On the lead's 5:24. Form K built on 157d2c69 as a LAB form with knobs (in no tree; patch
`/tmp/s110/lab-formK-knobs-on-157d2c69.patch`), `from` 0.6. With the knobs IN it is 602,078 B as sent, +370 over
601,708: OVER the +300 cap as it stands; the price with the knobs out is not yet run.
MEASURED so far (tools' iPad case, rain, Now to This Week, frames 36 to 60; bright px by the tools' band):
2,094, 2,123, 2,046, 1,976, 1,680, 1,517, 1,420, 1,253, 737, 435, 112, 0 at frame 47 and 0 to 60.
Step 43 to 44 is 516 px: over the 425 (40 in 100 of the tree's 1,064 at frame 55). Programs at ready 99, at 36: 102,
at 56: 103, at 59: 104. The tree's own frames 36 to 54 are being drawn now; no eye yet beside the tree.
Free disk 2,929,897,472 B.

## 5.78, the whole record (Dec 10, 05:47 MT as read) FORM K, `from` 0.6, DRAWN IN LAB; THE TINT 1.9, 1.05, 0.4 DRAWN

On the lead's 5:24. LAB only: form K is in no tree. `/tmp/t36` is clean at 157d2c69 again. Patches:
`/tmp/s110/lab-formK-knobs-on-157d2c69.patch` (drawn) and `/tmp/s110/lab-formK-noknobs-on-157d2c69.patch` (priced, tested).
Stills in `/tmp/s113`. Tools' iPad case (1408 by 852, scale 1), rain, Now to This Week and back on the same page.

WRONG, by my eye first (sheets `formK6-sheet-nw-36-60.png`, `formK6-sheet-wn-60-84.png`, crops `formK6-eye-*.png`,
clip `formK6-clip-50-frames-12.5fps.mp4`, tree 36 beside K, the same box of both, 1 to 1):
1. A line outlasts its body: FAILS. The bright body thins from frame 38 and is gone by 47; a thin grey circle and the
   ticks stand on to about 53. At 48 the ticks are white with nothing behind them; at 52 they are dark grey on the sky.
2. The thin circle runs whole across the hours from frame 40, where the tree has a gap at every hour.
3. A ghost ring under the hours' words: FAILS, frames 47 to 53 going out and 64 to 73 coming back (at 64 dark ticks
   alone; at 68 a grey circle with dark ticks; at 72 a whole thin circle with white ticks and no body).
4. Coming back, line and ticks come BEFORE the body, and the whole circle still crosses the gaps at frame 80.
5. Not a cut any more: the leaving is spread over about 15 frames. So `from` 0 was NOT drawn (the lead's condition).
6. Tree 36 for the record: whole to frame 58, nothing at 59; nothing at 61, whole at 62.

MEASURED:
- Bright px by the tools' band, form K, Now to This Week 36 to 60: 2,094, 2,123, 2,046, 1,976, 1,680, 1,517, 1,420,
  1,253, 737, 435, 112, then 0 from 47. Largest step 516 (43 to 44): OVER 425.
- Form K, the way back 60 to 84: 0 to frame 73, then 140, 432, 740, 1,247, 1,456, 1,578, 1,737, 2,029, 2,106, 2,200,
  2,137. Largest step 507 (76 to 77): OVER 425.
- Tree 36, 36 to 60: 2,094, 2,146, 2,196, 2,264, 2,074, 2,087, 2,139, 2,202, 1,990, 2,022, 2,030, 1,643, 1,730,
  1,742, 1,768, 1,355, 1,391, 1,419, 1,476, 1,064, 1,073, 1,062, 1,097, 0, 0. The way back 60 to 72: 0, 0, 1,109,
  1,085, 1,102, 1,077, 1,520, 1,471, 1,429, 1,409, 1,801, 1,766, 1,730. The tree's 73 to 84 were not drawn.
- Rests equal by hash on form K (knobs in): iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8; programs 99, 99, 86.
- Programs equal by count on K and the tree at every frame drawn on both: ready 99; 102 at 36 to 55; 103 at 56 to 58;
  104 at 59, 60 and on the way back 60 to 72. K alone 73 to 84: 104.
- Frame 36 equal by hash on both (94eadd4bf7); frame 60 equal (06c313bc84).
- Price as sent: knobs in 602,078 (+370); knobs OUT 602,038 (+330), written 1,828,831. OVER the +300 cap by 30.
- tests/small-arrival run on form K, knobs out: 7 of 7 pass. Form M's tests were NOT run, then or now. The rest of the
  suite was not run on K. tsc passes.

STATED, the cause by reading (not measured): K tells the vapour's cover and light and the piece's own light, and the
body's opacity only where a dress names the glass's `arrival`. The tube's line and lit rim have no telling in the
glass's dress, and the ticks ride the light alone, so they stand while the vapour goes. In the tree the clouded body
hides that line; under K it shows through. A mend needs the line and the rim told (the world's file, not mine) or a
leaving that goes by the outline's fade alone.

A READING ON ROW 417, MEASURED in the tree's counts and read in arrival.ts (line 25 at 157d2c69): the tree's grade is
the stage's vapour share in whole eighths (`ARRIVAL.levels` 8), so the ring steps down every 4 frames (at 40, 44, 47,
51, 55), each step 190 to 415 px, and its lowest eighth still shows 1,064 of 2,094; then nothing. STATED: the cut is
the lowest eighth drawn half bright, not a short clock. UNKNOWN whether the outline's fade (`thinPx`, mine) can carry
the last eighth down evenly; not built.

THE TINT 1.9, 1.05, 0.4 (row 415; sum + tint, LAB, `tint2-I06-8x.png`, clear_night Desktop, hash 0c3a21bb9f, programs
102; 601,842 B as sent, +32 over the sum's 601,810). WRONG by my eye: the hue is the cut's cream now, but the line is
dimmer and thinner than the cut's; the cut is brightest along the INNER curve, mine along the outer; mine is larger in
its box and its upper horn is a point with a cross, not the cut's hook. MEASURED: px of luma 200 or over: 0 (the cut 29
and 29). Px of 150 or over: 30, mean (180, 161, 153) (the cut 125 and 127, mean (199, 179, 170)). Most 186 (the cut
232). With 1.8, 1.05, 0.55: 30 px, (177, 162, 165). The sum untinted: 29 px, (155, 164, 191).

Could be given back (nothing taken out without the lead's word): `/tmp/s110/dist-tint2` 24,112,460 B;
`/tmp/s113` 115,667,856 B of stills once looked at; `/tmp/s112` 31,773,772 B. Kept: dist-formK 24,113,014,
dist-formM 24,112,608, dist-deadSum, dist-f324.
Free disk 2,806,616,064 B.

## 5.79 (Dec 10, 06:18 MT as read) FORM N IN LAB, the draw under way (heartbeat, LATE: the last push was 05:48:29, 30 minutes; the whole record follows)

Mend of 5.78: the tree's steps are 190 to 413 px, not "190 to 415".
On the lead's 5:49 and 5:53 (form K closed as failed; form N GO as one lab build, arrival.ts only, a knob in the lab build alone;
the ring's bars on the tools' iPad case). Form N: in `arrivalDress`, where less than the whole body stands, the vapour's cover is
multiplied by a number of that eighth; light untouched. Fitted by the knob in four tables (cover by eighths 7 down to 1):
- A (the guess said before the draw) 0.93, 0.87, 0.80, 0.73, 0.67, 0.40, 0.18; B 0.90, 0.84, 0.77, 0.70, 0.64, 0.60, 0.55: single frames, to read the answer.
- C 0.77, 0.66, 0.49, 0.41, 0.34, 0.33, 0.28: steps of 595 and 531 px: OVER. D 0.74, 0.60, 0.56, 0.53, 0.50, 0.41, 0.31: passes
  36 to 60 (largest 404) but 523 px at 31 to 32, outside the window.
- E 0.85, 0.73, 0.65, 0.63, 0.58, 0.48, 0.36: largest 416 going out; 425 at 69 to 70 coming back, AT the bar (425.6).
- G 0.85, 0.73, 0.65, 0.63, 0.58, 0.49, 0.34 (the form's numbers): MEASURED going out 36 to 60: 1,724, 1,775, 1,804, 1,864, 1,556,
  1,562, 1,649, 1,686, 1,309, 1,382, 1,384, 1,049, 1,037, 1,098, 1,108, 719, 722, 737, 724, 338, 341, 348, 349, 0, 0 (31, 32, 35:
  2,345, 1,977, 2,084). Steps 368, 360, 308, 377, 335, 389, 386, last 349. Coming back 60 to 84: 0, 0, 364, 359, 352, 350, 737,
  767, 720, 732, 1,127, 1,085, 1,110, 1,063, 1,382, 1,381, 1,377, 1,707, 1,663, 1,627, 1,611, 1,927, 1,884, 1,816, 1,782
  (85, 86, 88, 89, 90: 2,132, 2,120, 2,043, 2,442, 2,381). Steps 364, 387, 395, 319, 330, 316; outside the window 350, 399.
Not yet run: the knob-out build's price, rests, the tree's programs at 73 to 90, the list's column, the iPhone's hours, the tests.

## 5.80 (Dec 10, 06:38 MT as read) FORM N: the sheets (heartbeat; the whole record follows in the next push)

Sheets of form N (LAB, in no tree) beside tree 36: `formN-sheet-nw-31-60.png`, `formN-sheet-wn-60-90.png` (the ring, tools' iPad case),
`formN-iphone-hours-out.png`, `formN-desktop-list-out.png`, eye crops `formN-eye-iphone.png`, `formN-eye-desktop-list-4pm-4x.png`.

## 5.81 (Dec 10, 06:40 MT as read) FORM N, the whole record (LAB, in no tree; `small-lab-formN-G-on-157d2c69.patch`)

Form N: `src/world/small/arrival.ts` only. In `arrivalDress`, where less than the whole body stands, the vapour's cover is
multiplied by a number of that eighth: 7 down to 1: 0.85, 0.73, 0.65, 0.63, 0.58, 0.49, 0.34 (table G). Light untouched.
Sheets, tree 36 beside N, the same box of both at 1 to 1: `formN-sheet-nw-31-60.png`, `formN-sheet-wn-60-90.png` (the ring,
tools' iPad case 1408 by 852, rain); `formN-small-things-out.png` (left the iPhone ring's hours, right the Desktop list's column,
on their way out; it replaces the two files of 5.80). Clip `formN-clip-50-frames-12.5fps.mp4` (4 s, tree over N, out 36 to 60
then back 60 to 84, the box at 2x); the two ring sheets are its strip. Eye crops `formN-eye-nw.png`, `formN-eye-wn.png`,
`formN-eye-iphone.png`, `formN-eye-desktop-list-4pm-4x.png`. I looked at the two ring sheets whole (shown to me smaller than
1 to 1), at the eye crops, and at the clip's frames 50, 57, 58, 59 at 2x.

WRONG by my eye, first:
1. iPhone: the cut is nearly as large as in the tree. The ring at scale 3 is only a little paler under N and still strongly
   there at frame 57, then nothing at 59. The table was fitted to the iPad's bright-px count alone; that count does not carry
   to the iPhone.
2. iPad: a cut remains at the end: a pale thin ring at 58, nothing at 59 (mirrored 61 to 62). Smaller than the tree's, not gone.
3. iPad, the two lowest eighths (51 to 58, 62 to 69): the ticks read whiter than the tubes beside them. No tick stands without
   its body, but the ticks outweigh it.
4. Desktop list: under N a cloud icon's body is greyer inside a rim line that keeps its light (frames 42, 49, 53): the line
   outweighs its body a little more than in the tree. And the list's own cut is untouched: a whole cloud at 53, nothing at 57,
   on the tree and N alike (57 is equal px for px; 54 to 56 and 59 not drawn on Desktop).
5. From frame 32 on the ring is paler than the tree's all the way (1,724 against 2,094 at 36): N spends the thinning early.
Right by my eye: the ring thins as one thing, body and ticks together, hours' gaps kept; no thin circle, no dark tick, no ghost
ring under the hours' words.

MEASURED (iPad, bright px by the band; tree 36 then N).
- Going out 36 to 60, tree: 2,094, 2,146, 2,196, 2,264, 2,074, 2,087, 2,139, 2,202, 1,990, 2,022, 2,030, 1,643, 1,730, 1,742,
  1,768, 1,355, 1,391, 1,419, 1,476, 1,064, 1,073, 1,062, 1,097, 0, 0. N: as in 5.79. N at 31, 32, 35: 2,345, 1,977, 2,084
  (the tree's 31, 32, 35 were not drawn).
- N's steps where the eighth changes, out (31 to 32, 35 to 36, 39 to 40, 43 to 44, 46 to 47, 50 to 51, 54 to 55, 58 to 59): 368,
  360, 308, 377, 335, 389, 386, last 349. Bar (none over 425; the last no larger than the largest other): PASS.
- Coming back 60 to 84, tree: 0, 0, 1,109, 1,085, 1,102, 1,077, 1,520, 1,471, 1,429, 1,409, 1,801, 1,766, 1,730, 1,687, 2,065,
  2,039, 1,999, 2,220, 2,182, 2,138, 2,138, 2,324, 2,236, 2,239, 2,137 (85, 86, 88, 89, 90: 2,349, 2,316, 2,246, 2,442, 2,381);
  the tree's steps 1,109, 443, 392, 378, 221, 186, then 212, 196. N's steps: 364, 387, 395, 319, 330, 316; outside the window 350
  (84 to 85), 399 (88 to 89). Bar: PASS (largest 395; the first, the mirror of the last, 364).
- Rests equal by hash on the knob-out build: iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8. PASS.
- Programs equal by count, tree and N: iPad 99 ready, 102 from 32, 103 at 56 to 58, 104 at 59 to 86, 106 at 88 to 90; iPhone 103
  from 34; Desktop 86 ready, 89 at 34 to 57. PASS. Frames 59, 60, 89, 90 equal by hash on tree and N (iPad).
- iPhone, the hours' box (x 120 to 1060, y 880 to 1290), tree against N, most difference per px at 34, 38, 42, 45, 49, 53, 57:
  8, 15, 19, 20, 23, 30, 44; frame 59 equal.
- Desktop, the list's box (x 2100 to 2740, y 290 to 730), px that differ by 8 or more at 34, 42, 49, 53: 4,752, 4,740, 4,658,
  4,655 (most 31, 40, 43, 43); 57: none.
- Price, a pair: 601,775 B as sent, 1,828,103 as written (157d2c69: 601,708 as sent): +67, under the +100. tsc passes.
  `tests/small-arrival` 7 of 7; the rest of the suite NOT run on form N.
STATED: the list's icons leave before the ring because their grade is the vapour's share times the row's own opacity, in whole
eighths (arrival.ts line 19); read, not measured. The bar's count (luma 200 or over in one band of the iPad) is the only thing
the table was fitted to.
UNKNOWN: what N does to any other small thing on its way out (sun, moon, bolt, the rest of the kinds); the back road on iPhone
and Desktop; Desktop frames 54 to 56 and 59.

Could be given back (nothing taken out without the lead's word): the stills of tables A to F and Gc in `/tmp/s114` 91,516,352 B;
`/tmp/s114/clip` 18,951,056 B; `/tmp/s110/dist-formN` (the knob's build) 24,112,251 B; dist-formK 24,113,014; dist-tint2
24,112,460; `/tmp/s113` 133,555,894 B and `/tmp/s112` 31,773,772 B once looked at. Kept: dist-formNG, dist-formM, dist-deadSum,
dist-f324, dist-157, dist-36, `/tmp/t36` (clean at 157d2c69 again).
Free disk 2290237440 B.

## 5.82 (Dec 10, 06:55 MT as read) ROW 417 BY READING (no draw), and what was given back

The lead's 6:52: form N closed as FAILED (not a mend, not a head); form K looked at and failed as said; the tint 1.9, 1.05, 0.4
RULED the hue of row 415 (not a head alone). Given back on its word at 06:52: `/tmp/s114` whole, dist-formN, dist-formK,
dist-tint2, form K's stills and clip frames in `/tmp/s113`: 515,506,176 B gained by `df` (2,281,938,944 to 2,797,445,120).
Kept of `/tmp/s114`: ONE still, the tree's iPhone frame 57 (2,899,638 B, moved to `/tmp/s113`), for form P's "iPhone at 57 beside".

THE READING (tree 157d2c69; every number here is RECKONED from the lines read, not printed by a run; it lands on all 16 frames
where the measured counts step, 32, 36, 40, 44, 47, 51, 55, 59 and 62, 66, 70, 74, 77, 81, 85, 89):
- What arrival.ts receives for the ring, Now to This Week, a move of 4 beats at 30 frames a beat: vapour = (60 - f) / 30 from
  frame 30 to 60, glass 0, opacity 1. Frames 54 to 59: 0.2000, 0.1667, 0.1333, 0.1000, 0.0667, 0.0333; in eighths 1.60, 1.33,
  1.07, 0.80, 0.53, 0.27; rounded 2, 1, 1, 1, 1, 0. From frame 60 the ring is not handed at all. Coming back: not handed to
  frame 60; vapour = (f - 60) / 30: frames 61 to 64: 0.0333, 0.0667, 0.1000, 0.1333; in eighths 0.27, 0.53, 0.80, 1.07; rounded
  0, 1, 1, 1.
- Where the eighths are made: `src/world/small/arrival.ts` line 19 (`gradeOf`), MY file:
  `Math.round(unit(arrival.vapour) * unit(arrival.opacity) * ARRIVAL.levels)`; 0 is "not drawn" (line 20). The same rounding of the
  interface's `phase` for icon boxes at line 29 (`gradeOfPhase`), mine too.
- The stage's side is continuous already: `src/motion/moves.ts` line 139 (`old-rest` unform beats 0 to 2, `new-rest` form beats
  2 to 4), lines 246 to 248 (a traveller's share is a straight line of the beat); `src/motion/ease.ts` lines 112 to 124
  (`unform`: vapour = 1 - (beats - 1), no steps); `src/motion/stageMove.ts` lines 504 to 508 hand it on as it is, and lines
  305 to 311 (`arrivalBack`) hand the same numbers going back. Nothing is needed of the stage.
- Why the last eighth is a cut: (1) the rounding holds 1 of 8 from 1.5 down to 0.5 eighths and then drops to nothing; (2) under
  1 of 8 the dress has no term that takes the body's middle away: `thinPx` (line 39) stops at 1 of 8, and the outline's fade
  never dims a face turned to the eye, so a tube keeps its middle line and a flat tick keeps all of itself.
- The smallest change, in arrival.ts alone (form P): (a) line 19: at 1 eighth and over, whole eighths as now; under 1 eighth the
  value is kept in finer steps (quarters of an eighth), so frames 57, 58, 59 are 0.75, 0.5, 0.25 and frame 59 is drawn; the
  same going back at 61, 62, 63. (b) `arrivalDress`: under 1 eighth alone, the vapour's cover is multiplied by a curve of that
  share (N's lever, kept to the last eighth), so the seven upper eighths are the tree's px for px. No new option, no new shader
  text, the same programs (a dress names the same things). Cost: up to 3 more dresses a body in a move.
- NOT in P: the icon boxes' last eighth (line 29). A box is clear glass with no vapour to thin, so P's lever has nothing to
  hold there; the Desktop list's cut (a whole cloud at 53, nothing at 57) stays.

Free disk 2797080576 B.

## 5.83 (Dec 10, 07:13 MT as read) FORM P IN LAB, the draw under way (heartbeat; the whole record follows)

The lead's 6:59: form P GO, lab only, arrival.ts only, up to seven lock turns, the second number allowed once. `small-lab-formP-on-157d2c69.patch`.
Form P: (i) `gradeOf`: at one eighth and over, whole eighths as before; under it the share is kept in quarters of an eighth. (ii) `arrivalDress`,
under one eighth alone: the vapour's cover times 0.56, 0.30, 0.04 and the outline's fade's width times 0.75, 0.35, 0.25 (at 0.75, 0.5, 0.25 of an eighth).
Fitted in two turns with a knob in the lab build alone (bright px / px of 150 or over at frames 57, 58, 59, by cover and edge):
- frame 57: (0.68, 1) 796; (0.68, 0.75) 905; (0.56, 0.75) 744; (0.50, 0.75) 635; (0.56, 0.65) 812.
- frame 58: (0.38, 1) 408; (0.38, 0.5) 510; (0.30, 0.5) 301; (0.24, 0.5) 173; (0.30, 0.35) 361.
- frame 59: (0.12, 1) 0 / 859; (0.12, 0.25) 0 / 1,429; (0.06, 0.25) 0 / 531; (0.04, 0.25) 0 / 94; (0.04, 0.1) 0 / 94.
SAID PLAINLY: the second number (the edge) was drawn in the FIRST fitting turn beside the first, before my eye had found the ticks over
their tubes; the lead's word (once, if my eye finds it) reached me while that turn ran. My eye and the count did then find it (cover alone:
a tick's most luma over its tube's by 11, 7, 9 at 57, 58, 59; the tree's own 4 to 9).
Sheets so far: `formP-sheet-nw-50-62.png`, `formP-sheet-wn-58-70.png`. Rests, iPhone and the clip not yet in.

## 5.84 (Dec 10, 07:17 MT as read) FORM P WHOLE: LAB, in no tree, on 157d2c69, arrival.ts alone, the knob out

Seven lock turns, each under its cap, the lock let go between: two fitting (56 to 59), going 45 to 62, coming 58 to 75, the rests on three
sizes, iPhone 57 with going 36 to 44, coming 76 to 84. No eighth turn asked.

WRONG FIRST, by my eye at 1 to 1 (`formP-sheet-nw-50-62.png`, `formP-sheet-wn-58-70.png`, `formP-eye-going-56-59.png`,
`formP-eye-coming-61-64.png`, `formP-iphone-57.png`, `formP-clip-50-frames-12.5fps.mp4`):
1. Two of the bars as written are NOT met, both by the tree's own numbers, neither moved by P: coming, the step 65 to 66 is 443 px
   (the tree's eighth 1 to 2; the bar is 425); and a tick's most luma is over its tube's by 5 to 9 at P's frames, where the tree's own
   at 56, 57, 58 is 4 to 9. By eye the ticks read whiter than the tubes in the tree and in P alike; they fade together.
2. The fade is three frames and its last is a ghost: 59 going and 61 coming hold no px of 200 or over and 94 of 150 or over. It reads
   as a quick fade and not a cut, but the ghost is faint enough that an eye may still take 58 to 59 as the leaving.
3. The seven upper eighths are the tree's px for px, so their steps (413 at 50 to 51, 412 at 54 to 55, 443 at 65 to 66, 392 at 69 to 70)
   stand as they stood: the ring still pales in steps above the last eighth.
4. iPhone: frame 57 alone was drawn (paler than the tree, the ring whole). iPhone 58 and 59 and the whole Desktop move are UNKNOWN.
5. The icon boxes' last eighth is not in P (the lead's fault row); the Desktop list's cut stands.
6. Own error, said in 5.83: the second number was drawn in the first fitting turn, before my eye had found the ticks.

MEASURED (iPad 1408 by 852, rain, band.py: px of luma 200 or over / 150 or over):
- Going: 50 to 56 the tree's (1,768; 1,355; 1,391; 1,419; 1,476; 1,064; 1,073); 57: 744 / 3,194; 58: 361 / 2,642; 59: 0 / 94; 60: 0 / 1,751;
  61, 62: 0 / 1,742, 0 / 1,718. The tree at 57, 58, 59: 1,062; 1,097; 0 / 6. Steps 56 to 57 329, 57 to 58 383, 58 to 59 361; the largest
  in 50 to 62 is the tree's 413.
- Coming: 58, 59, 60: 0 / 1,694, 1,722, 1,751; 61: 0 / 94 (tree 0 / 10); 62: 363 / 2,669 (tree 1,109); 63: 741 / 3,222 (tree 1,085); 64 to 75
  the tree's (1,102; 1,077; 1,520; 1,471; 1,429; 1,409; 1,801; 1,766; 1,730; 1,687; 2,065; 2,039). Steps 61 to 62 363, 62 to 63 378, 63 to 64
  361; 65 to 66 443 (the tree's).
- The px of 150 or over at the This Week side (about 1,700) are in the tree too and are not the ring.
- Of the clip's 50 frames (going 36 to 60, coming 60 to 84) P differs from tree 36 at six: going 57, 58, 59 and coming 61, 62, 63; the
  other 44 are equal px for px.
- Ticks (ptick.py, most luma, tick / tube): tree 56, 57, 58: 241 / 237, 241 / 232, 242 / 237. P going 57, 58, 59: 230 / 224, 215 / 208,
  156 / 147; coming 61, 62, 63: 156 / 147, 215 / 208, 230 / 225.
- Rests equal by hash on three sizes: iPhone 31fc1c7c0e, iPad f9bfab7f9f, Desktop 8b056d6ed8. Programs 99, 99, 86 at rest; iPad 102 at
  36 to 55, 103 at 56 to 58, 104 from 59 and on the way back, as the tree.
- iPhone 57, the hours' box (x 120 to 1060, y 880 to 1290 of the still): px of 200 or over 10,691 in the tree, 7,261 in P; of 150 or over
  45,673 and 42,179.
- Price, one worktree (/tmp/t36 on 157d2c69), one run: 601,841 B as sent and 1,828,260 written, against 601,708 as sent: +133.
- tsc passes; `tests/small-arrival` 7 of 7 on P. The other tests were NOT run on P.
/tmp/t36 is back clean on 157d2c69.

Free disk 2619486208 B.

## 5.85 (Dec 10, 07:28 MT as read) ROW 415: ONE LAB CELL on the list's I06 line by night, its level and its width at the ruled tint (LAB, in no tree, on 157d2c69)

Said before the draw at 07:19; a fourth turn said at 07:22. Four lock turns, each under 115 s, the lock let go between: three fitting (12 pairs by a lab
knob in the lab build alone), one with the knob out. Patch `small-lab-row415-on-157d2c69.patch` (the sum of 5.75 with
`MOON_LINE.listMoon: { line: 300, thin: 1.6, tint: [1.9, 1.05, 0.4] }` for I06 alone; I15's moon keeps the sum's 43.2).

WRONG FIRST, by my eye at 8x and at 1 to 1 beside the cut (`row415-list-I06-by-night-8x-*.png`, `row415-list-1to1-*.png`):
1. An even hard wire all round. The cut's line swells and breaks: its inner limb's middle is the brightest (195 on the middle row against
   164 on the outer); ours is near even (190 and 186).
2. The body is grey vapour with a pale patch at the lower horn where the cut is dark blue clear glass with sparks: 394 px lit against 283.
3. Short of the cut's brightest: most 218 against 233; 17 px of 200 or over against 29.
4. The upper horn is a point with a cross, not the cut's hook. Not touched by level and width.
5. My start was the wrong way: every width under 1 gave a fat pale band (a run of 11 to 20 px of 150 or over where the cut has 4).
6. I wrote "ours is larger in its box": its lit box is 41 by 53 px against the cut's 43 by 50. It is not larger.
7. Level 300 is far over the list's other lines; through dusk each of the eight steps adds 37.5. Not drawn at dusk.
8. I15's moon in the same list keeps the sum's line (43.2, width 0.5): the two moons of one list would wear two lines. Not drawn side by side.
9. No picture of the list by night: the cut is the picture's own hour and another row.

MEASURED (Desktop 2816 by 1584, clear_night rest, frame 600, box x 2236 to 2310, y 296 to 372; m415.py; the same tool on the cut's boxes
gives record 5.77's counts). Px of luma 200 or over / 150 or over / most / widest run of 150 or over on a row; level, width:
- the cut: 29 / 125 / 233 / 4, the 150's mean (199, 179, 170), 283 lit, lit box 43 by 50.
- 43.2, 1 (the tint alone): 0 / 30 / 186 / 2.   43.2, 0.5: 18 / 266 / 212 / 11.   64.8, 0.5: 59 / 347 / 224 / 20.   86.4, 0.5: 131 / 382 / 231 / 20.
- 64.8, 0.7: 16 / 200 / 215 / 11.   86.4, 0.9: 11 / 154 / 214 / 6.   130, 0.9: 34 / 211 / 225 / 13.
- 130, 1: 23 / 174 / 221 / 7.   200, 1: 65 / 222 / 232 / 14.
- 200, 1.3: 18 / 148 / 220 / 5.   260, 1.3: 36 / 170 / 227 / 6.   200, 1.6: 6 / 87 / 207 / 3.
- 300, 1.6 (THE CELL): 17 / 123 / 218 / 4, the 150's mean (194, 176, 168), 394 lit, lit box 40 by 54.
- The knob out: clear_night 123d2421d1, equal by hash to the knob's draw of 300, 1.6. The picture's-hour rest 8b056d6ed8, equal to 157d2c69's.
  Showers at 23:00 8aae9ce409, equal to the sum's (I15 not touched). Programs 102, 86, 87, as before.
- Price, one worktree (/tmp/t36 on 157d2c69), one run: 601,868 B as sent, 1,828,425 written: +160 over 601,708; +58 over the sum; +26 over
  the tint. With the knob 601,901.
- 157d2c69 in that box (record 5.73): 0 / 0 / most 134. The sheet's second cell is a still of fault 308's lab cell, whose counts in this box
  are the tree's (0, 0, 142 lit, most 134); STATED the tree's px, no tree still of this view stands on disk.
STATED: tsc passes on the cell. tests/small-shapes line 356 fails on the sum and would on this (MOON_LINE holds more than the three it names).
UNKNOWN: the tests on this cell (NOT run); dusk's steps; iPad and iPhone; every other night kind; the cell beside I15 in one list.
/tmp/t36 is back clean on 157d2c69.

Free disk 2508939264 B.

## 5.86 (Dec 10, 07:29 MT as read) Mends of 5.85, and where things stand

- Mend: 5.85 names "record 5.73" for the tree's counts in the I06 box by night; they are record 5.71's (04:30 to 04:33).
- Mend: 5.85 files "tsc passes on the cell" under STATED; it was run on the cell before its build and gave nothing: MEASURED.
- Mailed to the lead: form P whole at 07:17 (d410b95b); row 415 said before its draw at 07:19; a fourth turn said at 07:22; the cell at 07:28 (7a646f40).
- Nothing is drawn further on 415, on P, or on the icon boxes' last eighth without the lead's word.
- Could be given back (nothing taken out without the lead's word): dist-415k 24,112,563 B; the fitting stills c415-A to L 45,094,305 B;
  dist-formPk 24,112,396 B; Pa to Pe 16,617,785 B; /tmp/s115/clip 21,773,935 B: 131,710,984 B in all.

Free disk 2507165696 B.

## 5.87 (Dec 10, 07:52 MT as read) Row 417's first half: form P as a head on tree 37, under way (NOT pushed yet)

On the lead's 07:35 ruling. Branch agent/small-ring-out in /tmp/wt-join on tree 37's tip 939550c6, form P laid on it, knob out; not committed yet.
WRONG FIRST: this heartbeat is late (the last push was 07:29:06; this one is past the 20 minutes). The head's largest 60-a-second step coming is
+428 (62 to 62.5), over the 424 of its going. The coming steps fall on the half frames (61.5, 62.5, 63.5), the going steps on whole frames.
The tree's own steps stand in both columns: -438 at 54 to 54.5 going, +449 at 65.5 to 66 coming. A ghost of 88 to 94 px of 150 or over stays at
59 and 59.5 going, 60.5 and 61 coming. main is not merged into the head (main is not in tree 37).
MEASURED (iPad 1194 by 834 rain, the band of band.py: 180 to 235 px from (597, 370), y under 300; px of luma 200 or over / 150 or over; tree 37 | head):
- going: equal by hash through 56.5 and from 60. 57: 1,062 | 744 / 3,194. 57.5: 1,101 | 785 / 3,208. 58: 1,097 | 361 / 2,642.
  58.5: 0 / 4 | 365 / 2,696. 59: 0 / 6 | 0 / 94. 59.5: 0 / 3 | 0 / 88. 60: 0 / 1,751 both.
  The tree goes out in one 60th (-1,097 at 58 to 58.5); the head's steps are -305, +41, -424, +4, -365.
- coming: equal by hash at 59, 59.5, 60 and from 63.5. 60.5: 0 / 5 | 0 / 91. 61: 0 / 10 | 0 / 94. 61.5: 0 / 13 | 368 / 2,728.
  62: 1,109 / 4,332 | 363 / 2,669. 62.5: 1,095 / 4,287 | 791 / 3,259. 63: 1,085 / 4,256 | 741 / 3,222. 63.5: 1,093 / 4,265 both.
  The tree comes in one 60th (+1,109 at 61.5 to 62); the head's steps are +368, -5, +428, -50, +352.
- Price, one worktree (/tmp/wt-join), one run each: tree 37 603,402 B as sent, 1,834,371 written; the head 603,499 as sent, 1,834,631 written: +97.
- tsc passes on the head. The small tests whole on the head: 19 files, 184 pass, 1 expected fail, 0 red (31 s). One case ADDED to
  tests/small-arrival.test.ts, none changed. The tests were NOT run on tree 37 (no red line on the head to compare).
- Clip made: 520 by 1084, 60 a second, 120 frames, 2.0 s, real then half speed, tree 37 above the head, 1,544,865 B (not yet looked at as a strip).
UNKNOWN: the iPhone (its turns are running now); Desktop; the clip in motion.
Could be given back when the head is sent (nothing taken out without the lead's word): see the mail with the head.

Free disk 2297925632 B.

## 5.88 (Dec 10, 07:58 MT as read) Row 417's first half: the head is pushed, 5f9336ad on agent/small-ring-out

Tree 37's tip 939550c6 plus one commit (src/world/small/arrival.ts, tests/small-arrival.test.ts). Pushed 07:55:56. main not merged (not in tree 37).
Mend of 5.87: the iPad stills are 1408 by 852, not 1194 by 834.
WRONG FIRST (my eye, the iPhone cell and the strips at 1 to 1):
- iPhone, the head at 58 and 59 going (62 and 61 coming): the hours' small cloud icons on the ring stand as blue solid forms while the ring
  itself is a ghost; at 59 they are the strongest thing in the box. The tree holds nothing there. The ring leaves before its icons.
- At 59 and 59.5 the head's ring is a grey ghost (94 and 88 px of 150 or over on the iPad band); it is not a smooth fade but three steps.
- The head's largest 60-a-second step coming is +428 (62 to 62.5), 4 over its going's 424. Coming steps fall on half frames, going on whole.
- The tree's own steps stand: -438 at 54 to 54.5 going, +449 at 65.5 to 66 coming, in both columns.
MEASURED:
- iPad: as record 5.87 (going and coming, half frames).
- iPhone 1179 by 2556, rain, the ring's own box x 120 to 1060, y 880 to 1290, px 200 or over / 150 or over, tree 37 | head:
  going 56: 10,998 / 45,814 both. 57: 10,691 / 45,673 | 7,261 / 42,179. 58: 10,988 / 46,869 | 2,888 / 41,683. 59: 0 / 20,891 | 0 / 24,506.
  60: 0 / 47,456 both (equal by hash, as 56).
  coming 60: 0 / 47,456 both. 61: 0 / 20,980 | 0 / 24,582. 62: 11,061 / 46,950 | 2,902 / 41,873. 63: 10,675 / 45,538 | 7,350 / 42,162.
  64: 10,902 / 46,091 both (equal by hash, as 60).
  The tree: -10,988 in one frame going, +11,061 coming. The head: -3,737, -4,373, -2,888 going; +2,902, +4,448, +3,552 coming.
- Programs on the iPhone: 100 ready, 102 through both moves, tree and head alike. No page errors in any turn.
- Price and tests: as 5.87 (+97 as sent; 19 files, 184 pass, 1 expected fail, 0 red; the built folder is the commit's tree).
- Looks here: head-ring-out-ipad-rain-1to1-60fps-real-then-half-tree37-above-head.mp4 (520 by 1084, 120 frames, 2.0 s),
  head-ring-out-strip-going-56.5-60.png, head-ring-out-strip-coming-60-63.5.png (crop x 340 to 860, y 110 to 330, 1 to 1),
  head-ring-out-iphone-going-56-60.png, head-ring-out-iphone-coming-60-64.png (the ring's own box, 1 to 1).
STATED: the sky and the sea step at 59 to 60 (the 150 or over count 94 to 1,751 on the iPad band) is in both columns and is not the head's.
UNKNOWN: Desktop; the clip in motion to a person's eye; any kind but rain; frames outside 51.5 to 68.5; the icon boxes (fault 440, not drawn).
Could be given back (nothing taken out without the lead's word): dist-37 24,118,490 B; dist-37P 24,118,750 B; the 100 stills of /tmp/s117
138,864,253 B; the clip's frames /tmp/s117/clip 72,616,410 B: 259,717,903 B in all.

Free disk 2239082496 B.

## 5.89 (Dec 10, 08:05 MT as read) Row 415: the cell at dusk's half and three-quarter steps (LAB, in no tree)

Said before the draw at 08:01 (LOW). One lock turn, 08:01:55 to 08:03:02, two Desktop stills of the cell's build (/tmp/s110/dist-415 on 157d2c69, knob out),
rest frame 600: kind=clear_night&time=20:48 (6d1a00a5f0) and time=20:58 (05d1549bfc). Programs 102, 95 calls, no page error.
WRONG FIRST (my eye, row415-dusk-steps-1to1-and-4x.png, beside the picture's 10 PM crescent):
- At dusk the cell's line is a hard BLUE-LILAC wire on both limbs, on a blue body: the picture's is a warm cream rim on clear dark glass. At 20:48 it is
  the brightest thing in its row. It is an over-bright wire of the wrong hue; it is not a pop upward: from 20:48 to 20:58 it DIMS, then warms and
  brightens again by 22:00.
- At the picture's own hour (sun up, the frame the picture is of) the cell changes nothing and the moon has no px of 200 or over where the picture has 29;
  the crescent is fatter, its lower horn a grey patch. The cell lights the line by night only; the picture's rim stands with the sun up.
- The stars under the moons are saturated blue at dusk (row 441).
- No list holds I06 and I15 at once (by reading, 08:01's mail); row415-I06-I15-two-frames.png sets two FRAMES beside each other: I15's moon line is
  thinner and colder than I06's, and its cloud wears a blue-white outline.
MEASURED (Desktop 2816 by 1584, m415.py, box 74 by 76; px 200 or over / 150 or over / most / widest run; the 150's mean):
- the picture, 10 PM row (x 2236 to 2310, y 440 to 516): 29 / 125 / 233 / 4, (199, 179, 170).
- the cell at the picture's hour, the same box: 0 / 44 / 195 / 2, (188, 164, 158) (equal by hash to 157d2c69's rest, record 5.85).
- 20:48, rows 9, 10, 11 PM (y 296, 368, 440): 9 / 103 / 211 / 3; 7 / 110 / 214 / 4; 13 / 126 / 215 / 5; means (168, 172, 217) to (172, 174, 216).
- 20:58, the same rows: 0 / 39 / 191 / 2; 0 / 44 / 192 / 2; 0 / 62 / 193 / 3; means (158, 162, 209) to (162, 164, 205).
- 22:00 (record 5.85), 11 PM row: 17 / 123 / 218 / 4, (194, 176, 168).
- I15's box at 23:00 showers (x 2236 to 2310, y 296 to 372, cloud and moon together): 3 / 91 / 207 / 10, (162, 165, 185).
STATED: the steps (4 at 20:48, 6 at 20:58) from the sun's height at Denver by astronomy-engine, bent: -2.66 deg at 20:46, -3.45 at 20:51, -4.24 at 20:56,
-5.01 at 21:01; not read in the draw. 157d2c69 at these clocks has no line at all by reading (rim 0 times any number): no tree still was drawn.
BY READING, what it takes to give I15's moon the same line: in the cell's one wear line, the two tests `code === 'I06'` become "I06 or a piece
MOON_LINE.behind names 'moon'" (I15 alone; I19's moon is joined to its cloud and is not reached). No shader text, no uniform, a few bytes. It replaces
RIM_LIGHT.behind's width and tint (0.5; 1.8, 1.05, 0.55) by night with the list moon's (1.6; 1.9, 1.05, 0.4) and 43.2 with 300. UNKNOWN whether those
numbers fit: I15's crescent is smaller (SHOWER_MOON size 0.542) and half behind its cloud; its own cut (Free showers-night) has a cream core 15 px wide
at 512 px, about 2 px at the list's size, where I06's run is 4.
BARS of the cell as they stand: price 601,868 B as sent on 157d2c69 (+160). Rests equal by hash: the picture's-hour rest on Desktop only (iPad, iPhone
NOT drawn). Showers at 23:00 equal to the SUM's, not to the tree's (the sum itself changes I15's line: 43.2 as a sum). The ring's moon: by reading not
reached (the step is taken only in a box); by pixels UNKNOWN (no tree still of a night view stands on disk). tests/small-shapes line 356 fails by
reading; the tests were NOT run on the cell.
UNKNOWN: why the line is blue at dusk (my guess, not tested: the line is the tint times light(), and light() at dusk is the blue sky's and far stronger
than the night's, so half of 300 is too much there and the wrong hue).

Free disk 2213990400 B.

## Record 5.90, Dec 10, 2026, 08:21:58 MT (clock as read): the ring's head, the mend's first two drafts FAIL the lead's bar

NOT committed on agent/small-ring-out, not pushed there; this is a record of two lab drafts on /tmp/wt-join (5f9336ad plus uncommitted lines).
WRONG FIRST. The lead's bar (8:02): no frame where an icon stands stronger than its ring's share. Both drafts fail it.
MEASURED, iPad rain going by half frames, each frame against its own ground (the same frame with diag=small-off; the twelve hour discs of 30 px
on a circle of 219 px about (597, 385) fitted to the ring's bright px; the band 35 px either side outside the discs; the sum of |frame - ground|
over r, g, b; share of frame 56's; /tmp/s110/share.py):
- draft 1 (the ring's line by form P's tables read straight; any other ring thing widens its outline's fade by 1 over the part; 603,546 B as sent):
  icons 1, 0.875, 0.762, 0.724, 0.674, 0.593, 0.476, 0.433, 0; band 1, 0.916, 0.812, 0.76, 0.729, 0.596, 0.385, 0.347, 0 (frames 56 to 60).
- draft 2 (as 1, and every ring thing's vapour takes the line's cover; 603,548 B as sent):
  icons 1, 0.869, 0.751, 0.712, 0.662, 0.583, 0.468, 0.429, 0; band as draft 1 to the third place.
- Bright px of the lead's band (200+), draft 1: 1,073, 902, 744, 595, 361, 0, 0, 0, 0; largest step 361.
What the eye finds (the sheet beside this record: rows draft 1, draft 2, ground; the hours at the foot, the top and the right; frames 56, 58, 59,
59.5; 3x halved): the foot's cloud stands whole and blue at 59.5 in both drafts and is gone at 60. The vapour's cover does not reach it. The disc
circle is a poor fit at the right (the ring's line there is some 18 px inside 219), so the per-icon shares are rough; the sum over all discs stands.
UNKNOWN: what holds the body when its vapour's cover is near nothing (read next: the joined body's own looks, the clear glass under the vapour).
The ground's frame 60 is the head's frame 60 by hash (33e84851b3): at 60 nothing of the ring is drawn.
OWN ERROR: 5f9336ad's fine steps also reach the night bodies at sculpture size (night.ts 133) and the ice (ice.ts 124); the drafts keep them the ring's.

Free disk 2230120448 B.

## Record 5.91, Dec 10, 2026, 08:35:12 MT (clock as read): the ring-out mend, fit 2 (the lead's GO of 8:25): opacity for bodies whose dress names the glass's arrival

NOT committed on agent/small-ring-out. Lab draft on /tmp/wt-join; 603,573 B as sent (+171 over tree 37's 603,402; +74 over 5f9336ad).
WRONG FIRST (three sheets beside this record; crops name their boxes in the file names; all of the 1408 by 852 iPad window):
1. Rain, the foot's large hours: the cloud thins by sixtieths from 56.5, but its DROPS stand whole and dark to 59.5 and go at 60 (their dress names no
   arrival and their faces are flat). A body standing whole beside one that thins: a fail by the lead's own word.
2. Rain, the ring's line at the foot at 3x: at 59 and 59.5 the tube still stands as a broad smooth band and goes at 60 (form P's tables, as ruled).
3. Rain, the upper hours: at one eighth the tree's icons are already only gaps in the tube (the widened fade shows the picture behind, which holds no
   tube); under one eighth the gaps close as the tube thins. So in the hour discs the count below is mostly the LINE under the icon, not the icon.
4. Clear night: the whole ring is dim slate blue on near black; the crescent and the stars thin with the line and none stands whole to 60.
MEASURED (share.py; ground = same frame with diag=small-off; hours within 90 degrees of the top only, since the foot holds the arriving view's own
small things; frames 56 to 60 by halves; shares of frame 56):
- rain, discs: 1, 1.056, 0.997, 1.005, 0.959, 0.713, 0.243, 0.124, 0; largest step 0.470 (58.5 to 59): OVER the bar of 0.40.
- rain, band: 1, 0.898, 0.769, 0.715, 0.643, 0.463, 0.161, 0.073, 0; largest step 0.302.
- clear night, discs: 1, 0.884, 0.720, 0.644, 0.544, 0.341, 0.082, 0.033, 0; largest step 0.259. Band: 1, 0.877, 0.722, 0.656, 0.570, 0.363, 0.086,
  0.032, 0; largest 0.277.
- all twelve discs, rain: 1, 0.948, 0.874, 0.875, 0.851, 0.705, 0.461, 0.390, 0 (the foot's arriving things are in it).
- programs: rain 100 ready, 103 at frame 56, 104 from 59 (the same in drafts 1 and 2 and with the ground 104 from 56); clear night 115 ready and 119
  in the move on tree 37 and on fit 2 alike. Tree 37's frame 56 and 60 equal fit 2's by hash by night (a610b4a274, 4573320450); tree 37's 58.5, 59,
  59.5 by night are the ground's by hash (nothing of the ring drawn).
UNKNOWN: the icons' own share apart from the line under them (no ground holds the line without the icons; a lab build would).
Given back at 8:28 on the lead's word: dist-37P 24,118,750 B and the 50 stills of 5f9336ad (H-, Hi-) 69,549,100 B. KEPT, said: dist-37 and tree 37's
50 stills (69,315,153 B), which the clip (tree 37 above the head) and the hash bars still read.

Free disk 2282590208 B.

## Record 5.92, Dec 10, 2026, 08:42:35 MT (clock as read): the ring-out mend, fit 3 (the lead's GO of 8:36, the last): FAILS two of the lead's numbers

NOT committed on agent/small-ring-out. Lab draft on /tmp/wt-join (5f9336ad plus uncommitted lines; the patch /tmp/s110/mend-fit3.patch, 26,499 B).
Fit 3 = fit 2 and one line: under one eighth a code that has a joined body (I12, I27, I03) is drawn as that one body at any level.
Price: 603,622 B as sent, 1,834,865 written: +220 over tree 37 (603,402), +123 over 5f9336ad (603,499); under the line of 614,400.
WRONG FIRST (three sheets beside this record, their boxes in their names):
1. Upper hours at 1 to 1: from 56 to 57.5 the ring grows MORE whole as it leaves: the gaps the icons made in the tube close and the line shows in
   them. Then the line falls most between 58.5 and 59.
2. The foot at 2.5x: the tube at 59 and 59.5 is a broad smooth band inside the rain's glass column, and a faint dome of the 6 PM cloud stands over it;
   both go at 60. The band is in the line-alone build too: it is the line's, not the icons'.
3. The drops at 6x: fit 2's dark drops stand to 59.5; fit 3's are a faint pale streak from 56.5 on. So in fit 3 the dark drop all but goes in one
   sixtieth at 56.5 while its cloud stands at seven eighths of its eighth.
MEASURED (iPad 1408 by 852, rain, Now to This Week, frames 56 to 60 by halves; share.py; shares of frame 56; upper half = hours within 90 degrees of
the top; ground = the same frame with diag=small-off; line alone = a LAB build of fit 3 with the hours not drawn, never in a tree, 603,616 B):
- THE LEAD'S BAR AS WRITTEN, discs against the ground, upper half: 1, 1.071, 1.019, 1.033, 0.986, 0.735, 0.251, 0.129, 0. Largest step 0.484
  (58.5 to 59): OVER 0.40. FAILS.
- band against the ground, upper half: 1, 0.900, 0.771, 0.716, 0.644, 0.463, 0.161, 0.073, 0. Largest step 0.302. Holds.
- THE DROPS' OWN BOXES (x 564-580, y 612-624 and x 617-631, y 612-623, where fit 2 and fit 3 differ at 57), against the line alone, frames 56, 56.5,
  57, 57.5, 58, 59, 59.5: fit 3: 1, 0.555, 0.395, 0.334, 0.288, 0.048, 0.011: step 0.445 at 56 to 56.5: OVER 0.40. FAILS. Fit 2: 1, 0.698, 0.512,
  0.410, 0.338, 0.056, 0.013: step 0.302.
- the icons' own share (fit 3 against the line alone), upper-half discs: 1, 0.710, 0.499, 0.375, 0.271, 0.152, 0.041, 0.011, 0. Largest step 0.290.
  Each hour's own: strongest 0.738, 0.530, 0.430, 0.343, 0.225, 0.068, 0.022; weakest 0.676, 0.470, 0.349, 0.250, 0.130, 0.021, 0.005.
- the line alone against the ground, upper-half discs: 1, 0.888, 0.744, 0.680, 0.597, 0.415, 0.134, 0.064, 0 (largest 0.281); band: 1, 0.895, 0.764,
  0.708, 0.635, 0.456, 0.158, 0.072, 0 (largest 0.298). So no hour stands over its ring's line at any frame; and the 0.484 above is the line's own
  step counted against a frame 56 in which the icons hide the line.
- all twelve discs, icons' own: 1, 0.731, 0.539, 0.423, 0.322, 0.200, 0.090, 0.050, 0.
- programs: 100 ready, 103 at frame 56, 104 from frame 59, in fit 1, fit 2, fit 3 and the line-alone build alike, so the hours add none. UNKNOWN whether
  tree 37 links that one at 59 too (its log is not on disk).
NOT DRAWN: coming, iPhone, the rests by hash, the clip. By the lead's word of 8:36 a failed fit 3 stops here.
READING for the lead's ruling: what makes each number. (a) 0.484: form P's table between its entries 0.5 and 0.25 (cover 0.30 to 0.04) carries most of
the line's fall in one sixtieth; the tables were judged on whole frames only. (b) 0.445: the joined drop's look is the pale tear (RING_JOIN.looks
drops 0, 0), not the dark drop. (c) the foot's broad band: UNKNOWN; my guess, not tested: the tube's widened fade shows the picture behind the glass,
which holds no rain column, so inside the column it is a window.

Free disk 2230145024 B.

## Record 5.93, Dec 10, 2026, 09:05:22 MT (clock as read): the lead's 8:46: fit 3 closed as failed; the line-only form GO as a changed head confined to the ring. Mid-run heartbeat

Built, NOT committed yet (the lead, 8:56: commit after the measures hold; no push of it before the report): 5f9336ad and the confinement only (gradeOf's second argument, one word in index.ts,
my own test case saying both). MEASURED so far: price 603,504 B as sent, 1,834,641 written (+102 over tree 37's 603,402, +5 over 5f9336ad's 603,499). tsc passes; tests/small-arrival 8 of 8.
iPad rain, 42 frames (going 0 and 51.5 to 61, coming 59 to 68.5 and 120, by halves) against tree 37's own stills px for px: equal at every frame but going 57 to 59.5 and coming 60.5 to 63;
the two rests equal by hash (6abe9bf96a, 5ab6754968). Clear night and northern lights on iPad: rests equal by hash (aa943dca83, 355568a667; 125ca65a97, b6084f8c91); frames 56 and 60 equal.
WRONG, found in this run: on clear night at frames 57, 57.5 and 58 the moon at sculpture size is NOT equal to tree 37 by hash: 1,450 px of it differ by at most 3 of 765, the head the
brighter. From 58.5 it is equal. Cause UNKNOWN yet; being read. Northern lights' middle (its crescent and the ice) is equal at 57 to 58.
Given back on the lead's word at 8:48: dist-37M, the line-alone lab build, 72 stills (70,479,563 B). Free disk 2205208576 B.

## Record 5.94, Dec 10, 2026, 09:26:19 MT (clock as read): the ring-out's changed head d2f28b2b (the ring's line only, confined to the ring), committed, NOT pushed, not joined

d2f28b2b909738a45d1dece1e2d6ce538ccea051 on agent/small-ring-out in /tmp/wt-join, one commit over 5f9336ad (the lead's GO of 8:46; "no push before your report", 8:56).
What it is: gradeOf takes a second argument and the hour ring alone passes it, so the parts of the last eighth are the ring's; a night body at sculpture size and the ice keep whole eighths.
WRONG FIRST (clip and two strips beside this record; iPad rain, tree 37 beside the head at 1 to 1):
1. The line moves on whole frames only: 57 = 57.5, 58 = 58.5, 59 = 59.5 going; and its fall from 58.5 to 59 is 0.487 of the band in one sixtieth.
2. The hours stand as gaps in the tube to 59.5 and close in one frame at 60 (to the stage's way out under row 353, the lead's 8:46).
3. Coming, the line is faint at 60.5 and 61 and near whole at 61.5: the larger step on that side.
OWN ERROR of this run: at 9:08 I called the NOW mark's near light the measured cause of a difference on clear night's moon and mended it. It was the order of my own draw; the mend changed no hash
anywhere and is out (the lead's word of 9:22).
MEASURED:
- price: 603,504 B as sent, 1,834,641 written; tree 37 603,402 (+102); 5f9336ad 603,499 (+5). Under 614,400.
- small tests whole: 19 files, 184 pass, 1 expected fail (of 185). tsc passes.
- rests equal to tree 37 by hash (Now standing: frame 0 going, frame 120 coming): iPad rain 6abe9bf96a, 5ab6754968; iPad clear night aa943dca83, 355568a667; iPhone rain 3ea0ae1600,
  b6af14afb2; iPhone clear night 9393b70100, 8758955987; desktop rain 9d891a51a2, 02a66fd9aa; desktop clear night 30994346d2, 3de0e9e32a. iPad northern lights 125ca65a97, b6084f8c91.
- iPad rain, 42 frames against tree 37's stills px for px: equal at every frame but going 57 to 59.5 and coming 60.5 to 63.
- the night body at sculpture size: iPad clear night, frames 56 to 60 by halves, drawn in the same order on both: inside 135 px of the ring's middle (597, 385) no px differs at any frame; the
  differing px lie 192 to 309 px out at 57 to 58 and 140 to 328 px out at 58.5 to 59.5. Frames 56 and 60 equal whole (a610b4a274, 4573320450).
- the ice (and its crescent): iPad northern lights, the same frames: inside 135 px no px differs; differing px 170 to 307 px out at 57 to 58, 140 to 343 px out at 58.5 to 59.5. 56 and 60 equal
  whole (2941d9e183, 1dfe74ac01).
- the line's steps as they stand (band outside the hour discs, upper half, against the ground, shares of frame 56; 56 to 60 by halves): 1, 1.011, 0.765, 0.774, 0.639, 0.650, 0.163, 0.165, 0.
  Largest step 0.487 (58.5 to 59). The discs: 1, 0.985, 0.726, 0.731, 0.619, 0.617, 0.245, 0.246, 0; the strongest single hour 0.935 at 59 and 0.939 at 59.5.
- programs, head: iPad rain 100 ready, 102 at 51.5, 103 at 56, 104 at 59; clear night 116 at frame 0 and 119 at 56, tree 37 the same; northern lights 115, 116 at 56, 117 at 57, tree 37 the same.
A FAULT FOR THE LEAD'S LIST, not chased: iPad clear night, tree 37's own frame 57 differs by which frame the page drew before it: after frame 0 its hash is 1ef604a774, after 56 a37f66c939;
57.5: 3c09c37e89 and 01b49eae5d; 58: 7bd322e76d and 539afbaadc; 58.5, 59, 59.5 the same either way. About 1,450 px of the moon at sculpture size, at most 3 of 765.
UNKNOWN: whether tree 37 links the one program at rain's frame 59 (not drawn); why the tube is a broad band inside the rain's column (not drawn).
Given back: the 9 ground stills (9,152,687 B) after the measure. Free disk 2152542208 B.

## Record 5.95, Dec 10, 2026, 09:45:19 MT (clock as read): d2f28b2b pushed; the LAB patch for the stage's cap (the lead's 9:10; row 353), drawn

d2f28b2b909738a45d1dece1e2d6ce538ccea051 pushed on agent/small-ring-out at 9:31 on the lead's word; not joined.
THE CAP PATCH, LAB ONLY, never in a tree: /tmp/s110/cap-lab.patch (13,464 B, sha256 d5ed21e82afe162a), on lab/markBase10 at b5a1d6b4, one file (src/world/small/index.ts, 11 lines in, 4 out).
What it does: at the arc's first step of 240 the bead is drawn at the share the frame hands as `values.cap` on the thing that carries `drawn` (0 nothing, 1 whole; none handed: 1), its length and
its width alike, about its seat on the circle, its lines with it. One matrix; no mesh, no draw, no program, no shader text more. A page may name the share (`__labCap`).
WRONG FIRST (two sheets beside this record, iPad capture 2388 by 1668, 8x, box x 867-947, y 938-998):
1. With the NOW mark drawn whole the bead is not seen under it at all: shares 2/6 and 4/6 are one picture by hash (fd966fb1dd); only the whole bead shows a blue edge past the mark.
2. At share 1/6 the bead is a faint dark speck of about 4 px; from 2/6 it reads as a ring, since its rim line is one px at every size: a ring that widens, not glass that fills.
3. From the whole bead to step 2 the round bead becomes a capsule in one frame, and at step 3 the blue core line stands whole in one frame. The arc's own steps; not touched.
MEASURED:
- price on the lab base: 619,566 B as sent, 1,879,770 written; with the patch 619,705 and 1,880,054: +139 B as sent (I had stated 60 to 120). The lab base is over the line of 614,400 by itself.
- the bead's box across at shares 2/6, 3/6, 4/6, 5/6, 1: 11, 16, 20, 26, 31 px of the capture (px differing from share 1/6: 82, 186, 327, 514, 635).
- rests equal to the lab base by hash (frame 600, no share named): iPad ba4fa95381, iPhone 54d0fb6274, desktop 35fc43e604. Step 1 with no share handed equals the base: iPad 92776b3ae4, iPhone
  c8326471e3. Step 2 equal (08846e5729). Draw calls 136 with it and without it on iPad, 120 on iPhone.
- tsc passes on the patch. No test run on it (lab).
Free disk 2192605184 B.

## Record 5.96, Dec 10, 2026, 09:48:02 MT (clock as read): the cap patch sent; the two lines owed under the lead's 8:46 item 6, by reading, no draw

Sent: the cap patch to the stage (LOW, 9:45) and the report to the lead (HIGH, 9:46). /tmp/wt-join back clean on agent/small-ring-out at d2f28b2b.
THE PROGRAM AT RAIN'S FRAME 59. STATED, from records 5.7x of this file: tree 36 linked one program at frame 59 of the same move on iPad (103 at 56 to 58, 104 at 59),
on the tree and on form K alike, and tree 36 drew NOTHING of the ring at 59. Tree 37 draws nothing of the ring from 58.5 (its stills, the head's strip). The head ends at
the same count (104 at 59). So by reading the program at 59 is not the ring's line. UNKNOWN which thing links it, and UNKNOWN on tree 37 itself: its rain log is not on
disk, and no still was drawn for it. Not alike: tree 36's count at ready was 99, the head's 100.
THE BROAD BAND INSIDE THE RAIN'S COLUMN. STATED, by reading src/world/glass/shaders.ts line 462 and src/world/pipeline.ts lines 172 to 177 (read, not touched): a small
body's outline fade mixes the body into `uBehind`, the picture of the pass 'behind' (the sky and sea, the rainbow, the rain behind). No glass is in that picture. So
where a fading small body stands over other glass, its fade paints the picture WITHOUT that glass: a window. In the last eighth the fade is at its widest
(arrival.ts, thinPx times LAST.edge), so at 59 and 59.5 the tube is a broad smooth band of sky inside the rain's glass column. Tree 37 draws no ring there, so the tree
has no band. It is the price of drawing the line in those frames at all. UNKNOWN by measure: nothing was drawn for it. Its mend would not be mine alone (the fade's
text is the glass's).
Free disk 2191593472 B.

## Record 5.97, Dec 10, 2026, 10:05:09 MT (clock as read): the lead's 9:50; the arc's steps 2 and 3, a LAB cell begun (heartbeat)

The lead's 9:50: the cap patch stays lab with the stage; next cell on the same lab base the arc's own steps 2 and 3; rows 415 and 441 GO as one lab cell, the count first; give back the
cap's stills. Given back at 9:56: 83,688,577 B (the two sheets kept). Said before the draw at 9:58 (LOW).
THE CELL (LAB, in no tree, over the cap patch on b5a1d6b4, one file): (a) `drawn` is read to a sixth of a step between steps 1 and 8; (b) the core's width is whole at six tube's widths of
tube, not three. MEASURED so far: 619,721 B as sent, 1,880,085 written (+16 over the cap patch, +155 over the lab base 619,566). iPad, mark off, frame 600, calls 136 at every step:
step 1 92776b3ae4 (equal to the base); steps 1 1/6 and 1 2/6 the same picture as step 1 (the body does not lengthen before step 1.37, by reading: the head is shorter than the cap till then);
1.5 3d08dbb43f, 1 4/6 48a29cc21c, 1 5/6 fe9ca1cb2f, 2 c284770302, 2.5 be9a65c303, 3 839c186de5, 4 04ee17df20. Not looked at yet. A turn of ten frames ran out of its 172 s at the ninth
(the lock was waited for); its stills stand, its hashes do not.
Free disk 2174566400 B.

## Record 5.98, Dec 10, 2026, 10:19:17 MT (clock as read): the arc's steps 2 and 3, three drafts of the LAB cell drawn (iPad, frame 600), none passed

All LAB, in no tree, on b5a1d6b4 over the cap patch, one file. Said before each draw (LOW, 9:58, 10:08, 10:12). Sheets beside this record, 6x, box x 857-957, y 928-998 (mark on: y 918-998).
(a) SIXTHS + WIDTH: `drawn` read to a sixth of a step between steps 1 and 8; the core's width whole at six tube's widths (was three). 619,721 B as sent.
    WRONG: the core is blue crumbs from step 2 to 2 4/6 (one, two, three dots, a dashed hair); a clean thin line from step 3. The length is carried on evenly from step 1 3/6;
    steps 1 1/6 and 1 2/6 are the bead's own picture. Mark on: the core is not seen under the mark before step 5; the glass comes out from behind the mark as a capsule's end.
(b) (a) + A FLOOR: the core stands from a tenth of its width on. 619,727 B. WRONG: no crumbs, but a thin blue hair about 8 px long stands in one frame at step 3 (nothing at 2 5/6).
    Rest ba4fa95381 and step 1 92776b3ae4 equal to the base; steps 3 and 4 equal to (a) by hash (839c186de5, 04ee17df20).
(c), (d) (a) + THE LEVEL: the core's dress, already one of its own at every step, takes its vapour's cover by the share its width takes (c: its line's amount too; d: the cover alone).
    619,744 and 619,738 B. Programs 111 at rest and at every step drawn; calls 136. c and d are ONE picture at every frame drawn (the line's amount does nothing on this dress).
    By eye the best rise: nothing at step 2, a faint hair at 2 3/6, soft at 3, fuller to 6. WRONG: STEP 1 IS NOT THE BASE'S (62bebb4afc against 92776b3ae4): the blue fringe of the
    edge lines is of the same dress and the same vapour, so it is gone at the bead and comes up with the core. The bar "step 1 equal to the base by hash" FAILS on it by construction.
MEASURED hashes (iPad, mark off): (a) 1.5 3d08dbb43f, 2 c284770302, 2.5 be9a65c303; (b) 2 eb76990c79, 2.5 632b1da2d8, 2 5/6 eb661f8295, 3 1/6 fcdbf83df7, 3.5 6cccce9581;
(d) 2 f4140faada, 2.5 469aa5b5a1, 3 5e6601911f, 3.5 8b1642c826, 4 f21b5929c4, 5 396a2a111a, 6 13deaaf051. Mark on, (a): 1 58ef88b151, 1.5 c6963d6b45, 2 245c22efaa, 2.5 d2f82e543a,
3 8f77c71ec0, 4 0a42a21495, 5 14c8157b68, 6 eb1b959a1a, 8 04df3fd9fc; calls 138.
NOT DRAWN yet: the base's steps 2 to 8 beside; mark on for (b) and (d); iPhone and desktop.
Free disk 1963765760 B.

## Record 5.99, Dec 10, 2026, 10:34:11 MT (clock as read): the arc's steps 2 and 3: drafts b and d against the bars (LAB, in no tree)

Both on b5a1d6b4, one file, the cap patch inside them. Patches beside this record: lab-steps-b-floor-on-b5a1d6b4.patch (16,206 B, sha256 9212d4a922f05890) and
lab-steps-d-level-on-b5a1d6b4.patch (20,843 B, sha256 194cbc61de1cd97c). /tmp/wt-join stands detached on b5a1d6b4 with b applied, not committed.
WRONG FIRST (three sheets beside this record: steps 2 to 8 the base above b above d, mark off and mark on, iPad 4x; b on iPhone 8x):
- b: a thin blue hair about 8 px long stands in one frame at step 3 (nothing at step 2, nothing at 2 5/6). It is a tenth of the line's width, not the whole line, but it comes in one frame.
- d: the bead and the capsule's first steps have no blue fringe; it comes up with the core. Step 1 is not the base's.
- both, mark on: the bead is hidden; by whole steps the first glass is a cream arc past the mark at step 2. By sixths it comes over the frames the stage gives it (step 1 3/6 shows a part of it).
- both: steps 1 1/6 and 1 2/6 are the bead's own picture; the body lengthens from step 1 3/6.
- the base, for the pair: crumbs at step 2, a whole streak at step 3, a broad streak at 4 (mark on: a broad blue streak beside the mark in one frame at step 4).
BARS, MEASURED:
- b, rests equal to the base by hash: iPad mark off ba4fa95381, the true rest (mark on, no knob) 12d7c8c1fe, iPhone 54d0fb6274, desktop 35fc43e604. Step 1 equal: iPad 92776b3ae4 (mark off),
  58ef88b151 (mark on); iPhone c8326471e3. PASS. d: rests equal (ba4fa95381, 12d7c8c1fe); step 1 NOT equal (62bebb4afc mark off, 0f5ec23a56 mark on). FAIL by construction.
- draws: iPad 136 mark off and 138 mark on, iPhone 120, desktop 119, on the base, b and d alike. Programs 111 on iPad at every frame drawn, base, b and d; iPhone 110, desktop 87 (b only).
- bytes as sent / written: the base 619,566 / 1,879,770; the cap patch 619,705 / 1,880,054; b 619,727 / 1,880,097 (+22 over the cap patch, +161 over the base); d 619,738 / 1,880,131
  (+33, +172). The base alone is over the line of 614,400.
- mark on, b: steps 2, 2.5, 3, 4, 5, 6 equal by hash to draft a's (245c22efaa, d2f82e543a, 8f77c71ec0, 0a42a21495, 14c8157b68, eb1b959a1a), 7 36e4980e16; step 2 is the BASE'S picture too (245c22efaa):
  under the mark the base's crumbs are not seen. The base, mark on: 3 650106ff6b, 4 1b692df04b, 5 1e4b05a782, 6 ee09327f6d, 7 731f38943d, 8 46297aeb28.
  d, mark on: 2 ad9b1fe6f7, 3 0fea4755c5, 4 885d3b0384, 5 7d154c2597, 6 58364b64c2, 7 6ebff07c8b, 8 e9c65bbea4.
- the base, mark off: 2 08846e5729, 3 403dc5d626, 4 3a72193e3c, 5 f93c8b4412, 6 e39ae68097, 7 2b9d90b944, 8 50e46d964a. b on iPhone, mark off: 2 593f8f432c, 2.5 f9ca7a5d67, 3 6c3f19e7b9, 4 408170f311.
- the core's width by reading (shares of whole at steps 2 to 8): the base 0.06, 0.35, 0.70, 0.95, 1, 1, 1; b and d 0 (b) or 0.02 (d), 0.10, 0.24, 0.41, 0.59, 0.77, 0.90; whole at step 10.
NOT RUN: any test (lab); d on iPhone and desktop; no clip (stills of steps, frame 600).
STATED: each sixth walked is a mesh and a dress of its own, as each whole step is today; UNKNOWN what a walk of 42 sixths costs a frame on a phone.
Free disk 1802682368 B.

## Record 5.100, Dec 10, 2026, 10:45:53 MT (clock as read): rows 415 and 441, the far-side colour (LAB, in no tree); the steps cell, draft d ruled the lab's form (the lead, 10:38 AM)

ROWS 415 AND 441. Lab on tree 37 (939550c6), my two files, a page knob (__lab415); one build: 603,690 B as sent / 1,835,002 written (tree 37: 603,402 as sent; +288 with the knob in it).
One lock turn, Desktop, clear_night, frame 600. Sheet beside this record at 1 to 1 (the cut, then 20:48 and 22:00, each as the cell stood and with the far colour):
lab-415-far-colour-desktop-1to1-x2180-2360-y270-960.png.
WRONG FIRST:
- the far-side colour does NOT act at 22:00 nor at 20:48: the line stays the sky's hue, and with the tint taken off it is bluer than the cell that stood. Expected wrong (a), and it happened.
- the stars with a line (thin 1, 43.2 times at 22:00) read as wire: a white-blue outline round five dim bodies. Expected wrong (d).
- the cell as it stood is cream at 22:00 only; at 20:48 its three moons are blue-lilac, as the lead saw.
MEASURED (px of luma 150 or over in the row's box x 2236 to 2310; mean; red over green, blue over green). The cut's crescent: 125 px (199, 179, 170) 1.114, 0.950.
- 22:00, as stood (tint 1.9, 1.05, 0.4): 123 px (194, 176, 168) 1.105, 0.953. PASS by the measure (both within 0.05).
- 22:00, far colour (1.3, 0.98, 0.75), no tint: 120 px (169, 179, 206) 0.946, 1.152. FAIL.
- 20:48, as stood, rows 1 to 3: (168, 172, 217) 0.976, 1.260; (168, 172, 217); (172, 174, 216) 0.986, 1.238. FAIL.
- 20:48, far colour: (153, 180, 244) 0.849, 1.354; (154, 181, 244); (158, 182, 242). FAIL, further off.
- the stars, 22:00: as stood 0 px of 150 (most 80); with the line 2 to 8 px (146, 157, 184) 0.93, 1.17. The cut's stars in the same screen (rows y 584 and 656): 96 and 104 px
  (170, 164, 167) 1.037, 1.017 and (171, 165, 168) 1.035, 1.021, most 204. The star's own picture (Free stars 512, alpha 128 or over): (255, 236, 225) 1.082, 0.953.
- programs 103 and calls 95 with the knob named and without it (both hours). Hashes: 22:00 123d2421d1 (as stood), 229d9aa19c (far); 20:48 6d1a00a5f0, 37f03d1761.
WHY, by reading (STATED): the glass's line 1375 of shaders.ts fades the far colour out where light()'s sun is under 0.05 (uLineHueDark, one number for all glass) and on faces turned
to that sun (uLineHue's facing); by night light()'s sun is the moon, dark. Not my text.
NOT DRAWN: 20:58; the picture's hour with a day level; any other size.

THE STEPS CELL, d. The lead's bars of 10:38 AM: (1) every rest equal to the base, three sizes, mark on and off; (2) step 1, the cream line within 2 levels; (3) the fringe whole by a named
step; (4) by sixths 1 3/6 to 4 no part of the core in one sixth; (5) programs and draws as the base's.
- Desktop, one lock turn (10:40:30, d's build): the turn TIMED OUT at 170 s after seven stills (a frame cost 20 s, not the 7.5 I reckoned; its printed lines were lost in a pipe, my
  fault; the tool now prints by line). The seven stills (the rest mark on, the rest mark off, steps 1 3/6, 2, 2 1/6, 2 2/6, 2 3/6) are ONE picture by file (md5 22c23a30c0), and it is
  draft b's Desktop rest's file (bNd-none.png, same md5), whose page hash 35fc43e604 equals the base's (record 5.99). So Desktop draws no arc at any step: it has no hour ring (the hours
  are a list there). Bars (1) and (4) hold on Desktop for want of a ring. MEASURED by file; the page's own hash of d on Desktop NOT read (lost with the lines).
- bar (2) on iPad, from stills in hand (base against d at step 1, the bead's box): mark on: 49 cream px (the base's px with red 8 over blue and luma 120 or over), none differs. PASS.
  Mark off: 163 cream px, 11 differ, 1 over 2 levels (5 levels, where the cream meets the fringe). FAIL by one px. Blue px: 225 of 2,242 over 2 levels (most 54) mark off, 171 of
  1,769 (most 34) mark on: the fringe, as ruled. Neither cream nor blue: 7 px over 2 levels (most 11) mark off, 6 (most 6) mark on.
- bar (3) by the formula (STATED, not drawn): the core's level and width are whole when the tube is six of its widths long: step 9.6, so the first whole step is 10 (0.81 at step 8,
  0.93 at 9). Between steps 1.37 and 8 a sixth adds 0.02 of the level.
- the pair by px on iPad (base against d, px differing / most): step 1 280 / 34 mark on, 322 / 54 off; 2: 399 / 37, 442 / 50; 3: 566 / 62, 660 / 86; 4: 796 / 76, 933 / 91; 5: 854 /
  77, 1,017 / 92; 6: 920 / 76, 1,091 / 92; 7: 888 / 69 (mark on); 8: 822 / 36 (mark on). The base's core is whole at three widths, d's at six, so they differ to step 10.
GIVEN BACK on the lead's word: /tmp/s110/dist-step (24,164,204 B) and /tmp/s110/dist-stepc (24,164,252 B).
HOLD (the lead, 10:42 AM): no new lock turn before 11:00.
Free disk 1804816384 B.

## Record 5.101, Dec 10, 2026, 10:55:34 MT (clock as read): the steps cell's bar (4), its measure stated before the draw; the hold

THE HOLD: the lead's 10:42 (no new lock turn before 11:00) and 10:53 (moved to 11:08:00). A chain of mine armed for 11:00 was stopped by its own process id (27035, a shell I started) at
10:54:37 and armed anew for 11:08:00. No lock turn of mine ran between 10:43:20 and now.
BAR (4), THE MEASURE, stated before the iPhone and iPad sixths are drawn (tool /tmp/s110/sixth.py): the core's ground is the inside of the hull of the capsule's cream line in the
earlier still, 3 px clear of the cream of both stills; on it, between a still and the next, the px whose blue excess (B - (R+G)/2) rises 12 or over, and the largest joined group of
them. A part of the core come whole in one frame is a joined group with a large rise. I call it PASSED where no sixth holds a joined group over 5 px.
The measure on stills in hand (iPad, mark off), so its scale is known:
- the base by whole steps: 1 to 2: 3 px, group 2 (rise 19); 2 to 3: 43 px, group 43 (rise 31): the whole streak in one frame; 3 to 4: 59, group 52; 4 to 5: 33, group 33.
- b: 2 to 2 3/6: none; 2 3/6 to 2 5/6: none; 2 5/6 to 3: 21 px, group 21 (rise 28): THE HAIR, in one sixth; 3 to 3 1/6: 2; 3 1/6 to 3 3/6: 3; 3 3/6 to 4: 4, group 3.
- d by halves: 1 to 2: none; 2 to 2 3/6: 1 px; 2 3/6 to 3: none (most rise 4); 3 to 3 3/6: none (6); 3 3/6 to 4: none (8); by whole steps 4 to 5: 12 px, group 10 (rise 15); 5 to
  6: 21 px, group 20 (rise 22). So d's core comes faster past step 4 than before it; by sixths there a group of 20 over six sixths is about 3 px a sixth, STATED, not drawn.
ON iPHONE the NOW icon stands in the bead's box (a cloud and its drops, cream), so the hull is not the capsule's: there the ground is the whole box (x 262 to 326, y 1553 to 1615)
less the cream, and the fringe ahead of the cap is in the count. b on iPhone by that measure: 1 to 2: 10 px, group 5; 2 to 2 3/6: 10, group 6; 2 3/6 to 3: 21, group 17; 3 to 4: 24,
group 19. The eye at 6x judges beside it.
BAR (2)'s one px (iPad, mark off): x 896, y 968, the base (131, 119, 121), d (130, 116, 116): the dim left limb where the fringe meets the line.
Free disk 1803968512 B.

## Record 5.102, Dec 10, 2026, 11:13:43 MT (clock as read): the steps cell, draft d on iPhone and by sixths on iPad (LAB, in no tree); the lead's bars of 10:38 AM

Two lock turns after the hold (11:08:01 to 11:10:28; 11:10:35 to 11:12:52), d's build /tmp/s110/dist-stepd and the base's /tmp/s110/dist-capbase, frame 600. With the Desktop turn: three.
WRONG FIRST, by my eye (sheets beside this record: lab-steps-d-ipad-sixths-6x.png, lab-steps-d-iphone-sixths-6x.png; d above b and the base, same box, 6x):
- d's capsule stands bare to step 3: no blue fringe round it, and its upper left limb, which the fringe carried, reads thin and dim. It is a plainer first glass than the base's.
- d's core at 3 3/6 is a faint grey-blue hair; b's at the same step is a clear blue line. The line is slow to be seen: by the formula it is whole only at step 10.
- on iPhone the NOW icon's drop stands over the capsule's head at every step (the stage's seat, not this cell); a red streak stands inside the bead from step 1 on b and d alike (the
  base's picture at step 1).
- no frame in either sheet holds a part of the core that the sixth before did not.
MEASURED:
- bar (1), rests against the base by hash: iPad mark on 12d7c8c1fe, mark off ba4fa95381 (records 5.98, 5.99); iPhone mark on a055b609fe on d and on the base, mark off 54d0fb6274 on
  d (the base's of record 5.95); Desktop by file (record 5.100), the page's hash not read. PASS, with that one hash unread.
- bar (2), step 1 on iPad (record 5.100, 5.101): mark on PASS; mark off ONE cream px of 163 over 2 levels (5). iPhone step 1: d 3e31f1a8e8, the base c8326471e3; px not counted.
- bar (3): STATED by the formula, step 10; not drawn.
- bar (4), iPad mark off, by sixths 2 3/6 to 3 3/6 (the measure of record 5.101): no px rises 12 or over in any sixth; the most rise of blue in a sixth 2, 1, 4, 4, 4, 4. PASS on those
  six sixths. Hashes: 2 4/6 2d87a194ea, 2 5/6 cba8684194, 3 1/6 474f6225ac, 3 2/6 afd2b02f44 (2 3/6 469aa5b5a1, 3 5e6601911f, 3 3/6 8b1642c826 of record 5.98).
  NOT DRAWN by sixths on iPad: 1 3/6 to 2 2/6 and 3 4/6 to 4 (by halves there: none, 1 px, none, none, none; record 5.101).
- bar (4), iPhone mark off (the box measure, the fringe in the count): 1 to 2 3/6: 9 px, group 3; then by sixths to 3 2/6: 1 px, 0, 1 px, 0, 0 (most rise 12, 6, 14, 8, 6). PASS on
  those five sixths. Hashes: 1 3e31f1a8e8, 2 3/6 3922eaf68c, 2 4/6 cca2455c00, 2 5/6 4fff9fb0e3, 3 588277c3d2, 3 1/6 757c132ee3, 3 2/6 40e7f0c765.
- bar (5): programs 111 on iPad and 110 on iPhone at every frame drawn; draws 136 on iPad mark off, 120 on iPhone mark off, 121 on iPhone with the mark on, on d and on the base alike.
- frame cost: iPhone 12.5 s a frame after a first of 46 s; iPad 14.5 s after 46 s.
Free disk 1759879168 B.

## Record 5.103, Dec 10, 2026, 11:16:45 MT (clock as read): rows 415 and 441, the sky's hue by the sun's height (a READ, no draw); d's patch to the stage

d's patch went to the stage (LOW, 11:13:47) on the lead's ruling of 10:38; the lab branch is origin/lab/markBase10 at b5a1d6b4d1d009a0a359a418f611e2a0362b7a47.
THE READ (a scratch test of pure numbers in /tmp/wt-join, 1 s on the lock at 11:14:57, the file removed): the sky's fills(sun height, the showcase's height), blue over green (red over
green), overhead | the ring of the horizon:
- 10 deg: 3.05 (0.53) | 1.63 (0.98). 3: 5.37 (0.49) | 3.28 (1.09). 0: 9.29 (0.56) | 7.03 (0.97). -0.75, -1.5, -2.25: 9.29 (0.56) | 7.03 to 7.04 (0.96).
- -3: 8.38 (0.89) | 7.04 (0.96). -3.75: 4.59 (0.89) | 7.04 (0.95). -4.5: 2.52 (0.89) | 7.05 (0.95). -5.25: 2.11 (0.89) | 3.97 (0.81). -6: 2.11 (0.89) | 2.18 (0.81).
- -8, -10, -12, -18, -30, -45: 2.11 (0.89) | 1.88 (0.81), one hue.
SO (STATED): the tint that passes at 22:00 holds from -8 deg down; between the horizon and -6 deg, where the list's line comes up today (8 steps; 20:48 is step 4, 20:58 step 6), the
hue swings four-fold and overhead and horizon are far apart, so no tint by step holds cream there. The tint-by-step road of my 10:46 is WITHDRAWN undrawn.
ROADS LEFT, mailed to the lead LOW at 11:15:26: (A) the world's one uniform; (B) in my settings, the list's line coming up between -6 and about -9 deg in place of 0 and -6.
THE LAB TREE: /tmp/wt-join detached on 939550c6 with the knob (ramp added for (B), the sun's height printed for the tool), tsc clean, NOT built, uncommitted; its patch beside this
record: lab-415-441-knob-on-939550c6.patch. Nothing drawn until the lead rules.
Free disk 1758597120 B.

## Record 5.104, Dec 10, 2026, 11:26:27 MT (clock as read): rows 415 and 441, road (B) drawn (LAB, in no tree): FAILS at 21:15; stopped

The lead's GO of 11:19 AM: one build, one lock turn, five stills. Given back first on the lead's word: /tmp/s110/cap (437,803,670 B), dist-stepb (24,164,216), dist-stepd (24,164,250),
dist-capbase (24,163,889), dist-cap (24,164,173); free disk after 2,297,163,776 B.
Lab on tree 37 (939550c6) with the knob's patch (lab-415-441-knob-on-939550c6.patch, 7,162 B, sha256 48266b561dc1ac03): build 603,739 B as sent / 1,835,207 written (tree 37 603,402
as sent). One lock turn from 11:21:07, Desktop, clear_night, frame 600. On each page tree 37's picture by the knob (the ramp out of reach) and then road (B): the list's moon's line
(level 300, thin 1.6, tint 1.9, 1.05, 0.4) coming up between -6 and -9 deg, and ONE trial form of the list's stars (line 43.2, thin 0.5, tint 1.66, 1.05, 0.46, the same ramp).
MY FAULT FIRST: the turn TIMED OUT at 170 s with FOUR of the five clocks drawn (22:00, 21:15, 21:30, 20:58); 20:48 was NOT drawn. A page cost about 35 s, not the 28 s I reckoned.
Its printed lines were lost again, so this turn gave NO hash, NO count of programs or calls and NO sun's height; tree 37's own build was not drawn either. The eight stills stand.
WRONG, by my eye (sheet beside this record: lab-415-roadB-desktop-list-4x-x2226-2320-y290-740.png: the cut, then tree 37 and road (B) at 20:58, 21:15, 21:30, 22:00, same box, 4x):
- 21:15: the line is a thin pale grey-rose hair, not cream. EXPECTED WRONG, and it happened. Bar (2) FAILS there.
- 21:30: the line is white-cream, paler than the cut's; the upper horn's tip is a flat grey-white slab. 22:00: warm cream, the nearest; it is the cell that stood at 22:00.
- a cross of 3 px stands off the upper horn's tip wherever the line stands (21:15, 21:30, 22:00); it stood in the cell at 22:00 too.
- 20:58: the moons are plain, vapour only, no rim: the known loss. Against the cut's lit glass they read as a grey smear.
- the body under the line stays dark in every still; the cut's moon is lit through.
- the stars' trial form: bright grey-white, but hollow: lit edges round dark middles, four broad arms. The cut's stars are eight thin rays with a bright heart. Not a body of light.
MEASURED (px of luma 150 or over in a row's box x 2236 to 2310; mean; red over green, blue over green). The cut's crescent 125 px (199, 179, 170) 1.114, 0.950; the cut's stars
(170, 164, 167) 1.037, 1.017, most 204.
- 20:58: road (B) and tree 37 are one picture, px for px (0 px differ). No row holds a px of 150 (most 133 to 142 on the moons).
- 21:15, (B): moon rows 11 px (170, 157, 161) 1.081, 1.024 and 21 px (168, 156, 157) 1.081, 1.011, most 170. Tree 37: none (most 132, 142). By the measure I named (a row of 20 px or
  more within 0.05 of 0.950): the second row is off by 0.061. Bar (1) FAILS by 0.011 on that row, though the hue is rose-grey, not blue.
- 21:30, (B): moon rows 123 px (188, 177, 174) 1.062, 0.981 and 130 px (188, 177, 174) 1.060, 0.982, most 218 and 220. Blue over green 0.031 from the cut's; red over green 0.052.
- 22:00, (B): 123 px (194, 176, 168) 1.105, 0.953, most 218. Within 1 level of the cell that stood (219 px differ by 1).
- the stars' brightest level, (B)'s trial form: 21:15 153 to 166 (tree 37: 58, 59); 21:30 203 to 216 (67 to 73); 22:00 199 to 215 (79, 80). The cut's 204. Hue at 22:00
  (172, 162, 162) to (173, 166, 167): 1.044 to 1.064, 1.001 to 1.007.
STATED: at 20:48 the sun is higher than at 20:58, so by the ramp no line stands there and the picture is tree 37's; not drawn. Tree 37 by the knob is tree 37 to the bit by reading
(step 0 wears the dress it always had); not measured against tree 37's own build.
UNKNOWN: the sun's height at each clock; programs and calls of this build (the first knob build: 103 and 95, record 5.100); the crescent behind a cloud (I15, I19); any other size.
WHICH BAR FAILS: bar (2) at 21:15 (the first faint steps are not cream), bar (1) by my own measure at the same clock by 0.011, and 20:48 is undrawn. STOPPED, by the lead's word.
The lab tree /tmp/wt-join is clean again on agent/small-ring-out (d2f28b2b). Free disk 2267418624 B.

## 5.105 (Dec 10, 11:36:41 MT as read): the lost lines mended; the leaning for the unit icons, before any draw

Nothing drawn, nothing built. The lead's word of 11:29: road (B) closed as NOT PASSED; rows 415 and 441 wait on the world's price for road (A).

THE LOST LINES (the lead's item 2). It is so from now: every lock turn of mine goes through tool-lockturn.sh (this folder; /tmp/s110/lockturn.sh).
The command's stdout and stderr ARE the file /tmp/s110/logs/<name>.log (no pipe), so each line stands in the file as it is printed; a turn is refused
before the lock unless (pages + 1) x 35 s fits 170 s, so at most 3 pages a turn; the command is cut at 165 s by a timeout that is the script's own child.
MEASURED without a browser on a lock file of my own: a turn cut from outside after 3 s kept its 4 lines and its closing line, and left no process;
a turn of 4 pages was refused (175 s). OWN ERROR found in the first draft of it: a cut from outside left the command running (pids 4320 and 4321, both mine,
stopped by id); the script now passes the cut on.

WRONG, by my eye on the sheet list-desktop-1to1-x2060-2400-y290-740-cut-t37-2200-t37-2058-rest.png (the same box of all four: approved Desktop 01 Now; tree 37 at 22:00;
tree 37 at 20:58; a rest still of 7:26 AM with no knob set, its tree not in my record): at the picture's own hour (its list runs 8 PM to 1 AM) the stars are the icon
least like its cut: soft lilac flakes with a flat top where the picture has crisp cream sparkles with lit ridges and dark valleys. The moons are dull bodies in a thin line
where the picture's have a broad warm lit limb. The clouds are matte with an even line where the picture's have a gloss and sparks. At 22:00 and 20:58 the whole list is dead (rows 415, 441).
MEASURED (one tool, numpy on the PNGs, boxes x 2226 to 2320, rows of 76 px from y 296 by 72; px of luma 150 or over, of 200 or over, the most):
- cut: rain cloud 215, 41, 239; cloud and moon 187, 24, 232; moons 125, 29, 233 and 127, 29, 233; stars 96, 1, 204 and 104, 1, 205.
- the rest still: 180, 9, 204; 153, 0, 197; 44, 0, 195 and 33, 0, 195; stars 11, 0, 159 and 13, 0, 159.
- tree 37 at 22:00 (its list begins 11 PM): 0 px of 150 in every row; most 134, 80, 79, 79, 80, 80. At 20:58: 0 px; most 133, 133, 142, 60, 60, 60.
- the stars' hue of the px of 150 or over: cut (170, 164, 167) r/g 1.037, b/g 1.017; rest still (158, 149, 167) 1.061, 1.119.
- a star's heart against its own most: cut 108 to 130 under a most of 168 to 204 (38 to 74 below); rest still 149 to 151 under 151 to 152 (flat). Spans 16 to 19 px on both.
- arms counted round a ring at 0.6 of the radius (a crude count): cut 7 or 8; rest still 5 or 6, though the make has eight points (settings.ts line 383).
STATED: the stars' body is the pearl (settings.ts line 325: blur 0.6, facet 0.6, cover 0.85, rim 2, fill SILVER.star), numbers of mine alone.
UNKNOWN: the rest still's tree; tree 37 at rest (not drawn); the ring's sparkle on iPad and iPhone beside its cuts.

THE LEANING sent to the lead (one line, before any draw; lab only): the stars at the picture's own hour (row 441's icon I07; a dress cell of numbers, the pearl's blur, facet, rim, cover and fill
on a page knob), 2 lock turns and one build. Bars: px of 150 or over 75 to 125 a row; hue r/g 1.035 and b/g 1.02 each within 0.04; most 190 to 215, none of 235 or over;
each star's heart 30 levels or more under its own most; spans 16 to 19 px; the other four rows equal tree 37 by the crop's hash; draws and programs the tree's; bytes +0 to +60 B as sent.
Expected wrong: ridges of 1 px crawl as the core breathes; a thinner pearl goes hollow (road (B)'s trial form did); 22:00 stays dead (row 441 by night waits on road (A)); the ring's sparkle is another make.
Beside it, by D398's order (animations first): row 440, the list's icons leaving in a cut; 1 turn to measure on tree 37 before anything else. The lead rules.

Give back, on the lead's word: /tmp/s110/r415 45,149,696 B (kept by ruling), /tmp/wt-join/dist 24,119,326 B (may go), /tmp/s110/dist-37 24,118,490 B and /tmp/s117 77,214,552 B (kept by ruling). Free disk 2265079808 B.

## 5.106 (Dec 10, 11:47:25 MT as read): row 440, the one measuring turn on tree 37 (the lead's ruling of 11:42); half of it drawn

The lead ruled row 440 FIRST; the stars' cell waits and "the stars stay as they stand" stands. Said before the draw (LOW, 11:41:37). No build, no knob.
THE TURN (tool-lockturn.sh, its first run with a browser; tool-move440.mjs; tree 37's own build /tmp/s110/dist-37, 939550c6; Desktop true size 2816 by 1584, Now to This Week, one leave,
the interface on, the fixture's own kind and hour, frame n at bar 2.05 + n / 120): lock 11:41:45, cut at 165 s, 11:44:30. The script held: every line stood in the log as printed
(row440-turn1-lines.txt) and nothing was left running (the browser pid 5787 was ended by the tool's own close).
OWN ERROR: I planned 10 frames at 8 to 13 s a frame; a frame of this move costs about 25 s (MEASURED: ready at 10 s, frame 46 at 51 s, then 77, 102, 127, 153 s). FIVE of ten frames are drawn:
46, 50, 52, 53, 54. Frames 55, 56, 57, 58 and 60 are NOT drawn, so the frame at which each icon goes is NOT measured.

WRONG, by my eye on the strip row440-t37-desktop-list-2x-x2110-2400-y290-740-f46-50-52-53-54.png (2x, the one box of all five frames): the icons do not go as the type beside them goes.
The type fades evenly. The two clouds stand at their whole level and nearly their whole form through all five frames while their labels are nearly gone. The moons are already hollow
outlines at 46 and thinner threads from 50. The stars are no stars from 46: four arm tips and a short upright stroke each. From 50 to 54 nothing of the icons changes. In the readings
(row440-t37-desktop-readings-2x-...png) the drop stands as a bright bead to 54 and the wind's lines are grey threads; the sunset is gone by 50.
MEASURED (one tool, numpy on the PNGs; icon boxes x 2226 to 2310, rows of 76 px from y 296 by 72; px of luma 40 or more over the box's median / the most; the hour label's most in x 2110 to 2200):
- frame 46: rain cloud 810 / 182, label 72; cloud and moon 684 / 185, 65; moons 125 / 117 and 105 / 116; stars 63 / 133 and 53 / 132.
- frame 50: 652 / 183, label 56; 549 / 187, 52; moons 33 / 93 and 33 / 101; stars 21 / 111 and 18 / 110.
- frame 54: 653 / 183, label 40; 547 / 186, 38; moons 34 / 92 and 33 / 102; stars 21 / 113 and 18 / 112. Frames 52 and 53 within 3 px and 2 levels of 50 and 54.
- readings (px / most): wind 467 / 153 at 46, 120 / 119 at 54; drop 903 / 228, 607 / 224; gauge 3 / 149, 2 / 117; sunset 75 / 153, 1 / 100.
- programs 87 at ready, 89 from frame 46 (+2), +0 after; page errors 0 on the five frames.
STATED by reading (src/ui/screens/icons.ts lines 41 and 52; src/world/small/arrival.ts lines 36 to 39 and 70 to 75): the six icons and the four glyphs take ONE share from the interface;
the box's share is rounded to whole eighths, and in an eighth the one thing that changes is how far the body is mixed into what is behind it from its outline inward (wider as the share falls);
the body's pale mass, its line and its lights keep their whole level. So a thin body is eaten early and a fat one stands whole to the last eighth; under a sixteenth nothing is drawn.
If the share falls evenly over the move's first two beats (60 frames), the last eighth stands from frame 49 to 56 and all ten go together at 57: this fits the drawn frames (46 one step, 50 to 54 another).
UNKNOWN: the frame each icon goes and whether in one frame (55 to 60 undrawn); whether the share is even or eased; the way back; any other kind or hour.

THE PLAN sent to the lead (one line): an icon box goes as its number goes: its pale mass, line and lights fall with its share (the eighths it has, the last eighth in four parts as the ring's),
and the eating from the outline is held to the last eighth so a body keeps its form; numbers in arrival.ts alone, no shader text, no program of a new name.
Price: 1 turn first to end the measure (55, 56, 57, 58); 1 build; 3 turns of the cell (the leave at 46, 50, 54, 56; the rests by hash; the way back); 4 turns for the clip (44 to 60 by twos, tree beside cell);
+80 to +150 B as sent (STATED, an estimate). Expected wrong: steps of an eighth every 7 or 8 frames beside an even type; clear glass with its pale mass gone reads dark on the dusk sky;
the drop has no pale mass and may keep its bead; 8 frames to draw 4 more dresses a body under one eighth (row 288's count).

Give back, on the lead's word: /tmp/s110/m440 (this turn's five stills and sheets), /tmp/wt-join/dist (may go; not taken yet), kept by ruling /tmp/s110/r415, /tmp/s110/dist-37, /tmp/s117. Free disk 2220154880 B.

## 5.107 (Dec 10, 12:12:56 MT as read): row 440, the measure ended on tree 37; the lab cell's form 1 drawn and NOT passed on bar (a)

OWN MISS: this push is late. The last was 11:47; the heartbeat was owed by 12:07.
THE MEASURE ENDED (second turn 12:01:28 to 12:03:33, exit 0; tree 37's own build, Desktop true size, Now to This Week, frames 55 to 58). MEASURED: every one of the ten boxes goes between
frames 56 and 57 in ONE frame. Most over its ground / label over its ground, at 56 then 57: rain cloud 167 / 18 then 3 / 14; cloud and moon 169 / 15 then 3 / 11; moons 74 / 16 then 3 / 12
and 79 / 15 then 4 / 12; stars 90 / 15 then 4 / 12 and 84 / 15 then 4 / 12; wind 72 then 6; drop 189 then 8; gauge 46 then 5; sunset 41 then 4 (the gauge's and the sunset's boxes may hold type).
From 50 to 56 the icons are one picture while the labels fall from 42 to 18 over their ground. Sheets: row440-t37-desktop-list-2x-...-f54-55-56-57-58.png and the readings' beside it.
UNKNOWN: the way back; any other kind or hour.

THE LAB CELL, FORM 1 (the lead's ruling of 11:58; lab-440-form1-on-939550c6.patch, on tree 37 in /tmp/wt-join, in no tree): a box's pale mass, line, tube, own light and inner lights
times its share; whole in form down to one eighth; four parts under it, eaten from the outline there. OWN ERROR said to the lead at 12:07: not arrival.ts alone; the inner lights are
scaled at src/world/small/index.ts lines 784 and 814, which now ask arrival.ts. Build 7 s under the lock; with the page knob 1,834,925 B written, 603,572 B as sent (tree 37 603,402 in its
own run; not one run, so not yet a price). Turn 12:07:36 to 12:09:45, exit 0, frames 46, 50, 54, 56; programs 87 at ready, 89 from 46, as tree 37; page errors 0.
WRONG, by my eye on lab-440-form1-...-tree37-over-cell-f46-50-54-56.png (2x, the same box of both): the form holds (stars are stars, moons whole, the cloud keeps its drops) and 54 and 56
are faint ghosts, but at 46 and 50 the icons stand far brighter than their labels: they do not fall with their numbers. Bar (a) NOT passed.
MEASURED (tool-m440.py; most over ground at 46, 50, 54, 56; labels 58, 42, 26, 18): rain cloud 129, 108, 67, 53 (tree 167, 168, 168, 167); cloud and moon 124, 96, 68, 54; moons 147, 140, 42, 36
and 123, 111, 41, 33; stars 106, 101, 40, 33 and 102, 98, 37, 30; wind 113, 94, 37, 15; drop 193, 177, 107, 86; gauge 104, 74, 10, 7; sunset 146, 119, 68, 35. Darkest under ground -3 to -8 (no dark shape).
STATED, why: the bodies' own light stands many times over white before the picture's tone curve (the moon's mass has sun 5.5, the drop's line 38), so a quarter of it still draws near whole.
Read off the two shares without eating (a quarter and an eighth) as x / (1 + x): about 10 times over for the cloud, 15 to 24 for the stars, 21 to 32 for the moon.
FORM 2, said before its draw: the level a box's numbers are times is share / (1 + over x (1 - share)), over 15, so the DRAWN level falls evenly with the share; the rest as form 1.

Give back, on the lead's word: /tmp/s110/m440 (13 stills and sheets). Kept by ruling: /tmp/s110/r415, /tmp/s110/dist-37, /tmp/s117. Free disk 2180423680 B.

## 5.108 (Dec 10, 12:24:37 MT as read): row 440's lab cell, forms 2 and 3 drawn; bar (a) NOT passed by any of the three forms; the forms stopped; no clip

WRONG FIRST, by my eye on lab-440-forms123-desktop-list-2x-x2110-2400-y290-740-tree37-form1-form2-form3-f46-50-54-56.png (2x, the same box of all four rows):
forms 2 and 3 are one picture. At 46 and 50 every icon stands as a DARK glass body: the moons a dark crescent with a lit edge at the lower right and an orange point at the left horn,
the stars dark needles with orange points, the clouds a dark shape with a faint line. The pale mass is gone; the glass is whole. At 54 and 56 they are faint ghosts. No icon falls with
its label between 46 and 50. Against tree 37 the form is kept (stars are stars, the moons whole), which is the one thing the cell gains.
FORM 2 (lab-440-form2-on-939550c6.patch; turn 12:13:41 to 12:15:54, exit 0): a box's numbers times share / (1 + 15 x (1 - share)). MEASURED, most over ground at 46, 50, 54, 56
(labels 58, 42, 26, 18): rain cloud 81, 77, 18, 11; cloud and moon 70, 66, 43, 39; moons 131, 131, 42, 36 and 104, 104, 39, 32; stars 94, 95, 25, 21 and 91, 92, 24, 19; wind 72, 69, 11, 7;
drop 144, 143, 62, 41; gauge 32, 30, 8, 8; sunset 104, 112, 37, 24. Darkest under ground to -11.
FORM 3 (lab-440-form3-on-939550c6.patch; turn 12:19:44 to 12:21:53, exit 0): form 2, and the glass's rim, rimTint, sheen, glint gain times the same level, absorbPerM times the share
(numbers the glass's dress already takes; GLASS read by import; no shader text, no new option). MEASURED: rain cloud 97, 77, 18, 12; cloud and moon 70, 66, 43, 38; moons 130, 130, 42, 36
and 102, 102, 39, 32; stars 94, 94, 25, 21 and 90, 92, 24, 19; wind 66, 66, 11, 7; drop 142, 143, 62, 41; gauge 30, 29, 8, 8; sunset 79, 67, 43, 27. Darkest under ground to -13.
Programs 87 at ready and 89 from frame 46 in both, as tree 37; page errors 0. Lines: row440-cell-forms23-lines.txt.
STATED, why (read in the glass's text, not drawn): what stands is the clear glass's own bent image of what is behind it (the read at the dress's reach and blur: the dusk horizon's
orange at a limb, the dark sky's soft copy in the body). None of the numbers of forms 1 to 3 touches it. The glass has an opacity of its own (arrival(1, 1, opacity)) only for a dress
that names arrival; the night bodies name it, the clouds and the readings do not, and naming it compiles the forming's text (programs of new names).
UNKNOWN: which term carries the moons' lit edge (the bent read, the sun's own glint on the mirror, or the face); the whole levels at rest on tree 37 (not drawn); the way back; other kinds and hours.
OWN ERRORS: (1) the still I took at ready is type on black with no world in it; it is no rest picture, it is deleted, and bar (c) has no measure (the ready canvas hash of forms 2 and 3
is one, fe3178ce...; tree 37's was not taken). (2) A chained command broke on its first link and I took a rebuild of form 2 for form 3; caught by equal bytes before any draw.
(3) My count of turns: I priced three and said it would not grow; three are used and bars (c) and (d) are not drawn.
BARS: (a) NOT passed (three forms). (b) not measured (comes with the clip; no clip). (c) not measured. (d) not drawn. (e) with the lab knob form 3 counts 603,734 B as sent against
tree 37's 603,402 in its own earlier run (+332, not one run, so no price); the cap is +150: likely NOT met as written.
THE FORMS ARE STOPPED, as I said to the lead at 12:19. No clip. /tmp/wt-join restored to agent/small-ring-out (d2f28b2b) with a clean tree; its dist is form 3's lab build.
ONE PLAN, for the lead's ruling (not begun): FORM 4, two more numbers the dress already takes: the read's reach (reachM) and its blur fall with the level, so the clear glass reads
straight through its own pixel as its lines go. Price: 1 turn (46, 50, 54, 56), then 1 turn for (c) and (d). Expected wrong: the sun's glint on the mirror has no number in the dress and may stand as a point.
Give back, on the lead's word: /tmp/s110/m440 (96,027,772 B before this record's tidy; tree 37's 9 stills, the cell's 12, sheets). Kept by ruling: /tmp/s110/r415, /tmp/s110/dist-37, /tmp/s117. Free disk 2131779584 B.

## 5.109 (Dec 10, 12:32:52 MT as read): row 440's lab cell, form 4 drawn, bar (a) NOT passed; the cell is CLOSED NOT PASSED by the lead's ruling of 12:31; row 440 goes to the world

The lead's ruling of 12:31 PM MT: form 4 GO, one turn; if it does not pass (a) the cell closes NOT PASSED with no further form and row 440 goes to the world as a level of the glass's own.
FORM 4 (lab-440-form4-on-939550c6.patch; turn 1 of 1, 12:29:51 to 12:32:03, exit 0): form 3, and the read's reach (reachM, a slab's too) and its blur times the level, only on a
dress already in the small bodies' branch. Programs 87 at ready, 89 from frame 46, as tree 37; page errors 0; ready canvas hash fe3178ce... as forms 2 and 3 (tree 37's not taken).
WRONG, by my eye on lab-440-form4-desktop-list-2x-x2110-2400-y290-740-tree37-over-form4-f46-50-54-56.png: the same picture as forms 2 and 3, a little sharper: at 46 and 50 dark glass
bodies with their lit edge (the moons a dark crescent, lit at the lower right, an orange point at the left horn; the stars dark needles with pale and orange points); ghosts at 54 and 56.
MEASURED, most over ground at 46, 50, 54, 56 (labels 58, 42, 26, 18): rain cloud 97, 90, 22, 13; cloud and moon 80, 77, 51, 46; moons 131, 131, 51, 43 and 102, 102, 47, 39;
stars 94, 95, 35, 32 and 91, 92, 35, 33; wind 74, 73, 19, 11; drop 142, 143, 62, 41; gauge 41, 40, 39, 27; sunset 79, 67, 43, 27. Darkest under ground to -15.
The moons' px 40 or more over ground GREW against form 3 (193 and 175 at 46, from 123 and 97): the read came sharper, not fainter. Bar (a) NOT passed. No turn for (c), (d); no price for (e).
STATED: my 12:24 reading of why (the bent read by reach and blur) is NOT borne out by this draw: with both near nothing the body and its lit edge stand as before.
UNKNOWN: which term of the glass draws the dark body and the lit edge at a level of 0.02. Four forms by the dress's numbers alone have not found it.
Lines: row440-cell-form4-lines.txt. /tmp/wt-join restored to agent/small-ring-out (d2f28b2b), clean; its dist is form 4's lab build.
Deleted on the lead's word (12:31): forms 1 to 3's twelve stills and their sheets in /tmp/s110/m440 (sheets pushed in 9372f5d9). Kept: tree 37's nine, its four strips, form 4's four stills and sheet (59244405 B).
Kept by ruling: /tmp/s110/r415, /tmp/s110/dist-37, /tmp/s117. Free disk 2164785152 B.

## 5.110 Dec 10, 2026, 12:49:33 MT (clock as read): row 353's dress, turn 1 of 6 (lab, /tmp/wt-join at 219619aa, nothing in a tree)
Row 440's cell CLOSED NOT PASSED at four forms by the lead (about 12:36); the row is the world's; /tmp/s110/m440 given back (59,244,405 B).
Row 353 (the ring's entrance, the stage's lab origin lab340j 219619aa, way B): plan GO, six lock turns. Turn 1 (r353-t1, 12:40:20 to 12:42:30, exit 0): seven iPad knob stills
(`__labDrawn` 60, 120, 180, 232, 236, 239, 240 of 240; hours off; frame 600). MY SLIPS: the NOW bead was left on (the seat hidden) and the fixture was the default, not Denver's rain.
The stage sent 64 cut frames of its film-tip2 (ring box x316 y100 560x552 of iPad's 1194x834, frames 83 to 146), kept in /tmp/s110/tip2 (20,074,134 B).
MEASURED (tool-ring-levels.py: the circle fitted on the change, most / mean level across the tube r-11 to r+8 px, 13 sights over 6 degrees):
- film, frame 119 (running, whole length) against 126 (closed): 90 deg 224/165 to 227/167; 270 deg 221/150 to 224/154; 0 deg 205/165 to 202/163; 120 deg 208/156 to 209/157; ten of
  eleven places within 4 levels; 180 deg 209/164 to 219/168 climbs a step a frame from 107 to 134 (not the close's). Knob stills 120 to 239 against 240, twelve places: within 2.
  So no piece of the running tube is duller than the closed ring; the lead struck bar (a) (12:48) and holds the band's look under rain as a row of the ring's own.
- the close: film 125 to 126, 1,366 px of the tube's band over 12 levels in one frame (259 to 309 in the frames either side); stills 239 to 240, 5,501 px of 2x, on the core and the
  two edge lines all round (the sheet lab-353-turn1-...png). CAUSE read: index.ts line 1140, the arc's lines at 12 times the ring's steps (RING_ARC.lineSteps), the closed ring's at its own.
- the kink at film frame 118 (the head's cap against the tail's cap), the hairline 119 to 125, gone at 126. CAUSE read: the tail's half ball always built (caps[0]) and inside the tube
  once the body is a full turn (steps 226 to 239).
Bars now (the lead, 12:48): (a) struck; (b) round head, no fork, no flat disc, no line across the tube at any share from 0.94 to 1; (c) on the mist alone; (d) at the close no more
than 300 px of the tube's band over 12 levels in one frame beyond the frames either side (film at 1x, Denver's rain, bead off); (e) bytes as a pair. The rounding (line 1098): not in cell A.
Turn 1's seven stills deleted on the lead's word (26,399,563 B). Free disk 2174504960 B.

## 5.111 Dec 10, 2026, 13:00:46 MT (clock as read): row 353 cell A (lab patch on 219619aa, not a head, nothing in a tree)
lab-353-cellA-on-219619aa.patch (src/world/small/geometry.ts, index.ts, settings.ts; tests/small-arc.test.ts one case added, none changed; no clock, no shader text, no option of the glass):
(1) the arc's core and edge lines on the ring's own 64 steps (RING_ARC.lineSteps 12 to 1) with rows of their own only at the arc's two ends (ringTurns, arcAt.rows);
(2) the close: once the head's round end is within a cap's length of the seat's round end (`joined`, head >= turn - 2 caps, step 222 of 240) the tube is the ring's own mesh and lines.
MEASURED: types clean; tests/small-*: 192 passed, 1 expected fail, 20 files. Bytes, one run, the one worktree: 619,782 B as sent, 1,880,585 written (219619aa: 619,694 and 1,880,221).
Turn 2 (r353-t2, 12:53:51 to 12:55:38, exit 0) and turn 3 (r353-t3, 12:57:17 to 12:59:07, exit 0): six iPad knob stills each, kind rain, bead off, hours off, frame 600, errors 0.
Tube band (r +- 24 px of 2x), px over 12 levels: 222 to 240 74 of 2x (the last ticks' roots at the seat), 232 to 240 2, 229 to 240 35 (before the cell, 239 to 240: 5,501).
On the stage's steps for its frames 111 to 116 (210, 214, 218, 222, 226, 229): 1,724, 1,670, 2,492 (THE JOIN, 218 to 222: about 623 at 1x), 24, 15 of 2x (row353-cellA-lines.txt).
WRONG by my eye: at the join a gap of about 21 px between two round ends closes in one frame (623 px at 1x where the frames before are 431 and 417 and the frame after 6).
No line across the tube at the seat at 222, 226, 229, 232, 240; the head a round end at 120, 210 to 221.
READ (index.ts, the workshop's `next`): over KEPT_DRESSES kept, a dress not held and not drawn in the last frame is disposed: the keeper lets old meshes go.
Free disk 2127417344 B.

## 5.112 Dec 10, 2026, 13:11:36 MT (clock as read): row 353 cell B, turn 4 of 6 (lab, /tmp/wt-join at 219619aa with cell A under it; nothing in a tree)
Rulings (the lead, 1:07 and 1:09 PM): bar (d) is held to the frame BEFORE the join (623 against 417, +206: MET on my stills; the film UNKNOWN); the touch-join not ordered; cell B GO, turns 4 to 6;
bar (c): the mist's MIDDLE within 4 px of the ring's line at the hour's seat, and its reach no further than the hour's own bodies at rest plus 2 px. /tmp/s110/arc given back on the word (57,202,100 B; its three json kept).
Turn 4 (r353-t4, 13:06:00 to 13:07:54, exit 0): six iPad stills, kind rain, whole ring, bead off, way B, twelve hours at twelve stages (vapour 0.2 to 1, glass 0.08 to 0.8), errors 0, 211 calls.
Draft 1 (the mist's box middle put ON the seat at every stage): WRONG by my eye: the cloud of a rain hour stands about 4 px above its seat by its own design, so a mist held on the seat
stands that far below the glass as the glass comes: two cloud shapes, one over the other (rows seat, even, soft, lit, close at h3 to h5). Draft 1 is dropped.
Looks: even (no lumps, no dimming) reads as a flat white sticker; soft (outline 0.5) softer but as flat; close (over 0, shade 0 to 0.4) eats the mist to a streak: wrong, dropped.
READ (glass/shaders.ts, not mine, by reading): the hour's bodies draw their own cover inside their outline by the vapour's share, where they stand; the grown mist is a second mesh round them.
Draft 2 (built 13:11, not drawn): the mist GROWS ABOUT THE SEAT and is the bodies' own outline where they stand once whole; it goes about the bodies' middle as before.
Types clean; tests/small-*: 192 passed, 1 expected fail, 20 files; bytes one run 619,822 as sent, 1,880,693 written (cell A 619,782; 219619aa 619,694).
Free disk 2154303488 B.

## 5.113 Dec 10, 2026, 13:24:00 MT (clock as read): row 353 cell B, turns 5 and 6 of 6 (lab patches on 219619aa, not a head, nothing in a tree)
lab-353-cellB-on-cellA.patch (16,024 B; src/world/small/index.ts and settings.ts only) and lab-353-cellAB-on-219619aa.patch (41,369 B; cell A then cell B is the same bytes: checked by cmp).
THE CELL (draft 2): the mist GROWS ABOUT THE HOUR'S SEAT on the ring's line (RING_FORM.seat 1; two numbers more on the hour's call for a night's body that stands out from the tube) and is the bodies'
own outline where they stand once whole; it goes about the bodies' middle as before. Look A: RING_FORM.lead 0.5 to 0.15, soft 0.2 to 0.35. No clock, no shader text, no glass option, no test case changed.
MEASURED: types clean; tests/small-*: 192 passed, 1 expected fail, 20 files. BYTES AS A PAIR, one run, /tmp/wt-join: 219619aa 619,694 as sent, 1,880,221 written; cells A and B 619,822 and 1,880,695.
Turn 5 (r353-t5, 13:12:25 to 13:14:16, exit 0) and turn 6 (r353-t6, 13:20:23 to 13:22:15, exit 0): six iPad stills each, kind rain, whole ring, bead off, way B, frame 600, errors 0.
SLIPS of mine entered: turn 4's sheet cut 4 degrees off and two hours off in its names (the hours stand at 90, 60, 30 ... degrees, hour 0 at the top); my first ring's line 1.75 px small and 2.8 px high
(refit on the tube's two edge lines at twelve places: cx 1192.1 cy 739.1 r 365.1 of the 2x still); the film numbers of 12:5x read on the poorer line are withdrawn.
The mist's middle off the ring's line, px at 1 to 1 (box middle), turn 5 (one stage an hour): growing, vapour 0.2, 0.4, 0.6, 0.8: the tree +9.0, +7.2, +4.3, +0.3; draft 2 +1.0, +2.2, +2.6, +0.3.
Turn 6 (all twelve hours at the one stage, 90 deg clockwise): vapour 0.5: +3.5 +2.8 +4.1 +0.2 -1.0 -4.1 -4.1 -2.9 -1.0 +0.0 +6.5 +2.5; vapour 1: +9.0 +7.5 +4.2 +0.8 -3.0 -6.1 -7.8 -6.0 -2.9 +0.6 +12.4 +6.8
(the hour at 150 deg reads high in every still by my cut: its piece joins something beside it; UNKNOWN what). BAR (c)'s 4 px: NOT MET once the mist is whole. BOUND: the cloud of a rain hour stands 7 to 9 px
above its seat, so a whole mist inside the bodies' outline has its middle on the cloud's. Reach bar MET: most 1.1 px past the bodies at rest, no px past 2. No brown: blue over red +5 to +8.
WRONG by my eye: the whole mist is an opaque white cloud that hides the tube; at glass 0.1 a second fainter top lobe stands behind the cloud's (in the tree's way B too); the hour is still white at glass 0.4.
Cover 0.75 by the knob (not in the patch) lets the tube's lit lines through and reads more as mist to my eye.
Free disk 2098884608 B.

## 5.114 Dec 10, 2026, 13:29:19 MT (clock as read): row 353 cell B after turn 6; draft 3 built, NOT DRAWN (no turn ruled)
The lead's bar (c) of 1:24 PM: the mist's middle within 4 px of the ring's line while it grows, to vapour 0.8; from there it may travel to the bodies' own middle by no more than 1 px a frame; never two
shapes; reach the bodies at rest plus 2 px. Draft 2 (pushed b5abc829) does NOT meet it at the hours near the top and bottom: crosses 4 px at vapour 0.46 (top), 0.51 (-90), 0.61 (-60), 0.87 (30); never at 0, -30.
Reported HIGH at 1:26:33 PM with the reading on the head as a real number (take the rounding out, key on a fine step; GUESS +10 to +40 B as sent; two lock turns of mine and the stage's film).
Cover 0.75 by eye and number: not enough (levels across the tube under the mist at the side hour: 90 with no hour, 6 at cover 1, 19 at 0.75).
lab-353-cellAB-draft3-NOT-DRAWN-on-219619aa.patch (42,840 B): RING_FORM.hold 3.5 px, pace 5.8 px a share, grow 1 to 1.25; two numbers more on the hour's call (the way out from the ring's middle, px a metre).
The mist grows about the seat no further than the size at which its middle stands 3.5 px off the line, whole of that by vapour 0.8, then goes on at 0.9 px a frame on the stage's clock (3/7 beat an hour).
STATED by the formula, the worst hour (9.0 px whole): 0.6, 1.8, 3.0, 3.5 px at vapour 0.2, 0.4, 0.6, 0.8; 4.7 at vapour 1; 5.2, 6.1, 7.0 at glass 0.1, 0.25, 0.4; gone at glass 0.5 (7.6).
MEASURED: types clean; tests/small-*: 192 passed, 1 expected fail, 20 files; bytes one run 619,938 as sent, 1,880,962 written (A and B 619,822; 219619aa 619,694). /tmp/wt-join: 219619aa with draft 3 laid on, its dist built.
Free disk 2096197632 B.

## 5.115 Dec 10, 2026, 13:43:44 MT (clock as read): row 353 cell C built, NOT DRAWN yet (the lead's ruling of 1:37 PM: cell B draft 2 CLOSED NOT PASSED; cell C first, then draft 3 turns 7 and 8)
Cell C, the head's place as a real number, on 219619aa with cell A only, in src/world/small and tests/small-arc only: the rounding to a whole step is out (arcStepOf: the handed share to a sixteenth of a step,
RING_ARC.fine 16; 0.32 px of the circle on iPad STATED), the mesh keyed on that step, the first bead told by "no more than one step" (was "is step 1").
lab-353-cellC-NOT-DRAWN-on-cellA.patch (10,933 B) and lab-353-cellAC-NOT-DRAWN-on-219619aa.patch (33,594 B). One new case in tests/small-arc (10 now), none changed.
MEASURED: types clean; tests/small-*: 193 passed, 1 expected fail, 20 files; bytes as ONE run pair in /tmp/wt-join: cell A 619,782 as sent, 1,880,585 written; cell A and C 619,819 as sent, 1,880,622 written (+37, +37).
Turns 4 to 6's eighteen stills given back at the lead's word (60,258,454 B); b5-ref and b5-rest kept.
Free disk 2155720704 B.

## 5.116 Dec 10, 2026, 13:51:17 MT (clock as read): row 353 cell C DRAWN, two lock turns (r353-c1 13:44:04 to 13:45:54, r353-c2 13:47:39 to 13:49:28), handed to the stage and the lead
Patches renamed (drawn now): lab-353-cellC-on-cellA.patch (10,933 B), lab-353-cellAC-on-219619aa.patch (33,594 B). Sheet: lab-353-cellC-sheet.png (the same box in every row; crops named on it).
MEASURED on iPad stills at 2x, kind rain, hours and mark off, by the knob (px of the 2x still; CSS px are half):
the tube's end at steps 100, 100.25, 100.5, 100.75, 101 moved 0, 2.74, 5.04, 7.79, 10.15 px against 0, 2.55, 5.11, 7.66, 10.21 asked: the part steps stand within 0.20 px (0.10 CSS px) of the line between
their whole steps (the bar is 0.5 px). The tube's end less its start reads 2.44 to 2.48 degrees more than the handed angle at whole AND part steps alike (a cap behind the seat is 2.19; the other 0.26 degrees is my
half-level reading or cell A's, UNKNOWN which; it is the same to 0.04 degrees at all five).
Px of the tube's band changed by over 12 levels between neighbours: 241, 233, 239, 239 per quarter step; 453 for the whole step 100 to 101.
The bead: steps 0.25, 0.5 and 1 are the same pixels (one hash): under one step the bead's size is told by the stage's cap share alone, as it was at step 1.
The join: it now falls at step 221.93 (the head within a cap of the round end at the seat), not at the whole step 222: 221.9375 and 222 are the same pixels (the whole ring); at 221.5 a gap of 2.2 degrees
(14 px, 7 CSS px) stands between the two round ends, and 1,056 px of the band change over 12 levels from 221.5 to the join.
STATED: between steps 1 and 1.37 the picture holds (the head is shorter than a cap, so the bead stays a ball), as cell A between its steps 1 and 2. At real pace nearly every frame of the run now builds a mesh of
its own (before, a frame on the same whole step used the one built); the film's frames did so already. UNKNOWN: what a frame costs at real pace (no graphics card here).
Free disk 2109018112 B.

## 5.117 Dec 10, 2026, 14:00:05 MT (clock as read): row 353 cell B DRAFT 3 drawn, turns 7 and 8 (r353-t7 13:52:21 to 13:54:16; r353-t8 13:57:25 to 13:59:18), the two the lead ruled and no more
Sheets: lab-353-draft3-turn7-sheet.png, lab-353-draft3-turn8-sheet.png (the same 112 px box about each hour's own middle at rest, at 3 times; hours at 90, 0, -90, 150 degrees). Numbers: lab-353-draft3-numbers.txt.
WRONG: at glass 0.1 a small white cloud inside a larger faint one at the top and bottom hours and the hours beside them (two shapes); the size pops (white's width at the top hour 20.0, 26.5, 48.0, 50.5 CSS px at
vapour 0.8, vapour 1, glass 0.1, glass 0.25); the hours disagree in size at vapour 0.8 (20, 23, 40.5, 51 px by the hour's place); still a cut-out, not a mist; at cover 0.5 and 0.6 a straight bright line across the
side hour's cloud. My slips: the sheet tool read the hours' angles as radians (first sheet showed the 30 degree hour as 150; caught, tool now refuses); the 150 degree hour's piece is CUT in two by the tube's lit
lines, nothing joins it: turn 6's +12.4 for it is withdrawn.
MEASURED (white-only reading, closed by 4 px; CSS px off the ring's line; hours at 90 59 30 0 -30 -60 -90 -120 -150 180 150 120): vapour 0.8 most 3.0 (bar while it grows MET on twelve); vapour 1 most 4.1;
travel vapour 0.8 to 1 most 1.5 px in 1.28 frames (1.18 px a frame); as the glass comes the reading jumps (59 degree hour +3.6 to +8.2 in 1.6 frames): the travel half NOT MET. Reach most 1.1 px (MET).
The body's inside at the side hour (2,190 px of the 2x still, the rim out), R G B: vapour 1 195 199 204; glass 0.1 198 201 205; 0.25 201 203 207; 0.4 195 198 203; 0.5 189 193 199; 0.6 181 187 195; 0.7 172 180 190;
0.8 161 173 185; 0.9 152 167 181; rest 147 164 179. Largest change between stages drawn 10.7 levels (red, glass 0.7 to 0.8); STATED by the stage's clock (0.156 of glass a frame) 16.7 levels in one frame.
At the top hour the inside goes 141 156 173 at vapour 1 to 186 190 195 at glass 0.1 (+45.5 red in 0.64 of a frame): the pop of size, read as level.
By eye the body's hand-over from white to glass (glass 0.4 to rest) is even, no pop between the stages drawn.
Free disk 2060206080 B.

## 5.118 ROW 353, DRAFT 4, TURN 1 of 8 (lab, knobs on draft 3's build; clock read 14:14:54 MT, Dec 10)
The lead's ruling of 2:01:10 PM MT: draft 3 CLOSED NOT PASSED; the line gives; draft 4 GO, lab only, 8 lock turns. Both sets of twelve stills given back (45,244,034 B and 44,575,191 B).
Turn 1 (r353-d1): all twelve hours at vapour 1, glass 0, the mist about the bodies' own middle (seat 0, hold 0), six fades. Sheet lab-353-draft4-turn1-sheet.png (four hours, the same 112 px box of each, at 3 times), numbers lab-353-draft4-turn1-edge.txt.
WRONG FIRST: none of the six is a mist by my own bar (no fall of more than a third of the middle's cover inside 1 CSS px). The fade by the face's turn alone leaves an outline at the cloud's two ends: MEASURED the largest fall inside 1 CSS px, as a share
of the middle's cover, hours at 90, 0, -90, 150 degrees: fade 0.35 (draft 3's) 0.87 0.90 0.92 0.90; fade 0.7 0.60 0.59 0.61 0.59; fade 1.0 0.46 0.45 0.51 0.43. My first two readings of this number were wrong (a px where the tube's lit line has the mist's
own colour cannot be read; first it was counted as no cover, then as nothing at all); the third fills such a px from its nearest read neighbour (17 to 31 % of a box).
MEASURED: the tube's line read through the middle third, of 90 levels: fade 0.35 and 0.7 under 1; fade 1.0 1.3 to 3.0; with lumps 0.3 7.0 to 12.3 (over my 8). Width of the cover over half the middle's: 51.5, 50.5, 49.5 px at fade 0.35, 0.7, 1.0.
STATED: the next cell names the glass's own radial measure for the mist (arrival.radiusM, text that stands, no new shader text), so the cover falls from the middle outward and not only at the outline.
Free disk 2122670080 B.

## 5.119 ROW 353, DRAFT 4, TURNS 2 to 6 of 8 (lab; clock read 14:31:55 MT, Dec 10)
The lead's ruling of 2:16:18 PM MT: the radial road GO (the glass's own measure, no new shader text); clip real pace then quarter pace, each twice; the left pane named "219619aa by the knob"; ends and top/bottom apart; no turn past eight.
Turn 2 (r353-d2b; the first take r353-d2 died on a path of mine before any page, nothing drawn): six radial cells at vapour 1. Turn 3 (r353-d3): the hand-over two ways. Sheets lab-353-draft4-turn2-sheet.png, -turn3-sheet.png.
WRITTEN (lab, src/world/small only; patch lab-353-cellAB-draft4-on-219619aa.patch, 46,838 B, cell A inside it): RING_FORM seat 0, hold 0, grow 1, ease 0.5 (new), radius 1.2 (new), soft 0.7, inside 0, stay 0.75, gone 1, ends 1.
MEASURED: types clean; tests/small-* 192 passed and 1 expected fail; bytes one run in /tmp/wt-join as sent 619,969, as written 1,881,027 (draft 3 619,938 / 1,880,962; 219619aa 619,694 / 1,880,221).
Turns 4, 5, 6 (r353-d4, -d5, -d6): the cell as built at the stage's clock frames 1 to 12, rest, the mist's fullest and four half frames. Numbers in lab-353-draft4-numbers.txt.
WRONG FIRST: bar (2)'s twelve hours within 2 px NOT MET as read (changed piece: least to most 20.0 to 26.0 at frame 3, 34.5 to 44.0 at frame 5, 40.5 to 48.0 at frame 6; by the cover over a tenth, the -150 degree hour left out as unread: 19.5 to 23.5, 39.0 to 40.0, 44.0 to 48.0,
47.5 to 50.0). Bar (3) NOT MET at the top hour by 0.5: 13.0 of luma in the clock frame 11 to 12 (side hour 9.0, 150 degree hour 10.7): the mist's going in the last quarter falls on the glass's coming. Bar (4) top and bottom 0.33 0.28 0.34 0.24 (bar 0.33), ends 0.23 0.22 0.25 0.19.
Glass 0.9445 draws rest's own pixels: the last step is from glass 0.867 to whole in one frame.
MEASURED MET: bar (5) rest equal by hash (sha256 0800a4158b0f...); the +45.5 of red is gone (vapour 1 to frame 7: -0.5 red at the top hour); the level falls one way at the three hours read; the width never falls; fastest frame 9 px against a mean of 7.8; the tube's line through the middle third -0.5 to 1.2 of 90.
Free disk 1993744384 B.

## 5.120 ROW 353, DRAFT 4, TURNS 7 and 8 of 8, the clip and the sheets (lab; clock read 14:36:37 MT, Dec 10)
Turns 7 and 8 (r353-d7, -d8): the clip's left pane, the forming as it stands at 219619aa by the knob (the tree's road, in draft 4's build), the same twelve clock frames. All eight turns are spent; no draw more.
Clip (1732 x 890, 60 a second, 3.50 s, 210 frames: real pace twice, quarter pace twice; the 2x still's own px 1 to 1, an 860 px box about the ring's middle, the page's labels cut by it), its strip (the hour at 0 degrees), and the 3 times sheets of four hours, frames 1 to 7 and 8 to rest: the lab-353-draft4-* files here.
WRONG BY EYE at 3 times: (a) frames 1 and 2 the mist is a firm small white pill on the tube, not a mist (its soft edge is under 1 px at that size); (b) at frame 7 the body's faint outline stands OUTSIDE the mist at the top left lump and the two ends: a second outline outside the first, bar (1);
(c) the side hour's tick lies as a straight bright line through the cloud's thin left end from frame 6 to frame 11, and the tube's two lines cross the 150 degree hour's cloud as bright stripes at frames 8 and 9: bar (4)'s eye half NOT MET; (d) a line of the tube stands through the side hour's body at frames 11 to 12;
(e) the milk glass between glass 0.25 and 0.6 still stands in the body's middle (frames 8 to 10), thinning to the ends and no longer filled to the rim; (f) at the whole ring's size the twelve mists at frame 7 read as twelve white balls on the ring.
The draft does NOT meet its bars: (1) by eye no (b); (2) twelve within 2 px no; (3) top hour 13.0 of luma a frame, no by 0.5; (4) numbers at or under the bar but for 0.34 at one hour, eye no (c); (5) yes.
Worktree /tmp/wt-join restored clean at d2f28b2b (agent/small-ring-out); the patch is byte for byte the tree that was drawn.
Free disk 1726996480 B.

## 5.121 THE HOUR RING AT REST beside approved iPad 01 and iPhone 01 (no turn, from held stills; clock read 14:49:22 MT, Dec 10)
The lead's mail of 2:37:44 PM MT, items 4, 5, 6. Sheet: rest-hour-ring-ipad01-iphone01-box200px-1x-3x.png (3278 x 2590): four rows a layout (the tube, the 6 AM sun, the 8 PM rain cloud, the 11 PM moon), each the picture 1 to 1, ours 1 to 1, the picture at 3 times, ours at 3 times, the same 200 px box (device px) set on the body; the box middles are printed on it.
Ours: the rest stills held from 7:10 AM MT (formP-rest-ipad-R.png 2388 x 1668, formP-rest-iphone-R.png 1179 x 2556), the default fixture; equal by hash to the 4:38 AM stills. Which tree's build they are of is UNKNOWN to the commit.
WRONG BY EYE at 3 times and at 1 to 1 (the furthest first):
(a) THE CLOUD, both layouts: the picture's is clear dark glass in three or four round forms, each with its own bright fold line, hard small lights and bead drops close under it; ours is a flat pale pink plate with five or six soft white upright smears inside, one even bright line round it and a flat foot. A sticker. The forms are the family's mesh; the body has no light and dark by the forms (settings.ts, CLEAR_CLOUD: "the solid dress has no term by the face's normal inside the outline").
(b) THE SUN, iPad: the picture's is a dark copper glass ball, paler and see-through low on the right, with twelve short clear petals each with a pale line on one edge; ours is a lit orange lamp with a hot pale middle and twelve yellow white needles. iPhone's is nearer (petals with lines) but its ball is a hot white middle where the picture's is an even grainy pink copper inside an amber rim.
(c) THE TUBE, iPad's low arc: the picture's is a body, dark glass on the side toward the ring's middle with a broad pale band on the outer side; ours is two or three thin pale lines with the sea between. On the left arc and on iPhone's left arc the two are near in width and band; ours has harder, whiter, stair-stepped lines where the picture's are soft with warm points of light.
(d) THE MOON: the picture's is a slim pearl with grain, a glass line and a warm light on its outer edge; ours on iPad is fatter in the belly and matt beige, on iPhone a flat mauve grey; both stair-stepped at the edge at 3 times. (The thickness and the horn are ruled: no mend.)
(e) The ticks: the picture's are short thick glass rods with a bead; ours thin dark needles with a dot, near lost on iPad's low arc. The stars are larger, flatter and greyer than the picture's (they stay as they stand, by ruling). The picture's ring is turned to the eye, ours stands face on (the stage's).
MEASURED (numpy over the PNGs, the same px of both; rest-hour-ring-sun-6am-ipad-cuts.txt): iPad's 6 AM sun, medians of 9 px boxes, R G B: the ball's middle, the picture 192 114 64, ours 236 168 106; upper left 111 61 35, ours 127 62 3; lower right 220 165 119, ours 139 77 4; low 157 117 93, ours 124 68 1.
The ray that points down, a level cut 40 px under the ball's middle, luma a px across it: the picture 110 89 77 131 179 112 122 237 197 (9 px off the sea's 62 to 73: a body with one bright edge), ours 111 238 107 187 243 186 94 89 (8 px off the sea's 66 to 71: a bright middle). The widths at 36, 40, 44, 48 px under: the picture 11, 9, 8, 6 px; ours 7, 8, 7, 6 px.
The tube on iPad (rest-hour-ring-tube-ipad-24-cuts.txt; 24 radial cuts between the hours): the tool does NOT part the tube from what crosses it (ticks, stars, words: spans of 81 px are the whole line), so round the ring it is UNKNOWN; what it does show: on the low arc's seven cuts (232.5 to 322.5 degrees) the share of the span darker than the ground by more than 8 is 12 to 57 in 100 on the picture in all seven and 0 on ours in six. By the hand cut of 2:41 PM at x 1305: the picture about 32 px wide with a core about 30 under the sky and a band of about 12 px at +50 to +78; ours about 40 px wide, three lines of 4 to 6 px, the sky's level between.
rest-hour-ring-sun-6am-ipad-circles.txt (pushed in a50ff175) is a WEAK tool: its ball finder took warm px of the tube with the ball; the cuts above stand in its place.
ITEM 4, the forming's last step, by reading at 219619aa (STATED, not run): src/world/small/arrival.ts gradeOf rounds an hour's glass to eighths (ARRIVAL.levels 8), so it is whole from glass 0.9375; isWhole(at) then hands no form (index.ts about line 1149) and the hour is drawn at rest. The tree's own forming outside the lab takes the same rounding at the same place, the last of its eight equal steps. FAULT ROW: the forming's last frame steps from glass 0.867 to rest in one clock frame (MEASURED in draft 4: 1.9 to 3.1 of luma); by way B's own smooth step the drawing's share of it at 0.9375 is about 1 in 100, the rest is the stage's clock (frame 12 at 0.867, frame 13 whole).
GIVEN BACK (item 5): turn 1's six stills 22,552,967 B and turns 2 and 3's twelve stills 45,296,711 B. KEPT by ruling: /tmp/s110/clip/_d4 225,341,880 B (210 working frames) and the thirty stills of turns 4 to 8, 113,214,212 B.
THE ONE CELL NAMED (not laid; no draw before the lead's word): the iPad ring's sun at rest, the ball's glass and the rays' body, by this folder's table (RING_SUN.medium) and the shape it hands the family's mesh; no new shader text, no draw more, no size change.
Free disk 1774514176 B.

## 5.122 THE iPAD RING'S SUN AT REST, TURN 1 of 3 (lab, six cells of the ball; clock read 15:08:39 MT, Dec 10)
The lead's GO of 2:58:31 PM MT (turns 1 to 3 only, then stop; no head). Given back first: /tmp/s110/clip/_d4 225,341,880 B and the thirty stills of turns 4 to 8, 113,214,212 B.
Lab: /tmp/wt-join detached at origin/main 2db416dc, one lab knob (globalThis.__labSunLook over RING_SUN.medium, the dress's fire and the shape handed to the family's mesh; index.ts of this folder; never in a tree). Built on the lock: 1,868,285 B written, 611,693 B sent (the lab's, not a price).
Turn 1 (sun-t1, lock 15:04:34 to 15:06:34 MT, one page, iPad, frame 600, default fixture; 99 programs and 142 calls in every cell, no errors): a0 as it stands; a1 amber blue 0.3; a2 green 0.7, blue 0.15; a3 as a2 with the light 0.18; a4 amber 0.6, 0.6, 0.1 with the light 0.18; a5 as a2 with the light 0.1.
MY SLIP: the turn was planned as one page at 35 s with a spare (70 s) and took 120 s: a page of six cells is about 33 s for the first and 14 s for each after. Under the 3 minutes, but the plan was wrong; a turn of six cells is planned at 120 s from here.
WRONG BY EYE (lab-ringsun-ipad-turn1-ball-six-cells-box200px-3x-1x.png): every cell is still a lamp. Less of the green taken (a2 to a5) turns the ball yellow, away from the picture's copper. The lower light (a5) takes the hot middle down to the picture's level but the ball stays a flat opaque orange with no pale low right and nothing seen through. NO PICK of the amber in this turn.
MEASURED (lab-ringsun-ipad-turn1-numbers.txt; medians of 9 px boxes, R G B; the picture's middle 192 114 64, upper left 111 61 35, lower right 220 165 119, low 157 117 93): a0 236 168 106; 127 62 3; 139 77 3; 123 67 1 (equal to the held 7:10 AM still's numbers). a1 the same to the level: the family's amber takes 30 of blue across the ball (SUN.amberAcross, read), so 0.3 of it lets none through. a2 231 186 116; a3 214 163 88; a4 218 171 96; a5 190 137 58, the other boxes' blue 0 to 7 in all.
Bars: (1) not met by any cell (a5's middle is within 20 in red and blue, 23 over in green, by the green taken less); (2) not met by any (blue 0 to 7 where the bar is 80 and 60).
Free disk 2063511552 B.

## 5.123 THE iPAD RING'S SUN AT REST, TURNS 2 and 3 of 3, STOP (lab, no head; clock read 15:19:00 MT, Dec 10)
Turn 2 (sun-t2, lock 15:08:58 to 15:11:10 MT, six cells of the rays, 99 programs and 142 calls in each, no errors). All six carry one ball (amber as it stands but blue 0.04, the light 0.12), turn 1 having given no pick: r1 rays as they stand; r2 the middle line 4 to 1.5; r3 that and the tint 1, 0.5, 0.1 to 1, 0.85, 0.8; r4 no middle line, the pale tint, rim 8 to 16; r5 as r3 with the foot 0.035 to 0.044; r6 as r5 with no middle line.
Turn 3 (sun-t3, lock 15:13:20 to 15:14:54 MT): cell r5 written to RING_SUN.medium and one option (rayFootShare) to the family's mesh, the knob out, built; one page iPad, one page iPhone. iPad as built is cell r5 to the px (0 px differ). Patch: lab-ringsun-r5-on-2db416dc.patch (5,355 B). Worktree restored clean at d2f28b2b; its dist is main 2db416dc's clean build.
WRONG BY EYE (lab-ringsun-STOP-...png, 1 to 1 first): as built is NOT the picture's sun. (a) THE WHITE RING: with the pale tint the ball's own line is white, cold blue white on the right (233 238 242), where the picture's is a thick warm gold (254 239 182); a wrong the cell added. (b) THE BALL IS DULL: no longer a lamp, but a dark brown opaque marble; the picture's is bright glass, pale and seen through low and to the right, with a copper band across it. (c) THE RAYS read as short petals at 1 to 1 now, but at 3 times each holds a warm stripe down its middle that the picture lacks, their ends are round where the picture's are pointed, and they are tan where the picture's are clear rose with a bright edge. (d) iPhone's sun (not touched) is still a lamp with a hot white middle and dark stubs of petals.
MEASURED (lab-ringsun-ipad-turn2-numbers.txt, -turn3-numbers.txt; iPad 01 Now, the 6 AM sun, medians of 9 px boxes R G B; picture / as it stands / as built): middle 192 114 64 / 236 168 106 / 202 125 80; upper left 111 61 35 / 127 62 3 / 97 49 33; lower right 220 165 119 / 139 77 3 / 99 51 28; low 157 117 93 / 123 67 1 / 86 45 28.
The down ray, 40 px under the middle, luma a px: picture 110 89 77 131 179 112 122 237 197; stands 111 238 107 187 243 186 94 89; built 141 86 88 133 212 134 77 73 116 (9 px wide as the picture's); r6 140 80 71 62 61 62 63 68 116.
The ball's line stands at -29 and +30 px of the middle before and after (60 px across; the picture's 58). What changed on iPad between as it stands and as built: the two suns (6 AM, 7 AM) and the bloom about them, one patch x 841 to 1362, y 898 to 1274; 13,027 px by 16 or more, all in the two suns' boxes.
BARS: (1) MET (within 20 a channel). (2) NOT MET (blue 28 and 28 where the bar is 80 and 60). (3) NOT MET by r5 (212 in the middle); r6 meets it by number and my eye does not pass r6 (its petals are near lost at 1 to 1). (4) MET (the ball's line where it stood; the rays' far end untouched in the mesh). (5) NOT MET. (6) iPhone by hash UNKNOWN: the held 7:10 AM iPhone still is of another tree (231,257 px differ from this build's, over the whole ring), and no iPhone still of main was drawn in this build; by reading the small row and its shape are untouched; by eye the sun is as it was. tsc clean. tests/small-: 181 passed, 2 FAILED, 1 expected fail: both failures are tests/small-ringsun.test.ts holding the ring sun's mesh equal to the family's by the old shape word (the foot is new); the cases are not changed.
BYTES, one worktree (/tmp/wt-join), one run each: main 2db416dc 1,868,002 written, 611,499 sent; as built 1,868,053 written, 611,520 sent: +51 and +21.
MY SLIP: the held iPhone still on the 2:45 PM rest sheet is not of main (found here); the sheet said its tree was UNKNOWN, and it stays a fair look of the bodies, but it is not main's px.
MENDS NAMED, none made (all in this folder's table and the family's exported shape words): (i) the ball's line gold again with the rays' lines pale: the fire's own wall band and its tint, or a tint between; (ii) the ball paler low and right: the sky's mirror on the ball, the wall, less taken of red and green; (iii) the rays: the middle line under 1.5 with the rim toward 16, widest at the foot with a pointed tip (rayBelly, rayTipShare).
THE CLOUD'S SECOND DRAW, PRICED BY READING (the lead's item 3; no draw). MEASURED on the card (a scratch copy of tests/small-share.test.ts, deleted, never committed; main 2db416dc), the ring's calls a frame and its share: iPad high 42 mixed day, 54 twelve alike, share 40; iPad medium 24, 30, share 33; iPad low 21, 18 (rain, joined) to 30, share 26; iPhone high 21, 27, share 31; iPhone medium 21, 27, share 24; iPhone low 18, 15 to 27, share 20. The mixed day holds six cloud hours.
STATED: a shell over the body is one draw more a cloud hour in each pass the hours are in (iPad high two passes, all else one). Mixed day: iPad high 48 (shell in the eye's pass alone) or 54 (both), share 40, over as it is now by 2; iPad medium 30 of 33; iPad low 27 of 26; iPhone high 27 of 31; iPhone medium 27 of 24; iPhone low 24 of 20. Twelve alike: 12 more (24 on iPad high in both passes). Triangles: the cloud's own mesh again, 500 a cloud (320 at low), inside the share but on iPad high twelve alike, which is over now. The list: one draw more a row with a cloud; how many such rows iPad's and iPhone's screens hold is UNKNOWN (not counted). Bytes: a row of the table and a piece in the recipe, about 300 to 600 B written (a guess from like changes). Programs: one more a pass for the shell at this size and grade, warmed by the door.
WHAT THE WORLD MUST HAND: its word that a shell at the light grade at 49 px (iPhone and iPad's lower levels read the sky's soft copy, not the back faces) is in its text as it stands; the shell's forming with the body (its arrival) so the two come as one; a way to lower the sky's mirror on that shell (trial k6 of Dec 6 mirrored the sky pink and stood a dark outline).
Free disk 2032517120 B.

## 5.124 D442: THE TWO ROUND ENDS OF THE DRAWN TUBE CLOSE AS ONE BODY, THEIR UNION (lab patch, no head, the patch not pushed; clock read 22:10:01 MT, Dec 10)
The lead's D442 of about 9:53 PM MT (row 353): in the ring's entrance the two round caps became one closed tube in ONE frame. Asked: the caps travel on, overlap and come down to coincidence, drawn as a union; no switch to a closed tube at any gap.
WHAT IT STANDS ON: tree 37 (939550c6) has no drawn arc; the entrance is lab only. The patch is cut over lab/markBase17 00496738 (which holds 939550c6 and my cell A) plus my cell C (lab-353-cellC-on-cellA.patch). The stage's a3927eb2 is not on the remote: whether its files are those is UNKNOWN.
THE ONE CHANGE (/tmp/s110/d442/lab-353-D442-union-on-cellAC.patch, 29,635 B, three files; kept off the remote by the ruling's "nothing pushed"): geometry.ts arcTubeMesh takes `meet` (half the angle between the two ends' middles); when given, each half ball is cut in rings lying in planes through the ring's axis and stops at the plane both balls share, so the two last rings are one ring and no face lies over a face. edgeRingMesh's end takes `top`, how far round the cap the head's edge line runs. index.ts arcAt: `joined` only where the two middles are one place (was: within a cap of one another, the gap closed in one frame from step 221.93); `meet` from the first touch, 2 asin(7/183) apart; the lit core fills through the join as wide as the waist leaves room. tests/small-arc.test.ts: cell A's case rewritten for this cell, one expectation of cell C's case changed (both lab cases of my own); 10 passed; tsc clean.
STATED by formula: first touch at step 223.30 of 240, coincidence at 226.03; the waist is r sqrt(1 - (D / 2r)^2). The stage's close (RING_CLOSE, its settings as read) stops the head at step 225.96, kept as 225.9375: the two middles 0.069 of the tube's radius apart, the waist 0.9994 of the tube's radius (under 0.01 px at iPad's 14.5 px radius). What the stage draws after that is its file.
PROOF AT REST, MEASURED (turn d442-t1, lock 22:03:50 to 22:05:25 MT, two pages, iPad Now, frame 600, default fixture): tree 37's build and the patched lab's build are one still, pixel hash 12d7c8c1fe3d9534cfa9e90da7f8c0b8364d80c1a66078d970576360a291b0e3, the two png files one sha256 (e0dfd074a61b1583); 138 calls each. No seam at NOW at rest.
THE DRAW (turn d442-t2, lock 22:05:32 to 22:07:36 MT, one page, iPad, rain, no hours, no mark, the arc held by the knob at steps 222.5, 223.25, 223.5, 224, 224.75, 225.5, 226.0625; 143 calls each, no errors).
WRONG BY EYE (lab-353-D442-union-ipad-rain-seven-steps-box210x84-6x.png, ...-close-box64x48-12x.png): (a) THE KISS: at the touch (223.5) the two round ends meet in a point and read as two links of a chain; each end's pale line runs whole round its cap into the pinch. (b) THE NOTCH: at 224 the outline steps in on both sides by about a third of the tube's width; at 224.75 one step of about 2 px is left on the outer side; at 225.5 the outline is whole but a dark tick of about 1 by 3 px breaks the outer pale line where the ends cross; at 226.0625 nothing. By steps that is 223.3 to about 225.5; in the stage's frames UNKNOWN, and more than 2 to 3 is likely where the head slows into the close. (c) A SPECK: at 223.5 a pale plus of about 3 px inside the start end beside the touch; which line it is UNKNOWN, not chased. (d) THE TWO ENDS DIFFER: the start end's line at NOW is ivory and thicker, the head's white; it is so at 222.5 before the touch, so not of this cell. (e) THE GAP LASTS LONGER: from step 221.93 to 223.30 the tube now still shows a gap where cell A had closed it. NOT SEEN: a brighter lens in the overlap (brightest luma in the close box 235 to 236 touched, 239 before the touch; a number, not a pass).
BYTES, one worktree (/tmp/wt-join), one run each, MEASURED: before (00496738 + cell C) 1,880,913 written, 619,972 sent; after 1,881,490 written, 620,205 sent: +577 and +233. The lab base is over 614,400 by 5,572 before this change.
MY SLIPS: the before-the-draw line said the caption of cell 222.5 was cell A's path; under cell A that step was already a closed tube (the sheet's caption is corrected). I first cut the look at the ring's top; the ends meet at x 1335 to 1400, y 392 to 440 of the 2x capture, and the sheet is cut there.
Worktree /tmp/wt-join restored clean at d2f28b2b after the draw. Free disk 1962041344 B.

## 5.125 THE iPAD RING'S SUN AT REST, TURNS 4 (void) and 5: the three mends, six cells (lab, no head; clock read 22:27:50 MT, Dec 10)
The lead's D447 item 2 (GO on my ask of 3:19:23 PM) and D448 (light in the ball not barred; judge by a LEVEL line and the low half's colour). Lab: /tmp/wt-join detached at origin/main dbf1e776 (small and family folders equal to 2db416dc's), one lab knob over RING_SUN.medium, the dress's fire and the family's shape words (/tmp/s110/rest/lab-ringsun-knob-on-dbf1e776.patch, 5,560 B; never in a tree). Built on the lock: 1,868,194 written, 611,660 sent (the lab's).
MY SLIP: turn 4 (sun-t4, lock 22:21:37 to 22:23:32 MT) drew nothing of the cells: the knob, written anew, was left out of the kept recipe's key, so all six stills were the tree as it stands (one hash, png sha256 45d907b1847b). Found by the equal hashes in the log; said to the lead at 10:24:11 PM before turn 5; a second lock turn where one was given.
Turn 5 (sun-t5, lock 22:24:26 to 22:26:19 MT, one page, iPad, frame 600, default fixture; six different hashes, 99 programs, 142 calls each, no errors). All six: amber 1, 1, 0.04, the rays' tint 1, 0.85, 0.8. m0: cell r5 (light 0.12, middle line 1.5, foot 0.044). m1: m0 and the fire's wall from 0.84 of the ball's radius over 0.06, tint 1, 0.55, 0.2. m2: m1 and the rays neck 1, belly 0.15, tip 0.2, foot 0.048, middle line 0.5, rim 16. m3: m2 and the light's level at the ball's middle, reach 0.3, full under it, core's least 0.6, light 0.06. m4: m2 and mirror 0.6, dome 0.3, light 0.12. m5: m2 and level 0.1 under the middle, reach 0.25, no core, light 0.05.
MEASURED on the picture (medians of 9 px boxes, R G B, luma): ball upper 111 52 25 (62), middle 192 114 64 (126), low 157 117 93 (123); the sea round it 26 50 80 (47), 27 54 81 (50), 21 41 68 (38). Its outline: a thin bright line (253 210 179 left, 254 239 182 right) and just inside it a dark copper ring (123 49 20 left, 66 19 9 top).
WRONG BY EYE (lab-ringsun-ipad-turn5-six-cells-box200px-4x-1x.png): NO cell is the picture's ball. The picture's is glass: a hot streak across its middle, pale and seen through below it, a lit crescent on its right, specks. (m0, m1, m2, m4) a dark brown marble with a small lamp spot in its middle; no level line; the low half dark. (m3) an even orange disc with a dim top, flat as paint; no level line. (m5) the nearest at 1 to 1: a dark cap over a tan lower two thirds; the change is a soft slope about 40 in 100 down, not a line; the low half is orange tan, not pale; no streak, nothing seen through. (m4) the mirror at 0.6 changed next to nothing for the eye: the sky's pale colour does not come into the low half by it. THE WALL (m1 on): the cold white ring is gone; the ball's line is a cream line over a copper band, the right way, but brighter and wider inside than the picture's dark copper ring. THE RAYS (m2 on): pointed clear spikes with pale edges, the right kind; thinner than the picture's leaves, and a warm line still stands down each middle. A white dot stands right of the ball's middle in every cell (the glass's one hard glint) where the picture has the crescent. No specks (known).
MEASURED (lab-ringsun-ipad-turn5-numbers.txt; middle / upper / low, R G B): picture 192 114 64 / 111 52 25 / 157 117 93; as it stands 236 168 106 / 142 67 6 / 123 67 1; m0 202 125 80 / 101 45 28 / 86 45 28; m1 202 125 77 / 101 41 16 / 86 41 17; m2 202 125 78 / 101 42 18 / 89 45 21; m3 175 99 55 / 113 47 20 / 158 96 55; m4 201 125 78 / 99 44 23 / 90 47 23; m5 160 85 44 / 73 30 15 / 171 108 65. The down ray's middle line, luma: picture 179 (and 237 on its right edge), as it stands 243, r5 212, m2 172, m3 160, m5 157.
THE LEAD'S TWO QUESTIONS: a LEVEL line crosses the ball in NO cell (m3 and m5 a soft slope). The low half against the picture's 157 117 93: m3 red +1, green -21, blue -38; m5 +14, -9, -28; m4 -67, -70, -70. Light put in low brings the low half's level, not its pale colour: the light is white and the amber colours it on its way, so it comes out orange. STATED: the picture's pale low half with a line at the level is the scene seen through the ball upside down (the family's reading, the kit's METHOD line 135); that is the glass's own bending of the view, the world's file, not a number of this folder's table.
Free disk 1844473856 B.

## 5.126 THE RING'S TUBE ACROSS ITS WIDTH, iPad 01 and ours, READ ONLY (no draw, from a held still; clock read 22:32:13 MT, Dec 10)
The lead's D447 item 4. Ours: /tmp/s110/seat/sun1-a0.png, main at rest (iPad Now, frame 600, default fixture; main 2db416dc, whose small folder is dbf1e776's). Tool: rest-ring-tube-across-7-points.py (cuts from the ring's middle 1192.1, 739.1 at a named angle, r 330 to 400, each px the median of three cuts 0.3 degrees apart; the spans READ BY EYE from the printed luma, since the waves and a stray drop defeat a threshold) and its sheet tool. Two places asked, on the lower arc: 255 and 285 degrees; two more read on the upper arc, 75 and 105 degrees, to learn which side is dark.
WRONG BY EYE (rest-ring-tube-ipad01-across-7-points-box120px-4x.png): the picture's tube is a solid glass rod: on the lower arc a near black body on its upper side under a thin pale line, and a wide soft pale blue band on its lower side; on the upper arc a lit blue body, lighter than the sky, a bright line with a softer one beside it on its lower edge, and a BLACK line on its upper edge. Bright low, dark high at all four places. Ours is two hard thin lines with the scene straight through between them: on the lower arc the sea unchanged with one faint blue thread, on the upper arc a slightly lighter navy with a blue line. Our lines are cream to neutral grey where the picture's are pale blue. NOT WRONG: the width. The picture's tube is not thicker than ours.
MEASURED (rest-ring-tube-ipad01-across-7-points.txt). Width, edge line to edge line: picture 28 px at 255, 27 at 285, 28 at 75, 28 at 105; ours 28, 28, 26, 26. Seven points, outer edge to inner edge, luma against the cut's ground:
255 degrees, picture (ground 68): +29, +76, +55, -15, -36, -15, +33; colours 77 102 132, 124 149 177, 112 126 148, 42 55 71, 22 34 50, 47 54 71, 90 103 128. Ours (ground 48): +79, 0, +11, +5, 0, +20, +71; colours 127 129 125, 42 47 79, 59 58 85, 52 52 80, 42 48 79, 65 70 83, 123 120 117.
285 degrees, picture (ground 52): +46, +57, +58, -7, -19, 0, +46. Ours (ground 49): +91, 0, +1, +2, 0, +23, +87.
Inside the span, the share darker than the ground by over 8 / within 8 / brighter by over 8: picture 46, 10, 42 % at 255 and 29, 22, 48 % at 285; ours 3, 42, 53 % and 3, 64, 32 %. The picture's darkest -42 and -26; ours -8 and -9. The picture's pale band on the lower arc is 11 px wide (luma 96 to 152); our two lines are 3 to 4 px (to 166 and 168).
Upper arc (extra): picture at 75, outer to inner: +38, +26, +32, +22, +45, +36, +38 over a ground of 38, with a line of luma 16 at r 385 and 145 at r 362; ours +45, +9, +12, +12, +17, +8, +103 over 29.
STATED: bright low and dark high on both arcs is what a solid rod does to the view behind it: it turns it over (the sky's light low in the rod, the dark near sea high). The same reading as the ball's (kit/03-METHOD.md line 135). Our tube lands its sight where the glass's small solids do (GLASS.smallReachM 2.5 m, read; RING.tube names no reach of its own) and carries a cream mass toward the sun and a lit core.
THE ONE CELL NAMED (not laid, no draw before the lead's word): the tube's own landing distance, `reachM` on RING.tube (one number of this folder's table, the glass's own word), as a lab knob at four values on one page (as it stands, 0.5, 10, 100 m), the two lower arc boxes and one upper arc box read by the same cuts. Its question: does the rod turn the view over, pale low and dark high. Expected wrong: nothing changes where what is behind is the sky (my RECIPE note: a sky is read by direction and no reach bent it through the crescent); the ticks and hours behind the tube doubled or smeared; the cream mass and the lit core hiding whatever the reach does (then the next cell is those out, not this one). The family's draw of FRI's ball (inner light 0, the sight landed 10 m away) asks the same of the same glass.
Free disk 1841922048 B.

## 5.127 D449 item 1: the tube's own landing distance, four values, lab, tube turn 1 (clock read 10:42:51 PM MT, Dec 10)
Lab only, no head. One lock turn, 22:39:28 to 22:40:52 MT (84 s), one page, iPad at rest, four cells; hashes 385676d6f2, e40be8051b, b55b504075, 420a8a09b1 (four different). The knob: `reachM` on the tube's dress alone, in the kept key (lab patch over main dbf1e776, not in a tree). Sheet `lab-ringtube-reach-ipad-turn1-four-cells-box120px-4x.png` (picture and four cells, the same 120 px boxes at 4x at 255, 285 and 75 degrees), numbers `lab-ringtube-reach-ipad-turn1-four-cells-box120px-4x-numbers.txt`, tool `lab-ringtube-reach-ipad-turn1-four-cells-box120px-4x.py`, a closer look `lab-ringtube-reach-ipad-turn1-four-cells-box120px-4x-close-255deg-picture-0.06m-10m.png`.
MY SLIP, owned: record 5.126 says our tube lands its sight at the glass's 2.5 m. Wrong. My clear dress hands it the family's finger reach, 0.06 m (SMALL_GLASS.fingerReachM, read in the code). "As it stands" is 0.06 m.
WRONG BY EYE, first:
A: NO VALUE TURNS THE VIEW OVER. The picture's tube is pale low and dark high. Ours at 0.5, 10 and 100 m goes dark, and dark only: no pale band comes anywhere, low or high, on either arc.
B: what the reach does give is a dark body. From 0.5 m a dark navy band stands inside the tube where at 0.06 m the sea ran straight through, so the tube reads a little more as a rod. On the lower arc it is two dark bands with the core's thin blue line between; one of them lies on the tube's low side, just where the picture is brightest.
C: the upper arc at 10 m: a dark band under the upper cream line (the picture has a dark line there too), the rest at the sky's own level; the picture's upper arc is paler than its sky all through.
D: new wrongs the reach brings: the dark band's edge is a row of beads (a dotted, stepped line along the lower arc), and a row of small orange specks runs along the upper arc at 10 and 100 m.
E: the two cream lines, the cream mass and the lit core stand as they were; they do not hide the turn, there is no turn to hide. The lines are still thin, hard and warm grey where the picture's low edge is a wide soft pale blue band.
F: 10 m and 100 m are the same to the eye.
G: the knob reaches the ticks and the glints too (one merged mesh, one dress); about 3,000 px change outside the tube.
MEASURED (the same cuts as record 5.126; seven points outer edge to inner edge, luma less the cut's ground):
255 degrees: picture +29, +76, +55, -15, -36, -15, +33. Ours 0.06 m: +79, 0, +11, +5, 0, +20, +71. 0.5 m: +78, +4, +11, +7, -6, +14, +71. 10 m: +78, -20, +11, +1, -20, +13, +71. 100 m: +78, -20, +11, +2, -20, +13, +71.
285 degrees: picture +46, +57, +58, -7, -19, 0, +46. Ours 0.06 m: +91, 0, +1, +2, 0, +23, +87. 0.5 m: +90, 0, +1, -2, -13, +14, +87. 10 m: +90, 0, +1, -3, -24, +14, +87. 100 m: the same but -4 at the middle.
75 degrees: picture +38, +26, +32, +22, +45, +36, +38. Ours 0.06 m: +45, +9, +12, +11, +17, +8, +103. 0.5 m: +55, +19, +17, +9, +17, +2, +102. 10 m: +42, 0, +45 (the speck row), +7, +17, 0, +102. 100 m: +42, 0, +43, +7, +17, 0, +102.
Share of the span darker than the ground by over 8: picture 46 % at 255 and 29 % at 285; ours 3, 17, 39, 42 % at 255 and 3, 28, 35, 35 % at 285 (0.06, 0.5, 10, 100 m). Brighter by over 8 on the lower arc does not rise at any value (53, 50, 50, 50 % at 255; 32, 28, 28, 28 % at 285) and is the two lines and the core.
The dark band's colour at 10 m: 21 28 53 (luma 28) at 255 degrees r 361, 20 28 59 at r 374, 14 26 51 at 285 degrees r 361; the sea beside it 44 47 76 (luma 48). The picture's pale band 124 149 177.
Changed px against 0.06 m (over 2 levels): 22,667 at 0.5 m, 28,032 at 10 m, 28,179 at 100 m; inside the tube's own annulus 20,053, 24,859, 25,006; elsewhere 2,614, 3,173, 3,173. 10 m against 100 m: 6,533 px.
Bytes of the lab build (both lab knobs in): 1,868,313 written, 611,698 sent; one worktree /tmp/wt-join over main dbf1e776, one run.
STATED: a longer reach makes the tube darker and nothing in it paler, as the family found of FRI's ball on the same glass. The picture's rod shows its brightest light low; ours finds no light to show at any reach.
UNKNOWN: where the landed sight falls at 10 m (off the picture behind, or on the dark near sea), and so why no sky comes into the tube; that is the glass's, not read by me. Whether the beads and the specks are the glass's sampling or my tube's facets.
STOPPED on the ruling: no value turns the view over; the question goes to the world (D72) with this sheet. No further tube cell drawn.
Free disk 1895591936 B.

## 5.128 D450: the sky and sea by degrees (read), and the 10 m tube on the sky's lab h1c (tube turn 2) (clock read 10:59:15 PM MT, Dec 10)
Lab only, no head. Item 1 a read, no draw: `rest-sky-sea-rows-ipad01-by-degrees.txt` (tool beside it). Item 2 one lock turn, 22:57:20 to 22:58:03 MT (43 s), one page, one still, hash e8d3af30b8: the tube's reach 10 m on SKY-h1c-lab.patch.txt (11,961 B, sha256 b241f4a683bf058d6f719685f8c9190945565c57f6d4ec3a56690c6bd2d58b50, as the sky's seat attached it), applied unchanged and clean over tree 37 (939550c6) in /tmp/wt-join with the tube's reach knob. Built 1,835,500 written, 603,780 sent. Sheet `lab-ringtube-reach10m-skyh1c-ipad-turn2-box120px-4x.png`, numbers `lab-ringtube-reach10m-skyh1c-ipad-turn2-box120px-4x-numbers.txt`, tool `lab-ringtube-reach10m-skyh1c-ipad-turn2-box120px-4x.py`.
The four stills of tube turn 1 had gone (10:49:45 PM, on D449 (2)) before D450 came: item 1's read of ours is on sun1-a0.png (main at rest, the same fixture), and the sheet's middle column is turn 1's 10 m cell as it stands in the pushed sheet of 5.127.
WRONG BY EYE, first:
A: on the lifted sky the tube's dark bands stay as dark as they were. The sea and sky about the ring come up bluer and paler; the bands do not move. No pale band comes low. Against the lifted ground the tube reads as a darker rod than before.
B: upper arc: two dark lines with a mid blue band between, now darker than the sky behind; the picture's is pale all through.
C: the picture's sky at 6 to 15 degrees is navy, as ours is. Its pale is the low bank within about 3 degrees of the line.
MEASURED:
The lead's rows check: focal 1433 (config), pitch 0, horizon at device rows 937 to 947 of ours, 937 to 941 of the picture. Device rows: +15 degrees 174, +10 437, +6 641, -5 1193, -10 1447.
Sky and sea, median of a box 21 rows high, left of the ring (x 300 to 700) and right of it (x 1700 to 2100):
+15: picture 9 28 55, 3 18 43; main 4 22 56, 3 19 51; h1c 14 38 72, 7 29 62.
+10: picture 28 47 79, 6 30 57; main 23 44 83, 11 31 68; h1c 34 61 100, 20 44 80.
+6: picture 57 62 96, 16 50 88; main 71 72 97, 22 43 83; h1c 71 72 98, 31 57 96.
+1: picture 200 148 150, 70 74 107; main 200 146 138, 78 73 101; h1c the same as main.
-5: picture 49 56 81, 6 27 50; main 45 48 70, 17 32 63; h1c 45 48 72, 22 41 73. Under the arc (x 1100 to 1290): picture 21 45 70; main 27 33 58; h1c 30 41 66.
The tube at 10 m, the two dark bands at 255 degrees (r 374 low on the screen, r 361 high): main's sky 20 28 59 and 21 28 53; h1c 20 29 59 and 22 30 54. The sea beside the cut: 44 47 76 (luma 48) on main, 49 59 88 (luma 59) on h1c. At 285 degrees r 361: 14 26 51, then 16 27 52.
Seven points less the ground on h1c: 255 degrees +74, -30, +6, -2, -29, +7, +68 (picture +29, +76, +55, -15, -36, -15, +33); 285 degrees +87, -3, +1, -4, -33, +8, +83 (picture +46, +57, +58, -7, -19, 0, +46); 75 degrees +39, -18, +26, -4, +11, -17, +101 (picture +38, +26, +32, +22, +45, +36, +38).
The picture's pale band 124 149 177 (luma 144); the picture's own sky from 6 degrees up in these boxes luma 16 to 63.
STATED: the sky rose by 9 to 16 levels of luma at 10 and 15 degrees and the sea by 7; the tube's bands rose by 0 to 2. So what the bands show is not the sky by the body at 6 to 23 degrees as the frame shows it, nor the near sea as the frame shows it: either the sight lands where the bell does not reach, or what the glass reads does not carry the bell. The turn is not proven by measure. And by the picture's own sky, a ray-true rod would not be pale there either: the picture's pale band is brighter than anything in its sky above 3 degrees.
Item 3, read in the code: the ring's tube dress does not name `tube` (uBodyTube's amount 0), so the straight-behind read of shaders.ts lines 422 to 432 is not taken. Over a turned view lie the blur 0.3, the cream mass (RING.tubeBody cover 0.25), the rim (9, thin 1, tint 1 0.72 0.36) and the lit core's own draw.
UNKNOWN: what the bands land on; whether the glass's read of the sky (by direction) carries the sky's lab bell.
Free disk 1950068736 B.

## 5.129 D450 (2): the picture's top arc, and the tube at 0.5 and 1.2 m on the sky's lab h1c (tube turn 3) (clock read 11:08:07 PM MT, Dec 10)
Lab only, no head. One lock turn, 23:05:42 to 23:06:38 MT (56 s), one page, two stills, hashes 5e2a2e6e43 (0.5 m) and bd9bd91056 (1.2 m); tree 37 + the sky's patch unchanged + my reach knob (1,835,500 written, 603,780 sent). Sheet `lab-ringtube-reach0.5m-1.2m-skyh1c-ipad-turn3-box120px-4x.png`, numbers `lab-ringtube-reach0.5m-1.2m-skyh1c-ipad-turn3-box120px-4x-numbers.txt`, tool `lab-ringtube-reach0.5m-1.2m-skyh1c-ipad-turn3-box120px-4x.py`; the check of the reckoning `lab-ringtube-reach0.5m-1.2m-skyh1c-ipad-turn3-box120px-4x-landing-check.txt` (tool beside it).
WRONG BY EYE, first:
A: no pale band comes low at 0.5 m or at 1.2 m, on any arc. The low half of the bottom arc stays at the sea's level.
B: what comes is the dark, on the HIGH side of the bottom arc, faint at 0.5 m and plain at 1.2 m; on the top arc a dark line comes on its LOW side. So ours does turn the view over (dark where the turned sight meets near sea or high navy sky) and finds no light to put low.
C: the picture's top arc is pale all through and a little paler on its low side, its one dark line on its high side: the same way up on the page as its bottom arc. A turned view would be the other way up on the top arc. The picture's rod is lit from one side of the page.
MEASURED:
The picture's top arc, seven points outer (up) to inner (down): 75 degrees +38, +26, +32, +22, +45, +36, +38 (ground 38), a dark line of luma 16 at r 385; 105 degrees +27, -15, +36, +24, +37, +33, +81 (ground 42).
Reckoning (shaders.ts lines 78 to 98: a ball of the tube's radius, index 1.52, the sight landed `reach` on and read from the frame behind; ring's distance 3.0 m; it gives the world's 10 m figures back, 9.4, 16.7, 26.4 degrees): a bend of 3 degrees at half the radius is a reach of 0.493 m, 6 degrees 1.167 m. Drawn: 0.5 and 1.2 m.
Seven points less the ground, on h1c. 255 degrees: 0.5 m +74, +8, +6, +1, -12, +8, +68; 1.2 m +74, -3, +6, -1, -29, +7, +68; 10 m +74, -30, +6, -2, -29, +7, +68; picture +29, +76, +55, -15, -36, -15, +33. 285 degrees: 0.5 m +87, -3, +1, -5, -18, +9, +83; 1.2 m +87, -3, +1, -5, -32, +8, +83; picture +46, +57, +58, -7, -19, 0, +46. 75 degrees: 0.5 m +47, +10, +9, 0, +11, -12, +101; 1.2 m +40, +11, +11, 0, +11, -17, +101; picture above.
The check of the reckoning on the HIGH half of the bottom arc (0.33 of the radius): what the tube shows against the still's own colour at the reckoned landing. 255 degrees: 0.5 m 37 44 71 against 38 53 82 (4.4 degrees under the line); 1.2 m 25 32 55 against 24 33 55 (5.8 under). 285 degrees: 0.5 m 28 42 71 against 39 56 87; 1.2 m 19 31 58 against 26 38 62.
The LOW half at 0.63 of the radius, 255 degrees: 0.5 m shows 50 66 100 where the reckoned landing is 1.2 degrees over the line; 1.2 m shows 39 59 95, landing 5.6 over. The still at those places is the cloud and its rain (86 80 106, 133 109 120), which the frame behind the glass does not hold.
STATED: the turn is in ours, shown by the high half matching its reckoned landing to a few levels at two reaches. The low half lands on the sky behind the cloud at the ring's bearing, and that sky has no bright bank to show: about 50 66 100 at 1 degree over the line by what the tube shows. The picture's pale 124 149 177 is not there to be turned, and the picture's top arc says its pale is not a turned view at all.
UNKNOWN: the sky behind the cloud at the ring's bearing, read directly. Why at 285 degrees the low half's point at 0.63 shows 41 57 94 at every reach, 10 m too, where at 255 degrees it goes dark at 10 m.
Free disk 1910566912 B.

## 5.130 D449 (2): the neck, a mend of the union's step on the outer line (join turn 3) (clock read 11:11:03 PM MT, Dec 10)
Lab only, no head, row 353. One lock turn, 23:01:25 to 23:03:41 MT (136 s), eight cells (the seven steps as before and 224.25, the stage's frame, EXTRA), eight different hashes. Base: lab/markBase17 00496738 + cell C + D442 + the neck (patch kept at /tmp/s110/neck/lab-353-neck-all-on-00496738.patch, 52,816 B). Bytes 1,882,694 written, 620,587 sent: 382 over the D442 lab base, 6,187 over 614,400; barred from any head as the base is.
The change: where the two round ends have run into one another, each end's cap stops at a fillet, an arc that touches both balls, of radius 2 times the length they have run in (0 at the touch), 6 rings to a side; the edge lines follow the same outline; the core's room at the join reads the fillet's waist. tests/small-arc.test.ts 10 of 10 on the lab base (one lab expectation of my own changed to the fillet's waist, said here).
Sheets: `lab-353-D449-neck-ipad-rain-strip-box210x84-6x.png` (eight cells), `lab-353-D449-neck-ipad-rain-close-beside-union-box64x48-8x.png` (the union's cells cut from the pushed D442 close sheet over the neck's, the same box).
WRONG BY EYE, first:
A: NOT MENDED. The outer line is still not one line while the waist fills. At 224, 224.25 and 224.75 it comes down in a soft slope from the left and goes up in a ledge of about 1 px on the right, at the plane where the two ends meet. Softer than the union's corner, which was a notch with two sides; a ledge all the same.
B: at 223.5 the two ends still read as two: a waist, and the two caps' inner lines crossing inside it.
C: at 225.5 a dark fleck of 1 by 2 px stands on the outer line where the join was. The union has it too; the neck does not take it out, and by measure its line there is a little less even than the union's.
D: 222.5 and 223.25 are two round ends as before. No facet line seen in the fillet.
MEASURED (the outer line, the same walk on the same box in both; `lab-353-D449-neck-ipad-rain-outer-line-beside-union.txt`), union then neck: deepest dip under the line's own level, 223.5: 6.8, 5.4 px; 224: 4.5, 3.2; 224.75: 2.8, 1.7; 225.5: 0.3, 0.3. Largest change between neighbours 1.67 px apart, 223.5: 2.8, 1.7 px; 224: 1.3, 1.3; 224.75: 1.5, 1.0; 225.5: 0.2, 0.5; the closed ring 0.2. Largest change of that change (a ledge), 224: 1.8, 1.1; 224.75: 2.2, 0.8; 225.5: 0.2, 0.7; the closed ring 0.2. The neck at 224.25: dip 2.3, change 1.1, ledge 1.0.
The formula said the dip would be 2.0 px at 224 and 0.5 at 224.75; drawn it is 3.2 and 1.7, each 1.2 px deeper.
STATED: the 1.2 px the formula does not hold is not in the body's outline. The likeliest seat is the edge line, which the walk reads (half way to the line's peak): each end's line thins toward its own end, so at the plane two thin ends meet. That was my expected wrong (b) before the draw. Not proven.
UNKNOWN: whether the ledge is the line's weight or the body's outline, drawn apart (one still with the core's lines off would say). The fleck at 225.5: its seat. Not run: any other size, the clip in motion, the other kinds.
Free disk 1909174272 B.

## 5.131 D451: the rod's own light on the page-low side all round (rod turn 1); D452's figure (clock read 11:22:13 PM MT, Dec 10)
Lab only, no head. One lock turn, 23:18:50 to 23:20:01 MT (71 s), three pages, three different hashes: p0 385676d6f2 (the tree as it stands), p1 e47d636316, p2 a8652de3c3. Base main 48716011 + a lab knob in src/world/small/index.ts, uncommitted (/tmp/s110/rest/lab-rod-knob-on-48716011.patch, 10,704 B); 1,868,183 written, 611,655 sent. iPad, rest, rain, main's sky, the tree's reach 0.06 m.
p1: RING.core.thin 0.25 to 1 (the band keeps its width where the tube runs along the light). p2, THE CELL: that, RING.core.body.along at 0.7 to 0.3 and times 0.6 to 0.8, and one more mass of the wall's body on the page's upper arc (0.95 of the radius up, 0.5 of it in size).
Sheets: `lab-rod-light-low-side-D451-ipad-rain-turn1-3places-box120px-4x-and-ring-1to1.png` (255, 75, 105 degrees, picture, p0, p1, p2; under them the whole ring at 1 to 1, approved iPad 01 beside p2, box 772,330 840x820), `lab-rod-light-low-side-D451-ipad-rain-turn1-135deg-50deg-box120px-4x.png`; numbers `lab-rod-light-low-side-D451-ipad-rain-turn1-numbers.txt`, tool `lab-rod-light-low-side-D451-ipad-rain-turn1.py`.
WRONG BY EYE, first. NOT the picture's rod, p1 or p2:
A: a stripe of saturated BLUE paint between two hard cream lines, where the picture has a soft grey blue light that runs out to the edge of a round rod. (Expected a.)
B: its shape is the wrong way round: brightest beside the outer line, with a dark gap between the two, and a long soft foot toward the middle. The picture's is a level band with its sharp side toward the middle. (Expected c.)
C: on the top arc the wide band brings a dark navy stripe along the tube's middle, which the tree did not have and the picture does not. NOT expected.
D: p2 turns the upper left arc pink and milky and over bright, with a pale glow outside the tube; at 105 degrees the band is lilac. The picture's upper arc is clear blue glass. (Expected h, worse than named.)
E: p2 at 50 degrees: a bright blue ribbon with a step in it where the band changes side. (Expected g.)
F: the bottom arc's high half stays at the ground's level, not dark. The two edge lines stay 3 px and bright. (Expected e, f.)
G: p1 at 285 degrees: the band is not there at all, and the faint foot the tree had is gone. (Expected d, worse.)
Not seen: the ticks' feet swallowed (expected b): the inner cream line stands between the band and the feet.
MEASURED (luma less the ground; cuts outer edge to inner edge):
255 degrees, the band's peak: picture +83 (colour 134 155 183), p0 +33, p1 +46, p2 +61 (68 94 147). Width over +30: picture 10 px, p2 5 px. The high half: picture -15 to -42; p0, p1, p2 -8 to +5.
285 degrees, the peak: picture +100, p0 +56 (the line's foot), p1 +1, p2 +54.
75 degrees: body, picture +19 to +32, p0 +9 to +13, p1 the same, p2 +21 to +24. The band: picture +64 beside a line of +107; p0 +44 (1 px), p1 +57, p2 +83 (79 116 173). The dark stripe on the middle: p0 +11, p1 0 to +4, p2 +1 to +8.
105 degrees: the band, picture +71; p0 +66; p1 +81 (78 114 172); p2 +127 (161 153 181).
135 degrees (not asked, where p2 does harm): the band, picture +103; p0 +154; p2 +188; the outer line picture +101, p0 +143, p2 +171; the ground beside the tube rose 12 levels in p2.
0 degrees (not asked): the band, picture +150; p0 +109; p2 +97; the tube's middle p0 -17, p2 -39.
Pixels changed by over 3 levels against p0: p1 13,238, none outside the tube; p2 105,271, of them 49,763 outside the tube (ticks, and the glow).
STATED: the width is the right number for where the light lies (p1 harms nothing outside the tube); the masses are the wrong tool for its colour, since a mass gives the zenith's blue on one half of an arc and the sun's cream on the other, never the picture's even grey blue; the band's shape needs its own table of covers on these arcs. The top mass is not kept as an idea: it lights the upper left arc, not the top.
UNKNOWN: what light the picture's grey blue is (its colour is near the picture's own low sky). Why the right arc's band fell in p2. Not run: other kinds, other sizes, motion, tests.
D452'S FIGURE, no draw (MEASURED pairs, the one worktree, not one run): the join's lab line 620,587 B as sent for tree 37's 603,402: 17,185 over. Of that the neck's own is 382 (620,205 to 620,587) and the union's own 233 (619,972 to 620,205); the other 16,570 is what lab/markBase17 00496738 with cell C carries over tree 37, which is more than the join and is not split here.
GIVEN BACK on the lead's word: the three tube stills on h1c and json, 11,694,752 B; the neck's eight stills and json, 30,115,989 B.
Free disk 1884520448 B.

## 5.132 D452 (the rod): rod turn 2, a ladder on p1: q1 shape, q2 colour, q3 the dark high half (clock read 11:50:09 PM MT, Dec 10)
Lab only, no head. Base main 48716011 + the lab rod knob in my two files (never in a tree; patch kept at /tmp/s110/rest/lab-rod2-knob-on-48716011.patch, 17,156 B). iPad, at rest, rain, main's sky, the tree's reach. Said before the draw at 11:45:45 PM MT. One lock turn, 23:47:01 to 23:48:12 MT, three pages, hashes q1 1f8affdd67, q2 c83e58febc, q3 9593f399d6, errors 0; calls 142, 142, 144.
Sheet: out/looks/small/lab-rod-ladder-D452-ipad-rain-turn2-4places-box96px-4x-and-ring-1to1.png (the picture, p1, q1, q2, q3 at 4x at 255, 285, 75, 105 degrees, each a 96 px box, the same box of all five; the ring whole at 1 to 1, box 772,330 840x820, approved beside q3). Numbers: out/looks/small/lab-rod-ladder-D452-ipad-rain-turn2-numbers.txt. Tools: out/looks/small/lab-rod-ladder-D452-ipad-rain-turn2.py, out/looks/small/lab-rod-ladder-D452-ipad-rain-turn2-turn.sh.
MY EYE, WRONG FIRST: none of the three is the picture's rod, and q2 is worse than p1.
A: q2 and q3: the band is a white hoop. It runs lilac white on the bottom arc and near white with a pink cast on the upper left; the ring reads as a neon tube, not glass. A warm haze stands outside the tube along the whole upper left. This is the pink of p2 again, and the masses were not in it. (Expected lilac at about 120 134 177 and cream creeping toward 135 degrees; it is far worse than expected, and that is my misreading of the light: lowering the core's own shade lets the SUN's share in with the horizon's, not the horizon's alone.)
B: q1: a flat mid blue ribbon with a hard side on the tube's middle, level right to the outer line; it reads as a stripe of paint laid on a tube, not as a rod's lit half. The picture's low half has streaks along it and a soft dark seam; ours has neither. (Expected.)
C: q1 on the top arc: the same flat ribbon now fills the tube's low half at 75 and 105 degrees, where the picture is a dim even blue with one pale streak near the inner line. The ribbon is too bright and too even there. (Not expected in this strength.)
D: q3: the high half on the bottom arc is a flat navy slab, harder and more even than the picture's, which has a paler streak in it; it eats the rise of the inner edge line (3 px). It ends at the horizon, so the top arc has no dark line high on it, where the picture has one. Not a turned view. (Expected.)
E: all three: the edge lines stay 3 px and bright cream; at 285 degrees q1 is still no band at all (the band there comes only with q2).
F: q1 already changed 20,686 px outside the tube (max 21 levels), q2 87,181 more (max 111), q3 4,417 (max 11, at the suns on 210 to 240 degrees). p2 was dropped for 49,763.
What is right, by eye: the PLACE and WIDTH of the band on the bottom arc in q1 (level across the low half, sharp at the middle), and that q3's dark sits on the right half at near the right depth.
MEASURED (luma less the ground beside the tube; cuts outer edge to inner edge):
255 degrees: the band, picture +76 to +55 over 10 px, colour 134 155 183; p1 a peak of +46; q1 level +49 over 13 px (blue, as p1's 61 82 130 kind); q2 level +137, colour 190 186 206; q3 the same. The high half: picture -15 to -36; q1, q2 -8 to +6; q3 -7 to -8, colour 26 43 82 (picture 22 34 50).
285 degrees: the band, picture +57 to +99; p1 +1; q1 0; q2 +46, colour 87 97 132; q3 the same. The high half: picture -7 to -26; q3 -13, colour 15 38 80.
75 degrees: the low half, picture +19 to +32 with +64 near the inner line; p1 0 to +21 with +57; q1 level +58 over 12 px; q2 level +140, colour 165 168 197.
105 degrees: the low half, picture +21 to +37 with +71; p1 +81 at the line; q1 level +82; q2 level +180, colour 239 228 230, and the ground beside the tube rose from luma 28 to 48 (10 30 68 to 44 47 77).
Pixels changed by over 2 levels, page over page: p1 to q1 48,982 (28,296 in the tube; outside it 20,686, all within 37 px of it bar 992, in the sectors round 0, 150 and 315 degrees, mean +5.5 +2.4 +0.8); q1 to q2 127,873 (40,692 in the tube; outside 87,181, in the sectors 60 to 270 degrees, mean +14.5 +7.5 +3.8, max 111); q2 to q3 10,505 (6,088 in the tube; outside 4,417, sector 210 to 240).
The light as the ring read it (json): the sun's way on the page (-0.981, 0.195), the band's side (0.634, -0.773), the ring's middle 0.552 of its radius above the eye's height. So the sun lies to the page's left, a little up: MEASURED now, STATED before.
Bytes of the lab cell (the one worktree /tmp/wt-join, one build, main 48716011 + knob): 1,869,428 as written, 612,042 as sent; the bar is 614,400; 2,358 under. (With turn 1's knob alone: 1,868,183 and 611,655.)
STATED: the halo outside the tube is warm and falls off with distance from the tube, on the side where the band is brightest: it reads as the frame's own bloom answering a band that is too bright, not as light from a mass. If so p2's pink was the same thing. The colour step as built is the wrong knob: one number (the own shade) moves the horizon's share and the sun's share together. A band that takes the low sky alone needs the sun's share at 0 in the band's dress on those arcs and the horizon's share set to land at the picture's 134 155 183; that is one more page, not drawn, not ordered.
UNKNOWN: whether the haze is the bloom (not proven; no page with the bloom off). Why q3 changes 4,417 px outside the tube at the suns (their glass bending the ribbon behind them is my guess). Whether a level ribbon can ever read as a rod's lit half without streaks along it. Not run: other kinds, other sizes, motion, tests.
GIVEN BACK on the lead's word: rod turn 1's last still and json (p1, 3,871,628 B), after its place on this sheet. Could give back: rod turn 2's three stills and json, 11,599,224 B.
Free disk 1870577664 B.

## 5.133 D454/D455: rod turn 3: the band lit by the sky alone, its weight down on the top arc, the glow off (clock read 12:44:05 AM MT, Dec 11)
Lab only, no head. Base TREE 37 939550c6 + the lab rod knob in my two files (never in a tree; patch kept at /tmp/s110/rest/lab-rod3-knob-on-939550c6.patch, 19,456 B); `git diff --stat 939550c6 -- src config` in the lab worktree: src/world/small/geometry.ts and src/world/small/index.ts alone. The worktree was moved from main to tree 37 for this turn on the lead's ruling of 12:34 AM MT. iPad, at rest, rain, frame 600. Said before the draw at 12:40:14 AM MT. One lock turn, 00:40:39 to 00:42:18 MT, three pages, hashes s1 bd599fff48, s2 9c343d66bb, s3 e6a5555d65, errors 0; programs 100 on all three; calls 140, 140, 138.
s1 THE CELL: a band of its own on the arcs where the tube runs along the light (turn 2's level table, its width by 1 less across squared), lit by the sky's two shares as q2 had them (zenith 26, horizon 22, own shade 1) with the sun's share at 0; its table times 0.3 on the top arc; the tree's own core untouched under it. s2: the same with the frame's glow off (the tree's own view diag=no-glow). s3 (my decision, said before the draw, taken by the lead "once"): turn 2's q2 as it was, glow off.
Sheets: out/looks/small/lab-rod-sky-alone-D454-ipad-rain-turn3-4places-box96px-4x-and-ring-1to1.png (the picture, p1, q1, s1, s2 at 4x at 255, 285, 75, 105 degrees, the same 96 px box of all; p1 and q1 stand on MAIN's ground, s1 and s2 on tree 37's; p1's cells are pasted from turn 2's sheet, its still having been given back; the ring whole at 1 to 1, box 772,330 840x820, approved beside s1). out/looks/small/lab-rod-sky-alone-D454-ipad-rain-turn3-glow-off-q2-and-cell-ring-1to1.png (turn 2's q3 whole, glow on, main, whose upper half is q2's; s3; s2; the same box at 1 to 1). Numbers: out/looks/small/lab-rod-sky-alone-D454-ipad-rain-turn3-numbers.txt. Tools: out/looks/small/lab-rod-sky-alone-D454-ipad-rain-turn3.py, out/looks/small/lab-rod-sky-alone-D454-ipad-rain-turn3-turn.sh.
MY EYE, WRONG FIRST: the cell is not the picture's rod. It is still a pale hoop, only cooler.
A: s1, bottom arc: a flat lilac white ribbon, far paler than the picture's grey blue and with none of its streaks; hard on the tube's middle. Paint on a tube. (Expected a and c; the level is at the bright end of my guess.)
B: s1, top arc: item 2 FAILED. The low half is a pale periwinkle slab at 75 degrees and near white at 105, where the picture is a dim, even, see-through blue. Round the whole top the ring wears a white stripe. (I expected a dim dark stripe; I was wrong the other way: the table times 0.3 did not bring the cover to 0.3. The table is not a cover a strip; my misreading.)
C: s1: uneven round the ring: bright at 255 degrees, dim at 285, and the band there is narrower and ends short of the tube's middle. (Expected b, e.)
D: no dark high half anywhere; the edge lines still 3 px cream. (Expected f, c.)
E: the cell's band cost 2 draw calls, not the one I said.
What is right, by eye: no pink and no warm haze round the tube in s1; the side arcs keep the tree's cream band; with the glow off (s3) q2's haze is gone and its band is still near white, as expected (g).
MEASURED (luma less the ground beside the tube; cuts outer edge to inner edge):
255 degrees, the band: picture +76 to +55, colour 124 149 177 to 112 126 148; q1 +49; s1 level +127, colour 168 176 206; s2 +129; s3 (q2, glow off) +140, colour 189 185 205. So at 255 degrees the sun's share was 13 levels of q2's 140; the horizon's share is what is too bright.
285 degrees, the band: picture +57 to +99; q1 0; s1 +46 to +48 over 10 px, colour 87 96 131; s3 +47, colour 87 97 132: the sun's share was nothing there.
75 degrees, the low half: picture +19 to +32 with +64 near the inner line; q1 +58; s1 +102 to +107, colour 124 135 171; s3 +140. The table at 0.3 gave 0.75 of q2's level.
105 degrees, the low half: picture +21 to +37 with +71; q1 +82; s1 +147 to +153, colour 174 182 210; s3 +200, colour 238 227 229. Again 0.76.
THE GLOW'S QUESTION. Pixels changed by over 2 levels between s2 (the cell) and s3 (q2), both with the glow off, bands 13 to 50 levels apart: 31,757, of them 30,709 inside the tube and 1,048 outside it (93 within r 300 to 347, 955 within r 383 to 420, none farther), in the sectors 90 to 150 and 180 to 240 degrees where the moons, the list cloud and the suns sit on the tube. With the glow on, q1 to q2 on main changed 87,181 px outside the tube. Not the same pair and not the same tree, so the two counts are beside each other, not a difference of one thing.
Between s2 and s1 (the cell, glow off and on): 504,978 px, the whole frame's glow; in the belts beside the tube it adds +1.9 to +10.3 luma a sector.
Bytes of the lab cell on tree 37 (the one worktree /tmp/wt-join, one build): 1,836,474 as written, 603,997 as sent; tree 37 alone 603,402; the bar 614,400; 10,403 under.
STATED: the haze of turn 2 was the frame's glow answering a band too bright: without the glow a band 50 levels brighter reaches no pixel beyond 37 px of the tube, and those it reaches are under glass icons that bend the tube behind them. The sun was not the trouble in q2's level at these four places; the horizon's share at 22 is. A next page would halve it and set the own shade to 0 so it is even; not drawn, not ordered. The top arc's weight cannot be set through the table by a factor; it needs either the band's own most cover in its dress (a second mesh and dress for the top arc, 2 calls more) or the table's law read first.
UNKNOWN: the table's law for a level band (why 0.3 gives 0.75). Whether the 1,048 px are all under icons (by sector, not by mask). What the cell changes outside the tube with the glow on (no page of tree 37 as it stands in this turn). Whether any level ribbon reads as a rod's lit half. Not run: other kinds, other sizes, motion, tests.
ROW 353, THE HOURS' FORMING, no draw (lab/markBase17 00496738, src/world/small/index.ts 792, 808, 836; settings.ts 934), STATED from the code: all twelve form the same way because the forming reads three numbers a hour from the stage (glass, vapour, opacity) and nothing of where the hour stands: one middle (the hour's own), one ease (the smooth step of the vapour's share), one end size, the same sun's way for every mist; the tube's way at the seat, the ring's middle and the arc's front are not read. The one term that would make each form out of the glass round it: the tube's way at the hour's seat (its angle on the ring), so the mist, and the body with it, starts as a swelling the tube's own width across the tube and grows outward from the tube's line, not from a point at the hour's middle. A matrix, no new program; reckoned 250 to 400 B as sent, not built.
Could give back: rod turn 2's last still and json (q1, 3,867,605 B; its crops stand on this sheet); rod turn 3's three stills and two json, 11,628,440 B.
Free disk 1902563328 B.

## 5.134 The lead's ruling of "12:55 AM" item 2: what makes iPad 01's tube read as a ROD, six lines, READ ONLY (no lock, no draw; clock read 12:53:21 AM MT, Dec 11)
Rod turn 3 failed by my eye and is not carried; the level ribbon is CLOSED after three turns (the lead). Given back on that ruling at 12:46 AM MT: rod2-q1.png, rod2.json, rod3-s1.png, rod3-off-s2.png, rod3-off-s3.png, rod3.json, rod3-off.json, 15,496,045 B.
The picture alone: approved iPad 01 at 4x at ten places on the tube (read-rod-ipad01-ten-places-box96px-4x.png, 96 px boxes about r 370 from the ring's middle 1192.1, 739.1; tool -crops.py) and cut across at seventeen (read-rod-ipad01-ten-places-box96px-4x-cuts-17-places.txt, tool -cuts.py; seven of them cross an icon and are not read). The sky's line is at device row 939, 50.6 rows a degree (record 5.128).
1. THE STREAKS, by eye: every one runs ALONG the tube and bends with it; none crosses it and none lies level on the page. Across the 28 px at 285 degrees, high to low: a faint line (luma 77), a dark band, a pale band with two brighter threads in it (124, 151, a dip of 81, 146), a soft low edge. On the top arc at 105 degrees, low to high: a bright line (149), a softer one 6 px on (102), an even body (64 to 76), a small rise (90), a black line (27, 28), the outer line (70).
2. THE DARK HIGH HALF, MEASURED: it is wide only where the tube stands before the SEA. 255 degrees (3.1 degrees under the sky's line): 12 px of the 28 at luma 27 to 63, darkest at the high edge and paler toward the tube's middle, colour 28 41 57 and 42 51 64. 285: 14 px at 27 to 62. 315 (1.2 under): 10 px at 36 to 43. Over the line it is a line 4 px wide on the high edge (105 degrees, 11 over: 5 16 33; 75 degrees: luma 32) with a small pale rise just under it (60 76 102, 70 83 99, greyer than the body's 37 81 115). On the upright runs (0, 20, 45, 135 degrees) there is no dark: the body is paler than its ground all across (0 degrees: 104 to 124 on a ground of 80 to 95). Its colour is the picture's own near sea (6 27 50 at 5 under, record 5.128), not black.
3. WHAT IS SEEN THROUGH IT, MEASURED and by eye: nothing that stands straight behind. At 315 degrees the rainbow runs behind the tube (88 129 106 just inside it) and the tube's band over it is 37 33 43 and 29 38 55, no green; the sea's level ripples do not run on through the low arc. Read down the low arc's width (255 degrees, high to low: 27, 54, 27, 33, 42, 53, 63, 97, 123, 145, 146, 105, 99) it is one view in order: near sea, far sea, the pale bank at the line, the bluer sky over it. On the top arc's high side the same order the other way on: sky, the pale rise, the black. STATED: the tube shows the sea and sky BY HEIGHT with the sight turned across its width toward the far side (what is low in the world stands high in the rod), on both arcs, and where the tube runs upright the turn is sideways and nothing darkens. Where the bank stands gives the turn, STATED from the cuts: about 4 to 6 degrees at 0.3 to 0.5 of the half width (low arc), about 10 to 12 at 0.55 to 0.7 (top arc); a solid rod of index 1.52 turns 22 at half, so the picture's is about half a true rod's.
4. MY SLIP, owned: record 5.129 C says a turned view would be the other way up on the top arc and so the picture's pale is no turned view. Wrong. A turned view puts the sea high on BOTH arcs, since the high side always looks down; the top arc's black line with the pale rise under it is that view. What the turn does NOT explain: the top arc's low half, which should show the darker high sky and is pale with a bright line (149) and a softer one; that is light on the rod, its kind UNKNOWN.
5. THE ONE FORM I would try (not a ribbon, not the reach): the tube's body as a LENS OVER THE SKY'S THREE LIGHTS. One body inside the tube whose colour at each px is by the HEIGHT of the sight turned across the tube's width (the turn 0 at the middle, about 11 degrees at half, steeper to the edge): the sea's light under the line and darker the deeper, the horizon's within about 3 degrees of it, the zenith's above; the frame behind is not read at all (so none of the reach's beads and no bank missing behind the cloud). It is no band laid by angle and no table: where the dark is wide, a line, or absent comes of the tube's own place and way, which is what the ribbon could not do.
6. ITS PRICE, reckoned, not built: a shader text of my own (new text, not a copy; ASKED, since the ruling on materials wants the word first), one program more (100 to 101), one draw call more (140 to 141) for a body mesh on the tube's line, 500 to 900 B as sent on tree 37's 603,402 (bar 614,400). EXPECTED WRONG: flat as paint if the three lights are even, since it brings no lengthwise threads; the top arc's low half stays unexplained; hours and ticks behind the body are hidden unless its cover is part; where a glass icon bends the tube behind it the two will not agree; by night and in other kinds UNKNOWN; how pale the horizon's light of light() is against the picture's 128 151 181 UNKNOWN until one page.
Free disk 1909354496 B.

## 5.135 ROW 353, the lab cell "353 hour grows from the tube" (the lead's ruling of "12:55 AM" item 3), on lab/markBase17 00496738, LAB ONLY, in no tree (first part: the sheet; clock read 01:11:23 AM MT, Dec 11)
Said before the draw at 12:58:38 AM MT (up to 7 lock turns); the stage told at 12:59 AM. The stage's road: viewport 1408 by 852, size ipad, kind rain, the move Now desktop to Now ipad begun at bar 33, 180 film frames to 6 beats, the stage's timing cell B in both panes. Turns g353-t1 to t5 done, all exit 0, errors 0; t6 running as this is written.
The sheet (lab-353-grows-from-tube-first-hour-eight-frames-2to1.png; tools -driver.mjs, -sheet8.py; numbers -numbers.txt): the first hour to form (values.hour 2) at film frames 121, 122, 123, 124, 126, 128, 130, 132 at 2 to 1, the base above, the cell below.
BY MY EYE, WRONG FIRST: the cell does NOT read as a swelling of the tube. Frame 121: the base a 3 px dot on the tube's outer edge; the cell a thin grey bar lying ACROSS the tube, a new wrong of the cell's own. 122: the base a small flat cloud on the tube's outer half; the cell a slanted squashed plug from edge to edge. 123: the cell a sheared, leaning small cloud on the tube's line. 124 and 126 near alike in both; from 128 the same. The cell's whole difference lives in three film frames. In both rows the mist is a flat grey white cloud-shaped sticker that scales up, and the hour's clock is short.
MEASURED: the vapour's share 0.156, 0.311, 0.467, 0.622 (frames 121 to 124), 0.933 (126); then the glass 0.244 (128), 0.556 (130), 0.867 (132): 12.86 film frames an hour, the mist's part 6.4 of them; the next hours start 1/7 beat apart. Draw calls equal in both panes. Px changed by over 8 levels between base and cell in the hour's box at 2 to 1: 126, 660, 1130, 1349, 103, 0, 0, 0.
Bytes of the cell (the one worktree /tmp/wt-join, one build): 1,881,341 as written, 620,165 as sent: OVER the bar of 614,400 by 5,765; the base's own pair in the same worktree is owed and comes with the clip.
The clip, its strip and the report follow under this number.
Free disk 1851363328 B.

### 5.135, second part: the clip, its strip, the bytes (clock read 01:21:46 AM MT, Dec 11)
Seven lock turns as said (g353-t1 to t7, 12:59:03 to 1:15:56 AM MT), all exit 0, page errors 0. The clip (lab-353-grows-from-tube-entrance-true-size-real-then-half.mp4, 932 by 508, 60 a second, 13.9 s): the ring's whole entrance on the stage's road, film frames 56 to 180, one px of the page one px of the clip, each pane the ring's 460 px box (the hours' words outside the ring are cut by that box, as "cut to the ring" asks); left the lab base, right the cell; real pace (30 film frames a beat, the live beat 1 s: each frame twice), then half speed. Its strip: lab-353-grows-from-tube-entrance-strip-every-4th-frame.png (frames 120 to 176, half size). Rows: -clip-rows.jsonl; tool -clip.py.
NAMED, what the clip is not: frames 56 to 119 (the tube's part, no hour forming) are the BASE's frames in both panes, drawn at every 8th frame (56 to 112, and 116) and each held till the next, so the tube moves in steps there: MY SLIP against my own line before the draw, which said every 2nd frame (a capture costs 4.6 s and the seven turns did not hold more). Frames 175 to 180 are the base's own in both panes (no mist grows after 174); the clip writes both on itself. Frames 120 to 174: both panes drawn, every frame.
BY MY EYE, from the strip and three frames of the clip (I have not seen the clip move; no player here), WRONG FIRST: at true size and at half size the two panes cannot be told apart; the cell's change is 126 to 1,349 px over three film frames an hour (0.1 s at real pace). What reads in both: each hour arrives as a small white cloud-shaped patch that pops onto the tube and is glass a quarter second later, the twelve running round the ring as a wave of white puffs. Nothing of it reads as mist gathering out of the tube. The cell does not mend row 353 and I would not carry it.
MEASURED: frames with both panes 55; equal by hash 1 (frame 120, before any hour); draw calls equal in every one. An hour's mist runs 6 film frames (hour 2: 121 to 126; the last, hour 1: 168 to 174), the hours 4.29 frames apart.
BYTES, the one worktree /tmp/wt-join, one build each, the same tools: the base lab/markBase17 00496738: 1,880,876 as written, 619,960 as sent; the cell: 1,881,341 and 620,165; the cell's own 465 written, 205 sent. The bar 614,400: the BASE is over by 5,560, the cell by 5,765 (D442 stands: the base is barred from any head).
STATED: the mist's dwell and its form are what read wrong, not where it starts: 0.21 s of mist at the live beat is too short for any growth to be seen, and the mist is one flat opaque cloud outline scaled, where the pictures' vapour is soft and see-through. The dwell is the stage's (timing cell B); the form is mine.
UNKNOWN: how the clip reads in motion to an eye; whether a longer dwell alone would mend it (not drawn); other kinds, sizes and roads (one road, rain, ipad).
Could give back (nothing taken out): /tmp/s110/g353/: 16 stills at 2 to 1, 18,301,636 B; 125 crops at 1 to 1, 41,639,865 B; the clip's 834 working frames (_clip), 234,249,890 B, made again by the tool in 80 s; the whole folder 307,185,372 B.
Free disk 1579077632 B.

## 5.136 THE INDEX, a lab PROBE (the lead's ruling of 1:22 AM MT, B; the world's lab patch by the lead's word A), in no tree, no commit of any code (clock read 01:29:26 AM MT, Dec 11)
The lead's C on row 353: the cell "the hour grows from the tube" is NOT carried; no fourth form from me now; the dwell goes first, to the stage. D: the clip's 834 working frames given back (234,249,890 B).
What was drawn: tree 37 939550c6 + the world's lab-tubeior-T_939550c6.patch (2,337 B, sha256 54d6d85fd6b09b80 checked, src/world/glass/dress.ts, 3 lines, laid in the lab worktree /tmp/wt-join only) + my mark `labIor: true` in tubeDress and the word in the tube's key, so one page makes the tube's dress anew for each value. tsc clean. Built 1,834,519 as written, 603,495 as sent (lab, priced toward nothing). Said before the draw at 1:26:09 AM MT.
ONE lock turn (ior-t1, 1:26:21 to 1:27:49 AM MT, exit 0, page errors 0), ONE page, four frames, iPad at rest (no query, as my tube sheets): as it stands (the kit's 1.52) 12d7c8c1fe, 1.33 566a7dbc2f, 1.2 b499849caf, 1.12 5e10dae0ca; 31, 15, 14.5, 14.4 s; programs 100 and draw calls 138 in all four.
The sheet: lab-index-probe-ipad-tube-5-places-box96px-4x.png (the tube sheets' four places 255, 285, 75, 105 degrees and a fifth, 315; 96 px box at 4x, the same box of picture and page); numbers -numbers.txt; tools -sheet.py, -turn.sh.
BY MY EYE, WRONG FIRST: the four pages are the same tube. At every place it is an EMPTY band of the ground's own dark blue between two hard cream lines; the picture's is a BODY: on the low arc a pale grey blue band over a wide dark one, on the top arc an even lighter blue with a black line on its high edge. No index of the four moves it toward the picture: no dark high half on the low arc, no pale band, no black line on the top arc. What does change, small: the outer edge's pale line dims a little as the index falls, and the thin blue thread inside the tube slides by a px or two. At 315 the built tube wears a wide warm pink cream band where the picture is grey white streaks over dark; the same at all four.
My line before the draw: 2 held (rim, cream band and core unchanged; few levels); 1 held in part: no dark half and no stronger line, as said; "flatter and clearer" I cannot see, since the tube is as clear as the ground at 1.52 already; the rainbow does not stand behind the built tube in the 315 box, so "showing through" is untested.
MEASURED (luma less the ground, seven points outer edge to inner): 255 degrees: picture +29 +76 +55 -15 -36 -15 +33; 1.52: +79 +5 +11 +6 0 +21 +73; 1.33: +78 +2 +11 +6 +1 +15 +72; 1.2: +78 +13 +11 +6 +2 +11 +72; 1.12: +78 +16 +11 +5 +5 +14 +71. 285: picture +46 +57 +58 -7 -19 0 +46; the four +90..+84, 0, +1, 0..+1, 0..-2, +24..+11, +86..+85. 75: picture +38 +26 +32 +22 +45 +36 +38; the four +45..+32, +9..+11, +12..+11, +11..+12, +17, +8..+10, +103..+93. 105: picture +27 -15 +36 +24 +37 +33 +81; the four +49..+37, +13..+15, +16, +15..+16, +23, +13..+17, +96..+86. 315: picture -18 +42 +73 +4 -13 -40 -45; the four +108..+99, +127, +47, +13, 0..+3, +11..+7, +94.
Px changed against the page as it stands (any channel by over 2): 1.33: 8,896 (7,176 in the tube r 347 to 383, 1,720 within r 300 to 347, none elsewhere); 1.2: 15,154 (12,503 and 2,651); 1.12: 17,891 (14,770 and 3,121). In the tube the mean change is 0.7, 1.2 and 1.7 levels, the mean luma -0.2, -0.5, -0.8.
STATED: the index alone is not what the picture's rod is. The glass reads the picture at a reach of 0.06 m, so whatever the turn, the read falls on the same sea or sky that stands beside the tube and the body stays the ground's colour; the picture's body shows sea and sky by HEIGHT, a far read by angle. That is the lens's question, still open; the lens stands as code only (/tmp/s110/rest/lab-lens-code-only-on-939550c6.patch, 3,951 B, and -lablens.ts, 4,385 B; tsc clean, never built, never drawn).
UNKNOWN: the look with a longer reach of the tube's own beside a lower index (not drawn; the reach is CLOSED as a line by D451); other kinds, sizes, motion; the px within r 300 to 347 are taken to be the ticks (one mesh with the tube), not checked by mask. Tests: none run.
Could give back: /tmp/s110/seat/ior1-a152, -a133, -a120, -a112.png and ior1.json, 15,501,516 B the four stills (their crops stand on the sheet). Kept by the lead's D: row 353's stills, crops, strip and clip.
Free disk 1791143936 B.

## 5.137 THE LENS, a lab PROBE (the lead's ruling of 1:31 AM MT, 2 and 3), in no tree, no code in any commit (clock read 01:36:19 AM MT, Dec 11)
The lead's 1: the index probe is a finding, not carried; its four stills given back (15,501,516 B). The world's patch is out of the lab worktree again.
What was drawn: tree 37 939550c6 + my lab lens (a file lablens.ts and one hook after the tube's draw; kept at /tmp/s110/rest/lab-lens-drawn-on-939550c6.patch, 3,951 B, and -lablens.ts, 4,793 B): a flat band over the tube's face, a shader text of my own, drawn in the glass's own pass alone, whose colour is the picture behind the glass read where the sight, turned across the tube's width by a solid rod's turn at the lens's index, meets the frame. ONE lock turn (lens-t1, 1:32:30 to 1:33:41 AM MT, exit 0, page errors 0), ONE page, three frames, iPad at rest: lens off 12d7c8c1fe (equal by hash to the index turn's page as it stands), lens at 1.2 51b20fc878, at 1.33 b4d56df26a; 29.7, 14.3, 14.2 s.
The sheets: lab-lens-probe-ipad-tube-5-places-box96px-4x.png (255, 285, 75, 105, 315 degrees) and -upright-4-places- (0, 180, 20, 160; made of the same three stills, no draw); numbers -numbers.txt; the reckoning -out-of-frame.txt; tools -sheet.py, -out-of-frame.py, -turn.sh.
THE LEAD'S 3, FIRST (reckoned by the shader's own formula from the camera the band was drawn by; not read off px): at index 1.2 the TOP row's stand-in is read by SOME of the width over 218 degrees of the ring, by a quarter of the width or more over 55.5 degrees (about 62 to 118), by half the width nowhere; at 90 degrees it is the inner side from h -0.35 to the edge, 30 % of the drawn width. At 1.33: some of the width over 276 degrees, a quarter or more over 93.5, half nowhere; 36 % at 90. By ANY edge (top, bottom or a side) some of the width is out of frame ALL ROUND the ring at both. By area: 16.1 % of the band at 1.2 (top 8.1, bottom 4.4, sides 3.5), 30.5 % at 1.33 (13.8, 9.4, 7.3). So by "any of the width" it is over a third of the ring at both; by a quarter of the width it is under a third at both.
BY MY EYE, WRONG FIRST:
1. It does not read as a rod of pale glass. It reads as a dark channel: where the lens shows, the tube goes near BLACK or dark navy, and the picture's tube is PALER than its ground over most of its width.
2. Two faults of the probe's own build. The tree's lit core is drawn after the band and covers its middle, so the lens shows only as two side strips; and I stood the band 1.05 tube radii toward the eye, which sets it about 2 px outward on the page: it covers the tube's outer cream line and leaves the inner one. MY SLIP in the placing.
3. Low arc (255, 285): the high half is a wide near black band (18 19 31, 13 18 31) hard under the inner cream line; the picture's dark there is blue black (22 34 50) and softer. Under it, where the picture is palest (+55 to +76), the lens gives a dark navy line (9 18 45), not pale: my "pale under it" FAILED.
4. Top arc (75, 105): the high edge gets a dark line with a thin mauve thread in it (the horizon's warm line, read far) and the low side goes flat dark navy (2 16 47, the top row's stand-in); the picture there is an even LIGHTER blue (+22 to +45). Darker where the picture is lighter.
5. 315: a black band on the inner side and dark at the outer edge; the picture's pale streaks (+42, +73) are not there (the tree's pink cream core stands in their place).
6. Sharp orange specks in the band (far lights read unblurred), as expected; a black lacquer, not chrome.
7. Upright runs: at 0, 180 and 160 near no change; at 20 degrees a dark band stands on the tube's inner side: "no dark where the tube runs upright" holds at three of four places.
WHAT IS RIGHT, in kind only: for the first time a dark high half stands on the low arc and a dark line on the top arc's high edge, both where the picture has them.
MEASURED (luma less the ground, seven points outer to inner): 255: picture +29 +76 +55 -15 -36 -15 +33; lens off +79 +5 +11 +6 0 +21 +73; lens 1.2 -30 -5 +11 -6 -29 -29 +73; lens 1.33 -30 -20 +11 -5 -27 -29 +73. 285: picture +46 +57 +58 -7 -19 0 +46; off +90 0 +1 0 0 +24 +86; 1.2 -33 0 +1 -10 -31 -32 +86. 75: picture +38 +26 +32 +22 +45 +36 +38; off +45 +9 +12 +11 +17 +8 +103; 1.2 +25 +24 +2 -13 +17 -5 +103; 1.33 -11 +46 +4 -13 +17 -5 +103. 105: picture +27 -15 +36 +24 +37 +33 +81; off +49 +13 +16 +15 +23 +13 +96; 1.2 +21 +25 0 -12 +23 -3 +96; 1.33 -9 +51 +1 -13 +23 -3 +96. 315: picture -18 +42 +73 +4 -13 -40 -45; off +108 +127 +47 +13 0 +11 +94; 1.2 -15 +127 +47 +13 -19 -27 +94.
Px changed against the lens off (any channel by over 2): 1.2: 28,251, all but 2 within the tube r 347 to 383; 1.33: 28,664, all but 3. In the tube the mean change 10.1 and 11.3 levels, the mean luma -5.5 and -6.6.
COST, MEASURED: programs 100 to 101; draw calls 138 to 139; bytes, the one worktree /tmp/wt-join, one build each: tree 37 alone 1,834,371 as written, 603,402 as sent; with the lab lens 1,837,774 and 604,632: the lens 3,403 written, 1,230 sent (my reckoning of 500 to 900 was low; the figure carries the lab's own readout line, its share not split: UNKNOWN. CORRECTED at 1:36:42 AM MT as read (this stamp itself first said 1:37, reckoned and not read; mended at 01:36:57 AM MT as read): this line first said "28 B" for that share, a number I had not measured; struck). The bar 614,400: 9,768 under. Frame time: UNKNOWN, not timed.
STATED: the picture's rod is not a far read of the scene alone. A far read of this page's sea and sky is mostly DARKER than the ground beside the tube; the picture's rod is paler than its ground nearly everywhere and dark only on the high side where it stands before the sea. So the picture's rod is a pale body of its own with a dark read on one side, and the lens gives only the dark. The probe answers its question with a no for the form as it stands.
UNKNOWN: whether the picture behind is handed 1 to 1 in level to my band (the band's middle, where the sight is not turned, is under the core and was not read); the look with the core off or the band over it; the hours on the tube (not looked at); other kinds, sizes, motion; frame time. Tests: none run.
Could give back: /tmp/s110/seat/lens1-b0, -b120, -b133.png and lens1.json, 11,649,604 B (their crops stand on the two sheets). Kept by the lead's D: row 353's stills, crops, strip and clip.
Free disk 1792552960 B.

## 5.138 THE ROD'S BODY, ONE lab cell (the lead's ruling of 1:37 AM MT, 2), in no tree, no code in any commit; and the stage's row of the small star's step (the ruling's 3) (clock read 01:46:22 AM MT, Dec 11)
Machine a4bd1845. Tree 37 (939550c6) + my lab band (`labbody.ts` and one hook in `src/world/small/index.ts`; kept as files in /tmp/s110/rest/lab-body-on-939550c6.patch, 4,662 B, and lab-body-labbody.ts, 5,321 B; the worktree is as tree 37 again). ONE lock turn (body-t1, 01:43:10 to 01:44:34 MT), one page, iPad at rest, four frames: band off (hash 12d7c8c1fe, the page as it stands), doses 0.03 (d1a71d4166), 0.08 (1cb1e1fe18), 0.2 (0f55e03fc5). Sheets: `lab-body-cell-ipad-tube-5-places-box96px-4x.png`, `lab-body-cell-ipad-tube-upright-4-places-box96px-4x.png`; numbers `lab-body-cell-ipad-tube-numbers.txt`; tools `lab-body-cell-sheet.py`, `lab-body-cell-turn.sh`; the turn's lines `lab-body-cell-turn-log.txt`.
MY EYE, WRONG FIRST: THE CELL FAILS, and a slip of mine stands in it. (1) The band does not cover the tube: on the bottom arc it lies as one or two flat stripes with the tree's own body standing bare between them (285: the whole outer half bare), its edges in stairs; on the upright runs at 20 and 160 it is a grey stripe on one side of the tube only, at 0 and 180 almost nothing. It reads as tape laid on the rod, not as the rod's body. (2) On the top arc the dark line sits ON the outer rim and has eaten the cream rim line: a hard black stroke at the very edge, where the picture has a pale edge and a thin dark stroke just inside it. (3) Where it does cover it is flat paint of one grey blue: none of the picture's bright threads, no round. (4) At 315 it paints PALE on the inner side where the picture is at its darkest. (5) The tree's warm pink core and its hard cream rims stand through, too warm beside the cool grey. RIGHT, little: the dark under the sea's line is on the high side and soft at its ends; nothing dark on the upright runs; nothing outside the tube changed.
MEASURED (one page, four frames; 96 px boxes at 4x, the same box of picture and page; luma less the ground, seven points outer to inner):
255: picture +29 +76 +55 -15 -36 -15 +33; off +79 +5 +11 +6 0 +21 +73; 0.03: +79 +15 +11 +15 -1 -18 +67; 0.08: +79 +29 +11 +28 +11 -11 +67; 0.2: +80 +51 +11 +51 +34 0 +67.
285: picture +46 +57 +58 -7 -19 0 +46; off +90 0 +1 0 0 +24 +86; 0.03: +90 0 +1 +11 -3 -19 +86; 0.08: +91 0 +1 +25 +10 -13 +86; 0.2: +93 0 +1 +49 +31 -2 +86.
75: picture +38 +26 +32 +22 +45 +36 +38; off +45 +9 +12 +11 +17 +8 +103; 0.03: -8 +9 +15 +15 +17 +12 +103; 0.08: -7 +14 +21 +21 +17 +17 +103; 0.2: -5 +26 +32 +32 +17 +29 +103.
105: picture +27 -15 +36 +24 +37 +33 +81; off +49 +13 +16 +15 +23 +13 +96; 0.03: -6 +14 +19 +19 +23 +17 +96; 0.08: -5 +20 +24 +24 +23 +21 +96; 0.2: -3 +31 +36 +35 +23 +32 +96.
315: picture -18 +42 +73 +4 -13 -40 -45; off +108 +127 +47 +13 0 +11 +94; 0.03: +109 +127 +47 +13 +4 -2 +94; 0.08: +109 +127 +47 +13 +18 +7 +94; 0.2: +110 +127 +47 +13 +42 +26 +94.
The body's colour beside my aim: at 105, dose 0.2 draws 39 63 97, 45 67 103, 45 66 102 (aim 45 63 100; the picture's 61 81 112, 31 74 108, 47 86 125 on its own paler ground); at 255, dose 0.2 draws 91 101 122 and 92 101 121 (aim 106 114 143; the picture's 124 149 177, 112 126 148). No one dose lands at both: the dose that lands at 105 is short at 255.
THE COVER: of the px between the rims (r 354 to 377 from the ring's middle) the band at dose 0.2 changed 44 % over the whole ring: 48 % under the sea's line (213 to 327 degrees), 53 % on the top arc (25 to 155), 33 % and 31 % on the two upright runs. Px changed against the band off: 21,979, 25,407, 27,246, every one within the tube (r 347 to 383); outside it no channel moved by more than 1.
COST, MEASURED: programs 100 to 101; draw calls 138 to 139; bytes, the one worktree /tmp/wt-join, one build each: tree 37 alone 1,834,371 as written, 603,402 as sent; with the lab band 1,837,471 and 604,545: 3,100 written, 1,143 sent (the lab's own readout line within it, its share UNKNOWN). The bar 614,400: 9,855 under. Frame time: UNKNOWN, not timed.
MY SLIPS: (a) I wrote before the draw that the band is "drawn after the tube and its core and mixed over them, so the core is kept under it". It is drawn after them, but it stands 1.05 tube radii toward the eye and the tree's core stands 2 (settings: RING.core.frontTubes, read after the draw), and my band tests depth: STATED, that is why it is bare wherever the core's own mesh stands, seen or not. Not proven by a draw (the ruling gives one turn). So the turn judges the placing and the dark more than it judges a body that covers. (b) The dark's line on the top arc was put at the outer edge itself, over the rim, not inside it as the picture has it and as my own table says (the picture's -15 at 105 is the SECOND point, the first is +27).
STATED: by the lead's word the rod rests for tonight and goes to Brandon as tree 37 stands. What the turn does say: a pale cool light added over the tube reaches the picture's levels on the top arc at one dose and is short on the bottom arc, so the body's light is not one colour times one dose by the arc as I wrote it; and paint between two hard cream rims does not read as glass at any dose.
THE STAGE'S ROW (partly cloudy night to full moon, Desktop, the lower right small star 51 by 54 to 44 by 45 px between frames 119 and 120), from tree 37's text, no draw, STATED: the star's width is the lesser side of the stage's box times the PART's table size for the star's order (src/world/small/night.ts 25, 66, 133); the two star parts are a pair that stays (src/motion/travellers.ts 81), so the part's name and its table change at the half: third star 1.41 (settings.ts 1250) to 1.2 (1256), 0.851; 51 by 54 times 0.851 is 43.4 by 46.0. A half index is never handed (the index is the star's order, a whole number); if it were, the table gives nothing and the star is drawn at size 1. The one change that makes it travel: the stage hands a staying star the other part's name and the move's share and night.ts 25 mixes the two sizes by it (not written, not priced). UNKNOWN: whether the stage's box also changes at the half (54 to 45 is 0.833).
UNKNOWN: the band with no depth test or before the core's place (not drawn); iPhone and Desktop (not drawn: iPad does not hold); the hours on the tube; motion; frame time. Tests: none run.
Could give back: /tmp/s110/seat/body1-e0..e3.png and body1.json, 15,517,243 B (their crops stand on the two sheets). Kept by the lead's D: row 353's stills, crops, strip and clip; the lab patches.
Free disk 1785729024 B.

## 5.139 The rod's body cell NOT carried (the lead's ruling of 1:49:51 AM MT); the give-back; my furthest row named, no draw (clock read 02:00:30 AM MT, Dec 11)
Machine a4bd1845. RULED by the lead: the rod's body cell not carried; the rod rests tonight as tree 37 stands and goes to Brandon so; no second turn. The lead's word to me: before a one-turn cell, read the place of everything it must cover.
GIVEN BACK on the lead's yes: /tmp/s110/seat/body1-e0..e3.png and body1.json, 15,517,243 B (gone; their crops stand on the two sheets of 5.138).
MY FURTHEST ROW AT REST, by my eye on my own sheet (rest-hour-ring-ipad01-iphone01-box200px-1x-3x.png, 5.121; held stills, which tree's build UNKNOWN to the commit; the small folder's cloud numbers of tree 37 read from its text, settings.ts 376): THE RING'S CLOUD, both layouts. The picture's is clear smoked glass in three or four round forms, a thick clear wall with a bright line that turns in at each fold, hard small lights; ours is one even pale pink plate with soft white upright smears and one thin even line round it: a sticker. The sun stands second (a lit orange lamp for a copper glass ball) and its ball is barred (D449); the tube rests; the moon's thickness is ruled.
THE ONE CELL I NAME (STATED, not drawn, not built; it goes on the lead's word only): the line at each fold. `src/world/small/settings.ts` line 376, `CLEAR_CLOUD.ring.line`, 0.5 as it stands, at 2, 4 and 6.5 (6.5 is the list cloud's own number in the same line); it is read at `src/world/small/index.ts` line 135 (the tube's inner line's amount in clearCloudDress). A lab knob, one lock turn, one page, iPad at rest, four frames, the 8 PM cloud in the same 200 px box at 1 to 1 and at 3 times beside iPad 01; iPhone only if iPad holds by my eye. A number of an option that stands: no new program expected (STATED).
EXPECTED RIGHT: a second bright line inside the outline that turns in at each fold, so the body reads as a wall round forms and no longer as one plate's edge. EXPECTED WRONG: the body inside stays flat pink with its white smears (those are the dress's pale masses, `shrink` and `billow`, not this number); no dark by the forms (the solid dress has no term by the face's normal inside the outline: the glass's, not mine); at about 75 px across the line may be hard, white and in stairs, or part the forms into rings (the fault written at `wide` 2.2 and `join` 0.4 on Dec 6); it goes against the Dec 6, 4:14 PM ruling's "the wall half as wide or less with the bright line at the very edge" if the line reads as a wide wall; iPhone's body is 95 in 100 vapour (`coverLight`) and stays a plate whatever the line.
UNKNOWN: which term draws the white smears (read from the text as the masses; not proven by a draw); the cloud as tree 37's build draws it today (the sheet's stills are held ones).
Free disk 1800404992 B.

## 5.140 THE RING'S CLOUD'S FOLD LINE, ONE lab cell (the lead's ruling of 2:00 AM MT), in no tree, no code in any commit (clock read 02:06:32 AM MT, Dec 11)
Machine a4bd1845. THE BUILD THAT DREW IT: tree 37 (939550c6) with one lab knob (the page's amount in place of `CLEAR_CLOUD.ring.line`, settings.ts 376, read at index.ts 135; the piece's key carries it; kept as /tmp/s110/rest/lab-cloudline-knob-on-939550c6.patch, 4,706 B; the worktree is as tree 37 again). Bytes, the one worktree /tmp/wt-join, one build each: tree 37 alone 1,834,371 as written, 603,402 as sent; with the knob 1,834,462 and 603,425. ONE lock turn (cloud-t1, 02:03:43 to 02:05:07 MT), one page, iPad at rest (frame 600, rain), four frames: 0.5 as it stands (hash 12d7c8c1fe, the page as it stands), 2 (4629c1554e), 4 (87333c49e0), 6.5 (5d2da8d2b1). Programs 100 and draw calls 138 in all four. Sheet: `lab-cloud-fold-line-ipad-8pm-cloud-box200px-1x-3x-tree37-939550c6.png` (ONE box of 200 px, x 774..974 y 814..1014, for the picture and every frame; 1 to 1 above, 3 times below); numbers `lab-cloud-fold-line-ipad-numbers.txt`; tools `lab-cloud-fold-line-sheet.py`, `lab-cloud-fold-line-turn.sh`; the turn's lines `lab-cloud-fold-line-turn-log.txt`.
THE READING FROM THE TEXT, said before the draw (2:03:19 AM): one draw, one text (nothing before or behind); the inner line stands on the hollow's edge, the lobes drawn in by 0.045 times 0.7 of the cloud's width (a tenth of that under the foot), joined at the folds over 0.045 of the width; the line's bell is 0.03 of a face's radius, under a px; it is added in the rim's measure, the rim at 30, the line at 0.5; the vapour begins at the line.
MY EYE, WRONG FIRST: THE CELL FAILS; it comes as A WIDE WHITE WALL, as feared, and I do not tune. (1) No second line is seen at any dose: the amount fills the band between the outline and the hollow, so the one thin edge grows into a white border three to four px thick, whiter at each dose, in stairs at 3 times. The cloud reads MORE as a sticker, with a cut-out's white edge. (2) Nothing turns in at a fold: the border runs round the outline at one width, thinner under the foot. (3) The inside is as it stood: the flat pale pink plate with its soft white smears. (4) At 4 and 6.5 a pale haze stands round the cloud (the frame's glow answers the white). (5) Beside the picture at 1 to 1 the gap is of another kind than a line: the picture's cloud is a grey smoked body DARKER than the pale dusk behind it, its edge mostly a DARK line with small lights, in three plain round lobes with five drops; ours is a pale body BRIGHTER than a dark ground, edged white, flatter in its lobes, three drops. RIGHT: nothing I can name; iPad does not hold, iPhone not drawn.
MEASURED (numpy over the PNGs): an upright cut down through the big lobe's top, luma a px (mean of 3 columns), y 866 to 895, the picture at x 865, ours at x 869:
picture: 161 157 154 152 150 147 143 139 141 147 129 95 82 103 122 112 97 115 125 118 114 113 129 126 127 123 118 118 118 115
0.5:  68 69 71 72 82 85 93 110 152 224 163 169 127 97 106 111 117 125 135 144 152 157 162 165 168 172 174 176 177 175
2:    71 72 75 75 85 88 96 112 154 226 195 219 175 105 108 113 119 127 137 145 153 158 163 165 169 172 175 177 177 175
4:    76 77 80 81 90 93 101 116 157 229 213 236 199 113 113 117 123 130 139 147 154 159 164 166 170 173 175 177 178 176
6.5:  81 83 85 87 96 99 107 121 160 232 222 244 214 123 118 122 127 133 142 150 156 161 165 168 171 174 176 178 178 177
So: ours has a white edge of one px at 224 with a band of 163, 169, 127 under it; the doses lift the band to 195 219 175, 213 236 199, 222 244 214 (a white edge four px thick) and the body not at all (under 3 levels from the sixth px in). The picture on its cut has NO bright line there: the sky 139 to 161, a lip of 147, then a DARK wall of 95 and 82, then a body of 97 to 129, darker than its sky. Ours stands on a ground of 68 to 72 and its body is 150 to 177.
Px in the box of luma 200 or more / 170 or more: the picture 1,260 / 2,811; 0.5: 1,288 / 2,729; 2: 1,512 / 3,005; 4: 1,654 / 3,064; 6.5: 1,709 / 3,121 (the box holds the hour's white mark and letters too, the same in ours' four).
Px changed against the page as it stands (any channel by over 2): 2,011, 6,079, 10,259, all in the box; their span grows from x 820..926 y 857..929 to x 802..942 y 838..960 (the glow round the cloud at the higher doses); the mean luma change over them +11.7, +8.8, +8.7.
STATED: the fold line as the dress has it is not a line at this size: its bell is under a px, so what the amount buys is the band beside it, and the band is the wall. The picture's cloud on iPad is not edged in light at all on the cut; it is a dark-walled grey body on a pale ground. So the gap is the body's level against its ground and the wall's dark, not a line's amount: the rim at 30 and the pale vapour both stand the other way from the picture here. Whether the ground behind (68 to 72 where the picture's is 139 to 161) is the sky's, the stage's turn of the ring or the hour's place is not mine to say: UNKNOWN.
MY EARLIER WORD CORRECTED: at 2:00 I wrote the picture's cloud has "a thick clear wall with a bright line that turns in at each fold". On the cut the picture's wall at the lobe's top is dark with a lip of 147; the bright lines I saw are small lights on the lobes' sides, not one line round. My eye's word on the old sheet at 3 times was too quick.
UNKNOWN: the other numbers of the same line (`band`, `soft`, `wide`, `rim`) not drawn, by the ruling (no tuning); iPhone, Desktop; other hours' clouds; by night; motion. Tests: none run.
Could give back: /tmp/s110/seat/cloud1-c0, -c2, -c4, -c6.png and cloud1.json, 15,511,477 B (their crops stand on the sheet). Kept by the lead's D: row 353's stills, crops, strip and clip; the lab patches.
Free disk 1782788096 B.

## 5.141 THE RING'S CLOUD against its ground (the lead's ruling of 2:17 AM MT, D479): the paper, the read on the sky's lab h1c, and ONE lab cell, the vapour's own light; in no tree, no code in any commit (clock read 02:26:25 AM MT, Dec 11)
Machine a4bd1845. The fold line is CLOSED as failed (the lead: the fault in naming it was shared). The picture's cut is the mark: sky 139 to 161, lip 147, dark wall 95 and 82, body 97 to 129.
1 THE PAPER (by reading, tree 37 939550c6; sent 2:20:52 AM). (a) THE BODY'S LEVEL: the glass's formula (src/world/glass/shaders.ts 307 to 320, the world's): body = what is behind times (1 - am) + the vapour's light times am times `bright`, am = `cover` times the depth's share; the vapour's light is light()'s zenith, horizon and sea by `fill` plus its sun by `sun`. MINE (src/world/small/settings.ts 376, CLEAR_CLOUD.ring, laid at src/world/small/index.ts 135): cover 0.52, bright 7.6, fill 0.15 1.6 0.1 (the horizon's light carries the body: the pink), sun 0.5, billow 3, shade 0.8, thinBright 0.3, shrink 0.78, absorb 0 0 0.3, blur 0.1. The family's (src/world/family/settings.ts 930, index.ts 75): the masses, depthAcross, noise, rimSoft. The world's and the sky's: light() at that seat. The Dec 6 ruling (4:14 PM, written at settings.ts 375) set the body's middle "inside 10 levels a channel of the picture's" by "medians of one box inside the body" (155 136 138); which box: UNKNOWN. (b) THE RIM: MINE, the same line: rim 30, rimThin 4, tint 1.9 1.35 1.2, far 1.25 1.05 1.02 at 0.85, and the closed line, band, soft, wide, join; the family's rim 50 and facing (settings.ts 946, 967) under mine; the line's formula the world's (shaders.ts 451); the glow the pipeline's (pipeline.ts 695). No number of mine makes a DARK wall. (c) BEHIND THE CLOUD: the sky and sea (the sky's seat; read by the glass as the picture behind, the world's); the ring's tube and core (MINE, index.ts 1013, 1020); the hour's place and the ring's turn (the stage's; index.ts 995 reads them); no disc of mine.
2 THE READ, no change of mine. ONE lock turn (sky-t1, 02:21:34 to 02:22:17 MT), one page, one frame (hash c8379156ec): tree 37 + the sky's SKY-h1c-lab.patch.txt unchanged (11,961 B, sha256 b241f4a683bf058d; no newer base of the sky's at hand); 1,835,381 written, 603,705 sent; the patch is out again. Sheet `lab-cloud-seat-on-sky-h1c-read-ipad-8pm-box200px-1x-3x-tree37-939550c6.png`, numbers, tool, turn and its lines beside it (`lab-cloud-seat-on-sky-h1c-read-*`).
MY EYE: h1c changes almost nothing at this seat: the dark slate strip at the box's top comes a little paler and bluer; the mauve band, the red band, the sea and the cloud stand as they stood. The picture's ground is one even pale mauve down to the sea; ours is four bands.
MEASURED: a column of ground left of the clouds (x 786 to 794, luma each 8 px, y 820 to 1010): the picture 127 111 105 113 126 127 112 106 118 119 113 106 107 105 97 84 75 75 74 73 72 73 73 75; tree 37 49 50 52 55 58 62 91 93 96 98 100 101 100 98 77 60 48 49 52 51 51 55 60 59; on h1c 72 71 70 70 68 67 91 93 96 98 100 101 101 98 77 60 52 53 54 53 53 57 62 61. Above y 868 h1c gives +5 to +23 of a gap of 53 to 78; in the band (y 868 to 930; gap 12 to 25) nothing; the sea (gap 14 to 27) +2 to +4. The upright cut's first eight px: tree 37 68 69 71 72 82 85 93 110; h1c 75 75 75 75 83 85 94 111; from the edge on the same within 3. Ground boxes (12 px, luma): left at the lobe top's level the picture 115, ours 89; left at the body's middle 112, 100; left at the foot 99, 83; right at the lobe top's level 124, 72; right at the body's middle 133, 86; above 121, 81 (h1c 82); under the drops 87, 60 (h1c 63). THE BODY: a 16 px box at its middle: the picture 95 88 101 (90), ours 164 148 157 (152); a 12 px box on the upper left lobe: the picture 130 121 133 (123), ours 161 133 129 (138).
STATED: of the dark ground at this seat the sky's lab h1c carries a tenth to a third above the dusk band and none in it. The body's gap is its own: the picture's body is 8 over its ground on the lobe and about 25 under it in the middle; ours 50 to 70 over.
3 THE ONE CELL, drawn without waiting by the ruling (one number on one line of my own file): `CLEAR_CLOUD.ring.bright` (settings.ts 376; read at index.ts 135; the glass's uMilk.w, dress.ts 422; it scales the vapour's light alone, shaders.ts 320). Tree 37 + one lab knob (kept as /tmp/s110/rest/lab-cloudbright-knob-on-939550c6.patch, 4,723 B; the worktree is as tree 37 again); 1,834,464 written, 603,428 sent (tree 37 alone 1,834,371 and 603,402). ONE lock turn (bright-t1, 02:24:07 to 02:25:34 MT), one page, iPad at rest, four frames: 7.6 as it stands (12d7c8c1fe), 5 (4facb5b23a), 3 (2033505575), 1.5 (f6bda44ab9). Programs 100, draw calls 138 in all four. Sheet `lab-cloud-body-bright-ipad-8pm-cloud-box200px-1x-3x-tree37-939550c6.png` (the build named on it; one box for all), numbers, tool, turn and its lines beside it (`lab-cloud-body-bright-*`).
MY EYE, WRONG FIRST: NOT the picture's cloud at any dose, and I stop. (1) As the body falls to its ground the cloud turns into A WHITE WIRE OUTLINE with little inside: at 1.5 the edge at 224 is all that is seen at 1 to 1, a drawn line round a faint stain. The picture's reads the other way: a body, with an edge that is mostly dark. (2) The body never goes UNDER its ground: no dark smoky middle. (3) The smears stay at every dose, as two or three paler blobs with a trough between, where the picture has pale sides and one dark middle. (4) The colour stays a pink brown (121 98 107 at 1.5) where the picture's middle is a grey mauve (95 88 101). (5) The lobes are flatter and the cloud smaller than the picture's (about 85 px against about 100, read off the level rows; not cut to the px). RIGHT, some, by my eye: at 3 and 1.5 it no longer reads as a pale plate stuck on the picture; it reads as clear glass before its ground, and the white smears lose most of their weight. The tube behind did not come plainer (I had feared it).
MEASURED: the body's middle box / the lobe's box / the ground boxes (left top, left middle, right middle), luma: the picture 90 / 123 / 115, 112, 133; 7.6: 152 / 138 / 89, 100, 86; 5: 136 / 126; 3: 120 / 114; 1.5: 103 / 100 (the ground the same in all four). The middle's colour: 164 148 157; 151 132 142; 136 116 125; 121 98 107 (the picture 95 88 101). The upright cut from the edge inward (the first 13 px the same in all four within 2: edge 224, band 162 169 126): 7.6: 97 106 111 117 125 135 144 152 157 162 165 168 172 174 176 177 175; 5: 92 98 102 107 113 122 129 136 141 146 149 152 155 158 160 161 159; 3: 88 91 93 97 102 108 115 120 124 128 130 134 137 139 140 141 139; 1.5: 84 85 86 88 91 95 99 102 105 109 110 113 114 116 118 118 117; the picture after its wall: 103 122 112 97 115 125 118 114 113 129 126 127 123 118 118 118 115. A level row through the body, every 4th px (in the numbers file): at 1.5 ours runs 117 108 117 124 126 114 102 96 97 118 125 99; the picture 166 164 158 161 143 125 105 94 93 85 85 84 84 96 114 127 133 149. Px changed against the page as it stands: 2,982, 3,157, 3,235, all in the box, within x 832..916, y 878..932 (the body alone; nothing outside moved).
STATED: `bright` moves the body to its ground and no further; by the formula the floor at nought is what is behind less at most 52 in 100, and what is behind ours is 12 to 52 levels darker than the picture's ground. With the body down, what is left wrong is the edge (white at 224 where the picture's is dark with a lip of 147), the masses' order (blobs, not a dark middle) and the colour. Every dose stands against the Dec 6 ruling's bar (the middle within 10 of 155 136 138); the picture's own middle box today reads 95 88 101, so that bar was a pale lobe's.
UNKNOWN: iPhone (its body is 95 in 100 vapour, another number), Desktop, other hours' clouds, by night, motion; the rim's amount with the body down (not drawn: a second number); which box Dec 6 used. Tests: none run.
Could give back, held by the lead's word of 2:17 until it has looked: /tmp/s110/seat/cloud1-c0, -c2, -c4, -c6.png and cloud1.json, 15,511,477 B; skyc1-s0.png and skyc1.json, 3,887,540 B; cb1-v0, -v5, -v3, -v1.png and cb1.json, 15,509,857 B. Kept by the lead's D: row 353's stills, crops, strip and clip; the lab patches.
Free disk 1757605888 B.

## 5.142 THE RING'S CLOUD, TWO lab cells (the lead's ruling of 2:28 AM MT, 2 and 3): the rim alone with the body at 3; the cover alone with bright 1.5; in no tree, no code in any commit (clock read 02:42:20 AM MT, Dec 11)
The ruling: the Dec 6 bar (155 136 138) WITHDRAWN as a bar for the body's middle; the marks are the picture's ORDER against its own ground (the middle about 0.8 of the ground beside it, the lobe about 1.05, the wall darker than the ground, a thin lip about 1.3). Two cells, one lock turn each, the same box, cut and ground boxes; stop after the second; no joint cell before the lead has looked at the three sheets; iPhone, Desktop and the other hours not drawn; nothing given back.
Said before the draw (mail of 2:35:35 AM MT), both with the middles reckoned from the formula and the expected wrongs. Tree 37 (939550c6) + one lab knob (CLEAR_CLOUD.ring's `bright`, `rim` and `cover` from the page; kept as /tmp/s110/rest/lab-cloud3-knob-on-939550c6.patch, 4,901 B; the worktree is as tree 37 again and its build re-made): 1,834,492 written, 603,455 sent (tree 37 alone, one worktree, built again after: 1,834,371 and 603,402). Programs 100, draw calls 138 in every frame.
MY SLIPS, two, both a turn lost: (a) the first rim turn (rim-t1, 02:35:59 to 02:37:38 MT) drew the build that stood, tree 37's, since I had not built the knob before it: five frames, all the page as it stands (12d7c8c1fe). The check frame caught it. Built, drawn again (rim-t2). (b) the first cover turn (cov-t1) was cut after 10 s by my own hand's fault (I started it behind a command that ended); no frame drawn, nothing left running. Drawn again (cov-t2). So four lock turns were taken where two were ruled.
1 THE RIM ALONE (`rim`, settings.ts 376; the glass's uBodyRead.z, dress.ts 396), `bright` 3. Turn rim-t2, 02:37:55 to 02:39:33 MT, one page, iPad at rest, five frames: 30 as it stands (2033505575, the same page as the last cell's frame at 3: the check holds), 15 (44ef59804a), 6 (6d051dbf33), 2 (48ece7c89b), 0 (2fb6e4d747). Sheet `lab-cloud-rim-alone-bright3-ipad-8pm-cloud-box200px-1x-3x-tree37-939550c6.png`.
MY EYE, WRONG FIRST: not the picture's cloud at any dose. (1) NO DARK WALL comes at any dose: the outline goes from a white wire to a thinner warm peach line, and it never goes: at 0 a pale line still runs all round. (2) Inside the line the body is the same pale pink brown with four or five paler blobs in two rows, like blurred teeth; the picture has pale lobes and ONE dark middle. (3) With the line down the cloud reads flatter still: a peach drop of glass with a thread round it, nothing of the picture's thick dark-edged glass. (4) Three drops apart under it where the picture has four or five close together (not this cell's). RIGHT, a little: at 6 the wire no longer leads the eye, and the cloud sits in the page more quietly than at 30; at 2 and 0 nothing more is won by my eye. The outline was NOT lost against the ground, which I had feared.
MEASURED: the upright cut (luma a px, y 866..895 at x 869), the three px about the edge and the two after: 30: 151 224 162, 169 126; 15: 136 205 151, 168 124; 6: 114 177 139, 169 123; 2: 105 150 124, 169 123; 0: 98 125 123, 169 123. The tube's own line (169) does not move. After it the body the same in all five within 2 (88 91 93 97 102 108 115 120 124 128 130 134 137 139 140 141 139). The ground above the edge falls with the rim: 68 69 71 72 at 30; 64 65 67 68 at 15; 62 63 65 66 at 0 (the line's glow reaches outside the outline: px changed span x 815..926, y 853..953 at 0, wider than the cloud). The middle box / the lobe box / the ground boxes: 30: 120 / 114 / 89, 100, 86; 15: 120 / 112 / 88; 6: 119 / 111; 2: 119 / 111; 0: 119 / 110. THE ORDER (over the first ground box): the picture middle 0.78, lobe 1.07; ours 1.36 and 1.29 at 30, 1.35 and 1.25 at 0. Px over 180 in the cloud's own box (x 826..922, y 866..940): 363, 270, 192, 150, 131; over 150: 875, 789, 671, 598, 560; the brightest 249, 243, 234, 228, 222. Px changed against this turn's first frame: 2,378, 3,944, 4,367, 4,488.
MY GUESS BEFORE THE DRAW against it: the middle unchanged (said about 120; came 120 to 119: held). The edge: said 190 to 210 at 15 (came 205: held), 140 to 165 at 6 (came 177: too low), 105 to 125 at 2 (came 150: too low), 70 to 100 at 0 (came 125: too low; a line of 123 to 169 stands there that is not the rim's).
STATED: the rim's amount thins and warms the outline and darkens nothing. The pale line that is left at 0 is the tube's (my `line` 0.5 and `band` 0.25 over the family's tube). Just inside it the body reads 82 to 93, under the body's middle but OVER the ground outside it (62 to 72): the picture's wall (82 to 95) stands far UNDER its ground (139 to 161). No number of mine on this line makes the edge darker than what is outside it.
2 THE COVER ALONE (`cover`, settings.ts 376; the glass's uMilkLook.x, dress.ts 423), `bright` 1.5, the rim at 30. Turn cov-t2, 02:39:57 to 02:41:22 MT, one page, iPad at rest, four frames: 0.52 as it stands (f6bda44ab9, the same page as the last cell's frame at 1.5: the check holds), 0.7 (aed4c9430a), 0.85 (bb88dc64b2), 1.0 (8acbb731e3). Sheet `lab-cloud-cover-alone-bright1p5-ipad-8pm-cloud-box200px-1x-3x-tree37-939550c6.png`.
MY EYE, WRONG FIRST: it goes the WRONG WAY. (1) With more cover the body comes PALER, not darker: the pale blobs come back plainer at each dose, toward the plate stuck on the page that the last cell had taken down. (2) No dark middle; no middle under its ground. (3) The white wire is as it was. (4) The pink brown stays. None of the three wrongs named in the ruling came (the cloud gone into its ground; a dark flat blot in a white wire; the tube behind lost): I cannot see the tube through the body in any of the four frames, so nothing of it was there to lose. RIGHT: nothing by my eye.
MEASURED: the middle box / the lobe box, luma: 0.52: 103 / 100; 0.7: 107 / 105; 0.85: 111 / 109; 1.0: 114 / 112 (the ground 89, 100, 86 in all four). THE ORDER: middle over ground 1.16, 1.21, 1.25, 1.29; lobe 1.13, 1.19, 1.23, 1.27 (the picture 0.78 and 1.07). The middle's colour: 121 98 107; 124 102 112; 127 106 116; 130 110 120. The upright cut: the edge and band the same in all four (224, 162 169 125); the body's deepest px 118, 126, 132, 136. Px changed against this turn's first frame: 2,111, 2,484, 2,645, all within x 836..911, y 879..929; mean luma change +5.4, +8.4, +11.1.
MY RECKONING BEFORE THE DRAW WAS WRONG IN ITS SIGN: I said 93 to 103 at 0.7, 85 to 102 at 0.85, 77 to 102 at 1.0; it came 107, 111, 114. The fault: I took what is behind the middle at 104 to 131; the four cover frames put it at about 89 to 91, the ground itself, and the vapour's own light at `bright` 1 at about twice that. (I did say the likelier fault was that little moves, and that the blobs may come plainer; I did not say it would rise.)
STATED, from the two cells' eight measured middles (display levels taken once as straight and once through a 2.2 curve; the tone curve not read): the vapour's light and what it hides balance at `bright` about 0.45; over that, more cover makes the middle PALER; only under it does cover darken. At `bright` 0 and `cover` 1.0 the middle is reckoned at 74 to 81, 0.83 to 0.9 of its ground (the picture 0.78): a vapour with no light of its own, a grey shade. So the ruling's sentence (only the cover can take the middle under what is behind) holds only with `bright` under about 0.45, and that is a joint cell of two numbers: not drawn, it waits on the lead's look at the three sheets.
UNKNOWN: the joint cell (`bright` under 0.45 with `cover` up) and the rim with it; whether a middle that dark keeps any of the picture's pale lobes (the lobes are thinner, so they would darken less: STATED, not drawn); iPhone, Desktop, other hours, by night, motion. Tests: none run.
Could give back, held by the lead's word until it has looked: /tmp/s110/seat/rim1-r30, -r15, -r6, -r2, -r0.png and rim1.json, 19,380,180 B; cov1-c52, -c70, -c85, -c100.png and cov1.json, 15,504,097 B; and as before cloud1-* 15,511,477 B, skyc1-* 3,887,540 B, cb1-* 15,509,857 B. Kept by the lead's D: row 353's stills, crops, strip and clip; the lab patches.
Free disk 1719402496 B.

## 5.143 The lead's word of 8:16 AM MT (the hold lifted; Brandon, 7:58 AM MT: "Yeah please work until finished"): the list's stamp for the frame; and my pick carried as LAB ONLY: the ring's cloud's JOINT cell and its MASSES; in no tree, no code in any commit (clock read 08:27:08 AM MT, Dec 11)
1 THE STAMP (the ruling: the list's line follows the file). The red on the frame's lab gate (lab340pdcut adf42e78, tests/stand-ins.test.ts, "hour-ring was relabelled without a change"): parts/PARTS.json holds 572ee24b… (tree 37's src/world/small/index.ts) where the file on that lab is cb847bb21f33cdbe4c36b0286607faeda0a55483569415e2d9341b244a896e00 (changed there by b5a1d6b4 and db9226e2, the stage carrying my patches). TWO rows hold that hash, not one: line 265 (hour-ring) and line 289 (icon-codes-not-made); with 265 alone the test goes red again at the second. Sent to the frame's seat (LOW, 8:21 AM MT) as ONE commit on adf42e78 in a `git format-patch` file (12,545 B, sha256 66fe1a9e5a55605f): parts/PARTS.json alone, the two lines; to the byte what `node parts/restamp.mjs hour-ring icon-codes-not-made` writes there. MEASURED from the lab's own objects (no worktree; the test NOT run by me): of every row that is not a stand-in on adf42e78 these two are the only ones that differ from their file; the patch applies clean. The commit is on no branch of mine and not pushed: parts/ is not my ground.
2 THE JOINT CELL (`bright`, `cover`, `rim` of CLEAR_CLOUD.ring together; settings.ts 376; index.ts 135). Said before the draw (8:20:59). Tree 37 (939550c6) + the lab knob, built BEFORE the turn (1,834,492 written, 603,455 sent). Turn joint-t1, 08:21:11 to 08:22:56 MT, one page, iPad at rest, five frames: the check (bright 1.5, cover 1.0, rim 30: 8acbb731e3, the last turn's page: holds); with cover 1.0 and rim 6: bright 0.45 (a382d6dd65), 0.2 (9d3a71f561), 0 (758eb87e93); bright 0 with cover 0.52, rim 6 (7dba115dc7). Programs 100, draw calls 138. Sheet `lab-cloud-joint-bright-cover-rim-ipad-8pm-cloud-box200px-1x-3x-tree37-939550c6.png`.
MY EYE, WRONG FIRST: not the picture's cloud. (1) A brown smoked glass, dark all over: the lobes as dark as the middle, where the picture's lobes are pale. (2) Where the pale teeth stood, four dark blotches (at 0) or faint pale teeth in brown (0.45, 0.2): not one middle. (3) Maroon (86 59 68 at 0) where the picture's middle is a grey mauve (95 88 101). (4) No thick wall; a fine peach line. RIGHT: for the first time the middle stands UNDER its ground, and at 1 to 1 a dark body in a fine pale line is nearer the picture's order at the middle than any cell before.
MEASURED: middle box / lobe box (luma), each over the first ground box (88): 0.45: 84 / 87, 0.95 / 0.99; 0.2: 74 / 80, 0.84 / 0.91; 0, cover 1.0: 65 / 73, 0.74 / 0.83; 0, cover 0.52: 75 / 75, 0.85 / 0.85; the picture 90 / 123 over 115: 0.78 / 1.07. The upright cut after the tube's line: 0.45: 77 76 76 78 80 82 84 86 88 90 91 92 93 94 94 95 93; 0: 74 71 71 71 70 70 69 67 65 65 64 63 61 59 57 56 55. The edge as the rim cell's at 6 (177, 139, the tube's line 169).
MY RECKONING against it: said 88 to 91, 81 to 86, 74 to 81, 82 to 86; came 84, 74, 65, 75: too high by 5 to 9 at every dose (the vapour hides more than I reckoned; the balance stands over 0.45).
3 THE MASSES (`shrink`, and `thinBright`; the same line), at bright 0.1, cover 1.0, rim 6. Said before the draw (8:24:25), with the masses' places read from the text (seven masses at the family's lobes drawn in by 0.78, soft radius 0.62 of the lobe's times my `shrink`, their middles about 0.14 of the width apart). The knob built before the turn (kept as /tmp/s110/rest/lab-cloud5-knob-on-939550c6.patch, 5,298 B; 1,834,605 written, 603,484 sent; the worktree is as tree 37 again and its build re-made: 1,834,371 and 603,402). Turn mass-t1, 08:24:42 to 08:26:22 MT, one page, five frames: shrink 0.78 as it stands (fb92679b74), 1.0 (54c597f9b3), 1.25 (c43c590289), 1.6 (7a118afd1d); 1.25 with thinBright 4 (6058c4ce01). Programs 100, draw calls 138. Sheet `lab-cloud-masses-shrink-ipad-8pm-cloud-box200px-1x-3x-tree37-939550c6.png`.
MY EYE, WRONG FIRST: not the picture's cloud. (1) TOBACCO GLASS: brown and tan where the picture is silver grey and mauve with white lights; at 1 to 1 a heavy dark storm cloud where the picture's is clear glass. (2) The dark heart sits right of the middle and low, and the right lobes are dark; the picture's dark is in the middle with pale lobes on both sides. (3) At 1.6 the dark runs to the line on the right: the flat blot. (4) No thick wall, no white glints on the lobes. (5) Smaller and flatter than the picture's, as before. RIGHT, and it is the first of its kind: from 1.25 the blotches run into ONE smoky heart, and with thinBright 4 the left lobes stand pale beside it: pale side, dark heart, the picture's order, on the left half. The tube's line did not part into rings or move at the cut (I had feared it).
MEASURED: middle / lobe (luma), each over the ground (88): 0.78: 70 / 76, 0.80 / 0.86; 1.0: 60 / 74, 0.68 / 0.84; 1.25: 52 / 71, 0.59 / 0.81; 1.6: 47 / 66, 0.54 / 0.75; 1.25 with thinBright 4: 63 / 90, 0.72 / 1.02 (the picture 0.78 / 1.07). The middle's colour: 90 65 74; 76 55 63; 67 48 51; 63 44 41; with thinBright 4: 80 59 61; the lobe's there 112 85 84 (the picture's lobe 130 121 133). The level row through the body at 1.25 with thinBright 4: 113 90 85 83 76 77 60 58 64 65 56 53 61 66 73 76; the picture's: 164 158 161 143 125 105 94 93 85 85 84 84 96 114 127 133 149: ours falls from the left and does not rise again on the right. The first 13 px of the upright cut the same in all five (the line stands). Px changed against this turn's first frame: 2,948, 3,481, 3,675, 3,410, all inside the body.
STATED: with four numbers of line 376 moved together (bright 0.1, cover 1.0, rim 6, shrink 1.25, thinBright 4) the two marks of ORDER come within 0.06 of the picture's on the left half (0.72 and 1.02 against 0.78 and 1.07). What that does not mend: the colour (the vapour's light and what is seen through are both the dusk's red brown; the picture's body is grey), the right half, the wall, the glints, the size. It is a lab reading on ONE cloud at ONE hour on iPad: the same line dresses every cloud of the ring by day and night, and iPhone's body is another number (`coverLight`).
UNKNOWN: every other hour's cloud, by night, iPhone, Desktop, the entrance, motion; whether the dark heart can be brought to the middle by my numbers (the masses' places are the family's lobes). Tests: none run.
Could give back, held: /tmp/s110/seat/jn1-* 19,376,425 B; ms1-* 19,376,986 B; rim1-* 19,380,180 B; cov1-* 15,504,097 B; cloud1-* 15,511,477 B; skyc1-* 3,887,540 B; cb1-* 15,509,857 B (108,546,562 B in all; every crop stands on a sheet). Kept by the lead's D: row 353's stills, crops, strip and clip; the lab patches.
Free disk 1674047488 B.

## 5.144 The masses' turn beside approved iPad 01 at 1 to 1 and 4 times (the lead's word of 8:26:54 AM MT: the `shrink` row GO as named, then this sheet, wrong first, and stop for its look); row 353 read from the kit (clock read 08:30:35 AM MT, Dec 11)
The lead's word crossed my report of 8:27:53: the turn it rules was drawn at 8:24:42 (record 5.143, 3). No draw here: the sheet is from that turn's held stills. `lab-cloud-masses-shrink-ipad-8pm-cloud-box200px-1x-4x-tree37-939550c6.png` (tool `lab-cloud-masses-shrink-sheet-4x.py`): the one box (x 774..974, y 814..1014) for the picture and the five frames, each cell 1 to 1 at the left and 4 times at the right; the build named on it.
MY EYE AT 1 TO 1 AND 4 TIMES, WRONG FIRST, and it corrects the weight of my own word in 5.143: the picture's is a PALE cloud with a dark heart; every frame of this cell is a DARK cloud. (1) At 1 to 1 the picture's cloud is a pale silver body, lighter than its ground at every lobe, with a small smoky heart low in the middle; ours at every dose is a brown body darker than its ground, in a peach thread. By lightness alone the cell stands FURTHER from the picture than tree 37 does. (2) The two marks of order I gave (0.72 and 1.02 against 0.78 and 1.07) flatter it: the lobe box sits on the picture's dullest lobe; the picture's level row through its left lobes reads 145 to 166 over a ground of 124 to 130 (1.2 to 1.3), ours 76 to 113 over 96. (3) The picture's heart is small, about a quarter of the body's width, grey, low in the middle; ours is half the body, brown black, right of the middle. (4) The picture's wall is thick glass, a dark line with a bright one inside it and white glints on the lobes; ours a thin even line. (5) Brown and tan against silver, grey and mauve. (6) Smaller and flatter. RIGHT: only that a heart now exists, and that at 1.25 it is one mass and not teeth.
STATED: one vapour with one light cannot be both: where it is thick it is either the palest place (its light over the balance) or the darkest (under it). The picture's cloud is pale where its lobes are full AND dark at its heart: that wants the lobes' vapour lit as today's and a heart of its own that takes light away. On my line the only term that takes light away without the vapour is `absorb`; whether it can stand at the heart alone is not read yet.
ROW 353, READ FROM THE KIT (no draw): kit/spec/MOTION.md line 1108: `form` is "How rigid glass arrives, in 2 beats ... Beat 1: vapour gathers out of the air into the object's outline. Beat 2: the glass clears from its core outward"; line 1132 (size to size): tablet to desktop "the rest and the ring leave by `unform`", wider to narrower the reverse. MEASURED on lab/markBase17 00496738 (record 5.135): an hour's whole form runs 12.86 film frames, 0.43 of a beat; its vapour 6.4 frames, 0.21 of a beat. The kit's 2 beats are 60 film frames: ours is a fifth of the kit's time. The time is the stage's (its timing cell B). The mist's form is mine: src/world/small/arrival.ts, `arrivalDress`, with ARRIVAL.clouded (settings.ts: one even mass three spans wide through the whole outline, depth 1.2, cover 0.9, bright 0.68) and the outline's mix (thinSpans 0.5) in eight steps (ARRIVAL.levels 8): so the mist is the body's whole outline filled flat, which is the "patch".
Free disk 1670144000 B.

## 5.145 ONE dark heart in the ring's cloud, lab only (the lead's ruling of 8:31:53 AM MT); the give-back; two slips (clock read 08:40:51 AM MT, Dec 11)
SLIPS, MINE: (1) my 8:31 line said "tree 37's light (bright 3)": READ, tree 37's `CLEAR_CLOUD.ring.bright` is 7.6 (settings.ts 376); 3 is the lead's dose of 2:28 AM. (2) I offered the 834 working frames of row 353's clip again from a stale list; they were given back on Dec 10 (5.13x, line 3259). (3) The numbers "145 to 166 over 124 to 130" of record 5.144 were read without keeping their place; the sheet of this record names its places and reads 122 to 164 over a ground of 118.
GIVEN BACK on the lead's word of 8:30 (4): the 28 cloud stills of /tmp/s110/seat/ (jn1, ms1, rim1, cov1, cloud1, skyc1, cb1): 108,536,943 B MEASURED; the seven readout files are kept. Free disk 1,669,197,824 to 1,777,852,416 B. The 4 times sheet of 5.144 can no longer be made again from its stills.
READ FROM THE TEXT (the lead's item 3): my dress can place masses of its own (`milk.lobes`, glass dress.ts 208; `clearCloudDress`, index.ts 135, writes them today as the family's times `shrink`). A mass cannot be the dark heart: every mass shares one light and one `bright` (shaders.ts 286 to 320). Two terms take light away: `absorbPerM` by the sight's path in the glass (shaders.ts 1394), no place of its own; `milk.tint` with `milk.heart` (the tornado's lit heart, shaders.ts 320, dress.ts 425), which scales the vapour's light by the nearness to the body's own middle: a dark heart is that word with numbers under nought, a lab's use of the world's word.
THE CELL: said before the draw (8:37:05). Tree 37 (939550c6) + one lab knob, built before the turn (kept as /tmp/s110/rest/lab-cloud11-knob-on-939550c6.patch, 6,633 B; 1,834,926 written, 603,591 sent; tree 37 alone 1,834,371 / 603,402; the worktree is as tree 37 again, its build NOT yet made again). Turn heart-t1, 08:37:27 to 08:39:06 MT, one page, iPad at rest, five frames at bright 3, cover 0.52, rim 6: k the check (6d051dbf33, the rim's turn's page: holds); ab the foil, absorb 1.4 a span; h50 and h75 the heart taking 0.5 and 0.75 of the vapour's light at the body's middle, half over 0.1 of the width; w75 0.75 over 0.16. Programs 100 (k, ab) and 101 (the three hearts: the tint's text is one more); calls 138; errors 0.
Sheet `lab-cloud-heart-bright3-rim6-ipad-8pm-cloud-box200px-1x-4x-tree37-939550c6.png` (tool `lab-cloud-heart-sheet.py`, numbers, turn script and log beside it): ONE box (x 774..974, y 814..1014), 1 to 1 and 4 times, the marks at fixed places of the page for the picture and every frame.
MY EYE AT 1 TO 1 AND 4 TIMES, WRONG FIRST: (1) the heart does not read. At 0.75 the middle is a faint greyer patch between the bars; nothing of the picture's smoky heart. (2) At bright 3 with rim 6 the body is a pale peach glass with FOUR DARK UPRIGHT BARS across it (the creases between the masses): the bars are the strongest thing in the body and the picture has none. (3) No thick wall, no glints, a thin even line. (4) Peach and brown for silver and grey mauve. (5) Smaller and flatter; the picture's heart is 0.08 of the width lower than the body's own middle, where this heart must stand. RIGHT: the body is pale again, lighter than its ground, as the picture's lobes are.
MEASURED (luma, share of the ground; P the picture's heart's place 873, 924; M our body's middle 875, 906; the left lobes' row y 909 to 911, x 826 to 850; the ground y 905 to 915, x 796 to 812): the picture P 0.77, M 0.79, row 1.28 (122 to 164), ground 118. k: P 1.09, M 1.20, row 1.31, ground 99. ab: 0.89, 0.95, 1.16. h50: 1.07, 1.07, 1.30. h75: 1.05, 0.99, 1.30. w75: 1.02, 0.95, 1.28. Our row's high end (175) is the outline's line, which the row crosses because our cloud is narrower: the 1.3 flatters us. MY RECKONING WAS WRONG AGAIN: 0.75 said for h75, 0.99 read: less of the middle is the vapour's light than I took; what is behind (the tube's line) comes through the cover of 0.52, so a heart of the vapour's light alone cannot go under about 0.9.
STATED: for the heart to reach 0.77 it must also HIDE what is behind (more cover at the heart), which is a mass of its own that is unlit: the glass's `milk.unlit` is that word (a first mass that only covers), with the tint's heart. And the bars want the creases out (`billow` 3, `shade` 0.8 on my line). Neither is drawn.
Free disk 1756061696 B.

## 5.146 Row 353, my half: the hour's mist soft and see-through, a held stage (the lead's ruling of 8:29 AM MT, 5); the stage's two asks read (clock read 08:48:25 AM MT, Dec 11)
READ FROM THE TEXT: on lab/markBase17 (00496738) a forming hour comes by way B (on by the lab's `__labRoad`, which the stage sets): its mist is cell 3, each standing body drawn once more 0.03 of the box larger wearing the world's `arrival` cover (index.ts 788 to 803; `mistDress`, 1043; RING_FORM, settings.ts 934: cover 1, soft 0.2, eat 0.1, lumps 5). The cover is whole across the body and soft only on the rim's roll: the stage's "matte white lump". arrival.ts's even vapour (ARRIVAL.clouded) is tree 37's road, not this base's; my note of it in 5.144 named the wrong road for this row.
BUILT (lab, in no tree, no commit): 00496738 + the stage's cell "ii at 3 beats" (cell-ii-three-over-markBase17-00496738.patch, 64,107 B, sha256 8f73106c087352ca, checked; laid in /tmp/wt-join only) + one lab name of mine in `mistDress`, `radius` (the glass's own `radiusM`: the cover falls from the piece's own middle to nothing at that length, in half widths of the hour). tsc clean. 1,881,776 written, 620,267 sent (a lab's; over the bar of 614,400 by 5,867).
THE TURN, said before the draw (8:44:31): mist-t1, 08:44:50 to 08:46:32 MT, one page, iPad, rain, at rest, the mark off, all twelve hours held at glass 0, vapour 1. Programs 112, calls 215, errors 0 in all five. k 37fc3ebf62 (as it stands), c6 e3aaa9693d (cover 0.6), r10 0dade36dd9 (cover 0.6, radius 1.0, soft 0.6), r13 60091e4960 (cover 0.75, radius 1.3, soft 0.6), l10 07334bbc53 (r10 with lumps 3, eat 0.25).
Sheets: `lab-353-soft-mist-held-…-three-hours-1x-4x.png` (three hours, the same boxes of the page in every frame, 1 to 1 and 4 times) and `…-ring-1x-k-and-r13.png` (the ring's box at 1 to 1). No approved picture shows an hour forming: nothing stands beside them.
MY EYE AT 1 TO 1 AND 4 TIMES, WRONG FIRST: (1) in every soft frame the tube's lines and the ticks run SHARP THROUGH the mist: way B's whole cover was made to hide them, a see-through mist bares them. It reads as a breath behind a glass rod. (2) r10 and l10 are too faint at 1 to 1: a smudge. (3) l10's lumps do not show. (4) c6 is see-through but still a flat patch with a cut outline, as said. (5) All twelve hours here are the same cloud; the sun's, the moon's and the drops' mists are not seen (rain by day: UNKNOWN for the other kinds, for dusk and night). (6) A held stage, not the motion: whether it reads as gathering is UNKNOWN until the clip. RIGHT: k is the lump the stage named, a matte grey white body with a cut edge. r13 is a soft pale breath in the cloud's own shape, thickest at its heart, thinnest at its edge, no outline, the sea seen through it. MY PICK of the five: r13.
THE STAGE'S TWO ASKS (its paper of 8:45:52, way T), READ: (a) an hour and its mist are drawn where the stage's object stands each frame (`hour.at.position`, index.ts 1151 to 1157), so off its seat: yes, with no line of mine. A size handed each frame: the hour's own size goes into its dress's key (a mesh and a dress a size), so a ball that swells must be handed as a value (as the mist's own size is today, RING_FORM.grow, a scale of the draw), one line of mine, not built. (b) One part reads the seat's angle: a clear night's body (the moon alone, the stars) stands outside the tube's line by `RING.nightOut`, a table read at the NEAREST HOUR of the clock face (index.ts 977 to 980, 1153): in flight it would step at each half seat. Nothing else of an hour's dress reads its seat; the lean is by the eye's place, the mist's lit side by the key's way.
Free disk 1729527808 B.

## 5.147 Row 353, my half: the handover, the body out of the heart of the breath, the breath gathering: three held ladders (clock read 09:01:03 AM MT, Dec 11)
All LAB, in no tree and no commit: lab/markBase17 00496738 + the stage's cell "ii at 3 beats" + lab names of mine in src/world/small/index.ts in /tmp/wt-join only (`radius`; the forming body's own numbers `__labBody`: spread, radius, cover, soft, inside; `from`). No file of the world's is touched: the terms are the glass's own (`arrival`'s `radiusM`, `spread`, `cover`, `grain`), handed by option. Built 1,882,119 written, 620,377 sent (a lab's; over the bar of 614,400 by 5,977). Each turn one page, five frames, iPad, rain, at rest, the mark off, all twelve hours held; programs 112, errors 0 in every frame; each said to the lead before its draw.
- mist-t2, 08:49:47 to 08:51:27, THE HANDOVER: b12 64fe144ec0, b25 96fe405b8c, s12 56ab555c81, s25 8215ddde18, s50 c3701e39d5 (calls 215; 191 at glass 1/2).
- mist-t3, 08:54:28 to 08:56:06, THE BODY FROM ITS MIDDLE: g12 9858b1ad07, g25 4c16939e96, g37 5c00870689, g50 f0319db6e1, g75 647413db88 (calls 215).
- mist-t4, 08:58:01 to 08:59:40, THE BREATH GATHERING and THE HOUR AT REST: v25 616a9e003c, v50 4862213b6f, v75 15a5bb6430, g87 454b6bd44d, rest 6f19379fab (calls 215; 191 at rest).
MY EYE, WRONG FIRST:
1. THE HANDOVER (sheet `…-handover-…`): the lump is NOT the mist. With the soft breath at glass 0, at glass 1/8 a matte grey cloud with a cut outline already stands inside it and at 1/4 it is whole, the base's own frame. READ: it is the BODY's own cover, whole inside its outline by glass 1/4 (RING_FORM.inside 4, index.ts 808; made Dec 9 to keep the tube's lines hidden). And it is far paler than the hour it becomes: the hour AT REST on this base in rain is a clear blue grey glass with a pale rim (frame `rest`), so the base goes breath, pale matte lump, blue grey glass.
2. THE BODY FROM ITS MIDDLE (sheet `…-body-from-its-middle-…`; mist r13 going over the whole of the glass, the body with no cover of its own, its glass clearing from its middle outward, the glass's `spread` 1 by 1.3 half widths). WRONG: the rim's bright line comes first (at 3/8 the top lobe's outline is a drawn line while the ends are still breath); the step from 1/4 to 3/8 is the largest on the sheet; the tube's two lines stand sharp inside the breath and inside the glass at every stage. RIGHT: no matte lump with a cut edge at any stage; glass 3/4 and 7/8 are, to my eye, the hour at rest (no step left at the end); the drops come with the cloud, not before it. The sheet's last cell was mislabelled "glass 1" on its first cut (it is the base's frame at glass 1/2); mended before it was sent.
3. THE BREATH GATHERING (sheet `…-whole-ladder-…`, ten stages; `from` 1.25: the mist draws in from 1.25 of its size as its cover comes, in place of growing from a point at full cover). WRONG: at vapour 1/4 there is next to nothing at 1 to 1; the breath is WHITE and the glass it becomes is BLUE GREY and darker, so the hour dims as it comes. RIGHT: 1/2, 3/4, 1 read as one breath thickening in place, in the cloud's own shape.
UNKNOWN: the other kinds (sun, moon, stars, drops alone), dusk and night, iPhone; and the motion itself, which only the clip shows.
NOT PASSED. Nothing here is a candidate. Next: the ONE clip, base beside cell.
Free disk 1665081344 B.

## 5.148 Row 353: THE ONE CLIP of the joint lab cell, base beside cell (the lead's ruling of 8:29 AM MT, 5) (clock read 09:14:04 AM MT, Dec 11)
LAB ONLY, no candidate, in no tree. CELL: lab/markBase17 00496738 + the stage's cell "ii at 3 beats" (its patch, sha256 8f73106c087352ca) + my half (my lab lines alone are kept as /tmp/s110/rest/lab-353-softmist-MY-LINES-over-stage-cell-ii-on-00496738.patch, 11,762 B, 19 changed lines, src/world/small/index.ts only): the mist cover 0.75, thinning from each piece's middle to nothing at 1.3 half widths, soft 0.6, gathering in from 1.25 of its size as its cover comes, going over the whole of the glass; the body with no cover of its own, its glass clearing from its middle outward (the glass's own `spread` 1 by 1.3 half widths). Built 1,882,119 written, 620,377 sent (a lab's). BASE: lab/markBase17 00496738, its frames 120 to 180 held from Dec 10 (the same page, box and road).
THE TURNS, said before the draw (9:01:43): clip-c1 09:02:02 to 09:04:04 (frames 120 to 138), c2 to 09:06:17 (to 157), c3 to 09:08:19 (to 176), c4 to 09:10:28 (to 195), c5 to 09:12:23 (to 212): five lock turns, one page each, 93 frames, one pane a frame, errors 0 in all 93. MEASURED: the cell's frame 120 is the base's (c4fc89e90b both), so the tube's part is one and the same; the cell's move ends at frame 210 (7 beats; no hour forming at 210, 211, 212), the base's at 180 (6 beats). The first seat's mist begins at frame 121, the last hour's glass is whole at 210. One seat (hour 5): mist 140 to 146 (6 frames), alone 146 to 149, glass 149 to 158.
THE CLIP: `lab-353-soft-mist-entrance-base-beside-cell-…-true-size-real-then-half.mp4`, 932 x 508, 60 a second, 642 frames, 10.70 s: frames 120 to 212 at real pace (each twice), then at half speed (each four times); the ring's 460 px box of the page, one px of the page one px of the clip (the box cuts the hours' words at its right edge: a named crop, the same in both panes). After frame 180 the base's pane stands at its frame 180 and says so. THE STRIP: every 6th frame at half size, base above cell. And the 5 PM seat, every film frame of its forming at 2 times.
MY EYE, frame by frame on the 5 PM seat and on the strip (I cannot play a clip; I read its frames), WRONG FIRST:
1. The breath at its full is a bright WHITE puff, the palest thing on the ring but the rain's glints, and the glass it becomes is blue grey and darker: the hour dims as it comes. The picture's hours are pale; this base's rain hours are not, which is the cloud's own open fault, not the mist's.
2. The turn from breath to glass is quick: at frame 152 a white breath, at 153 the rim's line and the drops, at 154 a blue glass: three frames carry the whole change (glass 0.32 to 0.53), and the rim's line leads it.
3. The tube's lines stand through the breath in every frame.
4. The two panes are not at one pace (2 beats and 3), so the eye compares looks, not frames. Three seats form at once: a breath, a half glass and a new glass stand side by side.
5. Rain by day only. The other kinds, dusk, night, iPhone: UNKNOWN.
RIGHT: in the cell no frame has a matte lump with a cut edge; the base has one at every seat (its frames 126 to 176). The breath comes over six frames in place, in the cloud's own shape, soft at its edge, and stands; the last frames join the hour at rest with no step my eye finds.
NOT PASSED. Nothing is a candidate. D442's split waits for the lead's word on this clip.
Free disk 1614512128 B.

## 5.149 Row 353, THE RIDE: the hour's place stays its seat, the drawer turns its drawn place by `values.behindDeg` (the lead's order of 9:48 AM MT) (clock read 09:54:18 AM MT, Dec 11)
A MEND to 5.148, said to the lead at 9:15: "the base has one at every seat (its frames 126 to 176)" was more than I saw: a matte lump at each forming seat in the strip's cells from 126 to 174, and at frames 150 and 152 at true size.
THE FAULT (the stage's, 9:39:56, and mine): index.ts 1117, 1118 read the ring's middle as the mean of the hours' places and its radius as the first hour's distance, so hours moved round the tube took the tube with them. My answer of 8:48 to the stage ("off its seat: yes, no line of mine") held for the hour and its mist, not for the tube: I had not read on to those lines.
READ, what of mine reads the hour's place (sent to the lead at 9:50 before a line was written): STAYS on the seat: the ring's middle and radius and all made from them (tube, ticks, glints, lit core, edge lines, the runner's light, the arc's start, the bead). FOLLOWS the ball: the hour's bodies and mist, its lift toward the eye, its lean to the sight, a clear night's step outside the tube's line (read smooth between the table's hours while off the seat). STAYS the seat's by my pick: the size in px (it stands in the dress's key; a riding hour wears one dress). The words are not mine (the UI reads the stage's object: the seat). My readout carries no place.
WRITTEN, LAB, in no tree, no commit, no test line changed: 19 changed lines in src/world/small/index.ts over 00496738 + the stage's cell ii. A ball behindDeg behind its seat is drawn at the seat's place turned about the ring's middle against the clock's way. None handed, 0, or the door's walk: the seat, bit for bit. A lab name (`__labBehind`) hands the same number from the page for a still.
Patches kept in /tmp/s110/rest (each checked to lay alone on the stage's state; the mist's then the ride's, or the other way, or the joint one, give the lab worktree's file byte for byte): the ride alone 9,208 B sha256 6dd46f58101d6ad3; the ride and the soft mist 20,209 B sha256 89f5937c8634ab38; the soft mist alone 11,762 B sha256 aa0ff795e27ffbb5. tsc clean; tests/small-ring.test.ts 6 passed, untouched. Built 1,882,501 written, 620,598 sent (a lab's).
THE CHECK, said before its draw: ride-t1, 09:51:26 to 09:52:53 MT, one page, four frames, errors 0. MEASURED: `rest` 6f19379fab, the hash it had before the patch (turn mist-t4). `r` (hours 3, 6, 9, 0 at 10, 45, 100, 200 degrees behind) 7077f05f3a; `rm` (the same as soft breaths) 25d29f36d0; `rg` (at glass 1/2) e22f28fca3. Between `rest` and `r`, outside 80 px of the four seats and the four turned places: NO pixel changed by over 2 levels; 216 by 2; 37,020 by 1 (cause UNKNOWN; my guess the bloom's reach, not proven). In the tube's band (40 px of the circle) outside those places: 0 over 2, 17 by 2, 5,449 by 1.
MY EYE (the ring at half size, the lower right arc at 1 to 1), WRONG FIRST: the riders stand upright as on a seat, not turned with the tube; two riders that the lab number put close pile one on the other; a riding breath is the same white puff as on the seat, paler than its hour. UNKNOWN: a clear night's rider (rain has none: the smooth read is not seen), iPhone, the motion. RIGHT: the tube, its ticks and its lines stand whole and unmoved; each turned hour stands on the tube at its turned place, on the side behind its seat by the clock's way.
A held check of a patch, not a cell. NOT PASSED. The stage lays it and redraws.
Free disk 1591742464 B.

## 5.150 Row 353, THE MIST CELL: the breath takes the glass's blue for white, the rim's line held back to come with the body (the lead's GO of 10:22 AM MT) (clock read 10:41:10 AM MT, Dec 11)
LAB ONLY, in no tree, no commit, no head: /tmp/wt-join = lab/markBase17 00496738 + the stage's cell "ii at 3 beats" + my soft mist + my ride + this cell's lab lines (12 changed lines over the ride's state, src/world/small/index.ts only; kept as /tmp/s110/rest/lab-353-MIST-CELL-my-lines-over-ride-and-soft-mist.patch, 9,025 B, sha256 b271b246fc2f8990; checked: the stage's state + the joint ride and mist patch + this one give the worktree's file byte for byte). tsc clean. Built 1,882,782 written, 620,725 sent (a lab's; over the head's 614,400). No file of the world's touched: its own terms by option and call (`arrival.fill`, `rim`, `rimTimes`).
READ FROM THE TEXT: the vapour's colour is light()'s zenith, horizon and sea by three shares and the sun by one (shaders.ts 703); my mist handed the family's ARRIVAL whole. The world's `rimTimes` does not go under 1 (dress.ts 591): so the forming body's dress is made with a share of its own `rim` and `rimTimes` gives the rest back with the glass, only on a dress that names a rim.
SAID BEFORE THE DRAW (10:28:22): three turns. DRAWN: FIVE, each one page, iPad, rain, at rest, the mark off, twelve hours held, programs 112, calls 215, errors 0 in every frame. The breath's light took three trial turns, not one: I said one. Turn 5's log says "3 pages planned": it was one page of seven frames; I gave the tool 3 so its plan covered the time.
- mc-t1, 10:28:35 to 10:30:16, THE BREATH'S LIGHT, sun and fill: k 60091e4960 (the hash I expected, mist-t1's r13: holds), a 202fd4f49e, b a7d98a2505, c 2fedda41ec, d 1f0bc823e0. FOUND: the sun's share does nothing here (k and a read the same figure at the heart, 187 189 193); half the fill is a duller GREY (162 165 171), not a blue.
- mc-t2, 10:31:13 to 10:32:54, the blue: e 4c0be98be5, f 05a0d839e5, g dff8520a45, h 241e0f21f7, i 96ee5b110f. FOUND: a thinner cover stays white; the horizon's light alone at 0.25 and 0.5 is a DARK blue cloud (90 103 118), darker than its ground; the sea's adds a grey.
- mc-t3, 10:33:22 to 10:35:00, the horizon's blue for the zenith's white: j 4c0b775a1f, l 6f655b605c, m ff7beef7fb, n 02a7631301, o 7ff722811f. At the 9 PM seat's heart: k 187 189 193; m (fill 0.35, horizon 6) 167 178 189; n (fill 0.2, horizon 6) 156 170 183; the hour's glass at rest 153 169 183. MY PICK by the eye at 1 to 1: m. n is the glass's own figure to 3 levels but at 1 to 1 it is near a smudge.
- mc-t4, 10:35:34 to 10:37:12, THE RIM'S LINE at glass 3/8: the line at 1, 0.5, 0.25, 0.1, 0.02 of its own: 1c164d2d92, 29ac5ccfb4, 6d9296019b, a842cdb572, d3414c4699. FOUND: the rain cloud's pale line IS the world's `rim`: it goes with the share, to next to nothing at 0.02.
- mc-t5, 10:38:02 to 10:40:11, THE CELL'S LADDER, seven frames: v50 6a1d5edd85, v100 ff7beef7fb (= m: holds), g12 12ef770753, g25 a317ee69c5, g37 ae18ab1953, g50 01c4973826, g75 24c4fc69d3.
THE CELL: the breath fill 0.35 of the family's with the horizon's share 6 (cover 0.75, to nothing at 1.3 half widths, soft 0.6, gathering from 1.25, going over the whole of the glass); the body from its middle with no cover of its own; its rim's line from 0.05 of its own, rising by the square of the glass.
SHEET `…-ladder-cell-over-as-it-stands-two-seats-1x-and-2x.png`: the cell's ladder over the soft mist's as it stood in the 9:15 clip, two seats at 1 to 1, the 9 PM seat at 2 times, the hour at rest last. No approved picture shows an hour forming.
MEASURED at the top seat (the line: mean luma of nine places on the crest of the top lobe, taken from the still at rest; the heart: 9 x 9 px): the LINE, glass 1/4, 3/8, 1/2, 3/4, rest: as it stands 143, 199, 220, 229, 229 (the step to 3/8 is 56); the cell 132, 159, 189, 218, 229 (steps 27, 30, 29, 11). The HEART, vapour 1 to glass 1/2: as it stands 192 194 198 to 149 165 178; the cell 174 184 194 to 148 165 177.
MY EYE at 1 to 1 and 2 times, WRONG FIRST: (1) the tube's two lines and the ticks stand sharp through the breath and through the half glass at every stage (not in this cell). (2) The breath is fainter at 1 to 1 than the white one, and at vapour 1/2 its ends are next to nothing: it reads, but only just. (3) The hour still dims as it comes, less than before: the breath is paler than the glass it becomes. (4) At glass 3/8 the drops already hang under a body that is still breath, pink against the blue. (5) A hair of a dark line stands on the top lobe's right side at glass 1/4, in both rows. (6) Held stages, rain by day, iPad: the motion, the other kinds, dusk, night and iPhone are UNKNOWN. RIGHT: the breath is a pale blue grey of the hour's own glass, not a white cotton puff; the line no longer leads: at 3/8 it is a faint trace where it was a drawn line, and it comes in even steps to the hour at rest; glass 3/4 is the hour at rest to my eye in both rows.
To my eye the sheet is NEARER on both halves. NOT PASSED. Not a candidate. The clip waits for the lead's word.
GIVEN BACK on the lead's word of 10:22 (5): /tmp/s110/seat/mst1-*.png, 5 stills, 18,816,345 B (their sheet was in the lead's mail of 8:49; k and r13 can be drawn again: r13's hash stood again in mc-t1).
Free disk 1496084480 B.

## 5.151 Row 353, THE MIST CELL'S CLIP, the base beside the cell (the lead's GO of 10:47 AM MT, 4) (clock read 11:01:13 AM MT, Dec 11)
LAB ONLY, no candidate, in no tree. The lead's rulings of 10:47: "m" with the rim from 0.05 by the square of the glass is the mist cell's lab pick, not passed; the trials are counted next time in the number said before the draw.
GIVEN BACK FIRST on the lead's word: /tmp/s110/seat/mc1 to mc5, 27 stills, 101,753,802 B (their sheets are in the branch; the readouts kept). Free disk 1,484,034,048 to 1,585,909,760 B.
THE TURNS, said before the draw (10:50:32) as FIVE and FIVE drawn: mclip-c1 10:50:42 to 10:52:44 (frames 120 to 138), c2 10:52:50 to 10:54:51 (to 157), c3 10:54:51 to 10:56:53 (to 176), c4 10:56:58 to 10:59:00 (to 195), c5 10:59:00 to 11:00:50 (to 212). One page each, 93 frames, the cell's pane alone, errors 0 in all 93. Free disk read before each turn: 1,585,909,760; 1,579,814,912; 1,573,539,840; 1,567,088,640; 1,560,424,448 B (the floor said for this draw: 1,500,000,000). The frames: 93, 31,312,765 B, /tmp/s110/m353/s3-cell-f*.png.
MEASURED: frame 120 is c4fc89e90b, the hash named before the draw (the tube's part is the same). Of the 93 frames, four equal the 9:15 cell's (120, 210, 211, 212: no hour forming); in every frame each hour's glass, vapour and opacity are the 9:15 cell's (the stage's road is untouched, the look alone differs).
THE CLIP: `lab-353-mist-cell-entrance-base-beside-cell-…-true-size-real-then-half.mp4`, 932 x 508, 60 a second, 642 frames, 10.70 s: frames 120 to 212 at real pace (each twice), then at half speed (each four times); the ring's 460 px box of the page, one px of the page one px of the clip (a named crop, the same in both panes: it cuts the hours' words at its right edge). Left the lab base (its frames held from Dec 10; after 180 its frame 180 stands and says so), right the mist cell. THE STRIP: every 6th frame at half size, base above cell. THE 5 PM SEAT: every film frame of its forming at 2 times, the mist cell over the 9:15 cell.
MY EYE, frame by frame on the 5 PM seat, on the strip and on two frames of the clip (I cannot play a clip; I read its frames), WRONG FIRST:
1. The breath now only just reads. At true size it is a faint pale puff on the tube; at half size (the strip) it is next to nothing, where the base's white puffs are plain at every forming seat. The hour comes more as a fade than as a breath that gathers.
2. The tube's lines stand through the breath in every frame, as before.
3. The body still arrives in about three frames (153 a faint outline with the drops, 154 a body with a pale line, 155 near whole): softer than the 9:15 cell's (a drawn line at 153), still quick.
4. At 153 the drops hang under a breath, pink.
5. The breath stands unchanged for about six frames (146 to 151) before its glass begins: a hold, not a move.
6. The two panes are at different paces (2 beats and 3); three seats form at once. In the cell's pane the ring's lower arc is doubled during the move (the stage's part, in the 9:15 clip too: not mine, said to the lead).
7. Rain by day, iPad only. UNKNOWN: the other kinds, dusk, night, iPhone.
RIGHT: no white cotton puff and no matte lump at any seat; the breath is the hour's own pale blue grey; the rim's line does not lead; the last frames join the hour at rest with no step my eye finds.
NOT PASSED. Not a candidate.
FROM THE TEXT, NO DRAW (the lead's 5): which ONE next. THE TUBE, by the breath's own cover at its heart: `cover` 1 for 0.75 (my lab name, the world's `arrival.cover`), the fall to nothing at 1.3 half widths kept. READ: the cover is a plain mix over what is behind (shaders.ts 716), so 0.75 leaves a quarter of the tube's bright lines, and they are far brighter than the breath; at 1 the heart hides them and the breath's thin edge still shows them. The same number is why the breath only just reads. RISK, UNKNOWN until one held frame: it is a step back toward the lump (now blue grey and soft at its edge); the lines end where the cover thins; the lines come back as the glass clears, as at rest, where the tube shows through the hour. The drops second, by a line of mine: READ, the drops are a mesh of pieces with no breath of their own (index.ts 795: a piece with lanes has no mist) and are handed the hour's own share of glass (808, 836); a later share for them alone would bring them after the body.
Free disk 1546248192 B.
