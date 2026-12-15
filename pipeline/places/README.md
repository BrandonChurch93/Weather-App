# The place list

`bake.mjs` builds `data/places/places.json`, the PLACES of `kit/spec/DATA.md` 9.1, from the three public Census files of DATA section 2. Run it from the repo root: `node pipeline/places/bake.mjs`. The three files are fetched once into a folder outside the repo (`PLACES_CACHE`, or `places/` under the system's temporary folder) and are not kept in the repo.

The file holds one list a field, all in the order of the GEOID: `geoid`, `name`, `state`, `latitude`, `longitude`, `population`, `landSqMi`. Place number i is the i-th member of each list. The place id is not stored. It is the display name and the state code in lower case, joined by hyphens, as `placeId(name, state)` in `bake.mjs` makes it; the bake stops if two places would share one.

Why lists by field: with every one of the 32,074 places kept, rows packed to 0.92 MB with gzip and lists by field to 0.56 MB, which is under the 0.6 MB of DATA 13 row 13.

`npm run places` (`tools/places.mjs`) checks the file against DATA 9.1, 9.2, 8.4 and 13 row 13, and holds a plain copy of the ranking of 9.2 for that.

Not in the file: a time zone for each place. DATA 9.1 does not list one among the fields.

Credit: U.S. Census Bureau.

## The zone of a place

`node pipeline/places/zones.mjs` writes `pipeline/places/zones.json`; `bake.mjs` reads it and gives every place the field `zone`, an index into the head's list `zones` of IANA zone names. Run it only when the place list or a source changes: it asks the Weather Service about 90 places.

How a place gets its zone, in this order:

1. Four rules by hand, where both government sources are wrong (found Dec 5, 2026). Arizona is America/Phoenix, except a place whose point lies inside the Navajo Nation as the Census Bureau draws it, which is America/Denver (the Hopi land is a hole in that shape). The Aleutian Islands west of 169 degrees 30 minutes west are America/Adak, the two places past 180 degrees (Attu Station, Eareckson Station) among them. West Wendover, Nevada is America/Denver.
2. A state whose every county has the same letter in the Weather Service's table: the state's zone.
3. Else the county the place's point lies in (Census Bureau county lines), and that county's letter in the table.
4. Else, where the table gives the county two zones or a letter it does not explain, the Weather Service's own answer for the place's point (`properties.timeZone`).
5. Last, every place no rule by hand named is laid on the zones of 49 CFR 71 as the Department of Transportation draws them (Bureau of Transportation Statistics, National Transportation Atlas Database). Where the shapes name another zone than the one found, the shapes win, and `zones.json` lists the place under `moved` (found Dec 13, 2026: 27 places of Dubois, Pike and Pulaski Counties, Indiana; Elk City and White Bird, Idaho; six places of Dunn and McKenzie Counties, North Dakota). Fort Pierre, South Dakota is a fourth rule by hand: it keeps Central time with Pierre, against the law's line.

The row for `ASSETS.md`, in its terms:

| File | Source | Licence | Credit | Logged |
| --- | --- | --- | --- | --- |
| `pipeline/places/zones.json`, and through it the `zone` field of `data/places/places.json` | National Weather Service, the table of counties and forecast zones of April 16, 2026 (https://www.weather.gov/source/gis/Shapefiles/County/bp16ap26.dbx) and the points service (https://api.weather.gov); U.S. Census Bureau, cartographic boundary files of 2023 for counties and for American Indian areas (https://www2.census.gov/geo/tiger/GENZ2023/kml/) | Works of the United States government, in the public domain (STATED by 17 U.S.C. 105; neither page sets other terms) | National Weather Service; U.S. Census Bureau | Dec 5, 2026 |
