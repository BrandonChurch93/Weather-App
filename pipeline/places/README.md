# The place list

`bake.mjs` builds `data/places/places.json`, the PLACES of `kit/spec/DATA.md` 9.1, from the three public Census files of DATA section 2. Run it from the repo root: `node pipeline/places/bake.mjs`. The three files are fetched once into a folder outside the repo (`PLACES_CACHE`, or `places/` under the system's temporary folder) and are not kept in the repo.

The file holds one list a field, all in the order of the GEOID: `geoid`, `name`, `state`, `latitude`, `longitude`, `population`, `landSqMi`. Place number i is the i-th member of each list. The place id is not stored. It is the display name and the state code in lower case, joined by hyphens, as `placeId(name, state)` in `bake.mjs` makes it; the bake stops if two places would share one.

Why lists by field: with every one of the 32,074 places kept, rows packed to 0.92 MB with gzip and lists by field to 0.56 MB, which is under the 0.6 MB of DATA 13 row 13.

`npm run places` (`tools/places.mjs`) checks the file against DATA 9.1, 9.2, 8.4 and 13 row 13, and holds a plain copy of the ranking of 9.2 for that.

Not in the file: a time zone for each place. DATA 9.1 does not list one among the fields.

Credit: U.S. Census Bureau.
