# src/data

From a source's reply to the words and numbers a screen writes (`kit/spec/DATA.md`). Nothing here reads a clock or makes a random number; the instant is always passed in.

| File | What it is |
|---|---|
| `units.ts` | Every conversion, every rounding and every written form (DATA 11; SCREENS 6, rows 40 to 53). Unit words and closed word lists come from `src/ui/copy.ts`. No screen formats a number. |
| `parse.ts` | One parser per reply shape: POINT, STATIONS, OBS, OBSLIST, HOURLY, FORECAST, GRID, ALERTS. Full precision, the source's own unit, null stays null. A wrong shape throws `ShapeError`. |
| `codes.ts` | From forecast codes to icons, kinds and words (DATA 4): the table of 34 codes, the computed kinds in order, the moon rule. |
| `values.ts` | `placeValues(input)`: the value map of DATA 3 for one place, as one pure function of a set of parsed replies and an instant. |
| `storm.ts` | Storm and Warning values (3.9), the order of up to 8 storms (8.2), the Places summary (3.11). |
| `load.ts` | The three ways in, through one path. `readSet` reads a folder (Showcase, a recorded day); `liveSet` makes the calls of section 2; both give a set, and `setValues(set, way)` gives the values. `screenValues(set, place)` puts them behind the `Values` slot of `src/ui/screens/contract.ts`. |
| `skyPort.ts`, `sky.ts` | The one port for the sun and the moon, and the port standing on `astro/`. |
| `states.ts` | State names by their two letters. |
| `astro/` | The sun and the moon (DATA 5). Its own folder, with its own README. |

## Names

Values are held by the names of DATA 3.12, each as `{ text, spoken, raw }`, with `short` where SCREENS gives a short form. An absent value has no entry: a screen hides it.

`hour[k]`, as the screens count it: `hour[0]` is NOW (label "NOW", the readings themselves); `hour[1]` is h0, the whole hour nearest the instant; `hour[k]` is the whole hour k - 1 after h0. The hours list on Now starts at `listFrom`. An hour chart's eight columns are `hour[0]`, then `hour[2]` to `hour[8]`: NOW stands in for h0, so `hour[1]` has no chart value.

`day[d]` counts days from TODAY at 0.

The group `air.*` is for scenes only. No screen shows it and it is not among the names of SCREENS or DATA 3.12. Each name is given only where the set holds a source for it; absent, `get` returns `undefined` and the scene keeps the figure of `config.kinds`.

| Name | `raw` | Source |
|---|---|---|
| `air.cover` | percent of sky, 0 to 100 | GRID `skyCover` at the instant |
| `air.rain` | inches an hour | OBS `precipitationLastHour`; else GRID `quantitativePrecipitation` over its span, when the span is 6 hours or fewer |
| `air.snow` | `light`, `moderate` or `heavy` | only in the kinds `snow` and `blizzard`: the station's words, else GRID `weather` intensity (DATA 4.4, D11) |
| `air.visibility` | miles | the same reading as `hum.visibility` |

## Ways in

```ts
const set = await readSet(folder, readJson);        // Showcase, or a recorded day
const set = await liveSet(places, readJson, wait);  // Live
const values = setValues(set, 'showcase' | 'recorded' | 'live', { instantMs });
const slot = screenValues(values, placeId);         // the screens' Values
```

A file that carries `"authored": true` is refused with `AuthoredError` on a recorded day and in Live mode (DATA 10.1). In Showcase mode and on a recorded day the instant is the set's own and no host is called.

`?time=HH:MM` (DATA 1.3) gives Showcase mode a clock that is not the set's instant: that hour on the set's date, in the zone of the place in view (`clockMs` in the options of `setValues`, worked by the source as the world's own clock is). The date, the stamp (`place.time`), the hours' labels, the Map's bar, the sun's and the moon's times, the hour the rain ends by and the time of the oldest reading are written at the clock; every other value is the set's own, read at its instant. Under the clock `hour[1]` is named the whole hour nearest the clock, the bar's first hour, and `listFrom` follows the clock (1 past a half hour, else 2), as the ring counts them. A warning's own times stay the set's. With no `time`, in Live mode and on a recorded day the clock is the instant.

## Live, beyond the first round

- A value shows when its own reply lands: the first round tells the page after each reply, the state is `loading` only until `now.temp` exists, and nothing is called down while a call may still answer. A later round keeps what is held until the new set is whole.
- The warnings alone are asked again every 60 seconds (`ALERTS_REFRESH_MS`); the whole set every 5 minutes (`LIVE_REFRESH_MS`); the time and the times until are read again each minute with no call.
- The device's store (`kept`, given by the app) holds the saved places (`readSavedPlaces`, `writeSavedPlaces`) and POINT and STATIONS for 7 days per place (`POINT_KEPT_MS`). No call turns the browser's cache off, so each reply lives as long as its own cache header says; the data repo's `index.json` alone is re-checked on every read.
- With a reader for pictures (`outsideBytes`) Live also reads the data repo (`DATA_REPO`): STORMS and the aurora grid with every round, the `pres` steps only on Pressure, the list of files only on the Map.
- Live on the Map (6.6, 7.6): once the list has landed, the fields at NOW are read at the headline cities (one meta file and the `temp`, `wind` and `cloud` pictures), again with the list every 5 minutes; they give the chips of cities the set does not hold and the Map's words. The first time the bar stands off NOW on a layer, that layer's 24 steps are read in one go (the forecast's meta file and 24 pictures; the list on hand answers for itself). On the rain layer the rain's cells are read (`rain/meta.json` and two pictures) for the headline with no warning. A new round keeps the last read until the new one lands. Nothing of this is asked off the Map, before the list, or while the data repo is left alone.
- `updated('storm')` (6.5 and 12.2, DATA lines 651 and 1300): on Storm and Warning, when the storm's block in STORMS is over 20 and at most 40 minutes old (`BLOCK_STALE_MIN`, `BLOCK_MAX_AGE_MIN`), or the ALERTS reply is over 15 minutes old by its own `updated` (`ALERTS_STALE_MIN`), or `state=stale` is forced: the older of the two times, in the storm's zone with zone letters ("9:36 PM EDT"; `raw` is the instant). A block past 40 minutes is not used (8.6) and its time is not given. The state is then `stale` (SCREENS section 5, the row of `stale`: "a storm whose alerts reply is over 15 minutes old or whose storm block is over 20 minutes old"), after `storm-ended` and before `no-storm`. Undefined otherwise, and off Storm and Warning.
- `updated('field')` (12.2, DATA line 1301): on the Map at step 0, on the temperature, wind and cloud layers. Undefined while the field read is the nearest whole hour's (stamp NOW). Else `raw` is `old` with the field's clock time at the place in view (a field of the `now` family) or `forecast` with its day and hour. Named limit: inside a round the chips keep the field last read, so when the nearest whole hour moves on they can be an hour behind until the Map's next read; this value then says whose hour they are. The contract's `updated` does not name `field` yet.
- States raised here: `loading`, `offline`, `stale`, `source-down`, `no-storm` (a Storm or Warning address, ALERTS answered, no warning), `storm-ended` (the storm of the address was shown and has left the warnings; its last facts stay). `down` is `forecast`, `warnings`, then on the Map `radar` (no list) or `rain-map` (rain layer, nothing to draw). Not raised yet: `location-off`, `outside-us`.
- The ceiling (D55): no host is asked more than `ceilingOf(host, places)` times in any 60 seconds, twice the most a lawful minute asks (`lawfulMinute`). The forecast source, one saved place: (13 calls a place + 2 for the warnings) x 3 tries = 45, ceiling 90; three places: (39 + 2) x 3 = 123, ceiling 246. The data repo: the round's 15 (STORMS, aurora, the list twice, two meta files, 9 pictures) and the Map's 82 (the meta file and three pictures of NOW, three layers stepped at a meta file and 24 pictures each, the rain's meta file and two pictures) = 97, x 3 tries = 291, ceiling 582. A read of the Map during which a call was refused is not kept as read: it is asked again once the host may be asked. Past it the host is asked nothing for 60 seconds, what is held stays, and the state is `source-down` with `down` `forecast` (the data repo: `radar`, on the Map). The clock is the app's own, the latest instant handed in. A round the ceiling cut is never taken for a whole one.
- The storm place (8.1; the chip and Storm's own words): `storm.city`, by 8.1's first two tiers (a storm whose place is a county has none), one per storm in the storms' order of 8.2. It is the city under a warning of 7.6: the fields are read under it, so it has its value at NOW and at the steps; it is listed in `ids('city')` right after the place in view on every layer, with its storm's note; and its gust is the warning's highest gust where the warning gives one (a Tornado Warning gives none: the field's gust stays).
- The headline's city (3.11 with 7.6; the Map's sentences): the headline city nearest the first storm of 8.2 (a saved place inside its polygon first), among the saved places, the eleven anchors and the places of 250,000 people or more (`headlineCityOf`). It is the `{city}` of "Storms over {city}.", of "Gusts to {n} mph near {city}." and of "Storm cloud over {city}.", the `raw` of the rain layer's `map.headline` is its name, and it is listed in `ids('city')` third in R24's order, after the cities under a warning. It is the storm place only where that place is a headline city (Atlanta on the showcase day; on recorded day two the headline says Fort Worth and the storm's chip is Waurika's). The kit gives no limit of distance, so none is set. No sentence of 3.11 names a city that is no headline city: the storm places are read for their chips alone.
- The per city note, `city[<id>].condition` (3.8, DATA line 244), by the layer of the address. Rain: the place's condition words; for a city under a warning its own storm's kind word and end ("Thunderstorms until 11 PM EDT", `short` the kind word). Temperature: "Feels like" and the place's own value, at NOW alone (SCREENS section 4: at a step a chip shows its forecast value or no value). Wind: "Gusts" and the gust the chip shows. Cloud: the sky word. No value, no note.
- The 2.0 s hold (`STATION_HOLD_MS`, D55): on a first round `now.*`, `hour[0].*`, `wind.*`, `hum.*`, `pres.*` and `air.*` of a place stay absent while a station call of its ladder is in flight and the round is under 2.0 s old. After that the next step of the ladder shows. The hours and days of the forecast do not wait.
- The device's position: `source.locate(worldMs)` asks it through the option `position`, only when the visitor asks. Refused, none, or no answer in 10 s (`POSITION_WAIT_MS`): `location-off`. POINT (read with its status through the option `answer`) answers 404, or 200 with no `forecastHourly`, or 200 with the type "marine" (`pointIsOutside`, DATA 12.6): `outside-us`, the position is dropped and no place is current. Otherwise the place `here` is the current place, named by POINT, first of the saved places. Both states sit under every other state and stay until the next ask.

## Search, Places and the Map's words

| Name | What it gives |
|---|---|
| `count('result')`, `ids('result')` | the rows of Search for `address.q` (DATA 9.2, `searchPlaces`): from 2 letters, six at most, place ids in the order shown. With an empty field and the option `opened` (ids of the places last opened, newest first): the first six of that list, and `recent` is true (R31) |
| `result[i].name`, `result[i].state` | "Seattle"; "Washington" with raw "WA" |
| `result[i].icon`, `result[i].temp` | for a place the set holds, from the set. In Live, for a row the set does not hold: asked `SEARCH_HOLD_MS` (400 ms) after typing stops, by the row's readings alone (3.10): POINT and STATIONS (kept 7 days), then one OBS at a time down the first four stations until one holds a temperature and an icon. No forecast, hourly, grid or alerts call. A row whose values have not come, or cannot come, has neither value (name and state only). Its calls pass the ceiling's counter like any other (D55): past the ceiling a row asks nothing and has neither value. Text typed on within the wait is not asked; a row read is not asked again for 5 minutes (`LIVE_REFRESH_MS`), and then only when a typed text lists it. Showcase and recorded days call no source |
| `of(placeId)` | the values of another place the set holds; undefined for a place it does not hold |
| `ids('place')` | the saved places, the current place first (R33) |
| `<name>_short` | the short form of a value that has one: `now.condition_short` is "Storms". The same text is on the value as `short` |
| `city[id].cloud` | the cloud cover of a saved place, "40%" |
| `map.headline`, `map.line` | for `address.layer` (DATA 3.11). Rain, while a warning is active: "Storms over Atlanta." and "Thunderstorms until 11 PM EDT." Temperature: "Heat in {region}." and "{n}° in {city}. Cooler behind the rain in {current place}." Wind: "Wind across {region}." and "{Direction word} at {n} mph in {city}. Gusts to {n} mph near {city}." Cloud: "Cloud over {region}." and "Overcast in {city} and {city}. Storm cloud over {city}." The view is not handed to the values, so the whole grid stands for it: these are the desktop forms. Not built: the rain rule with no warning, and the iPhone forms. A sentence whose rule does not hold is left out |
| `storm.untilTime` | "11:00 PM EDT", short "11 PM EDT": the bare end time, for "Ended {time}". `storm.until` keeps its "Until" |

The saved places are the app's to write: `withSavedPlace(list, place)` holds the list at 12 (`SAVED_PLACES_MOST`, DATA 9.4), `writeSavedPlaces(kept, list)` stores it, and `source.savedChanged()` makes Live ask for the new list. Not built: `storm.wind` (the wind field at the storm's centre); it reads undefined and the storm's rain falls with no lean (DATA 3.9).
| `storm.wind`, `storm.wind_deg`, `storm.wind_gust` | the wind field at the centre of area of the warning's polygon (3.9): "18 mph", raw 241 (the way the wind comes from), "70 mph". For the lean of the storm's rain, not for type. Absent with no wind field, or outside the grid. Showcase only so far: Live does not read the wind field In Live the newest wind layer is read once when Storm is first in view with a storm in the set, and kept: a storm that first appears through the 60-second warnings call takes its wind from the kept layer at once, with no call (DATA does not say when a new storm's wind is asked). With no storm, the wind is not asked. |
| `storm.city`, `storm.lat`, `storm.lon` | where the storm is, from one source: the storm place (DATA 8.1 to the letter: the largest place of the place list whose point lies inside the polygon; if none, the largest within 30 miles of the storm's position; if none the storm has no city, `storm.city` is absent, its place is the county of `storm.place` and it gets no chip. `raw` is its id as in `ids('city')`, the text its name. The storm's chip and Storm's own words are of this city; the Map's headline names the headline's city, which may be another) and the storm's own place in degrees, north and east positive (`raw` numbers: the point its motion line gives, DATA 8.1). Each storm by its id too: `storm[<id>].city`, `storm[<id>].lat`, `storm[<id>].lon` for every id of `ids('storm')`, as every other `storm.` value. In Live the wind above is read from the data repo the first time Storm is in view (three calls: the list, the hour's facts, the wind picture). |
| `bar[k].label` | the Map's time bar (7.3), k from 0 to 24: "NOW", then the whole hour nearest the instant plus k hours in the zone of the place in view (SCREENS R26, which wins over DATA 7.3's current place: D261), with no zone letters ("11 PM"); `raw` is the step's instant. At 7:10 PM step 1 is "8 PM"; at 7:42 PM it is "9 PM". The one maker of the bar's words. |

## The map's fields, regions and headline cities

| File | What it is |
|---|---|
| `fields.ts` | FIELDS: the index, the grid, a PNG read whole, a layer at a point (7.2). `readLayerNow` picks a layer's step 0 by 6.5 (the `now` family within 2 hours, else the `forecast` step for the hour from a run under 30 hours old); `windsAt` and `windOfLayer` give speed, direction and gust from the three parts of a `wind` cell; `centreOfArea` is the centre a storm's wind is read at |
| `regions.ts` | The regions of 7.5: the table of states, Texas split at 103 west, Front Range inside Rockies; `regionOfCity` for a city, `regionByCells` for the region with the most cells that meet a rule (200 cells at least; Front Range in place of Rockies at 60 percent). The state lines are the U.S. Census Bureau's, 1 : 20,000,000, read from `pipeline/showcase/states.json` as one piece of the site, only when a set holds a map field |
| `mapWords.ts` | The headline cities of 7.6 (the saved places, the eleven anchors, every place of 250,000 people or more), the three layers read at each, and the rules of 3.11 for temperature, wind and cloud. The thresholds are named settings at the top of the file |

## Saved places (9.4)

One key (`places`), `{ version: 1, places: [...] }`, each place with its id, name, state and position, in saved order; 12 at most. `withSavedPlace`, `withSavedPlaceAt`, `withoutSavedPlace` make the new list; `writeSavedPlaces` writes it (a refused write is let go: the list lasts for the visit); `source.savedChanged()` tells an open page. POINT and STATIONS are kept beside the list under keys of their own, with their date. In Showcase mode and on a recorded day the store is neither read nor written.

## A recorded day's instant (DATA 48)

`source.recordedInstant(id)`: the manifest's `instant` as ISO in UTC ("2026-12-05T06:39:00.000Z"), or null while the day's manifest is not held. The runtime takes it as its `recordedInstant` option, so the manifest is the one word and the id is only the fallback for the first frames.
