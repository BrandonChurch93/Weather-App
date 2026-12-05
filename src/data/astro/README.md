# The sun and moon module

`src/data/astro/` gives every sun and moon value of the app, in both data modes (`kit/spec/DATA.md`, section 5). It is built on Astronomy Engine (`astronomy-engine` 2.1.19, MIT licence), the one source for these values.

Import from `src/data/astro` (the folder's `index.ts`). The names below are fixed: other code builds on them.

## The two inputs

- An instant: `InstantMs`, milliseconds since the Unix epoch, UTC. It is the same number as `WorldInstantMs` in `src/core/time.ts`.
- A place: `Place`, `{ latDeg, lonDeg, heightM? }`. North and east are positive. `heightM` is the ground's own height in metres (5.2, D16); absent, it is 0.

Every function is a pure function of those two. None reads a clock, draws a random number or makes an outside call. Every value keeps its full precision: rounding to the minute or the percent, and the words, belong to the units module.

## What it gives

| Name | Gives | Used for |
|---|---|---|
| `sunPosition(ms, place)` | `SkyPosition`: `altitudeDeg`, `azimuthDeg` (with normal refraction), `altitudeTrueDeg` (no refraction) | where the sun stands and where light comes from (5.6); rules 3 and 4 of 4.5 |
| `moonPosition(ms, place)` | `SkyPosition` | where the moon stands (5.6); the moon rule (4.7) |
| `isDay(ms, place)` | true when the sun's centre is higher than -0.833 degrees | day or night (4.2, D10) |
| `sunTimes(ms, place)` | `SunTimes`: `sunIsUp`, `sunriseMs`, `sunsetMs`, `next`, `daylightMs`, `daySunriseMs`, `daySunsetMs`, `firstLightMs`, `lastLightMs` | the Sun readings of 3.7, with the rule of D43 from sunset to sunrise |
| `nextSunrise`, `nextSunset`, `previousSunrise`, `previousSunset` `(ms, place, limitDays?)` | an instant, or null when none lies within `limitDays` (1 unless said) | "until the next sunrise" (3.7), hour lists |
| `moonPhase(ms)` | `MoonPhaseState`: `phaseAngleDeg`, `litFraction` (0 to 1), `name` | the Moon reading and line (3.7, 5.5) |
| `moonPhaseName(phaseAngleDeg)` | one of the eight names of 5.5 | the same |
| `moonBrightSideDeg(ms, place)` | degrees counter-clockwise from straight up, as seen in the sky | the lit side of every drawn moon (5.6) |
| `moonState(ms, place)` | `MoonState`: the position, the phase and the bright side in one | the sky and the sculptures |
| `moonTimes(ms, place)` | `MoonTimes`: `moonriseMs`, `moonsetMs` (null when none in the next 24 hours), `nextFullMoonMs` | the Moon facts (3.7) |
| `nextMoonrise`, `nextMoonset` `(ms, place, limitDays?)`, `nextFullMoon(ms)` | an instant | the same |
| `sunTrack`, `moonTrack` `(fromMs, toMs, steps, place)` | `TrackPoint[]`, `steps + 1` points with both ends | the Sun page's arch and the Moon page's arc (5.6) |
| `subsolarPoint(ms)`, `sunAltitudeFromSubsolar(sub, latDeg, lonDeg)` | the point under the sun; the sun's true height at any point from it | the map's line between day and night, where the height reads -0.833 (5.6) |
| `skyDirection(altitudeDeg, azimuthDeg)` | a unit vector `[east, north, up]` | placing a body or a light |
| `trueBow(sunAltitudeDeg, sunAzimuthDeg)` | `TrueBow`: centre, top, feet, the two radii | where the true bow stands (4.5); it does not decide whether there is one |

Settings exported with them: `DAY_SUN_ALTITUDE_DEG`, `LIGHT_EDGE_ALTITUDE_DEG`, `EVENT_SEARCH_DAYS`, `BOW_OUTER_RADIUS_DEG`, `BOW_INNER_RADIUS_DEG`. All settings live in `settings.ts`.

## Which altitude

- `altitudeDeg` is the position of 5.2, with normal refraction. It is what is drawn, and what the rules that speak of the sun's or the moon's altitude read (4.5, 4.7).
- `altitudeTrueDeg` is the height of the body's centre with no refraction. Day or night (4.2) and first and last light (5.2) read it.

## From sunset to sunrise (3.7, D43)

`sunTimes` needs no time zone. From sunrise to sunset `sunriseMs` and `sunsetMs` are the running day's. From sunset to sunrise `sunriseMs` is the next sunrise, `sunsetMs` is the sunset just past, `daySunriseMs` and `daySunsetMs` are the two ends of the day that next sunrise begins, and `firstLightMs` is the first light before it. The length shown is worked by the units module from `daySunriseMs` and `daySunsetMs` as shown; `daylightMs` is the same length at full precision.

A value is null when the sky gives none: no sunrise or sunset in the next 24 hours, or a night in which the sun never stands 6 degrees under the horizon.

## One answer for one event

The library finds an event to a tenth of a second, and the last hundredths depend on where its search began. Each event found is therefore looked for once more from a start that depends on the event alone (`settings.ts`, `SETTLE_LEAD_MS`), so a sunrise asked for at noon and at dusk is the same number to the millisecond, and the minute shown cannot flip as the clock moves.

## Cost

A position is a few hundredths of a millisecond. `sunTimes` and `moonTimes` each take about a millisecond: ask for them when the instant or the place changes by enough to matter, not for every frame.

## Tests

`tests/astro.test.ts` holds every test value of 5.3, 5.4 and 10.10, within the tolerances of 5.4: 0.05 degree for angles, 2 seconds for instants, 0.2 points for the lit share, and the text the app shows exactly.
