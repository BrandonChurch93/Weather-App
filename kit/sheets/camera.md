# The camera: config, picture and blockout side by side

The camera solver's sheet for `kit/spec/MOTION.md` section 12 (the open measurements Phase 2 owes). Written Dec 5, 2026, about 1:35 AM Mountain Time, from `npm run framing -- --all` (`tools/framing.mjs`, which writes `out/work/framing.json` and one sheet a layout, `out/work/framing-<layout>.jpg`). Every figure is CSS px of the layout's reference frame. Each claim is marked MEASURED, STATED or UNKNOWN.

## Rulings since the first count (D53, D56; Dec 5, 2026, about 1:55 AM Mountain Time)

The lead ruled on this sheet's first findings, and five values of `config/showcase.json` changed in the commit that carries this section. `kit/spec/MOTION.md` is not rewritten; its superseded figures are named here.

| Key | Was | Is | Supersedes in `kit/spec/MOTION.md` |
|---|---|---|---|
| `camera.screens.places.iphone.horizonY` | 333 | 335 | 12.6's iPhone table (16 Places, 333) and SP32's "the horizon is at 333", "68 px under the horizon" (66) and "340 px under it" (338) |
| `camera.screens.places.iphone.heightM` | 2.06 | 2.047 | 12.6's hero table "5.39, 2.06 (near row)" and SP32's "2.06 m high"; SP32's far row "on the water at 500" is 504.0 |
| `camera.heroes.ball.hoverM` | 0.07 | 0.084 | 12.6's "Moon's ball ... lowest point 0.07 m over the water" and "the ball's hover reads 0.072, 0.074 and 0.076 m (ruled 0.07)", which is the hover of the picture's 4% tall ball |
| `camera.heroes.drop.heightM` | 0.74 | 0.73 | 12.6's "Humidity's drop: 0.40 m wide, 0.74 m tall" |
| `camera.heroes.drop.hoverM.iphone` | 0.02 | 0.033 | 12.6's "(0.02 m on iPhone)" and SP28's "hovers at 0.02 m" |

MEASURED after the change, by staging through `stageFrame` and projecting (stand-in minus ruled box, CSS px, top and bottom):

- Places, iPhone: the lead counted the picture's horizon unseeded over rows 300 to 372 and 197 columns and found 335.0 (STATED by the lead); this sheet's seeded count gave 336. With 335 and 2.047 m the near row's plates meet the water at 673.0 and stand on columns 21 to 372. The far row is not held: SP32 leaves it UNKNOWN until it is judged on a drawn still with its type, and names a fallback. Staged by SP32 with the stand-in's 1.30 m dome it is: plates 108.7 to 284.3 on the water at 504.0, each 82.6 px wide, domes 69.4 px wide, top at 392.4.
- Moon: the test's box is SP27's ruled circle, centred in the picture's box. Top and bottom alike: desktop +0.7, iPad +2.2, iPhone -2.2. Against the picture's own box that is desktop +10.6 and -9.2, iPad +12.1 and -7.7, iPhone -1.9 and -2.5.
- Humidity: desktop -2.8 and -2.3, iPad -1.5 and -1.1, iPhone +5.8 and -5.8. The iPhone picture's drop is 3.6% taller for its width than the other two (307 by 162 px against 545 by 298); one glass cannot be both, and the hover centres the short drop in the picture's box.
- The instrument ring (Wind, Pressure): no change of size. SP27 names the ring with the ball, so the test's box is the ruled one: 0.66 by 0.70 m as the screen's camera sees it, its foot where the hover puts it. The stand-in is on that box within 1 px. Against the pictures that leaves, at the top: desktop 1.5 px tall, iPad 8.2 px short, iPhone 8.0 px tall. The pictures draw the ring 1.059, 1.078 and 1.024 as tall as wide.
- Places' dome: 1.39 m tall (a named setting of the stager's, `DOME_HEIGHT_SHARE`, since the kit gives neither key nor figure). The desktop and iPad pictures ask heights 10% apart (the top stands 1.372 and 1.509 plate widths over the water). 1.39 m leaves the same share of the tolerance on both: desktop 17.6 px tall of 27.6, iPad 15.0 px short of 23.3. Computed, not staged, until the stager's commit.
- Tonight: the top misses of 8.5, 10.6 and 8.9 px are NOT the hour sculpture's size, as this sheet first said. The stand-in tube reaches the box's full rise only at the frame's far edge and the last hour stands half a pitch inside it. The stager closes it with one line; no key.
- Rainbow: one height on the three layouts, 0.3708 m (`SCULPTURE_HEIGHT_SHARE` 0.618 in `src/scenes/rainbow/settings.ts`). Its top is 3.0 px over the box on desktop, 3.0 px under on iPad and 1.3 px under on iPhone; the planner's three boxes differ in shape by 2.8% because they were read by eye.
- The Map: the stand-in slab is a plain box. Seen by 12.7's camera in true perspective it is, against the config's box (left, right, top, bottom): desktop -91.8, +168.9, +10.2, +18.1; iPad -64.7, +92.0 (cut by the frame), -3.2, -19.6. On iPhone, against 12.7's rows: the far edge 31 and 51 px over the pictured 301 and 337, the near edge 171 px under 537, Denver's dot 12 px over 438. These agree with the stager's stills within 0.5 px. The cause is the slab's outline (the states narrow to the south), not yet staged; whether the camera is also off is UNKNOWN until it is.

The sections below are the first count and stand as they were written, but for the rows these rulings changed.

## How each column was made

- Config: `config.camera.now.<layout>` and `config.camera.screens.<screen>.<layout>` as they stand. STATED by the kit (read by eye by the planner and three readers, 3 to 5 px).
- Picture, horizon: MEASURED by counting pixels on the approved picture drawn at the reference frame's size. In every second column, the row with the largest step of brightness within 40 px of the config's row; the horizon is the median of those rows. `agree` is the share of columns within 2 px of it. Under 0.35 the row is marked weak and is not to be trusted. The search is seeded by the config's row, so it can confirm or correct a row within 40 px and cannot find one elsewhere.
- Picture, hero's box: the tool walks toward the hero from outside each side of the config's box and takes the first run of pixels that departs from the background. THIS COUNT IS NOT GOOD ENOUGH TO USE. MEASURED: it found 67 of the 176 sides; of those, 16 are within 8 px of the planner's eye-read side, 49 lie more than 8 px outside it (median of all 67: 22 px outside, worst 97) and 2 lie more than 8 px inside. Glass heroes have soft glows, reflections and rain round them and the sky behind is not flat, so the first departure from the background is the glow, not the glass. The sides are printed so the failure is seen, and they are UNKNOWN as measurements of the hero. No side was marked by hand. A `?` is a side the walk could not find.
- Blockout: MEASURED by staging the screen through `stageFrame` and projecting the hero's stand-in boxes with the staged camera, each box at its own plane (the arithmetic of 12.2). This is the staging's arithmetic, not a pixel read of a drawn still; the screens' stager read its own drawn stills and its rows agree with these within about 1.5 px. The Map looks down and is not projected here.

## What the horizon count found

- MEASURED: of the 48 pictures, 36 have a horizon in the config (the Map's 12 have none). The count is firm (agree 0.35 or more) on 22 and weak on 14.
- MEASURED: on 20 of the 22 firm counts the config's row is within 2 px of the picture's (`framing.horizonPx`).
- MEASURED: over 2 px: Humidity, iphone: config 519, picture 539 (agree 0.59).
- MEASURED: over 2 px: Places, iphone: config 333, picture 336 (agree 0.49).
- The iPhone Places picture's horizon counts at 336 (335 in the left half, 336 in the right) against the config's 333: 1 px over the tolerance, on a count only 0.49 of the columns agree with, because the sheet and the domes hide the rest. The stager's stand-in sea on that screen also ends 5 px low for another cause (the far plane, below). See the lines for the lead.
- The iPhone Humidity picture's horizon counts at 539 to 540 against the config's 519. That is the known difference of SP28 (the page is built with the horizon of the other four); the count confirms the kit's 540. No config line changes.
- Weak counts are pictures whose horizon is hidden or soft across most columns (Tonight's ribbon, Storm and Warning's slab and rain, Places' domes, the iPhone pictures under the sheet). UNKNOWN there; a hand mark or a band of columns chosen by picture is what would settle them.

## The blockout against the config: what is over the tolerance

The tolerance is 8 px or 2% of the hero's width, whichever is more. MEASURED rows over it, and whether the cause is a hero's size in the config or the camera. In every row below the horizon and the box's sides and bottom are inside the tolerance, so the camera (height, distance, axis, horizon) is right and the cause is the hero's own size or hover.

| Screen | Layout | Blockout minus config, top | Cause |
|---|---|---|---|
| 5 Humidity | desktop | -10.2 (tolerance 8) | Hero's size: `camera.heroes.drop.heightM` 0.74 m with its hover stands about 10 px taller than the box. The picture's top was not re-measured (the box count failed), so which is right is UNKNOWN. |
| 8 Moon | desktop | +20.9 (tolerance 9.7) | Hero's size, and a ruling: `camera.heroes.ball.widthM` 0.66 m as a true circle (SP27) is 487 px tall in a box 506 (desktop) and 515 (iPad) tall. SP27 says the top and bottom sit about 10 px inside the picture's; the stand-in has the bottom on the box and the top 21 to 23 px inside, so `camera.heroes.ball.hoverM` 0.07 puts the circle about 10 px low for a centred ball. Not the camera. |
| 5 Humidity | ipad | -9.1 (tolerance 8) | As Humidity, desktop. |
| 8 Moon | ipad | +22.6 (tolerance 9.9) | As Moon, desktop. |
| 16 Places | ipad | +33.8 (tolerance 23.3) | Hero's size with no figure in the kit: the dome's height. iPad: the stager's 1.30 m dome is 34 px short; the picture's top implies about 1.51 m (STATED by the stager). iPhone: the far row of SP32 is ruled in true perspective and cannot reach the pictured box's top; its box is UNKNOWN until the ruling gives one. |
| 2 Tonight | iphone | +8.9 (tolerance 8) | Hero's size: the hour sculptures (`camera.heroes.hourSculpture.widthM` 0.16 m; the stager's height for them has no key) stand 8.9 px short of the box's top. Not the camera. |
| 4 Wind | iphone | -8.0 (tolerance 8) | Hero's size: `camera.heroes.instrumentRing.heightM` 0.70 m is 8 px tall for the iPhone box and 8 px short for the iPad box; one height does not serve both pictures. At the edge of the tolerance. Not the camera. |
| 6 Pressure | iphone | -8.0 (tolerance 8) | As Wind. |
| 16 Places | iphone | +104.5 (tolerance 8) | As Places, iPad: the far row of SP32. |

- The Map (screens 9 to 12): no blockout figure from this tool. STATED by the screens' stager from its stills: desktop -91.5, +168.5, +10.5, +18.0 and iPad -64.5, +92.0, -3.0, -19.5 (left, right, top, bottom) with a plain 3.0 m box for the slab; a box does not narrow to the south as the states' outline does, so the width waits for the real outline. Not the camera until that outline exists; UNKNOWN after.
- The horizon on Places: STATED by the stager: the stand-in sea ends 1.5, 2.0 and 5.0 px under the true horizon because the far plane is 400 m (890 x 2.06 / 380 = 4.8 px on iPhone). Not the camera and not the config: the far plane is the world's.
- `rigid-glass` on the blockout, MEASURED: rainbow's sculpture is 0.366, 0.376 and 0.375 m tall on desktop, iPad and iPhone (2.8% apart) because its height is taken from each layout's box of 12.2, and those three boxes are 0.610, 0.627 and 0.625 as tall as wide. One real size cannot give all three boxes closer than about 5 px of height. The ribbon's stand-in pieces and the Storm slab's stand-in also differ between layouts (the stager's).

## Lines for the lead in `config/showcase.json`

One line is over the tolerance by a firm count, and it is given with its doubt:

```
config/showcase.json, line 5212, camera.screens.places.iphone
-          "horizonY": 333,
+          "horizonY": 336,
```

MEASURED 336 on the picture (agree 0.49; halves 335 and 336); the config's 333 is 3 px off against `framing.horizonPx` 2. The count sees under half the columns, so this is the weakest of the firm rows; a second reader's eye on that picture before the edit is the better course. If the row moves, `contactY` and the box of that screen were read against the same picture and do not move with it.

Nothing else is asked for. The other 20 firm horizon counts agree with the config within 2 px, and the iPhone Humidity picture is the known SP28. The hero boxes of the pictures are not measured (see above), so no box line can be given honestly. What needs a ruling rather than an edit: the ball's hover against SP27's centred circle; one height for the instrument ring against two pictures; the drop's height; the dome's height (no key exists); rainbow's one height against the three boxes of 12.2.

## The table of the 48

Horizon: config, picture (agree; w = weak), blockout. Box: config, picture as counted (not to be used, see above), blockout. `?` = not found; `none` = no figure.

| Layout | Screen | Horizon config | Horizon picture | Horizon blockout | Box config | Box picture, counted (UNKNOWN worth) | Box blockout | Blockout minus config |
|---|---|---|---|---|---|---|---|---|
| desktop | 1 Now | 492 | 492 (0.74) | 492 | 449 to 895 by 122 to 394 | 427 to 903 by ? to ? | 449.4 to 894.6 by 122.6 to 394.1 | 0.4 to -0.4 by 0.6 to 0.1 |
| desktop | 2 Tonight | 516 | 534 (0.04, w) | 516 | 0 to 1408 by 372 to 580 | ? to ? by 276 to ? | -140.8 to 1548.8 by 380.5 to 579.8 | -140.8 to 140.8 by 8.5 to -0.2 |
| desktop | 3 This Week | 490 | 489 (0.44) | 490 | 200 to 1209 by 336 to 627 | 126 to 1229 by ? to ? | 200.1 to 1208.9 by 332.4 to 626.1 | 0.1 to -0.1 by -3.6 to -0.9 |
| desktop | 4 Wind | 552 | 553 (0.56) | 552 | 603 to 1091 by 183 to 700 | ? to 1113 by ? to ? | 602.2 to 1091.8 by 181.5 to 700.8 | -0.8 to 0.8 by -1.5 to 0.8 |
| desktop | 5 Humidity | 552 | 553 (0.60) | 552 | 688 to 986 by 164 to 709 | 672 to ? by 165 to ? | 687.6 to 986.4 by 153.8 to 706.7 | -0.4 to 0.4 by -10.2 to -2.3 |
| desktop | 6 Pressure | 552 | 553 (0.63) | 552 | 603 to 1091 by 183 to 700 | 571 to 1110 by 159 to ? | 602.2 to 1091.8 by 181.5 to 700.8 | -0.8 to 0.8 by -1.5 to 0.8 |
| desktop | 7 Sun | 552 | 551 (0.58) | 552 | 497 to 1214 by 264 to 668 | ? to 1228 by 258 to ? | 496.9 to 1214.1 by 260.4 to 666 | -0.1 to 0.1 by -3.6 to -2 |
| desktop | 8 Moon | 552 | 553 (0.54) | 552 | 608 to 1095 by 190 to 696 | 585 to 1104 by 183 to ? | 608.4 to 1094.6 by 210.9 to 697.1 | 0.4 to -0.4 by 20.9 to 1.1 |
| desktop | 9 Map Rain | none | none | none | 176 to 1188 by 241 to 676 | ? to ? by ? to 741 | none | none |
| desktop | 10 Map Temperature | none | none | none | 176 to 1188 by 241 to 676 | ? to 1214 by ? to 741 | none | none |
| desktop | 11 Map Wind | none | none | none | 176 to 1188 by 241 to 676 | ? to 1224 by ? to 741 | none | none |
| desktop | 12 Map Cloud | none | none | none | 176 to 1188 by 241 to 676 | ? to 1220 by ? to 741 | none | none |
| desktop | 13 Storm | 395 | 409 (0.14, w) | 395 | 571 to 1163 by 133 to 577 | 530 to ? by ? to ? | 571 to 1163 by 132.5 to 576.6 | 0 to 0 by -0.5 to -0.4 |
| desktop | 14 Warning | 395 | 416 (0.15, w) | 395 | 571 to 1163 by 133 to 577 | 530 to ? by ? to ? | 571 to 1163 by 132.5 to 576.6 | 0 to 0 by -0.5 to -0.4 |
| desktop | 15 Search | 492 | 492 (0.74) | 492 | 449 to 895 by 122 to 394 | 431 to 899 by ? to ? | 449.4 to 894.6 by 122.6 to 394.1 | 0.4 to -0.4 by 0.6 to 0.1 |
| desktop | 16 Places | 492 | 496 (0.07, w) | 492 | 12 to 1392 by 287 to 642 | ? to ? by 202 to 739 | 12.9 to 1391.1 by 292.1 to 641.3 | 0.9 to -0.9 by 5.1 to -0.7 |
| ipad | 1 Now | 471 | 470 (0.70) | 471 | 452 to 739 by 246 to 426 | ? to ? by ? to ? | 452.2 to 738.8 by 246.4 to 426.1 | 0.2 to -0.2 by 0.4 to 0.1 |
| ipad | 2 Tonight | 498 | 517 (0.07, w) | 498 | 0 to 1194 by 374 to 556 | ? to ? by 287 to ? | -119.4 to 1313.4 by 384.6 to 556.1 | -119.4 to 119.4 by 10.6 to 0.1 |
| ipad | 3 This Week | 500 | 500 (0.43) | 500 | 150 to 1043 by 363 to 622 | 85 to 1061 by ? to ? | 152.1 to 1040.9 by 363 to 621.8 | 2.1 to -2.1 by 0 to -0.2 |
| ipad | 4 Wind | 565 | 565 (0.58) | 565 | 587 to 1077 by 189 to 717 | ? to 1100 by 165 to ? | 587 to 1077 by 197.2 to 717 | 0 to 0 by 8.2 to 0 |
| ipad | 5 Humidity | 565 | 565 (0.62) | 565 | 667 to 970 by 170 to 723 | 654 to ? by 170 to ? | 666.9 to 970.1 by 160.9 to 721.9 | -0.1 to 0.1 by -9.1 to -1.1 |
| ipad | 6 Pressure | 565 | 565 (0.62) | 565 | 587 to 1077 by 189 to 717 | ? to ? by 165 to ? | 587 to 1077 by 197.2 to 717 | 0 to 0 by 8.2 to 0 |
| ipad | 7 Sun | 565 | 563 (0.59) | 565 | 420 to 1146 by 272 to 681 | ? to ? by 264 to ? | 420.4 to 1145.6 by 270.2 to 680.2 | 0.4 to -0.4 by -1.8 to -0.8 |
| ipad | 8 Moon | 565 | 565 (0.54) | 565 | 587 to 1082 by 195 to 710 | 563 to 1090 by 190 to ? | 586.9 to 1082.1 by 217.6 to 712.8 | -0.1 to 0.1 by 22.6 to 2.8 |
| ipad | 9 Map Rain | none | none | none | 97 to 1102 by 272 to 711 | ? to 1132 by ? to ? | none | none |
| ipad | 10 Map Temperature | none | none | none | 97 to 1102 by 272 to 711 | 89 to 1128 by 245 to ? | none | none |
| ipad | 11 Map Wind | none | none | none | 97 to 1102 by 272 to 711 | 35 to 1115 by 197 to ? | none | none |
| ipad | 12 Map Cloud | none | none | none | 97 to 1102 by 272 to 711 | 25 to 1136 by ? to ? | none | none |
| ipad | 13 Storm | 400 | 424 (0.15, w) | 400 | 505 to 1027 by 159 to 549 | ? to ? by 156 to ? | 503.9 to 1028.1 by 155.3 to 548.5 | -1.1 to 1.1 by -3.7 to -0.5 |
| ipad | 14 Warning | 400 | 421 (0.11, w) | 400 | 505 to 1027 by 159 to 549 | 473 to ? by 156 to ? | 503.9 to 1028.1 by 155.3 to 548.5 | -1.1 to 1.1 by -3.7 to -0.5 |
| ipad | 15 Search | 471 | 470 (0.70) | 471 | 452 to 739 by 246 to 426 | ? to ? by ? to ? | 452.2 to 738.8 by 246.4 to 426.1 | 0.2 to -0.2 by 0.4 to 0.1 |
| ipad | 16 Places | 557 | 553 (0.07, w) | 557 | 16 to 1180 by 354 to 677 | ? to ? by 285 to 762 | 18 to 1178 by 387.8 to 677 | 2 to -2 by 33.8 to 0 |
| iphone | 1 Now | 498 | 497 (0.24, w) | 498 | 100 to 292 by 377 to 497 | ? to ? by ? to ? | 100 to 292 by 377 to 497 | 0 to 0 by 0 to 0 |
| iphone | 2 Tonight | 600 | 601 (0.27, w) | 600 | 0 to 393 by 458 to 576 | ? to ? by ? to 601 | -39.3 to 432.3 by 466.9 to 576.1 | -39.3 to 39.3 by 8.9 to 0.1 |
| iphone | 3 This Week | 496 | 490 (0.22, w) | 496 | 25 to 368 by 447 to 618 | ? to ? by ? to ? | 21.4 to 371.6 by 447.1 to 618.4 | -3.6 to 3.6 by 0.1 to 0.4 |
| iphone | 4 Wind | 519 | 517 (0.40) | 519 | 89 to 301 by 369 to 586 | ? to ? by ? to ? | 89 to 301 by 361 to 585.9 | 0 to 0 by -8 to -0.1 |
| iphone | 5 Humidity | 519 | 539 (0.59) | 519 | 113 to 275 by 321 to 628 | 96 to ? by ? to ? | 113.1 to 274.9 by 328.1 to 627.4 | 0.1 to -0.1 by 7.1 to -0.6 |
| iphone | 6 Pressure | 519 | 517 (0.35) | 519 | 89 to 301 by 369 to 586 | ? to ? by 354 to ? | 89 to 301 by 361 to 585.9 | 0 to 0 by -8 to -0.1 |
| iphone | 7 Sun | 519 | 517 (0.67) | 519 | 53 to 337 by 384 to 606 | ? to 354 by 383 to ? | 53.1 to 336.9 by 384 to 605 | 0.1 to -0.1 by 0 to -1 |
| iphone | 8 Moon | 519 | 517 (0.48) | 519 | 86 to 304 by 370 to 589 | ? to 313 by 370 to ? | 85.8 to 304.2 by 372.8 to 591.1 | -0.2 to 0.2 by 2.8 to 2.1 |
| iphone | 9 Map Rain | none | none | none | none | none | none | none |
| iphone | 10 Map Temperature | none | none | none | none | none | none | none |
| iphone | 11 Map Wind | none | none | none | none | none | none | none |
| iphone | 12 Map Cloud | none | none | none | none | none | none | none |
| iphone | 13 Storm | 424 | 454 (0.26, w) | 424 | 22 to 290 by 234 to 509 | ? to ? by 233 to ? | 21.9 to 290.1 by 236.9 to 511.2 | -0.1 to 0.1 by 2.9 to 2.2 |
| iphone | 14 Warning | 424 | 426 (0.03, w) | 424 | 22 to 290 by 234 to 509 | ? to ? by 233 to ? | 21.9 to 290.1 by 236.9 to 511.2 | -0.1 to 0.1 by 2.9 to 2.2 |
| iphone | 15 Search | 498 | 502 (0.15, w) | 498 | 100 to 292 by 377 to 497 | ? to ? by 392 to 487 | 100 to 292 by 377 to 497 | 0 to 0 by 0 to 0 |
| iphone | 16 Places | 333 | 336 (0.49) | 333 | 21 to 372 by 287 to 673 | ? to ? by 268 to ? | 21 to 372 by 391.5 to 673.1 | 0 to 0 by 104.5 to 0.1 |

## Not measured yet

- The hero's box on any picture by a count that can be trusted; the plates' ovals and the hour ring on the Now pictures; the Map's slab and look-down angle; the far row of iPhone Places; the focal lengths against the plates' ovals. All UNKNOWN.
- The blockout as drawn pixels (this sheet uses the staging's arithmetic).
