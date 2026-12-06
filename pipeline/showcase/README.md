# The showcase sets

The scripts that write `data/showcase/` (DATA.md section 10), so the sets can be made again.

- `record-points.mjs` records the real POINT and STATIONS replies once, one request at a time, under the courtesy rules of DATA.md 2.4. It never fetches a file that is already on disk. What it fetched is logged in `data/showcase/recorded-facts.json`.
- `sets.mjs` holds the authored values: the showcase day (10.3 to 10.7) and the 25 kinds (10.10). A kind's set is a base week with the kind laid over its own day (the hours to 6 AM of the day after): the showcase day's week for Denver in summer, `WINTER_WEEK` for the kinds of January, `MIAMI_WEEK` for the hurricane.
- `build.mjs` writes the files in the shapes of the real replies kept in `data/showcase/shapes/`: `node pipeline/showcase/build.mjs` writes everything, `node pipeline/showcase/build.mjs day` the day alone, `node pipeline/showcase/build.mjs <showcase key>` one kind.
- `lib.mjs` holds the conversions of DATA.md 11.1 and the time forms, shared with `tools/showcase.mjs`.

`npm run showcase` checks every set against section 10 and prints one line per check.

- `fields.mjs` writes the map fields in the file families the scheduled job publishes. Run it after `build.mjs`: `node pipeline/showcase/fields.mjs`. So far it writes `fields/index.json`, the `rain` family for every set, and for the day the `now` family (temp, wind, cloud, pres at step 0) as smooth fields from the table of 10.8.

The storm block (10.7) is written by `storms.mjs`, called from `fields.mjs`: for each Tornado or Severe Thunderstorm Warning of a set's ALERTS, `fields/storms/index.json` and one levels PNG and one JSON under `fields/storms/{id}/`, in the form the scheduled job publishes. The day and the `rainbow` kind hold the Atlanta storm; the `tornado` kind holds its own warning, with the same authored column, as DATA gives that kind no echo figures.

The `forecast` family of the day is written by `fields.mjs` too: run `2026061818`, hours 08 to 32, five layers an hour (125 PNGs and one `meta.json` under `fields/forecast/2026061818/`). Step 0 holds the same fields as `now`. At later steps Denver's temperature, wind, gust and cloud are read from Denver's own HOURLY and GRID, its pressure follows 10.5, and the other places follow an authored daily curve. This is the fallback of 10.8 (smooth fields from the table), not the archived run.

The region lines of 10.8 are held by places that carry cloud alone (`CLOUD_ONLY` in `fields.mjs`): overcast over the Great Lakes and the inland Northwest, broken cloud over Montana and Wyoming, clear south of Albuquerque. `regions.mjs` gives the region of DATA 7.5 for a point, from `states.json`, the Census Bureau's state lines at 1 : 20,000,000 (credit: U.S. Census Bureau).

The `rainbow` kind is the showcase day itself and carries every family the day has. The other 24 kinds carry the rain family, the storm list and the aurora file, and no temp, wind, cloud or pres field: DATA gives a kind no values away from its own place.

The saved places and the fields (Q34, Dec 5). A Map chip reads the temperature field at a place and the place's own screen reads its HOURLY, so on the day the field at Denver, Atlanta, New York and Seattle is that place's own HOURLY hour at every later step (step 0 is the table of 10.8, which is each place's temperature now). Nampa is no city of the table: it rides Boise's part of the field, which grades from Boise's value to Nampa's along the 30 km between them (`RIDER` in `fields.mjs`). The other cities take the shape of the saved places' hours at the same hour by the sun, scaled to their own swing (`dayCurves`), so a saved place does not stand in a ring among neighbours on another curve. `field-check.mjs` measures it: `node pipeline/showcase/field-check.mjs` prints each saved place's worst step, and `fieldHourlyFaults(set)` returns one line for each place and step outside 1 degree (none when all is well); `tests/data-field-hourly.test.mjs` runs it.

The cloud through the hours. The cities and the cloud lines hold their own numbers at every step, so broken cloud between them thickens and thins as a slow pattern of three long, unlike waves travels east (`CLOUD_DRIFT` and `CLOUD_WAVES` in `fields.mjs`): nothing changes inside a city's or a cloud line's own circle, nothing where the sky is clear or overcast, and nothing at step 0. Before this the steps from the sixth on were one picture.
