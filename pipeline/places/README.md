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

## County subdivisions: towns and townships

The place gazetteer holds cities, villages, boroughs and census places. In twelve states (CT, ME, MA, MI, MN, NH, NJ, NY, PA, RI, VT, WI) a town or township is a government of its own, and many a home is in one that the place gazetteer does not hold under its name: Edison, New Jersey (110,002 people), Natick, Massachusetts (37,316), North Hempstead, New York (237,692). STATED by the Census Bureau's glossary (https://www.census.gov/programs-surveys/geography/about/glossary.html): the minor civil divisions of these twelve states "also serve as general-purpose local governments that can perform the same governmental functions as incorporated places".

`bake.mjs` reads them from the 2024 gazetteer of county subdivisions (https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_cousubs_national.zip, 1,491,107 bytes, fetched once into the same folder) and the estimates file the places use (its rows of summary level 061), and writes them into the same file as the block `subdivisions`, after the places' own lists and with the same fields. The places of 9.1 are not changed by a byte: the file up to the block is the file as it was.

The rules, in this order:

1. The twelve states, and a functional status of A, B or C: an active government (https://www.census.gov/library/reference/code-lists/functional-status-codes.html). F is a row made to fill the hierarchy, N a legal entity that does nothing, S a statistical one.
2. Population: the July 1, 2024 estimate, matched on state, county and county subdivision code. From 5,000 people. 9.1 draws its own line there (a name of 5,000 people or more must be right), and the file stays under the 0.6 MB of DATA 13 row 13. RECKONED Dec 19, 2026: from 2,500 people (1,587 rows) the file would stand within 1,000 bytes of that limit, and with every town (5,206 rows) about 100,000 bytes over it.
3. Display name: the gazetteer name without its closing kind ("charter township", "township", "town", "plantation"). The bake stops at a name that still ends in a word in small letters.
4. A name that a place of the same state has is the place's. Where the place lies within 10 miles of the town's point (`SUBDIVISION_PLACE_MILES`, the app's own line between here and the next town) it stands for the town, and the town is left out: Hempstead, New York stays the village of 9.1. Where it lies farther off the town is another community, and it is listed with its kind after its name, "Township" (a charter township too) or "Town": Clinton Township, Michigan (101,359 people; the village of Clinton is 65 miles away).
5. Two towns of one name in one state: the larger is kept, then the one of the larger land area, as 9.1 keeps the larger of two places. Hamilton, New Jersey is the one of Mercer County (93,911), not the one of Atlantic County (28,669).
6. The point is the gazetteer's internal point, to 4 decimals. None is written by hand.
7. The zone is the state's, where the state has one. Michigan has two: Gogebic, Iron, Dickinson and Menominee Counties are on Central time (STATED by 49 CFR 71.5(a), https://www.ecfr.gov/current/title-49/subtitle-A/part-71/section-71.5), and a county subdivision's GEOID begins with its state and county. One town of the list lies there: Breitung.
8. The bake stops if a town and any other row would share an id.
9. The five boroughs of New York are listed with the towns: Bronx, Brooklyn, Manhattan, Queens and Staten Island. The place gazetteer holds New York as one city, and "brooklyn" found Brooklyn Park, Minnesota. The gazetteer of county subdivisions holds each borough as a row of functional status G (`SUBDIVISION_PART_STATUS`), which the Census Bureau's code list (https://www.census.gov/library/reference/code-lists/functional-status-codes.html) gives as "Active government that is subordinate to another unit of government". In the twelve states these five rows alone have it. STATED by the Census Bureau's guide to the geography of New York (https://www.census.gov/geographies/reference-files/2010/geo/state-local-geo-guides-2010/new-york.html): "The five boroughs that comprise New York city (one borough in each of the five counties) are not considered to be functioning governmental units", and "New York city is coextensive with the five boroughs (MCDs)". The name is the gazetteer's without its closing "borough"; the point is the gazetteer's internal point. The estimates file has no row of level 061 for a borough, so its people are its county's, the row of level 050 whose state and county begin the borough's GEOID: Bronx 1,384,724; Brooklyn (Kings County) 2,617,631; Manhattan (New York County) 1,660,664; Queens 2,316,841; Staten Island (Richmond County) 498,212. The bake stops unless the part of New York in that county (level 157, place 51000) holds every one of them, and it stops if a place of the state has the borough's name. The five sum to 8,478,072, the people of New York in the same file.

MEASURED Dec 19, 2026: 36,421 rows in the gazetteer; 12,045 in the twelve states; 8,389 active governments, each with an estimate; 1,599 of 5,000 people or more; 620 with the name of a place of their state, 536 of them within 10 miles of it and left to it (521 within 5 miles) and 84 farther off (79 farther than 25 miles); 48 left out because a larger town of their state has their name, 17 of them among the 84; 1,015 listed (PA 295, MI 154, NJ 146, NY 135, MA 105, CT 80, NH 33, RI 24, ME 16, WI 16, VT 6, MN 5), 67 of them with their kind after their name; with the five boroughs 1,020 rows (NY 140). The file grew from 1,813,079 to 1,876,658 bytes, and with gzip from 564,911 to 588,116 (23,205 more, 134 of them the boroughs), under the 600,000 of 13 row 13. The bake took 2.8 seconds.

Known and not mended: the 48 of rule 5 cannot be found (Monroe township, New Jersey, 38,043, of Gloucester County; Middletown township, Pennsylvania, 17,317, of Delaware County). Telling two towns of one name, one kind and one state apart needs the county in the name, and that is a ruling. A town within 10 miles of the place of its name is found by the place alone: "saginaw township" and "saginaw mi" are the city beside it. A borough is found by its own name: "nyc" finds nothing, a county's name ("kings county") finds nothing, and "new york" is the city as before. The first letters of a borough give it first where it is the largest name that begins so: "st" is Staten Island, then Stockton and the St. names.

In the app the towns are laid after the places (`withSubdivisions`, src/data/places.ts). Search finds them and an address may name one. A storm's place, its next town and the Map's cities are read from the places alone, because a town holds the people of the villages inside it, and a borough lies inside New York.

The row for `ASSETS.md`, in its terms:

| File | Source | Licence | Credit | Logged |
| --- | --- | --- | --- | --- |
| The block `subdivisions` of `data/places/places.json` | U.S. Census Bureau, the 2024 gazetteer of county subdivisions (https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_cousubs_national.zip) and the population estimates of July 1, 2024 (https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv) | Works of the United States government, in the public domain (STATED by 17 U.S.C. 105) | U.S. Census Bureau | Dec 19, 2026 |
