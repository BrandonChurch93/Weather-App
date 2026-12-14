# The made day's humidity at the join of the reading and the hours

A lab head by the lead's D1742 of Dec 14, 2026, item (c). Not for main until the lead rules on the pane.

## The fault

The Humidity chart's first column is the place's reading (NOW); the columns after it are the hourly forecast
(`src/data/values.ts`: the columns are `hour[0]`, then `hour[2]` to `hour[8]`). On the made day three of the five
places stepped more than 5 points between the first and the second column. COUNTED on main 304ddf4d, Dec 14, 2026,
6:27 AM MT: Seattle 96 then 82, New York 58 then 67, Nampa 24 then 31. Denver (71 then 70) and Atlanta (79 then 82)
did not.

On Live and on a recorded day the same step is a true join of two sources (the station's report, then the point
forecast) and stays as the sources give it (D1742 b). The made day is authored, so its hours are ours to make.

## What was free

`kit/spec/DATA.md` line 918 leaves the made day's hours free to author within 10.2, with the first period matching
10.6. 10.6 (lines 1015 to 1020) fixes the readings; it fixes no hourly humidity. The approved pictures show the
Humidity page for Denver alone, and Denver's hours are not changed.

## The form

`pipeline/showcase/sets.mjs`: a place may name `humidityJoin`, a count of hours. `pipeline/showcase/build.mjs`: when
it is named, the hours before it run straight from the place's reading to the value the place's own curve has at
that hour; from that hour on the curve stands as it was. The reading itself is never changed.

- Nampa, join at hour 6: 24 25 28 32 35 39 42 45 46 48 (was 26 29 31 33 36 39 42).
- Seattle, join at hour 10: 96 96 96 96 96 96 97 97 97 97 (was 80 80 82 84 85 87 89 91 93 95 97).
- New York, join at hour 6: 58 59 62 66 69 73 76 78 78 78 (was 60 63 67 69 71 74 76).

The chart now reads, first column to last: Nampa 24, 28, 32, 35, 39, 42, 45, 46; Seattle 96, 96, 96, 96, 96, 97,
97, 97; New York 58, 62, 66, 69, 73, 76, 78, 78. The largest step at the join is 4 points.

Six baked files change: `data/showcase/day/grid/` and `data/showcase/day/hourly/` for `nampa-id`, `new-york-ny` and
`seattle-wa`. Held by `tests/day-join.test.ts`.

## The wind steps, not touched

The Wind chart steps at the same join for two places: Atlanta 18 then 4, New York 9 then 4. Neither was authored on
purpose. The NOW winds are fixed by 10.6 (Atlanta 28.97 km/h under its storm, New York 14.48 km/h); the hours come
from the builder's default breeze. A join for wind would change the hourly wind the Map's wind layer draws on the
made day, so it is left for a ruling and nothing is built.

## Seen on the pane, Dec 14, 2026, 11:20 AM MT

Desktop, the made day, main f21aa1e8 beside this head. Seattle 96, 96, 96, 96, 96, 97, 97, 97 (was 96, 82, 84, 85,
87, 89, 91, 93); New York 58, 62, 66, 69, 73, 76, 78, 78 (was 58, 67, 69, 71, 74, 76, 78, 78); Nampa 24, 28, 32, 35,
39, 42, 45, 46 (was 24, 31, 33, 36, 39, 42, 45, 46).

Two things a visitor sees change with it, for the ruling:

- Seattle's fact "Lowest tonight" reads 96% (was 82%).
- Seattle's chart scales to its own range, so the single point from 96 to 97 at 12 AM is drawn as a full step of
  the line. A shallow dip (96 down to 92 by the fourth hour and back to 97 by the tenth) would draw as a gentle
  curve and keep every step under 2 points; not built.
