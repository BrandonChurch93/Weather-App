# The Humidity chart's step from NOW to the first hour (a read, nothing built)

By the lead's D1680 item 4 of Dec 14, 2026. A note of what was read; no line of the program changed for it.

## What was seen

SEEN on Live, Dec 14, 2026, about 4:55 AM MT, Anchorage, Alaska, the Humidity page: the chart read 93 at NOW and 73
at the first forecast hour, then 74, 73, 71, 74, 75, 72.

## The cause, in the program (READ)

- `src/data/values.ts` line 475: the hours' humidity. Hour 0 is `humidity?.value`; every later hour is the hourly
  forecast's `relativeHumidity` for that hour, or the grid's layer where the period has none.
- `src/data/values.ts` line 399: `humidity` is the station ladder's reading (the ladder is lines 340 to 361): the
  latest sound report of the first of the place's four stations that has one.
- `src/data/values.ts` line 637: the chart's column 0 (`hour[0].hum`) is hour 0, the columns after it the hours.
- Nothing blends the two. NOW is a station's report; the next column is the model's hour. The same is true of the
  Wind chart (line 474).

## The cause, at Anchorage (MEASURED from the sources, Dec 14, 2026, 5:05 to 5:10 AM MT)

Two things add up there, and the second is the larger.

1. Station against model. At the city itself (61.2181, -149.9003; grid AER 143,236; 98 ft) the hourly forecast
   read 89, 87, 84, 83, 80 from 2 AM AKST, while the airports read 93 to 96 (PABV 92.7 at 11:35Z; PALH and PANC 95.6).
   That is a step of about 6.
2. The place's point. The place file holds the Census point of the Municipality of Anchorage (1,707 square miles):
   61.1743, -149.2843. The National Weather Service puts that point in grid AER 154,235 at 3,350 ft (1,021 m), in the
   Chugach range, 24 miles east of the airport. Its hourly forecast read 76, 73, 74, 73, 71, 74 from 3 AM AKST: the
   chart's hours. The four stations of that point are PABV (95 ft), PAMR, PALH and PANC, all at the coast; none
   stands near the point's height, so the list's order stands and PABV's 92.7 is the 93 at NOW.

So at Anchorage NOW is a valley airport and the hours are a mountain cell. The same holds for every reading of that
place that comes from the forecast (the Hourly row, Tonight, the Week).

## Ways on, for the lead to rule (none built)

- (1) Leave the chart; it shows what each source says.
- (2) Ease the station's offset out over the first hours of the chart (NOW keeps the report, the gap closes by hour
  3 or so). It hides the seam; it does not mend a place whose point is on a mountain.
- (3) For places whose Census point stands far above or far from their people (the Alaska municipalities are the
  plain case), ask the forecast at a populated point. That is a change to the place file's bake, with its own count
  of how many places it touches.
