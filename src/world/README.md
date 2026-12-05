# The world's drawer

`pipeline.ts` holds the order of passes and the targets; each part's own text and numbers live in its folder.

## Builder's views

The diagnostic views of `kit/04-LOOK.md`, section 9, are the kit's list. Beside that list this drawer answers one
view of its own, for a builder and for one test. It is not a visitor's feature: like every `diag` it is ignored
unless the mode is `capture`, and no menu offers it.

| view | what it shows | who uses it |
| --- | --- | --- |
| `diag=no-glow` | the same frame with the glow left out (`light/bloom.ts`, `NO_GLOW_VIEW`) | `tests/no-veil.test.ts` sets it beside the frame with the glow; a builder reads what the glow alone adds |

## What the mirror hands the water

- `uMirror`: the mirrored draw's colour, with small copies.
- `uMirrorDepth`: the mirrored camera's depth of what was drawn into the mirror. The mirror's size, read to the
  nearest texel, no small copies, 0 near to 1 far, 1 where nothing was drawn.
- `uMirrorNearFar`: the nearest and the farthest the camera draws, metres. Metres along the view:
  `near * far / (far - d * (far - near))`.

## Lab tools

- `node lab/glass/pass-times.mjs <size> <frames> [live [seconds to settle]]`: a frame's cost by draw call, in
  capture or on the live page.
- `python3 lab/glass/wall-profiles.py`, `python3 lab/glass/seam-profiles.py`: the wall's lines and the seams
  against the approved picture.
