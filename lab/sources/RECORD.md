# Source record, Phase 0 steps 15 and 16

Written Dec 4, 2026, 11:56 PM MST. Every line is labelled MEASURED, STATED or UNKNOWN.

## The source check (step 16)

- The page: `lab/sources/index.html` with `sources.js`. The runner: `node lab/sources/run.mjs` (this machine's Chromium 159.0.8154.6, headless, through playwright-core, from a local static server). `--url <address>` runs the deployed page, `--rounds 3` repeats the NWS addresses, `--record` writes a recorded day.
- Runs so far, all MEASURED from `http://127.0.0.1`: `results/20261205T0638Z-local` (Dec 4, 11:38 PM MST, with the recorded day), `20261205T0651Z-local`, `20261205T0652Z-local` (three rounds), `20261205T0654Z-local`. The `.md` of each holds the full table: address, status, time, size, readable or not, CORS header, cache header.
- NWS: 88 calls in each run, 82 answered 200 and 6 answered 404 (the outside points, as expected), none refused, every reply readable. MEASURED.
- Census: answers 200 with no CORS header, so a page cannot read it. It is baked at build time, as the plan says. MEASURED.
- The data repo's Pages address: `index.json` 200, 60 to 84 ms, readable, `access-control-allow-origin: *`, `cache-control: max-age=600`. MEASURED Dec 4, 11:51 and 11:55 PM MST.
- Still owed: the same run from the deployed address (the lead deploys the page), and WebKit (not installed here, and no browser may be downloaded). UNKNOWN until then.

## The first recorded day

`data/recorded/20261205T0639Z/`: 66 replies and `manifest.json`, 3,381,998 bytes of replies. Test: `node --test tests/recorded-days.test.mjs`. MEASURED: 2 tests pass.

## The data repo and the job (step 15)

https://github.com/BrandonChurch93/Weather-App-Data , public. Base address https://brandonchurch93.github.io/Weather-App-Data/

All MEASURED on GitHub's runner, Dec 4, 2026, 11:47 to 11:55 PM MST, unless marked.

| What | Number | How |
|---|---|---|
| Runner reads MRMS (GRIB2, PNG packing) and HRRR | yes, both | pip `eccodes` 2.50.1 and `numpy` 2.5.5 on `ubuntu-latest`; four runs |
| Short task (ALERTS and MRMS rain) | 2.5 to 3.0 s of work, six runs; the job 12 to 16 s; its publish job 16 to 21 s | `MEASURE task=short` in the log; job start and end times |
| Now task | 3.5, 4.5 and 4.4 s of work, 8.5 MB fetched; the job 15 to 23 s | `MEASURE task=now` |
| Forecast task, 32 hours | 109.6 s, 105.2 s and 131.6 s of work, 271,468,408 bytes fetched, 28,688,581 bytes out; the job 2 min 6 s, 2 min 6 s and 2 min 26 s | `MEASURE task=forecast`, runs 47490766370, 47491458540 and 47491676006 |
| Publish of the whole bundle (29.7 MB, 172 to 174 files) | 15 to 20 s for the job, three times; upload 2 s, deploy 7 s | job times of runs 47491217652, 47491458540, 47491676006 |
| Publish of a 50 MB test bundle | upload 3 to 8 s, deploy 6 to 7 s, public 0 to 1 s after, 9 to 15 s in all; three publishes | run 47490173631; the fourth did not become public within 6 minutes and the run was stopped by hand, see below |
| Largest file | 523,023 bytes (`forecast/2026120500/wind-f09.png`) | `MEASURE bundle` |
| `index.json` | 8,541 bytes at most so far | `MEASURE bundle` |
| Packing error | rain 0.2498 of 0.25, temp 0.375 of 0.4, wind 0.5 of 0.5, cloud 0.5 of 0.5, pres 0.005 of 0.01 | `python job/tasks.py test`, run at the start of every short task |
| First scheduled start | none yet, 28 minutes after the repo was made and 15 minutes after the job's schedule was pushed | `gh run list --event schedule`, Dec 5, 12:02 AM MST |

Winter night sizes, one step: rain 17 KB, temp 135 KB, cloud 208 KB, wind 497 KB, pres 82 KB, aurora 4.3 KB.

### Other rows of DATA.md 13 touched

- Row 5, the forecast half only: the job's forecast task on the archived run of 18 UTC June 18, 2026, run on this machine (not the runner) with the same code: 281,464,621 bytes fetched, 29,930,823 bytes out, largest file 519,874 bytes (`wind-f15.png`). Under 300 MB and under 2 MB. MEASURED Dec 4, 11:57 PM MST. The storm half is not measured: storm blocks are not built.
- Row 6: the file's own flag says the wind parts follow the grid (read by the decoder as `uvRelativeToGrid` true, written to `meta.json` as `sourceWindRelativeToGrid`), so the job turns them. The station check, six stations near Seattle and Nampa against the 05 UTC run: the turned direction was nearer at three stations and the unturned at three, in winds under 20 mph. MEASURED, and it settles nothing; a windy day is needed.
- Row 7: the numbers the decoder reads from the file are the plan's (38.5, 97.5 west, first point 21.138123 north 122.719528 west, 3,000 m, 1799 by 1059). MEASURED on the runner; they are written to `meta.json` from the file.
- Row 16: the bucket still lists the 18 UTC run of June 18, 2026: 98 names, hours 00 to 48 with their `.idx` lists. MEASURED Dec 4, 11:53 PM MST, by the job's own listing call.

### Running

- The schedule measure (row 2 of DATA.md 13): an empty workflow every 5 minutes until Sunday, Dec 6, 2026, 12:00 AM MT, when it switches itself off. Read it in a clone of the data repo with `node measure/schedule-gaps.mjs`. The result is to be written under "Source record" in `kit/PROGRESS.md`.

### Found while building

- GitHub lists stored bundles by id, and ids do not follow time. The job's first version took the first in the list and published an older bundle over a newer one (the forecast family was lost for 3 minutes). Fixed: the newest is found by creation time over every page, and older bundles are removed after each good publish. MEASURED in run 47491217652: three publishes in a row, all five families kept.
- The fourth of the six 50 MB test publishes was reported as deployed and its file was still not public 6 minutes later. The run was stopped then, because its last two publishes would have overwritten the job's first real bundle. Three of six are measured. UNKNOWN whether the fourth was a fault of Pages or of two test publishes 4 seconds apart.
- A waiting publish that is dropped (the plan's D46) shows the whole run as cancelled in the Actions list. The next run publishes those files again from the stored task files. MEASURED once (run 47490898253 dropped its `now` publish; run 47491041284 published it).

### Storm blocks, built and published (second piece, Dec 5, 2026, 12:15 to 12:20 AM MST)

Live: the job at `BrandonChurch93/Weather-App-Data` (`job/storms.py`, wired into the short task) builds a block for each of the first 8 listed warnings on every run, and `storms/index.json` says `"blocksBuilt":true` (MEASURED on the live address 12:18 AM MST: `{"schema":1,"generated":"2026-12-05T07:17:53Z","activeWarnings":0,"blocksBuilt":true,"storms":[]}`). The form is the one under "The storm block" below, unchanged.

- No warning was in force anywhere in the country during this piece (MEASURED: ALERTS returned 0 items on the runner at 12:15 and 12:17 AM MST, and on this machine earlier in the piece), so no real block has been published yet. UNKNOWN until a warning is in force: a block from a real warning on the live address.
- To build blocks anyway, a test switch (`gh workflow run job.yml -f test_storms=true`) makes a test feed on the runner from the 10 strongest ProbSevere cells of that minute (2 marked Tornado Warning, office code `KTST`), builds the blocks from real MRMS files, stores them as a run artifact for 1 day and never publishes them.
- MEASURED on the runner, run 47493307527, 12:18 AM MST: 10 test warnings, 8 blocks, 33 of 33 levels in each, 29,627,473 bytes fetched (33 level files, 1 echo top, 1 ProbSevere), 11.2 seconds for the storm part, 13.0 seconds for the whole short task (the limit is 3 minutes). Blocks 124 to 131 columns by 108 rows; `-levels.png` 30,099 to 121,015 bytes, 744,170 bytes for all 8; each `.json` 3.1 to 3.2 KB. These are small winter cells; the plan's estimate of up to 1 MB for a large summer storm is not tested (UNKNOWN).
- MEASURED on this machine with the same feed at 12:13 AM MST: all 8 matched a ProbSevere outline; echo tops 8.5 to 17.0 km; flash rates 0 to 9 a minute; motion toward 32 to 73 degrees at 18 to 24 mph.
- Sort order of 8.2, MEASURED by `python job/tasks.py test` (runs at the start of every short task): a feed of 10 warnings, 2 of them Tornado Warnings, with one more that has ended and a later cancel notice for one of the 10, lists 9 and gives 8 storms with the 2 Tornado Warnings first, then the one with a CONSIDERABLE damage threat, then by highest gust. The showcase polygon gives the box in the worked example below (130 by 108).
- FOUND AND FIXED: the 33 level files of one scan post over about a minute. Run 47493099062 started 49 seconds after a scan and found 14 of its 33 levels. The job now uses the newest scan whose 33 levels are all posted, else the scan with the most levels; the next run read 33 of 33.

What the job publishes when something is absent (8.6), so the app can show the right row:

| Absent | In the published files | Seen |
|---|---|---|
| Some level files | The block is still written; absent levels are all byte 0; `levelsPresent` is the count read. Under 20 with `echoTopKm` present is row 1 of 8.6 | MEASURED: the 14 level blocks above, `echoTopKm` 9.0 to 15.0 |
| Every level file, or the block step fails | The storm stays in `storms/index.json` with `"block":null,"blockTime":null`; if the whole step failed, `"blocksBuilt":false` | STATED from the code, not forced |
| Echo top file | `"echoTopKm":null` in the block and the list; the block is still written | STATED from the code |
| No echo top over 0 inside the polygon | `"echoTopKm":null` | STATED from the code |
| ProbSevere file, or no outline overlaps the polygon | `"probSevere":null` in the list, `"flashRate":null,"motion":null` in the block | STATED from the code |
| `maxWindGust`, `maxHailSize`, damage threat tag | `null`. A tag of "0.00" is published as 0.0; hiding it is the app's rule | STATED from the code |
| A warning with no polygon | Not listed | STATED from the code |
| ALERTS fails | `storms/index.json` is not rewritten on that run; the last one stays, with its own `generated` time, and the rain field is still published. The app's own 60 second ALERTS call (8.1) is what sets `source-down`; a listed storm past its `ends` is never shown | STATED from the code |
| A block older than 40 minutes | Nothing special: `blockTime` is in the list and `time` in the block; the age rule is the app's | STATED |

The merge keeps, for each storm still listed, its newest block and the one before it, and removes the folders of storms no longer listed (MEASURED locally: 8 blocks, 20 files, 840,079 bytes merged).

### Section 13 rows, second piece (Dec 5, 2026, 12:14 to 12:45 AM MST)

- Row 8, packing error of each layer on one real run: PASS, MEASURED on the runner (runs 47493099062 and 47493307527, 12:15 and 12:18 AM MST) and on this machine, with `python job/tasks.py real-error 2026120500 9`: HRRR run 00 UTC Dec 5, 2026, forecast hour 9, every cell of the published grid, the field before packing against the same field packed, written as PNG, read back and unpacked. Largest error against allowed: rain 0.2500 of 0.25 in/h; temp 0.3723 of 0.4 F; wind (east, north and gust) 0.5000 of 0.5 mph; cloud 0.5000 of 0.5 percent; pres 0.0050 of 0.01 hPa. Cells outside a layer's range (which would be clipped): 0 in every layer. No data cells are the same before and after. Rain, wind and cloud sit exactly at their limit, which is half a step by design; none is over. One hour of one winter run was checked, not all 32 hours (STATED).
- Row 9, the astronomy table against the JavaScript build: PASS, MEASURED 12:25 AM MST with `ASTRO_FROM=<a node_modules folder> node lab/sources/astro-table.mjs` on `astronomy-engine` 2.1.19 under Node 20.20.2: 30 of 30 values agree with the "Library" column of 5.3 and 5.4. Sun altitude and azimuth to 0.01 degree; sunrise, sunset, last light, next moonset and next moonrise to the second; moon altitude, azimuth, lit share and phase angle to the table's last printed digit; next full moon to the minute (Seattle: 01:28 UTC against the table's 5:29 PM PST, under 60 seconds apart; USNO says 5:28 PM). The four city rows of 5.3 used this script's own coordinates at 0 m, since the place list is not built, and agree to 0.01 degree. Not checked: length of day and the bright side of the moon (both are the app's arithmetic, not the library's), the table of 10.10, and the "app shows" rounding. The library was read from an installed copy outside this worktree; nothing was installed.
- D46, the 12 minute hold test: PASS, MEASURED 12:15 to 12:30 AM MST. Run 47493099062 (`-f force_long=true -f hold_forecast_minutes=12`) finished its forecast work at 12:17:22 AM (109.8 s, 271,468,408 bytes in) and was then held 12 minutes before its publish. While it was held, three short runs started and published: 47493307527 (publish ended 12:18:40 AM), 47493536982 (12:21:00 AM), 47493841966 (12:24:36 AM, adding `rain/20261205-072000.png`). The long run's publish ended 12:29:52 AM. Read 21 seconds later with `node measure/hold-check.mjs` (in the data repo): `index.json` generated 07:29:40 UTC still names `rain/20261205-072000.png` as its newest rain file with rain `generated` 07:24:08 UTC, which is the newest of the three short runs; the forecast `generated` is 07:17:22 UTC, the long run's; 177 files are named and all 177 answer 200, none missing. So the long run's late publish replaced only its own files.
- One publish failed, MEASURED: at 12:16:05 AM MST the first publish job of run 47493099062 ended with the Pages message "Deployment failed, try again later." 5 seconds after the deployment was created (cause UNKNOWN; it was the first deployment after 17 quiet minutes). The same run's next publish job, 21 seconds later, carried the same rain file and succeeded, so nothing was lost. Each publish job now tries the deployment once more after 20 seconds when the first try fails (STATED: the retry has not fired yet).
- Row 3 once more, with the job's schedule switched off (`gh workflow disable job.yml` at 12:30:05 AM MST, on again at 12:36:50 AM): NOT PASSED as the row is written. MEASURED, run 47494353949 of `measure-publish.yml`, 12:30 to 12:37 AM MST, read from each job's log: publishes 1 to 4 of 52,428,930 bytes each took upload 2 to 6 s, deployment 6 to 7 s, public 0 to 1 s, 9 to 12 s in all, with `access-control-allow-origin: *`, `cache-control: max-age=600` and an ETag. Publish 5 was uploaded and its deployment step ended green at 12:31:40 AM, but its file still answered 404 at the public address 5 minutes 4 seconds later (12:36:44 AM), while publish 4's file answered 200 the whole time; the run was then cancelled by hand and publish 6 never ran. No job run started in that window, so the job is not the cause this time. Together with the first run (47490173631: 3 public, the 4th not public after 6 minutes), 7 of 9 back to back 50 MB publishes were public in 9 to 15 s and 2 were accepted by Pages and never seen public. Both stalls were the 4th or 5th deployment inside about 75 seconds. Cause UNKNOWN. Whether the stalled bundle would have appeared later is UNKNOWN (the next job publish replaced it).
- What the job itself has done so far, MEASURED from the run list at 12:39 AM MST: 21 publish jobs ended green and every one checked was public within the minute; 4 failed (3 were this job's own early faults in the first piece, 1 was the Pages "try again later" above); 1 was dropped while waiting, as D46 allows. Its closest publishes are 3 in about 65 seconds (rain, now, forecast of one run), which is under the spacing that stalled. This is for the lead's ruling: by the letter of row 3 the answer is the three branch fallback of 6.6; by what the job does, Pages has held.
- The measure replaces the site with its test bundle, so from 12:30:28 to 12:37:46 AM MST the live `index.json` had no families. A job run started by hand at 12:37:01 AM put the data back: read at 12:38:38 AM, 170 files named, all answer 200. The rain history restarted from one file. The row 3 measure should not be run again while anything reads the live address.
- Row 2, the schedule measure so far: `node measure/schedule-gaps.mjs` (in the data repo) at 12:39 AM MST shows `"runs": 0`: GitHub has not started one scheduled run in this repo. `measure-schedule.yml` (cron `*/5 * * * *`) has been on `main` since 11:34:47 PM MST and `job.yml` (the same cron) since 11:47:34 PM; both are listed as active; the count of runs with event `schedule` is 0 after 64 and 52 minutes. Every job run so far was started by hand. So the first gap is already over 60 minutes against the row's limit of 20. The measure still runs until Sunday, Dec 6, 12:00 AM MST and is read with the same command; UNKNOWN whether starts begin and how they are spaced. Until a scheduled start is seen, the live files only move when a run is started by hand (`gh workflow run job.yml -R BrandonChurch93/Weather-App-Data`).
- Row 13: not started. It needs the baked ground and the place list.
- Row 18, as far as it goes without the place list: MEASURED 12:26 AM MST with `node lab/sources/point-coast.mjs`: POINT for 32 coast and lake city centres typed into the script (Miami Beach, Key West, Galveston, Atlantic City, Santa Monica, Duluth, Honolulu, Anchorage and 24 more) answers 200 with `type` "land" and an hourly forecast address for 32 of 32. The hourly address itself was not called. The row's own test (the 200 most populous places and the 100 most populous on a coast, from the place list's points) is still to run: UNKNOWN.

## File families, as published

Written Dec 5, 2026, 12:14 AM MST, from the job's code at `BrandonChurch93/Weather-App-Data` (`job/lib.py`, `job/tasks.py`, `job/merge.py`). Everything from `index.json` to `sky/aurora.json` is PUBLISHED and MEASURED on the live address. The storm block files are live in the job since 12:18 AM MST (see "Storm blocks, built and published" above); the form did not change in building. In a block, `time` (and `blockTime` in the list) is the MRMS file time to the second, as in `2026-12-05T07:14:42Z`; the file name carries it cut to the minute. The showcase day keeps the same relative paths under `data/showcase/day/fields/`.

All JSON is written with no spaces (`separators=(',', ':')`) and one closing newline. All times are UTC, `YYYY-MM-DDTHH:MM:SSZ`.

### Paths

| Path | `{…}` form | Example |
|---|---|---|
| `index.json` | fixed name | |
| `rain/{time}.png`, `rain/meta.json` | MRMS file time, `YYYYMMDD-HHMMSS` | `rain/20261205-064200.png` |
| `now/{valid}/{layer}.png`, `now/{valid}/meta.json` | valid hour `YYYYMMDDHH`; layers `temp`, `wind`, `cloud`, `pres` | `now/2026120507/wind.png` |
| `forecast/{run}/{layer}-f{FF}.png`, `forecast/{run}/meta.json` | run `YYYYMMDDHH`; `FF` 02 to 33, two digits; layers `rain`, `temp`, `wind`, `cloud`, `pres` | `forecast/2026120500/pres-f09.png` |
| `storms/index.json` | fixed name | |
| `storms/{id}/{time}-levels.png`, `storms/{id}/{time}.json` | id as DATA.md 8.1 (`kffc-sv-0142`); time `YYYYMMDDTHHMMZ` (the MRMS file time cut to the minute) | `storms/kffc-sv-0142/20260619T0136Z-levels.png` |
| `sky/aurora.json` | fixed name | |

### The grid of the map layers

HRRR's own grid, Lambert conformal on a sphere of radius 6,371,229 m: reference latitude and the one standard parallel 38.5, central longitude -97.5, first point (south-west corner, the centre of cell 0,0) 21.138123 north, -122.719528 east, cells of 3,000 m, 1799 columns by 1059 rows.

- Half size (`rain`, `temp`, `wind`, `cloud`): 900 columns by 530 rows. Cell (c, r), with r counted from the south, is the mean of the full cells with column 2c and 2c+1 and row 2r and 2r+1 (a missing full cell is left out of the mean; the last column and row repeat the edge). Its centre is at full-grid position 0.5 + 2c east and 0.5 + 2r north of the first point.
- Quarter size (`pres`): 450 by 265, the same with 4: centre at 1.5 + 4c, 1.5 + 4r.
- In the PNG the first row is the NORTH row: picture row y holds grid row r = rows - 1 - y. Columns run west to east.
- MRMS rain is put on the half grid by taking each MRMS cell centre to its grid position (i, j), cell c = floor((i + 0.5) / 2), r = floor((j + 0.5) / 2), and averaging the MRMS cells in each half cell. A half cell with no MRMS cell, or only negative ones, is no data.

### The PNG, for every layer

8 bits a channel, no alpha, no palette, not interlaced. Chunks: `IHDR`, one `IDAT`, `IEND`, nothing else (no gamma, no colour profile). One-channel layers are colour type 0 (grey); `wind` and `pres` are colour type 2 (RGB). The value of a channel is `offset + step x byte`. A reader must read raw bytes, never colour-managed pixels.

| Layer | Size | PNG | Channel: unit, offset, step, byte range | No data |
|---|---|---|---|---|
| `rain` | 900 x 530 | grey | rate, mm per hour, 0, 0.5, bytes 0 to 254 (0 to 127 mm/h; higher is clipped to 254) | 255 |
| `temp` | 900 x 530 | grey | temperature, °F, -60, 0.75, bytes 0 to 254 (-60 to 130.5) | 255 |
| `wind` | 900 x 530 | RGB | R: east part, mph, -127, 1, bytes 0 to 254. G: north part, the same. B: gust, mph, 0, 1, bytes 0 to 254. Parts are toward true east and true north (already turned from the grid's axes); a wind FROM the west has a positive east part | 255 in that channel |
| `cloud` | 900 x 530 | grey | cover, percent, 0, 1, bytes 0 to 100 | 255 |
| `pres` | 450 x 265 | RGB | sea level pressure, hPa, 900, 0.01, on the two-byte number R x 256 + G, 0 to 65534. B is always 0 | R = 255 and G = 255 (65535) |

Rounding is to the nearest byte (`numpy.rint`, halves to even), then clipped to the byte range. Source units: HRRR kelvin to °F by (K - 273.15) x 1.8 + 32; metres per second x 2.2369363 = mph; rain rate kg/m²/s x 3600 = mm/h; pascals / 100 = hPa. The mean over cells is taken in the layer's unit before rounding, and the wind is turned before the mean.

### `index.json`

```
{"schema":1,
 "families":{
  "rain":{"generated":T,"meta":"rain/meta.json",
          "files":[{"path":"rain/20261205-064200.png","valid":T,"source":"MRMS_PrecipRate_00.00_20261205-064200.grib2.gz"}, …up to 12, oldest first]},
  "storms":{"generated":T,"activeWarnings":N,"blocksBuilt":true,
          "files":[{"path":"storms/index.json","valid":T},{"path":"storms/kffc-sv-0142/20260619T0136Z-levels.png","valid":T},{"path":"storms/kffc-sv-0142/20260619T0136Z.json","valid":T}, …]},
  "now":{"generated":T,"run":"2026120506","valid":T,"meta":"now/2026120507/meta.json",
          "files":[{"path":"now/2026120507/temp.png","valid":T,"bytes":N}, …wind, cloud, pres]},
  "forecast":{"generated":T,"run":"2026120500","meta":"forecast/2026120500/meta.json",
          "files":[{"valid":T,"files":["forecast/2026120500/rain-f02.png","forecast/2026120500/temp-f02.png","forecast/2026120500/wind-f02.png","forecast/2026120500/cloud-f02.png","forecast/2026120500/pres-f02.png"]}, …32 entries, f02 to f33]},
  "sky":{"generated":T,"observation":T,"forecast":T,"files":[{"path":"sky/aurora.json","valid":T}]}},
 "generated":T}
```

`schema` is a whole number and rises when a shape changes. A family that was never published is absent. `run` is `YYYYMMDDHH`. In `storms`, `valid` of a block file is the block's MRMS time. Under 20 KB (8,541 bytes now).

### `meta.json` (`rain/`, `now/{valid}/`, `forecast/{run}/`)

```
{"schema":1,
 "grid":{"projection":"lambert_conformal","earthRadiusMetres":6371229.0,"referenceLatitude":38.5,"standardParallel":38.5,
         "centralLongitude":-97.5,"firstPoint":{"latitude":21.138123,"longitude":-122.719528,"corner":"south-west"},
         "cellMetres":3000.0,"columns":1799,"rows":1059},
 "windParts":"true east and true north","sourceWindRelativeToGrid":true,      (not in rain/meta.json)
 "layers":{"temp":{"unit":"degF","columns":900,"rows":530,"rowOrder":"north to south","stride":2,"centreOfFirstCell":0.5,"note":"…",
                   "channels":[{"name":"temperature","offset":-60.0,"step":0.75,"highest":254}],"noData":255,"value":"offset + step x byte"},
           "wind":{…"unit":"mph","channels":[{"name":"east","offset":-127.0,"step":1.0,"highest":254},{"name":"north","offset":-127.0,"step":1.0,"highest":254},{"name":"gust","offset":0.0,"step":1.0,"highest":254}],"noData":255},
           "cloud":{…"unit":"percent","channels":[{"name":"cover","offset":0.0,"step":1.0,"highest":100}],"noData":255},
           "pres":{…"unit":"hPa","columns":450,"rows":265,"stride":4,"centreOfFirstCell":1.5,
                   "channels":[{"name":"pressure","offset":900.0,"step":0.01,"bytes":2,"order":"red is the high byte, green the low byte, blue is 0","highest":65534}],"noData":65535},
           "rain":{…"unit":"mm/h","channels":[{"name":"rate","offset":0.0,"step":0.5,"highest":254}],"noData":255}},
 "run":"2026120500","source":"HRRR"}        (now/ adds "valid":T; rain/meta.json has "source":"MRMS PrecipRate", no "run", and the one layer "rain")
```

`firstPoint.longitude` is written as the file gives it after 237.280472 - 360, so it may read `-122.71952799999997`.

### `sky/aurora.json`

```
{"schema":1,"source":"NOAA Space Weather Prediction Center, OVATION aurora","observation":T,"forecast":T,
 "north":54,"south":24,"west":-126,"east":-66,"rows":31,"columns":61,
 "order":"rows north to south, columns west to east, one value per whole degree",
 "values":[1891 whole numbers, 0 to 100]}
```

`values[row x 61 + column]` is the value at latitude 54 - row, longitude -126 + column.

### `storms/index.json`

```
{"schema":1,"generated":T,"activeWarnings":N,"blocksBuilt":true,
 "storms":[{"id":"kffc-sv-0142",
            "trackingCode":"/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/",
            "kind":"Severe Thunderstorm Warning",            (or "Tornado Warning")
            "sent":"2026-06-18T21:38:00-04:00","ends":"2026-06-18T23:00:00-04:00",     (as the NWS writes them)
            "damageThreat":"CONSIDERABLE",                  (or null)
            "maxWindGust":70,"maxHailSize":1.0,             (numbers, mph and inches, or null)
            "polygon":[[-84.50,33.66],[-84.44,33.90],[-83.92,34.06],[-83.86,33.84],[-84.50,33.66]],   (outer ring, longitude then latitude, closed)
            "block":{"levels":"storms/kffc-sv-0142/20260619T0136Z-levels.png","json":"storms/kffc-sv-0142/20260619T0136Z.json"},   (or null: no block, DATA.md 8.6)
            "blockTime":"2026-06-19T01:36:00Z",             (or null)
            "echoTopKm":15.24,                              (or null)
            "probSevere":null}, …up to 8, in the order of DATA.md 8.2]}
```

`probSevere`, when an outline overlaps the polygon: `{"id":"105303","probSevere":9,"probHail":1,"probWind":6,"probTor":1,"flashRate":2,"motion":{"toDegrees":32,"mph":18}}` (percent; flashes per minute; where the cell is going, degrees clockwise from north).

### The storm block

Box: the polygon's bounding box; side S km = the larger of its width and height in km, plus 60, held to 120 at least and 300 at most; centred on the bounding box's centre; rows = round(S / 1.11195), columns = round(S / (1.11195 x cos(centre latitude))); then west = (centre longitude - columns x 0.005) rounded to 2 decimals, south = (centre latitude - rows x 0.005) rounded to 2 decimals, east = west + columns x 0.01, north = south + rows x 0.01, so cell edges fall on whole hundredths of a degree (MRMS cell centres are at x.xx5). Cells are 0.01 degree. One degree of latitude is taken as 111.195 km; the bounding box's width in km is its width in degrees x 111.195 x cos(centre latitude).

Worked for the showcase polygon of DATA.md 10.7 (-84.50 to -83.86, 33.66 to 34.06), and these are the numbers in the example below: centre -84.18, 33.86; width 59.1 km, height 44.5 km; S = 119.1, held up to 120; rows = round(107.92) = 108; columns = round(129.96) = 130; west -84.83, south 33.32, east -83.53, north 34.40. The PNG is 33 x 130 = 4,290 wide and 108 high.

`{time}-levels.png`: grey, 8 bits, the PNG rules above. Width = 33 x columns, height = rows. Slice k (0 = 0.5 km, 32 = 19 km) holds picture columns k x columns to (k + 1) x columns - 1. In a slice the first row is the north row and columns run west to east. dBZ = byte x 0.5 - 10; byte 0 = no echo (also missing, no coverage, anything under -9.75 dBZ, and a level whose file was absent). The highest byte is 255 (117.5 dBZ).

`{time}.json`:

```
{"schema":1,"id":"kffc-sv-0142","time":"2026-06-19T01:36:00Z","source":"MRMS MergedReflectivityQC",
 "box":{"west":-84.83,"south":33.32,"east":-83.53,"north":34.4},        (outer edges of the outer cells)
 "columns":130,"rows":108,"cellDegrees":0.01,"sideKm":120.0,
 "heightsMetres":[500,750,1000,1250,1500,1750,2000,2250,2500,2750,3000,3500,4000,4500,5000,5500,6000,6500,7000,7500,8000,8500,9000,10000,11000,12000,13000,14000,15000,16000,17000,18000,19000],
 "levelsPresent":33,                                                   (how many of the 33 level files were read; under 20 means 8.6 row 1)
 "scale":{"offset":-10.0,"step":0.5,"noEcho":0,"value":"dBZ = offset + step x byte"},
 "layout":{"slices":33,"sliceColumns":130,"order":"lowest level first, left to right","rowOrder":"north to south"},
 "echoTopKm":15.24,                                                    (highest 18 dBZ echo top inside the polygon, km above sea level; null when none)
 "profile":[{"heightMetres":500,"maxDbz":41.5,"areaKm2":812.4,"centre":[-84.21,33.85]}, …33 rows, lowest first],
 "flashRate":null,"motion":null}                                       (from ProbSevere when matched: a number, and {"toDegrees":N,"mph":N})
```

`profile` counts only cells whose centre lies inside the polygon. `maxDbz` is the strongest echo there, to 0.5, or null with no echo. `areaKm2` is the area of those cells at 20 dBZ or more (each cell 1.11195 km by 1.11195 x cos(its latitude) km), 0 with none, to one decimal. `centre` is the mean longitude and latitude of those cells, to 3 decimals, or null with none.

## Third piece (Dec 5, 2026, 12:50 to 1:35 AM MST)

Every line is MEASURED unless it says STATED or UNKNOWN. Times are Mountain Time.

### Ruling A, the schedule (DATA 13 row 2)

- Both crons (`job.yml`, `measure-schedule.yml`) changed from the on-the-five marks to `3-58/5 * * * *` and pushed to the data repo's `main` as `c475a88` at 12:51:12 AM. `measure/schedule-gaps.mjs` now counts lateness from the minute 3, 8, 13 marks and prints the first ten runs and their gaps.
- At 1:17:09 AM, 26 minutes after the push, `gh api "repos/BrandonChurch93/Weather-App-Data/actions/runs?event=schedule"` still counted 0 scheduled runs. At 1:31:25 AM, 40 minutes and 13 seconds after the push, the same call still counted 0: no scheduled run has started, so there is no first `created_at` and no gap to write. The three workflows are `active`, the repo is public, Actions is enabled, `main` is the default branch, and the repo was created at 11:34:48 PM Dec 4 (1 hour 57 minutes before this reading). The named fallback of DATA for row 2 is the lead's to rule on.
- The 24-hour measure is unchanged and ends Sunday Dec 6, 12:00 AM. No second trigger was built.

### Ruling B, publishing (DATA 13 row 3)

- One concurrency group, `publish`, cancel in progress off, now holds every job that deploys Pages: the three publish jobs of `job.yml` and the job of `measure-publish.yml` (which had none).
- `job/publish.sh` waits until the newest `github-pages` bundle is 70 seconds old before it uploads its own (a bundle is uploaded a few seconds before its deployment, so two deployments are at least 60 seconds apart). It prints `MEASURE spacing lastBundleAgeSeconds=N waitedSeconds=N`. The retry of the second piece is kept.
- Found while reading the runs: a waiting publish was cancelled by a newer waiting publish. In run 47490898253 (11:49 PM Dec 4) `publish-now` ended `cancelled` with the note "Canceling since a higher priority waiting request for publish exists", so that run's `now` files were not published. GitHub keeps one waiting job per group unless the group says `queue: max` (STATED by GitHub's workflow syntax page). The spacing wait makes waiting publishes more common, so the four `publish` groups now carry `queue: max`, pushed as `1fb6f60` at 1:11 AM.
- Checked on the runner at 1:11 to 1:17 AM. Run 47497787541: the workflow is accepted with `queue: max`; `publish-rain` printed `lastBundleAgeSeconds=1087 waitedSeconds=0`, `publish-now` printed `lastBundleAgeSeconds=20 waitedSeconds=50` and succeeded, so the wait itself ran. Then three job runs started inside 5 seconds (47497988423, 47497991056, 47497993934): their rain tasks ended at 1:13:52, 1:13:53 and 1:13:54 AM, so two publishes waited at once behind the first; all three `publish-rain` jobs succeeded, none was cancelled, they waited 0, 41 and 50 seconds, and the three deployment steps started at 1:14:11, 1:15:24 and 1:16:36 AM, 73 and 72 seconds apart. `index.json` answered 200 at the live address at 1:17 AM. Not checked: a retry after a lost deployment, since none was lost.
- The row 3 measure was not run again. The three-branch fallback stays named and unused.

### Showcase fields (`data/showcase/`, checker `npm run showcase`)

Checks: 1276 at the start, 1424 with the storm blocks, 1484 with the forecast, 1493 with the region lines, 1576 with the rainbow kind's families; 0 failed each time.

- Storm block. `fields/storms/index.json` in every set (`storms: []` where the set has no warning). Blocks for the day and `kinds/rainbow` (`kffc-sv-0142`, scan 2026-06-19T01:36Z) and for `kinds/tornado` (`kbou-to-0031`, scan 2026-06-18T22:54Z). The day's block: box -84.83, 33.32 to -83.53, 34.40, 130 by 108 cells, PNG 4,290 by 108, echo top 15.24 km, strongest 62 dBZ from 4.5 to 6.5 km, widest 694 km² from 8.5 to 9 km, the centre leans northeast above 11 km, `flashRate`, `motion` and `probSevere` null, `source: "authored"`. The tornado kind uses the same authored column, since the kit gives that kind no echo figures (STATED). Two shapes were added, copies of the job's own output: `shapes/fields-storms-index-listed.json`, `shapes/fields-storm-block.json`. No shape was changed.
- Forecast. `day/fields/forecast/2026061818/` holds rain, temp, wind, cloud and pres for f08 to f32 (25 steps, 126 files, 4.6 MB) and `meta.json`. Step 0 equals the `now` fields. Denver follows its HOURLY and GRID and the pressure changes of DATA 10.5; the other cities follow an authored daily curve (STATED); the rain band fades over steps 0 to 3 and is 0 after. This is the named fallback of 10.8, smooth fields from the table, not the archived run.
- The `now` meta carried the recorded Dec 5 run by mistake; it now carries run 2026061901, valid 2026-06-19T02:00Z, `source: "authored"`.
- Region lines of 10.8 and the regions of 7.5. `pipeline/showcase/regions.mjs` judges a point by the Census Bureau's state lines (`pipeline/showcase/states.json`, 48 states and the District, from https://www2.census.gov/geo/tiger/GENZ2023/kml/cb_2023_us_state_20m.zip). At step 0, cells at 88 percent cloud or more: Great Lakes 14,934, Northwest 4,456 (all north of Boise), Southeast 2,224, South 1,287, Mid-Atlantic 362, Midwest 58; Montana and Wyoming reach 71 at most; 219,500 cells over the 48 states fall in exactly one region each; wind of 20 mph or more over western Kansas (2,059 cells west of 99 west) and western Nebraska (2,307). The lines that name the iPhone opening view are judged on the western regions and the chip cities of the Mountain West, not on the view itself.
- `kinds/rainbow` carries the `now` and `forecast` families as the day does (its Map shows the day). The other 24 kinds carry rain, sky and the storms index only: DATA gives a kind no values away from its own place, and the June table around a blizzard would be wrong on its face. Left for a ruling.

### The place list (DATA 9.1, rows 13 and 18)

- `data/places/places.json`, baked by `pipeline/places/bake.mjs` from the three Census files of 9.1, checked by `npm run places` (34 checks, 0 failed) and `tests/places.test.mjs`.
- 32,333 gazetteer rows, 34 inactive, 32,299 kept; population from the 2024 estimate for 19,479, from the 2010 count for 9,811, none for 3,009; 213 pairs drop 225 rows; 32,074 places; 16 aliases. All equal to the kit's figures.
- Row 13: 1,748,306 bytes plain, 562,662 bytes gzip, under 0.6 MB with every place kept. PASS. The file is lists by field in GEOID order; rows with stored ids packed to 918,805 bytes gzip, over the limit, so the id is not stored: it is `placeId(name, state)`, and the bake stops if two places share one (0 found).
- The tests of 9.2 ("Sea", "Sea, OR", "Wash", "Nash", "Baton") and of 8.4 (Athens, bearing 77, 55 miles, 128,691) pass on the baked file.
- Row 18: `node lab/sources/point-places.mjs 200`, the 200 most populous places: 200 of 200 answer POINT as land with a forecast address (1:03:45 AM). Not covered: the 100 most populous places in counties that touch the sea or the Great Lakes, since none of the three files lists those counties; the 32 of 32 coast and lake cities of the first piece stand.
- The field list of 9.1 has no time zone, while the table of section 3 says the place list carries a zone for every place. The file follows 9.1. Left for a ruling.

## Fourth piece (Dec 5, 2026, from 5:14 AM MST)

Every line is MEASURED unless it says STATED or UNKNOWN. Times are Mountain Time.

### The schedule never started (DATA 13 row 2)

- From 1:11 to 5:11 AM the schedule started 0 runs of the job (cron `3-58/5 * * * *`, about 48 due) and 0 of `measure-schedule.yml`, in place since 11:34 PM Dec 4 (read by the lead at 5:11 AM and by me at 5:14 AM: `actions/runs?event=schedule` counts 0).
- What was looked at, 5:14 AM: the default branch is `main`; the repo is public, not a fork, not archived, not disabled; Actions is enabled with all actions allowed; the three workflows are `active`; both cron lines are on `main` as committed (read back through the contents API); every commit is by the repo's owner; runs started by `workflow_dispatch` succeed. The app repo `Weather-App` of the same owner also counts 0 scheduled runs. The `updated_at` of `job` and `measure-schedule` moved to 4:20 AM with no push (the last push was 1:11 AM): who or what did that is UNKNOWN.
- The cause is UNKNOWN. Nothing the API shows is wrong. STATED by GitHub's documents: scheduled runs can be late or dropped under load, and a schedule is switched off after 60 days without a commit; neither explains 0 of about 100 due starts.
- `measure-schedule.yml` is left to its end (Sunday, Dec 6, 12:00 AM). Its result can only mean one of two things now: 0 runs, which says the schedule does not start here at all and row 2's question (how late) has no answer; or some runs from an hour on, whose gaps then describe the schedule from that hour only. Either way the job no longer depends on it.

### The chain: each run starts the next (ruling D103)

- Data repo `main`: `edbb075` (the chain, 5:16 AM), `76348d5` (asks 2 seconds before the 10 minutes, not 8), `2423168` (rides out 80 minutes of GitHub not answering).
- How it works: `job.yml` has a job `next` with no `needs`, so it starts with the run and no failed or long task can stop it. `job/next.sh` reads the run's own start time, waits until 10 minutes after it, and then: if a younger run of `job.yml` is waiting or running, it ends without starting anything; else it starts the next run (`gh workflow run job.yml` with the run's own token, `permissions: actions: write`), checks that the run appeared, and asks again if it did not. The job is in one concurrency group, `chain`, so only one run at a time holds the chain.
- The numbers of row 2's fallback, as the kit words it: a run every 10 minutes (the chain's interval, and the cron, now `3-53/10 * * * *`, kept in the file as the restart: a run it starts is a younger run and takes the chain over). The row's other numbers are not in the data repo: the limits of 6.5 for `rain` and `storms` (30 and 60 minutes) and the 25 minute storm line of SCREENS.md are read by the app, in `src/data/` and `src/ui/`, which are not mine. No other number was changed.
- Proof, MEASURED from GitHub's own run list (times in Mountain Time, Dec 5):

  | Run | Started | Started by | Gap from the run before | Result |
  |---|---|---|---|---|
  | 17 (`47518732792`) | 5:16:08 AM | by hand, `gh workflow run job.yml` | (the first) | success: rain and `now` published |
  | 18 (`47519619679`) | 5:26:02 AM | run 17's `next` job (`github-actions[bot]`) | 9 min 54 s | success: rain published |
  | 19 (`47520508098`) | 5:35:55 AM | run 18's `next` job (`github-actions[bot]`) | 9 min 53 s | success: rain published 5:36:38 AM |
  | 20 (`47521387214`) | 5:45:55 AM | run 19's `next` job (`github-actions[bot]`) | 10 min 0 s | started; not read to its end here |

  Each `next` log says it: `MEASURE chain run=17 ... asked for the next run at 2026-12-05T12:26:02Z try=1`, `next run is 18`; `MEASURE chain run=18 ... asked for the next run at 2026-12-05T12:35:56Z try=1`, `next run is 19`; `MEASURE chain run=19 ... asked for the next run at 2026-12-05T12:45:55Z try=1`, `next run is 20`. Runs 17 and 18 asked 8 seconds early (the first version); from run 19 on the step asks 2 seconds early, and the gap from 19 to 20 is 600 seconds. So runs 18, 19 and 20 were each started by the run before.
- Not tried on a runner: the branch where a younger run is seen, the branch where GitHub does not answer, and a take-over by the cron. The first two ran at 5:38 AM as shell on this machine with `gh` and `sleep` replaced by stand-ins (`job/next.sh` unchanged): a younger run seen, ends without asking (0 asks); two calls not answered then answered, asks once on try 3 and names the next run; never answered, 160 tries then exit 1 with the line that says how to start it by hand; asked but the run never appears, asks again each time. The cron take-over is UNKNOWN: no scheduled run has ever started here.
- A task fails mid-way: `next` is another job on another runner and does not wait for the tasks, so the next run still starts on time and does whatever is still due (each run looks at what is published). STATED from how the file is built; no task failed during the proof.
- The `next` job itself dies (the run is cancelled by hand, the runner is lost, GitHub ends it): the chain stops, and nothing in the repo restarts it unless the cron fires, which it never has. A person restarts it with one line: `gh workflow run job.yml -R BrandonChurch93/Weather-App-Data`. How to see it: `gh run list -R BrandonChurch93/Weather-App-Data --workflow job.yml --limit 1` shows a run older than 12 minutes and not in progress, or `index.json` at the live address has a `generated` time older than 25 minutes.
- GitHub is down for an hour: if the runner lives and only the API does not answer, the step tries every 30 seconds for 80 minutes and the chain goes on by itself, late. If GitHub ends the runner, it is the case above: a person runs the one line. UNKNOWN: whether GitHub limits how long a chain of runs started with the run's own token may go on; the count of runs over the next hours will show.
- Starting a run by hand while the chain runs does no harm: the hand-started run is the younger one, the older run ends without starting anything, and the chain goes on from the hand-started run.

### The zone of a place (D52)

- `data/places/places.json` now carries `zones` (a list of IANA names, 10 today), `fields[7] = "zone"`, and `columns.zone` (one index a place). Row 13 with it: 1,813,019 bytes plain, 564,694 bytes compressed, every place kept: PASS (it was 562,662 without). `npm run places`: 72 checks, 0 failed.
- Sources: the Weather Service's table of counties and forecast zones (`bp16ap26.dbx`, April 16, 2026), the Census Bureau's county lines of 2023, and for 90 places in 14 counties where the table gives two zones or an unexplained letter, the Weather Service's POINT. Counts: 22,137 places by their state, 9,380 by their county, 90 by POINT, 467 by three rules made by hand, 8 places whose point lies just off the drawn shore took the nearest county.
- The three rules by hand, because both government sources are wrong there: the table gives Maricopa, La Paz and Yuma counties of Arizona the letter M (Phoenix came out as America/Denver on the first run) and POINT answers America/Phoenix at Window Rock; POINT answers America/Anchorage at Adak. So: Arizona is America/Phoenix except inside the Navajo Nation as the Census Bureau draws it (49 places, America/Denver; the Hopi land is a hole); the Aleutians west of 169 degrees 30 minutes west are America/Adak (STATED: the line of 49 CFR 71); West Wendover, Nevada is America/Denver (STATED: moved by the Department of Transportation in 1999).
- Checked against 34 places whose zone is known, one or more for every rule, and against the clock: Denver 360 minutes behind UTC at the showcase instant and 420 on Dec 5, Phoenix 420 at both.
- Not checked place by place: the other 32,040. A place in a county the table marks with one letter but that keeps another clock in practice (Fort Pierre, South Dakota is one such case, and POINT answers Central there) follows the table or POINT, not the practice.

### Row 18, second set

- `node lab/sources/point-coast-places.mjs 100`: the 100 most populous places whose point lies in one of the 461 counties NOAA's Office for Coastal Management marks as shoreline counties (open ocean, major estuaries, Great Lakes), from New York (8,478,072) to Thousand Oaks (124,229): 100 of 100 answer POINT as land with a forecast address, finished 5:26:06 AM. With the 200 of the first set, row 18 passes.

### Recording a day with no browser

- `node pipeline/recorded/record.mjs` (see `pipeline/recorded/README.md`). Trial at 5:27 AM into a folder outside the repo: 66 NWS replies and 51 files of the data repo (index, 6 rain files, the storm index, the 4 `now` fields, the aurora grid, 7 of the 32 forecast steps), 10,654,261 bytes, 0 addresses not answered, every byte count and hash equal to its manifest, no reply dated after the instant. The trial is not kept: it is not one of the days owed.
- `tests/recorded-days.test.mjs` now lets a recorded day hold PNG files.
