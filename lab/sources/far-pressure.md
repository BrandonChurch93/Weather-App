# The pressure of the coming hours at a place outside the lower 48 (fault row 526)

Written Dec 12, 2026, 11:18 PM MT. Every line is labelled MEASURED, STATED or READ. A lab sheet: nothing here is in the app.

## What a visitor sees

- MEASURED Dec 12, 2026, 10:44 PM MT, a Live page of Anchorage, Pressure, Desktop 1408 by 792, every word on the page: "PRESSURE", "29.00 in", "Rising", "PAST 3 HOURS", "+0.07 in", "LOW", "HIGH". No NEXT 6 HOURS, no sentence under the reading, no hour chart.
- MEASURED the same run at Minneapolis: the reading, "Rising overnight.", NEXT 6 HOURS "+0.07 in", PAST 3 HOURS "+0.03 in" and 8 columns from NOW to 7 AM.

## What the kit allows there

- READ `kit/spec/DATA.md` section 12.6, the table of grids: the `pres` field is HRRR's of the lower 48, and "Anchorage, Honolulu and San Juan lie outside it".
- READ the same section: "NOAA also posts HRRR for Alaska ... Version 1 does not read them. Reason: each is a second grid, and a second map view, for one layer set. They are the first thing a later version would add."
- READ the same section: "for a place outside the grids, by rules this file already has: the hour pressure shows its NOW column alone (3.5)", and "A fixture place at Anchorage shows Now from its point values, shows the NOW column alone on Pressure, and has no chip on the Map."
- READ section 3.5, hour pressure: with no field "only the NOW column is shown and the sentence is hidden". Section 3.7: pressure change next 6 hours, "hidden"; the outlook sentence, "hidden".
- So the kit allows what the page shows, less one thing: the kit's page keeps the NOW column, the built page shows no chart.
- READ `src/data/values.ts`: `hour[0].pres` is written for Anchorage (the reading itself). READ `src/ui/screens/reading/parts.tsx`, the line `if (columns.length >= 2)`: a chart of one column is not drawn. That file is not the data's. One column would say "29.00" under a reading that says "29.00 in".

## What the free sources hold for those hours

- MEASURED Dec 12, 2026, 11:07 PM MT, the weather service's grid at Anchorage, Fairbanks, Juneau, Honolulu, San Juan and Denver: the `pressure` layer has no unit and no entry at all six. (The planner found the same at Denver and Atlanta on Dec 4, ruling D5.)
- MEASURED Dec 12, 2026, 11:09 PM to 11:16 PM MT with `lab/sources/far-pressure.py`, the surface pressure of each model at the cell nearest the place, as the change from its first hour, the way the app carries a station's reading forward (P(k) = P(now) + S(k) - S(0)):

| Place | Model and run | Cell | Change at hours 1 to 7, hPa | Next 6 hours |
|---|---|---|---|---|
| Anchorage | GFS 0.25 degree, 00Z, from its hour 3 | 6.4 km off | +0.62, +2.21, +3.43, +4.25, +5.20, +6.05, +7.03 | +0.18 in |
| Anchorage | HRRR Alaska, 03Z | 1.3 km off | -1.60, -0.20, +0.70, +1.20, +1.90, +3.30, +4.30 | +0.10 in |
| Fairbanks | GFS, the same | 9.9 km off | +0.49, +0.94, +1.95, +2.54, +3.53, +4.51, +5.97 | +0.13 in |
| Fairbanks | HRRR Alaska, 03Z | 1.5 km off | -0.50, -0.70, -0.50, -0.90, -0.60, +0.50, +1.70 | +0.01 in |
| Juneau | GFS, the same | 7.4 km off | +0.03, -0.08, +0.63, +2.54, +3.77, +5.04, +5.70 | +0.15 in |
| Juneau | HRRR Alaska, 03Z | 0.8 km off | -0.70, -1.60, +0.40, +0.50, +1.80, +2.20, +3.20 | +0.06 in |
| Honolulu | GFS, the same | 12.9 km off | +0.59, +1.71, +2.69, +3.26, +3.47, +3.33, +3.06 | +0.10 in |
| San Juan | GFS, the same | 11.8 km off | -0.10, -0.29, -0.80, -1.36, -1.57, -1.49, -1.13 | -0.04 in |
| Denver | GFS 00Z, from its hour 5 | 1.5 km off | -0.03, -0.13, -0.33, -0.17, -0.25, -0.53, -0.52 | -0.02 in |
| Denver | HRRR of the lower 48, 05Z (what the app reads now) | 0.9 km off | +0.40, +0.40, +0.50, +1.20, +1.20, +0.80, +1.70 | +0.02 in |

- MEASURED: HRRR Alaska does not reach Honolulu or San Juan. GFS reaches every place on the globe.
- MEASURED the same night, the stations' own pressure from 02:53Z to 05:55Z (`api.weather.gov`, `barometricPressure`): Anchorage (PANC) 979.4 to 982.1 hPa, +2.7; Fairbanks (PAFA) 980.7 to 982.4, +1.7; Juneau (PAJN) 1000.0 to 1001.7, +1.7.
- So over those 3 hours, hour 3 of each row against the station: Anchorage GFS +3.43 and HRRR Alaska +0.70 against +2.7; Fairbanks GFS +1.95 and HRRR Alaska -0.50 against +1.7; Juneau GFS +0.63 and HRRR Alaska +0.40 against +1.7. On this one night GFS stood nearer at two of the three and HRRR Alaska at none. Three stations, three hours, one night: no more is claimed.
- MEASURED: the two models differ by 0.04 to 0.12 in over 6 hours at these places. The page writes the change to 0.01 in.

## What it would cost

- MEASURED, the bytes the job would read for 8 hours of one layer by byte range: GFS 6,720,499 B; HRRR Alaska 5,945,834 B. For scale, the `pres` layer of the lower 48 that the job reads now: 12,166,182 B.
- MEASURED 11:18 PM MT, the listing of the GFS bucket for Dec 12: runs at 00, 06, 12 and 18Z, four a day. MEASURED 11:09 PM MT (06:09Z): the newest whole GFS run was 00Z, so the hours in use were 6 to 13 hours old then, and would be up to 6 hours older just before the next run lands. The app's line for a field is 12 hours (3.5, "FIELDS missing or older than 12 hours").
- MEASURED 11:09 PM MT: the newest HRRR Alaska run with its 8 hours posted was 03Z. MEASURED 11:18 PM MT, the first 1,000 names of its listing for Dec 12: runs at 00, 03, 06 and 09Z, so one every 3 hours.

## Three ways, none built

1. As the kit rules now: nothing more is shown. The one open line is the NOW column, which the reading above already says. Cost: none.
2. GFS for the places outside the lower 48: the job publishes one small field of the pressure change for three boxes (Alaska, Hawaii, Puerto Rico and the Virgin Islands) at GFS's own 0.25 degree. Worked out, not measured: about 14,500 cells, 2 bytes each, 8 hours: under 240 KB before packing, read only by a page whose place is outside the lower 48. The page then shows NEXT 6 HOURS, the sentence and 8 columns there as everywhere else. It is a forecast of a coarser model: its cell at Juneau stands on a mountain (S(0) 955 hPa against the station's 1000), which does not matter to a change but says how coarse it is.
3. HRRR Alaska for Alaska and GFS for the rest: two sources for one line, and by the three stations above the finer one was not the nearer.

- The data seat's reading: way 2 if the line is wanted, on one more night's count first. Way 1 breaks nothing and is what the kit says.
- Any of 2 or 3 changes the job and the published files of the data repo, which wait on the lead's word, and adds a line to `kit/spec/DATA.md` section 12.6, which is the lead's to write.

## Not known

- Which model is nearer on other nights, in other weather, at Honolulu and San Juan (their stations sent one reading in the window asked).
- Whether hours of a GFS run 6 to 19 hours old are near enough to show to 0.01 in.

## The lab cell (ruling D974, fault row 537)

Written Dec 13, 2026. Way 2 above, built as a lab cell on the branch `agent/data-far-cell`. Not in a batch, not published: the job of the data repo is untouched and the far files of the sheet were served from this machine.

### What is built

- `lab/sources/far_pressure_bake.py`: the bake. GFS 0.25 degree, PRES at the surface, read by byte range from NOAA's open bucket (no key). It writes one picture an hour on a grid of latitude and longitude, 497 by 221 cells from 17 N 172 E to 72 N 64 W, 2 bytes a cell (400 + 0.02 x stored, hPa), with no value outside three boxes: Alaska (50 to 72 N, 172 E to 130 W), Hawaii (18 to 23.5 N, 161 to 154 W), Puerto Rico and the Virgin Islands (17 to 19.5 N, 68.5 to 64 W). Beside them `meta.json` and the list the app reads, `far/index.json`.
- `src/data/farPressure.ts`: the app's reader. `pressureStepsWithFar` asks the country's field first, as before; only for a place it does not answer is `far/index.json` read, then the meta and eight pictures. The rules are the country's (DATA 3.5): the whole hour nearest the instant and the seven after it, a list made over 12 hours before is not read, no S(0) gives nothing. `src/data/source.ts` calls it on the Live Pressure page (one line changed).
- `tests/far-pressure.test.ts`: 12 cases. A field made by a rule, so each value asked is known (the three places, Adak west of the date line, Denver and the open sea with no value, the nearest hour, a missing hour, a missing S(0), a list over 12 hours old, no list, a broken list); the country's field beside it (Denver never asks for the far list; Denver and Anchorage in one answer); and the bake's own files read by the app's reader (`lab/sources/far-sample`, 8 hours, 276 KB).
- The main list of the data repo (`index.json`) is not changed by this form: the far field has its own list, so no reader of today's list sees a new family.

### What was measured

- MEASURED Dec 13, 2026, 2:09 AM MT, the bake on this machine: run 2026121300, its hours 9 to 22 (14 pictures), 12,369,658 B fetched, 440,794 B of pictures written (largest 31,985 B), 21,613 cells with a value, largest read-back error 0.0098 hPa.
- MEASURED the same bake, the cell nearest each place, change at hour 6: Anchorage +4.42 hPa (+0.13 in), Honolulu -1.62 hPa (-0.05 in), San Juan +2.06 hPa (+0.06 in), Fairbanks +6.22 hPa, Juneau +1.46 hPa; Denver holds no value.
- MEASURED Dec 13, 2026, 2:25 AM to 2:34 AM MT, Live Pressure pages of the built branch, Desktop 1408 by 792, the far files served from this machine in place of the data repo's (which holds none), all else Live, 0 page errors on each:

| Place | As the data repo answers today | With the far field |
|---|---|---|
| Anchorage | "29.11 in", "Rising". No NEXT 6 HOURS, no chart. | "29.11 in", "Rising", NEXT 6 HOURS "+0.12 in", 8 columns NOW to 7 AM: 29.11, 29.14, 29.16, 29.18, 29.20, 29.22, 29.23, 29.23. |
| Honolulu | "30.10 in", "Rising", PAST 3 HOURS "+0.06 in". No NEXT 6 HOURS, no sentence, no chart. | The same, and "Falling slowly overnight.", NEXT 6 HOURS "-0.05 in", 8 columns NOW to 6 AM: 30.10, 30.09, 30.09, 30.08, 30.06, 30.06, 30.05, 30.06. |
| San Juan | "30.06 in", "Falling", PAST 3 HOURS "-0.03 in" (2:38 AM MT). No NEXT 6 HOURS, no chart. | "30.06 in", "Falling", NEXT 6 HOURS "+0.06 in", PAST 3 HOURS "-0.04 in", 8 columns NOW to 12 PM: 30.06, 30.07, 30.08, 30.10, 30.12, 30.12, 30.12, 30.10. |
| Denver | not run | "30.02 in", "Steady", NEXT 6 HOURS "+0.03 in", 8 columns as before; the far list was asked 0 times. |

- MEASURED: each far place asked 10 far files (the list, the meta, 8 pictures). The page's figures stand beside the bake's nearest cell: Anchorage +0.12 in against +0.13, Honolulu -0.05 against -0.05, San Juan +0.06 against +0.06.
- MEASURED on iPhone 393 by 852, Anchorage, 2:33 AM MT: NEXT 6 HOURS "+0.09 in" and 8 columns (the hour had turned, so S(0) was the next picture).
- The sentence under the reading is written only from 4 PM to midnight by the place's clock (the rule the lower 48 has), so it stood at Honolulu (11:25 PM) and not at Anchorage (12:25 AM) or San Juan (5:25 AM).

### What is wrong or not known

- MEASURED: with no far list in the data repo, a far place's Pressure page asks `far/index.json` 3 times and gets 404 each time (the app tries a call that failed twice more). That is the state of this branch until the job publishes the list.
- READ, not changed here: the schedule of calls (`REPO_ROUND_CALLS` in `src/data/load.ts`, D55) does not count the far list, its meta and its 8 pictures. The ceiling it sets for the data repo is 648 calls a minute; 10 more stand far under it. For a batch the count would name them.
- MEASURED at San Juan, 2:38 AM MT: a far place still reads the country's 8 `pres` pictures first, 705,791 B by content length, and finds no value in them (15 data repo calls, 723,740 B in all on that page). That is main's behaviour today, before this cell; a list of the boxes in the index would spare it.
- SEEN on the sheet: San Juan's still with the far field reads "30.02 in, Falling, Updated 3:58 AM" where the page's words read a moment before it said "30.06 in": the reading stepped back to an older observation between the two. It is the station reading, not the far field. MEASURED at the weather service, 2:58 AM MT: of San Juan's four stations (TJSJ, TJPS, TJBQ, TIST) the last 7 records each hold no pressure but two (TJSJ 05:56 UTC, TIST 02:53 UTC), and Honolulu's last three hold no value of any kind; the source's own records came and went between calls that night.
- Honolulu's page says "Rising" (the station's past 3 hours) over "Falling slowly overnight." (the model's next 6). The lower 48 can say the same; it reads oddly.
- The far field is a 0.25 degree model: 4 runs a day, in use from about 4 to 18 hours after its run. The app's line of 12 hours is kept against the time the list was made, not the run's.
- Worked out, not measured: the job would bake about 18 pictures a run (hours 3 to 20), near 16 MB read and 0.6 MB written, 4 times a day.
- UNKNOWN: how near GFS stands to the stations on other nights (one night, three stations above). UNKNOWN: Guam, American Samoa and the Northern Marianas (outside the three boxes, as before).
- Any batch of this needs: the lead's line in `kit/spec/DATA.md` 12.6, a `far` task in the data repo's job (a change to the workflow and the published files, the lead's or Brandon's word), and the count in the schedule.

## The head (rulings D1015, D1027, D1031, D1041; `kit/spec/DATA.md` 12.6, "Far-places pressure.")

Written Dec 13, 2026. The branch `agent/data-far-head` holds the lab cell above, the mend of `agent/data-pres-off-field` (a place off the country's field asks for none of its pictures) and the terms of D1015. The spec's paragraph is on main (a145d0f35).

### The data repo's job

- The far task is in the scheduled job of `Weather-App-Data` (its main fa6983cd, merged Dec 13, 2026, 4:00 AM MT on the lead's word): `job/far.py`, its own job "far" beside rain, now and forecast, needed by no job, every step allowed to fail. `job/publish.sh` takes the newest stored far files along with each publish and leaves the last ones in place when that fails.
- GFS 0.25 degree, PRES at the surface, by byte range from `https://noaa-gfs-bdp-pds.s3.amazonaws.com` (no key). Hours 3 to 26 of a run, 24 pictures named by the hour of the day (`far/pres-HH.png`), so a new run overwrites the old one. `far/index.json` carries `generated` (made) and `runTime` (the GFS run).
- MEASURED on the check run 49099366677: 24 pictures, 21,204,833 B read, 762,125 B written (764,837 B with the list and the meta), largest picture 32,291 B, read back within 0.0099 hPa, bake 5 s. With 24 hours a run, one missed run still fills the 8 columns.
- MEASURED on the check run 49099746727, by the action a publish uses: the bundle with the far field 32,176,063 B, upload step 2.33 s; without it 31,411,226 B, 2.19 s.
- MEASURED on the first run after the merge, 49101442112 (11:01:46 UTC): far green in 23 s; publish-rain 27 s (30 s in the run before the merge); publish-now 66 s (its publish script 51 s, 49 s an hour earlier). At the public address after both: `far/index.json` made 2026-12-13T11:02:09Z, run 2026121306, 24 pictures; rain, storms, now, sky and forecast all still listed.

### The app's rules (D1015 c to f)

- Who asks. `isFarPlace`: the three boxes the job cuts (Alaska; Hawaii; Puerto Rico and the Virgin Islands). Only a place in a box that the country's field does not answer asks for `far/index.json`. Denver never does.
- Staleness. The list is read when it was made 12 hours ago or less (3.5) and its run is 24 hours old or less; a list without either time is not read. Absent, old or short of S(0): the page is the one it was without the field (the reading and the word, no NEXT 6 HOURS), and the list is asked for again no sooner than 10 minutes later in that session (`FAR_ASK_AGAIN_MS`, `farGate`). A far file is asked for once, with none of the two further tries a failed call otherwise gets.
- Schedule. `FAR_ROUND_CALLS` = 10 (the list, the meta, 8 pictures) is counted in the data repo's ceiling for a round that holds a far place: 708 calls a minute against 648. Denver's count is unchanged.
- Word and sentence. When the word (the past 3 hours) and the sentence (the next 6) point opposite ways, the sentence leads with "Then": "Rising" over "Then falling slowly overnight." The same in the lower 48.
- One reading per load (`withRecordsSeen`, `src/data/load.ts`). A record of a station's list that a round held stays in the list while it is under 12 hours old, and a record that comes back without its pressure keeps the one it had. So a reading changes while the page stands only for a newer observation, or for a fresh one at a nearer station.
- The country's field. With no place on the forecast family's field the step ends there: the `now` family's meta is not asked for either (MEASURED before this: `now/2026121311/meta.json`, 704 B, on a Live page of Honolulu, 4:05 AM MT, and in the made day's reads on b233fdbd: `index.json`, the forecast's meta, the `now` meta).

### What was measured

- MEASURED Dec 13, 2026, 3:56 to 4:07 AM MT, Live Pressure pages, Desktop 1408 by 792, the far files served from this machine in the job's layout (run 2026121306), 0 page errors on each, one reading from 2 s after load to the end on each:

| Case | Far files asked | The page |
|---|---|---|
| Anchorage, list absent (404) | 1 in about 85 s | "29.15 in", "Rising", PAST 3 HOURS "+0.10 in". No NEXT 6 HOURS. |
| Anchorage, list made 13 hours ago | 1, no picture | the same |
| Honolulu, run 25 hours old, list made 1 hour ago | 1, no picture | "30.12 in", "Steady", PAST 3 HOURS "+0.01 in". No NEXT 6 HOURS. |
| Anchorage, list young | 10 | "29.15 in", "Rising", NEXT 6 HOURS "+0.08 in", 8 columns NOW to 9 AM: 29.15, 29.17, 29.19, 29.20, 29.21, 29.21, 29.23, 29.26. |
| Honolulu, list young | 10 | "30.12 in", "Steady", NEXT 6 HOURS "0.00 in", 8 columns NOW to 8 AM: 30.12, 30.11, 30.10, 30.09, 30.09, 30.10, 30.12, 30.14. |
| San Juan, list young | 10 | "30.07 in", "Steady", NEXT 6 HOURS "0.00 in", 8 columns NOW to 2 PM: 30.07, 30.09, 30.11, 30.12, 30.11, 30.10, 30.07, 30.05. |

- MEASURED the same minutes at San Juan, the country's files alone: main's code 12 data repo calls, 709,053 B by content length (8 `pres` pictures, 706,859 B); with the mend 4 calls, 2,194 B.
- The check "drawn" read false at Anchorage earlier because it stopped at 40 s: MEASURED on these pages the opening ended 45.5 to 49.6 s after load on this machine under load. With 70 s allowed it read true on each.
- Two nights against the stations (MEASURED 3:38 AM MT, bakes of the 00 UTC runs by `job/far.py`, hours 3 to 9, the nearest cell; the station's `barometricPressure` at 03 and 09 UTC from `https://api.weather.gov`):

| Night | Place | The bake's 6 hour change | The station's |
|---|---|---|---|
| Dec 12 (run 2026121200) | Anchorage | -6.08 hPa | PANC -7.1 hPa (999.3 to 992.2) |
| Dec 13 (run 2026121300) | Anchorage | +6.05 hPa | PANC +5.42 hPa (979.34 to 984.76) |
| Dec 12 | Honolulu | +2.31 hPa | UNKNOWN: PHNL, 0 of 8 records held a pressure |
| Dec 13 | Honolulu | +3.33 hPa | UNKNOWN: PHNL held a pressure at 03 UTC only |
| Dec 12 | San Juan | -0.97 hPa | UNKNOWN: TJSJ, no pressure in its records |
| Dec 13 | San Juan | -1.49 hPa | UNKNOWN: TJSJ, the same |

### What is wrong or not known

- UNKNOWN: how near the model stands to a station at Honolulu and San Juan; their stations sent no pressure on either night at the hours asked.
- The reading itself at San Juan and Honolulu rests on stations that often send no pressure (above). The far field carries the change, never the reading; with no reading the page shows neither.
- NOT MEASURED: a missed GFS run in the real job (worked out from the 24 hours a run; the drill in the check run fails the bake, not the model).
- UNKNOWN: Guam, American Samoa and the Northern Marianas (outside the three boxes, as before).
