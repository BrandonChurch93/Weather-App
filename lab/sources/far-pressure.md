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
