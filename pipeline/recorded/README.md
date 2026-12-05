# Recorded days

`node pipeline/recorded/record.mjs` records a day (DATA.md 10.12) with no browser. It calls the NWS addresses of the first recorded day again, under the same paths, and keeps the data repo's files as published at that instant under `fields/`: `index.json`, the rain files, the storm index and blocks, the `now` fields, the aurora grid, and the forecast steps from the hour before the instant to 6 hours after (`--hours N` changes that). It writes `data/recorded/<id>/` with its `manifest.json` and prints one line: how many replies, how many bytes, how many addresses did not answer, and whether a forecast of the five places speaks of rain.

`node --test tests/recorded-days.test.mjs` checks every recorded day's bytes and hashes.

The first day (`20261205T0639Z`) was made in a browser by `node lab/sources/run.mjs --record`, before the data repo published, and holds the NWS replies only.
