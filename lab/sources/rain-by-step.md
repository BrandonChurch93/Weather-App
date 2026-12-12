# The Rain layer by the hour: the data's half

Written Dec 11, 2026, 5:16 PM MT, by the data's seat, on the lead's word of 5:09 PM MT ("the rain field and the storm cell by step").

## What the kit says

- READ, kit/spec/MOTION.md 8.1: "The time shown (the knob on the time bar) decides where clouds, rain, storms, colours and the edge of night are."
- READ, kit/spec/MOTION.md 8.2, Storm cells: "A cell stands where its storm is at the time shown and moves only when the time shown moves (the Atlanta storm, NE at 25 mph)."
- READ, kit/spec/DATA.md 6.5: a `rain` file over 60 minutes old is not drawn; the NOW step falls to the forecast's rain for the hour.

## What is handed

1. `readRainAtStep(instantMs, step, json, bytes)` in `src/data/fieldDoor.ts`. One picture of the rate of rain (mm an hour, `meta.layers.rain`, 900 by 530 cells on the showcase day) and where it is from:
   - step 0: the radar's newest picture (`from: 'radar'`); with none, the forecast's rain of the hour NOW stands for;
   - a later step: the forecast's rain of that step's hour (`from: 'forecast'`, `validMs` the hour).
   The shipped day first, else the data repository through the open door, as the other reads of that file.
2. `storm[<id>].lat` and `storm[<id>].lon` in the values of a Map address with a step: the storm's place of NOW carried along its own way at its own speed for the hours between NOW and the step's hour (`stormPlaceAt`, `src/data/storm.ts`). Past the warning's end the two are not told, so the Map's scene, which stages a cell only where a place is told, stages none. `ids('storm')` is not shortened.

3. `readMapHourAtStep(instantMs, step, values, place, json, bytes)` and, for a drawer that draws every frame, `mapHours(json, bytes).at(instantMs, step, values, place)` (null until the hour is read), both in `src/data/fieldDoor.ts`. This is the door the land's seat named at 5:17 PM MT: numbers, not a picture. `storms`: each storm the values list, `inForce` or not, with its `lat` and `lon` at that hour. `place`: over the place handed (the Map's own place, Denver on the showcase day) the share of the sky covered (0 to 1) and the rate of rain in inches an hour. `rain`: the picture of item 1, for a land that darkens where it rains.

4. `map.cloud_share` and `map.rain_rate` in the values of a Map address on the Rain layer at a step past NOW (the stage's ask of 5:26 PM MT, so that no stager awaits a read): the same two numbers as `place` of item 3, over the address's place at the address's step. At a step past NOW: not told until read, nor where the field has no word. At NOW (since the next head, MEASURED on a Live page of 5:53 PM MT, Dec 11, 2026: the stage drew a raining cloud over a clear Denver): the place's own air with no read, `air.cover` over 100 and `air.rain`; with no rate given, 0 where the place's kind is not a rain kind and not told where it is. Read once a set, place and step (`loadHour`, `src/data/source.ts`): two pictures a step on a Live page.

## What was decided by the seat

- A storm is shown at the hour its warning ends and not after it. On the showcase day the warning ends at 11 PM EDT, which is step 1: the cell stands at NOW, stands about 33 miles north-east at step 1, and is gone from step 2 on.
- Nothing is invented after the end of a warning: the forecast's rain field carries the weather from there.
- The place's two numbers are read on the Rain layer alone and not at NOW, so a Live page's first Map and its other layers cost no call more than before (tests/source.test.ts, the lawful minute of the Map, stands as it was).

## What is still short

- No drawer reads `readRainAtStep` yet: the world's Rain layer is the land's and the stage's.
- The radar's picture and the forecast's are of different sources; step 0 to step 1 has no seam (the Temperature layer has one, `lab/sources/step-seam.md`).
- The place moves by whole steps of the values; the glide between two steps is the scene's.
- The fog bank of the Pacific Northwest coast (MOTION 8.2) has no data behind it.
