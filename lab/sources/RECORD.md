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

### Not built

- Storm blocks (DATA.md 8.5): `storms/index.json` lists the active warnings with `blocksBuilt: false`. The 33 reflectivity levels, echo top and ProbSevere are not fetched yet.
- The 12 minute hold test of D46 has its switch (`hold_forecast_minutes`) and has not been run.
