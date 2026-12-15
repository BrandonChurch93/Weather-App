# One place, one temperature for an hour

Begun as a lab cell by the lead's D1634 of Dec 14, 2026; taken toward a head on terms by D1728 the same morning.
Not for main until the lead says so.

## The fault

SEEN on Live, Dec 14, 2026, the Map's Temperature layer at MON 5 AM: Denver's chip read 29° while Denver's own
Hourly row read 25° for the same hour. The chip read the HRRR field under the city; the row is the National Weather
Service point forecast. Five places that night, chip against row: Boise 31 and 32, Denver 29 and 25, Seattle 50 and
51, Atlanta 58 and 59, New York 50 and 53.

## The form

`src/data/load.ts`, `ownHourF` in `setValues`: on a Live page, a place whose own hours are held (the place on screen
and the saved places) reads at a step the temperature of `hour[step + 1]` of its own row, as the Hourly row writes
it, with no easing. Past the row's last hour, and for every city with no row, the chip stays the field's (eased
from NOW as before). The colour of the layer is the field's at every step.

Decided in this head, for the lead to overrule:

- Live alone. The made day and the recorded days keep the field on every chip, so the film is not touched.
- Temperature alone. Wind and cloud chips stay the fields'.
- No easing on an own hour: the Hourly row has none, and the two must read the same. This names the number alone.
  At a step of the time bar the chip crosses as every chip does (the first part of the step's beat): the cross is the screen's own
  (`src/ui/screens/map.tsx`, lines 234 to 249) and reads the two steps' written values, whoever wrote them.

Held by `tests/chip-own-hour.test.ts` (7 cases; 2 of them red on the code before this change).

## What the kit says today

`kit/spec/DATA.md` D8 (lines 247 and 770): every city at a later step shows the value of the field under it. If this
form is taken, that sentence needs the lead's change: "but a place whose own hourly forecast is held shows that".

## The Sources line (a draft, not laid in)

"On the Map, the place on screen and your saved places show their own hourly forecast at later hours; every other
city, and the colors, show NOAA model data."

Not laid in: the credit lines are held word for word to `kit/spec/DATA.md` 12.4 by `tests/copy.test.ts` line 138,
and the spec is the lead's. Where it would go: a row of 12.4 in the spec; `src/ui/copy.ts` after line 373
(`credit.weatherService`); `src/ui/screens/sources.tsx` line 38 (`creditLines`).
