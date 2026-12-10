# Frame lab 340h: the record of red lines

Written Dec 10, 2026, 8:52 AM MT (clock read) by the frame seat, by the lead's order of 8:27 AM MT (f). One line a row. Lab branch `lab340h`, a lab and not a head.
Line numbers are the lead's (tests/size-slide.mjs as on tree 37). The lab's file reads the same lines 18 further down: 238 is 256, 265 is 283, 278 is 296, 281 is 299, 291 is 309, 296 is 314, 302 is 320.
MEASURED means a run of the named case on a named build. STATED means read, not run.

## Expected red by design

- size-slide pad-phone, line 278, "under the floor nothing travels": place, hero, search-field travel. From cell FL (15dd4c39) and the floor taken out where rests are handed (bf1ddd0d). MEASURED on /tmp/dist-M1 (fb841bb5).
- size-slide pad-phone, line 281, "stands whole through the walk and the move": place, hero, search-field. Same two commits. MEASURED on /tmp/dist-M1.
- size-slide pad-phone, line 281, tab-pill does not stand whole: the pill is two parts. From bf1ddd0d. MEASURED on /tmp/dist-M1.
- size-slide pad-phone, line 296, the four readings are seen before 0.75 of the move. From cell P (15dd4c39). MEASURED on /tmp/dist-M1.
- motion-held, line 91, SIZE_RING beats 7. Not the frame's file: it changes only by the keeper's hand. STATED.

## Open

- size-slide, line 238, tab-pill steps 47.2 px into frame 14 on a visitor's jump with no rests. From bf1ddd0d. Row 444. MEASURED on /tmp/dist-M1.
- size-slide, line 302, tab-pill 76.7 of 233 and search-field 77.7 of 44 on the same jump. From bf1ddd0d. Row 444. MEASURED on /tmp/dist-M1.
- Row 444, the lead's DECISION of 8:48 AM MT: rests where the window grows; where it narrows the cut at frame 1 as on tree 36, the 0.78 read from the type's `JUMP_FLOOR`. NOT BUILT at this writing.
- The two rests handed to every visitor's jump (1db20634, b1877e38, ce04002c): going narrower FAILED the look (pill on the search field, hero on the ring and the readings). Taken out again as 719c4956. MEASURED on /tmp/dist-N1.
- size-slide jump (Desktop to iPhone), line 291, the run throws (a part that travels at the first frame is gone at a later one). It narrows: it takes the cut. MEASURED on /tmp/dist-SF.
- The pill's two parts thinning and forming in place: refused by the lead's look. Its other form (756accbb, each part whole, by its own edge): NOT LOOKED AT at this writing.
- frame-checks insets-move, the failure at line 702 (its clause at line 691; the wanted insets' rounding at line 679). From ea6654a7 and ef950162. Tests-only change written on this branch by the lead's ruling of 8:27 AM MT (e); ruled again when the leg is offered (d7936be1, NOT RUN). MEASURED red on /tmp/dist-SF (2a3de7e2).
- frame-checks size-move, line 623 six times and line 625 twice: the interface is in the arriving layout from the move's first instant where the check wants the layout left (and inside the give the layout held). MEASURED on /tmp/dist-SF (2a3de7e2). Not ruled.
- The live window's `scaleLeft` null or stale (src/app/main.tsx 505). STATED. To be measured with the build of row 444 (the day words' gap, iPad to Desktop, one pair). No mend before the number.
- Bytes: 615,235 B as sent on /tmp/dist-D1 (756accbb); the bar is 612,097; 3,138 B over. MEASURED.

## With the type

- size-slide, line 265: red from 945fee53, holds again from 15dd4c39. MEASURED.
- size-slide, line 302, the hours' words 10.6 of 29.5. With the type. MEASURED on /tmp/dist-M1.
- The type's line in `flowOf` (a window under the floor draws blocks at rest), about 28 B: held, laid only at the lead's word. STATED.
- Road (iv) by the gap is out of the frame's files (8b486b6e). Its lines in the type's files (`seen` in hourWords.tsx, ring.tsx, now/desktop.tsx, about 65 B by the type's count) are the type's to write at the lead's word. `Reflow.seen` stays. STATED.

## Dec 10, 2026, 8:55 to 9:56 AM MT (all LIVE WINDOW, true size; times Mountain)

Builds: /tmp/dist-G1 (bf81c1aa, 615,204 B), /tmp/dist-X1 (9576a31f, DECISION 1, 615,363 B), /tmp/dist-Y1 (51c70dec, (b), 615,304 B). The bar is 612,097. MEASURED.

Turns of over 166 s, by the lead's word, each with its length:
- drag on the lab (dist-D1), 8:55:30, 212 s: 19 ok, 20 FAIL.
- pad-desktop on the lab (dist-D1), 8:59:02, 218 s: 15 ok, 18 FAIL.
- inside-same on the lab (dist-D1), 9:04:06, 219 s: 8 ok, 0 FAIL.
- inside-back on the lab (dist-D1), 9:07:45, cut by the clock at 225 s.
- pad-desktop-jump on the lab (dist-X1), 9:28:33, 220 s: 10 ok, 17 FAIL.
- inside-back on the lab (dist-X1), 9:42:14, THE ONE TURN OF 300 s (the lead, 9:22): ran whole in 242 s, 6 ok, 2 FAIL.

Red by the 7 beat move on the lab (`SIZE_RING` beats 7, room 2), not re-worded (the lead, 9:22): size-slide lines 283, 292, 302, 314, 320, 322 on the Desktop legs; lines 256 and 261 on inside-back (was:hour:13 steps 144.5 px into frame 9; was:hour:2 moves 573.7 px at the change, the step 127.0 px). MEASURED.

DECISION 1 (9576a31f), drawn on dist-X1:
- pad-phone 36 ok, 0 FAIL; jump (Desktop to iPhone) 36 ok, 0 FAIL, the throw gone; pad-phone-drag 36 ok, 0 FAIL. The cut holds where a window narrows. MEASURED.
- phone-pad-jump (393 x 852 to 1194 x 834) 17 ok, 32 FAIL; phone-pad 31 ok, 28 FAIL. The six hour words only iPad has are whole from frame 1. "W 6" lies 1 to 3 px on the search field's glass at frames 16 to 19. MEASURED from the frames.
- The lead's (a) (the six hour words by the move's word) NOT BUILT: it moves neither the reading nor the field.

(b) (51c70dec: main.tsx hands no rests on the live road; slide.ts keeps the cut), drawn on dist-Y1:
- pad-phone 36 ok, 0 FAIL. phone-pad-jump 22 ok, 17 FAIL (tree 37: 34 ok, 0 FAIL). phone-pad 34 ok, 15 FAIL. MEASURED.
- The look fails: the tab pill travels 724 px from the foot to the top over the day row, the ring and two hour words. Taking the rests away does not give tree 37's road. MEASURED.

Tree 37 (939550c6, dist-t37), green by the test's lines, faults by eye:
- pad-desktop-jump (1194 x 834 to 1408 x 792) 33 ok, 0 FAIL: "84°" lies on WIND and on "In 8 h 30 min" at frame 1, on "Dew point 46°" at frame 8; the search field is 19 px past the right edge at frames 1 to 9. MEASURED.
- inside-back 8 ok, 0 FAIL: "81°" lies on HUMIDITY and "79°" on "Dew point 46°" at frames 9 to 16. MEASURED.
- phone-pad-jump 34 ok, 0 FAIL: no word on a word; the day words about 30 px right of their plates to about frame 16; WED's words cut by the window's edge to frame 9. MEASURED.

The iPad to Desktop jump reads clean on the lab by the 7 beat move, not by DECISION 1's rests (main.tsx hands a rest only from iPhone to iPad; slide.ts uses none between a ring layout and a list layout). MEASURED from the code.

Finding 4 (the day words' gap, iPad to Desktop): day:0 11 px at rest and 11.1 px at frame 1, day:6 12 and 12.1, within 2 px from the pixels. No fault. MEASURED.

Held for the lead's ruling at 9:56 AM MT: (a2), (b1) or (c) for the growing jump from iPhone. Nothing built of them.

## Dec 10, 2026, 10:00 to 10:42 AM MT (all LIVE WINDOW, true size; times Mountain)

Turns, one at a time on the queue: part, start, seconds, result (build).
- build of af0eee06 ((b1): slide.ts takes tree 37's rule on the growing jump from iPhone) to dist-Z1, 10:02:33, 24 s.
- phone-pad-jump (dist-Z1), 10:03:12, 125 s: 34 ok, 0 FAIL. phone-pad (dist-Z1), 10:05:17, 111 s: 44 ok, 0 FAIL.
- pad-phone (dist-Z1), 10:07:08, 86 s: 36 ok, 0 FAIL. pad-phone-drag (dist-Z1), 10:08:34, 108 s: 36 ok, 0 FAIL.
- pad-desktop-jump (dist-Z1), 10:10:22, 209 s: 10 ok, 17 FAIL (lines 283, 314 fifteen times, 320, as on X1; frames 1 and 8 clean; no part outside in 75 frames; the most step 36.7 px).
- build of 07d30f7d (Frame.tsx hands no reflow on a live step growing from iPhone) to dist-Z2, 10:13:51, 19 s: tsc 0 errors, 121 tests pass, 615,391 B as sent.
- phone-pad on tree 37 (dist-t37), lab copy 3, 10:14:10, 110 s: 46 ok, 0 FAIL.
- phone-pad-jump (dist-Z2), lab copy 3, 10:16:01, 123 s: 36 ok, 0 FAIL. phone-pad (dist-Z2), lab copy 3, 10:18:04, 109 s: 46 ok, 0 FAIL.
- build of 44f97888 (the clocks of a turn back; the shade's one try) to dist-Z3, 10:30:42, 18 s: tsc 0 errors, 121 tests pass, 615,506 B as sent.
- phone-pad-jump (dist-Z3), lab copy 3, frames 1 to 30 pictured, 10:31:20, 122 s: 36 ok, 0 FAIL.
- inside-back-read (dist-Z3), lab copy 4, read to stop 40, 10:33:22, 135 s: 10 ok, 2 FAIL.
- bytes, four bundles of the lab tip with groups of files put back to tree 37's, 10:39:57, 53 s.

(b1), the growing jump from iPhone:
- Z1 REFUSED by eye: reading values lay on their neighbours' labels at frames 1 to 15 (tree 37's screens read no reflow, the lab's do). The lead refused it too (10:30).
- Z2 stands as the lab's form of (b1) (the lead, 10:30). Part boxes within 0.4 px of tree 37's over 38 frames, ink within 1 px. MEASURED.
- Z2 frames looked at whole: 1, 13, 16, 20; crops at 8. NOT LOOKED AT: 2 to 7, 9 to 12, 14, 15, 17 to 19, 21 to 30.

The shade on the cut's legs (the lab's fault, the lead's row; one try, in 44f97888: main.tsx hands the shade no slide on the legs that take tree 37's road):
- patch x 60 to 360, y 300 to 340, luma: Z2 read 92 at frames 1 to 17, 102 to 105 at 18 to 25, 120 from 26; tree 37 reads 110 rising to 120. Z3 reads tree 37's values within 0.1 at every frame 1 to 30; the right patch (x 800 to 1100) within 0.1. MEASURED.
- "no step over 3 in one frame in 1 to 30" is NOT met by the letter: +3.3 (11 to 12), +3.1 (12 to 13), -4.8 (14 to 15), -5.4 (15 to 16); tree 37 has the same four steps. Held for the lead's ruling. Cause of tree 37's steps UNKNOWN.
- Z3 frames looked at whole: 8, 17. The others measured only.

Item 3, a change of size inside the slide (1408 to 1260, back to 1408 at stop 8; the first move at share 0.094):
- Cause on X1, MEASURED from its record: the clocks of the new move began at 0, where the leaving ring's words read 1 though never seen and the list's rows still seen read 0.
- Mend (44f97888, slide.ts `clockShare`, Frame.tsx, main.tsx): between iPad and Desktop the two ways are mirrors, so a move back goes on from the mirror of the share it turned at.
- On Z3, stops 1 to 40: line 256 ok (the most 16.4 px, day 6, into frame 13; X1 144.5 px); line 261 ok (123.6 px against the step's 127.0; X1 573.7 px). Hour 2's row 0.46 at stop 8, 0.46 at the change and at f09, then rising. MEASURED.
- The 2 FAIL are the move's-end lines, red by the cut of the read at stop 40.
- NOT MENDED, the stage's (src/motion/): the ring's bodies on the canvas stand whole in the first frame after the change, none in the frame before. Circle through the like bodies, from the pictures: f09 centre 640, 214, radius 395; f10 632, 249, 344; f12 617, 294, 275; f16 588, 336, 205. The same on X1. MEASURED. By the mend the ring stands bare of its hour words in those frames.
- The picture taken at the change itself shows no world, on tree 37, X1 and Z3 alike. Whether a viewer sees such a frame: UNKNOWN.
- UNKNOWN: a second turn inside one slide (written, not drawn); stops 41 to 89 on Z3.
- NOT LOOKED AT: f10, f12, f16, f20 seen at half size only; stops 21 to 39 have no picture.

Lab copies of the size test (scratch only, not gate lines; the lead, 10:00 and 10:30):
- copy 3: line A (no two words seen at 0.2 or more over one another by more than 2 px) and line B (no word on a control's glass). Line A is a reading, weak both ways: it missed Z1's fault of ink and reads false red on the readings' slots of the lab's pad-desktop-jump.
- copy 4: the case inside-back-read and two lines at the change (nothing unseen at 0.05 or less stands whole at 0.9 or more; nothing seen at 0.2 or more loses 0.2 or more). They read the page's parts, not the canvas.

Bytes as sent. Tree 37 603,402; Z2 615,391; Z3 615,506. The bar 612,097; the kit's line 614,400 (kit/03-METHOD.md line 365).
- the stage's files alone over tree 37: 603,785. The screens' reads alone: 608,718. The screens' reads and the stage's: 609,146. The frame's files and the stage's: 610,272. MEASURED.
- None of the four was run and none passes tsc (5, 19, 7 and 1 errors). Whether any works: UNKNOWN.
- The frame's files alone cannot be bundled: clocks.ts and drawn.ts read names new in the stage's files.

No test line changed. Nothing pushed, nothing merged.

## 10:42 to 10:55 AM MT, Dec 10, 2026 (the lead's rulings of 10:44 and 10:53; no lock turn in this stretch, by the lead's hold)

Rulings (the lead, 10:44):
- The shade's try is TAKEN: the lab adds no step tree 37 has not (within 0.1), Z2's own steps (+8.1, +14.3) are gone. Z3 (44f97888) replaces Z2 as the lab's form.
- Tree 37's four steps (+3.3, +3.1, -4.9, -5.4 at frames 11 to 16) are a row of their own on the list, cause UNKNOWN; not the frame's to cure now.
- The ring's bodies standing whole at f09 on the turn back are the mover's; the lead has put the table to the stage. The frame changes nothing in the stage's files. The mend that takes the words off the ring stays in the lab. Z3 is no head; the row stays open on both.
- The whole inside-back: not now.
- Bytes: Z3 at 615,506 B is 1,106 B over the kit's line (614,400 B), which is Brandon's alone. Until he answers no bundle of this work is a head.
- The hold on the heavy lock: no new turn before 11:08:00 (the lead, 10:42 and 10:53).
- "Rain k060" is: iPhone to iPad, the rain kind, instant k060, on /tmp/dist-t37 (the lead, 10:53).

The price for bringing the whole under 612,097 B (3,409 B to find), sent 10:47. Every figure an estimate from files minified alone; none built, so each is UNKNOWN until built:
- a, the pill in two parts: about 370 B.
- b, the window-laid pair: about 440 B.
- c, the hours in two parts between iPad and Desktop, with their clocks: up to about 1,500 B.
- d, the riding ring: about 410 B.
- e, the capture road's rests: about 390 B.
- f, the day words over the plates: about 270 B.
- g, the hours' ride between row and stack (the type's file; runs only between Desktop and iPhone on the capture road): about 450 B.
- The sum is about 3,830 B against 3,409 B needed: under the bar only by taking most of the move. The lead sent it to Brandon as it stands.

Given back: /tmp/dist-Z2, /tmp/dist-X1 (10:47). Kept: dist-t36, dist-t37, dist-D1, dist-G1 (until the lead has looked at the crossing clip), dist-Z3.

Written, NOT RUN in this stretch: tests/frame-turn-back.test.ts (new, the frame's; no other line changed).

A CORRECTION of a clip of this seat (sent to the lead 10:54):
- The clip "phone-to-pad-jump-live-window-tree37-beside-lab-Z2-true-size-real-then-half" (sent about 10:24) is not at real speed. Its "real" part runs 3 times faster than a live window, its "half" part 1.5 times. Its pictures are true.
- Cause: the live window clips are made of the size test's stops, one drawn frame let through at a time, played 30 a second. The page's motion clock goes on by no more than 0.1 s between two drawn frames (src/motion/settings.ts line 20, src/motion/clock.ts line 58; the same in tree 37), and the test's stops are further apart than that. MEASURED: the share goes on by 0.0408 a stop on both builds, pictured or not. So one stop is 0.1 s of the move.
- STATED from the shares at 0.1 s a stop: the jump from iPhone to iPad lasts 2.45 s on both builds; the turn back 2.65 s on tree 37, 7.65 s on Z3. The part over the 2 and the 7 beats reads as the move running on to the next beat; the mover was not read for it: UNKNOWN.
- The capture road's clips (60 instants over 2 beats, 30 a second, the beat 1 s) are at real speed. MEASURED from the config and the count line.
- From here a live window clip plays its stops 10 a second and says so.
