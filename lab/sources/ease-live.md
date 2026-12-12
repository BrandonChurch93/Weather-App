# A changed answer on a Live page: what moves, and how (first form, Dec 11, 2026)

The lead's order of 3:03 PM MT, point 3: every value in the data's rows that changes in one frame on a late or changed
answer, each as a first form that runs.

## What changed in one frame before (READ in the source)

| Value | Where it is read | What happened on a new answer |
|---|---|---|
| `now.temp`, `wind.speed`, `wind.gust`, `wind.dir`, `wind.deg`, `hum.value`, `hum.visibility`, `air.cover`, `air.visibility`, `air.rain`, `pres.value` (raw numbers) | the stage (`AIR_FROM_VALUES` of `src/scenes/now/settings.ts`, the needle, the vane, the gauge) | the new number in the next frame |
| the Map's cloud banks | `src/world/cloud-banks/index.ts` | the new hour's field in the next frame, and a late first field in one frame |
| a chip's temperature across NOW and step 1 | `src/data/load.ts` | the forecast's own value at step 1 (`lab/sources/step-seam.md`) |

## The first form

- `src/data/easeLive.ts`: on a Live page the raw numbers above go from the old answer to the new one over `EASE_MS`
  (2,000 ms), eased; a bearing goes round by the shorter way. The words are the new answer's at once (the interface
  changes its numbers by its own fade). A first arrival and a change of place are not eased (the place's own move
  carries them). A made page (Showcase, a recorded day, capture) is never eased: its frames are the same as before.
- `src/world/cloud-banks/index.ts`: one hour's field crosses to the next's over `BANKS.cross.bars` (0.5 bars), and a
  first field that lands late fades up as long; whole at once on a capture page.

## DECIDED BY ME

- Reduced motion keeps the ease: MOTION M10 forbids jumps, and a number that arrives in one frame is a jump.
- 2,000 ms is a starting number.

## LACKS

- The Temperature layer's colour and the Wind's marks are the land's (its own cross, on main since c9abe5eb).
- The kind of sky (a word) still changes whole; the world's change of kind carries it (the stage's, on main 6a8a23ca).
- A second step of the time bar inside a banks' cross starts from the field the first was going to.
- No test draws the banks' cross on a card; the cross's arithmetic is tested (`tests/cloud-banks.test.ts`, `tests/land-cross.test.ts`).
