# The showcase sets

The scripts that write `data/showcase/` (DATA.md section 10), so the sets can be made again.

- `record-points.mjs` records the real POINT and STATIONS replies once, one request at a time, under the courtesy rules of DATA.md 2.4. It never fetches a file that is already on disk. What it fetched is logged in `data/showcase/recorded-facts.json`.
- `sets.mjs` holds the authored values: the showcase day (10.3 to 10.7) and the 25 kinds (10.10).
- `build.mjs` writes the files in the shapes of the real replies kept in `data/showcase/shapes/`: `node pipeline/showcase/build.mjs` writes everything, `node pipeline/showcase/build.mjs day` the day alone, `node pipeline/showcase/build.mjs <showcase key>` one kind.
- `lib.mjs` holds the conversions of DATA.md 11.1 and the time forms, shared with `tools/showcase.mjs`.

`npm run showcase` checks every set against section 10 and prints one line per check.

- `fields.mjs` writes the map fields in the file families the scheduled job publishes. Run it after `build.mjs`: `node pipeline/showcase/fields.mjs`. So far it writes `fields/index.json`, the `rain` family for every set, and for the day the `now` family (temp, wind, cloud, pres at step 0) as smooth fields from the table of 10.8.

Not written yet: the `forecast` family (the later steps), the region lines of 10.8 that the headlines need, and the storm block (10.7).
