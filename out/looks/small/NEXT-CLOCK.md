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
