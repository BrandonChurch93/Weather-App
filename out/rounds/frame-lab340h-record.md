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
