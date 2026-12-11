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

## 10:55 to 11:26 AM MT, Dec 10, 2026 (the turn back's clip, e's run, rain k060, the lead's ruling of 11:19)

A CORRECTION of this seat's report of 10:41: it said tree 37 shows no ring on the turn back. It does.
- MEASURED from the pictures of stops 5 to 24 on /tmp/dist-t37: a ring with its glass, its ticks and dim bodies stands whole from stop 14 to stop 21 (0.8 s, shares 0.19 to 0.45 of its move), none at stop 13, none at stop 22.
- So a ring standing whole in one frame on a turn back is not the lab's alone. On Z3 the bodies stand whole and bright from stop 9, none at stop 8.

The turn back, tree 37 (939550c6) beside lab Z3 (44f97888), LIVE WINDOW, drag 1408 to 1260 then back at stop 8, stops 5 to 24 pictured:
- Tree 37: from stop 9 the hours' list stands whole at once; "5 PM" and "6 PM" lie on the readings (by eye at stops 9 to 16; the lab copy's reading at 9 to 19). At stop 8 the hours stand as a narrow stack and touch the WIND reading.
- Z3: at stop 9 the ring's bodies whole; a moon on the "82°"; bodies on the day row at stops 9 and 10; the ring bare of hours (the lab's mend).
- Both: where the ring is behind the tab pill, the pill goes pale. Mean luma of a patch of the pill: tree 37 83 to 89 at rest, 125 to 153 at stops 14 to 21; Z3 101, 173, 140 at stops 11, 12, 13, 91 from 14. Not mended. Whose cure: UNKNOWN.
- Lengths at 0.1 s a stop: 2.65 s on tree 37, 7.65 s on Z3. The clip shows the first 1.6 s.
- The clip: turn-back-live-window-tree37-beside-lab-Z3-true-size-real-then-half-2.mp4, 922,299 B, 2824 x 868, 4.0 s, stops 5 to 24 at 10 a second, then stops 7 to 16 at 5 a second. Sent 11:23 with a strip and three stills.

Turns (one at a time on the queue; none over 166 s):
- 11:08:07, 105 s, size test copy 5 on /tmp/dist-t37: 9 ok, 3 FAIL (two the move's end lines, red by the cut of the read at stop 24; one the copy's reading of words over words).
- 11:09:52, 108 s, the same on /tmp/dist-Z3: 10 ok, 2 FAIL (both by the cut).
- 11:11:40, 6 s, tsc 0 errors and tests/frame-turn-back.test.ts 7 of 7 (no build).
- 11:13:31, 6 s, encode 1 (915,427 B, superseded). 11:14:42, 1 s, a look at 3 frames. 11:20:52, 7 s, encode 2 (922,299 B).
- 11:14:48, 133 s, frame-checks lab copy e, part g1 on /tmp/dist-Z3: ends 0.
- 11:17:01, 126 s, part g2 on /tmp/dist-Z3: ends 0.
- 11:19:07, 59 s, part g3 on /tmp/dist-Z3: ends 1, "device bars at share 0.5 of ipad to iphone: the home bar lies on tab-pill".
- 11:20:06, 46 s, rain k058 to k060, capture road, on /tmp/dist-t37: 3 of 3 drawn.
- 11:23:49, 58 s, part g3 on /tmp/dist-t37: ends 0.

e's run (the lines of d7936be1 on a lab copy of frame-checks; the gate's file is not changed):
- g1 and g2 end 0 on Z3; both ended 1 on the old lines.
- g3 is red on Z3 and green on tree 37, so the red is the lab's. At share 0.5 the home bar begins 2.0 px over the bottom in a band of 11 px on both builds; on Z3 one part named tab-pill has a box crossing it, on tree 37 none. Cause not read: UNKNOWN. g3's line is not one e changed.

Rain k060 (iPhone to iPad, the rain kind, capture road), tree 37 against tree 36, MEASURED:
- k058, k059, k060: the same size (1191, 1193, 1194 wide by 834), layout ipad on both, the hashes differ.
- k060: 10,193 px more than 8 levels apart (largest 103), all inside x 470 to 741, y 364 to 540, the rain under the hero cloud; 4,037 px 3 to 8 levels apart inside x 444 to 770, y 333 to 548; 37,949 px 1 or 2 levels apart over the lower frame. k058 and k059 alike (9,322 and 9,314 px over 8 levels of grey).
- By eye at true size: the same picture, the drops in other places. Why the drops differ at one instant: UNKNOWN.

Dec 9's live window clips of the change of size (the lead's question of 10:57): none was made of the size test's stops. Each was drawn by the sweep tool (the page's clock stood still and stepped 2 ticks of 1/60 s a frame), every 2nd frame of 60 a second played 30 a second: real speed. MEASURED from the count lines and draw logs that stand; the clips are gone from disk. One capture clip, size-C-desktop-ipad-capture, ran 3.00 of real speed, said so in its foot and was replaced by ...-capture-30.

Rulings (the lead, 11:19): give back dist-D1 and dist-G1 (done 11:20); the tools seat built Z3 with its cut 484896b9 once at 600,663 B as sent (its measure, nothing drawn, no test), so no turn is spent cutting bytes out of the move; the stage stands its ring entrance on Z3 in one lab branch and this seat reads its files in that join before it builds; then a leaning for row 340's next cell before any draw.

Pushed: lab340h to origin at 11:12 (d08df9d1). Kept: dist-t36, dist-t37, dist-Z3. No test line changed. Nothing merged.

## 11:26 to 11:36 AM MT, Dec 10, 2026 (the pill under the home bar, read; the stage's join, read)

Rulings (the lead, 11:29): this seat's correction on tree 37's ring is taken; the fault rows of tree 37 are the lead's to enter; GO for the read of the tab pill's box at the 9 shares of iPad to iPhone on both builds, no mend; the rain's drops in other places at one instant are no fault (tree 37 carries the rain's slower fall for row 341); dist-t36 may go (given back 11:34).

The read (a lab copy, out/work/size-jump/frame-checks-labe2.mjs, never committed: copy e plus a read of the pill's boxes and one still; CAPTURE road, chrome=1), MEASURED:
- 11:30:57, 58 s, /tmp/dist-t37: ends 0. At share 0.5 (frame 793.5 x 843, layout iphone) one part tab-pill, top 777 to bottom 821; the home bar 841 to 846; 20 px between them.
- 11:31:55, 59 s, /tmp/dist-Z3: ends 1. At share 0.5 two parts: was:tab-pill top -43.9 to 0.1 (the top's part, out by the top) and tab-pill top 807.4 to 851.4, 30.4 px under tree 37's place, its foot 8.4 px under the frame's foot and across the home bar (841 to 846). At 0.5625 the part is 11.9 px low (bottom 834.6, the bar from 840.6: clear), at 0.625 1.8 px low and alone; from 0.6875 as tree 37 within 0.1 px.
- The cause, read: src/ui/frame/slide.ts, `PILL` (leaves 0.4, begins 19/60, rim 6) with `pillAt` and `pillsAt`: toward iPhone the foot's part comes up through the window's foot over shares 0.283 to 0.683 of the move; the layout turns iPhone at 0.5 and the home bar comes with it. At 0.5 the part is soft(0.4583) = 0.4222 of 72 px out: 30.4 px, as measured.
- The commit: 756accbb (8:49 AM, "the tab pill's other form: the foot's part leaves by the foot", by the lead's ruling of 8:27, d). STATED from the log and its diff; g3 was last green at 6:15 AM and not run between.

The stage's join, lab/markBase15 at d341707f (Z3 with the ring's entrance; SIZE_RING 6 beats and its route), read, not built by this seat:
- git diff 44f97888 d341707f names no file of the frame's.
- Owed in the frame's files against 6 beats: tests/size-slide.mjs line 356 (the lab case capture-ring: ROOM 2/7, WHOLE 4/7, BEATS 7); src/ui/frame/clocks.ts line 105 (seatSeen takes the second half of `long`, so on the join an hour's words come over 0.15 beat from 0.65 of its seat); clocks.ts line 72 (a comment). None changed.
- The clash with the stage's cure of the turn back (ac65c281, startLeg; lab/markBase16): main.tsx lines 830 and 831 and slide.ts line 40 mirror over a new move that starts at 0; the cure starts it at the mirror. Together they mirror twice. For the lead to rule.

Dec 9's five clips "as it stands, tree 35": not this seat's. The tool this seat carries (out/work/clip35/sweepclip.mjs) says in its head: "TOOLS, the lead's order of 10:43 AM MT, Dec 9, 2026: the stills of the clip size-asis-tree35".

No test line changed. Nothing merged.

## Dec 10, 2026, 11:37 AM to 11:58 AM MT: ONE CLOCK (lab340j), by the lead's orders of 11:37 and 11:42

Branch lab340j: the stage's lab/markBase16 7a65a60a merged (62cb5a16), then 8599fbd8 and 219619aa. Lab only, no head.

What changed, by file and line (62cb5a16 to 219619aa):
- src/app/main.tsx: `slideLeft` and `slideTurn` out (old lines 448 to 456), `slideWay` reads the move's place (line 500), no `back` handed (line 518), `sizeTo` keeps only `slideOld` (old lines 828 to 832, now 833). Lines 491 to 496 (219619aa): the step's own frame on a turn back reads the standing move by the mover's rule; no state.
- src/ui/frame/slide.ts: `SlideNow.back` (line 32) and `clockShare` (old lines 35 to 40) out; `clockAt = now.share` (line 234). Frame.tsx lines 28 and 371.
- src/ui/frame/clocks.ts: the comment at lines 72 to 74; `seatSeen` (lines 101 to 103 its comment, line 106 the rule): an hour's words come over the whole of `long`, 0.3 beat of the 6, where they came over its second half, 0.15 beat.
- tests/size-slide.mjs line 343 (comment) and line 356: ROOM 2/6, WHOLE 4/6, BEATS 6 (were 2/7, 4/7, 7).
- tests/frame-turn-back.test.ts, by the lines of the file as it stood (5e48ed36): 1 to 6 the head; 9 and 11 to 14 (`clockShare`, `now`, `turned`) out, `mirror` in; 20 to 53 three tests of `clockShare` out with the function; 57 to 59, 69, 70, 73, 84, 85, 98 to 103 the same numbers written by `mirror`; 82, 90, 95 words; new lines 46 to 58 a test that a reading stands where it stood (iPad and Desktop, iPad and iPhone). 5 tests (were 7).

Turns (all on the queue; clock read from each turn's own line):
| part | start | seconds | result (build) |
| N49 tsc, vitest five files | 11:42:29 | 12 | 0 errors; 80 of 80 (8599fbd8's tree) |
| N50 build, bytes | 11:43:36 | 9 | /tmp/dist-J1 = 8599fbd8: 619,637 B as sent |
| N51 lab copy 6, inside-back-read | 11:44:10 | 103 | /tmp/dist-t37: 9 ok, 3 FAIL |
| N52 the same | 11:45:53 | 104 | /tmp/dist-J1: 8 ok, 4 FAIL (the step's own frame) |
| N53 tsc, vitest five files | 11:49:57 | 11 | 0 errors; 80 of 80 (219619aa's tree) |
| N54 build, bytes | 11:50:28 | 8 | /tmp/dist-J2 = 219619aa: 619,694 B as sent |
| N55 lab copy 6, inside-back-read | 11:50:51 | 104 | /tmp/dist-J2: 11 ok, 1 FAIL |
| N56 the clip's encode | 11:55:05 | 6 | 845,132 B, 4.0 s, 2824 by 868 |
| N57 tests/size-slide.mjs capture-ring (the tree's file) | 11:56:16 | 99 | /tmp/dist-J2: 32 ok, 0 FAIL |

MEASURED on J2 (inside-back, 1408 to 1260, back at stop 8; one stop 0.025 bars of the page's motion time):
- The move there stands at share 0.1085 at stop 8 (motion time 0.3121 bars). The move back reads 0.876 at stop 9 (0.3371), then 0.8927, 0.9093, 0.926, 0.9427, 0.9593, 0.976, 0.9927 (stop 16, 0.5121); at rest from stop 17 (0.5371). 0.9 s from the turn to rest; tree 37 is at share 0.570 at stop 24.
- No ring body at any stop 9 to 24 (all 16 stills looked at; pixels changed by more than 40 levels from the stop before, x 300 to 1000, y 0 to 620: 14,007 at stop 10, 14,556 at 12, falling to 1,684; tree 37 goes 9,359 to 26,045 at stop 14).
- No hour's word on a reading (the lab copy 3 line: none; tree 37 fails it, stops 9 to 19).
- The tab pill, 40 by 8 px from 10 to 50 px right of its middle: 81 to 82 before the turn, 72 to 75 after, never paler than 75; tree 37 99 to 153 at stops 14 to 21.
- The one FAIL (lab copy 4, "nothing seen loses 0.2 or more at the change or in the next frame"): the list's first row reads 0.495 at stop 8, 0.03 at stop 9, 0.53 at stop 10. The mover sets the back leg from the old move's share at the new frame's time, so stop 9 is the old move one stop on. Not changed; the lead's to rule.
- On J1 (8599fbd8, before 219619aa) the frame laid at the step stood at way 0: reading:pressure 944.7, 409.4 to 868, 184.2 to 1040.3, 450.

Priced by reading, not built: the tab pill under the home bar toward iPhone. One number, src/ui/frame/slide.ts line 52, `PILL.begins` 19/60 to 27/60. By arithmetic the least that clears is 26/60; at 27/60 the pill's foot is 4.9 px clear of the home bar at the worst share (0.409, where the bar's top enters the window).

## Dec 10, 8:44 to 9:14 PM MT: the 12:01 order's draws (a), (b), (c), the knob, and the Map chip cell (D426)

Lab only, no head. Builds: /tmp/dist-t37 (939550c6), /tmp/dist-J2 (219619aa), /tmp/dist-P27 (lab340p 500a5a8e), /tmp/dist-chip (lab37chip 84f42913). Lab copies under out/work/ (not committed): size-jump/frame-checks-labe3.mjs, size-jump/size-slide-lab7.mjs, clip35/capmove2.mjs; no line of judgement changed in any.

| turn | start | s | result |
| --- | --- | --- | --- |
| N58 frame-checks lab e3, part g3, iPad to iPhone, shares 0 to 20 of 40 | 8:44:04 | 126 | /tmp/dist-J2: exit 1 |
| N59 the same, shares 21 to 40 | 8:46:11 | 83 | /tmp/dist-J2: exit 1 |
| N60 the mirror, 21 shares | 8:47:34 | 104 | /tmp/dist-J2: exit 0 |
| N61 size-slide lab 7, pad-phone-back-read | 8:49:18 | 111 | /tmp/dist-J2: 11 ok, 1 FAIL |
| N62 the same | 8:51:09 | 106 | /tmp/dist-t37: 10 ok, 2 FAIL |
| N63 tsc, vitest on my five files | 8:52:55 | 11 | lab340p 500a5a8e: 0 errors, 80 of 80 |
| N65 capmove2, the land's Map move, 7 instants, scale 2 | 8:53:06 | 117 | /tmp/dist-t37: exit 0 |
| N64 build and bytes | 8:55:03 | 8 | /tmp/dist-P27: 619,692 B as sent |
| N66 frame-checks lab e3, iPad to iPhone, shares 0 to 20 | 8:55:21 | 129 | /tmp/dist-P27: exit 1 |
| N67 the same, shares 21 to 40 | 8:57:30 | 83 | /tmp/dist-P27: exit 0 |
| N68 the mirror, shares 8 to 20 of 20 | 8:58:53 | 87 | /tmp/dist-P27: exit 0 |
| N69 size-slide lab 7, phone-pad-jump, chrome=1 | 9:00:20 | 101 | /tmp/dist-J2: 36 ok, 0 FAIL |
| N70 tsc, vitest on the five files that name the cross | 9:02:01 | 8 | lab37chip 84f42913: 0 errors; 35 ok, 3 FAIL, 1 todo |
| N71, N72 capmove2, Map kind move, frames 56 to 126 by twos | 9:02:09 | 144 + 16 | /tmp/dist-t37: 36 of 36 |
| N73 whole stills at frames 90, 119, 120, 121 | 9:04:49 | 27 | /tmp/dist-t37: 4 of 4 |
| N74 frame-checks lab e3, shares 0.475 and 0.5 | 9:05:16 | 43 | /tmp/dist-J2: exit 1 |
| N75 the same | 9:05:59 | 41 | /tmp/dist-P27: exit 0 |
| N76 build and bytes | 9:06:40 | 8 | /tmp/dist-chip: 603,403 B as sent |
| N77, N78 capmove2, frames 56 to 126 by twos | 9:07:08 | 144 + 19 | /tmp/dist-chip: 36 of 36 |
| N79 whole stills at frames 90, 119, 120, 121 | 9:09:51 | 28 | /tmp/dist-chip: 4 of 4 |
| N80 the chip clip's encode | 9:11:25 | 1 | 226,252 B, 3.6 s, 1488 by 496 |

MEASURED, (a) cell P27 (`PILL.begins` 27/60, src/ui/frame/slide.ts line 52, alone on 219619aa), CAPTURE road, iPad to iPhone, 41 shares:
- The check's line "the home bar lies on tab-pill" (tests/frame-checks.mjs line 763) is written at 6 shares on both: J2 at 0.4 to 0.525, P27 at 0.25 to 0.375. On P27 the home bar's top (841.7 to 842.4) is below the frame's foot (836.8 to 839.7) at all six. The home bar is inside the frame from share 0.45 on both.
- Pill's foot to the home bar's top inside the frame: J2 -25.4 (0.45), -18.0 (0.475), -10.4 (0.5), -3.2 (0.525), then clear; P27 +14.2, +17.3, +18.9, +19.0, falling to 9 at rest. The line priced earlier by reading ("4.9 px clear at 27/60") is replaced by these.
- Toward iPad (the mirror), the pill's top against its rest 44: share 0.8 J2 43.9, P27 18.1; 0.85 J2 44.0, P27 34.3; 0.9 J2 44.0, P27 42.5; 0.95 and 1 both 44.0. The pill enters the frame at 0.65 on P27, 0.5 on J2.
- Bytes as sent 619,692 (J2 619,694): over 614,400 by 5,292, over 612,097 by 7,595. My five test files 80 of 80, tsc 0 errors.

MEASURED, (b) the turn back iPad to iPhone and back at stop 8, LIVE WINDOW, J2 and tree 37 alike unless said:
- The pair is a jump: one layout at a time, no leaving copy of any part. Only iPad has hours 3, 5, 7, 9, 11, 13; only iPhone has its readings block.
- Stops 1 to 8 (share 0 to 0.286): place, hero, search control and tab pill seen; days, hours, readings, ring, now-mark at 0. On the stills the canvas ring and the week's icons lie over the hero's number and its "Feels like" line.
- At the turn the iPad layout stands at once; days, readings, now-mark and ring go 0 to 1 in one stop (lab line "nothing unseen stands whole": 40 instances, both trees); the tab pill steps 742 px in one stop; the six iPad-only hours stand at 0.
- J2: the back leg reads share 0.674 at stop 9, the six hours come over stops 11 to 15, rest at stop 16. Tree 37: the move restarts at share 0 at stop 9 and still runs at stop 36.

MEASURED, (c) the mirror iPhone to iPad, the home bar:
- CAPTURE road: none at any share over 0 (J2 20 shares; P27 shares 0.4 to 1).
- LIVE WINDOW with chrome=1: no device bar at any of 38 stops, the iPhone rest included; the bars are drawn only under a size given by name (src/ui/frame/chrome.ts line 37).

MEASURED, the Map knob (tree 37, the land's move /map kind=rain to kind=snow, Desktop, from bar 2.5, 240 frames, scale 2):
- Frames 104 to 107: left 70px, box (603, 698, 14, 14), ring 3 px, no swell; no pixel of the knob's box changes by more than 1 level between 105 and 106.
- The place named to me (x 616 to 619, y 702 to 704) read as still pixels changes by 39 to 41 levels at 105 to 106; it lies on the map's body. Pixels changing by 24 or more over the whole frame: 518,995 (104 to 105), 952,271 (105 to 106), 77,245 (106 to 107).
- The swell starts between frames 120 and 121.

MEASURED, the Map chip cell (lab37chip 84f42913 = 939550c6 plus 'map' in `OF_THE_PLACE`, src/ui/screens/shared/move.tsx line 14, the screens' file, by the lead's order), CAPTURE road, true size:
- Tree 37: between frames 119 and 120 these change in one frame: the chip's words (61° Rain to 27° Snow), the date (June 18 to January 15), the headline's time (1:00 PM to 7:10 AM), the eight hour marks and the track's colours.
- Cell: frames 62 to 118 draw every Map part twice; headline, place, layer row, legend and time bar read 0.967 down to 0.033 on the side left and the rest of 1 on the other; the chip's part reads 1 on both. Words lie on words wherever the kinds differ (date, chip, headline's time, hour marks). No cut at 60 or at 120.
- tests/screens-move.test.ts lines 68, 86 and 121 (the screens') go red: each expects a Map part at 1 through a move. No expectation changed.
- Bytes as sent 603,403 (tree 37: 603,402).
- On both builds the land's look flips between two colours through frames 62 to 96 of those drawn (the land's).

UNKNOWN: whether a viewer sees the plain ground kept at the step itself in (b); why the ring and icons lie over the hero on the jump; whether the film's own road shows the land's flips.

Held, not built: the row's dip at the turn back (the lead's 12:01 PM ruling stands).

## 9:20 to 9:50 PM MT, Dec 10, 2026 (D440 item 3: the ring over the hero, traced; D441: cell PD, the bytes, line 763)

Orders (the lead): D440, about 9:20 PM: the chip cell stops; P27 and line 763 wait on his look; trace by measuring draws why the canvas ring and the week's icons lie over the hero on the live jump iPad to iPhone, and name the ONE mend with its expected wrong before any build. D441, about 9:36 PM: one cell, `PILL.begins` by the direction of the change; name the byte give-backs in three lines; send line 763 as it stands; the chip cell stays stopped; rows 518 and 519 are his.

Turns (all on the queue; clock read from each turn's own line):
| part | start | seconds | result (build) |
| N82 lab copy 8, pad-phone | 9:25:03 | 81 | /tmp/dist-J2: 38 ok, 0 FAIL |
| N83 the same | 9:26:24 | 77 | /tmp/dist-t37: 38 ok, 0 FAIL |
| N84 lab copy 8, phone-pad-jump | 9:32:16 | 106 | /tmp/dist-J2: 36 ok, 0 FAIL |
| N85 tsc, vitest five files | 9:41:28 | 10 | 0 errors; 80 of 80 (5a90aeeb) |
| N86 build and bytes | 9:41:59 | 7 | /tmp/dist-PD: 619,709 B as sent |
| N87 frame-checks lab copy e3, toward iPhone, shares 0 to 20 of 40 | 9:43:01 | 128 | /tmp/dist-PD: exit 1, line 763 at 6 shares |
| N88 the same, shares 21 to 40 | 9:45:09 | 90 | /tmp/dist-PD: exit 0 |
| N89 the same, toward iPad, shares 8 to 20 of 20 | 9:46:39 | 92 | /tmp/dist-PD: exit 0 |
| N90 build and bytes of the stage's join alone (62cb5a16) | 9:48:11 | 8 | 619,761 B; the folder removed |

Lab copy 8 of the size test (scratch, /tmp/wt-h/out/work/size-jump/size-slide-lab8.mjs): copy 7 plus a read of the stage's ring and week plates and of the boxes of the hero's and the place's words. No line of judgement changed.

MEASURED, the jump iPad to iPhone, LIVE WINDOW (1194 x 834 to 393 x 852 in one step), J2 and tree 37 alike within 4 px:
- iPad rest: ring (598, 370) reach 183. Stop 1: ring (196.6, 122) reach 60.2, iPad's ring times 393/1194. The seat handed for iPhone is (195, 436) reach 120; the ring rests there from stop 26.
- The hero's words stand whole at iPhone's rest from stop 1: "82°" ink x 22 to 185, y 84 to 195; the "Feels like" line's ink y 213 to 224.
- The ring's circle crosses the ink of "82°" at stops 1 to 13 and of the "Feels like" line at stops 6 to 15; the date line's box at stops 1 and 2. On the stills the sculptures touch the line through stop 16; clear at 18.
- Plates' row (J2): y 236.7 at stop 1, width 36.6; rest 678.4, width 49.3. The icons lie on the "Feels like" line at stop 1.
- The ring's own words and the day words in the page are at 0 through stop 19, 0.091 at stop 20.
- The move is 25 stops, share 0.0407 a stop: 2.46 beats.
MEASURED, the jump iPhone to iPad, LIVE WINDOW, J2:
- Ring (595.1, 427.5) reach 120 at stop 1 to (596.9, 369.4) reach 183 at stop 26. The hero travels, "82°" box (8.5, 47) to (32.5, 103); never crossed.
- Day words against their plates: the first day's 32 px right at stop 1, 90 px at stop 13, within 3 px at stop 26; the seventh's 35 px right at stop 1, 54 px left at stop 15. "WED 79° 55°" is cut by the window's right edge at stop 1. Taken to be the row's dip the lead holds; not touched.
- My line sent before this draw (the ring starting large below the foot) was wrong.

STATED, the cause: two clocks on one picture. The cut (src/ui/frame/slide.ts lines 204 to 211 on 219619aa, row 444) lets nothing travel on a jump that narrows under JUMP_FLOOR and stands place, hero, tab pill and search field whole from the first frame. The stage follows kit/spec/MOTION.md 9.3, the camera from one layout's rest values to the next, so iPad's world seen in the 393 window eases to iPhone's seat under a hero already standing there. The tab pill's 742 px step at the turn is in the same cut, the frame's lines.

The ONE mend named (not built, not said to work): on a cut the world is cut with the frame, at the seam src/capture/drawn.ts lines 708 to 711 (`reflowNow`). Its expected wrong as sent: the ring and plates stand 1.9 s without their words; nothing travels, a stand and a fade, and 9.3's camera line is not followed on a jump (the lead's ruling needed); sky, sea and rain read the same seam and would turn in the jump's frame; the ring still steps in one frame at the jump; the turn back inside a cut and the stage's tests UNKNOWN. Not chosen: 'hero' out of the standing list (1.9 s without the temperature; tests/size-slide.mjs lines 81 and 299).

MEASURED, cell PD (lab340pd 5a90aeeb, on lab340p: `PILL.narrows` 27/60 where the window narrows, `PILL.begins` 19/60 where it widens; src/ui/frame/slide.ts alone), CAPTURE road:
- Toward iPhone, 41 shares: the reads are P27's line for line. Line 763 red at 0.25 to 0.375 with the home bar below the frame's foot; inside the frame clear by 14.2 px or more.
- Toward iPad, shares 0.4 to 1: the reads are J2's line for line; the stills at 0.8 and 0.9 are J2's byte for byte.
- tsc 0 errors; five test files 80 of 80. Bytes as sent 619,709: 5,309 over 614,400.
STATED: the two ways are no mirrors now; at a turn back the foot's part could step about 35 px and the top's about 45 px (0.48 of a road of 72 and 94 px). Not drawn: no case turns a staged size back inside the move.

Bytes, MEASURED: tree 37 603,402; Z3 615,506; the stage's join alone 619,761 (4,255 B); J2 619,694; P27 619,692; PD 619,709. The give-backs named are estimates of 10:47 AM (about 3,380 B in all) and do not bring the line under.

Line 763 of tests/frame-checks.mjs, sent as it stands with lines 743, 744 and 748. Not changed. A cross wholly outside the frame is what "inside the frame only" would stop catching: P27 and PD at share 0.3 (bar 842.1 to 847.1 under a foot at 837.9; pill 824.1 to 868.1). It would still catch J2 at 0.5 (bar 841 to 846 in a frame 843 high; pill 807.4 to 851.4).

Pushed: lab340pd (5a90aeeb). No test line changed. Nothing merged. Kept: dist-t37, dist-J2, dist-P27, dist-chip, dist-PD.
