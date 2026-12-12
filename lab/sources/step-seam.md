# The seam of the Map's time bar between NOW and the hour after

Written Dec 11, 2026, 3:31 PM MT. Every line is labelled MEASURED, STATED or READ.

## What a viewer saw

- MEASURED by FILM on Preview 07, film frames 3084 and 3086 (the recorded day `20261206T0001Z`, Sat Dec 5, 5:01 PM MT, Rain layer): New York 64 at NOW and 54 at step 1; Phoenix 61 to 54; Atlanta 72 to 66; Los Angeles 66 to 61.
- MEASURED by me on main 39cb20b6 with `SEAM_TABLE=1 npx vitest run tests/step-seam.test.ts` (the values of `city[<id>].temp`, NOW then steps 1 to 6):

| Town | NOW | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Denver | 34 | 34 | 34 | 34 | 33 | 33 | 32 |
| Seattle | 50 | 47 | 46 | 46 | 45 | 45 | 44 |
| San Francisco | 58 | 54 | 53 | 53 | 53 | 52 | 51 |
| Los Angeles | 66 | 61 | 59 | 58 | 56 | 55 | 54 |
| Phoenix | 61 | 54 | 52 | 50 | 48 | 47 | 46 |
| Chicago | 51 | 50 | 50 | 49 | 48 | 48 | 49 |
| New York | 64 | 54 | 52 | 51 | 48 | 45 | 44 |
| Atlanta | 72 | 66 | 65 | 64 | 63 | 63 | 62 |
| Minneapolis | 42 | 42 | 42 | 42 | 43 | 43 | 43 |
| Miami | 78 | 76 | 76 | 76 | 76 | 76 | 75 |
| Dallas | 80 | 72 | 71 | 71 | 72 | 72 | 71 |

## The cause

- READ in `src/data/load.ts` and `kit/spec/DATA.md` 3.8 (ruling D8) and 7.6: at NOW a saved place shows its station's reading and every other city the `now` field under it; at a step every chip shows the `forecast` field.
- MEASURED in `data/recorded/20261206T0001Z/fields/index.json`: the `now` field is the 22Z run's, valid 23:00Z (61 minutes before the instant). The `forecast` fields are the 18Z run's (made 19:37Z, over 4 hours before); step 1 is its hour 01:00Z.
- MEASURED off those pictures at New York: the `now` field 59, the 18Z run 54 for 00Z and 53 for 01Z. The station read 64. So the fall of 10 is three things: the station against the field (5), the newer run against the older (5), and one real hour (1).
- So FILM's reading is right, and it holds for every city, not the saved places alone (Dallas, no saved place: 80 to 72).
- Minneapolis: MEASURED 42 at NOW and 42 at step 1 in the values. Its chip going from the map at step 1 is not the data's: it is the frame's placing of the chips.

## What the kit asks

- READ, DATA.md line 714: "Step 0 is NOW. Step k is the whole hour nearest to the instant, plus k hours." and 7.6: "At a step other than 0 every chip shows the field's value." D8: a place reads the same on Now, Map and Places at NOW.
- The kit names no rule for the seam. It makes the seam itself: a reading at NOW, a forecast after.

## The mend, a first form

- The forecast's own picture for the hour of NOW is read with the steps (one more picture a layer). What a chip shows at NOW less that value is the forecast's error there. It is carried into the steps and let go evenly over 6 hours (`STEP_SEAM_HOURS`): step k shows forecast(k) + error x (1 - k/6). From step 6 on the chip is the forecast's own.
- Temperature alone. Wind and cloud are left as they are.
- MEASURED on the head, the same table:

| Town | NOW | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Denver | 34 | 33 | 33 | 33 | 33 | 33 | 32 |
| Seattle | 50 | 49 | 47 | 47 | 46 | 45 | 44 |
| San Francisco | 58 | 57 | 55 | 55 | 54 | 53 | 51 |
| Los Angeles | 66 | 62 | 60 | 59 | 56 | 55 | 54 |
| Phoenix | 61 | 57 | 54 | 52 | 49 | 48 | 46 |
| Chicago | 51 | 51 | 51 | 50 | 48 | 48 | 49 |
| New York | 64 | 62 | 58 | 56 | 51 | 47 | 44 |
| Atlanta | 72 | 70 | 68 | 66 | 65 | 64 | 62 |
| Minneapolis | 42 | 42 | 42 | 42 | 43 | 43 | 43 |
| Miami | 78 | 78 | 77 | 77 | 77 | 76 | 75 |
| Dallas | 80 | 78 | 76 | 75 | 74 | 73 | 71 |

- What it does not mend: a real fall at sunset stays (Los Angeles 66 to 62, the forecast's own 65 to 60).
- CORRECTED at 4:10 PM MT: "the colour of the Temperature layer still steps from the `now` picture to the forecast's" was wrong. READ on main 0a70e2c9: `src/scenes/map/index.ts` handed the world the layer and no step, and `src/scenes/map/land.ts` read the Temperature picture once. The colour did not step at all.
- It departs from 7.6's sentence for steps 1 to 5 (the chip is not the field's bare value there). DECIDED BY ME, Dec 11, 2026; the lead may rule otherwise.

## The lead's ruling (D526, Dec 11, 2026, 4:04 PM and 4:11 PM MT)

- STATED by the lead: the seam is accepted as a departure from `kit/spec/DATA.md` 7.6 line 770 (also `kit/spec/SCREENS.md` line 465 and DATA.md 3.8 line 240), recorded as D526 in `kit/PROGRESS.md`, on three conditions.
- Condition 1, only on a fresh reading. READ in `src/data/stepSeam.ts` and `src/data/load.ts`: a saved place's own reading carries into the steps unless it is marked stale (the station ladder's step 3, DATA.md 3.2); a city that shows the field carries only where the field is of the `now` family and valid within 90 minutes of the instant (`STEP_SEAM_FRESH_MS`; DECIDED BY ME: the ladder's own 90 minutes). With no fresh reading the forecast stands as it is. MEASURED on the recorded day: the `now` field is 61 minutes old, so it is fresh.
- Condition 2, one rule for chips, headline and colour. READ: `src/data/stepSeam.ts` holds the rule once (`easedTemp` for a chip, `easedTempPicture` for the Temperature picture, cell by cell); `src/data/fieldDoor.ts` `readTempAtStep` hands the picture of a step; LAND's `agent/map-step` hands the world the hour of the bar (`values.hours` on `map.slab`), and `temp()` in `src/scenes/map/land.ts` reads through `readTempAtStep`. The headline and its line are hidden away from step 0 by the kit (SCREENS.md line 465), so no rule of theirs steps.
- Condition 3: this note.
- The Cloud banks step by the same hour: at a step they are the forecast's field of that hour (`readLayerAtStep`), crossed from the one before.

## What is still short

- A cell where any of the three pictures holds no data keeps the forecast's own, so a coast can show a thin line at steps 1 to 5. NOT MEASURED on a picture yet.
- The cloud and wind layers have no seam of their own: their step 1 is the forecast's hour as it stands.
- On a Live page each step of the Temperature layer is up to three pictures through the door the first time (the step's, the hour of NOW's, NOW's). They count under the page's ceiling of calls.
