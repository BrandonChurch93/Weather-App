# The opening on a card that cannot play it

Dec 11, 2026. The frame's note for the lead's D530 (GO as a first form, about 4:41 PM MT).

## The kit's lines

- kit/spec/MOTION.md line 111: "live, motion time advances by the real time between two drawn frames, and by no more than 0.1 s for any one frame, a starting number."
- kit/spec/MOTION.md line 1126 (Opening, first launch, 2 bars): "Beat 1: the icon's deep blue fills the frame, the glass cloud holds where the icon was, and the place and the temperature are there in type from the first frame when data is on hand; numbers are never held back for the show."
- kit/02-SUBJECT.md line 119: "the first paint holds the sea, the sky, the type and the sculpture of the kind in view, behind a truthful opening and never a spinner."

## What was measured

All on one machine that draws in software (no graphics card), a fresh page, the plain address `index.html`, 1356 by 848, a live window. A frame of the page costs about 2.4 to 3 s there.

| Tree | Cover gone | The opening | The page whole at rest |
|---|---|---|---|
| main before (c58fac24), FH01 | 28.9 s | beat 2 near 70 s, sky from about 80 s, sculpture forming at 150 s | about 190 s (0.1 beat a frame, 80 frames) |
| first launch head (8c0df6b4), FH02 and FH04 | 18.1 s | the same pace: beat 1.1 at 49 s, 2.0 at 70 s, 3.0 at 99 s | not reached in 110 s |
| this form (82340ef7), FH06 and FH07 | 16.8 s | ended by the page at its third frame | on the still asked at 27.7 s (FH06) and at 30.8 s (FH07) |

Why 80 frames: 8 beats at 105 beats a minute are 4.57 s; with no more than 0.1 s taken from a frame that is 46 frames at the least, and the page's own count there was 0.1 beat a frame.

## The form

`createSlowOpening` in src/app/hold.ts. The page tells it the wall's seconds at each frame it shows while the opening runs. When 2 frames running were each shown more than 5 caps (0.5 s) after the one before, the page ends its opening as a visitor's tap does (MOTION 9.3), and the next frame is the page at rest. `window.drawn.openingCut()` says whether a page did.

- A card at speed never fires it: tests/frame-slow-opening.test.ts (120 to 10 frames a second through 600 frames; frames exactly 0.5 s apart; one long frame alone; long frames that do not run).
- Both numbers (5 caps, 2 frames) are first numbers.

## Its fault, known

Between the frame that ends the opening and the next one the page's words stand at rest over the opening's blue, with no world and no glass (FH06: the still asked at 22.8 s and taken at 27.7 s). How long: not timed finer than the stills, between about 5 and 13 s on that machine. To mend next: the cover stays, with its type and bar, until the world's first frame is drawn.
