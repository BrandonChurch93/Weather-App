# Weather App - Data Map

Started: Friday, December 4, 2026, 4:21:37 PM Mountain Standard Time (23:21 UTC).
Finished: Friday, December 4, 2026, 4:40 PM Mountain Standard Time (inside the 50-minute limit).
Letters complete: A, B, C, D, E, F, G (gaps are listed under "Not done" at the end).

How to read the labels:
- MEASURED = called in this session with the User-Agent "WeatherAppPlanning/0.1 (planning research)". All measured calls were made on December 4, 2026 between 4:21 PM and 4:40 PM MST. Section A calls ran 4:21 to 4:30 PM; a narrower time is given where it matters. Raw responses are in /tmp/datamap/ (scratch, not kept).
- STATED = a provider's page says so; the address is given. Prices, limits and licences are always STATED.
- UNKNOWN = not found out; what would settle it is given.
- Numbers were copied from working notes taken during the calls. Where a note was not exact, the text says so.

## Five-line summary for the builder

1. Every point value on screens 1 to 6 and 16 comes keyless from https://api.weather.gov with open CORS, so the browser can call it directly. The chain is /points, then forecast, hourly forecast, raw grid, station list, latest observation. Some User-Agent is required (a browser's own passes; none gives 403), and NWS states a key will replace it in the future.
2. Station readings are patchy. The nearest station to Denver was 2 hours 37 minutes old with blank condition words; Denver International gave no pressure on 5-minute records; gusts are null unless it is gusting. Every "now" value needs a ladder: nearest station, next station, then the forecast grid.
3. Map: rain now and rain forecast exist as free picture tiles with CORS. Forecast temperature, wind and cloud do not exist anywhere as a keyless, browser-readable, time-enabled service. A scheduled job must repack HRRR (the 48-hour runs at 00, 06, 12, 18 UTC are the only ones that always cover 24 hours ahead): about 8.4 MB in and about 1 MB out per hourly step.
4. Storm in 3D: the same job cuts 33 MRMS height levels (28 to 40 MB in) down to a block of about 0.1 to 1 MB. The warning polygon, end time, motion, gust and hail are all in the NWS alert JSON; hail and gust fields are absent on some warnings.
5. Hosting can be free: a public, data-only GitHub repository with scheduled Actions publishing to GitHub Pages, 0 dollars at rest. Film day: the real weather on June 18, 2026 does not match the pictures (Denver was dry and 80 F at 7:53 PM; Atlanta's warnings were 3 to 5 hours earlier). All archives exist; the closest real evening found is May 25, 2025.

## A. Point data (Denver 39.7392,-104.9903 and Atlanta 33.7490,-84.3880)

Base address: https://api.weather.gov

### A1. The call chain

- MEASURED. `https://api.weather.gov/points/{lat},{lon}`. Denver returned `properties.gridId` "BOU", `gridX` 63, `gridY` 62, `timeZone` "America/Denver", `relativeLocation.properties.city` "Denver", `.state` "CO", `radarStation` "KFTG", forecast zone COZ040, county COC031. Atlanta returned FFC, 51, 87, "America/New_York", "Atlanta", "GA", "KFFC". The reply carries ready-made links in `properties.forecast`, `properties.forecastHourly`, `properties.forecastGridData`, `properties.observationStations`.
- MEASURED. /points also carries `properties.astronomicalData` with `sunrise`, `sunset`, `transit` and the civil, nautical and astronomical twilight begin and end times. Denver: sunrise 2026-12-04T07:04:57-07:00, sunset 2026-12-04T16:35:34-07:00. Atlanta: sunset 2026-12-04T17:28:48-05:00. This block is not in the earlier research; it is for today only.
- MEASURED. Addresses that follow: `https://api.weather.gov/gridpoints/{office}/{x},{y}/forecast`, `.../forecast/hourly`, `https://api.weather.gov/gridpoints/{office}/{x},{y}` (raw grid, 240 KB), `.../stations`, `https://api.weather.gov/stations/{id}/observations/latest`, `https://api.weather.gov/stations/{id}/observations?limit=N`.
- MEASURED. Station list, nearest first. Denver (45 stations): KBJC 19.3 km, KBKF 20.4 km, KAPA 24.4 km, KEIK, KDEN 30.6 km. Atlanta: KATL 13.5 km, KFTY 13.9 km, KPDK 15.6 km. Fields: `features[].properties.stationIdentifier`, `name`, `distance.value` (metres), `timeZone`.
- MEASURED (4:31 PM). `https://api.weather.gov/points/39.7392,-104.9903/stations?limit=3` returned HTTP 400. The path is in the OpenAPI file; the `limit` parameter is not accepted there. Use the `/gridpoints/.../stations` address, which worked.

### A2. Value table

All rows MEASURED December 4, 2026, 4:21 to 4:30 PM MST unless the cell says otherwise. "Hourly" means `/gridpoints/{office}/{x},{y}/forecast/hourly`; "Forecast" means `/gridpoints/{office}/{x},{y}/forecast`; "Grid" means the raw `/gridpoints/{office}/{x},{y}`; "Obs" means `/stations/{id}/observations/latest`.

| Value shown | Address pattern | JSON path | Unit as delivered | Sample (place, time) | Freshness | Notes |
|---|---|---|---|---|---|---|
| Grid, time zone, place name (all screens, 16) | `/points/{lat},{lon}` | `properties.gridId`, `gridX`, `gridY`, `timeZone`, `relativeLocation.properties.city` and `.state` | text, integers, IANA zone name | Denver: BOU, 63, 62, America/Denver, "Denver", "CO" | `cache-control: public, max-age=37780, s-maxage=86400` | Store per saved place. NWS says the grid mapping can change; re-check now and then. |
| Local time (16) | `/points/{lat},{lon}` | `properties.timeZone` | IANA zone name | Atlanta: America/New_York | as above | The clock itself comes from the device, shifted to this zone. |
| Current temperature (1, 16) | Obs | `properties.temperature.value` | degrees Celsius (`unitCode` wmoUnit:degC) | KDEN 8 at 22:40 UTC; KATL 17.8 at 22:31 UTC; KBJC 7 at 20:45 UTC | max-age 162 to 213 s, s-maxage 300; station reports every 5 min to 1 hour | Station value. Fallback: Hourly, current period, `temperature` (already in F: Denver 48, Atlanta 70). |
| Condition words (1) | Obs | `properties.textDescription` | text | KDEN "Cloudy and Windy"; KBJC "" (empty); KATL "" on a special record | as above | Empty on some records. Fallback: Hourly `periods[i].shortForecast` ("Partly Sunny"). |
| Current icon (1, 16) | Obs | `properties.icon` | address of a picture; read the code out of it | KDEN `https://api.weather.gov/icons/land/day/wind_ovc?size=medium`; KBJC null | as above | Null when the words are empty. Fallback: Hourly `periods[i].icon` with `isDaytime`. See section B. |
| Feels like (1) | Obs first, Grid second | Obs `properties.windChill.value`, `properties.heatIndex.value`; Grid `properties.apparentTemperature.values[].value` | degrees Celsius | Grid, Denver: -2.22 | Grid: about hourly, s-maxage 3600 | Station wind chill and heat index are null most of the time. The grid value is a forecast, not a measurement. Hourly has no feels-like field. |
| Today's high and low (1, 16) | Grid | `properties.maxTemperature.values[0].value`, `properties.minTemperature.values[0].value` | degrees Celsius | Denver: max 10 valid 2026-12-04T14:00Z/PT13H, min -1.11; Atlanta: max 21.67 | about hourly | Use Grid. Forecast drops today's high once its first period is "Tonight"; Grid still held it at 4:25 PM. |
| Summary sentence (1) | Forecast | `properties.periods[0].detailedForecast` | text | Denver: "Partly sunny. High near 50, with temperatures falling to around 45 in the afternoon. East southeast wind around 5 mph." | max-age about 1,178 s (varies), s-maxage 3600, Last-Modified sent | Forecast value. |
| Next hours: time, icon, temperature (1, 2, 4) | Hourly | `properties.periods[].startTime`, `.endTime`, `.icon`, `.isDaytime`, `.temperature` | ISO time with offset; picture address; integer F (`temperatureUnit` "F") | Denver 48; Atlanta 70 | max-age about 2,126 s, s-maxage 3600; 156 periods | The first period was already over (3 to 4 PM at 4:21 PM; `generatedAt` 22:00:52 UTC). Skip periods whose `endTime` has passed. |
| Chance of rain, hours (2) | Hourly | `properties.periods[].probabilityOfPrecipitation.value` | percent | Atlanta 82 (This Afternoon, from Forecast) | as above | Can be null or 0. |
| Week: day, icon, high, low, chance of rain (1, 3) | Forecast | `properties.periods[]`: `name`, `isDaytime`, `temperature`, `icon`, `probabilityOfPrecipitation.value`, `shortForecast` | integer F; percent | Denver: "This Afternoon" 50, "Tonight" 27, icon `land/night/sct/snow,20`; Atlanta: 71, 82 percent, "Showers And Thunderstorms", icon `land/day/tsra,80` | as Forecast above | 14 periods, day and night in turn. A day's high is the `isDaytime` true period, the low is the next false one. Two-part icons occur (`land/day/snow,60/snow,80`). |
| Wind speed and direction now (1, 4) | Obs | `properties.windSpeed.value`, `properties.windDirection.value` | km per hour (`wmoUnit:km_h-1`); degrees | KDEN 31.5 km/h from 150 degrees at 22:40 UTC | as Obs | Fallback: Hourly `windSpeed` (text, "3 mph") and `windDirection` (text, "ESE"). |
| Gusts (4) | Obs first, Grid second | Obs `properties.windGust.value`; Grid `properties.windGust.values[].value` | km per hour | Obs: null at KDEN, KBJC, KATL; Grid: Denver 11.112, Atlanta 27.78 | as above | Station gust is null unless it is gusting. Hourly has no gust. |
| Wind, next hours (4) | Hourly, or Grid | Hourly `periods[].windSpeed`, `.windDirection`; Grid `properties.windSpeed.values[]`, `windDirection.values[]`, `windGust.values[]` | Hourly: text in mph and compass letters; Grid: km/h and degrees | Denver hourly "3 mph"; Forecast "5 mph" and "1 to 8 mph" | as above | Forecast and Hourly give speed as text, sometimes a range. Grid gives numbers. |
| Relative humidity (1, 5) | Obs, fallback Hourly | Obs `properties.relativeHumidity.value`; Hourly `periods[i].relativeHumidity.value` | percent (Obs is a long decimal, 61.2969) | KATL 100; Denver hourly 60 | as above | Round in the app. |
| Dew point (5) | Obs, fallback Hourly | Obs `properties.dewpoint.value`; Hourly `periods[i].dewpoint.value` | degrees Celsius (even in Hourly, where temperature is F) | Denver hourly 1.667 | as above | Convert to F in the app. |
| Pressure (1, 6) | Obs | `properties.barometricPressure.value`, else `properties.seaLevelPressure.value` | pascals | KBJC 101220 (raw report said A2989, so this is the altimeter setting); KATL 102100; KDEN barometric null in all 40 records of the day, sea level 101100 at 21:53 UTC | as Obs | Divide by 3386.39 for inches of mercury (101100 Pa = 29.85). Which field is filled depends on the station. |
| Pressure rising or falling (6) | `/stations/{id}/observations?limit=N` | `features[].properties.timestamp` with the same pressure field | pascals | KDEN sea level: 101250 (16:53 UTC), 101210, 101160, 101090, 101100, 101100 (21:53 UTC): falling over five hours, steady in the last two | max-age 300 | Compare the newest non-null value with the one about three hours earlier, same field, same station. At KDEN only the hourly records at minute 53 carry sea-level pressure. A `require_qc` parameter exists. |
| Sunset (1) | `/points/{lat},{lon}` or a library | `properties.astronomicalData.sunset` | ISO time with offset | Denver 2026-12-04T16:35:34-07:00 | cached about 10 hours in the browser, a day at the edge | Today only. Use the library from section G for other days and as fallback. |
| Places row: temperature, icon, high, low (16) | Same as rows above, per saved place | same | same | same | same | Four calls per place after the first visit (Obs, Hourly or Forecast, Grid) once grid and station are stored. |

### A3. Forecast grid or station, and how old

- From a station (measured): current temperature, condition words, current icon, wind, gust, humidity, dew point, pressure, visibility. From the forecast grid: everything about the hours and days ahead, today's high and low, feels like, chance of rain, sky cover.
- MEASURED (4:22 PM). Age: the nearest station to Denver (KBJC) had its latest record at 20:45 UTC, 2 hours 37 minutes old. KDEN had 22:40 UTC (42 minutes old), then 23:05 UTC five minutes later. KATL had 22:31 UTC. So "latest" can be minutes or hours old; always show or check `properties.timestamp`.
- MEASURED. Null in practice: `windGust` (unless gusting), `seaLevelPressure` (hourly records only), `barometricPressure` (station-dependent; never at KDEN that day), `textDescription` and `icon` (empty on some records), `heatIndex`, `windChill`, `maxTemperatureLast24Hours`, `minTemperatureLast24Hours`, the precipitation fields. Every value sits beside a `qualityControl` code.
- Suggested rule (not a measurement): take the nearest station whose record is under 90 minutes old and has the value; else the next station in the list; else the Hourly or Grid value, marked as forecast.

### A4. Raw grid layers

- MEASURED. Shape: `properties.{layer}.uom` plus `properties.{layer}.values[]` of `{validTime, value}`. `validTime` is a start time and a duration ("2026-12-04T14:00:00+00:00/PT13H"). Equal neighbours are merged, so the app must spread each value over its duration.
- MEASURED. Filled at both offices: `temperature`, `dewpoint`, `maxTemperature`, `minTemperature`, `apparentTemperature`, `windChill` (all degrees Celsius), `relativeHumidity`, `skyCover`, `probabilityOfPrecipitation` (percent), `windDirection` (degrees), `windSpeed`, `windGust` (km per hour), `quantitativePrecipitation`, `snowfallAmount`, `iceAccumulation` (mm), `weather` (coverage, weather, intensity), `hazards`, `probabilityOfThunder`, `mixingHeight`, the transport wind pair. `heatIndex` was present with null values.
- MEASURED. Office-dependent: Atlanta (FFC) also had `wetBulbGlobeTemperature`, `ceilingHeight`, `pressure` (values like 29.22, unit null), twenty-foot wind, dispersion. Denver (BOU) had `snowLevel` and an empty `pressure`. Empty at both: `visibility`, `lightningActivityLevel`, the wave layers, the `potentialOf...` layers.
- MEASURED. Samples: Denver `skyCover` 57, Atlanta 93; Atlanta chance of precipitation 96. Chance of precipitation was in 6-hour blocks at BOU (22 values) and hourly at first at FFC.
- UNKNOWN. What the grid `pressure` layer means (no unit; 29.22 looks like inches of mercury). Do not use it. The NWS grid documentation would settle it.

### A5. Headers, CORS, rate limit, User-Agent

- MEASURED. `access-control-allow-origin: *` on every address above. The preflight (OPTIONS) reply allows the headers "API-Key, User-Agent", method GET, and is cached 86,400 s.
- MEASURED. Cache headers. /points: `cache-control: public, max-age=37780, s-maxage=86400`, an Expires header, no ETag, no Last-Modified. Forecast: max-age about 1,178 (it varies call to call), s-maxage 3600, Last-Modified. Hourly: max-age about 2,126, s-maxage 3600, Last-Modified; a call with If-Modified-Since returned 304. Stations list: max-age about 32,908, s-maxage 86400. Latest observation: max-age 162 to 213, s-maxage 300, Last-Modified. Observation history: max-age 300. Alerts: max-age 5, ETag.
- MEASURED. No User-Agent at all: HTTP 403. A Safari browser User-Agent: 200. So a browser needs nothing special.
- MEASURED. The OpenAPI file is at https://api.weather.gov/openapi.json (123 KB, version 3.12.2).
- STATED, https://www.weather.gov/documentation/services-web-api : "The rate limit is not public information, but allows a generous amount for typical use." When exceeded the request fails and can be retried "typically within 5 seconds". "Proxies are more likely to reach the limit, whereas requests directly from clients are not likely." "A User Agent is required to identify your application." "This will be replaced with an API key in the future." The grid for a point "may occasionally change", so check /points again from time to time. The /alerts address holds the past seven days; the official alert archive is at NCEI.
- STATED, https://weather-gov.github.io/api/general-faqs : cache the /points answer; "Please don't use cache busting techniques"; unknown query parameters return 400.
- What follows for the build: call from the browser, not through one shared relay (a relay pools everyone under one limit). Do not add random query strings. Plan for the day a key is required (UNKNOWN when; the NWS page gives no date).

### A6. When a source is down (suggestions, not measurements)

| Source | What the app could show |
|---|---|
| Latest observation missing, old or with nulls | The next station in the list; then the Hourly or Grid value for the current hour, marked "forecast" |
| Forecast, Hourly or Grid fails (NWS returns 500 or 503 at times) | The last good reply kept on the device, with its time; retry after a few seconds, as the NWS page advises |
| /points fails for a new place | Search still works from the baked places file; show the place with "no forecast yet" and retry |
| Icon field missing | Map the `shortForecast` words to a form; else a plain cloud |
| Alerts fail | Show no warning and a small "warnings unavailable" note; never show a stale warning as active past its end time |
| Job output late (map fields, 3D storm) | Keep playing the last set, show its own time; rain falls back to the IEM tiles, cloud to GIBS |
| GIBS frame not ready | Step back 10 minutes at a time, up to an hour |
| SWPC or NHC copy missing | Hide the northern lights or tropical form; sun and moon come from the library and never fail |


## B. NWS icon codes

- MEASURED. https://api.weather.gov/icons returned 2,635 bytes, 34 codes, `cache-control` max-age 1,454,138, CORS open. The full list as delivered:

| Code | Description as delivered |
|---|---|
| `skc` | Fair/clear |
| `few` | A few clouds |
| `sct` | Partly cloudy |
| `bkn` | Mostly cloudy |
| `ovc` | Overcast |
| `wind_skc` | Fair/clear and windy |
| `wind_few` | A few clouds and windy |
| `wind_sct` | Partly cloudy and windy |
| `wind_bkn` | Mostly cloudy and windy |
| `wind_ovc` | Overcast and windy |
| `snow` | Snow |
| `rain_snow` | Rain/snow |
| `rain_sleet` | Rain/sleet |
| `snow_sleet` | Snow/sleet |
| `fzra` | Freezing rain |
| `rain_fzra` | Rain/freezing rain |
| `snow_fzra` | Freezing rain/snow |
| `sleet` | Sleet |
| `rain` | Rain |
| `rain_showers` | Rain showers (high cloud cover) |
| `rain_showers_hi` | Rain showers (low cloud cover) |
| `tsra` | Thunderstorm (high cloud cover) |
| `tsra_sct` | Thunderstorm (medium cloud cover) |
| `tsra_hi` | Thunderstorm (low cloud cover) |
| `tornado` | Tornado |
| `hurricane` | Hurricane conditions |
| `tropical_storm` | Tropical storm conditions |
| `dust` | Dust |
| `smoke` | Smoke |
| `haze` | Haze |
| `hot` | Hot |
| `cold` | Cold |
| `blizzard` | Blizzard |
| `fog` | Fog/mist |

- MEASURED. Day and night: the list has no separate night codes. Day or night is a part of the address, and every code can appear under either: `https://api.weather.gov/icons/{set}/{timeOfDay}/{first}[/{second}]?size=small` (or `medium`). `set` was always "land"; `timeOfDay` is "day" or "night"; each part is `code` or `code,percent`. So the full set is 34 codes times 2 = 68 variants, and the app picks day or night from the address or from `isDaytime`.
- MEASURED. Seen today: `land/day/bkn`, `land/night/sct/snow,20`, `land/day/tsra,80`, `land/day/snow,60/snow,80`, `land/day/wind_ovc` (in an observation). A night address with two parts returned a 200 PNG of 8,986 bytes.
- MEASURED in the OpenAPI file: "Icon services in API are deprecated." So read the code out of the `icon` address and draw the app's own form; do not load the NWS pictures. If the `icon` field ever goes away, fall back to mapping `shortForecast` words or the Grid `weather` layer (UNKNOWN whether or when it will be removed).
- Not in the list: rainbow, northern lights, moon phase, "showers with sun" as such (`rain_showers_hi` by day is the nearest). These forms must come from the app's own rules (section G for aurora and moon).

## C. Map layers (lower 48, "now" plus the next 24 hours hourly)

### C1. Result in one table

| Layer | Now: best source | Forecast steps: best source | Browser direct? |
|---|---|---|---|
| Rain | MRMS radar mosaic, as IEM tiles or NCEP WMS | HRRR reflectivity: IEM `hrrr::REFD` tiles (pictures, reach 18 h), or HRRR repacked by the job (values, reach 48 h) | Yes for pictures. A job is needed for values and for hours 19 to 24. |
| Temperature | RTMA analysis (hourly) or HRRR hour 0, repacked by the job | HRRR 2 m temperature, repacked | No. Job. |
| Wind | RTMA or HRRR hour 0, repacked | HRRR 10 m wind (two components) and gust, repacked | No. Job. |
| Cloud | GOES GeoColor on NASA GIBS (picture, 47 to 57 minutes behind) | HRRR total cloud cover, repacked | Now: yes, as a picture. Forecast: job. |

MEASURED conclusion: I found no keyless image service with a time dimension and CORS that gives forecast temperature, wind or cloud for the lower 48. The services checked and why each fails are in C4.

### C2. Rain

- MEASURED. NCEP GeoServer WMS https://opengeo.ncep.noaa.gov/geoserver/conus/ows : layers `conus_bref_qcd`, `conus_cref_qcd`, `conus_neet_v18`, `conus_pcpn_typ`, with a time dimension, CORS open.
- MEASURED. IEM tiles, CORS open: `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/{layer}/{z}/{x}/{y}.png`. Layers: `nexrad-n0q`, `q2-hsr`, `ridge::USCOMP-N0Q-YYYYMMDDHHMI` (radar mosaic at a given time), `mrms::a2m-YYYYMMDDHHMI` (rain rate), `mrms::lcref-YYYYMMDDHHMI` (composite reflectivity).
- STATED, https://mesonet.agron.iastate.edu/ogc/ : `/cache/tile.py` is cached 5 minutes; `/c/tile.py` is cached 14 days and is meant for names with a time in them; rain-rate tiles exist every 2 minutes since early 2015.
- MEASURED. Rain forecast, browser direct: IEM `hrrr::REFD-FXXXX-0` (XXXX = forecast minute). F0360 and F1080 returned 200 PNG with CORS open. `hrrr::REFP-...` adds rain or snow type. These are coloured pictures, not values, and stop at 18 hours.
- MEASURED. MRMS has no usable forecast product today: the `ANC` folder's final-forecast folder held no files.
- MEASURED. Raw MRMS on AWS (https://noaa-mrms-pds.s3.amazonaws.com/): grid 7000 by 3500 cells at 0.01 degree, latitude 54.995 down to 20.005, longitude 230.005 to 299.995, every 2 minutes, posted about 1 minute after the time in the name. One file: rain rate about 850 KB, composite reflectivity about 2.1 MB, one-hour rain total about 877 KB (all gzip). One 3 km level repacked for the whole country as an 8-bit PNG: 1.03 MB.

### C3. HRRR, the job's main input

- MEASURED. AWS: `https://noaa-hrrr-bdp-pds.s3.amazonaws.com/hrrr.YYYYMMDD/conus/hrrr.tHHz.wrfsfcfFF.grib2`, with a `.idx` file beside each that lists byte ranges per field, so the job can fetch single fields. Grid 1799 by 1059, Lambert, 3 km. The bucket starts at `hrrr.20140730`.
- MEASURED. Reach: the 18 UTC run had hours 00 to 48 (49 files, 8.19 GB in all, 144 to 176 MB each). The 21 UTC run had hours 00 to 18 (19 files). So 00, 06, 12, 18 UTC runs reach 48 hours; the others reach 18.
- MEASURED. Timing: 21 UTC run, hour 00 posted 21:51 UTC, hour 18 posted 22:27 UTC. 18 UTC run, hour 48 posted 19:46 UTC.
- What follows: an 18-hour run is complete about 1.5 hours after its start, so it covers at most about 16.5 hours ahead. Only the four long runs always cover "now plus 24 hours": a long run is complete 1 hour 46 minutes after its start and is used until the next one lands about 7 hours 50 minutes after its start, so the job needs forecast hours 2 to 32. Four forecast jobs a day are enough.
- MEASURED. Size of single fields in one step (hour 06, as delivered): composite reflectivity 0.72 to 0.74 MB, rain rate 0.10 MB, 2 m temperature 1.16 MB, 2 m dew point 1.15 MB, 10 m wind east-west part 2.14 MB, north-south part 2.38 MB, gust 1.26 to 1.32 MB, total cloud cover 0.77 MB, echo top 0.29 MB, liquid in the column 0.37 MB, sea-level pressure 0.60 MB, one-hour rain total 0.57 MB. Rain, temperature, wind, gust and cloud together: about 8.4 MB per step, about 210 MB for 25 steps.
- MEASURED. Size after packing one step (hour 06 of one December run) as 8-bit PNG, and as lossless WebP:

| Field | Full grid 1799 x 1059 | Half grid 900 x 530 |
|---|---|---|
| 2 m temperature | 439 KB PNG, 376 KB WebP | 141 KB PNG, 122 KB WebP |
| Composite reflectivity | 401 KB PNG, 342 KB WebP | 131 KB PNG |
| Total cloud cover | 637 KB PNG, 568 KB WebP | 201 KB PNG |
| Wind, both parts plus gust in the three colour channels | 1.81 MB PNG, 1.51 MB WebP | 588 KB PNG, 494 KB WebP |
| Rain rate | 77 KB PNG | not measured |

- ESTIMATE (from that one winter step). At half grid, one step of all four layers is about 0.13 + 0.14 + 0.59 + 0.20 = about 1.06 MB; 25 hourly steps are about 26 MB in all (rain about 3.3 MB, temperature 3.5 MB, wind 14.7 MB, cloud 5 MB). The app should load only the layer on screen. A summer afternoon with many storms will make rain and cloud larger; not measured.
- UNKNOWN. The value step I used for the 8-bit packing is not in my notes; assume about half a unit (0.5 degree, 0.5 dBZ). A finer step makes larger files.
- MEASURED. NOMADS can cut a field on the server: `https://nomads.ncep.noaa.gov/cgi-bin/filter_hrrr_2d.pl?dir=/hrrr.YYYYMMDD/conus&file=hrrr.t21z.wrfsfcf06.grib2&var_TMP=on&lev_2_m_above_ground=on` returned 200 and 1.18 MB of GRIB, with no CORS header. It is a second road for the job, not for the browser.
- MEASURED (4:31 PM). HRRR also has 15-minute files (`hrrr.t21z.wrfsubhf01.grib2`, 221 MB; hour 00 is 57 MB). Not needed for hourly steps.
- UNKNOWN, to check at build time: HRRR 10 m wind parts are along the model grid, not true east and north, so they need turning before use. The HRRR documentation or a test against a station would settle it.

### C4. Other candidates checked

- NBM, MEASURED. `https://noaa-nbm-grib2-pds.s3.amazonaws.com/blend.YYYYMMDD/HH/core/blend.tHHz.core.fFFF.co.grib2` with `.idx`. Hourly runs; the 19 UTC run had every hour from 001 to 264; one lower-48 step is 172 MB; posted about 1 hour 36 minutes after run time. Fields include temperature, feels like, dew point, humidity, cloud, wind speed and direction, rain total, thunder, precipitation type. It is the nearest thing to the official forecast as a field, but heavier to read than HRRR.
- NDFD on AWS, MEASURED. https://noaa-ndfd-pds.s3.amazonaws.com/opnl/AR.conus/VP.001-003/ : one file per element holding all steps of days 1 to 3: temperature 49.9 MB, wind speed 58.5 MB, wind direction 32.7 MB, gust 58.8 MB, sky 30.5 MB, feels like 53.5 MB, dew point 47.3 MB, humidity 36.5 MB, 12-hour chance of rain 2.9 MB, rain amount 6.1 MB, high 4.2 MB, low 3.0 MB, weather 16.5 MB. Last changed 23:19 UTC. Sizes are from the listing; not downloaded.
- NDFD WMS, MEASURED. https://digital.weather.gov/ndfd.conus/wms : GetCapabilities returned 200 (580 KB, WMS 1.1.1). Layers `ndfd.conus.t`, `apparentt`, `td`, `rh`, `sky`, `windspd`, `winddir`, `windgust`, `pop12`, `qpf`, `wx`, `maxt`, `mint` and more, with a valid-time dimension named `vtit`, hourly for about two days and then 6-hourly to day 7. Its own text says "Day 1-3 forecasts are updated every 30 minutes. Day 4-7 forecasts are updated every 6 hours."
- NDFD WMS, MEASURED (4:30 PM). A GetMap call worked: `https://digital.weather.gov/ndfd.conus/?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=ndfd.conus.t&STYLES=&SRS=EPSG:3857&BBOX=-13914936,2753408,-7347086,6446275&WIDTH=640&HEIGHT=360&FORMAT=image/png&TRANSPARENT=TRUE&VTIT=2026-12-05T06:00` returned a 200 PNG of 85,274 bytes, `cache-control: max-age=300`, and no `access-control-allow-origin` header. (An earlier try with EPSG:4326 returned 400.) So it can be shown as a plain picture, but a browser may not read its pixels or load it into WebGL, and it is coloured, not values. Not usable for a relief map drawn in 3D.
- NWS map services, MEASURED. https://mapservices.weather.noaa.gov/raster/rest/services/NDFD/NDFD_temp/MapServer reported a time extent of August 22 to 28, 2025 (stale), in 3-hour steps. Not usable.
- nowCOAST, MEASURED. https://nowcoast.noaa.gov/geoserver/ows lists 64 layers: radar mosaics, GOES pictures, lightning density, tropical cyclone layers, watches and warnings. No forecast temperature, wind or sky layers.
- RTMA (present), MEASURED. `https://noaa-rtma-pds.s3.amazonaws.com/rtma2p5.YYYYMMDD/rtma2p5.tHHz.2dvaranl_ndfd.grb2_wexp`, hourly, 83.8 MB (the 22 UTC file was posted 22:44 UTC), 13 fields (height, pressure, 2 m temperature, dew point, both wind parts, humidity, wind direction, wind speed, gust, visibility, ceiling, cloud cover), each 5.6 to 8.4 MB, with a 662-byte index. Grid 2345 by 1597, Lambert, 2.54 km. Temperature repacked as 8-bit PNG: 816 KB full, 250 KB half. A rapid version every 15 minutes exists (`rtma2p5_ru.YYYYMMDD/rtma2p5_ru.tHHMMz.2dvaranl_ndfd.grb2`), posted 19 to 22 minutes later.
- URMA, MEASURED. https://noaa-urma-pds.s3.amazonaws.com/ : the first files listed for the day were rain totals only, about 0.9 MB each, posted about 21 hours late. Not useful for "now".
- GOES GeoColor on GIBS (cloud now), MEASURED. `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_GeoColor/default/{ISO time}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`, CORS open. At 23:27 UTC the newest frame was 22:40 UTC; 22:50, 23:00 and 23:10 returned 404. So it runs 47 to 57 minutes behind, and the app must step back in 10-minute stages until a tile answers.
- Simplest "now" for temperature and wind: use the newest HRRR hour that matches the clock from the same packed set, and skip RTMA. RTMA is closer to the truth; HRRR keeps one job and one grid. Planner's choice.

### C5. Values at the ten named cities

Recommendation: sample the packed field in the job and publish one small JSON of city values per step.
- The numbers then match the colours under them, at every step of the time bar.
- It costs no extra NWS calls. The point forecast would need about ten call chains, and hourly values for 24 steps would come from a different model than the field.
- The cost: the map's city value can differ a little from the same city's Now screen, which uses a station or the NWS forecast. Say so in the plan, or use the point forecast for "now" only.

## D. The storm in 3D, the warning, lightning

### D1. What MRMS offers

- MEASURED. https://noaa-mrms-pds.s3.amazonaws.com/ top folders: `ALASKA/`, `ANC/`, `CARIB/`, `CONUS/`, `CONUS_5KM/`, `ConvectProb/`, `GUAM/`, `HAWAII/`, `ProbSevere/`, `unsupported/`.
- MEASURED. `CONUS/` has about 230 product folders. For a storm's shape: `MergedReflectivityQC_{level}` at 33 heights (00.50, 00.75, 01.00, 01.25, 01.50, 01.75, 02.00, 02.25, 02.50, 02.75, 03.00, 03.50, 04.00, 04.50, 05.00, 05.50, 06.00, 06.50, 07.00, 07.50, 08.00, 08.50, 09.00, 10.00, 11.00 and on in 1 km steps to 19.00 km), `MergedReflectivityQCComposite_00.50`, `EchoTop_18_00.50`, `EchoTop_30_00.50`, `EchoTop_50_00.50`, `EchoTop_60_00.50`, `VIL_00.50`, `VII_00.50`, `VIL_Density`, `MESH_00.50` (hail size, plus 30, 60, 120 minute maxima), `POSH`, `SHI`, heights of 50 and 60 dBZ above freezing, reflectivity at 0, -10 and -20 C, `MergedAzShear`, `RotationTrack...`, `PrecipRate_00.00`, `PrecipFlag`, `SeamlessHSR`, lightning probability for the next 30 and 60 minutes, lightning strike density, and dual-polarisation fields by level.
- MEASURED. Storm motion: there is no storm-motion grid in `CONUS/`. Motion is in the ProbSevere JSON (below) and in the warning text.
- MEASURED. File pattern: `CONUS/{Product}_{level}/YYYYMMDD/MRMS_{Product}_{level}_YYYYMMDD-HHMMSS.grib2.gz`. A new set every 2 minutes (seconds vary: ...231641, 231839, 232037), posted about 1 minute later. Date folders start at 20201014.
- MEASURED. Size of one file (gzip, December 4): reflectivity at 0.5 km 283 KB, 1 km 669 KB, 2 km 1.14 MB, 3 km 1.51 MB, 4 km 1.73 MB, 6 km 1.61 MB, 8 km 948 KB, 10 km 261 KB, 14 km 94 KB, 19 km 58 KB. Echo top 18 dBZ 1.07 MB; echo top 50 dBZ 39 KB; liquid in the column 554 to 658 KB; hail size 35 KB; composite 2.1 MB.
- ESTIMATE. All 33 levels for one time: about 28 MB (filled in between the ten measured levels). The 0.5 km level on June 19, 2026 was 398 KB against 283 KB today, so allow about 40 MB in summer.
- STATED, https://www.nssl.noaa.gov/projects/mrms/operational/tables.php : the 3D mosaic has 33 levels from 500 to 19,000 m, one file per level, 2-minute updates. Reflectivity is in dBZ with -99 for missing and -999 for no coverage. Echo tops are in km above sea level, liquid in kg per square metre, hail size in mm, rain rate in mm per hour; these use -1 for missing and -3 for no coverage. Rotation tracks update every 2 minutes (30 and 60 minute) or 30 minutes (longer). The page says nothing about storm motion.
- STATED, https://registry.opendata.aws/noaa-mrms-pds/ : "Data is delivered in real time with a 2-minute update cycle." Licence: NOAA data in this programme "are open to the public and can be used as desired"; attribution is requested when unaltered data are used; no implied NOAA endorsement; altered data may not be passed off as original.

### D2. What the job must do, and the size of the block

- MEASURED cut. A box about 300 km wide (270 by 320 cells) around a storm near Columbus, Georgia (32.38, -84.95) at 22:46 UTC: one level as an 8-bit PNG was 9.4 KB (3 km), 10.1 KB (6 km), 7.6 KB (10 km) at the full 1 km cell; about 3 KB at 2 km cells; 1.3 to 1.7 KB at 3 km cells. In the box: strongest echo 52 dBZ, 18 dBZ top 14.6 km, liquid 13.6, hail size 3.7 mm.
- ESTIMATE. 33 levels: about 0.3 MB at 1 km cells for this winter storm, perhaps up to 1 MB for a large summer storm; about 0.1 MB at 2 km cells. The box is small in every case; the cost is the 28 to 40 MB the job must download to make it.
- Job steps:
  1. Read active warnings; take the polygon of the chosen warning and its centre.
  2. Download the 33 level files for the newest time (33 requests).
  3. Unzip and decode (GRIB2 with PNG packing; the eccodes library read it here).
  4. Cut the same box from each level; set "missing" and "no coverage" to zero.
  5. Stack the 33 slices into one image sheet, with a small JSON: box corners, cell size, the 33 heights in metres, the time, the value scale.
  6. Also cut echo top, hail size and liquid for the same box if the screen uses them.
  7. Publish. Repeat every few minutes while the warning is active; do nothing when no warning is chosen.
- Levels are not evenly spaced (250 m low down, 1 km high up); the app must place slices by their true heights. Heights are above sea level, which suits a relief map.

### D3. ProbSevere (storm objects with motion)

- MEASURED. `https://noaa-mrms-pds.s3.amazonaws.com/ProbSevere/YYYYMMDD/MRMS_PROBSEVERE_YYYYMMDD_HHMMSS.json`, 163 to 512 KB, every 2 minutes, folders from 20201014. GeoJSON: each feature is one storm outline with `properties` such as `MOTION_EAST` and `MOTION_SOUTH` (metres per second; sample 5.3 and -6), `MESH` (inches), `EchoTop_50`, `VIL`, `COMPREF`, `FLASH_RATE`, `MLAT`, `MLON`, `SIZE`, `ProbSevere`, `ProbHail`, `ProbWind`, `ProbTor`, `ID`.
- MEASURED (4:39 PM). The bucket answers with `access-control-allow-origin: *`, so a browser could read the JSON directly. It is up to 0.5 MB every 2 minutes and the seconds in the file name vary (a guessed name returned 404), so the job should list the folder, take the newest file and trim it to the one storm.

### D4. The warning

- MEASURED (4:21 PM). No Severe Thunderstorm Warning or Tornado Warning was active: `https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning` returned an empty `features` list. `https://api.weather.gov/alerts/active?point=33.749,-84.388` also works (empty for Atlanta).
- MEASURED. Real samples came from the seven-day history: `https://api.weather.gov/alerts?event=Severe%20Thunderstorm%20Warning&message_type=alert&limit=25` (25 warnings; `cache-control` max-age 5, ETag, CORS open).

| What | JSON path | Sample |
|---|---|---|
| Polygon | `features[].geometry.type`, `.coordinates` | "Polygon" in all 25; `[[[lon, lat], ...]]` |
| What it is | `features[].properties.event` | "Severe Thunderstorm Warning" |
| Headline | `properties.headline` | "Severe Thunderstorm Warning issued December 3 at 10:18PM CST until December 3 at 11:00PM CST by NWS Jackson MS" |
| Full text | `properties.description` | "... At 1018 PM CST, severe thunderstorms were located along a line ... moving northeast at 50 mph. HAZARD...70 mph wind gusts. SOURCE...Radar indicated ..." |
| What to do | `properties.instruction` | text |
| Times | `properties.onset`, `.ends`, `.expires`, `.sent`, `.effective` | ISO times with offset; `parameters.eventEndingTime[0]` also exists |
| Kind of message | `properties.messageType` | "Alert", "Update", "Cancel" |
| Grades | `properties.severity`, `.certainty`, `.urgency` | text |
| Where, who | `properties.areaDesc`, `.senderName` | "NWS Jackson MS" |
| Motion | `properties.parameters.eventMotionDescription[0]` | "2026-12-04T20:53:00-00:00...storm...244DEG...15KT...30.18,-83.13" |
| Top gust | `properties.parameters.maxWindGust[0]` | "60 MPH" in 22 of 25, "70 MPH" in 1, absent in 2 |
| Largest hail | `properties.parameters.maxHailSize[0]` | "0.00" in 12, "Up to .75" in 7, "1.00" in 3, absent in 3 |
| How known | `parameters.windThreat[0]`, `.hailThreat[0]` | "RADAR INDICATED" in 23, absent in 2 |
| Tornado note | `parameters.tornadoDetection[0]` | "POSSIBLE" in 6 of 25 |
| Damage grade | `parameters.thunderstormDamageThreat[0]` | "CONSIDERABLE" in 1 of 25 |
| Tracking code | `parameters.VTEC[0]`, `parameters.NWSheadline[0]` | text |

- MEASURED. Motion: the degrees are the direction the storm comes from (244 degrees with text "moving northeast"), speed in knots (15 KT beside text "at 20 mph"; the two round differently), then the storm's position. The app must turn it around and convert.
- MEASURED. Hail is text, not a number: "0.00", "Up to .75", "1.00" (inches). Parse with care; show nothing when absent or zero.
- MEASURED. Later messages for the same warning arrive as separate "Update" and "Cancel" items (a Cancel sample said the warning "has been cancelled"). The app must keep only the newest message per warning, matching on the VTEC code or `properties.references`.
- UNKNOWN. Whether `ends` is ever null on these two warning types (not counted across the 25). Use `ends`, else `eventEndingTime`, else `expires`.
- UNKNOWN. The Tornado Warning parameter set was not sampled live. The OpenAPI file and one tornado warning from the seven-day history would settle it.

### D5. Lightning (GOES GLM)

- MEASURED. `https://noaa-goes19.s3.amazonaws.com/GLM-L2-LCFA/YYYY/DDD/HH/`: one NetCDF file every 20 seconds, about 270 to 290 KB each. Decoded one file (December 4, 23:00:00 to 23:00:20 UTC, 282,079 bytes): 189 flashes, 4,971 groups, 13,294 events. Fields include `flash_lat`, `flash_lon`, `flash_energy` (joules), `flash_area`, `flash_time_offset_of_first_event`, and the same for groups and events. It is a list of points, whole hemisphere, not a picture.
- MEASURED. The bucket has no gridded lightning product (only `GLM-L2-LCFA`). nowCOAST has a lightning density WMS layer (`lightning_detection:ldn_lightning_strike_density`) at https://nowcoast.noaa.gov/geoserver/ows .
- What follows: a browser cannot use the files as they are (NetCDF, 180 files an hour). For the storm screen the job would read the last 5 to 10 minutes (15 to 30 files, 4 to 9 MB), keep the flashes inside the box, and add them to the block's JSON as a short list of points and times. The ProbSevere JSON already has a flash rate per storm, which is enough for a number.

## E. Where the job and its output can live for free

### E1. GitHub Actions (STATED)

- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows : "The shortest interval you can run scheduled workflows is once every 5 minutes." Schedules "can be delayed during periods of high loads"; "High load times include the start of every hour"; under high load "some queued jobs may be dropped". "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days." Schedules run only from the default branch.
- https://docs.github.com/en/billing/concepts/product-billing/github-actions : standard runners are free in public repositories. Private repositories get an included amount per month: GitHub Free 12 dollars, Pro 18 dollars, Team 18 dollars. Linux 2-core is 0.006 dollars a minute, 1-core 0.002, arm 2-core 0.005. Artifact storage 500 MB on Free, 1 GB on Pro. Without a payment method, use is blocked when the included amount is used up.
- Arithmetic on those figures: 12 dollars at 0.006 is 2,000 Linux minutes. An hourly job of 2 minutes is about 1,440 minutes (8.64 dollars): inside. A job every 15 minutes at 1.5 minutes is about 4,320 minutes (25.92 dollars): over. So a private repository cannot carry the storm job for free; a public one can.

### E2. GitHub Pages, raw files, large files (STATED and MEASURED)

- STATED, https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits : source repository recommended at most 1 GB; published site at most 1 GB; soft limit 100 GB of traffic a month; deployments time out after 10 minutes; soft limit of 10 builds an hour, which does not apply when publishing from a custom Actions workflow; rate limits (429) are possible; not meant for running a business or a commercial service. Pages from a private repository needs a paid GitHub plan.
- STATED, https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github : a warning above 50 MiB per file, a block above 100 MiB; repositories "ideally less than 1 GB, and less than 5 GB is strongly recommended".
- MEASURED headers on public files: `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/README.md` gave `cache-control: max-age=300`, an ETag, `access-control-allow-origin: *`. A Pages site (`https://nasa-gibs.github.io/gibs-api-docs/`) gave max-age 600, ETag, Last-Modified, CORS open. jsDelivr over GitHub (`https://cdn.jsdelivr.net/gh/...`) gave max-age 604,800, CORS open (too slow to refresh for live data).
- Raw and Pages addresses of a private repository on the Free plan are not open to the public, so the app cannot read from the app's own repository after it goes private.

### E3. Vercel on Pro (STATED)

- Cron, https://vercel.com/docs/cron-jobs/usage-and-pricing : Pro allows 100 cron jobs per project, as often as once a minute. "Cron jobs are included in all plans"; each run calls a Function and is billed as one.
- Functions, https://vercel.com/docs/functions/limitations : Pro default run time 300 s, maximum 800 s; memory 2 GB and 1 CPU by default, up to 4 GB and 2 CPUs; response body 4.5 MB. https://vercel.com/docs/functions/usage-and-pricing : charged on use, 0.60 dollars per million calls; CPU and memory "Costs vary by region", set against the monthly credit.
- Plan, https://vercel.com/pricing : Pro is 20 dollars a month with 20 dollars of included use.
- Blob, https://vercel.com/docs/vercel-blob/usage-and-pricing : storage 0.023 dollars per GB a month, simple operations 0.40 dollars per million, advanced operations 5.00 dollars per million, transfer 0.05 dollars per GB. Uploads and listings are advanced operations; a cache miss on a read is a simple operation; browsing the store in the dashboard counts as advanced operations. (The pricing page shows slightly different "from" figures: 0.35 and 4.50 dollars per million.)
- Spend, https://vercel.com/docs/spend-management : a budget sends notices at 50, 75 and 100 percent. "Setting a budget does not stop usage on its own"; the owner must switch on "Pause production deployments". Checks run every few minutes.
- UNKNOWN. Blob's default cache time and CORS header (not on the pricing page; one test upload would settle it, which needs the owner's account). Whether a GRIB decoder runs inside a Vercel Function within 800 s and 4 GB for 210 MB of input (a trial would settle it).

### E4. Recommendation: one arrangement

A separate public repository that holds only the job and its output, run by GitHub Actions on a schedule, publishing to GitHub Pages from the workflow. The app reads the Pages address.
- It stays public after the app's own repository goes private, so Actions minutes stay free and Pages stays readable. It holds no app code, only the conversion script and public NOAA data.
- Publish through the Pages deploy step (an uploaded bundle, no commits), so the repository's history does not grow by 26 MB a run. Each run must rebuild the whole bundle or copy forward the files it did not change.
- Add one tiny commit a week from the workflow (a date in a text file), so the 60-day rule never switches the schedule off. UNKNOWN whether a Pages deploy alone counts as "repository activity"; the weekly commit makes the question moot.
- Schedules: forecast job four times a day, set for about 2 hours after 00, 06, 12, 18 UTC and not on minute 0; "now" job hourly at an odd minute (17, say); storm job every 5 minutes, exiting at once when no warning is chosen.
- Cost at rest: 0 dollars on GitHub. Nothing new on Vercel; the app itself stays on the existing Pro plan.
- Weak points: schedule delays and dropped runs at busy times (the app must show the data's own time and cope with a missed step); Pages' 10-minute cache; the 1 GB site limit (the bundle is tens of MB); the "not for commercial service" line if the app is ever sold.
- Fallback if GitHub proves too loose: the same script from Vercel Cron writing to Vercel Blob, with a spend budget and "Pause production deployments" switched on. That costs against the 20-dollar credit and is not free past it.

## F. The film day (Thursday, June 18, 2026, 7:42 PM MDT = 2026-06-19 01:42 UTC)

### F1. Archives, one listing each for the film day

| Source | Address checked | What came back (MEASURED) | How far back |
|---|---|---|---|
| MRMS on AWS | `https://noaa-mrms-pds.s3.amazonaws.com/CONUS/MergedReflectivityQC_00.50/20260619/` | `MRMS_MergedReflectivityQC_00.50_20260619-014239.grib2.gz`, 397,977 bytes. ProbSevere JSON exists for 01:40 to 01:48 UTC (505 to 529 KB). | Date folders from 20201014 |
| HRRR on AWS | `https://noaa-hrrr-bdp-pds.s3.amazonaws.com/hrrr.20260619/conus/` | `hrrr.t01z.wrfsfcf00.grib2`, 143.6 MB, and the rest of the run | From `hrrr.20140730` |
| NBM on AWS | `https://noaa-nbm-grib2-pds.s3.amazonaws.com/blend.20260619/01/core/` | `blend.t01z.core.f001.co.grib2`, 164.7 MB | not checked |
| NDFD on AWS | `https://noaa-ndfd-pds.s3.amazonaws.com/wmo/temp/2026/06/19/` | hourly files, for example `YEAZ88_KWBN_202606190147`, 654,445 bytes | Year folders 2020 to 2026 |
| GOES-19 on AWS | `https://noaa-goes19.s3.amazonaws.com/ABI-L2-MCMIPC/2026/170/01/` | 12 files, every 5 minutes, 42 to 46 MB each (one starts 01:41:19 UTC) | Year folders 2024 to 2026 |
| GOES lightning | `https://noaa-goes19.s3.amazonaws.com/GLM-L2-LCFA/2026/170/01/` | `OR_GLM-L2-LCFA_G19_s20261700142000_e20261700142200_c20261700142223.nc`, 584,060 bytes | same bucket |
| NASA GIBS | the GeoColor tile address in C4 with time 2026-06-19T01:40:00Z | 404. GIBS GeoColor is a rolling window, not an archive. | none |
| IEM radar mosaic | `https://mesonet.agron.iastate.edu/archive/data/2026/06/19/GIS/uscomp/` | `n0q_202606190140.png` (2 MB) with a `.wld` file; 288 a day | not checked |
| IEM tiles for a past time | `.../tile.py/1.0.0/ridge::USCOMP-N0Q-202606190140/...` and `.../mrms::lcref-202606190142/5/6/12.png` | 200 PNG both (the second 5,644 bytes), CORS open | rain-rate tiles since early 2015 (STATED) |
| IEM MRMS copy | `https://mtarchive.geol.iastate.edu/2026/06/19/mrms/ncep/` | folders for hail size, rain rate, ProbSevere, SeamlessHSR, rain totals and more | not checked |
| IEM observations | `https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=DEN&...` | CSV, one row per report. Returns 429 if two calls overlap; a later retry works. | decades |
| IEM warnings | `https://mesonet.agron.iastate.edu/geojson/sbw.geojson?ts=...`, `https://mesonet.agron.iastate.edu/json/vtec_events.py?wfo=FFC&year=2026&phenomena=SV&significance=W`, `https://mesonet.agron.iastate.edu/json/vtec_event.py?wfo=FFC&year=2026&phenomena=SV&significance=W&etn=124` | polygons in effect at a time; a year's list per office; one warning's text and polygon | 2024 to 2026 lists all answered |
| Forecast as issued (text) | `https://mesonet.agron.iastate.edu/cgi-bin/afos/retrieve.py?pil=PFMBOU&sdate=2026-06-18&edate=2026-06-19&limit=2&fmt=text` | The Point Forecast Matrices issued 12:46 PM MDT June 18, 2026, with a Denver block (39.73N 104.96W): temperature 88 at 6 PM and 80 at 9 PM, few clouds, 12-hour chance of rain 0, low 59, next high 89 | not checked |

- MEASURED and STATED together: the api.weather.gov JSON as issued is not archived (the NWS page says only that alerts are archived at NCEI). A past evening can be rebuilt in the live shapes from: IEM observation rows (turned into the observation JSON shape), the PFM text or the NBM or NDFD fields for the forecast as issued, IEM warning polygons and text (turned into the alert JSON shape), MRMS and HRRR files run through the very same job.
- The simplest recording method for a future film day is different: run the live app's calls on the chosen evening and save every reply. That only works going forward.

### F2. What really happened on June 18, 2026

- MEASURED (IEM observation rows). Denver International: 6:53 PM MDT 84 F; 7:07 PM 83 F; 7:53 PM 80 F, dew point 39 F, a few clouds at 22,000 ft, wind from 140 degrees at 12 knots, no rain.
- MEASURED (4:30 PM). Other Denver-area stations from 6:45 to 8:58 PM MDT: Rocky Mountain Metro (BJC) clear, 86 down to 77 F; Centennial (APA) few clouds, 82 to 75 F; Buckley (BKF) few clouds, 85 to 75 F. No rain at any of them. So the real evening does not match "light rain with the sun out".
- MEASURED. Atlanta at the same time: KATL 9:52 PM EDT 72 F, light rain and mist, overcast, no thunder. Fulton County airport (FTY) and Peachtree-DeKalb (PDK) reported light rain all evening, heavy rain at FTY at 10:48 PM EDT.
- MEASURED. Warnings: at 01:42 UTC there were 87 warnings in effect in the country and none from the Atlanta office (FFC) or Denver (BOU). FFC issued Severe Thunderstorm Warnings 113 to 129 that day from 19:17 UTC. Over the Atlanta area: number 122, 4:47 to 5:30 PM EDT (Butts, Clayton, Cobb, Henry and others); number 124, 5:25 to 6:30 PM EDT (Gwinnett, Hall, Forsyth, north-east Fulton and others; "severe thunderstorms ... along a line ... moving northeast at 50 mph. HAZARD...60 mph wind gusts."). Three FFC warnings were active at 23:30 UTC. The last, number 129 (Twiggs, Bibb, Baldwin, central Georgia), ran 00:26 to 01:30 UTC.
- So: the Atlanta storm is real for that date but ended 3 to 5 hours before 7:42 PM MDT, and Denver was dry.

### F3. Real evenings that come closer

Method (MEASURED from IEM): Denver International reports with rain between 6:45 and 8:30 PM MDT, May to August of 2024, 2025 and 2026, matched against FFC Severe Thunderstorm Warnings in effect between 5 and 11 PM EDT the same evening (1,059 FFC warnings in the three years; 13, 21 and 8 Denver rain evenings).

1. Sunday, May 25, 2025. Denver: light rain at 6:40 PM MDT (51 F, few and broken cloud layers), rain and mist at 6:53 PM (50 F), thunder from 7:33 PM, heavy by 7:53 PM. Atlanta: warning 220 for Cobb, DeKalb, Fulton and Gwinnett counties in effect 8:29 to 8:58 PM EDT (6:29 to 6:58 PM MDT); warning 219 before it (Cherokee, Cobb, Forsyth, Fulton), 8:07 to 8:30 PM EDT. This is the only evening found where Denver rain and a warning over Atlanta itself overlap in time (6:40 to 6:58 PM MDT). It is cold (50 F), an hour earlier than 7:42, and the sky had a broken layer.
2. Friday, August 14, 2026. Denver: light rain at 6:53 and 7:53 PM MDT, 64 F, scattered and broken layers; the closest to 7:42 PM. Atlanta: warning 278 for Clayton, Henry, Newton, Rockdale (south side of the metro), 5:12 to 5:45 PM EDT, four hours earlier.
3. Thursday, July 2, 2026. Denver: a light thundershower at 6:53 PM MDT, 82 F, few and scattered clouds; the best match for "rain with the sun out" and for the warmth in the pictures. Atlanta: warning 164 for Carroll, Douglas, Paulding (west side of the metro), 6:07 to 6:32 PM EDT, two and a half hours earlier.

Also seen: August 18, 2024 (Denver light rain 6:48 to 6:53 PM MDT, 78 F, broken cloud; 31 FFC warnings that evening, among them number 258 for DeKalb, Fulton, Henry, Fayette, Clayton at 5:49 to 6:30 PM EDT); July 18, 2025 (Denver light thundershower 6:53 PM, 71 F; FFC warning 385 for Gwinnett and counties east, 7:04 to 7:45 PM EDT); August 13, 2026, May 27, 2025 and June 10, 2025 (Denver light rain, but FFC warnings outside the metro).

- UNKNOWN for all of them: whether the sun was actually shining in Denver at the minute of rain. Airport cloud layers do not prove it. The GOES-19 file for that minute (or GOES-16 for 2024 and early 2025) would settle it.
- UNKNOWN: Denver's sunset on those dates was not computed here; the library in section G gives it.

## G. Small sources

### G1. Northern lights (NOAA SWPC)

- MEASURED. https://services.swpc.noaa.gov/json/ovation_aurora_latest.json : 928,608 bytes; keys "Observation Time" (2026-12-04T23:18:00Z), "Forecast Time" (2026-12-05T00:05:00Z), "Data Format" ("[Longitude, Latitude, Aurora]"), `coordinates` with 65,160 points on a 1 degree grid; `cache-control: max-age=60`, ETag, Last-Modified 23:23:10 UTC, CORS open. The file was 1 to 2 minutes old when read.
- MEASURED. https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json : 4,867 bytes, 63 items of `time_tag`, `Kp`, `a_running`, `station_count`, one per 3 hours (last: 18:00 UTC, Kp 3.33). https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json : 6,904 bytes, 81 items of `time_tag`, `kp`, `observed` ("observed" or "predicted"), `noaa_scale`.
- UNKNOWN. Terms and the stated update rate: https://www.swpc.noaa.gov/content/data-access has no licence line. NOAA data is normally free to use with credit; a written line from SWPC would settle it.
- Use: the browser can read all three directly. The aurora file is nearly 1 MB for one number at one place; the job could publish a small copy, or the app could read it only on the Sun or Moon screen at night.

### G2. Tropical storms (NHC)

- MEASURED. https://www.nhc.noaa.gov/CurrentStorms.json : 200, 24 bytes, `{"activeStorms": []}` (none in December), `cache-control: max-age=300`, ETag, and no `access-control-allow-origin` header. A browser cannot read it; the job must copy it.
- STATED shape, https://www.nhc.noaa.gov/productexamples/NHC_JSON_Sample.json : `activeStorms[]` with `id`, `binNumber`, `name`, `classification` ("TD" and so on), `intensity` (knots), `pressure`, `latitude`, `longitude` (text), `latitudeNumeric`, `longitudeNumeric`, `movementDir`, `movementSpeed`, `lastUpdate`, `publicAdvisory` (`advNum`, `issuance`, `url`), `forecastAdvisory`, `forecastTrack` (`zipFile`, `kmzFile`), `trackCone`, `windWatchesWarnings` and more.

### G3. Sun and moon libraries (STATED)

- SunCalc, https://github.com/mourner/suncalc : licence BSD 2-Clause. Functions: `getTimes` (sunrise, sunset, twilights), `getPosition` (the sun's path), `getMoonPosition`, `getMoonIllumination` (lit fraction, phase, angle), `getMoonTimes` (rise, set). The page says it follows Meeus and was checked against JPL Horizons and the US Naval Observatory, with typical errors of about 0.08 degree for the sun, 0.09 degree for the moon and about 15 seconds for rise and set (version 2.0).
- Astronomy Engine, https://github.com/cosinekitty/astronomy : JavaScript is one of its languages; the page says accurate to within plus or minus 1 arcminute, tested against NOVAS and JPL Horizons. Licence: MIT (read at 4:39 PM from https://raw.githubusercontent.com/cosinekitty/astronomy/master/LICENSE , "MIT License, Copyright (c) 2019-2025 Don Cross"). Its package file names it `astronomy-engine`, version 2.1.19.
- Either covers screens 7 and 8, the day and night line on the map, and the true moon phase in the night icon, with no data source.

### G4. Places search (Census)

- MEASURED. https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip : 1,221,402 bytes zipped (Last-Modified August 30, 2024); one file, `2024_Gaz_place_national.txt`, 6,499,209 bytes, 32,333 rows plus a header (292 of them in Puerto Rico; Pennsylvania 2,002, Texas 1,863, California 1,618).
- MEASURED. Columns, tab-separated and padded with spaces: `USPS`, `GEOID`, `ANSICODE`, `NAME`, `LSAD`, `FUNCSTAT`, `ALAND`, `AWATER`, `ALAND_SQMI`, `AWATER_SQMI`, `INTPTLAT`, `INTPTLONG`. Names carry a type word ("Abanda CDP", "... city", "... town") that must be trimmed. There is no population column, so results cannot be ranked by size from this file alone. No CORS header: bake a trimmed copy into the app (name, state, latitude, longitude is roughly 1 MB before compression; estimate).

## Not done

- The api.weather.gov rate limit was not probed (on purpose).
- Tornado Warning parameters were not sampled; no live warning of either kind was active, so the samples are from the seven-day history.
- Packed sizes come from one December step; summer storm days were not measured. The 8-bit value step was not recorded.
- The 33-level MRMS total is filled in from ten measured levels.
- NBM and NDFD files were sized from listings only (over 30 MB); their fields were not decoded. GFS was not looked at again.
- HRRR wind direction convention (grid or true north) was not checked.
- Vercel Blob cache and CORS defaults, and whether the job fits a Vercel Function, were not tested (needs an account).
- GitHub: whether a Pages deploy counts as activity for the 60-day rule was not found.
- Film day: sunshine in Denver at the candidate minutes was not checked against satellite; sunset times were not computed; the NCEI alert archive and the earliest dates of the IEM archives were not opened.
- SWPC's terms were not confirmed in text. SunCalc's licence is as stated on its page; its licence file was not opened.
- What the app shows when each source is down is given as suggestions in A6 only; none of it was tested against a real outage.

## Open questions for the planner

1. Film day: keep June 18, 2026 and stage it (the real Denver evening was dry), move to a real evening such as May 25, 2025, or join a real Denver evening to a real Atlanta storm from another hour or day? This decides whether the app needs a replay mode fed by recorded files.
2. Is the job allowed at all? Without it the map can show rain (pictures) and cloud now only; temperature, wind, cloud forecast and the 3D storm all need it.
3. Which GitHub plan is the owner on, and is a second, permanently public data-only repository acceptable?
4. Map values: is a city number that differs slightly from that city's Now screen acceptable, or should "now" on the map use the point forecast?
5. "Now" for temperature and wind: RTMA (truer, a second input) or HRRR's current hour (one input)?
6. Storm screen: which warning is "the" storm when several are active, and how often should the block refresh (every 5 minutes is the floor on GitHub)?
7. Forecast reach on the time bar: four long HRRR runs a day mean the forecast is up to about 8 hours old. Is that acceptable, or should hours 1 to 16 come from the newest hourly run with the long run behind it?
8. NWS says a key will replace the User-Agent rule. Should the plan include a thin relay now, or wait?
9. Search ranking: the Census file has no population. Add a population file (not researched here) or rank by name match only?
10. Units: NWS delivers Celsius, km per hour, pascals and metres in observations but Fahrenheit and mph text in forecasts. One conversion layer at the edge of the app is needed; who owns the rounding rules?
