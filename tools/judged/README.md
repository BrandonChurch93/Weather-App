# The judged rows of a unit

`npm run unit -- <unit>` reads one small JSON file: `tools/judged/<unit>.json`, or the file given with `--rows <path>`. It says how each of the unit's four fixed stills and its clip is drawn (`kit/07-QUALITY-BAR.md`, Judged stills and frames; `kit/02-SUBJECT.md`, The units). Where the rows finally live is the lead's to say: the tools read whatever path they are given.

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
- `regions`, optional: named boxes in shares of the frame, 0 to 1 from the top left, cut at full size from the still and from the approved picture by `npm run crops` and `npm run pack`.
- `scale`, optional on any row: the device scale the frame is drawn at, at most the size's pixel ratio (which is what is used when it is left out). A clip drawn at scale 1 takes about a fifth of the time; its record says the format it was drawn in.
- `clip`: `firstFrame` (0 when left out) and `frames`, the clip's length. `parts`, optional, cut the clip with no gap; a motion sheet is made for each. `sheetFrames` (16 when left out) is how many frames the motion sheets hold in all, evenly spaced in each part with the part's first and last frame among them.
- `"provisional": true` marks rows that are not the judged ones. The pack made from them says so.
- A unit's still is a frame of its own clip. Where the clip starts with a cued event (the bow of `rainbow` shoots on the cue `bow.shoot`), every row of the unit, stills and clip, carries the same `before` step that sets the cue, or a still is a frame of the natural schedule and not of the clip (the stage's builder, Dec 5, 2026).
- Where the rows are read from: the file given by `--rows`; else `config/showcase.json`, `units[<unit>]`, once every still of the unit there has a whole frame number (the kit's judged list, written by the lead; the stills and the clip there then carry the same fields as here, beside the `shows` they already have, and `fps` is `film.fps`); else `tools/judged/<unit>.json`. `npm run unit` and `npm run seq` print which was read.
