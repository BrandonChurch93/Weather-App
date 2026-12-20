# Assets

Every file in this project that the build did not make itself, with its source and its licence, and the terms of each tool the build used to make a picture. The rules are in `kit/06-ASSETS.md`. Times are Mountain Time. A claim is MEASURED (run here, with how), STATED (said by a named source) or UNKNOWN.

## Music

| File | Where it lives | Source | Status | Date |
| --- | --- | --- | --- | --- |
| `Weather App - Track - 1m50s.wav` (sha256 `a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306`) | The private sound repo, cloned at `audio/private/`; never committed here | Made in the planning chat and accepted by Brandon on Dec 4, 2026, 9:41 PM MT; its record is `audio/records/music.md` | Cleared, logged the same way as music he supplies (`kit/06-ASSETS.md`, Music and sounds) | Dec 4, 2026 |

The build makes no music and no generated sound. Its sound budget is 0 calls.

## Third-party files

| File | Source | Licence | Credit | Logged |
| --- | --- | --- | --- | --- |
| `public/fonts/InterVariable.woff2` (Inter 4.001, cut down to the characters the interface draws; record in `scripts/fonts/InterVariable.record.json`; licence text in `public/fonts/LICENSE.txt`) | https://github.com/rsms/inter (the copy the planner supplied: `references/drafts/layouts/fonts/InterVariable.ttf`) | SIL Open Font License 1.1, https://openfontlicense.org | Inter, by The Inter Project Authors | Dec 5, 2026 |
| `pipeline/places/zones.json`, and through it the `zone` field of `data/places/places.json` | National Weather Service, the table of counties and forecast zones of April 16, 2026 (https://www.weather.gov/source/gis/Shapefiles/County/bp16ap26.dbx) and the points service (https://api.weather.gov); U.S. Census Bureau, cartographic boundary files of 2023 for counties and for American Indian areas (https://www2.census.gov/geo/tiger/GENZ2023/kml/) | Works of the United States government, in the public domain (STATED by 17 U.S.C. 105; neither page sets other terms) | National Weather Service; U.S. Census Bureau | Dec 5, 2026 |
| `public/land/` (7 files, 4,967,012 bytes: `relief.png` the height of the land, `lines.png` the outline, the state lines and the lakes as distances, `land.json` their sheet, with the towns of the lower 48 (`towns`: 679 places, each its latitude, longitude and people, cut by `scripts/land/towns.mjs`), `first.png` the small first body's file (made by `scripts/land/first.mjs`), `read/` 3 pictures of the ground's reading (made by `scripts/land/read.mjs`); cut by `scripts/land/fetch.mjs` and `scripts/land/bake.py` onto the grid of the app's own fields) and `scripts/land/fine/` (43 pictures, 7,889,778 bytes, of the same height at three texels to a cell of the grid, where there is land, from the same bake; it does not ship) | Height: Terrain Tiles, terrarium format, zoom 7, latitude 20 to 55 north, longitude 130 to 60 west, 442 tiles (https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png). Outline, state lines, lakes, and the states as shapes: Natural Earth, 1 to 50 million, `ne_50m_coastline`, `ne_50m_admin_1_states_provinces_lines`, `ne_50m_lakes`, `ne_50m_admin_1_states_provinces` (https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/). The towns: Natural Earth, 1 to 10 million, populated places, `ne_10m_populated_places_simple.geojson` (https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson) | Terrain Tiles: free to use, the attribution list must be shown (STATED https://registry.opendata.aws/terrain-tiles/ and https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Natural Earth: public domain, no credit required (STATED https://www.naturalearthdata.com/about/terms-of-use/). The towns' file comes under the same terms, read on that page Dec 6, 2026, 3:49 PM MT: "All versions of Natural Earth raster + vector map data found on this website are in the public domain"; "No permission is needed to use Natural Earth. Crediting the authors is unnecessary" (STATED, the page's own words) | Terrain Tiles: the attribution text of https://github.com/tilezen/joerd/blob/master/docs/attribution.md , in full. Natural Earth: "Coastlines and borders: Natural Earth." Both as `kit/spec/DATA.md`, 12.4 Credit lines, has them. The towns: no credit is required by the terms; the page's own short text, where one is given, is "Made with Natural Earth." | Fetched Dec 6, 2026, 7:55 to 8:00 AM MT (MEASURED, the files' own times); the towns' file fetched Dec 6, 2026, 3:02 PM MT (MEASURED, the file's own time), 1 call of the run's 60 |

Owed before use, not in the repo yet: the star file (HYG v4.4, CC BY-SA 4.0) and the moon's surface (NASA's CGI Moon Kit, terms to be read), both named in `kit/06-ASSETS.md`, Third-party files.

## Third-party code that ships in the app

Pinned exact in `package.json`. MEASURED Dec 5, 2026, 1:13 AM MT: the `license` field of each package's own `package.json` in `node_modules`.

| Package | Version | Licence |
| --- | --- | --- |
| three | 0.187.0 | MIT |
| react, react-dom | 19.3.1 | MIT |
| astronomy-engine | 2.1.19 | MIT |

## Place lookup and weather coverage

The place list and state-name table are local search inputs, not a feed of weather observations. The December 20 integration uses a lookup fixture of 33,094 places and 55 state names. A match identifies a place; it does not guarantee an observation or a saved example for that place.

Search keeps typed text on the device. Selecting a place is a separate step from fetching its forecast. See [the place and ranking rules](kit/spec/DATA.md#92-ranking) and [the phone selection checks](FLOWS.md#phone-search-regression) for the boundary between lookup and weather.

## The weather sources

The sources the app reads, their terms and their credit lines are in `kit/spec/DATA.md`, 12.4 Credit lines, and what was measured of each is in `lab/sources/RECORD.md`. The Sources page shows the credits.

## Generated pictures and clips, and the terms of their tools

| What | Tool and model | Used in | Terms |
| --- | --- | --- | --- |
| The street plate with the walker and the street plate without (`assets-src/street/`, recipe in `assets-src/street/RECIPE.md`) | The chat's own picture generator, default model; the tool does not name the model (STATED in the recipe) | The plate without the walker stands behind the phone in the film's street shots (the kit's named fallback) | UNKNOWN: the model is not named, so its output terms could not be read. Open item O3 in `kit/PROGRESS.md` |
| Four clips of the walk (takes 1 to 4; none passed, none is in the film, none is committed) | The chat's own video generator: `seedance_2_5` (takes 1, 3, 4), `veo_3_1_fast` (take 2); no sound asked for | Nothing | Not needed: no clip is used |

## The approved pictures

The 178 pictures under `references/approved/` are Brandon's, approved by him; `references/approved/MANIFEST.sha256` holds their hashes. Which model made each is not recorded in the kit (`kit/06-ASSETS.md`, Terms of the tools). They are references: the app and the film draw none of them. The working review page shows them as tiles labelled "Approved picture" until a capture of the build replaces each.
