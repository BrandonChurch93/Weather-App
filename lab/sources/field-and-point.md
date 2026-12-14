# A town's number on the Map at a later hour, beside its own hourly forecast

Written Dec 14, 2026, 2:42 AM MT. Every line is labelled MEASURED, STATED or READ. A note for the Sources page's words (the lead's D1616, item 3). No code is changed by it.

## The two numbers

- READ, `kit/spec/DATA.md` lines 86 and 625: the Map's Temperature field at an hour after NOW is HRRR, NOAA's 3 km forecast model for the lower 48, temperature at 2 m, packed in one byte at steps of 0.75 degree.
- READ, `src/data/mapWords.ts` (`mapReadOf`) and `src/data/load.ts`: at an hour after NOW every town's chip on the Map is the field's value under the town. At NOW a place shows its own point's values (D8: "the same place must not show two temperatures").
- READ, `kit/spec/DATA.md` lines 85 and 118: a place's hourly row is the National Weather Service point forecast, `https://api.weather.gov/gridpoints/{office}/{x},{y}/forecast/hourly`.

- READ, `kit/spec/DATA.md` line 247 (the planner's ruling D8, Dec 4, 2026) and line 770: "Every other city, and every city at a later step, shows the value of the field under it." The gap is by rule, not by a slip.
- READ, `src/data/load.ts` (the seam, `easedTemp`): where NOW is a fresh reading, the forecast's error at NOW is carried into the steps after and let go evenly, so a chip one step after NOW does not jump. A chip at a later step is therefore the field's value with a share of that error, never the point forecast.

So after NOW the Map and the hourly row answer from two forecasts of two makers. They agree within a few degrees and need not be equal.

## One hour, five towns

MEASURED Dec 14, 2026. Chips: Live Map, Temperature, step 3, headline "FORECAST · MON 5 AM", head `4360e1d8`, read 2:04 to 2:09 AM MT on iPad 1194x834 and iPhone 393x852 (the field of HRRR run 2026121406, published 07:39:52Z). Hourly: the period starting 2026-12-14T12:00Z (5 AM MST), read 2:42 AM MT.

| Town | Chip, from the field | NWS hourly at the point | Grid point | Field less point |
|---|---|---|---|---|
| Boise | 31 | 32 | BOI/133,86 | -1 |
| Denver | 29 | 25 | BOU/63,62 | +4 |
| Seattle | 50 | 51 | SEW/125,68 | -1 |
| Atlanta | 58 | 59 | FFC/51,87 | -1 |
| New York | 50 | 53 | OKX/33,42 | -3 |

The towns' coordinates are those of the recorded days' manifests (Denver, Seattle, Atlanta, New York) and 43.6150, -116.2023 for Boise.

## What it means for a visitor

- MEASURED: at this hour the greatest gap of the five is 4 degrees (Denver), the least 1.
- UNKNOWN: the gap at other hours, other days and other towns. One hour of one night is no rule.
- STATED by the lead (D1616): not a fault of the far chip's head; a known difference, to be said on the Sources page.

## Words the Sources page could say (a draft, not placed)

"On the Map, temperatures after the present hour come from NOAA's HRRR forecast model. A place's hourly list comes from the National Weather Service forecast for that place. The two can differ by a few degrees."

## Sources

- NWS API, hourly forecast: https://api.weather.gov/gridpoints/BOI/133,86/forecast/hourly (needs a `User-Agent`)
- NWS API, point lookup: https://api.weather.gov/points/43.6150,-116.2023
- The published fields' index: https://brandonchurch93.github.io/Weather-App-Data/index.json
- The forecast run's description: https://brandonchurch93.github.io/Weather-App-Data/forecast/2026121406/meta.json
