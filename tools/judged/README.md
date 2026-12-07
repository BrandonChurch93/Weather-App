# The judged rows of a unit

`npm run unit -- <unit>` reads the unit's rows from `config/showcase.json`, `units[<unit>]`: the config is the one table, and since Dec 5, 2026 it holds all 41 units, so no rows file stands in this folder (the provisional `rainbow`, `week`, `desk`, `stage` were removed that day). A file given with `--rows <path>` is still read, for a trial; it has the shape below. It says how each of the unit's four fixed stills and its clip is drawn (`kit/07-QUALITY-BAR.md`, Judged stills and frames; `kit/02-SUBJECT.md`, The units). Where the rows finally live is the lead's to say: the tools read whatever path they are given.

```json
{
  "unit": "rainbow",
  "fps": 60,
  "stills": [
    { "id": "desktop", "size": "desktop", "route": "", "query": "", "frame": 240, "key": "desktop-01", "compare": "camera" },
    { "id": "closeup", "size": "desktop", "query": "ui=0", "frame": 240, "key": "showcase-rainbow", "compare": "look",
      "regions": [ { "name": "glass", "box": [0.3, 0.1, 0.7, 0.55] } ] }
  ],
  "clip": { "size": "desktop", "scale": 1, "route": "", "query": "", "firstFrame": 0, "frames": 600, "sheetFrames": 16,
            "parts": [ { "name": "bow.shoot", "firstFrame": 0, "frames": 120 }, { "name": "loop", "firstFrame": 120, "frames": 480 } ] }
}
```

- `fps` must be `film.fps`: every frame number counts from 0 at that rate.
- `stills`: as many as the unit has in `units` of the config, in that order. `id` is a plain name and names the files. `size` is `desktop`, `ipad` or `iphone`. `frame` is the frame drawn.
- How a row is drawn: a fresh page at `/?mode=capture&size=<size>&<query>#/<route>`, then `window.drawn.frame(<frame>)`. `query` may not name `mode` or `size`. Where a query cannot say it, `"before": [ { "call": "setAddress" | "setMove" | "setCues", "args": [...] } ]` is run on `window.drawn` after the page is ready and before the frame.
- `key` is the approved key the still is judged beside, and `compare` says how: `camera` (the same view from the same camera), `look` (a look comparison, not a camera match), or `none` (no approved picture: judged alone, and `key` is left out).
- `regions`, optional: named boxes in shares of the frame, 0 to 1 from the top left, cut at full size from the still and from the approved picture by `npm run crops` and `npm run pack`. A region may say `"against": "whole"` where the approved picture is of that region's thing alone (a free icon): then our crop is magnified by the largest whole number that keeps it no larger than the approved picture, its pixels kept and never smoothed, and the approved picture is given whole at its own pixels; the number is printed, recorded and written in the pack.
- `scale`, optional on any row: the device scale the frame is drawn at, at most the size's pixel ratio (which is what is used when it is left out). A clip drawn at scale 1 takes about a fifth of the time; its record says the format it was drawn in.
- `clip`: `firstFrame` (0 when left out) and `frames`, the clip's length. `parts`, optional, cut the clip with no gap; a motion sheet is made for each. `sheetFrames` (16 when left out) is how many frames the motion sheets hold in all, evenly spaced in each part with the part's first and last frame among them.
- `"provisional": true` marks rows that are not the judged ones. The pack made from them says so.
- A unit's still is a frame of its own clip. Where the clip starts with a cued event (the bow of `rainbow` shoots on the cue `bow.shoot`), every row of the unit, stills and clip, carries the same `before` step that sets the cue, or a still is a frame of the natural schedule and not of the clip (the stage's builder, Dec 5, 2026).
- Where the rows are read from: the file given by `--rows`; else `config/showcase.json`, `units[<unit>]`, once every still of the unit there has a whole frame number (the kit's judged list, written by the lead; the stills and the clip there then carry the same fields as here, beside the `shows` they already have, and `fps` is `film.fps`); else `tools/judged/<unit>.json`. So where the config and a file here both hold a unit, the config wins, and the file is read only when it is named by `--rows`. `npm run unit` and `npm run seq` print which was read.

## The newer shapes (Dec 5, 2026)

Each is held in a row only where the row gives it: a row without them is drawn, keyed and recorded as before.

```json
{
  "unit": "week", "fps": 60,
  "stills": [ { "id": "closeup", "size": "desktop", "route": "week", "query": "ui=0", "frame": 480, "compare": "none",
                "before": [ { "call": "setCues", "args": [[]] }, { "call": "setHand", "args": [null] } ],
                "notDrawable": "no close-up view of the pillars exists" } ],
  "clip": { "size": "desktop", "scale": 1, "route": "week", "firstFrame": 0, "frames": 720, "parts": [
    { "name": "pillars-rise", "firstFrame": 0, "frames": 240, "move": { "from": "/", "to": "/week", "startedAtBars": 0 } },
    { "name": "loop", "firstFrame": 240, "frames": 480 } ] }
}
```

- `before` takes these calls on `window.drawn`: `setAddress`, `setMove`, `setCues`, `setHand`, `setReducedMotion`, and the dotted `touch.hover` and `touch.press` (a dotted name is walked: `window.drawn.touch.hover(...)`). A call the page does not have is not skipped: the row is printed NOT DRAWABLE with what the page holds in its place (`window.drawn.setReducedMotion is undefined on this page`).
- `move`, on a still, on the clip or on a part of it: `{ "from": "/address", "to": "/address", "startedAtBars": n, ... }`, handed to the page as written. Every frame of the row is then drawn by `window.drawn.setMove(move, null, bars)` in place of `frame(n)`. The bars of a frame are the runtime's own: the tool calls `frame(n)` once for that frame number, reads `info().motionTime`, and hands that number on (no bar length is written in a tool). The record holds `drawnBy`, `bars` and the `move` the page reports. A part with no move of its own takes the clip's.
- A part at its own address: a part may carry its own `route` and `query`; where it has none it takes the clip's. Each such part is drawn on its own page; the frames of one part share that page.
- `steps`, on a part: `{ "word": "step", "from": 0, "to": 24 }`. Each frame of the part is drawn at its own address by `window.drawn.setAddress("/<route>?<query>&<word>=<value>", null, bars)`, the value spread evenly from `from` on the part's first frame to `to` on its last, to the nearest whole number. The part's `query` may not name the word itself.
- `notDrawable` (or the drafts' `notDrawableYet`), on a still, the clip or a part: the row's own words for what is missing. The row is not asked of the page; it is printed NOT DRAWABLE with those words, `unit.json` holds them, `sheet`, `crops` and `compare` leave it out and say so, and the pack says it in its README.
- A view the page does not know. The page takes any `diag` word: `info().diagnostic` echoes it, the address keeps it, and `info().world.view` says `stage` whether the view exists or not. So the tool asks the pixels: for a row with `diag=<name>` it draws the row's frame with the view and with none (`setDiagnostic`), and where the two are the same pixel for pixel the row is NOT DRAWABLE, with `info().diagnostic` and `info().world.view` in the line. A query word the page does not read (`icon=I17`) is dropped from `info().address`; so is a word at its default (`layer=rain`), which is why a dropped word alone refuses nothing.
- A run with a row NOT DRAWABLE ends 1 when nothing else is owed (75 while frames are owed).

## The film's rows (units `street`, `stage`, `desk`)

```json
{
  "unit": "desk", "page": "film", "fps": 60,
  "stills": [ { "id": "room-dark", "size": "1920x1080", "frame": 3321, "key": "film-desk", "compare": "look" },
              { "id": "typed-prompt", "size": "1920x1080", "frame": 270, "count": "prompt", "compare": "none" } ],
  "clip": { "size": "1920x1080", "firstFrame": 3291, "frames": 686, "parts": [ { "name": "dark-to-strike", "firstFrame": 3291, "frames": 549 }, { "name": "strike-to-glow", "firstFrame": 3840, "frames": 137 } ] }
}
```

- `"page": "film"` on the rows (the drafts' object with `"address": "/film.html?..."` is read as the same). Only `street`, `stage` and `desk` take it. In the config it stands on the unit (`units[<unit>].page`) or on each of the unit's stills and its clip; a unit is drawn on one page, so some rows with it and some without is refused.
- `scale` is left out of a film row: the size names it. A clip drawn at half size is `"size": "960x540"`, not `1920x1080` with `"scale": 0.5` (refused).
- The page is `film.html` served from `out/work/film-build/`, built by `flock /tmp/heavy.lock node tools/film.mjs --build-only`, never `npm run build` (D28). The tools open `/film.html?mode=capture&size=desktop` in a 1920x1080 page; a frame is reused while that build's hash stands, not `dist/`'s.
- `size` is `1920x1080`, `960x540` or `3840x2160` (device scale 1, 0.5, 2). `npm run unit -- <unit> --size 960x540` draws the unit's rows at another of the three without changing the rows.
- `frame` is the film's own frame, 0 to 6599 at 60 a second, drawn by `window.drawn.frame(n)` there. With `"count": "prompt"` it is a frame of Part 0 (0 to 446), drawn by `window.drawn.promptFrame(n)`.
- No `before`, `move`, `route` or `query`: the film sets its own address, move and cues. `regions`, `key` and `compare` as on any row.
- The record of a film frame holds `screenshotSha256` (the PNG's own hash; the page has one picture, the screenshot) and `film`, which is `info().film` (`frame`, `part`, `shot`, `promptFrame`), with `filmBuild`. `format` in it is the app's inside the film, not the frame's.
- A still may lie outside its unit's clip on these three units (D253 e): it is drawn, `unit` prints it, `unit.json` holds `outsideClip`, and the pack's README says in plain words that the still is not a frame of the clip.
- The tools do not call `usePanes`: a frame is the film's page as it draws with no pane passes handed to it.

## The loop check

`npm run unit -- <unit> --loop` (or `--only loop`) draws the first frame of the clip's part named `loop` and the frame one loop later (the part's length on), and compares them (`kit/spec/MOTION.md`, 2.1).

- Where the page has the view `raw` (asked as `diag=raw`; told as any view is, above) the two are held to be the same pixel for pixel.
- Until then the page as drawn is read, where a grain follows the frame number: the largest difference of 255 and the count of pixels over 3 are printed, and the loop HOLDS when no pixel is over 3.
- `unit.json` holds `loop` (`view`, the two frames, `largestOf255`, `pixelsOver3`, `pixelsDiffer`, `pixels`, `holds`); the two pictures are in `out/work/unit/<unit>/loop/`. A broken loop ends the run 1, and so does a loop whose row is not drawable (the check is then not made, and the run says NOT DRAWABLE with the row's words).
