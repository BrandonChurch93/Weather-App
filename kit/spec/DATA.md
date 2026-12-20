# Weather App: data specification

Written Dec 4, 2026, 6:10 PM MT. This file is part of the kit. It says where every value in the app comes from, how it is converted and rounded, and what the app does when a source fails.

## 1. How to use this file, and the two modes

### 1.1 How to read it

- Sections 2 to 9 describe Live mode. Section 10 describes Showcase mode. Sections 11 and 12 hold for both. Section 13 lists what Phase 0 must measure.
- Screen names, showcase keys and icon codes (I01 to I39) are spelled as in `kit/spec/SCREENS.md`. That file names each value with a short code name such as `now.temp`; this file names the same values in words. Section 3.12 pairs the two.
- `kit/spec/SCREENS.md` rules the layout, the words and the states. This file rules where every value comes from and when it is absent. Where the two give different words for one slot, SCREENS.md wins; where they give different numbers for one value, this file wins. Rulings of SCREENS.md are cited as "ruling R22 of SCREENS.md"; this file's own are D1 to D52.
- Labels follow house rule 18. MEASURED lines give the date and the way it was checked. All MEASURED lines in this file were checked on Dec 4, 2026, between 4:21 PM and 7:58 PM MT, from a command line with the User-Agent "WeatherAppPlanning/0.1 (planning research)", unless the line gives another way. STATED lines give the full address. UNKNOWN lines name the test and the phase that settles them.
- Brandon's words appear only in quotes with a date. Every other choice in this file is a planner's ruling. Rulings that the kit's other files do not already carry are marked "Planner's ruling, Dec 4, 2026" and numbered D1 to D52 so they can be found and overturned one by one.
- This file writes no code. Where it gives a file layout or a formula, the build may choose how to implement it, but the names, numbers and tests stand.
- When this file and a picture disagree on a number, section 10.9 lists the difference and says which wins. There are five such differences.

### 1.2 The two data modes

| | Live mode | Showcase mode |
|---|---|---|
| What it is for | A visitor's real weather, now, at the current place and at saved places | The film, the unit stills, the tests, and Brandon's review menu |
| Where values come from | The sources in section 2, called at run time | Authored files that ship with the app, in the same shapes as the real replies (section 10) |
| World time (motion law M2) | The device clock | Fixed by the fixture: the showcase day is Thursday, June 18, 2026, 7:42 PM MDT (2026-06-19T01:42:00Z) |
| Outside calls | Two hosts only: `https://api.weather.gov` and the data repo's public address | None at all |
| Is it real | Yes, and every value carries its own time | No. It is authored, and the app says so (section 10.1) |

Brandon, Dec 3, 2026 (setup form): "the final deliverable is the video itself". Planner's ruling, Dec 4, 2026 (D44): the film is recorded from the app, so the app must draw the same thing on every run. That is what Showcase mode is for.

Live mode is real, and it is the app a visitor uses. Brandon, Dec 4, 2026, 10:07 PM MT: "Not sure if I mentioned that, but we’re going to need an API for this weather app. It needs to actually work."

Planner's note, Dec 4, 2026: this was already the plan, and it stays as written. Live mode reads the National Weather Service API from the visitor's browser, and the data repo that a scheduled job fills from NOAA's open data (sections 2 and 6), with no key and no cost.

Planner's ruling, Dec 4, 2026 (D51). A recorded day is not a third data mode. It is the replies of the live sources, recorded by the build at one instant, kept byte for byte, and played back with no outside call (10.12). It is played in Showcase mode, as the showcase day is: the same data module, files of the app's own origin, an empty list of hosts, and world time pinned to the instant in its `manifest.json` (1.4). So every line of this file that speaks of both data modes holds for it. It differs from the showcase day and the 25 kinds in one thing: its values are real. For a recorded day the rows "Where values come from" and "Is it real" of the table above read: the real replies, as received; and yes, real, of the date and hour it carries, never of now (12.5). Wherever this file or `kit/spec/SCREENS.md` says that Showcase mode is authored or is not real weather, it speaks of the showcase day and the 25 kinds, not of a recorded day. Reason: the film's one line that says real data must stand over real values (10.1), and the tests of the screens need days that no hand wrote. Fallback: none needed; with no recorded day on hand nothing else in this file changes. Test: the tests of 10.12.

### 1.3 How the app picks a data mode

Planner's ruling, Dec 4, 2026 (D1). The run mode is set by `?mode=` as the architecture file of the kit lists it. The data mode follows from it:

| Run mode | Data mode | Can it be changed |
|---|---|---|
| `live` (what a visitor opens) | Live mode | Yes: `?data=showcase` or the hidden review menu switches to Showcase mode. `?kind=<showcase key>` picks one of the 25 kinds and implies Showcase mode |
| `capture` (every still, clip, test and the final render) | Showcase mode | No. `?data=live` is ignored and logged |
| `autopilot` (plays the film for a look) | Showcase mode | No |
| `probe` (frame rate test) | Showcase mode | No |

Reason: one rule with no exception keeps every recorded frame repeatable. Fallback: none needed; the rule has no outside dependency.

A recorded day (1.2, D51) is named by `?recorded=<id>`, where `<id>` is the name of its folder under `data/recorded/` (10.12). It implies Showcase mode and changes no row of the table. In `capture`, a shot or a test may name `?recorded=<id>` for an id that exists in `data/recorded/`; everything else in `capture` stays on the showcase day as before, and `?data=live` is still ignored and logged. In `live`, the hidden review menu lists the recorded days, and `?recorded=<id>` plays one. With it, `?kind=` and `?time=` are ignored and logged: world time is the instant in the manifest and nothing else. An id with no folder is ignored and logged, and the app runs as if it were not given. Recorded days are left out of `dist/`, so a visitor's app never loads one. `autopilot` follows the film: where the build that runs it holds the recorded day of `film.realDataDay` (the film's own build), the shot `tour:map` plays that day there as in `capture`; from `dist/`, which holds no recorded day and no film layer, `autopilot` plays the showcase Map and shows no real-data line. Reason: `autopilot` is a look at the film, so it must show what the film shows. Fallback: none needed. Test: `?recorded=<id>&kind=thunderstorm&time=13:00` opens the recorded day at its own instant with its own weather, and the log names the two ignored parameters; `?recorded=20000101T0000Z`, which has no folder, opens Live mode in `live` with one console warning; in `capture` it stops the capture by rejecting `window.drawn.ready` with an error that names the id (ruled D1147, Dec 13; in force once the data seat's head lands after Preview 17's recording; until then `capture` opens the showcase day and the log says so).

`?time=HH:MM` sets world time on the date of the set in view, in the zone of the place in view, and implies Showcase mode. Its default in Showcase mode is the instant of the set in view: 19:42 for the showcase day, and each kind's own instant for a kind (10.10, D36). Test: `?kind=thunderstorm` alone opens at 10:00 PM on June 18, 2026; `?kind=thunderstorm&time=13:00` opens at 1:00 PM on the same date with the same weather.

### 1.4 How Showcase mode is pinned with no outside call

- One data module is the only code that may fetch. Screens, sculptures and the map ask it for values by name and never fetch on their own.
- In Showcase mode the module reads only files that ship with the app (same origin). It holds a list of allowed hosts, and in Showcase mode that list is empty.
- The sun and moon come from a library that runs in the page (section 5), in both modes. They need no call.
- Fonts, relief, coastlines, state lines and the place list are baked into the app in both modes (sections 7 and 9).
- Test (no outside call): load each of the 16 screens and each of the 25 kinds in `capture`, with a network recorder on. The test asserts that the count of requests to any host other than the app's own origin is 0.
- Test (repeatable): draw the same frame number twice on fresh pages in `capture`. The test asserts that every value shown as text is identical and that the fixture's time, not the device clock, is the world time.
- Test (same path): the list of data module functions called in Showcase mode equals the list called in Live mode for the same screen. Only the fetch layer differs.

### 1.5 The device's position

Which place is shown first, and when the app asks for the device's position, are ruled in `kit/spec/SCREENS.md` (the Search screen and the states `first-open`, `location-off` and `outside-us`). Planner's ruling, Dec 4, 2026 (D2), the data side only:

- The position is rounded to 4 decimals and sent to one address only, POINT at `https://api.weather.gov`. It is kept on the device and goes nowhere else.
- The current place takes its name from POINT; its place id is `here` (9.1).
- When POINT shows that the position is outside the area the NWS forecast covers, the data module raises `outside-us` (12.1). The three answers that mean this, and what follows, are in 12.6, Outside the coverage.
- In Showcase mode the device is never asked; the current place is Denver, Colorado (39.7392, -104.9903).

Reason: no server of ours exists to send it to, and none is needed. Fallback: none needed.

## 2. Sources

Keyless and free only. No key, no secret and no paid API anywhere (settled).

### 2.1 Who calls what

Planner's ruling, Dec 4, 2026 (D3). The browser calls two hosts: the NWS API, and the data repo's public address. Everything else is fetched by the scheduled job (section 6) and republished small, or is baked into the app at build time. Reason: the other sources are too large for a phone, are not readable by a browser, or change address by the minute. Fallback: none; a source that fails hides its values (section 12).

### 2.2 The table

| Name used in this file | Address | What it gives | How often it changes | Browser may call it directly | Terms and credit | Courtesy asked | Limits |
|---|---|---|---|---|---|---|---|
| NWS API | `https://api.weather.gov` | Point forecast (hours and days), raw forecast grid, station observations, active warnings | Observations every 5 to 60 minutes; forecasts about hourly; warnings within seconds | Yes. MEASURED Dec 4, 2026, 5:35 PM MT: `access-control-allow-origin: *` on `/points`, `/gridpoints/.../forecast`, `/stations/KDEN/observations/latest`, `/alerts/active`, `/alerts` | STATED https://www.weather.gov/disclaimer : public information, free to use; do not imply endorsement. Credit line: "National Weather Service" | STATED https://www.weather.gov/documentation/services-web-api : "A User Agent is required to identify your application." MEASURED 4:25 PM: a browser's own User-Agent returns 200; no User-Agent returns 403 | STATED same page: "The rate limit is not public information, but allows a generous amount for typical use." Retry "typically within 5 seconds". STATED https://weather-gov.github.io/api/general-faqs : cache `/points`; "Please don't use cache busting techniques" |
| HRRR | `https://noaa-hrrr-bdp-pds.s3.amazonaws.com/hrrr.YYYYMMDD/conus/hrrr.tHHz.wrfsfcfFF.grib2` and the same name with `.idx` | NOAA's 3 km forecast model for the lower 48: temperature, wind, gust, cloud, rain rate, sea level pressure, by the hour | A new run every hour. Runs at 00, 06, 12 and 18 UTC reach 48 hours; the others reach 18 hours (MEASURED 4:30 PM) | Readable (CORS open, MEASURED 5:35 PM on an `.idx` file) but not used by the browser: one field is 0.1 to 2.4 MB of GRIB, a weather file format a browser cannot read | STATED https://registry.opendata.aws/noaa-hrrr-pds/ : NOAA open data, free to use; credit asked when used unaltered; no implied endorsement. Credit line: "NOAA" | None stated | None stated |
| MRMS | `https://noaa-mrms-pds.s3.amazonaws.com/CONUS/{Product}_{level}/YYYYMMDD/MRMS_{Product}_{level}_YYYYMMDD-HHMMSS.grib2.gz` | NOAA's radar mosaic for the lower 48 on a 0.01 degree grid: rain rate now, reflectivity (radar echo strength) at 33 heights, echo top height | Every 2 minutes, posted about 1 minute later (MEASURED 4:30 PM; names seen at 5:35 PM: `...20261205-000040`, `-000241`, `-000440`) | Readable (CORS open, MEASURED 5:35 PM on a listing) but not used by the browser: gzip GRIB, 28 to 40 MB for one set of 33 heights | STATED https://registry.opendata.aws/noaa-mrms-pds/ : open to the public, "can be used as desired"; credit asked for unaltered data; altered data must not be passed off as original. Credit line: "NOAA" | None stated | None stated |
| ProbSevere | `https://noaa-mrms-pds.s3.amazonaws.com/ProbSevere/YYYYMMDD/MRMS_PROBSEVERE_YYYYMMDD_HHMMSS.json` | One outline per storm with motion (metres per second east and south), hail size, echo top, flash rate | Every 2 minutes; 163 to 512 KB (MEASURED 4:39 PM) | Readable, not used by the browser: the seconds in the name vary, so the folder must be listed first | Same as MRMS | None stated | None stated |
| SWPC aurora | `https://services.swpc.noaa.gov/json/ovation_aurora_latest.json` | NOAA's northern lights forecast: a number from 0 to 100 on a 1 degree grid of the whole globe, 65,160 points | About every 5 minutes; `cache-control: max-age=60` (MEASURED 5:35 PM: 927,230 bytes, forecast time 48 minutes ahead of observation time) | Readable (CORS open, MEASURED 5:35 PM) but not used by the browser: 0.93 MB for one number | UNKNOWN: https://www.swpc.noaa.gov/content/data-access carries no licence line. NOAA data is normally free with credit. See 13, item 14. Credit line: "NOAA Space Weather Prediction Center" | None stated | None stated |
| Census gazetteer | `https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip` | 32,333 US places: name, state, land area, latitude, longitude. No population | Once a year | No (no CORS header). Baked at build time | US Census Bureau, public data. Credit line: "U.S. Census Bureau" | None stated | None stated |
| Census population | `https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv` | Population estimates for 19,479 incorporated places, July 1, 2024 | Once a year | No. Baked at build time | Same as the gazetteer | None stated | None stated |
| Census 2010 gazetteer | `https://www2.census.gov/geo/docs/maps-data/data/gazetteer/Gaz_places_national.zip` | 2010 census counts for 29,514 places, including places that are not incorporated | Never | No. Baked at build time | Same as the gazetteer | None stated | None stated |
| Terrain Tiles | `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png` | Height of the land, as picture tiles | Rarely | Yes (CORS open, MEASURED 5:35 PM, tile 5/6/12, 88,744 bytes). Baked at build time all the same | STATED https://registry.opendata.aws/terrain-tiles/ and https://github.com/tilezen/joerd/blob/master/docs/attribution.md : free to use; the attribution list on the second page must be shown | None stated | None stated |
| Natural Earth | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_coastline.geojson`, `.../ne_50m_admin_1_states_provinces_lines.geojson`, `.../ne_50m_lakes.geojson` | Coastlines (1,428 lines, 1.64 MB), state lines (581 lines, 0.88 MB), lakes (412 shapes, 0.88 MB), at a scale of 1 to 50 million | Rarely | Yes (CORS open, MEASURED 5:35 PM). Baked at build time all the same | STATED https://www.naturalearthdata.com/about/terms-of-use/ : public domain; no credit required. Credit line (given anyway): "Natural Earth" | None stated | None stated |
| Astronomy Engine | `https://github.com/cosinekitty/astronomy` (npm package `astronomy-engine`, version 2.1.19) | Sun and moon position, rise and set, phase. A library in the page; no data call | Never | Not a network source | MIT licence (MEASURED 4:39 PM, licence file read) | None | None |
| The data repo | The public address of the second repo (section 6) | The job's output: packed map fields, storm blocks, the trimmed aurora grid | Every 5 minutes to every 6 hours, by family | Yes (to be confirmed, 13 item 3) | Brandon's own repo; holds only public NOAA data, repacked | None | Section 6.6 |

### 2.3 Sources looked at and not used in v1

Air quality (settled: out of v1). NASA GIBS cloud pictures, the RTMA analysis, the NBM and NDFD forecast files, GOES lightning files, the IEM picture tiles and the National Hurricane Center storm file. Each is free, and each would add a second path for a value that the sources above already give. They are not called by the app or the job.

### 2.4 Courtesy rules the build must keep

- The browser sends no made-up header to the NWS API. A browser's own User-Agent is enough (MEASURED above).
- The job sends `User-Agent: Weather-App-Data (https://github.com/BrandonChurch93/Weather-App)` on every call it makes.
- No random query strings. The app honours the cache headers it is sent. `/points` answers are kept on the device for 7 days per place.
- The app calls the NWS API from the visitor's browser, never through a relay of its own (settled: no relay server). STATED https://www.weather.gov/documentation/services-web-api : "Proxies are more likely to reach the limit, whereas requests directly from clients are not likely."
- One request at a time per address; a failed call is retried once after 5 seconds and once more after 30 seconds, then the fallback ladder takes over.
- STATED same page: the User-Agent rule "will be replaced with an API key in the future". No date is given. All NWS calls go through one NWS module (settled), so a key could later be added in one place. Until NWS gives a date, nothing is built for it.

## 3. The value map

### 3.1 Short names for addresses

| Short name | Address pattern | Kept how long |
|---|---|---|
| POINT | `https://api.weather.gov/points/{lat},{lon}` (latitude and longitude to 4 decimals) | 7 days per place, on the device |
| HOURLY | `https://api.weather.gov/gridpoints/{office}/{x},{y}/forecast/hourly` | as its cache header says (about 35 to 60 minutes) |
| FORECAST | `https://api.weather.gov/gridpoints/{office}/{x},{y}/forecast` | as its cache header says |
| GRID | `https://api.weather.gov/gridpoints/{office}/{x},{y}` | as its cache header says (about 1 hour) |
| STATIONS | `https://api.weather.gov/gridpoints/{office}/{x},{y}/stations` | 7 days per place |
| OBS | `https://api.weather.gov/stations/{id}/observations/latest` | as its cache header says (up to 5 minutes) |
| OBSLIST | `https://api.weather.gov/stations/{id}/observations?limit=12` | 5 minutes |
| ALERTS | `https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning` | 60 seconds |
| FIELDS | the data repo, families `forecast`, `now`, `rain` (section 6) | by `index.json` |
| STORMS | the data repo, family `storms` (section 6) | by `index.json` |
| SKY | the sun and moon module (section 5); no address | computed |
| PLACES | the baked place list (section 9); no address | shipped with the app |

`{office}`, `{x}` and `{y}` come from POINT: `properties.gridId`, `properties.gridX`, `properties.gridY`. MEASURED 5:35 PM: Denver gives BOU, 63, 62.

### 3.2 The station ladder

Many "now" values come from a weather station, and stations are patchy. MEASURED Dec 4, 2026, 4:22 PM MT: the nearest station to Denver had a newest record 2 hours 37 minutes old with empty condition words; Denver International gave no barometric pressure in any of 40 records that day; wind gust was null at all three stations asked.

Planner's ruling, Dec 4, 2026 (D4). The station ladder, used wherever a table below says "station ladder":

1. The nearest station in STATIONS (the list comes nearest first) whose newest record is under 90 minutes old and has this value not null.
2. The same test on the second, third and fourth stations in the list, in order.
3. The newest record under 12 hours old, among the same four stations, that has this value. The screens are then in the state `stale` (12.1) and show that record's time.
4. Hide the value.

Each value climbs the ladder on its own, so temperature may come from one station and pressure from another. The app keeps the station id and record time beside every value it shows. Reason: a single station is often missing one field. Fallback: step 3, then step 4. No forecast value ever stands in for a reading, with one exception named in its row: the condition now.

Test: with an OBS fixture whose temperature is null and a second station that has it, the temperature shown is the second station's. With all four stations between 90 minutes and 12 hours old, the value shown is the newest of them and the state is `stale`. With all four over 12 hours old, the value is hidden.

### 3.3 Frame values (every screen)

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| place name | Current place: POINT `properties.relativeLocation.properties.city`. Searched or saved place: PLACES display name | text | as given | all | PLACES name of the nearest place within 30 miles; then "Current location" |
| state | POINT `properties.relativeLocation.properties.state`, or PLACES state | two letters; full name from a baked table of 50 states, DC, Puerto Rico, Guam, the U.S. Virgin Islands and the Northern Mariana Islands (12.6) | "Colorado" in headings, "WA" in Search | Now, Tonight, This week, Storm, Warning, Search | hide |
| local date, local time | World time (device clock in Live mode) shown in the place's zone: POINT `properties.timeZone` | IANA zone name such as America/Denver | "Thursday, June 18", "7:42 PM" (section 11) | Now, Map, Places | PLACES carries a zone for every place; if both are missing, the device's own zone |
| current-location flag | True for the place that came from the device's location | yes or no | an arrow, as SCREENS.md has it | Places | absent: no arrow |
| map area name | Ruling R22 of SCREENS.md, from the map view (7.5) | text | "United States", "Mountain West" | Map | hide |

### 3.4 Now

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| temperature now | OBS `properties.temperature.value` | degrees Celsius; F = C x 9 / 5 + 32 | whole degree, "64°" | Now, Tonight, Map, Places, Search | station ladder |
| condition now (words and icon) | Icon code from OBS `properties.icon` (the code is read out of the address; the picture is never loaded). Words from the app's own table in section 4.3, so words and icon always agree | text address | one of I01 to I39; words such as "Light rain" | Now, Map rain, Places, Search | station ladder on `icon`, steps 1 and 2; then the HOURLY current period's `icon`, because without a condition the screen has no weather kind and the hour's code is the service's own word for this hour; then hide both |
| feels like | OBS `properties.heatIndex.value`, else OBS `properties.windChill.value`, else GRID `properties.apparentTemperature.values[]` for the current hour | degrees Celsius to Fahrenheit | whole degree | Now, Map temperature | the three in that order; then hide the words "Feels like" and the number together |
| today high | GRID `properties.maxTemperature.values[]`: the entry whose time span covers local noon of the local date (before 6 AM: the same rule, on the new date) | degrees Celsius to Fahrenheit | whole degree | Now, This week, Places | FORECAST: the first period with `isDaytime` true on that date; then hide |
| today low | GRID `properties.minTemperature.values[]`: the entry whose time span covers the coming local 5 AM (before 6 AM: the 5 AM of the night in progress) | degrees Celsius to Fahrenheit | whole degree | Now, This week, Places | FORECAST: the first period with `isDaytime` false; then hide |
| special sky note | Computed (section 4.5): present only when the kind is `rainbow`, `stars`, `full_moon` or `northern_lights` | none | two short sentences (section 3.11) | Now on desktop and iPad | no condition met: hidden |

Rules that keep these honest are in section 11.3 (a high below the current temperature, and others).

### 3.5 Tonight and the hour lists

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| hour | HOURLY `properties.periods[].startTime`, shown in the place's zone. Periods whose `endTime` has passed are skipped (MEASURED 4:21 PM: the first period sent was already over) | ISO time with offset | "8 PM", "12 AM" | Now, Tonight | hide the hour list; state `source-down` (12.1) |
| hour icon | HOURLY `periods[].icon` (code read from the address), with day or night decided by the app (section 4.2) and intensity from GRID `properties.weather.values[]` (section 4.4) | text address | one of I01 to I39 | Now, Tonight | code missing: the icon for the sky cover in GRID `properties.skyCover` (section 4.6); then no icon for that hour |
| hour temperature | HOURLY `periods[].temperature` | whole degrees Fahrenheit (`temperatureUnit` is "F") | as sent | Now, Tonight | GRID `properties.temperature.values[]` spread over each entry's time span; then hide |
| hour chance of rain | HOURLY `periods[].probabilityOfPrecipitation.value` | percent, may be null | whole percent; shown only when 20 or more and the hour's icon is a rain, snow or thunder icon | Now | null: hidden |
| hours summary sentence | Computed from the hour list (section 3.11) | none | up to three short sentences | Tonight | no rule fits: hidden |
| hour wind speed | Column NOW: wind speed (3.7). Later hours: GRID `properties.windSpeed.values[]` | km per hour; mph = km/h x 0.621371 | whole mph | Wind | HOURLY `periods[].windSpeed` (text such as "9 mph" or "5 to 10 mph": take the last number); then hide the column |
| hour humidity | Column NOW: humidity (3.7). Later hours: HOURLY `periods[].relativeHumidity.value` | percent | whole percent | Humidity | GRID `properties.relativeHumidity.values[]`; then hide the column |
| hour pressure | Column NOW: pressure (3.7). Later hours: pressure now plus the forecast change at the place, read from FIELDS layer `pres` (section 7.2): P(k) = P(now) + [S(k) - S(0)] | S in hPa; inHg = hPa x 0.0295300 | two decimals | Pressure | FIELDS missing or older than 12 hours: only the NOW column is shown and the sentence is hidden |

On Wind, Humidity and Pressure the eight columns are NOW and the next seven whole hours (settled: the first lit column is NOW). At 7:42 PM they are NOW, 9 PM, 10 PM, 11 PM, 12 AM, 1 AM, 2 AM, 3 AM. NOW stands in for the whole hour nearest to the instant, h0 (8 PM at 7:42 PM), so that hour has no column of its own; the columns are h0 and the seven hours after it. On Now, the hour list starts at the first whole hour after the instant (also 8 PM at 7:42 PM) and holds forecast values, so 64° now and 62° at 8 PM do not clash.

Planner's ruling, Dec 4, 2026 (D5). The hour pressure line is the measured pressure carried forward by the model's change, not the model's own pressure. Reason: the NWS point forecast has no usable pressure (MEASURED 4:25 PM: the grid's `pressure` layer was empty at Denver and had no unit at Atlanta), and a model value beside a station value would jump at the first column. Fallback: NOW column only.

### 3.6 This week

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| day name | FORECAST `properties.periods[].startTime` in the place's zone | ISO time | TODAY, then FRI, SAT and so on; seven days | Now, This week | hide the week; state `source-down` (12.1) |
| day icon | FORECAST: the `icon` of the day's `isDaytime` true period. For TODAY after that period has dropped out of the reply: the icon of the first period | text address; when it has two parts (`.../snow,60/snow,80`) the part with the higher percent wins, the second on a tie | one of I01 to I39, always the day form except for TODAY at night | Now, This week | no icon for that day |
| day high | FORECAST: `temperature` of the day's `isDaytime` true period. TODAY: today high (3.4) | whole degrees Fahrenheit | as sent | Now, This week | hide that number |
| day low | FORECAST: `temperature` of the night period that follows that day. TODAY: today low (3.4) | whole degrees Fahrenheit | as sent | Now, This week | hide that number |
| day chance of rain | FORECAST: the higher of `probabilityOfPrecipitation.value` in the day's two periods | percent, may be null | whole percent; shown only when 20 or more | This week | null or under 20: hidden |
| week summary sentence | Computed from the seven days (section 3.11) | none | up to two short sentences | This week | no rule fits: hidden |

MEASURED 4:22 PM: FORECAST has 14 periods, day and night in turn, and drops today's daytime period once it is evening. That is why today high comes from GRID.

### 3.7 The five readings

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| wind speed | OBS `properties.windSpeed.value` | km per hour; mph = km/h x 0.621371 | whole mph; under 1 mph reads "Calm" | Now, Wind, Map wind | station ladder |
| wind direction (letter, words, degrees) | OBS `properties.windDirection.value`: the direction the wind comes from | degrees | degrees to the nearest 10; letter from eight 45 degree sectors centred on N, NE, E, SE, S, SW, W, NW; words "From the west" from the same letter | Now, Wind | station ladder; hidden when the speed reads "Calm" or the value is null |
| gust | OBS `properties.windGust.value` | km per hour to mph | whole mph | Now, Wind, Map wind | OBS value only if under 90 minutes old; hidden when null or when it is not at least 3 mph above the wind speed |
| wind strength name | Computed from the wind speed in mph on the Beaufort scale. STATED https://www.weather.gov/mfl/beaufort : under 1 Calm; 1 to 3 Light air; 4 to 7 Light breeze; 8 to 12 Gentle breeze; 13 to 18 Moderate breeze; 19 to 24 Fresh breeze; 25 to 31 Strong breeze; 32 to 38 Near gale; 39 to 46 Gale; 47 to 54 Severe gale; 55 to 63 Storm; 64 to 72 Violent storm; 73 and over Hurricane force. The page's top row reads "Hurricane", 72 to 83 mph; the app writes "Hurricane force" from 73, as SCREENS.md rules, so it is never read as the weather kind | none | sentence case, "Gentle breeze" | Wind | hidden with the wind speed |
| wind outlook sentence | Computed from the hour wind speeds (section 3.11) | none | one sentence | Wind | hidden |
| humidity | OBS `properties.relativeHumidity.value` | percent, a long decimal | whole percent | Now, Humidity | station ladder |
| dew point | OBS `properties.dewpoint.value` | degrees Celsius to Fahrenheit | whole degree | Now, Humidity | station ladder |
| comfort word | Computed from the dew point in Fahrenheit. Planner's ruling, Dec 4, 2026 (D6): under 30 Dry; 30 to 54 Comfortable; 55 to 64 Humid; 65 to 69 Muggy; 70 and over Oppressive | none | one word | Humidity | hidden with the dew point |
| visibility | OBS `properties.visibility.value` | metres; miles = m / 1609.344 | whole miles; under 1 mile before rounding (under 1,609.344 m) reads "Under 1 mi"; 10 or more reads "10 mi" | Humidity | station ladder (the forecast grid's visibility layer is empty, MEASURED 4:25 PM, so there is no other source) |
| lowest humidity tonight | The lowest hour humidity from now until the next sunrise at the place. From 4 AM while the sun is still down, LOWEST TODAY takes in the day to come as far as the 25 hours held reach. Where the place has neither a sunrise nor a sunset in the day ahead (a polar night, a polar day), LOWEST AHEAD takes in every hour held | percent | whole percent | Humidity | hidden when the hour humidity line is hidden |
| humidity outlook sentence | Computed (section 3.11) | none | one sentence | Humidity | hidden |
| pressure | OBS `properties.barometricPressure.value`, else OBS `properties.seaLevelPressure.value` | pascals; inHg = Pa / 3386.389 | two decimals, "29.92 in" | Now, Pressure | station ladder; OBSLIST of the same station is searched for the newest value under 90 minutes old before moving to the next station; no forecast step; then hide |
| pressure trend word | Computed from pressure change past 3 hours. The three words and their steps are ruling R20 of SCREENS.md: +0.02 in or more Rising; -0.02 in or less Falling; between them Steady. Planner's ruling, Dec 4, 2026 (D7): the change is rounded to two decimals before the word is chosen, and "slowly" is added only in the pressure outlook sentence (3.11) | none | sentence case | Now, Pressure | hidden with the change |
| pressure change next 6 hours | FIELDS layer `pres` at the place: S(6) - S(0) | hPa to inHg | two decimals with a sign, "+0.05 in" | Pressure | hidden |
| pressure change past 3 hours | OBSLIST, same station and same field as pressure: newest value minus the value closest to 3 hours earlier (between 2 h 30 min and 3 h 30 min earlier) | pascals to inHg | two decimals with a sign | Pressure | no such earlier record: hidden, and the trend word with it |
| sea level pressure (hPa) | OBS `properties.seaLevelPressure.value`; else the newest non-null value in OBSLIST under 90 minutes old | pascals; hPa = Pa / 100 | whole hPa | Pressure | station ladder. Not on any screen in v1: `kit/spec/SCREENS.md` leaves the SEA LEVEL fact out, since hPa is not a settled unit. The value stays in the data module |
| pressure outlook sentence | Computed from pressure change next 6 hours (section 3.11) | none | one sentence | Pressure | hidden |
| sunset time, sunrise time | SKY (section 5), for the place and local date; from sunset to sunrise, the next sunrise and the sunset just past (D43, under this table) | computed | to the minute, "8:30 PM" | Now, Sun | never missing |
| time until sunset | Sunset time (as shown, to the minute) minus the local time (minutes cut off) | minutes | "In 48 minutes"; short form "In 48 min"; 60 or more "In 2 h 5 min"; after sunset the Sun page leads with the next sunrise in the same form | Now, Sun | never missing |
| length of day | Sunset minus sunrise of the local date, from the two times as shown; from sunset to sunrise, of the day that begins at the next sunrise (D43) | minutes | "14 h 58 min" | Sun | never missing; on a day with no sunrise or no sunset the value is hidden |
| end of dusk (last light) | SKY: the evening instant when the sun's centre is 6 degrees under the horizon | computed | to the minute | Sun | hidden on a day when the sun does not go that low |
| start of dawn (first light) | SKY: the morning instant, before the next sunrise, when the sun's centre is 6 degrees under the horizon (D43) | computed | to the minute | Sun, from sunset to sunrise | hidden when the sun does not go that low |
| light outlook sentence | Computed (section 3.11) | none | one sentence | Sun | hidden |
| lit share of the moon | SKY | fraction | whole percent (section 11.2 for the ends) | Moon | never missing |
| moon phase name | SKY, from the moon's phase angle (section 5.5) | degrees | sentence case, "Waxing crescent" | Moon | never missing |
| moonset time, moonrise time | SKY: the next moonset and the next moonrise after the instant shown | computed | to the minute; a rise or set that falls on another day than the one shown wears its short day name before the time, "Fri 10:45 AM" | Moon | none in the next 24 hours: hidden |
| next full moon date | SKY: the next full moon after the instant shown, as a date in the place's zone | computed | "June 29" | Moon | never missing |
| night sky outlook sentence | Computed (section 3.11): one of ten first sentences, and "Stars after." behind a set named this night under a clear sky | none | up to two sentences | Moon | never missing |

Planner's ruling, Dec 4, 2026 (D43). The Sun page from sunset to sunrise. `sun.rise` is the next sunrise: the reading on Sun, the left foot mark and the time on Now are one time. `sun.set` is the sunset just past, in the fact SUNSET and at the right foot. DAYLIGHT is the length of the day that begins at that sunrise, its sunset minus its sunrise, from the two times as shown. `sun.first_light` is the morning instant before that sunrise when the sun's centre is 6.0 degrees under the horizon, no refraction, to the minute. From sunrise to sunset every value is the local date's, as the rows above say. Reason: one sunrise time on the page, and facts that look ahead as the reading does. Fallback: none needed. MEASURED Dec 4, 2026 with the library of 5.1 (Python build), Denver at 1,609 m: June 19, 2026 sunrise 5:32:20 AM MDT, sunset 8:30:29 PM MDT, the sun's centre 6.0 degrees down at 4:59:07 AM MDT; March 10, 2026 sunrise 7:19:29 AM MDT; March 11, 2026 sunrise 7:17:55 AM MDT. Test: on the showcase day with the time set to 10:00 PM MDT, the reading and the left foot read "5:32 AM", SUNSET "8:30 PM", DAYLIGHT "14 h 58 min" and FIRST LIGHT "4:59 AM". Test: a fixture for Denver on March 10, 2026 at 10:00 PM MDT shows "7:18 AM" as the reading and at the left foot.

### 3.8 Map and its four layers

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| map headline and second line, per layer | Computed from the field in view and the cities in view (section 3.11) | none | one headline, up to two sentences under it | Map | no rule fits: both hidden |
| per city temperature | FIELDS layer `temp`, sampled at the city (section 7.2). For the current place and saved places at the NOW step: temperature now (3.4) | packed byte to degrees Fahrenheit by the scale in the layer's `meta.json` | whole degree | Map temperature, Map rain | field missing: chips show the name only |
| per city wind speed and gust | FIELDS layer `wind`. For the current place and saved places at NOW: wind speed and gust (3.7). For a city under a warning: the gust is the warning's highest gust (3.9) | packed bytes to mph | whole mph; gust shown only when 3 mph or more above the speed | Map wind | as above |
| per city cloud cover | FIELDS layer `cloud` | percent | whole percent | Map cloud | as above |
| per city sky word | Computed from cloud cover. STATED https://www.weather.gov/bgm/forecast_terms (in eighths): 0 to 12 Clear; 13 to 37 Mostly clear; 38 to 62 Partly cloudy; 63 to 87 Mostly cloudy; 88 to 100 Overcast. The page's own word for the last band is "Cloudy"; the app says "Overcast", the word on the pictures | none | sentence case | Map cloud | hidden with the cloud cover |
| per city note | Rain layer: condition words of that place. Temperature layer: "Feels like" and the value. Wind layer: "Gusts" and the value. Cloud layer: the sky word. A city under a warning, on the rain layer: the kind word and "until" with the end time, "Thunderstorms until 11 PM EDT" | as each value | as each value | Map, for the selected city and any city under a warning | value absent: no note |
| forecast frames 24 hours | FIELDS families `now`, `rain` and `forecast` (sections 6 and 7) | packed pictures | 25 steps: NOW and the next 24 whole hours | Map time bar | section 7.3 |

Planner's ruling, Dec 4, 2026 (D8). On the map, the current place and every saved place show their point values at the NOW step, so that Denver reads the same on Now, Map and Places. Every other city, and every city at a later step, shows the value of the field under it. Reason: the settled rule is point values for places and gridded fields for the map; the same place must not show two temperatures at once. Fallback: if the point value is hidden, the field value is shown.

### 3.9 Storm and Warning

All from ALERTS unless the row says otherwise. Paths are under `features[].properties`. Section 8 has the parsing rules.

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| warning type | `event` | text | capitals, "SEVERE THUNDERSTORM WARNING" | Storm, Warning | never absent on a warning |
| warning end time with zone | `ends`; else `parameters.eventEndingTime[0]`; else `expires` | ISO time with offset | "Until 11:00 PM EDT"; short form "11 PM EDT" when the minutes are 00, else the long form is kept | Storm, Warning, Map | all three absent: the warning is not shown at all |
| storm direction | `parameters.eventMotionDescription[0]`: the number before "DEG" is where the storm comes from; add 180 | degrees | eight-point letter of where it is going, "NE"; words "northeast" | Storm, Warning | ProbSevere motion from STORMS; then hide the MOVING fact |
| storm speed | the same field: the number before "KT" | knots; mph = kt x 1.15078 | nearest 5 mph | Storm, Warning | as storm direction |
| next town | Computed from the storm position (the last pair in the same field), its direction and PLACES (section 8.4) | none | "Toward Athens" | Storm, Warning | no place fits: the line is hidden |
| highest gust | `parameters.maxWindGust[0]` ("70 MPH") | mph as text | whole mph | Storm, Warning, Map wind | absent or 0: the TOP GUST fact is hidden |
| hail size and size name | `parameters.maxHailSize[0]` ("1.00", "Up to .75", "0.00") | inches as text; read the number | two decimals, "1.00 in"; name from the table in 8.3 | Storm, Warning | absent or 0.00: the LARGEST HAIL fact is hidden |
| cloud top height | STORMS: the highest 18 dBZ echo top inside the polygon (section 8.5) | km above sea level; ft = km x 3280.84 | nearest 1,000 ft with a comma, "50,000 ft" | Storm, Warning | no storm block or block older than 40 minutes: the CLOUD TOP fact is hidden |
| wind at the storm's place | FIELDS layer `wind` (family `now`; else the `forecast` step for the current hour, by 6.5), read as in 7.2 at the centre of area of the warning's polygon: speed and direction from the east and north parts, gust from the gust byte | mph; the direction is the way the wind comes from, in degrees | whole mph, whole degrees. Not shown as type: it sets the lean of the storm's rain and hail (`kit/spec/MOTION.md` 8.3) | Storm | the field missing or too old by 6.5, or the centre outside the grid: absent, and the rain falls with no lean |
| warning text: opening sentence | `description`: the paragraph that begins "At " (up to the first line that begins "HAZARD") | text in capitals and line breaks | rejoined lines, sentence case, time written "9:38 PM EDT" | Warning | no such paragraph: the whole `description` is shown as sent |
| warning text: hazard, source, impact | `description`: the text after "HAZARD...", "SOURCE...", "IMPACT..." up to the next label or blank line | text | sentence case | Warning | a label that is absent hides its part |
| warning text: what to do | `instruction` | text | as sent, lines rejoined | Warning | null: part hidden |
| warning text: in the path | `description`: the paragraph that begins "Locations impacted include" or "This warning includes"; and `areaDesc` for the counties | text | list of names | Warning | absent: part hidden |
| warning text: issuing office and issue time | `senderName` and `sent` | text; ISO time | "National Weather Service Peachtree City GA · Issued 9:38 PM EDT". `senderName` arrives as "NWS Peachtree City GA"; "NWS" is written out | Warning | never absent |
| the words of a warning, all seven parts above | Always the weather service's own words for that warning, parsed as the rows above. The words on the approved Warning pictures are sample text and are not a target (settled point SP2, `kit/06-ASSETS.md`, Settled differences) | text | as the rows above | Warning | as the rows above |

### 3.10 Search and Places

| Value | Source and field | Unit as sent, conversion | Rounding and form | Screens | Fallback ladder |
|---|---|---|---|---|---|
| typed text | The keyboard | text | as typed | Search | none |
| matching places | PLACES, ranked as in section 9.2; up to 6 rows | none | name over state | Search | no match: an empty list and no call |
| matching place: condition icon and temperature | As condition now and temperature now (3.4), for each row shown, asked 400 ms after typing stops | as 3.4 | as 3.4 | Search | a row whose values have not come, or cannot come, shows name and state only |
| saved places | The device's own store (section 9.4) | none | in saved order, current place first | Places | store empty: the current place only |
| saved place: local time, temperature, condition, high, low | As local time (3.3), temperature now, condition now, today high, today low (3.4), per place | as 3.4 | as 3.4; condition in the short form where SCREENS.md asks for it ("Storms") | Places | each value hides on its own |
| summary headline and line across saved places | Computed (section 3.11) | none | one headline, up to two sentences | Places | no rule fits: both hidden |
| number of pages | Computed: saved places divided by the places one page holds, rounded up | none | whole number | Places on iPhone | 1 |

### 3.11 Written sentences

Planner's ruling, Dec 4, 2026 (D9). Every sentence on a screen is put together by the app from the numbers on that screen, by a fixed table of rules. No sentence is fetched and none is written by a language model at run time. Each rule has a condition on the data and a form with slots. Rules are tried in the order below and the first that fits wins; a slot that cannot be filled drops its rule. When no rule fits, the sentence is hidden. Reason: a sentence that does not come from the data cannot be defended, and the showcase sentences must come out of the same rules as live ones. Fallback: hidden.

The table below is the least the build must carry: one rule for each sentence on the approved pictures. The build may add rules of the same kind; each added rule needs a test fixture.

| Slot | Form | Condition on the data |
|---|---|---|
| special sky note | The words of row 61 of the copy table in SCREENS.md: "Sun breaking through." / "Rainbow in the {eastern or western} sky." and the notes for `stars`, `full_moon` and `northern_lights` | The kind is one of those four (4.5, 4.7). For `rainbow` the side is eastern when the rainbow's centre azimuth is between 0 and 180 degrees, western otherwise |
| hours summary, part 1 | "Rain ends by {hour}." | The current icon or the first hour icon is a rain icon, and {hour} is the first later hour within 12 hours whose icon is not a rain icon and whose chance of rain is under 15 percent |
| hours summary, part 2 | "Clear overnight." | Every hour from the later of {hour} and 11 PM to 4 AM has icon I06, I07, I08, I37, I38 or I39 |
| hours summary, part 3 | "A sunny morning." | Every hour from 7 AM to 11 AM has icon I01 or I02 |
| week summary, part 1 | "Warmest on {weekday}." | {weekday} has the highest day high of the seven, at least 3 degrees above TODAY's, and is not TODAY |
| week summary, part 2 | "Thunderstorms {weekday} afternoon." | The first day, not TODAY, whose day icon is I17 or I18 |
| wind outlook | "Easing to {n} mph overnight." | The lowest hour wind speed in columns 2 to 8 is {n}, and it is at least 3 mph under the wind speed now. The mirror rule "Rising to {n} mph overnight." holds when the highest is at least 5 mph over. The sentence says "overnight" only when the clock is 4 PM to 4 AM and the figure's own hour is 4 PM to 6 AM; else the hour is named, as in "Rising to 8 mph by 11 AM." |
| humidity outlook | "A little drier once the rain ends." | The kind now is a rain kind, and lowest humidity tonight is 3 to 15 points under the humidity now |
| pressure outlook | "{Rising or Falling} {slowly} overnight." | Pressure change next 6 hours is 0.02 in or more either way and the local time is after 4 PM. "slowly" is added when the change is 0.02 to 0.05 in. "Rising slowly overnight." |
| light outlook | "Golden light until the sun goes down." | The sun is between 0 and 10 degrees up, in the evening, and the kind is `sunny`, `partly_cloudy`, `showers` or `rainbow` |
| night sky outlook | "Sets before midnight. Stars after." | The first sentence is one of ten. With the moon up, by its next set: "Sets this morning.", "Sets this afternoon.", "Sets before midnight.", "Sets after midnight.", or "Up all night." when it does not set this night. With the moon down, by its next rise: "Rises this morning.", "Rises this afternoon.", "Rises before midnight.", "Rises after midnight.", or "Down all night." when it does not rise this night. "Stars after." follows a set named this night under a clear sky: every hour icon from that set to 4 AM is I06 or I07 |
| map headline, rain | "Storms over {city}." / "{Kind word} until {end time, short form}." | A warning is active in view. {city}, for the first storm in the sort order of 8.2: a saved place inside its polygon; else the nearest headline city (7.6) when it stands within 30 miles of the storm; else the storm's own place of 8.1; else, when the storm has no place within 30 miles, the region (7.5) of the state of the warning's first county, in the words of "Rain over {region}." ("Storms over the South."), and for a state no region lists (Alaska, Hawaii, Puerto Rico) the state's name ("Storms over Alaska."). A city further than 30 miles from the storm is never named (D1876) |
| map headline, rain, no warning | "Rain over {region}." / "Moving {direction} at {n} mph. Rain ends in {current place} by {hour}." | No warning in view; {region} is the named region (7.5) holding the most cells in view at or above 0.02 inches per hour; motion from the shift of the rain field between the newest `rain` file and the one 60 minutes older, within 150 miles of the current place, to the nearest whole mph; the second sentence as hours summary part 1 |
| map headline, temperature | "Heat in {region}." / "{n}° in {city}. Cooler behind the rain in {current place}." | The warmest headline city (7.6) in view is 95° or more and {region} holds it. The second sentence holds when the current place's kind is a rain kind and its temperature is 10 degrees or more under its today high |
| map headline, wind | "Wind across {region}." / "{Direction word} at {n} mph in {city}. Gusts to {n} mph near {city}." | {region} holds the headline city (7.6) in view with the highest field wind speed, 20 mph or more. When no headline city in view reaches 20 mph, {region} holds the most cells in view at 20 mph or more and the iPhone form of the line is used. The gust sentence needs a warning in view with a highest gust. On iPhone: "Strongest {compass word} of {current place}. {n} mph in {city}." from the same field |
| map headline, cloud | "Cloud over {region}." / "Overcast in {city} and {city}. Storm cloud over {city}." | {region} is the named region (7.5) with the most cells in view at 88 percent or more. The cities are the two headline cities with the highest cloud cover at 88 percent or more that are not under a warning, larger population first on a tie. The last sentence needs a warning in view. On iPhone: "Overcast {compass word} of {city}. Clear {compass word} of {city}." |
| places headline | "Storms over {place}." / "Rain ends in {place} by {hour}. Quiet elsewhere." | A saved place lies inside an active warning polygon. Second line: hours summary part 1 for the first saved place with a rain kind; "Quiet elsewhere." when no saved place other than the ones named has a rain, snow, thunder or wind kind, and ALERTS has answered (12.1) |

Test: for each row, a fixture that meets the condition yields the sentence exactly as on the picture, and a fixture that misses it by the smallest step yields no sentence.

### 3.12 The value names of SCREENS.md

`kit/spec/SCREENS.md` gives each value a short code name. Each is one of the values above. `hour[k]` counts whole hours from h0, the whole hour nearest the instant; `day[d]` counts days from TODAY at 0.

| Names in SCREENS.md | Values in this file |
|---|---|
| `place.name`, `place.state`, `place.date`, `place.time`, `place.is_current` | place name; state; local date; local time; current-location flag, which is true for the one place that came from the device's own position (id `here`) and, in Showcase mode, for Denver (3.3) |
| `now.temp`, `now.condition`, `now.feels`, `now.note` | temperature now; condition now; feels like; special sky note (3.4) |
| `hour[k].label`, `hour[k].icon`, `hour[k].temp`, `hour[k].pop`, `hour[k].wind`, `hour[k].hum`, `hour[k].pres`; `tonight.summary` | hour; hour icon; hour temperature; hour chance of rain; hour wind speed; hour humidity; hour pressure; hours summary sentence (3.5) |
| `day[d].name`, `.icon`, `.high`, `.low`, `.pop`; `week.summary` | day name; day icon; day high; day low; day chance of rain; week summary sentence (3.6). `day[0].high` and `day[0].low` are today high and today low (3.4) |
| `wind.speed`, `wind.dir`, `wind.deg`, `wind.gust`, `wind.scale`, `wind.outlook` | wind speed; wind direction (letter and words; degrees); gust; wind strength name; wind outlook sentence (3.7) |
| `hum.value`, `hum.dew`, `hum.comfort`, `hum.visibility`, `hum.low_tonight`, `hum.outlook` | humidity; dew point; comfort word; visibility; lowest humidity tonight; humidity outlook sentence (3.7) |
| `pres.value`, `pres.trend`, `pres.next6`, `pres.past3`, `pres.outlook` | pressure; pressure trend word; pressure change next 6 hours; pressure change past 3 hours; pressure outlook sentence (3.7) |
| `sun.next`, `sun.next_time`, `sun.until`, `sun.rise`, `sun.set`, `sun.daylight`, `sun.last_light`, `sun.first_light`, `sun.outlook` | which of sunset and sunrise comes next; its time; time until it; sunrise time; sunset time; length of day; end of dusk; start of dawn; light outlook sentence (3.7, 5) |
| `moon.lit`, `moon.phase`, `moon.set`, `moon.rise`, `moon.next_full`, `moon.outlook` | lit share of the moon; moon phase name; moonset time; moonrise time; next full moon date; night sky outlook sentence (3.7, 5) |
| `city.temp`, `city.wind`, `city.cloud`, `city.sky`, `city.condition`; `map.headline`, `map.line` | per city temperature; per city wind speed and gust; per city cloud cover; per city sky word; per city note; map headline and second line (3.8) |
| `storm.event`, `storm.place`, `storm.state`, `storm.until`, `storm.dir`, `storm.speed`, `storm.toward`, `storm.gust`, `storm.hail`, `storm.hail_name`, `storm.top` | warning type; storm place (8.1); warning end time with zone; storm direction; storm speed; next town; highest gust; hail size and size name; cloud top height (3.9) |
| `warning.text`, `warning.hazard`, `warning.source`, `warning.impact`, `warning.action`, `warning.path`, `warning.office`, `warning.issued` | warning text: opening sentence; hazard; source; impact; what to do; in the path; issuing office; issue time (3.9) |
| `storm.wind` | wind at the storm's place: speed, gust and direction (3.9). SCREENS.md has no name for it, since it is not shown as type; `kit/spec/MOTION.md` 8.3 uses it for the lean of the storm's rain |
| `places.headline`, `places.line` | summary headline and line across saved places (3.10) |
| `place[<id>].<name>` | a saved place's own value by the place's id, whichever place is in view: any name of this table read for that place, as `place[denver-co].now.icon` (the domes of Places read each place's own `now.icon` so). No request is added: the value is read from the sets the page already holds (`src/data/load.ts`; `tests/values-place-by-id.test.ts`). SCREENS.md has no name for it, since it is not shown as type |

A name in SCREENS.md that is not in this table is matched by its meaning; if none of the values above fits, it is absent and its slot hides, and the build lists it in its next status.

## 4. From forecast codes to objects

### 4.1 Where the code comes from

- MEASURED Dec 4, 2026, 4:26 PM MT: `https://api.weather.gov/icons` lists 34 codes. The code reaches the app inside an address: `https://api.weather.gov/icons/land/{day or night}/{first}[/{second}]?size=medium`. Each part is `code` or `code,percent`. Seen that day: `land/day/bkn`, `land/night/sct/snow,20`, `land/day/tsra,80`, `land/day/snow,60/snow,80`, `land/day/wind_ovc`.
- MEASURED in `https://api.weather.gov/openapi.json` (version 3.12.2): "Icon services in API are deprecated." The app therefore reads the code out of the address and never loads the NWS picture.
- When the address has two parts, the part with the higher percent wins; on a tie, or when neither has a percent, the second part wins for an hour and the first for "now".
- If the `icon` field is ever absent, the fallback is the sky cover rule in 4.6. See 13, item 12.

### 4.2 Day or night

Planner's ruling, Dec 4, 2026 (D10). The app decides day or night itself: it is day when the sun's centre is higher than -0.833 degrees at the place (section 5), at the instant for "now" and at the start of the hour for an hour icon. The word "day" or "night" in the NWS address and the `isDaytime` field are not used for this. Reason: NWS counts 6 PM to 6 AM as night, so at 7:42 PM in June, with the sun 7.5 degrees up, NWS would send a night icon for a sunlit evening. Fallback: none needed; the sun module never fails.

Test: for the showcase day, the hour icons at 8 PM use the day column and at 9 PM the night column (sunset is 8:30 PM); at 5 AM the night column and at 6 AM the day column (sunrise is 5:32 AM).

### 4.3 The table

One row per NWS code. "Kind" is the showcase key that the large sculpture on Now uses. Words are the condition words the app shows; the short form is in brackets where SCREENS.md uses one.

| NWS code | NWS meaning (as sent) | Icon by day | Icon by night | Kind by day | Kind by night | Words |
|---|---|---|---|---|---|---|
| `skc` | Fair/clear | I01 Sunny | by the moon rule, 4.7: I06, I07, I37, I38 or I39 | `sunny` | `clear_night`, `stars` or `full_moon` (4.7) | Sunny; Clear |
| `few` | A few clouds | I02 Mostly Sunny | I08 Mostly Clear Night | `sunny` | `clear_night` | Mostly sunny; Mostly clear |
| `sct` | Partly cloudy | I03 Partly Cloudy | I09 Partly Cloudy Night | `partly_cloudy` | `partly_cloudy_night` | Partly cloudy |
| `bkn` | Mostly cloudy | I04 Mostly Cloudy | I10 Mostly Cloudy Night | `partly_cloudy` | `partly_cloudy_night` | Mostly cloudy |
| `ovc` | Overcast | I05 Cloudy | I05 Cloudy | `cloudy` | `cloudy` | Cloudy |
| `wind_skc`, `wind_few` | Fair or a few clouds, and windy | I25 Windy | I25 Windy | `windy` | `windy` | Windy |
| `wind_sct`, `wind_bkn`, `wind_ovc` | Cloud and windy | I26 Windy And Cloudy | I26 Windy And Cloudy | `windy` | `windy` | Windy |
| `rain` | Rain | I11 Drizzle when light, I12 Rain when moderate, I13 Heavy Rain when heavy (4.4) | the same | `rain` when light or moderate, `heavy_rain` when heavy | the same | Light rain; Rain; Heavy rain |
| `rain_showers` | Rain showers (high cloud cover) | I14 Showers; I13 Heavy Rain when heavy | I15 Showers At Night; I13 when heavy | `showers`; `heavy_rain` when heavy | the same | Showers; Heavy rain |
| `rain_showers_hi` | Rain showers (low cloud cover) | I14 Showers | I15 Showers At Night | `showers` | `showers` | Showers; Light rain when light |
| `tsra` | Thunderstorm (high cloud cover) | I17 Thunderstorm | I17 Thunderstorm | `thunderstorm` | `thunderstorm` | Thunderstorms (Storms) |
| `tsra_sct` | Thunderstorm (medium cloud cover) | I18 Thunderstorm With Sun | I19 Thunderstorm At Night | `thunderstorm` | `thunderstorm` | Thunderstorms (Storms) |
| `tsra_hi` | Thunderstorm (low cloud cover) | I18 Thunderstorm With Sun | I19 Thunderstorm At Night | `thunderstorm` | `thunderstorm` | Thunderstorms (Storms) |
| `snow` | Snow | I20 Snow | I20 Snow | `snow` | `snow` | Light snow; Snow; Heavy snow, by intensity |
| `blizzard` | Blizzard | I21 Blizzard | I21 Blizzard | `blizzard` | `blizzard` | Blizzard |
| `rain_snow` | Rain/snow | I22 Rain And Snow | I22 Rain And Snow | `ice` | `ice` | Rain and snow |
| `sleet`, `rain_sleet`, `snow_sleet` | Sleet and its mixes | I23 Sleet | I23 Sleet | `ice` | `ice` | Sleet |
| `fzra`, `rain_fzra`, `snow_fzra` | Freezing rain and its mixes | I24 Freezing Rain | I24 Freezing Rain | `ice` | `ice` | Freezing rain |
| `fog` | Fog/mist | I27 Fog | I27 Fog | `fog` | `fog` | Fog |
| `haze` | Haze | I28 Haze | I28 Haze | `haze` | `haze` | Haze |
| `smoke` | Smoke | I29 Smoke | I29 Smoke | `smoke` | `smoke` | Smoke |
| `dust` | Dust | I30 Dust | I30 Dust | `dust` | `dust` | Dust |
| `hot` | Hot | I31 Hot | by the `skc` night rule | `hot` | as `skc` by night | Hot |
| `cold` | Cold | I32 Cold | I32 Cold | `cold` | `cold` | Cold |
| `tornado` | Tornado | I33 Tornado | I33 Tornado | `tornado` | `tornado` | Tornado |
| `hurricane` | Hurricane conditions | I34 Hurricane | I34 Hurricane | `hurricane` | `hurricane` | Hurricane |
| `tropical_storm` | Tropical storm conditions | I35 Tropical Storm | I35 Tropical Storm | `hurricane` | `hurricane` | Tropical storm |

That is 34 codes in 27 rows. Icons I16 Rainbow, I36 Northern Lights, I37 Half Moon, I38 Gibbous Moon and I39 Full Moon have no NWS code; they are computed (4.5 and 4.7). An unknown code shows no icon and no words, and is logged.

Test: a table-driven test feeds each of the 34 codes with day and with night and asserts the icon, the kind and the words of this table. A second test asserts that all 39 icons and all 25 kinds can be reached by at least one fixture.

### 4.4 Intensity

The NWS code carries no intensity. The percent beside it is the chance of rain, not its strength.

Planner's ruling, Dec 4, 2026 (D11). Intensity is light, moderate or heavy, found in this order:

1. For "now": the station's words, OBS `properties.textDescription`. "Light" in the text gives light; "Heavy" gives heavy; other non-empty text gives moderate.
2. For "now" when the words are empty, and for every hour and day: GRID `properties.weather.values[].value[].intensity` for that hour. `very_light` and `light` give light; `moderate` gives moderate; `heavy` gives heavy.
3. Otherwise moderate.

Reason: these are the only two places where NWS states strength. Fallback: step 3. The intensity also sets how many drops fall (motion law M7); the rate itself for the sculpture comes from the map's rain field at the place when it is under 20 minutes old (section 7.2), else from the intensity: light 0.05, moderate 0.20, heavy 0.60 inches per hour.

`kit/spec/MOTION.md` 2.2 turns the rate into drops: how many, how large and how they fall. In Showcase mode each kind's set pins the rate (10.10).

Planner's ruling, Dec 4, 2026 (D40). Three cases the lines above leave open. First, for the kinds `snow` and `blizzard` the sculpture takes the intensity word alone (light, moderate, heavy), in both data modes; `ice` falls as liquid and follows the lines above like a rain kind. Second, for a rain kind whose field value at the place is under the layer's smallest step (0.5 mm per hour), the rate is that of its word. Third, a rate is pinned in a kind's set as the byte of the `rain` layer at the place, which steps by 0.5 mm per hour (7.2), so a pinned rate is the nearest step. Reason: `kit/spec/MOTION.md` counts flakes by the word, and the radar's figure is for liquid rain; a station that reports rain under a radar that sees none must not give a rain sculpture with no drops; and the sets must be read by the same code as live data. Fallback: none needed. Test: a `snow` fixture with a rain field of 10 mm per hour at the place still gives the count for its word; a `rain` fixture with a field of 0 gives the rate of its word; the `rain` set gives 7.5 mm per hour.

### 4.5 Computed kinds, in order

Planner's ruling, Dec 4, 2026 (D12). After the table has given a base icon and kind for "now", these rules are tried from the top. The first that holds replaces the base. Rules 4 to 8 apply only when the base is a sky-only code (`skc`, `few`, `sct`, `bkn`, `ovc`). Hour and day icons use only rules 6 and 7 and the moon rule. The kind of an hour that is shown on Now when the hours are turned uses every rule (4.8).

| Order | Kind and icon | Condition (all parts must hold) | Words |
|---|---|---|---|
| 1 | `tornado`, I33 | The place lies inside the polygon of an active Tornado Warning (ALERTS) | Tornado |
| 2 | `thunderstorm`, I17 | The place lies inside the polygon of an active Severe Thunderstorm Warning | Thunderstorms (Storms) |
| 3 | `rainbow`, I16 | The base icon is I11, I12 or I14. The sun's altitude is more than 0.0 and at most 40.0 degrees. Sky cover for the current hour (GRID `properties.skyCover`) is 75 percent or less, or the code is `rain_showers_hi` | the words of the base icon are kept |
| 4 | `northern_lights`, I36 | The sun's altitude is -12.0 degrees or lower. The base code is `skc`, `few` or `sct`. The aurora number A at the place is 30 or more (below) | the words of the base code are kept ("Clear") |
| 5 | `windy`, I25 or I26 | Wind speed is 20 mph or more, or gust is 30 mph or more. I25 for `skc` and `few`, I26 for `sct`, `bkn`, `ovc` | Windy |
| 6 | `hot`, I31 | It is day. The base code is `skc`, `few` or `sct`. Temperature, or feels like, is 100° or more | Hot |
| 7 | `cold`, I32 | Temperature is 10° or less, or feels like is 0° or less | Cold |
| 8 | moon rule (4.7) | It is night and the base code is `skc` | Clear |

The thresholds are single named constants so they can be tuned in one place. STATED https://www.weather.gov/bgm/forecast_terms : NWS calls sustained wind of 20 to 30 mph "Windy". The hot and cold thresholds are the planner's.

The rainbow, where it stands:

This is the true bow of the real sky. It is the fact behind the note "Rainbow in the eastern sky." and it is what the film draws over the street in its part `return` (the cue `return:bow`; when it happens is in `kit/spec/FILM.md` and `cut/cues.json`). On Now the camera faces away from it (heading: `kit/spec/MOTION.md`, The camera), so the app's sky draws no bow. The bow seen on Now is the sculpture's own (`kit/spec/MOTION.md` 3.6). The condition of rule 3 is unchanged and is what switches the kind.

- Centre: azimuth = sun azimuth + 180 degrees (mod 360); altitude = minus the sun's altitude, so the centre is under the horizon.
- Radius of the bow: 42 degrees (outer, red edge), 40 degrees (inner, violet edge).
- Top of the bow: at the centre's azimuth, at altitude 42 minus the sun's altitude.
- Feet on the horizon: at the centre's azimuth plus and minus D, where cos D = cos 42° / cos(sun altitude).
- Test values for the showcase moment (sun 7.54 degrees up at azimuth 294.39): centre at azimuth 114.39, 7.54 degrees under the horizon; top 34.46 degrees up; feet at azimuth 72.9 and 155.8. Shown as "114", "34.5" and "eastern sky".
- Test: with the sun at 41 degrees the rule is false; at 40 degrees it is true and the top stands 2.0 degrees up; with sky cover 76 percent and code `rain` it is false; the bow's centre is never on the sun's side of the sky.

The aurora number A:

- Source: the trimmed copy of the SWPC aurora grid that the job publishes (section 6.3). Values are whole numbers from 0 to 100 on a 1 degree grid. MEASURED Dec 4, 2026, 5:35 PM MT: the highest value on the globe was 51; Denver 0, Seattle 0, Minneapolis 1.
- A is the highest value among grid points from the place's latitude to 4 degrees north of it, and within 2 degrees of longitude either side. Reason: northern lights are seen low in the northern sky from well south of where they stand overhead.
- The copy must be under 3 hours old; if it is older or missing, rule 4 is false.
- Test: a fixture with A = 29 gives no northern lights; A = 30 with the sun at -12.0 degrees gives I36; the same with the sun at -11.9 degrees does not.

### 4.6 When there is no code

Planner's ruling, Dec 4, 2026 (D13). If the `icon` field is null or missing, the app uses sky cover in percent for that hour (GRID `properties.skyCover`): 0 to 12 `skc`; 13 to 37 `few`; 38 to 62 `sct`; 63 to 87 `bkn`; 88 to 100 `ovc`. If GRID `properties.weather` for that hour names rain, snow or thunder with coverage `likely` or `definite`, the code is `rain`, `snow` or `tsra`. If neither is there, no icon and no words. Reason: the bands are the NWS sky terms (STATED https://www.weather.gov/bgm/forecast_terms , in eighths). Fallback: no icon.

### 4.7 The moon rule

Planner's ruling, Dec 4, 2026 (D14). At night with code `skc`:

| Condition at the instant (section 5) | Icon | Kind |
|---|---|---|
| Moon's altitude is 0 degrees or lower, or its lit share is under 2 percent | I07 Stars | `stars` |
| Moon up, lit share 2 to under 35 percent | I06 Clear Night | `clear_night` |
| Moon up, lit share 35 to under 65 percent | I37 Half Moon | `clear_night` |
| Moon up, lit share 65 to under 97 percent | I38 Gibbous Moon | `clear_night` |
| Moon up, lit share 97 percent or more | I39 Full Moon | `full_moon` |

The moon in every sculpture and icon is drawn with its true lit share and its true bright side (section 5.6), whatever the bucket.

Test, on the showcase day in Denver: 10 PM gives I06 (moon 18.9 degrees up, 22 percent lit); 12 AM gives I07 (moon set at 11:46 PM); June 29, 2026, 11 PM gives I39 (99.8 percent lit, 15.5 degrees up).

### 4.8 The kind of an hour that is not now

Planner's ruling, Dec 4, 2026 (D42). When the hours are turned on Now (`kit/spec/SCREENS.md`, R50; `kit/spec/MOTION.md` 9.5), the showcase, the sky and the water are those of the time shown. The kind of that time is found by the table of 4.3 and then by every rule of 4.5, in the same order, run on the values of the forecast hour that holds the time shown: the HOURLY period that starts at or before it and ends after it. The sun and the moon are computed at the time shown itself, not at the start of the hour. The time shown runs from now to the last of the twelve hours the ring carries, so only the next twelve periods are ever used.

The small hour icons keep their own shorter rule (4.5: rules 6 and 7 and the moon rule). So an hour's icon and that hour's kind can differ: an hour whose icon is the rain cloud I12 has the kind `rainbow` when rule 3 holds for it.

What each rule reads, now and at an hour that is not now:

| Input | Rules that read it | Now | An hour that is not now | When the hour lacks it |
|---|---|---|---|---|
| Forecast code | the table of 4.3 | OBS `icon` | HOURLY `periods[].icon` of that hour | the sky cover rule of 4.6; then no kind change: the showcase stays as it is and the condition words are hidden |
| Day or night | 4.3; rules 6 and 8 | the sun at the instant | the sun at the time shown (D10) | never missing: it is computed |
| Intensity word | 4.3; the words | the station's words | GRID `weather` of that hour (4.4, step 2). An hour has no station words | moderate (4.4, step 3) |
| Rate for the sculpture | 4.4 | the radar rain field at the place | FIELDS layer `rain` at the place, at the step of 7.3 nearest the time shown | the rate of the intensity word (4.4, D40) |
| Warning polygon | rules 1 and 2 | ALERTS | the same warning, for as long as the time shown is before its end time (3.9). An hour has no forecast of warnings | after the end time the rule is false |
| Sky cover | rule 3 | GRID `skyCover`, current hour | GRID `skyCover` of that hour | rule 3 holds only for the code `rain_showers_hi` |
| Sun's altitude | rules 3 and 4 | computed | computed at the time shown | never missing |
| Aurora number A | rule 4 | the newest copy, under 3 hours old | the same copy, with its age counted against the time shown: it serves hours up to 3 hours after its own time. An hour has no aurora forecast of its own | later hours: rule 4 is false |
| Wind speed and gust | rule 5 | OBS, by the station ladder | GRID `windSpeed` and `windGust` of that hour | speed from HOURLY `windSpeed` (3.5); a missing gust leaves the speed to decide alone |
| Temperature and feels like | rules 6 and 7 | OBS and 3.4 | HOURLY `temperature`; GRID `apparentTemperature` of that hour | a missing feels like leaves the temperature to decide alone |
| Moon's altitude and lit share | rule 8 (4.7) | computed | computed at the time shown | never missing |
| Wind direction, for the lean of rain and snow | none; motion law M7 | OBS | GRID `windDirection` of that hour | no lean |

- An hour of the forecast has no visibility, no pressure and no dew point that any rule reads; no rule of 4.5 needs them.
- The camera's heading does not follow the hour: it holds while the hours are turned (`kit/spec/MOTION.md` 12.4).
- The condition words of the time shown are found the same way: they are the words the table of 4.3 gives for that hour's code and intensity word, kept or replaced as the column Words of 4.5 says for the first rule that holds. They are not the Showcase word of the kind in the copy table of `kit/spec/SCREENS.md`. On the showcase day 8 PM reads "Rain" while its kind is `rainbow` (10.5).
- Reason: one set of rules gives one answer for the same weather whether it is now or four hours off, and each stand-in is the nearest value the forecast truly carries. Fallback: when HOURLY is absent the ring is hidden (3.5) and nothing can be turned.
- Test: the twelve kinds of the showcase day in 10.5 come out as listed. A fixture hour with code `rain`, the sun 10 degrees up and no sky cover gives `rain`, not `rainbow`. A fixture with a Tornado Warning that ends at 9:00 PM gives `tornado` at a time shown of 8:59 PM and the hour's own kind at 9:00 PM. A fixture with A = 40 in a copy made at 10:00 PM gives `northern_lights` at a time shown of 12:59 AM and not at 1:00 AM.

## 5. Sun, moon and sky inputs

### 5.1 The algorithm

Planner's ruling, Dec 4, 2026 (D15). One sun and moon module, built on Astronomy Engine (npm `astronomy-engine`, version 2.1.19, MIT licence), gives every sun and moon value in both data modes. No other source is used for these values: not the `astronomicalData` block that the NWS API sends with POINT, and not a second library. Reason: one source means the minute shown never flips between two answers, and the same code runs for the film. Fallback: SunCalc (https://github.com/mourner/suncalc , BSD 2-Clause, STATED on that page), only if Phase 0 finds the first library cannot be bundled; the test table below must then be re-made and any changed minute reported to Brandon.

STATED https://github.com/cosinekitty/astronomy : accurate to within 1 arcminute, tested against NOVAS and JPL Horizons.

### 5.2 Inputs and rules

- Place: latitude and longitude in degrees (north and east positive), and the height of the ground in metres. Planner's ruling, Dec 4, 2026 (D16): the height is the place's own elevation, from HOURLY `properties.elevation.value` (MEASURED 5:33 PM: 1587.09 m for Denver's grid cell) or, in Showcase mode, from the fixture (Denver: 1,609 m). If absent, 0 m. Reason: the library thins the air's bending of light with height, which moves sunrise and sunset by about half a minute in Denver; with it the showcase times come out as on the pictures. Fallback: 0 m, which can change a time by one minute.
- Instant: world time (motion law M2), as UTC.
- Positions: altitude and azimuth of the sun and of the moon as seen from the place, with normal refraction (the bending of light by air). Azimuth runs from north through east: 90 is east, 270 is west.
- Sunrise and sunset: the instants when the sun's upper edge meets the level horizon, as the library defines them.
- Last light: the evening instant when the sun's centre is 6.0 degrees under the horizon, no refraction.
- First light: the morning instant, before the next sunrise, when the sun's centre is 6.0 degrees under the horizon, no refraction (3.7, D43).
- Times are rounded to the nearest minute (30 seconds and over round up). Lengths are worked from the rounded times.
- The module is a pure function of place and instant (motion law M3). It reads no clock.

### 5.3 Test values: the showcase moment

Denver, 39.7392 north, 104.9903 west, 1,609 m. Thursday, June 18, 2026, 7:42:00 PM MDT = 2026-06-19T01:42:00Z.

All "library" values MEASURED Dec 4, 2026, 5:38 PM MT with the Python build of the same library and version. "Horizons" values MEASURED the same hour from NASA JPL's service, `https://ssd.jpl.nasa.gov/api/horizons.api` (observer table, refracted, the same place and height). "USNO" values MEASURED the same hour from the US Naval Observatory, `https://aa.usno.navy.mil/api/rstt/oneday?date=2026-06-18&coords=39.7392,-104.9903&tz=-6`.

| Value | Library | Second source | The app shows |
|---|---|---|---|
| Sun altitude | 7.54 degrees | Horizons 7.543 | sun 7.5 degrees up |
| Sun azimuth | 294.39 degrees | Horizons 294.385 | 294 |
| Sunrise, June 18 | 5:32:11 AM | USNO 5:32 AM | 5:32 AM |
| Sunset, June 18 | 8:30:13 PM | USNO 8:31 PM (USNO works at sea level; the library at 0 m gives 8:30:43 PM) | 8:30 PM |
| Time until sunset | 48 min 13 s | none | In 48 minutes |
| Length of day | 14 h 58 min 2 s | none | 14 h 58 min |
| Last light | 9:03:26 PM | USNO 9:03 PM | 9:03 PM |
| Moon altitude, azimuth | 44.5 degrees, 248.5 | Horizons 44.550, 248.485 | drawn there |
| Lit share of the moon | 21.2 percent | Horizons 20.95 percent | 21 % |
| Moon phase angle, name | 54.7 degrees | USNO "Waxing Crescent" | Waxing crescent |
| Bright side of the moon | 241 degrees, counted counter-clockwise from straight up as seen in the sky: down and to the right, toward the sun | none | drawn so |
| Next moonset | June 18, 11:45:32 PM | USNO 11:46 PM | 11:46 PM |
| Next moonrise | June 19, 10:45:02 AM | none (USNO June 18 moonrise 9:31 AM; library 9:31:56 AM) | 10:45 AM |
| Next full moon | June 29, 2026, 5:57 PM MDT (23:57 UTC) | none | June 29 |
| Sun at Atlanta, same instant | -9.19 degrees (night; sunset was 8:50:33 PM EDT) | none | night icons |
| Sun at New York, same instant | -10.89 degrees (night) | none | night icons |
| Sun at Seattle, same instant | 21.79 degrees (day) | none | day icons |
| Sun at Nampa, Idaho, same instant | 16.90 degrees (day; sunset 9:30:00 PM MDT) | none | day icons |

The settled moment gives "sun 7.5° up at azimuth 294°", "sunset 8:30 PM, sunrise 5:32 AM" and "rainbow centre at azimuth 114°". All four come out of the library with the rules of 5.2.

### 5.4 Two more checked instants

| Place and instant | Value | Library | Second source |
|---|---|---|---|
| Denver, 1,609 m. Dec 4, 2026, 4:21:00 PM MST (23:21 UTC) | Sun altitude, azimuth | 1.88 degrees, 238.86 | Horizons 1.878, 238.861 |
| the same | Sunrise, sunset | 7:05:22 AM, 4:34:55 PM | USNO 7:05 AM, 4:35 PM. The NWS API's POINT reply, MEASURED 4:21 PM that day: 07:04:57 and 16:35:34 |
| the same | Lit share of the moon | 15.2 percent, waning crescent, moon 29.1 degrees under the horizon | Horizons 15.46 percent; USNO 16 percent, "Waning Crescent" |
| Seattle, 47.6062 north, 122.3321 west, 50 m. Dec 21, 2026, 12:00:00 PM PST (20:00 UTC) | Sun altitude, azimuth | 18.98 degrees, 178.17 | Horizons 18.982, 178.167 |
| the same | Sunrise, sunset | 7:54:48 AM, 4:20:19 PM | USNO 7:55 AM, 4:20 PM |
| the same | Moon: lit share, next moonrise, next full moon | 92.5 percent; 1:50:41 PM; Dec 23, 2026, 5:29 PM PST | USNO 93 percent; 1:51 PM; Dec 23, 5:28 PM PST |

The instants of the four kinds that moved (10.10). Denver, 1,609 m. Library values MEASURED Dec 4, 2026, 6:53 PM MT with the Python build of the library; "Horizons" values MEASURED 6:55 PM MT from the service named in 5.3 (refracted, the same place and height). The first line of each pair is the old instant and the second is the one now used.

| Kind and instant | Sun: altitude, azimuth | Moon: altitude, azimuth, lit share | Second source |
|---|---|---|---|
| `thunderstorm`, old: June 18, 2026, 1:00 PM MDT | 73.68 degrees, 179.03 | 36.82 degrees, 100.22, 18.6 percent | none |
| `thunderstorm`, new: June 18, 2026, 10:00 PM MDT (04:00 UTC June 19) | -13.46 degrees, 317.75 | 18.86 degrees, 272.38, 22.1 percent | Horizons: sun -13.364, 317.746; moon 18.859, 272.378 |
| `snow` and `ice`, old: January 15, 2026, 1:00 PM MST | 28.15 degrees, 193.38 | 7.28 degrees, 222.41, 8.6 percent | none |
| `snow` and `ice`, new: January 15, 2026, 7:10 AM MST (14:10 UTC) | -1.78 degrees, 115.63 | 13.92 degrees, 148.27, 9.9 percent | Horizons: sun -1.765, 115.631; moon 13.916, 148.272 |
| `hot`, old: July 15, 2026, 3:00 PM MDT | 59.61 degrees, 241.39 | 67.14 degrees, 197.77, 3.2 percent | none |
| `hot`, new: July 15, 2026, 7:15 PM MDT (01:15 UTC July 16) | 11.91 degrees, 288.08 | 26.40 degrees, 270.14, 3.9 percent | Horizons: sun 11.908, 288.075; moon 26.396, 270.142 |

- Sunrise on January 15, 2026 is 7:19:37 AM MST, shown 7:20 AM, so 7:10 AM is ten minutes before sunrise and counts as night by D10. Sunset on July 15, 2026 is 8:26:24 PM MDT, shown 8:26 PM.
- The figures are with normal refraction, as 5.2 rules. With no refraction the sun stands at -2.41 degrees on January 15 at 7:10 AM and at 11.83 degrees on July 15 at 7:15 PM.
- With the sun far under the horizon the library and JPL differ by 0.10 degree (-13.46 against -13.36), because each tapers the bending of light under the horizon in its own way. Nothing is placed by the sun's altitude there.

What the instants show: positions over the horizon agree with JPL to 0.01 degree. Rise and set agree with the Naval Observatory to the minute, except where the place's height moves the instant across a minute's edge (Denver sunset, June 18). The lit share differs from JPL by about 0.25 points because JPL's is as seen from the place and the library's is as seen from the Earth's centre.

Tests: the module returns every "library" value in 5.3 and 5.4 within 0.05 degree for angles, 2 seconds for instants, 0.2 points for the lit share, and the "app shows" text exactly. See 13, item 9: Phase 0 runs this table against the JavaScript build before anything else uses the module.

### 5.5 Phase names

From the moon's phase angle (0 at new moon, 180 at full): under 6 or 354 and over New moon; 6 to under 84 Waxing crescent; 84 to under 96 First quarter; 96 to under 174 Waxing gibbous; 174 to under 186 Full moon; 186 to under 264 Waning gibbous; 264 to under 276 Last quarter; 276 to under 354 Waning crescent.

### 5.6 What the sky and the sculptures take from this module

- The sun's and the moon's altitude and azimuth set where each stands and where light comes from, on every screen (motion law M7; lesson: one sky and one light feeding everything).
- The moon's lit share and bright-side angle set its shape. The bright-side angle is the position angle of the moon's bright limb minus the parallactic angle (the tilt of the sky at that spot), so the lit side always points along the sky toward the sun.
- The Sun page's arch and the Moon page's arc are drawn from the module's positions at steps through the day, not from a fixed curve.
- The line between day and night on the map is where the sun's altitude is -0.833 degrees at the step's valid time.
- Test: at the showcase moment the sun is drawn at azimuth 294 and 7.5 degrees up, the moon at azimuth 248 and 44.5 degrees up, and the true bow's centre (4.5) lies opposite the sun at azimuth 114. The app's sky draws no bow on Now.

## 6. The scheduled job and the data repo

### 6.1 Where it runs

- A second repo, public and holding data work only. Brandon gives leave for it in the Notes line of the opener. Planner's ruling, Dec 4, 2026 (D17): its name is `Weather-App-Data`, under the same owner as the app repo. If the name is taken or the Notes sentence was deleted, see 13, item 1.
- It holds the job (a script and one workflow file) and nothing of the app. Its only credential is the token GitHub gives every workflow run. No key, no secret.
- STATED https://docs.github.com/en/billing/concepts/product-billing/github-actions : standard runners are free in public repos. STATED https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows : "The shortest interval you can run scheduled workflows is once every 5 minutes"; schedules "can be delayed during periods of high loads"; "some queued jobs may be dropped"; "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days."
- Brandon's rule on repos, Nov 27, 2026: "It would just keep everything public until it's fully complete?" (`kit/shared/HOUSE-RULES.md`, Repos). Planner's ruling, Dec 4, 2026 (D45): the live app reads the data repo for as long as the app is up, so its machines never stop needing public access. The build never reports this repo as ready to be made private, and the final message says so in one line.

### 6.2 One workflow, three tasks

Planner's ruling, Dec 4, 2026 (D18). One workflow starts every 5 minutes. Each run looks at what is already published and at what NOAA has posted, and does every task that is due. It does not trust the time it was started. Reason: GitHub delays and drops scheduled runs, and three separate workflows would overwrite each other's output. Fallback: none needed; a late run simply does more.

| Task | Due when | What it fetches | What it writes | Size in, size out (MEASURED Dec 4, 2026, one winter step, unless marked) |
|---|---|---|---|---|
| Storms and rain (every run, so every 5 minutes) | always | ALERTS; the newest MRMS `PrecipRate_00.00`; when at least one warning is active, the newest set of 33 `MergedReflectivityQC_{level}` files, `EchoTop_18_00.50`, and the newest ProbSevere file | family `rain`: one packed rain field; family `storms`: one block per storm, up to 8 | In: 0.85 MB for rain, plus 28 MB (estimate up to 40 MB in summer) when a warning is active. Out: rain about 0.13 MB; a storm block 0.1 to 1 MB |
| Now (hourly) | the HRRR run of the last hour has posted its hour 01 and that step is not yet published. MEASURED: hour 00 of the 21 UTC run was posted at 21:51 UTC | From `hrrr.tHHz.wrfsfcf01.grib2`, by byte range from its `.idx` list: temperature at 2 m, both wind parts at 10 m, gust, total cloud cover, sea level pressure. Also the SWPC aurora file | family `now`: four packed fields; family `sky`: the trimmed aurora grid | In: about 8.3 MB plus 0.93 MB. Out: about 1 MB |
| Forecast (four times a day) | a run of 00, 06, 12 or 18 UTC has posted its hour 33 and is newer than the published one. MEASURED: hour 48 of the 18 UTC run was posted at 19:46 UTC | From hours 02 to 33 of that run: rain rate, temperature at 2 m, both wind parts, gust, total cloud cover, sea level pressure | family `forecast`: five packed fields for each of 32 hours | In: about 9 MB an hour, about 290 MB. Out: about 1.1 MB an hour, about 36 MB (estimate; a summer storm day will be larger, see 13, item 5) |

Why hours 02 to 33: a long run is ready about 2 hours after its start and serves until the next is ready, up to about 9 hours after its start. The time bar needs 24 hours beyond that. Settled: long runs only in v1.

A run that does the forecast task publishes storms and rain first, then the forecast, so storm data is never held back by the long task.

Planner's ruling, Dec 4, 2026 (D46). Runs may overlap, publishes may not. Every publish is a job in one concurrency group with `cancel-in-progress` left off: one publish runs, one waits, and an older waiting one is dropped. A run waits its turn for that job alone, never for its tasks. Just before each publish the run fetches the newest published bundle again and replaces in it only the files of the task it has just finished; it never publishes another task's files from its own start. STATED, GitHub's documentation, read Dec 4, 2026: "When a concurrent job or workflow is queued, if another job or workflow using the same concurrency group in the repository is in progress, the queued job or workflow will be `pending`." and "By default, any existing `pending` job or workflow in the same concurrency group will be canceled and the new queued job or workflow will take its place." (https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency). Reason: the forecast task can take 15 minutes (13, item 4), up to three short runs publish in that time, and a bundle built at the long run's start would put older rain and storm files back. Fallback: when a waiting publish is dropped, the next run does that task again, since each run looks at what is published (D18). Test: with the forecast task held for 12 minutes by a test switch while two short runs publish, the `rain` file named in `index.json` after the long run's last publish is the newest of the three, and every file `index.json` names exists.

Once a week the job commits one line (the date) to a text file, so the 60-day rule never switches the schedule off.

### 6.3 Files

Planner's ruling, Dec 4, 2026 (D19). All addresses below are under one base address, held in the app as one constant.

| File | Format | Holds |
|---|---|---|
| `index.json` | JSON, under 20 KB | The only file with a fixed name. For each family: `generated` (when the job wrote it, UTC), the list of files with each one's `valid` time, and the source's own time (the HRRR run, the MRMS file time). Also `schema`, a whole number that rises when a shape changes |
| `forecast/{run}/meta.json` | JSON | Grid size, map projection numbers, and for each layer the scale: value = `offset` + `step` x byte, the unit, and the byte that means "no data". `{run}` is the run time as YYYYMMDDHH |
| `forecast/{run}/{layer}-f{FF}.png` | 8-bit PNG | One layer at one forecast hour. Layers: `rain`, `temp`, `wind`, `cloud`, `pres` |
| `now/{valid}/{layer}.png` and `now/{valid}/meta.json` | as above | Layers `temp`, `wind`, `cloud`, `pres` for the hour `{valid}` (YYYYMMDDHH) |
| `rain/{time}.png` and `rain/meta.json` | as above | Rain rate now from MRMS; `{time}` is the MRMS file time. The newest 12 are kept (one hour) |
| `storms/index.json` | JSON | Up to 8 storms in the sort order of 8.2: the warning's id and tracking code, kind, end time, polygon, block file names, block time, highest echo top, matched ProbSevere values |
| `storms/{id}/{time}-levels.png` and `storms/{id}/{time}.json` | 8-bit PNG and JSON | The storm block (section 8.5) |
| `sky/aurora.json` | JSON, about 6 KB | The SWPC grid cut to latitude 24 to 54 north and longitude 126 to 66 west (31 by 61 points), with SWPC's observation time and forecast time |

Layer scales (the job writes them into `meta.json`; the app reads them from there and never from constants):

| Layer | From | Stored as | Step and range | Largest error allowed |
|---|---|---|---|---|
| `rain` | HRRR rain rate (kg per square metre per second; x 3600 = mm per hour) or MRMS rain rate (mm per hour) | one byte, mm per hour | 0.5 mm per hour, 0 to 127 | 0.25 mm per hour (0.01 inch per hour) |
| `temp` | HRRR temperature at 2 m (kelvin) | one byte, degrees Fahrenheit | 0.75 degree, -60 to 130.5 | 0.4 degree |
| `wind` | HRRR wind at 10 m, east and north parts, and gust (metres per second) | three bytes: east part, north part, gust, in mph | 1 mph; parts -127 to 127; gust 0 to 254 | 0.5 mph on each part |
| `cloud` | HRRR total cloud cover (percent) | one byte, percent | 1 percent, 0 to 100 | 0.5 percent |
| `pres` | HRRR sea level pressure (pascals) | two bytes, hPa | 0.01 hPa from 900; stored at a quarter of the grid | 0.01 hPa |

- Grid: HRRR's own, 1799 by 1059 cells of 3 km on a Lambert conformal map projection. The four map layers are published at half size, 900 by 530 cells of 6 km; `pres` at a quarter, 450 by 265. MRMS rain is resampled by the job onto the same half-size grid, so all layers register with each other.
- MEASURED Dec 4, 2026 (one winter step, half size): temperature 141 KB, reflectivity 131 KB, cloud 201 KB, wind with gust 588 KB.
- File names carry their time, so a file never changes after it is written and may be cached for good.

Tests: for each layer, packing a known field and reading it back differs by no more than the allowed error. Every file named in `index.json` exists. `index.json` passes its shape check.

### 6.4 How the app finds the newest file

- The app fetches `index.json` on first open and again every 5 minutes while the app is open, on every screen. It asks the browser to re-check the file rather than trust a cached copy. Planner's ruling, Dec 4, 2026 (D47). Reason: Now reads the aurora file and the rain rate at the place (4.4, 4.5), Pressure reads the `pres` layer (3.5) and Storm reads the `wind` layer (3.9), so the index is needed away from the Map. Fallback: none needed; the file is under 20 KB.
- It then loads only what the screen in view needs. Now: `sky/aurora.json`, and the newest `rain` file when the kind is a rain kind. Pressure: the `pres` files of steps 0 to 7. Map: the layer in view, the NOW step first, later steps as the time bar reaches them. Storm: the storm's block and the `wind` file of the hour.
- Test: in Live mode on fixtures, a fresh load of Now that never opens the Map asks for `index.json` once, and a `sky` fixture with A = 30 with the sun at -12.0 degrees or lower under a clear code gives `northern_lights`.
- NOW on the map: for `temp`, `wind`, `cloud` and `pres`, the `now` family's file for the whole hour nearest to the instant; for rain, the newest `rain` file. Step k (1 to 24) is the `forecast` family's file whose valid time is that hour plus k hours.

### 6.5 How old data is marked

Planner's ruling, Dec 4, 2026 (D20). Every family carries its own time, and the app compares it with world time:

| Family | Normal | Old: shown with a note | Too old: not shown |
|---|---|---|---|
| `rain` | file time under 20 minutes ago | 20 to 60 minutes: shown, and the map stamp takes the UPDATED form of SCREENS.md with the file's time | over 60 minutes: the NOW step uses the `forecast` rain for that hour and the stamp takes the FORECAST form; if that is missing too, the state is `source-down` for the rain layer (12.1) |
| `now` | valid hour within 2 hours | not used | over 2 hours or missing: the `forecast` file for the same hour is used and nothing is said, since it is the same model |
| `forecast` | run under 14 hours old | 14 to 30 hours: still used; each step carries its own valid hour, so nothing more is said | over 30 hours, or a step missing: that step is skipped; with no steps the time bar shows NOW only |
| `storms` | block under 20 minutes old | 20 to 40 minutes: shown, and the storm's end line gains the block's time, in the "Updated" words of section 5 of SCREENS.md | over 40 minutes or missing: section 8.6 |
| `sky` | under 3 hours | not used | over 3 hours: northern lights are never shown |

Reason: the app must never pass off old data as now. Fallback: each row's last column.

Test: with `index.json` fixtures aged to each column, the app shows the note or the fallback of that column, word for word.

### 6.6 How it is published, and its limits

Planner's ruling, Dec 4, 2026 (D21). The job publishes to GitHub Pages straight from the workflow, as an uploaded bundle. It makes no commit for data. Each run starts from the bundle of the last good run (fetched inside GitHub with the run's own token, not from the public address), replaces the files of the tasks it did, and publishes the whole. Before each publish it fetches that bundle again, as the ruling on overlapping runs in 6.2 says. Reason: committing about 36 MB four times a day and up to 1 MB every 5 minutes would add over 150 MB of history a day, and GitHub asks that a repo stay under 1 GB. Fallback: three branches with no history (`forecast`, `now`, `storms`), each rewritten whole by a forced push, and read at `https://raw.githubusercontent.com/{owner}/Weather-App-Data/{branch}/{file}` (MEASURED Dec 4, 2026, 5:35 PM MT on another public repo: CORS open, `cache-control: max-age=300`).

The base address is then `https://brandonchurch93.github.io/Weather-App-Data/`.

Limits, all STATED:

- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits : a published site may be at most 1 GB; a soft limit of 100 GB of traffic a month; a deployment times out after 10 minutes; the limit of 10 builds an hour does not apply when publishing from a custom workflow; Pages is not meant for running a business.
- https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github : files over 100 MiB are blocked; a repo should stay under 1 GB.
- MEASURED Dec 4, 2026, 4:35 PM MT on another Pages site: `cache-control: max-age=600`, an ETag, CORS open. So a published file can take up to 10 minutes to reach a browser that has an older copy. This is why file names carry their time and only `index.json` is re-checked.

What the bundle weighs (estimate from the winter figures): forecast 36 MB, now 1 MB, rain 12 files of 0.13 MB, storms up to 8 MB. About 50 MB, well under 1 GB. One visit to the map's wind layer through all 25 steps loads about 15 MB; the other layers 3 to 5 MB each.

Phase 0 measures the limits that are not stated (section 13, items 2 to 5), and each outcome has its path there.

### 6.7 If there is no data repo

Settled: with no data repo, the scheduled job lives in the app repo, with a path filter so that data commits start no site build. Planner's ruling, Dec 4, 2026 (D39), the detail:

- The workflow and the job's code live in the app repo. Tasks, files and limits are those of 6.2 to 6.5, unchanged.
- The job publishes to the app repo's own GitHub Pages address, `https://brandonchurch93.github.io/Weather-App/`, from the workflow, as in 6.6. It makes no data commit at all, so no site build can start. The live app stays at its own host; this address serves data files only.
- If Pages cannot be used there, the three history-free branches of 6.6 are made in the app repo and read at `https://raw.githubusercontent.com/BrandonChurch93/Weather-App/{branch}/{file}`. The site host is told to build from the main branch only, and the workflow that builds the site ignores those three branches by path and branch filter.
- The base address is one constant in the app (6.3), so nothing else changes.
- With no data repo the app repo stays public for as long as the live app is up, as the data repo would (6.1), and `BUILD COMPLETE` says so in place of saying that public access is no longer needed. Planner's ruling, Dec 4, 2026 (D48). Reason: the schedule is free only in a public repo and the live app reads the files it publishes. Fallback: none needed.
- The weekly date line of 6.2 is still committed, to one text file in the job's own folder. That file is the only path the job ever commits, and the site build ignores it.

Reason: one publishing method in both cases. Fallback: the branches, as above.

Test: after 12 runs of the job, the app repo's main branch has no new commit other than the weekly date line, and the site host shows no new build.

## 7. The map

### 7.1 The four layers

| Layer | NOW | Next 24 hours | What the map shows | Legend ends (Planner's ruling, Dec 4, 2026, D22) |
|---|---|---|---|---|
| Rain | MRMS `PrecipRate_00.00`: measured radar rain rate, family `rain`, every 5 minutes | HRRR rain rate (`PRATE`, surface), family `forecast` | Rain rate, on a scale that grows by ratio, not by step | LIGHT at 0.02 inch per hour, the smallest step the layer holds; HEAVY at 2.00 inches per hour and over; under 0.02 nothing is drawn |
| Temperature | HRRR temperature at 2 m (`TMP`), hour 01 of the newest hourly run, family `now` | the same field, family `forecast` | Degrees Fahrenheit | COOLER at -10°; WARMER at 110°; fixed all year so colours mean the same every day |
| Wind | HRRR wind at 10 m (`UGRD`, `VGRD`) and `GUST`, family `now` | the same, family `forecast` | Speed sets the colour and the length of the moving streaks; the two parts set their direction (motion law M7) | 0, 15, 30 mph; 30 and over is the top colour |
| Cloud | HRRR total cloud cover (`TCDC`, entire atmosphere), family `now` | the same, family `forecast` | Percent of sky covered | 0%, 50%, 100% |

- Settled: "HRRR current hour for 'now' on the map; long HRRR runs only in v1 for the next hours." Planner's ruling, Dec 4, 2026 (D23): for rain alone, NOW is the measured radar field, because a model's guess at where rain is falling must not be drawn as rain now when a measurement exists. Fallback: the HRRR rain field for that hour, with the note "Forecast" (6.5).
- MEASURED Dec 4, 2026, 5:35 PM MT, in the `.idx` list of `hrrr.t18z.wrfsfcf06.grib2`: `REFC`, `RETOP`, `VIS`, `GUST`, `MSLMA`, `TMP:2 m`, `UGRD:10 m`, `VGRD:10 m`, `PRATE`, `TCDC:entire atmosphere` are all present.
- UNKNOWN: whether HRRR's wind parts run along the model's grid or along true east and north. See 13, item 6. If along the grid, the job turns each pair by the angle a = 0.6225 x (longitude + 97.5) degrees before packing (0.6225 is the sine of 38.5 degrees, the grid's reference latitude): east = u cos a + v sin a; north = -u sin a + v cos a.
- The map shows values, not ready-made pictures: the app colours the field itself, so the four layers share one look and one relief.

### 7.2 Values at a point

To read a layer at a latitude and longitude the app turns them into grid position with the projection numbers in `meta.json`, takes the four cells around it and blends them by distance. The rain rate for a place's sculpture (4.4) and the hour pressure S(k) (3.5) are read this way. Test: the value read at a cell's centre equals that cell's value; Denver, Atlanta and Seattle fall on the cells the job's own check file lists.

### 7.3 The time bar

Planner's ruling, Dec 4, 2026 (D24).

- 25 steps. Step 0 is NOW. Step k is the whole hour nearest to the instant, plus k hours. At 7:42 PM step 0 holds the 8 PM fields (and the newest radar rain), step 1 is 9 PM, step 24 is 8 PM the next day.
- Labels every third hour on desktop and iPad (NOW, 11 PM, 2 AM and so on), every sixth on iPhone, as on the pictures.
- Hours on the bar are in the zone of the current place, with no zone letters. A warning's end time keeps its own zone and letters ("11 PM EDT").
- Which run: the newest long run in `index.json`. At the showcase moment that is the run of 18 UTC June 18, hours 08 to 32.
- Motion between steps blends the two neighbouring fields; no value is shown for an instant that lies outside the steps.

Reason: whole hours are what the model gives. Fallback: a missing step is skipped (6.5).

Test: at 7:42 PM the labels read NOW, 11 PM, 2 AM, 5 AM, 8 AM, 11 AM, 2 PM, 5 PM, 8 PM. At 7:10 PM step 1 is 8 PM.

### 7.4 Relief, coastlines, state lines

| Part | Source | How it reaches the app | Terms |
|---|---|---|---|
| Relief (height of the land) | Terrain Tiles, terrarium format: height in metres = red x 256 + green + blue / 256 - 32768 | Baked at build time for the lower 48 (latitude 20 to 55 north, longitude 130 to 60 west), tile zooms 4 to 7, served from the app's own address. Zoom 7 is about 1 km to a pixel, the same as the radar cells | STATED https://github.com/tilezen/joerd/blob/master/docs/attribution.md : the attribution list must be shown (12.4) |
| Coastlines, state lines, lakes | Natural Earth, 1 to 50 million: `ne_50m_coastline`, `ne_50m_admin_1_states_provinces_lines`, `ne_50m_lakes` | Baked at build time, cut to the same box | STATED https://www.naturalearthdata.com/about/terms-of-use/ : public domain |

Planner's ruling, Dec 4, 2026 (D25): everything in this table is baked, so the map draws its ground with no call in either data mode. Brandon, Dec 3, 2026: "they would have a super high Rez map of the United States". So the fallback for size is the last resort, taken only after the size test of 13, item 13, fails with every other saving tried: drop zoom 7 outside a 300 km box around the 100 largest places, and say so in the next status with a still of the map before and after.

### 7.5 The map title, and the regions named in sentences

- The map's title ("United States", "Mountain West", a state's name) is ruling R22 of SCREENS.md: it follows the width of the view and the box that holds its centre. This file adds nothing to it.
- Sentences name regions of their own, because a headline says where the weather is, not where the view is. Planner's ruling, Dec 4, 2026 (D26): the regions below are lists of states, used only by the rules of 3.11, and written with "the" ("the Plains"), except California and Texas, which take no "the" ("Heat in Texas.").

| Region in sentences | States |
|---|---|
| Northwest | WA, OR, ID |
| California | CA |
| Southwest | AZ, NM, NV, UT, and Texas west of longitude 103 west |
| Rockies | MT, WY, CO |
| Plains | ND, SD, NE, KS, OK |
| Texas | TX east of longitude 103 west |
| Midwest | IA, MO |
| Great Lakes | MN, WI, MI, IL, IN, OH |
| South | AR, LA, MS, AL, TN, KY |
| Southeast | GA, FL, SC, NC |
| Mid-Atlantic | VA, WV, MD, DE, DC, PA, NJ |
| Northeast | NY, CT, RI, MA, VT, NH, ME |
| Front Range | the part of Colorado between latitude 38.5 and 41.0 north and longitude 105.6 and 104.4 west |

- A region is judged on the cells of the open layer that lie inside it and inside the view. It needs at least 200 such cells (about 7,000 square km) to be named.
- Front Range lies inside Rockies. It is named in place of Rockies when it holds 60 percent or more of the Rockies cells that meet the rule.

Reason: these names give the eight headlines on the approved pictures. Fallback: no region fits, so the headline is hidden.

Test: every cell of the grid over land in the lower 48 falls in exactly one region other than Front Range. Phoenix and El Paso fall in Southwest, Omaha in Plains, Chicago in Great Lakes, Seattle and Boise in Northwest, Denver in Front Range. A fixture with the warmest headline city in Dallas at 101° reads "Heat in Texas."

### 7.6 City chips

Which cities get a chip, their order and the collision rule are ruling R24 of SCREENS.md: the place in view; cities under a warning, Tornado Warning first; cities named in the headline or the line; the eleven anchor cities (Denver, Atlanta, Phoenix, Chicago, New York, Seattle, Miami, Dallas, Los Angeles, San Francisco, Minneapolis); then other cities in view by population. A chip that still collides is left out. At most 12 chips on desktop, 11 on iPad, 5 on iPhone. This file rules the data under that order. Planner's ruling, Dec 4, 2026 (D27):

| Part of the order | What the data module gives |
|---|---|
| A city under a warning | The storm place of 8.1, one per storm, in the sort order of 8.2 |
| Other cities in view by population, by the width of the view in degrees of longitude | 40 or more: none, the anchors are enough. 15 to under 40: places of 250,000 people or more. 8 to under 15: 50,000 or more. Under 8: 5,000 or more. Largest first |
| Headline cities, the only cities a sentence of 3.11 may name, but for the first storm's own place of 8.1, which the storm's sentences name when no headline city stands within 30 miles of the storm (D1876) | The place in view, the saved places, the eleven anchor cities and every place of 250,000 people or more, when in view |
| The value on a chip | By ruling D8 (3.8) and 7.2. At a step other than 0 every chip shows the field's value. A city outside the grid shows its name alone |

Reason: at the widest view this gives the chips on Desktop 9 to Desktop 12, with Omaha on the wind layer alone because the line names it. Fallback: fewer chips.

Test: every chip's value equals what the data module gives for that city, layer and step. With the showcase fields at the desktop opening view, the candidates in order are Denver, Atlanta, then on wind Omaha, then the other nine anchors, and no other city.

## 8. The storm page

### 8.1 The feed

- ALERTS returns every active Severe Thunderstorm Warning and Tornado Warning in the country as one list. Each has `geometry` (a polygon of longitude and latitude pairs, MEASURED in all 25 samples of Dec 4, 2026, 4:28 PM MT, and in 5 Tornado Warning samples at 5:35 PM) and `properties`. `cache-control: max-age=5`.
- The app asks every 60 seconds while Map, Storm, Warning or Places is open, and every 5 minutes otherwise.
- Later messages for one warning arrive as separate items. The app keeps the newest item per tracking code (`properties.parameters.VTEC[0]`, the office, kind and number parts) and drops a warning when its newest item has `messageType` "Cancel", or a tracking code with action CAN or EXP, or an end time that has passed. MEASURED 5:35 PM: an expiry notice for a Tornado Warning was still in the feed with `ends` equal to `sent`.
- Storm id: the office, kind and number of the tracking code, in lower case: `kffc-sv-0142`. This is the id SCREENS.md uses in addresses.
- Storm place ("Atlanta, Georgia"): the largest place in PLACES whose point lies inside the polygon; if none, the largest within 30 miles of the storm's position; if none, the first county in `areaDesc`.
- MEASURED on 25 Severe Thunderstorm Warnings: `maxWindGust` present in 23, `maxHailSize` in 22, `eventMotionDescription` in all. MEASURED on the Tornado Warnings: `eventMotionDescription`, `maxHailSize` ("0.00") and `tornadoDetection` ("RADAR INDICATED") present; no `maxWindGust`. So a Tornado Warning normally has no TOP GUST fact.

### 8.2 Up to 8 storms, Tornado Warning first

Planner's ruling, Dec 4, 2026 (D28). Sort order: Tornado Warning before Severe Thunderstorm Warning; then `parameters.tornadoDamageThreat[0]` or `thunderstormDamageThreat[0]` (CATASTROPHIC or DESTRUCTIVE, then CONSIDERABLE, then none); then highest gust; then hail size; then newest `sent`. The job builds blocks for the first 8. The app shows the same 8, but moves a warning whose polygon holds the current place or a saved place to the front of its kind; if that warning has no block it is shown in the fallback form (8.6). Reason: the settled cap is 8 and Tornado Warning first; the rest breaks ties by danger. Fallback: fewer than 8.

Test: a feed of 10 warnings, 2 of them Tornado Warnings, yields 8 storms with the 2 Tornado Warnings first.

### 8.3 Parsing rules

- Motion: `eventMotionDescription[0]` looks like "2026-12-04T22:58:00-00:00...storm...241DEG...18KT...32.39,-84.89". The degrees are where the storm comes from (MEASURED: 244 beside the words "moving northeast"). Going-to = degrees + 180. Knots to mph, then to the nearest 5 mph, which is how the warning's own words give it (MEASURED: 15 KT beside "20 mph", so the two can differ by 5; the app's number is the one it computed). The last pair is the storm's latitude and longitude at the time at the front.
- Gust: the number in `maxWindGust[0]`. Hail: the number in `maxHailSize[0]`, which may read "Up to .75".
- Hail size names, STATED https://www.spc.noaa.gov/misc/tables/hailsize.htm : 0.50 Marble; 0.75 Penny; 0.88 Nickel; 1.00 Quarter; 1.25 Half dollar; 1.50 Ping pong ball; 1.75 Golf ball; 2.00 Hen egg; 2.50 Tennis ball; 2.75 Baseball; 3.00 Tea cup; 4.00 Softball; 4.50 Grapefruit. The app shows the largest name at or under the size, then " size" ("Quarter size"); under 0.50 it shows "Pea size".
- Text parts: `description` is in capitals with fixed line breaks. The app rejoins lines, sets sentence case, keeps place names capitalised by matching them against PLACES and the county names in `areaDesc`, and writes clock times as "9:38 PM EDT". Nothing is reworded. If a part cannot be found, the raw text is shown instead.

Test: the three motion samples above parse to NE at 20 mph; "Up to .75" gives 0.75 in, Penny size; "0.00" hides the fact.

### 8.4 Next town

Planner's ruling, Dec 4, 2026 (D29). From the storm's position, take the places in PLACES that lie within 25 degrees either side of its direction of travel and 10 to 75 miles away. The one with the largest population is the next town. None: the line is hidden. Reason: it names where the storm is heading without claiming an arrival time. Test (MEASURED Dec 4, 2026 with the place list): from Decatur, Georgia, heading 60 degrees, the answer is Athens (bearing 77 degrees, 55 miles, population 128,691).

### 8.5 The storm block: what the sculpture is made from

- Box: the polygon's bounding box, grown by 30 km on each side, then made square; at least 120 km and at most 300 km wide. Cells of 0.01 degree (about 1 km), as MRMS sends them.
- Levels: the 33 MRMS heights, in km above sea level: 0.5 to 3.0 in steps of 0.25; 3.5 to 9.0 in steps of 0.5; 10 to 19 in steps of 1. They are not evenly spaced; the app places each slice at its true height.
- `{time}-levels.png`: the 33 slices side by side, one byte a cell: dBZ (the radar's unit of echo strength) = byte x 0.5 - 10; byte 0 means no echo. MRMS marks -99 (missing) and -999 (no coverage) both become 0 (STATED https://www.nssl.noaa.gov/projects/mrms/operational/tables.php ).
- `{time}.json`: box corners; cell size; the 33 heights in metres; the MRMS file time; the value scale; `echoTopKm`, the highest 18 dBZ echo top inside the polygon; `profile`, 33 rows, one per level, for cells inside the polygon: the strongest echo in dBZ, the area in square km at 20 dBZ or more, and the centre of that area; `flashRate` per minute and motion from the ProbSevere outline that overlaps the polygon most, when there is one.
- The sculpture is lofted from `profile`: each level's area sets the width of the form at that height and the strongest echo sets how dense it is; `echoTopKm` sets its top. Settled: "Fallback: echo top only."
- Sizes, MEASURED Dec 4, 2026 on a winter storm near Columbus, Georgia (270 by 320 cells): one level 7.6 to 10.1 KB; 33 levels about 0.3 MB. Estimate for a large summer storm: up to 1 MB.
- Wind for the lean: the storm's rain and hail lean with the wind at the storm's place (3.9). The app reads it from the map's wind field at the centre of area of the polygon; the job adds nothing to the block for it. With no value the curtain hangs straight. The direction waits on 13, item 6, like every wind direction on the map. Test: with the showcase fields the value is 18 mph from 241 degrees with gust 70 mph (10.7); with the `wind` layer taken away it is absent.
- Timing: MRMS posts about 1 minute after its scan; the job runs every 5 minutes; a browser may hold an older copy for up to 10 minutes. A block is typically 5 to 15 minutes old when seen. Its time is kept with it and is shown once it is over 20 minutes old (6.5).

### 8.6 What is shown when something is absent

| Absent | What the page shows |
|---|---|
| Fewer than 20 of the 33 levels, but `echoTopKm` present | The standard storm form scaled to the polygon's width and the echo top. CLOUD TOP is shown |
| No block, or older than 40 minutes | The standard storm form at a fixed height, with no height marks. CLOUD TOP is hidden. Nothing is said: the sculpture carries no height, so it claims none |
| `maxWindGust` absent or 0 | No TOP GUST fact |
| `maxHailSize` absent or 0.00 | No LARGEST HAIL fact |
| `eventMotionDescription` absent and no ProbSevere motion | No MOVING fact and no next town; the storm does not drift |
| HAZARD, SOURCE or IMPACT label absent in the text | That part is left out; the rest keeps its order |
| ALERTS fails | No storm is shown anywhere; the state is `source-down` (12.1). A warning last seen is never shown past its end time |

Facts close up, so three facts sit as three, never as four with a blank. Test: a fixture for each row yields exactly that row's page, and no fact ever shows a zero or a dash in place of a value.

## 9. Search and places

### 9.1 The place list (PLACES)

Implementation note, December 20: the current search fixture contains 33,094 places and 55 state names. The December 4 counts below describe the original input and filtering, not a target length for the current list. Search loads the list locally on demand; matching a name does not require contacting a geocoder.

- Built once at build time from three public files (section 2) and shipped with the app. No search call is made at run time.
- Rows: the 32,299 places of the 2024 gazetteer whose status is not I, which means inactive (MEASURED Dec 4, 2026, 6:05 PM MT: 34 of 32,333 rows are inactive). Rows of every other status stay: Washington DC has status N, Baton Rouge and Lafayette have status B, and Nashville, Louisville and Indianapolis have status F.
- Fields per place: place id (the display name and the state code in lower case, joined by hyphens: `denver-co`; this is the id SCREENS.md uses in addresses; the current place from the device's position is `here`), the 7-digit GEOID, display name, state code, latitude and longitude to 4 decimals, population, land area in square miles.
- Display name: the gazetteer name with a closing "(balance)" removed, then its closing type word removed ("city", "town", "village", "borough", "CDP", "municipality", "comunidad", "zona urbana").
- Some names then need a hand-made alias. MEASURED Dec 4, 2026, 6:05 PM MT: 25 names still hold "government", "County", a slash or a bracket. The build writes an alias for each of these that has 5,000 people or more, and for Boise and Butte. The eleven that matter most:

| Gazetteer name | Display name |
|---|---|
| Nashville-Davidson metropolitan government (balance) | Nashville |
| Louisville/Jefferson County metro government (balance) | Louisville |
| Urban Honolulu CDP | Honolulu |
| Lexington-Fayette urban county | Lexington |
| Augusta-Richmond County consolidated government (balance) | Augusta |
| Macon-Bibb County | Macon |
| Athens-Clarke County unified government (balance) | Athens |
| San Buenaventura (Ventura) city | Ventura |
| El Paso de Robles (Paso Robles) city | Paso Robles |
| Boise City city | Boise |
| Butte-Silver Bow (balance) | Butte |

- Two rows with one display name and one state: the one with the larger population is kept, then the one with the larger land area. MEASURED Dec 4, 2026, 6:05 PM MT: 213 such pairs, which drops 225 rows, among them the empty "Louisville city" row of Kentucky.
- Population, in this order: the July 1, 2024 estimate (MEASURED Dec 4, 2026, 6:05 PM MT: matches 19,479 rows on state and place code); else the 2010 census count (MEASURED: 9,811 more rows); else 0 (MEASURED: 3,009 rows).
- Size, MEASURED Dec 4, 2026, 6:05 PM MT: name, state, latitude, longitude and population as plain text are 1.12 MB, 0.48 MB when compressed. The list is loaded when Search first opens, not at start.

### 9.2 Ranking

Implementation note, DATA through revision 80: keep the two-letter threshold and six-result cap. Normalize compatibility characters (NFKC), handle an initial “the” and recognize township forms including “twp”. Resolve explicit state abbreviations and qualifying state-name prefixes before trying fuzzy matches. A comma is optional in queries such as “Clinton twp, MI” and “Shelby twp MI”. A single trailing letter can still be ambiguous: “Shelby charter township m” need not put the township first.

The state-prefix cache is scoped to the place list, query and state-name table identity. Keep at most two recent entries per list and return copies so a consumer cannot alter the next result. Do not persist a result position as a place identity.

Settled: by prefix, then by population; fallback land area. Planner's ruling, Dec 4, 2026 (D30), the detail:

1. From 2 typed letters on. Letter case and accents are ignored. Text after a comma filters by state code or state name.
2. First, places whose display name starts with the typed text; after them, places where a later word of the name starts with it.
3. Inside each group: larger population first. Places with population 0 come after all others, larger land area first. Ties go by name, then state code.
4. The first 6 are shown.

The Census population address with a query (`https://api.census.gov/data/...`) now asks for a key (MEASURED Dec 4, 2026, 5:36 PM MT: it redirects to a "Missing Key" page), so only the two downloadable files are used.

Test (MEASURED with the real files, Dec 4, 2026, 6:05 PM MT): "Sea" gives Seattle WA (780,995), SeaTac WA (34,024), Seaside CA (31,524), Seal Beach CA (24,421), Searcy AR (23,997), Seagoville TX (20,124). "Sea, OR" gives Seaside OR first. "Wash" gives Washington DC first, "Nash" gives Nashville TN first, "Baton" gives Baton Rouge LA first.

### 9.3 From a place to a forecast

Implementation note, December 20: resolve a numeric result with `placeAt`, including index zero. Reuse the supplied first place only when it matches. Carry the selected name through a missing forecast rather than sending an index to the text layer or keeping the previous city's reading. An explicit showcase kind retains its example city (Miami for hurricane); a normal choice in the showcase is still the visitor's choice. See [phone search regression](../../FLOWS.md#phone-search-regression).

- The place's latitude and longitude go to POINT. The reply gives the forecast office and grid cell, the time zone, and the links for HOURLY, FORECAST, GRID and STATIONS. The app keeps these with the place for 7 days and asks again after that, since STATED https://www.weather.gov/documentation/services-web-api : the grid for a point "may occasionally change".
- If POINT gives one of the three answers of 12.6 for a listed place, that is `source-down` for that place (12.6) and the place is not saved.
- Calls for one place once POINT and STATIONS are kept: OBS for up to 4 stations, HOURLY, FORECAST, GRID. The place in view is fetched first; other saved places follow two at a time.

### 9.4 Saved places

Planner's ruling, Dec 4, 2026 (D31). Saved places live only on the device, in the browser's own storage, under one key with a version number: for each place its id, name, state, position, the kept POINT and STATIONS answers with their date, and its order. At most 12 places. There is no account and nothing is sent anywhere. If storage is refused (private browsing), the list lasts for the visit. In Showcase mode the list comes from the fixture and the device's stored list is neither read nor changed. Reason: no server is settled. Fallback: the list for the visit only.

Test: saving, reordering and removing a place survives a reload; a visit in Showcase mode leaves the stored list byte for byte as it was.

## 10. The showcase day

### 10.1 What it is, and where the app says so

- The showcase day is authored. It is not a record of real weather (settled point SP22). MEASURED Dec 4, 2026 (hourly station records for Denver from the Iowa Environmental Mesonet): the real evening of Thursday, June 18, 2026 was dry in Denver, 80° at 7:53 PM. Only the sun and the moon on the showcase day are real, because they are computed (section 5).
- The app says so in three places. This section owns the rule for the word: the date line on Now ends " · Showcase" wherever `kind`, `time` or `data=showcase` is in force and the mode is not `capture`; `kit/spec/SCREENS.md` words the line. The sources page (12.4) begins with the line "Showcase day. Not real weather." whenever Showcase mode is on, but not on a recorded day, which carries its own two lines (10.12). The review menu names the fixture in use.
- In `capture` the on-screen label is off, because the film shows the app as a visitor sees it. The film, the loop, every unit still and every unit clip are `capture` frames, so the word is in none of them. The film and the portfolio text never call the day real (12.5). The film's one line that says real data stands only over a recorded day (10.12), never over the showcase day or a kind (`kit/spec/FILM.md`, The real-data line).
- Every fixture file carries a top-level field `"authored": true`. The data module refuses a file with that field in Live mode. Test: a fixture file fed to the Live path is rejected.

### 10.2 Rules for every fixture file

Planner's ruling, Dec 4, 2026 (D32).

- Recorded shape: each file is a real reply's shape, key for key, as the source sends it (units, nesting, nulls and text forms included), so the parser that reads Live mode reads the fixture unchanged. The build first records one real reply of each kind in Phase 0 and keeps it beside the fixture as the shape to match.
- Folder: `data/showcase/` in the app repo, unless `kit/05-ARCHITECTURE.md` names another; the names inside it stand. `day/` holds the showcase day; `kinds/<showcase key>/` holds each of the 25 kinds.
- `manifest.json` in each set: `instant` (UTC), the current place, the saved places in order, the fixture's name, and `"authored": true`.
- Values are written in the source's own unit, chosen so that the shown value sits in the middle of its rounding step (17.78 °C for 64°), never on an edge.
- POINT and STATIONS files are real replies recorded once in Phase 1 and kept unchanged: an office, a grid cell, a zone and a station list are facts about a place, not weather.
- Every time inside a file agrees with the set's instant: an observation 5 to 50 minutes before it, hour periods starting at the whole hour before it, alerts sent before it and ending after it.
- A value that no picture shows is still authored, and must agree with the ones that are shown (an hour's dew point never above its temperature, a night low never above the next day's high).

Reason: the settled rule is recorded shapes of real replies; these lines make it testable. Fallback: none needed.

### 10.3 The files of the showcase day

Instant: 2026-06-19T01:42:00Z (Thursday, June 18, 2026, 7:42 PM MDT). This is the moment, `showcase.moment` in `config/showcase.json`; the config wins. Current place: Denver. Saved places in order: Denver, Nampa, Seattle, Atlanta, New York.

| File under `data/showcase/day/` | Shape | Must carry |
|---|---|---|
| `manifest.json` | this file's own | as 10.2 |
| `points/{place id}.json`, 10 files | POINT | Real replies for Denver, Nampa, Seattle, Atlanta, New York, SeaTac, Seaside CA, Seal Beach, Searcy, Seagoville |
| `stations/{place id}.json`, 10 files | STATIONS | Real replies, cut to the first 4 stations |
| `obs/{station}.json`, 10 files | OBS | The first station of each place, values in 10.4 and 10.6. `timestamp` 2026-06-19T00:53:00Z |
| `obslist/{station}.json`, 1 file | OBSLIST | Denver's station: 4 records, at 00:53, 23:53, 22:53 and 21:53 UTC, with `barometricPressure` 101320, 101310, 101295 and 101283 Pa |
| `hourly/{place id}.json`, 5 files | HOURLY | Denver as 10.5. Nampa, Seattle, Atlanta, New York: 156 periods each, free to author within 10.2, first period matching 10.6 |
| `forecast/{place id}.json`, 5 files | FORECAST | 14 periods, the first named "Tonight". Denver as 10.5 |
| `grid/{place id}.json`, 5 files | GRID | Denver as 10.4 and 10.5; the other four with `maxTemperature`, `minTemperature` and `skyCover` matching 10.6 |
| `alerts.json` | ALERTS | One feature, 10.7 |
| `fields/index.json` and the families of 6.3 | FIELDS | 10.8 |
| `fields/storms/index.json`, `fields/storms/kffc-sv-0142/20260619T0136Z-levels.png` and `.json` | STORMS | 10.7 |
| `fields/sky/aurora.json` | SKY | Every value 0; observation time 2026-06-19T01:30:00Z |

The five search-only places carry POINT, STATIONS and OBS alone. Opening one in Showcase mode draws Now with what its files hold and hides the rest by the ordinary rules of section 12. Planner's ruling, Dec 4, 2026 (D33). Reason: a search row needs only an icon and a temperature. Fallback: none needed.

### 10.4 Denver now

| Field | Value in the file | The app shows |
|---|---|---|
| OBS `temperature.value` | 17.78 (degrees Celsius) | 64° |
| OBS `dewpoint.value` | 12.44 | Dew point 54° |
| OBS `relativeHumidity.value` | 71.0 | 71% |
| OBS `windSpeed.value`, `windDirection.value`, `windGust.value` | 14.48 km/h, 270, 27.36 km/h | W 9 mph, W 270°, gusts 17 mph, Gentle breeze |
| OBS `visibility.value` | 14484 (metres) | 9 mi |
| OBS `barometricPressure.value`, `seaLevelPressure.value` | 101320 Pa, 101320 Pa | 29.92 in; past 3 hours +0.01 in (101320 - 101283 Pa), so Steady |
| OBS `heatIndex.value`, `windChill.value` | null, null | feels like falls to GRID |
| OBS `textDescription`, `icon` | "Light Rain", ".../icons/land/day/rain_showers_hi,40?size=medium" | I14, light; then kind `rainbow` and icon I16 by 4.5 (sun 7.54 degrees up); words "Light rain" |
| GRID `apparentTemperature`, entry covering 01:00 to 02:00 UTC | 16.67 | Feels like 62° |
| GRID `maxTemperature`, entry covering local noon June 18 | 28.89 | High 84° |
| GRID `minTemperature`, entry covering 5 AM June 19 | 13.89 | Low 57° |
| GRID `skyCover`, entry covering 01:00 to 02:00 UTC | 70 | rainbow rule; also the `cloud` field at Denver |
| POINT and GRID `elevation.value` | as recorded; the library is given 1,609 m (D16) | sun and moon of 5.3 |

Comfort word (D6) with dew point 54°: Comfortable. Lowest humidity tonight: 64% (10.5).

### 10.5 Denver's hours and week

HOURLY periods, each one hour, `temperatureUnit` "F", `dewpoint` in degrees Celsius. Values marked (a) are on no picture and are authored to fit.

| Starts (MDT) | Icon code | Temperature | Chance of rain | Wind | Humidity | Icon shown |
|---|---|---|---|---|---|---|
| 7 PM (in progress) | `rain_showers_hi,40` | 64 | 40 | "9 mph" W | 71 | not listed: the lists start at the next whole hour |
| 8 PM | `rain,40` | 62 | 40 | "9 mph" (a) | 71 (a) | I12 (GRID `weather` for this hour: rain showers, intensity `moderate`) |
| 9 PM | `sct` | 61 | 15 | "8 mph" | 70 | I09 |
| 10 PM | `skc` | 60 | 5 | "7 mph" | 66 | I06 (moon up, 22 percent lit) |
| 11 PM | `skc` | 59 | 0 | "6 mph" | 64 | I06 |
| 12 AM | `skc` | 59 | 0 | "5 mph" | 65 | I07 (moon set 11:46 PM) |
| 1 AM | `skc` | 58 | 0 | "5 mph" | 67 | I07 |
| 2 AM | `skc` | 58 | 0 | "4 mph" | 69 | I07 |
| 3 AM | `skc` | 57 | 0 | "4 mph" | 71 | I07 |
| 4 AM, 5 AM | `skc` | 57, 57 | 0 | "4 mph" (a) | 73, 74 (a) | I07 (sunrise 5:32 AM) |
| 6 AM, 7 AM | `skc` | 58, 61 | 0 | "4 mph", "5 mph" (a) | 72, 66 (a) | I01 |
| 8 AM to 11 AM | `skc` | 64 (a), 68, 71 (a), 74 | 0 | "6 mph" (a) | 58, 50, 44, 38 (a) | I01 |
| 12 PM June 19 onward | free, within 10.2; the day's high is 86 | | | | | |

The kinds of the twelve ring hours, by 4.8. This is what the showcase, the sky and the water show when the hours are turned to each hour, and what `kit/spec/SCREENS.md` and `kit/spec/MOTION.md` test against. Sun and moon MEASURED Dec 4, 2026, 7:53 PM MT with the library of 5.1 (Python build), Denver at 1,609 m.

| k | Time shown | Code; sun's altitude | What decides | Kind | Condition words | Numeral |
|---|---|---|---|---|---|---|
| 1 | 8 PM | `rain,40`; 4.49 degrees up, day | base I12 (moderate); rule 3 holds: sun between 0 and 40, sky cover 60 | `rainbow` | Rain | 62° |
| 2 | 9 PM | `sct`; -4.86, night | no rule holds (the sun is above -12; wind 8 mph) | `partly_cloudy_night` | Partly cloudy | 61° |
| 3 | 10 PM | `skc`; -13.46, night | rule 4 false (A is 0); moon rule: moon 18.86 degrees up, 22.1 percent lit | `clear_night` | Clear | 60° |
| 4 | 11 PM | `skc`; -20.29, night | moon rule: moon 7.68 degrees up, 22.5 percent lit | `clear_night` | Clear | 59° |
| 5 | 12 AM | `skc`; -24.77, night | moon rule: moon 2.70 degrees under the horizon | `stars` | Clear | 59° |
| 6 | 1 AM | `skc`; -26.38, night | moon rule: moon down | `stars` | Clear | 58° |
| 7 | 2 AM | `skc`; -24.90, night | moon rule: moon down | `stars` | Clear | 58° |
| 8 | 3 AM | `skc`; -20.54, night | moon rule: moon down | `stars` | Clear | 57° |
| 9 | 4 AM | `skc`; -13.79, night | moon rule: moon down | `stars` | Clear | 57° |
| 10 | 5 AM | `skc`; -5.26, night | moon rule: moon down | `stars` | Clear | 57° |
| 11 | 6 AM | `skc`; 4.07 degrees up, day | no rule holds | `sunny` | Sunny | 58° |
| 12 | 7 AM | `skc`; 14.54 degrees up, day | no rule holds | `sunny` | Sunny | 61° |

- Fields added to the showcase data for this (they were not there before Dec 4, 2026, 7:58 PM MT). GRID for Denver carries, for each of the twelve hours: `skyCover` 60, 45, 10, then 5 for the other nine; `windGust` no higher than 24.14 km/h (15 mph), so rule 5 never holds; `apparentTemperature` equal to the hour's temperature; `windDirection` 270. GRID `weather` is empty from 9 PM on. No warning's polygon holds Denver, and the aurora file is all 0 (10.3).
- At 8 PM the rain rate comes from step 0 of the `rain` layer at Denver, 1.5 mm per hour (10.8), and the top of the true bow stands 42 - 4.49 = 37.5 degrees up (4.5).
- Between 7:42 PM and 8:00 PM the time shown lies in the 7 PM period (`rain_showers_hi,40`), which gives `rainbow` too, so the bow does not blink while the point of light is dragged to 8 PM.
- The 8 PM icon in the ring stays I12, as on the pictures, while the kind of 8 PM is `rainbow` (4.8).
- The heading stays 332 at all twelve hours (10.10). The second guard of `kit/spec/MOTION.md` 12.4 turns it at none of them: at 9 PM, 10 PM and 11 PM the real moon is 69, 60 and 51 degrees left of the heading, and at 6 AM and 7 AM the real sun is 90 and 99 degrees right of it, all outside the widest frame's 33.9 degrees.
- The film's cue `hand:turn` turns these hours to night; which hour it stops at is in `cut/cues.json`, and the kind it then shows is this table's.
- Test: in Showcase mode, with the time shown set to each of the twelve hours in turn, the kind, the condition words and the numeral equal the row's.

GRID `windSpeed` for 9 PM to 3 AM carries the same speeds in km/h (12.87, 11.27, 9.66, 8.05, 8.05, 6.44, 6.44), since the Wind page reads GRID first.

Pressure columns come from the `pres` field at Denver. Its change from step 0, in hPa, at steps 1 to 7: 0.00, +0.34, +0.68, +1.02, +1.35, +1.69, +2.03. Shown: 29.92 (NOW), 29.92, 29.93, 29.94, 29.95, 29.96, 29.97, 29.98; next 6 hours +0.05 in.

FORECAST periods (day high, the night low that follows, the higher chance of rain, the daytime icon code):

| Day | High | Low | Chance | Icon code | Icon shown |
|---|---|---|---|---|---|
| TODAY (the reply starts at "Tonight": `rain,40`, 57) | 84 from GRID | 57 | 40 | `rain,40` | I12 |
| FRI | 86 | 58 | under 20 | `skc` | I01 |
| SAT | 88 | 60 | under 20 | `sct` | I03 |
| SUN | 91 | 62 | under 20 | `skc` | I01 |
| MON | 85 | 59 | 60 | `tsra,60` | I17 |
| TUE | 74 | 54 | 40 | `rain,40` | I12 |
| WED | 79 | 55 | under 20 | `sct` | I03 |

Sentences that must come out of these numbers by the rules of 3.11: "Rain ends by 10 PM. Clear overnight." "A sunny morning."; "Warmest on Sunday." "Thunderstorms Monday afternoon."; "Easing to 4 mph overnight."; "A little drier once the rain ends."; "Rising slowly overnight."; "Golden light until the sun goes down."; "Sets before midnight. Stars after."; "Sun breaking through." "Rainbow in the eastern sky."

### 10.6 The other places

Saved places (OBS and GRID; temperatures in degrees Celsius in the files):

| Place | Local time | OBS temperature, icon code, words | GRID high, low | The app shows |
|---|---|---|---|---|
| Nampa, Idaho | 7:42 PM MDT | 28.33, `skc`, "Clear" | 32.78, 15.56 | 83°, Sunny (sun 16.9 degrees up), H 91° L 60° |
| Seattle, Washington | 6:42 PM PDT | 17.22, `fog`, "Fog/Mist" | 20.00, 12.22 | 63°, Fog, H 68° L 54° |
| Atlanta, Georgia | 9:42 PM EDT | 26.11, `tsra`, "Thunderstorm"; wind 28.97 km/h from 240 degrees | 31.11, 21.67 | 79°, Thunderstorms (Storms), H 88° L 71°; wind 18 mph |
| New York, New York | 9:42 PM EDT | 23.89, `skc`, "Clear"; wind 14.48 km/h | 27.78, 19.44 | 75°, Clear, I06 (sun 10.9 degrees down, moon up), H 82° L 67° |

Search rows for "Sea", in the order of 9.2 (OBS alone):

| Row | OBS temperature, icon code | The app shows |
|---|---|---|
| Seattle, Washington | as above | I27, 63° |
| SeaTac, Washington | 16.67, `fog` | I27, 62° |
| Seaside, California | 15.00, `fog` | I27, 59° |
| Seal Beach, California | 21.11, `skc` | I01, 70° (sun 15.1 degrees up) |
| Searcy, Arkansas | 26.11, `skc` | I06, 79° (sun 3.3 degrees down, moon up) |
| Seagoville, Texas | 32.78, `skc` | I06, 91° (sun 1.2 degrees down). Authored; on no picture |

Sun and moon figures in these two tables are MEASURED Dec 4, 2026 with the library of section 5.

### 10.7 The storm over Atlanta

`alerts.json`, one feature, in the shape MEASURED in 8.1:

| Field | Value |
|---|---|
| `geometry` | Polygon, longitude then latitude: -84.50 33.66; -84.44 33.90; -83.92 34.06; -83.86 33.84; back to the first. MEASURED Dec 4, 2026: it holds Atlanta (33.749, -84.388) and the six towns named below |
| `event`, `messageType`, `severity`, `certainty`, `urgency` | "Severe Thunderstorm Warning", "Alert", "Severe", "Observed", "Immediate" |
| `sent`, `effective`, `onset` | 2026-06-18T21:38:00-04:00 |
| `ends`, `expires` | 2026-06-18T23:00:00-04:00 |
| `senderName`, `areaDesc` | "NWS Peachtree City GA"; "DeKalb, GA; Fulton, GA; Gwinnett, GA" |
| `parameters.VTEC[0]` | "/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/" (storm id `kffc-sv-0142`) |
| `parameters.eventMotionDescription[0]` | "2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30" |
| `parameters.maxWindGust[0]`, `maxHailSize[0]` | "70 MPH", "1.00" |
| `parameters.windThreat[0]`, `hailThreat[0]`, `thunderstormDamageThreat[0]` | "RADAR INDICATED", "RADAR INDICATED", "CONSIDERABLE" |
| `description` | In capitals with line breaks, as the NWS sends it, holding: "At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph."; HAZARD "70 mph wind gusts and quarter size hail."; SOURCE "Radar indicated."; IMPACT "Hail damage to vehicles is expected. Expect considerable tree damage. Wind damage is also likely to mobile homes, roofs and outbuildings."; "Locations impacted include Decatur, Tucker, Stone Mountain, Lilburn, Snellville and Lawrenceville." |
| `instruction` | "For your protection move to an interior room on the lowest floor of a building." |

The storm block: block time 2026-06-19T01:36:00Z; `echoTopKm` 15.24; 33 levels with a profile that is widest between 6 and 10 km, strongest echo 62 dBZ between 4 and 7 km, and an anvil spreading to the northeast above 11 km; no ProbSevere match.

What the pages must then show: SEVERE THUNDERSTORM WARNING; Until 11:00 PM EDT (11 PM EDT on the map); MOVING NE 25 mph; Toward Athens; TOP GUST 70 mph; LARGEST HAIL 1.00 in, Quarter size; CLOUD TOP 50,000 ft; the Warning text as above in sentence case; "National Weather Service Peachtree City GA · Issued 9:38 PM EDT"; Atlanta's kind `thunderstorm` by rule 2 of 4.5; "Storms over Atlanta." on Map and Places.

Wind at the storm's place (3.9): the centre of area of the polygon is 33.862 north, 84.177 west (MEASURED Dec 4, 2026, 6:56 PM MT, by the area formula on the four corners; it lies 14 miles from Atlanta's point). There the showcase `wind` field holds east part +16 mph, north part +9 mph and gust 70 mph. Read back, that is 18 mph from 241 degrees (the southwest) with gust 70 mph: Atlanta's 18 mph, and the 70 mph of "Gusts to 70 mph near Atlanta." The storm's rain leans toward the northeast, the way the storm travels.

### 10.8 The map fields

Planner's ruling, Dec 4, 2026 (D34). The showcase fields are made by running the job's own packing (6.3) on the real archived HRRR run of 18 UTC June 18, 2026 (hours 08 to 32) and the hourly run of 01 UTC June 19 (hour 01), so the country carries believable weather, and then altering the result until every line below holds. They are authored and are labelled so in `fields/index.json`. Reason: 125 fields cannot be drawn by hand, and the pictures need only the values below. Fallback: if the archive cannot be read, smooth fields built from the table below alone.

Values the fields must give at step 0 (temperature in °F, wind in mph, cloud in percent). Denver, Seattle, Atlanta and New York show their point values instead, which must be the same numbers:

| City | Temperature | Wind | Cloud |
|---|---|---|---|
| Denver | 64 | 9 from the west, gust 17 | 70 |
| Atlanta | 79 | 18 from the southwest, and the warning's gust 70 | 96 |
| New York | 75 | 9 | 30 |
| Seattle | 63 | 6 | 100 |
| Phoenix | 103 | 7 | 0 |
| Chicago | 77 | 15 | 100 |
| Miami | 83 | 10 | 10 |
| Dallas | 93 | 16 | 10 |
| Los Angeles | 70 | 8 | 5 |
| San Francisco | 59 | 14 | 35 |
| Minneapolis | 74 | 12 | 40 |
| Omaha | free | 21 from the south | free |
| Albuquerque | 85 | 12 | 10 |
| El Paso | 96 | 11 | 0 |
| Boise | 82 | 8 | 30 |

Further lines that must hold, so the headlines of 3.11 come out:

- Rain, newest radar file (01:40 UTC): rain of 0.03 to 0.15 inches per hour over the Front Range, covering Denver; at Denver's own point the field reads 0.06 inches per hour (1.5 mm per hour, byte 3), which is the rate of the `rainbow` sculpture (4.4); 1 to 2 inches per hour inside the Atlanta polygon; none within 100 miles of any other listed city. The 12 radar files from 00:45 to 01:40 UTC show the Front Range band moving east at 18 mph. At step 2 (10 PM) and later the rain rate at Denver is 0.
- Temperature: Phoenix is the warmest headline city (7.6) in the country, and El Paso the warmest in the iPhone opening view. At each later step the field at Denver is within 1 degree of that hour's temperature in 10.5.
- Wind: Omaha is the windiest headline city in the country. Wind of 20 mph or more lies over western Kansas and Nebraska, so in the iPhone opening view the strongest wind lies east of Denver; no headline city in that view is above 12 mph. Inside the Atlanta polygon the field holds 18 mph from the southwest with gust 70 mph (10.7).
- Cloud: the Great Lakes region holds more cells at 88 percent or more than any other region. In the iPhone opening view the Northwest holds the most, all north of Boise; Montana and Wyoming stay under 88 percent; cover is 10 percent or less south of Albuquerque. Chicago and Seattle are the two most covered headline cities outside the warning.
- Pressure: the changes at Denver in 10.5.

Headlines that must then come out: Desktop and iPad: "Storms over Atlanta." / "Thunderstorms until 11 PM EDT."; "Heat in the Southwest." / "103° in Phoenix. Cooler behind the rain in Denver."; "Wind across the Plains." / "South at 21 mph in Omaha. Gusts to 70 mph near Atlanta."; "Cloud over the Great Lakes." / "Overcast in Chicago and Seattle. Storm cloud over Atlanta." iPhone: "Rain over the Front Range." / "Moving east at 18 mph. Rain ends in Denver by 10 PM."; "Heat in the Southwest." / "96° in El Paso. Cooler behind the rain in Denver."; "Wind across the Plains." / "Strongest east of Denver. 12 mph in Albuquerque."; "Cloud over the Northwest." / "Overcast north of Boise. Clear south of Albuquerque." The iPhone lines depend on the opening view that SCREENS.md fixes. If that view makes one of them impossible under the rules (Phoenix in view on Temperature, for one), the rule's own output stands and the build lists it under "Differs from the picture".

### 10.9 Where the pictures and the computed truth differ

The sun and moon cannot be authored: they are computed for the place and the instant. Search order comes from real population. Where a picture shows another figure, the computed one is built, and the build lists it in its next status under "Differs from the picture" (the settled wording). Planner's ruling, Dec 4, 2026 (D35).

| Value | On the pictures | The app shows | Why |
|---|---|---|---|
| Lit share of the moon | 16% | 21% | MEASURED in 5.3 with two independent sources. Settled point SP23, with the next two rows |
| MOONRISE | 8:54 AM | 10:45 AM | The next moonrise after the instant is on June 19 (5.3) |
| LAST LIGHT | 9:02 PM | 9:03 PM | The sun reaches 6 degrees under the horizon at 9:03 PM (5.3) |
| Search row 3 | Seaside, Oregon, 57° | Seaside, California; the list ends with Seagoville, Texas | Seaside, Oregon has 7,110 people and ranks twelfth (9.2) |
| Third fact on Pressure | SEA LEVEL 1013 hPa | not built, as `kit/spec/SCREENS.md` rules | hPa is not among the settled units; the value stays in the data module |

The four instants of 10.10 that moved add no row. MEASURED Dec 4, 2026, 6:58 PM MT, by looking at the four showcase pictures (Thunderstorm, Snow, Freezing Rain and Sleet, Hot): none carries a word or a number, and each kind's icon and words are the same at the new instant as at the old.

Sunset reads 8:30 PM as on the pictures only because the place's height is given to the library (D16); at sea level it would read 8:31 PM. Settled point SP19: the values on screen stand, sunset 8:30 PM and Denver's sky cover 70 percent (10.4), not the 8:31 PM and the 40 of the tables the pictures were made from.

### 10.10 The 25 kinds

Each kind is a full set of the files in 10.3 for Denver alone (Miami for `hurricane`), under `data/showcase/kinds/<showcase key>/`, with its own instant. The build may derive the sets from a summer base and a winter base, as long as the files on disk are complete. `?kind=` loads the set and the clock stands at the set's instant, which is the default of `?time=` for that set (1.3); `?time=` then moves the clock on that set's date and the sun and moon follow, while the weather stays the set's. Planner's ruling, Dec 4, 2026 (D36). Reason: a night kind cannot be shown at 7:42 PM, when the sun is up. Fallback: none needed.

Each instant is the one whose computed sky is the light of that kind's approved picture. Four of them moved on Dec 4, 2026: `thunderstorm` to night, `snow` and `ice` to ten minutes before sunrise, `hot` to a low evening sun. The sun and the moon at the old and the new instants are in 5.4. In Phase 4 a builder may move a kind's instant if its look reads closer to the picture at another hour; that is logged, and it goes under "Differs from the picture" (10.9) only if a word or a number on the screen changes with it.

| Showcase key | Instant (Mountain Time unless said) | What the set carries | Must come out |
|---|---|---|---|
| `sunny` | June 18, 2026, 1:00 PM MDT | OBS `skc`, 27.78 | I01, Sunny, 82° |
| `partly_cloudy` | June 18, 2026, 1:00 PM MDT | OBS `sct`, 26.67 | I03, Partly cloudy |
| `cloudy` | June 18, 2026, 1:00 PM MDT | OBS `ovc`, 20.00 | I05, Cloudy |
| `rain` | June 18, 2026, 1:00 PM MDT | OBS `rain`, "Rain", 16.11; GRID sky cover 95 | I12, Rain |
| `heavy_rain` | June 18, 2026, 1:00 PM MDT | OBS `rain`, "Heavy Rain", 14.44 | I13, Heavy rain |
| `showers` | June 18, 2026, 1:00 PM MDT | OBS `rain_showers`, "Rain Showers", 18.33 | I14, Showers; no rainbow, the sun is 73.7 degrees up |
| `thunderstorm` | June 18, 2026, 10:00 PM MDT | OBS `tsra`, "Thunderstorm", 22.22; no warning | I17, Thunderstorms, 72°. It is night by D10 (the sun is 13.5 degrees under the horizon); the row for `tsra` in 4.3 gives I17 by day and by night, so the icon and the words are as before. No note: the kind is not one of the four that carry one (3.11) |
| `rainbow` | June 18, 2026, 7:42 PM MDT | the showcase day itself | I16, Light rain, the note of 3.11 |
| `fog` | June 18, 2026, 1:00 PM MDT | OBS `fog`, visibility 400 m | I27, Fog; visibility reads "Under 1 mi" |
| `haze` | June 18, 2026, 1:00 PM MDT | OBS `haze`, visibility 6,000 m | I28, Haze |
| `smoke` | June 18, 2026, 1:00 PM MDT | OBS `smoke`, visibility 3,000 m | I29, Smoke |
| `dust` | June 18, 2026, 1:00 PM MDT | OBS `dust`, wind 48.28 km/h | I30, Dust |
| `windy` | June 18, 2026, 1:00 PM MDT | OBS `wind_few`, wind 45.06 km/h, gust 66.00 km/h | I25, Windy, 28 mph, gusts 41 |
| `hot` | July 15, 2026, 7:15 PM MDT | OBS `skc`, 38.33, set by hand as the rest of the showcase is | I31, Hot, 101°, by rule 6 of 4.5. It is day by D10 (the sun is 11.9 degrees up; sunset reads 8:26 PM), so the day row of 4.3 holds. No note |
| `cold` | January 15, 2026, 1:00 PM MST | OBS `skc`, -13.33 | I32, Cold, 8°, by rule 7 of 4.5 |
| `snow` | January 15, 2026, 7:10 AM MST | OBS `snow`, "Snow", -2.78; GRID sky cover 100 | I20, Snow, 27°. It is night by D10 (the sun is 1.8 degrees under the horizon; sunrise reads 7:20 AM); the row for `snow` in 4.3 gives I20 by day and by night. No note |
| `blizzard` | January 15, 2026, 1:00 PM MST | OBS `blizzard`, -9.44, wind 61.16 km/h | I21, Blizzard |
| `ice` | January 15, 2026, 7:10 AM MST | OBS `fzra`, "Freezing Rain", -1.11; GRID sky cover 100 | I24, Freezing rain, 30°. Night by D10, as `snow`; the row for `fzra` in 4.3 gives I24 by day and by night. No note |
| `tornado` | June 18, 2026, 5:00 PM MDT | OBS `tsra`; ALERTS with one Tornado Warning whose polygon holds Denver, `tornadoDetection` "RADAR INDICATED" | I33, Tornado, by rule 1 of 4.5; Storm page with no TOP GUST fact |
| `hurricane` | Miami, September 10, 2026, 1:00 PM EDT | OBS `hurricane`, wind 130 km/h | I34, Hurricane |
| `clear_night` | June 18, 2026, 10:00 PM MDT | OBS `skc` | I06, Clear |
| `partly_cloudy_night` | June 18, 2026, 10:00 PM MDT | OBS `sct` | I09, Partly cloudy |
| `stars` | June 19, 2026, 1:00 AM MDT | OBS `skc` | I07, Clear, with its note (moon 13 degrees under the horizon) |
| `full_moon` | June 29, 2026, 11:00 PM MDT | OBS `skc` | I39, Clear, with its note (99.8 percent lit, 15.5 degrees up) |
| `northern_lights` | January 18, 2026, 10:00 PM MST | OBS `skc`; `sky/aurora.json` with 60 at latitude 41 to 44 north | I36, Clear, with the note of 3.11 (sun 55.8 degrees down, moon down) |

Wind, rate and camera heading of each set:

- Wind: OBS carries the direction the wind comes from in degrees and the speed in km/h; the table gives the speed as shown, in mph, with the stored km/h after it. The wind is from the west (270) wherever the kind's picture shows no light side. `snow` and `ice` have it from the east-north-east (65), so that the heading puts the glow of the coming sunrise at the left edge. Kinds whose words need a speed keep it; the others have a light wind of 4 to 9 mph.
- Rate: pinned as the byte of the `rain` layer at the place (D40), at the rate `kit/spec/MOTION.md` 2.2 shows the kind at. `rain` is stored as 7.5 mm per hour, the nearest step to the 7.6 of that file. `tornado` has the rate of `thunderstorm`, since its code is `tsra`; this is part of D40. `snow` and `blizzard` carry an intensity word in place of a rate; their words in 4.3 name no strength, so by 4.4 the word is moderate. `ice` is pinned at 2.5 mm per hour, the rate that file shows it at (the approved picture shows sparse drips), not at the rate of its word.
- Heading: the compass direction the Now camera looks, worked from the rule in `kit/spec/MOTION.md` 12.4 (The camera), at the set's instant, to one degree. Wind kinds: the direction the wind comes from + 90. Clear kinds: the azimuth of the sun by day, or of the moon by night, + 180. `rainbow`: the sun's azimuth + 38. `stars` 180 and `northern_lights` 0, fixed. Azimuths are this file's own (5.4 and the working line under the table), MEASURED Dec 4, 2026, 6:53 PM MT.

| Showcase key | Wind: from, speed (stored), gust | Rain or snow | Rule used, with the working | Camera heading |
|---|---|---|---|---|
| `sunny` | 270, 6 mph (9.66 km/h), no gust | none | sun: 179.03 + 180 | 359 |
| `partly_cloudy` | 270, 7 mph (11.27), no gust | none | sun: 179.03 + 180 | 359 |
| `cloudy` | 270, 8 mph (12.87), no gust | none | wind: 270 + 90 | 0 |
| `rain` | 270, 8 mph (12.87), no gust | 7.5 mm per hour (byte 15; 0.30 inches per hour) | wind: 270 + 90 | 0 |
| `heavy_rain` | 270, 9 mph (14.48), no gust | 25 mm per hour (byte 50; 0.98) | wind: 270 + 90 | 0 |
| `showers` | 270, 8 mph (12.87), no gust | 2.5 mm per hour (byte 5; 0.10); the bursts are `kit/spec/MOTION.md`'s | wind: 270 + 90 | 0 |
| `thunderstorm` | 270, 9 mph (14.48), no gust | 15 mm per hour (byte 30; 0.59) | wind: 270 + 90 | 0 |
| `rainbow` | 270, 9 mph, gust 17 mph, as the showcase day has them (10.6) | 1.5 mm per hour (byte 3; 0.06), as 10.8 | sun: 294.39 + 38 | 332 |
| `fog` | 270, 4 mph (6.44), no gust | none | wind: 270 + 90 | 0 |
| `haze` | 270, 5 mph (8.05), no gust | none | sun: 179.03 + 180 | 359 |
| `smoke` | 270, 7 mph (11.27), no gust | none | sun: 179.03 + 180 | 359 |
| `dust` | 270, 30 mph (48.28), no gust | none | wind: 270 + 90 | 0 |
| `windy` | 270, 28 mph (45.06), gust 41 mph (66.00) | none | wind: 270 + 90 | 0 |
| `hot` | 270, 5 mph (8.05), no gust | none | sun: 288.08 + 180 = 468.08 | 108 |
| `cold` | 270, 5 mph (8.05), no gust | none | sun: 193.38 + 180 = 373.38 | 13 |
| `snow` | 65, 6 mph (9.66), no gust | word: moderate | wind: 65 + 90 | 155 |
| `blizzard` | 270, 38 mph (61.16), no gust | word: moderate | wind: 270 + 90 | 0 |
| `ice` | 65, 5 mph (8.05), no gust | 2.5 mm per hour (byte 5) | wind: 65 + 90 | 155 |
| `tornado` | 270, 9 mph (14.48), no gust | 15 mm per hour (byte 30; 0.59) | wind: 270 + 90 | 0 |
| `hurricane` | 270, 81 mph (130), no gust | 50 mm per hour (byte 100; 1.97) | wind: 270 + 90 | 0 |
| `clear_night` | 270, 5 mph (8.05), no gust | none | moon: 272.38 + 180 = 452.38 | 92 |
| `partly_cloudy_night` | 270, 5 mph (8.05), no gust | none | moon: 272.38 + 180 = 452.38 | 92 |
| `stars` | 270, 4 mph (6.44), no gust | none | fixed | 180 |
| `full_moon` | 270, 5 mph (8.05), no gust | none | moon: 148.91 + 180 | 329 |
| `northern_lights` | 270, 4 mph (6.44), no gust | none | fixed | 0 |

- Working line, bodies not in 5.4: on June 18, 2026 at 1:00 PM MDT the sun is 73.68 degrees up at azimuth 179.03; on January 15, 2026 at 1:00 PM MST it is 28.15 up at 193.38; on June 18, 2026 at 10:00 PM MDT the moon is 18.86 up at 272.38; on June 29, 2026 at 11:00 PM MDT the moon is 15.50 up at 148.91.
- The two guards of that rule, applied. The first (wind under 3 mph, or no direction) fires in no set: the lightest wind is 4 mph. The second (the real sun or moon inside the frame beside a glass one) fires in no set: in every clear kind the body is behind the camera by the rule; in every wind kind at 1:00 PM the sun is at least 166 degrees from the heading; in `thunderstorm` the moon is 88 degrees left of the heading and the sun is down; in `tornado` the sun is 89 degrees left; in `rainbow` the sun is 38 degrees left, and the widest frame reaches 33.9 degrees to each side (desktop; 22.6 on iPad, 12.5 on iPhone), so half the field + 4 is never more than 38.
- `snow` and `ice`: the sun is under the horizon at azimuth 115.63, which is 155 - 115.63 = 39.4 degrees left of the heading, 5.4 degrees outside the left edge of the widest frame. The glow is at the left edge. The moon, a crescent 9.9 percent lit, is 13.9 degrees up and 6.7 degrees left of the heading, which is inside the frame on every layout; those two sets carry sky cover 100 so that the cloud hides it.
- In `config/showcase.json` each row of the two tables is the block `kinds.<kind>`: `kinds.<kind>.testTime`, `kinds.<kind>.windFromDeg`, `kinds.<kind>.windMph`, `kinds.<kind>.gustMph`, `kinds.<kind>.rateMmH` (for `snow` and `blizzard`, `kinds.<kind>.snowWord`) and `kinds.<kind>.headingDeg`. The config wins over this table.
- The heading test (cited by `kit/spec/MOTION.md` 12.4 and 12.15): for each of the 25 sets at its instant, the heading the app works out is within 1 degree of the table's, and both guards hold; the wind value read from the set equals the row's; the rate the sculpture is given equals the row's; and neither guard changes any heading. With `?kind=snow` the sun's azimuth is 115.6 and its altitude is under -0.833.

### 10.11 Tests for the whole section

- Each of the 48 approved pictures has a list of the words and numbers on it (from `kit/spec/SCREENS.md`). In `capture` the test reads the same slots from the running app and asserts they are equal, except the rows of 10.9, where it asserts the right-hand value.
- Each of the 25 kinds yields the icon and words of its row.
- Every fixture file passes the same shape check as the recorded real reply beside it.
- No word or number on a screen is set anywhere but in a fixture file, the place list or the rule tables of this file. The test searches the screen code for the showcase numbers ("64°", "29.92", "Atlanta") and asserts none is found.

### 10.12 Recorded days

Planner's ruling, Dec 4, 2026 (D52).

- What it is: a recorded day is the replies of the live sources, recorded by the build at one instant, kept byte for byte, and played back with no outside call. It is real and is treated as real. Its files are the replies as received, never edited, with no field added. No file of a recorded day carries `"authored": true`, and the rules of 10.2 for fixture files do not apply to it.
- Folder: `data/recorded/<id>/`, beside `data/showcase/`, where `<id>` is the instant in UTC written `YYYYMMDDTHHMMZ` (example `20261206T2310Z`).
- `data/recorded/<id>/manifest.json` is the list file, written by the build; it is the only file in the folder that is not a reply. It holds, for each file: the address called, the reply's HTTP `date` header, the byte count and the SHA-256; and for the whole set: the instant, the places, and `"recorded": true`.
- What it holds: for Denver and the four other saved places, every NWS API address the screens read (3.1), the alerts reply, and, once the scheduled job publishes (section 6), the data repo's files for that instant that the Map (its four layers, step 0 and the next hours), the storm blocks and the aurora grid need. A recorded day made before the job publishes holds the NWS replies only and cannot play the Map.
- When they are made: the first in Phase 0, when the sources are measured anyway (section 13); the rest by the end of Phase 1. At least three in all, on three different dates, one of them with rain in the forecast, as the tests of the screens ask (`kit/spec/SCREENS.md`, section 7). The build may record more at any time; each is small beside the map files, and the builder keeps only those the tests or the film use.
- How it plays: by `?recorded=<id>` (1.3). The data module reads the folder's files and nothing else, by the path that reads Live mode's replies, unchanged. World time is the manifest's instant, pinned as Showcase mode pins its own (1.4); the sun and the moon are computed for that instant (section 5). The date line and every time on screen then read the recorded day's own date and hour. The data module refuses, on a recorded day, a file that carries `"authored": true`, as it does in Live mode (10.1).
- How the app says so: the date line on Now ends " · Recorded", the Sources page begins "Recorded day. Real replies, played back.", and no line says "Not real weather" (12.4; `kit/spec/SCREENS.md` words both). In `capture` the word on the date line is off, as the Showcase word is (10.1).
- Where it is not: recorded days are left out of `dist/`. A visitor's app never loads one.

Reason: the film's line that says real data, and the tests of the screens, both need real values that play the same on every run. Fallback: if a recording cannot be made in Phase 0, the build goes on and records at the next phase; until one exists the tests of the screens run on the showcase day alone, the film leaves its line out of that preview, and the status says so.

Tests:

- Bytes: every file of a recorded day has the byte count and the SHA-256 that its manifest gives, and the manifest says `"recorded": true`.
- Parser: the parser that reads Live mode reads each file unchanged; the list of data module functions called on a recorded day equals the list called in Live mode for the same screen (the same-path test of 1.4).
- Refused: a copy of a recorded day in which one file carries `"authored": true` is refused; no value on screen comes from that file, and the log names it.
- No outside call, and the time: with `?recorded=<id>`, on every screen the recorded day can play, a network recorder counts 0 requests to any host other than the app's own origin, and world time is the manifest's instant on a device whose clock is set to another date.

## 11. Units and rounding

### 11.1 One module

Settled: °F, mph, inHg, inches and miles only; one units module. Every value keeps its full precision, in the source's unit, until the moment it is written. One module does every conversion and every rounding, once. No screen, sentence rule or sculpture rounds a number itself or does arithmetic on a number that is already rounded. The written forms (the degree sign, "mph", "in", the comma in feet) are rows 40 to 53 of the copy table in `kit/spec/SCREENS.md`; this section gives the arithmetic under them.

| From | To | Formula |
|---|---|---|
| degrees Celsius | °F | C x 9 / 5 + 32 |
| kelvin | °F | (K - 273.15) x 9 / 5 + 32 |
| km per hour | mph | x 0.621371 |
| metres per second | mph | x 2.236936 |
| knots | mph | x 1.15078 |
| pascals | inHg | / 3386.389 |
| hPa | inHg | x 0.0295300 |
| metres | miles | / 1609.344 |
| km | feet | x 3280.84 |
| mm per hour | inches per hour | / 25.4 |

### 11.2 The rounding rule for each kind of value

| Kind of value | Rule |
|---|---|
| Temperature, dew point, feels like | nearest whole degree; a half rounds up (64.5 gives 65, -4.5 gives -4) |
| Wind speed, gust | nearest whole mph; under 0.5 mph reads "Calm" |
| Wind direction | whole degrees for the Wind fact; the eight-point letter is the point nearest the unrounded degrees, each point 45 degrees wide and centred on its bearing (north is 337.5 to 22.5) |
| Humidity, chance of rain, cloud cover | nearest whole percent; a value under 0 or over 100 as sent is absent (12.3) |
| Lit share of the moon | nearest whole percent, except that it reads 100 only at 99.5 or more and 0 only under 0.5; 99.6 never becomes "100%" by a second rounding |
| Pressure | two decimals in inHg; a change is found from the unrounded values and then rounded, and always carries its sign |
| Visibility | whole miles; a value under 1 mile before rounding reads "Under 1 mi", so no screen ever reads "0 mi"; 10 or more reads "10 mi" |
| Hail | two decimals in inches |
| Cloud top | nearest 1,000 feet |
| Storm speed | nearest 5 mph |
| Clock times | nearest minute, in the zone of the place the time speaks of; sun and moon events as 5.2 rules |
| Lengths of time | found from the two rounded clock times, so that sunset minus now equals the "In 48 minutes" shown |
| Map rain rate | inches per hour to two decimals, for sentences only; no chip shows it |

Test: a table of at least 40 pairs (the showcase values among them, and every edge named in 11.3) goes through the module; the test asserts each written form character for character.

### 11.3 Traps

Each line is a rule and a test.

1. A high lower than the temperature now. The forecast high can be passed by the real afternoon. Today high shown = the larger of the forecast high and the temperature now, both rounded. Today low shown = the smaller of the forecast low and the lowest hour temperature shown for tonight and the temperature now. Test: with 86° now and a forecast high of 84°, High reads 86°.
2. Feels like against temperature. Feels like is shown as the source gives it, even when it equals the temperature or differs by 1 degree; it is never "corrected" towards the temperature. It is hidden only when absent. Test: 64° with feels like 62° shows both.
3. A percent that rounds to 100. Humidity of 99.6 reads 100%, which is true. Chance of rain of 99.6 reads 100%. The moon's lit share follows its own rule in 11.2. A value over 100 or under 0 in a reply is treated as absent, not clamped. Test: lit share 99.4 reads 99%; humidity 101 is hidden.
4. Gust under the speed. A gust is shown only when it is at least 3 mph above the wind speed after rounding. Test: speed 9, gust 11 shows no gust.
5. Dew point above temperature. If the rounded dew point is above the rounded temperature (two stations, two times), the dew point is shown equal to the temperature. Test: 54° with dew point 55° reads 54°.
6. Two roundings. Pressure change next 6 hours comes from the unrounded field values, yet must equal column 7 minus column 1 as shown. When the two differ by 0.01, the shown change is the difference of the two shown columns. Test: the pair on the showcase day reads +0.05 in both ways.
7. Hour temperatures are sent in whole °F while dew point in the same reply is in degrees Celsius (MEASURED Dec 4, 2026, 4:22 PM MT). Each field is read with its own unit code, never by assumption. Test: a fixture with `unitCode` "wmoUnit:degC" on temperature is converted.
8. Wind as text. HOURLY `windSpeed` is text ("9 mph", "5 to 10 mph"); the last number is the speed. Test: "5 to 10 mph" gives 10.
9. Hail as text. "Up to .75" gives 0.75; "0.00" hides the fact (8.3).
10. Knots to the nearest 5 mph can differ from the warning's own sentence by 5 mph (8.3). The fact shows the computed number; the text keeps the service's own number (3.9).
11. Midnight and noon. "12 AM" is midnight. A day's hours are counted in the place's zone, and the day with a clock change has 23 or 25 hours. Test: a fixture across the November change lists 1 AM twice.
12. Zone letters. Only a storm's times carry them, in the storm's zone, taken from the offset in the warning's own time with the place's zone name. Test: `-04:00` in Georgia in June writes "EDT".
13. Null against zero. A null value is absent and hides its slot. A zero is a value ("0%" cloud, "Calm"). Test: wind speed null hides WIND; wind speed 0 reads "Calm".
14. Chance of rain under 20 is hidden beside an hour or a day, and so is any chance beside an icon with no rain, snow or thunder in it.

## 12. Failure and honesty

### 12.1 Which state of the screens holds

The words for each state are in section 5 of `kit/spec/SCREENS.md` and are not repeated here. This table says when the data module raises each one.

| State | The data module raises it when | What it still gives the screens |
|---|---|---|
| `first-open`, `loading` | A value has been asked for and no reply, fresh or stored, exists yet | nothing for that slot |
| `location-off` | The device refuses its position or gives none in 10 seconds | the saved places |
| `outside-us` | POINT shows that the device's position is outside the forecast's area, by any of the three answers of 12.6 | the saved places, and every value of the place in view (12.6) |
| `offline` | The browser reports no connection, or every call in the last 60 seconds failed before any reply | the stored replies of 12.2, with the time of the oldest reading shown |
| `stale` | A reading on screen comes from step 3 of the station ladder (3.2), so is over 90 minutes old | that reading and its time. Readings over 12 hours old and forecast replies over 24 hours old (by `updateTime`) are not given at all |
| `source-down` | One source fails after the retries of 12.2 while another answers | every value from the other sources; the failed source's slots are absent. For a map layer: the family's last column in 6.5 |
| `no-storm` | ALERTS answered, and holds no warning that passes 8.1 | an empty storm list |
| `storm-ended` | The warning on screen has passed its end time, or its newest message cancels it | the last facts, marked ended |

Planner's ruling, Dec 4, 2026 (D49). Which note `source-down` shows. The words are those of section 5 of `kit/spec/SCREENS.md`.

| What fails, after the retries of 12.2 | Note | Shown on |
|---|---|---|
| HOURLY, FORECAST or GRID for the place in view, or POINT for a listed place (12.6) | "Forecast unavailable" | Now, Tonight, This week and the reading pages |
| ALERTS | "Warnings unavailable" | Now and Map. No storm is shown then (8.6), so a Storm or Warning address draws the Map, with the note |
| `index.json` cannot be read or fails its shape check, so no layer has a file | "Radar unavailable" | Map, on every layer |
| The rain layer alone has nothing to draw: `rain` over 60 minutes old or missing, and no `forecast` rain for the hour (6.5) | "Rain map unavailable" | Map, rain layer |

A station that fails is not `source-down`: its readings follow the ladder of 3.2 and end hidden or `stale`. A temperature, wind or cloud layer with no file shows no note; the layer keeps its word and the map is drawn without it. A storm with no block says nothing (8.6). When two rows hold on one screen the upper row's note shows. Forced by address, `state=source-down` acts as if HOURLY, FORECAST and GRID had failed, so the note is "Forecast unavailable"; the other three notes are tested with fixtures. Reason: one note at a time, and each names what the visitor is missing. Fallback: none needed. Test: a fixture for each row shows that row's note on the screens named and on no other.

Three lines keep the states honest:

- ALERTS failing is `source-down`, not `no-storm`. The app does not say "Quiet everywhere." or "Quiet elsewhere." unless ALERTS answered within the last 10 minutes. Test: with ALERTS failing, no screen holds the word "Quiet".
- A storm's end line gains the "Updated" words of SCREENS.md when the ALERTS reply is over 15 minutes old or the storm block is over 20 minutes old; the older of the two times is shown. A block over 40 minutes old is not used (8.6).
- The map's stamp reads NOW only when the rain file is under 20 minutes old (rain layer) or the hour field is the nearest whole hour (other layers). Otherwise it takes the UPDATED or FORECAST form of SCREENS.md with the field's own time.

### 12.2 Stored replies and retries

Planner's ruling, Dec 4, 2026 (D37).

- The newest good reply for each address is kept on the device with the time it was fetched and the time the source gives inside it. It is shown only under the limits of 12.1 and 6.5, and a warning is never shown past its end.
- A failed call is tried again once after 5 seconds and once more after 30 seconds (2.4), then at the address's next regular refresh. A `Retry-After` header is obeyed.
- Calls are spread: the place in view first, then other places two at a time; no address is asked more often than its `cache-control` allows.
- A reply that fails its shape check counts as a failed call. It is never half used.

Reason: a public service fails at times, and the app must stay honest when it does. Fallback: the states of 12.1.

### 12.3 When data is wrong

- A value outside these bounds is treated as absent: temperature and dew point -80 to 135 °F; wind speed 0 to 200 mph; gust 0 to 250 mph; humidity 0 to 100 percent; pressure 25.00 to 32.00 inHg; visibility 0 to 100 miles; hail 0 to 8 inches; cloud top 0 to 70,000 ft.
- A record whose time is in the future by more than 10 minutes is dropped.
- A warning with no polygon makes no storm and sets no place's kind.
- Test: a fixture with each fault yields the fallback of that value's row and no state other than those of 12.1.

### 12.4 Credit lines

| Source | Line the app shows | What the source asks |
|---|---|---|
| NWS API, HRRR, MRMS | "Forecasts, observations and warnings: National Weather Service, NOAA. The map layers and the storm shapes are NOAA model and radar data, repacked for this app." | STATED https://www.weather.gov/disclaimer : public information, free to use; nothing may suggest the NWS backs a product. STATED https://registry.opendata.aws/noaa-mrms-pds/ : altered data must not be passed off as original |
| SWPC | "Northern lights forecast: NOAA Space Weather Prediction Center." | UNKNOWN, see 13, item 14 |
| Census files | "Place names and population: U.S. Census Bureau." | Public data of the US government (section 2); the credit is given as a courtesy |
| Terrain Tiles | The attribution text of https://github.com/tilezen/joerd/blob/master/docs/attribution.md , in full | STATED there: it is required |
| Natural Earth | "Coastlines and borders: Natural Earth." | STATED https://www.naturalearthdata.com/about/terms-of-use/ : public domain, credit welcome |
| Astronomy Engine | "Sun and moon: Astronomy Engine, MIT licence." | MIT licence (section 2): the licence text ships with the app |

The second sentence of the first line is a Planner's ruling, Dec 4, 2026 (D50). Reason: 12.5 promises it and the MRMS term asks for it. Fallback: none needed. Test: the test of D38 below holds the page to it, character for character.

Where: `kit/spec/SCREENS.md` places the lines on a plain page of type at the address `/sources`, route 14 in its list of addresses, reached from the word "Sources" at the foot of Places. Planner's ruling, Dec 4, 2026 (D38), what the page must hold: every line of the table above, in the table's order, with the Terrain Tiles text in full; and in Showcase mode, as its first line, "Showcase day. Not real weather." On a recorded day the first line is "Recorded day. Real replies, played back." in its place, and no line of the page says "Not real weather" (10.12, D52). The same lines stand in `README.md`. The Warning sheet's own foot line already names the issuing office. Reason: two of the sources require credit and the others are owed it. Fallback: none needed; the page is plain type and needs no data. Test: the page at `/sources` holds each line of the table character for character, and in Showcase mode its first line is the showcase line; on a recorded day its first line is "Recorded day. Real replies, played back." and the showcase line is absent.

### 12.5 What is never claimed

- That the showcase day happened. Not on screen, not in the film, not in the portfolio text.
- That the showcase day or a kind is real data. The film's one line that says real data stands only over a recorded day (10.1).
- That a recorded day is now. It is never shown as now: it carries its own date and hour, and outside `capture` the date line on Now ends " · Recorded" (10.12).
- That a rainbow or the northern lights are being seen. The app shows them when the conditions of 4.5 are met; the sentence names where to look, and no word says anyone saw one.
- That the rain map is exact at one address. The cells are 6 km wide.
- That a warning is in force once its end time has passed, or that there is none when ALERTS did not answer.
- That the NWS, NOAA or the Census Bureau backs the app. No logo of theirs is drawn.
- That a forecast value is a reading. A reading comes from a station and carries its time.
- That a repacked or authored field is NOAA's original. The sources page says the map fields are repacked from NOAA data, and the showcase fields are marked authored (10.8).
- How the app was made, or by whom. Brandon, Nov 23, 2026: "Going forward on all these projects they should never say an AI agent built it".

### 12.6 Outside the coverage

What the forecast covers. The app's forecast is the NWS point forecast, which each NWS forecast office makes on its own grid. STATED https://www.weather.gov/documentation/services-web-api : "Forecasts are created at each NWS Weather Forecast Office (WFO) on their own grid definition, at a resolution of about 2.5km x 2.5km." That page names no border. So the border was measured. MEASURED Dec 4, 2026, 7:51 PM MT, by calling `https://api.weather.gov/points/{latitude},{longitude}` and then the hourly forecast address each reply gave:

| Position | POINT answers | Hourly forecast |
|---|---|---|
| Denver, Colorado (39.7392, -104.9903) | 200, `type` "land", office BOU | 200, 156 hours |
| Anchorage, Alaska (61.2181, -149.9003) and Utqiagvik, Alaska (71.2906, -156.7886) | 200, "land", with forecast addresses | 200, 156 hours (Anchorage) |
| Honolulu, Hawaii (21.3069, -157.8583) | 200, "land" | 200, 156 hours |
| San Juan, Puerto Rico (18.4655, -66.1057) | 200, "land" | 200, 156 hours |
| Charlotte Amalie, U.S. Virgin Islands (18.3419, -64.9307) | 200, "land", state "VI" | address given; not called |
| Guam (13.4443, 144.7937) and Saipan (15.1778, 145.7510) | 200, "land", states "GU" and "MP" | 200, 156 hours (Guam) |
| Pago Pago, American Samoa (-14.2756, -170.7020) | 200, "land", but `gridId`, `forecast`, `forecastHourly`, `forecastGridData` and `observationStations` are all null | none to call |
| At sea near the coast: 25.5000, -79.9000, off Miami; 43.5000, -87.0000, on Lake Michigan | 200, `type` "marine", with forecast addresses | 404, problem type `https://api.weather.gov/problems/MarineForecastNotSupported`, "Forecasts for marine areas are not yet supported by this API." |
| At sea far from the coast: 27.0000, -90.0000, in the Gulf | 200, `type` "marine", every forecast address null | none to call |
| Open ocean: 30.0000, -50.0000 | 404, problem type `https://api.weather.gov/problems/InvalidPoint`, title "Data Unavailable For Requested Point" | none |
| Another country: London (51.5074, -0.1278), Toronto (43.6532, -79.3832), Tijuana (32.5149, -117.0382) | 404, the same problem type | none |

- Covered: the land of the 50 states, the District of Columbia, Puerto Rico, the U.S. Virgin Islands, Guam and the Northern Mariana Islands.
- Not covered: every other country, right up to the border (Tijuana and Toronto); the open ocean; the sea and the Great Lakes, where POINT answers and yet no forecast can be had; American Samoa.
- UNKNOWN: whether the gap at American Samoa is lasting, and whether every small island of Alaska and the Pacific answers as land. Nothing in the build waits on either; the rule below reads the reply and not a list of regions.
- The same page says of sea points: "Note: at this time coastal marine grid forecasts are only available from the forecastGridData property." The app does not read sea forecasts in version 1.

How the app learns that a point is outside. Planner's ruling, Dec 4, 2026 (D41). The position is outside the coverage when any one of these holds:

1. POINT answers 404.
2. POINT answers 200 and `properties.forecastHourly` is null or absent.
3. POINT answers 200 and `properties.type` is "marine". Should that field ever be absent, the sign is HOURLY answering 404 with a problem type that ends `MarineForecastNotSupported`.

Any other failure of POINT (a 5xx answer, a 400, no answer in 10 seconds) is `source-down` after the retries of 12.2, never `outside-us`. Reason: 404 alone, which this file gave before, misses a boat off the coast and American Samoa, where the reply is a 200 that leads nowhere. Fallback: none needed; all three signs are in replies the app already reads.

The state. Its name is `outside-us`. It is raised only for the device's own position, when the visitor asks for it. What the screens then do and say is in `kit/spec/SCREENS.md`, section 5, the row `outside-us`, and is not repeated here.

What each data value is in that state:

- The current place does not exist. No place has the id `here`, `place.is_current` is false for every place, and no value is worked out for the device's position, the sun and the moon included.
- The position itself is dropped. It is not stored and not sent again until the visitor asks for the device's position again.
- Every value of the place in view and of each saved place is what it would be otherwise. Nothing is hidden and nothing is marked old.
- The Map, the storm list and the warnings are what they would be otherwise; none of them reads the device's position.
- A place chosen in Search is never outside: the place list holds places of the 50 states, the District of Columbia and Puerto Rico alone (9.1). If POINT ever gives one of the three answers for a listed place (its point may lie in a harbour), that is `source-down` for that place, with the data note "Forecast unavailable", and not `outside-us`: the words of `outside-us` speak of where the visitor is, not of a place chosen in Search. See 13, item 18.

Alaska, Hawaii, Puerto Rico and the islands: point values, and no map in version 1. A place there has everything that comes by its point: POINT, STATIONS, OBS, HOURLY, FORECAST, GRID and ALERTS (MEASURED the same minute: the warnings feed answered for Alaska, Puerto Rico and Guam), and the sun, the moon and the aurora number, which are worked out for any point on the globe. The U.S. Virgin Islands, Guam and the Northern Mariana Islands are not in the place list, so they can be reached only as the device's position; the state table of 3.3 carries their names. What stops at the edge of the map's grids:

| What | Its source | Where it stops | How the edge is known |
|---|---|---|---|
| Temperature, wind and cloud layers, forecast rain, and the `pres` field | HRRR, the `conus` files (6.3) | A grid of 1799 by 1059 cells of 3 km whose corners lie at 21.14 north 122.72 west, 21.14 north 72.29 west, 47.84 north 134.10 west and 47.84 north 60.92 west; its top edge bows up to 52.62 north in the middle. Anchorage, Honolulu and San Juan lie outside it; Seattle, Miami, Key West, Brownsville and Caribou, Maine lie inside | MEASURED Dec 4, 2026, 7:53 PM MT: the grid section of `hrrr.t18z.wrfsfcf06.grib2` of that day gives the map projection, the first point 21.138123 north, 122.719528 west, and the cell counts; the corners are worked out from those |
| Rain now | MRMS, the `CONUS` files | 7000 by 3500 cells of 0.01 degree, cell centres from 20.005 to 54.995 north and 129.995 to 60.005 west. The job resamples it onto the HRRR grid, so on the map it stops at the HRRR edge | MEASURED Dec 4, 2026, 7:53 PM MT, in the grid section of `CONUS/PrecipRate_00.00/20261205/MRMS_PrecipRate_00.00_20261205-000000.grib2.gz` |
| The storm block (8.5) | MRMS, the `CONUS` files | the same box as rain now | the same header |
| Relief, coastlines and state lines (7.4) | Terrain Tiles and Natural Earth, which cover the globe | baked for 20 to 55 north, 130 to 60 west only | this file, 7.4 |

- NOAA also posts HRRR for Alaska and MRMS for Alaska, Hawaii, the Caribbean and Guam. MEASURED Dec 4, 2026, 7:52 PM MT: the HRRR bucket lists `alaska/` beside `conus/`, and the MRMS bucket lists `ALASKA/`, `CARIB/`, `GUAM/` and `HAWAII/` beside `CONUS/`. STATED https://www.nssl.noaa.gov/projects/mrms/ : "Full product suites for Alaska, Hawaii, Caribbean, and Guam". Version 1 does not read them. Reason: each is a second grid, and a second map view, for one layer set. They are the first thing a later version would add.
- So for a place outside the grids, by rules this file already has: the hour pressure shows its NOW column alone (3.5) unless the far field answers (far-places pressure, below); the rain or snow rate of its sculpture comes from the intensity word (4.4); a warned storm there keeps its facts and its words and has no storm block, so its sculpture is built by 8.6; the wind at the storm's place is absent and the rain falls with no lean (3.9); and the place has no chip on the Map, which stays over the lower 48 (`kit/spec/SCREENS.md`, R23).
- Parts of Canada, Mexico and the sea lie inside the grids. The Map draws its layers there, since the fields are true there, and names no place there.

Far-places pressure. Alaska, Hawaii, Puerto Rico and the Virgin Islands lie outside the country's `pres` field, so the data repo's job bakes a second, small field for them: the surface pressure of GFS, read by byte range from NOAA's open bucket (`https://noaa-gfs-bdp-pds.s3.amazonaws.com`, no key), 24 hours a run, in three boxes: Alaska; Hawaii; Puerto Rico and the Virgin Islands. Its list is `far/index.json`, which carries both the time it was made and the time of the GFS run. The app reads the far list only for a place the country's field does not answer; a place the country's field answers never asks for it. The list is read when it was made 12 hours ago or less (3.5) and its run is 24 hours old or less. If either fails, or the list is absent, the far place's page is the page it had before: the reading and the word, no NEXT 6 HOURS, no page error; and the list is asked for again no sooner than 10 minutes later in that session. The far task is its own step of the scheduled job and cannot fail or delay the country's publish: a far failure leaves the last far files in place. Its files are overwritten in place, never piled up. The word and the sentence may differ only as a turn, never as a bare contradiction. When the past 3 hours' word and the next 6 hours' sentence point opposite ways, the sentence leads with "Then": "Rising" over "Then falling slowly overnight." The same rule holds for the lower 48.

The film and capture. Nothing. In Showcase mode the device is never asked for its position (1.5) and no outside call is made (1.4), so `outside-us` cannot arise in a film frame, a still or a test. It can be put on screen for review by the `state` word of the address (`kit/spec/SCREENS.md`, section 5).

Tests:

- Three stored POINT replies (a 404 with the problem type `InvalidPoint`; a 200 with `type` "marine"; a 200 with `forecastHourly` null), each fed as the answer for the device's position, raise `outside-us`; no place then has `place.is_current` true, and the place in view keeps every value.
- A POINT answer of 503 for the device's position raises `source-down`.
- A fixture place at Anchorage shows Now from its point values, shows the NOW column alone on Pressure when the far list is absent or stale, and has no chip on the Map.

## 13. To measure in Phase 0

Every UNKNOWN in this file is here. Each has a test and a path for each outcome, so none holds the build (house rule 7).

| No. | UNKNOWN | The test, in Phase 0 | If it passes | If it does not |
|---|---|---|---|---|
| 1 | Whether the data repo may be made and `Weather-App-Data` is free | Read the Notes line of the opener; try to create the repo | Section 6 as written | Section 6.7 |
| 2 | How late GitHub starts a job scheduled every 5 minutes | Run an empty scheduled workflow for 24 hours; list the gaps between starts | Median gap 7 minutes or less and longest 20 or less: keep 6.2 and 6.5 | Schedule every 10 minutes; in 6.5 the `rain` and `storms` limits become 30 and 60 minutes; SCREENS.md's 15 minute storm line becomes 25 |
| 3 | Pages: CORS, cache header, time from publish to public, publish time for 50 MB | Publish a 50 MB test bundle 6 times; fetch a file from a browser page on another origin | CORS open, public within 4 minutes, no failure: keep 6.6 | The three-branch fallback of 6.6 |
| 4 | Run time and minutes used by each task | Time each task of 6.2 three times on the runner | Storms and rain under 3 minutes; forecast under 15: keep | Forecast task: fetch only the fields needed by byte range (the `.idx` gives the ranges); if still over, publish every second hour and blend |
| 5 | Sizes on a summer storm day | Run the forecast task on the archived run of 18 UTC June 18, 2026 and the storm task on an archived day with 8 warnings | Bundle under 300 MB and each file under 2 MB: keep | Wind at quarter size (450 by 265); storm blocks capped at 200 km |
| 6 | Whether HRRR wind parts follow the grid or true east and north. MEASURED Dec 4, 2026, 7:53 PM MT, in the grid section of `hrrr.t18z.wrfsfcf06.grib2` of that day: the flag byte is 8, which by the GRIB2 table means the parts follow the grid. The station check is still owed | Read the flag in the file's grid section; compare the wind at a point in the Northwest with a station there | Along the grid: the job turns them (7.1) | True east and north: no turn |
| 7 | HRRR grid numbers. MEASURED Dec 4, 2026, 7:53 PM MT, in the same header: every expected number below is what the file says | Read them from the file header; expected: Lambert conformal, reference latitude 38.5, central longitude 97.5 west, first point 21.138 north 122.720 west, 3 km, 1799 by 1059 | Write them to `meta.json` | Write what the file says; the app reads `meta.json` only |
| 8 | Packing error of each layer | The test of 6.3 on one real run | Within the table's limits | Halve that layer's step and store two bytes |
| 9 | The astronomy test table against the JavaScript build | Run 5.3 and 5.4 | Module accepted | Pin the library to the version that passes; the table is the judge, not the library |
| 10 | NWS calls from a browser: CORS on every address, the User-Agent a browser may not set, calls for 5 places at once | From a deployed test page in Chromium and WebKit: all addresses of 3.1 for 5 places, 3 rounds | No refusal: keep 12.2 | Slow to one place at a time, 1 second apart; a real iPhone or iPad check is invited, never required |
| 11 | Tornado Warning fields, and whether `ends` can be null | Read the newest 50 Tornado Warnings and 200 Severe Thunderstorm Warnings from ALERTS history | Fields as 8.1 | Add the missing field's fallback to 3.9; the end time ladder already covers a null `ends` |
| 12 | Whether the `icon` field is still sent | Read OBS, HOURLY and FORECAST for 5 places | Present: section 4 as written | Absent or announced to go: 4.6 becomes the first rule, with `textDescription` and `shortForecast` matched to the codes by a word table |
| 13 | Size of the baked ground and place list | Build both | Relief under 25 MB, place list under 0.6 MB compressed | Relief: the last resort of 7.4, with its status and stills. Place list: drop places under 500 people with no saved use |
| 14 | SWPC terms of use | Read https://www.swpc.noaa.gov/content/data-access and the site's disclaimer for a licence or credit line | Free with credit: keep rule 4 of 4.5 | No clear leave: northern lights only in Showcase mode; the job does not fetch SWPC |
| 15 | Whether the runner can read MRMS files (GRIB2 with PNG packing) and HRRR files | Decode one of each on the runner with a free library | Keep | Use the `wgrib2` program from the runner's package list; if neither reads MRMS, storms fall to echo top from ProbSevere (8.5) |
| 16 | Whether an archived run of June 18, 2026 can still be fetched | List the bucket for that date | Use it for 10.8 | The smooth fields of 10.8's fallback |
| 17 | Whether the NWS has set a date for requiring a key | Read https://www.weather.gov/documentation/services-web-api | No date: keep | A date is given: log it in the next status as a fact and keep building; Showcase mode, the film and the keys need no key |
| 18 | Whether any place in the place list answers POINT as a sea point or with no forecast address (12.6) | Call POINT for the 200 most populous places and for the 100 most populous whose county touches the sea or the Great Lakes | None does: keep 12.6 | For each that does, the build moves that place's point to the nearest land cell that answers with a forecast, and logs the move |

The numbers above (7 minutes, 4 minutes, 300 MB and the rest) are the planner's, Dec 4, 2026, and are thresholds for choosing a path, not targets.

The first recorded day (10.12) is made in Phase 0 as well, while the sources are being measured anyway: items 10 and 12 call the same addresses. It is not an UNKNOWN and it holds nothing up: if a source does not answer then, the Fallback of 10.12 holds.
