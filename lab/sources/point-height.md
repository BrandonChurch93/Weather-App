# A place whose forecast cell stands far above its people (a read, nothing built)

A lab note of Dec 14, 2026. No line of the program and no baked file changed for it. It follows
`lab/sources/humidity-now-step.md`, way on (3).

## What a visitor sees

SEEN on Live, Dec 14, 2026, 2:20 PM MT, Anchorage, Alaska, the Humidity page: 86 at NOW, then 67 at every hour
from 1 PM to 7 PM. NOW is the report of an airport at the coast. The hours are the forecast of a cell in the
mountains. Everything of that place that comes from the forecast (the Hourly row, Tonight, the Week, the Map chip
at a later hour) is the mountain's weather, not the city's.

## The cause (READ and MEASURED)

- READ: the place file holds one point a place, the Census Bureau's internal point of the place's whole area
  (`pipeline/places/README.md`). For a city that is one with its county, that area is the county.
- MEASURED, 2:26 PM MT: the Anchorage point 61.1743, -149.2843 is in cell AER 154,235 at 3,350 ft. Its first
  station, PABV, is at 95 ft and read 17.6 F and 85.5 percent. The cell's hours read 11 F and 67 to 72 percent.

## How many places (MEASURED, 2:29 to 2:32 PM MT, `node lab/sources/point-height.mjs data/places/places.json 100 5000`)

Every place of 100 square miles of land or more with 5,000 people or more: 112 places. For each, the height of
the forecast cell of its point and the height of the first station the Weather Service lists for that point.

| Cell above the first station by | Places |
| --- | --- |
| 2,000 ft or more | 3 |
| 1,000 ft or more | 3 |
| 500 ft or more | 7 |
| 300 ft or more | 11 |

The three:

| Place | People | Land | Cell, height | First station, height | First hour | Report |
| --- | --- | --- | --- | --- | --- | --- |
| Anchorage, AK | 289,600 | 1,707 sq mi | AER 154,235, 3,350 ft | PABV, 95 ft | 11 F, 72% | 18 F, 86% |
| Juneau, AK | 31,572 | 2,703 sq mi | AJK 197,167, 2,398 ft | PAJN, 20 ft | 32 F, 98% | 43 F, 87% |
| Anaconda, MT | 9,811 | 737 sq mi | MSO 128,91, 8,465 ft | MTGTL, 6,338 ft | 24 F, 99% | 32 F, 78% |

The next four are 505 to 786 ft apart (Black Forest, CO; Henderson, NV; Scottsdale, AZ; Peoria, AZ) and their
first hour stood 1 to 8 F from the report. One place is the other way about: Lucerne Valley, CA, whose first listed
station is a mountain station 3,902 ft above the cell.

NOT MEASURED: the 31,962 places under 100 square miles or under 5,000 people. A small place in steep country can
have the same fault from the 1.6 mile cell alone; this count does not see it.

## A mend with a government source (MEASURED, not built)

The Census Bureau publishes the 2020 center of population of every county:
https://www2.census.gov/geo/docs/reference/cenpop2020/county/CenPop2020_Mean_CO.txt (no key). For a city that is
one with its county that is the middle of where its people live.

| Place | County center of population | Its cell, height | First hour there |
| --- | --- | --- | --- |
| Anchorage, AK | 61.1915, -149.7923 | AER 145,235, 210 ft | 12 F, 85% |
| Juneau, AK | 58.3602, -134.5330 | AJK 191,164, 48 ft | 38 F, 93% |
| Anaconda, MT | 46.1359, -112.9556 | MSO 134,92, 5,410 ft | 38 F, 70% |

At Anchorage the humidity of the first hour would stand 1 point from the report in place of 14 to 19.

## Built on a lab head by the lead's D1848 (MEASURED Dec 14, 2026, 3:02 to 3:19 PM MT)

`pipeline/places/bake.mjs` holds the three points in its table of points written by hand (`POINTS`, where San
Francisco already stood); the bake gives the old file byte for byte without them and six numbers apart with them.
`src/data/shippedTowns.ts` is written again by its script (Anchorage's two numbers). Nothing else changes: no NOW
reading, no line of the program, no recorded set.

| Place | Cell before | Cell after | First station before | First station after |
| --- | --- | --- | --- | --- |
| Anchorage, AK | AER 154,235, 3,350 ft | AER 145,235, 210 ft | PABV, 95 ft | PAMR, 138 ft |
| Juneau, AK | AJK 197,167, 2,398 ft | AJK 191,164, 48 ft | PAJN, 20 ft | PAJN, 20 ft |
| Anaconda, MT | MSO 128,91, 8,465 ft | MSO 134,92, 5,410 ft | MTGTL, 6,338 ft | DRLM, 4,680 ft |

No moved point's cell is 2,000 ft or more from its first station: 72 ft, 28 ft and 730 ft.

SEEN on Live, the Now page, main at 3:02 to 3:06 PM MT and the head at 3:14 to 3:19 PM MT:

| Place | NOW, both | Hours before | Hours after |
| --- | --- | --- | --- |
| Anchorage | 18, light snow | 10, 9, 9, 9, light snow | 13, 14, 13, 12, light snow |
| Juneau | 43, rain | 32, 32, 32, 31, snow | 38, 38, 37, 36, heavy rain then light rain |
| Anaconda | 32, cloudy | 26, 25, 25, 25, said as blizzard | 39, 37, 36, 34, mostly cloudy |

Anchorage's Humidity chart: 93 at NOW then 67 before; 84 at NOW then 80 after. The NOW figure moved because the
first station of the new point is Merrill Field in the city, not Birchwood; each is the station's own report.

What the move does not change (READ): the place's name and id (they come from the gazetteer's name), its people,
its land, its time zone, and so its Search row and its order in Search. What it does change: the forecast, the
station list, which warning shapes hold the place (a warning is matched by the place's point), the distance used
by "near me" (9 to 17 miles), and for Anaconda the spot of its Map chip when it is the place in view or a saved
place (9.4 miles on the country map; the pixels were not measured). Anchorage and Juneau are off the country map
and have no chip of their own.

## Ways on, as first written (way 2 is the one built above)

- (1) Leave it. Three places of 32,074; Anchorage is the one many people open.
- (2) In the bake, give these three places the county's center of population as their point. The point then also
  moves the Map chip, the station list and the distance to "near me" by 9 to 17 miles toward the city (MEASURED: Anchorage 17.0, Juneau 12.9, Anaconda 9.4), which is
  where a visitor expects them. Cost: three numbers change in `data/places/places.json`, no new field.
- (3) Keep the point and add a second point used for the forecast alone. More bytes and a new field in the spec.

DATA's pick is (2). It needs the lead's word because it changes a baked file and the place rule of the spec.
