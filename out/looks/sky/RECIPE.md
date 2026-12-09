# The sky's recipe

Kept by the sky's seat for "Look lock" of `kit/PROGRESS.md` (the lead's order D301 i, Dec 6, 2026). Every claim is
labelled MEASURED, STATED or UNKNOWN.

## What makes the look

- One program draws the sky and the sea's mirror of it. A part of the sky is a term of that program, never a mesh and
  never a second draw (STATED: `src/world/sky/shaders.ts`).
- `skyAir(d)`: the clear air on a line of sight (Rayleigh, haze, ozone, the light scattered many times), from the sun's
  place alone.
- `skyCloud(d, air, soft, under, shade)`: the deck of cloud, its under side `under`, the shade and rain under it.
- `skyBlendWith(d, soft, stars)`: lays the cloud over the air, then the night, the low glow, the low veil and the stars.
  A new thing in the sky is entered here or in `skyCloud`.
- `setSky(u, state)` in `src/world/sky/index.ts`: writes every uniform of the one light once a frame from the sun's
  height, the place's height, the kind and the visibility. Bodies, the sea and the glass read the same light through
  `light()` (`src/world/light/env.ts`), so a change of the sky changes them too.
- `src/world/sky/air.ts`: the script twin of every number the program works (`skyAir`, `sunDirect`, `fills`,
  `exposureOf`, `deckThrough`), so the fills and the sea read what the sky shows.

## The settings that matter (`src/world/sky/constants.ts`)

- `AIR`: the air itself (scale heights, haze, ozone, visibility). Moves every colour of every hour.
- `EXPOSURE_CURVE`: exposure by the sun's height. The level of a whole kind's hour.
- `DECK`: the deck's cover, base and top, and how much of the sky's light its under side takes.
- `DECK_SHEET`: the sun through the sheet. `depthByKind` is the optical depth of a kind's sheet (thicker is darker);
  `shareByKind` is how much of the deck a kind of broken cloud has; `slantLeast` holds the bank at the horizon.
- `DECK_SHEET.duskByKind`: the sheet at twilight (snow and ice): shares by channel of the clear zenith's light on
  every under side and in the air under the sheet. A stand-in, named as one. It reaches the fills, so it lights the
  bodies and the sea too.
- `DECK_SHEET.seenByKind`: the sheet as it is seen by day (cloudy, rain, heavy rain): a multiply by channel where
  the sheet is seen, authored as `CLEAR_DAY` is. It does not reach the fills.
- `DECK_RELIEF`: a day sheet's relief and its pale band over the line (cloudy, rain, heavy rain; ice has the band
  only). The storm's heap is called with a form of its own: thick sides, an open middle, masses half the size. To
  change the masses' darkness use `dark` and `light` of the kind, the pale strip `band` and `up`, where the sides
  begin `form.across`. It does not reach the fills. `lit` is the gain on a lit mass in the sharp sky where no type
  stands (1.8 on cloudy, 2.4 on rain; 1: none): it falls to 1 on the shade's blocks, and there the field ends over
  the band's height, so the band shows where no type is. A stand-in, named as one: the switch's words are no shade
  block, so the column over the showcase's box counts as standing type until they are.
- `LOW_GLOW.ownByKind`: a kind's glow with a light of its own (snow): the dawn under the far edge of the deck, a warm
  strip on the horizon at the sun's own bearing. A stand-in, named as one. `light` is its colour and strength,
  `reachDeg` and `heightDeg` its size, `sunDeg` the sun's heights at which it comes and goes. Its mean over the
  horizon's ring joins the horizon's fill.
- `DECK_SHUT`: the kinds whose deck is shut all round (the storm, snow, ice). A shut deck has no front: the whole
  way to its cloud lies under it.
- `AURORA`, `SHORE`: the northern lights' three sheets of rays (heights in km over the Earth, tiles in km, the
  green and the purple) and the dark shoreline under them. Only in `northern_lights`.
- `AURORA_MAP`: the map the curtains are drawn into once a frame (1024 by 384 texels, 115 degrees to each side of
  north, up by the sine of the height). The sky reads it, one read a pixel. To change the curtains' look, change
  `AURORA` and the map's program (`AURORA_CURTAINS` in `shaders.ts`); to make them sharper, the map's size.
- `CLEAR_DAY`: the authored deep blue of a clear day, by channel, where the air is seen.
- `NIGHT`, `STARS`, `DUSK`, `LOW_GLOW`, `LOW_VEIL`, `BREAK`: the night's levels, the stars, the dusk, the glow and the
  veil low over the line, the break in the cloud.
- `SHADE_FORM`, `SHADE_NEED`, `SHADE_KIND_SHARE`, `SHADE_FIELD_ON`: the soft shade behind the type (an oval on
  Desktop and iPad, a pool on iPhone) and its share by kind.
- `DECK_WALL`: the far wall of dust and of smoke (Dec 9, 2026). One soft share of the frame's noise, read at two
  scales and stretched along the wind, picks three gains by channel (dark, mid, light) on the seen sky. A row of
  numbers per kind; a kind with no row has a light gain of 0, 0, 0 and is as it was. Fitted by four spots of 40 px
  beside the approved Showcase Dust and Showcase Smoke (Desktop, no type). Dust's light gain is 0.35 of its fit, the
  most the type's judge takes with no more lines under their ground's limit than before; Smoke keeps its whole fit
  and its type has the soft shade (`look.shade.kinds`). Smoke's pale band over the line is its row in `DECK_RELIEF`.
  Still wrong beside the pictures: level streaks where they have billowing masses; no near black smoke and no column
  behind Smoke's sun; no specks and no slant in Dust, whose air low over the line is one even tan where the
  picture has dark masses at left and a lit edge of blown sand; on iPhone Smoke's pale band ends in a level edge
  against the sea. Dust's lean falls with the height (`lean: [0.45, -0.45, 0.72]`, the lead's ruling of 5:19 AM MT,
  Dec 9, 2026) so its share is never held at 0 low over the line; iPad and iPhone have their own mid and light
  (`byLayout`, 0.6 and 0.8 of the row's) for the type's ground.
- `DECK_WALL.byKind.hot`: the low sun's air of a hot evening on the same road (Dec 9, 2026; the lead's ruling of
  4:51 AM MT). The wall's block stands after the clear branch so a clear kind's air can take it. One row: amber gains
  with next to no grain, fitted by the tools' three boxes (whole, sky, sea) beside the approved Showcase Hot on
  Desktop at the kind's test hour (the sun 11.7 degrees up). `sun: [-6, 0, 12, 20]` bounds it by the sun's height in
  script: whole from 0 to 12 degrees, its gains go to 1, 1, 1 by 20 degrees and by 6 under the horizon, and outside
  them the program does not work it, so a hot noon, the Map at 13:00 and the night are as they were. iPad has its own three gains (`byLayout`), the largest at which
  the type's judge reads every line over its ground's limit. Still wrong beside the picture: the middle is a dark
  amber for the picture's blown gold (the glare round the ball is the world's); a cool lilac streak lies level across
  the amber; the near sea on Desktop stays navy low in the frame; the lean to the left is half there; iPad's own row
  is a duller brown; a morning with the sun before the camera reads red.

## What was tried and failed

- The far wall with its whole fitted light on Dust: the type's judge read 87 lines under their ground's limit on the
  three layouts where the tree read 31 (MEASURED on `64ff69bc`). Naming Dust and Smoke deeper in the shade (0.7,
  0.9) held Desktop and iPhone and failed iPad. Dust at 0.35 of its light with Smoke named in the shade reads 20.
- Dust's lean rising with the height (`0.75, 0.7, 0.36`): the share was held at 0 from 125 px over the line down to
  it on Desktop and the sky there was one flat dark value (43, 16, 1) with a hard level edge (MEASURED on
  `16c5da20`). A pale band's row for it made a lilac belt. A lean of `0.75, -0.6, 0.62` cured the bar and left the
  upper left 32 of 255 under the picture's level; `0.75, 0, 0.5` brought the bar back at a third of the width.
- Dust's new lean with the row's own mid and light on iPad and iPhone: the type's judge read 11 lines under their
  ground's limit on iPad and 6 on iPhone (lab cell d4); with their own rows 2 and 1 (lab cell d5).
- Hot's row at every hour (no bound): at 12:00 and at 16:00 the sky was an olive brown fog and the Map at 13:00 took
  the cast (MEASURED on `16c5da20`, lab cell h7); the night at 23:00 was equal with or without it.
- Hot's upper height at 30 degrees: 18:30 was a grey brown mud (lab cell h9). At 20 degrees 17:30 and 18:30 are the
  clear afternoon by the pixel and the passage (18:52, 19:00) is a dusty mauve for about 40 minutes (lab cell h10).
  The dark gain leaving by the square of the share moved the top of the sky 4 to 6 levels and cost 7 B: dropped
  (lab cell h11).
- Hot's row with its full gains on iPad: the type's judge read 9 lines under their ground's limit there, 5 at 0.7 of
  the light; iPad's own gains read none.
- The deck's under side lit by the sky's light alone: right for the rainbow's low sun, a navy night at midday for
  every deck kind (MEASURED: seen light 0.020 against approved Cloudy's 0.254).
- A broken layer as an even wash with the true numbers (share 0.02, least sine 0.022 from a base at 1.5 km over a
  round earth): the top of the frame greyed by 60 levels of red of 255 against approved Partly Cloudy (MEASURED on a
  trial). The numbers in use are authored and say so.
- The shade field's pool with a ceiling by the place's level alone: snow at noon on iPhone still moved 56 of 255 at
  its worst place (MEASURED). Holding each need to the frame's own depth brought it to 34.
- The day sheet's blue as a share of the clear zenith's light added to the sheet (as the twilight's is): it reached
  the fills and the showcase cloud stood blown white (MEASURED on a trial: cloudy's sheet at 181, 195, 212 against the
  picture's 133, 151, 175). The day's tint is a multiply where the sheet is seen and stays out of the fills.
- The twilight's light on the sheet's own under side alone: the bank's masses under it stayed dark and stood as a
  navy wedge toward the sun. It is added to every under side alike and to the air under the sheet.
- The northern lights as nine reads of noise a pixel: a Desktop frame went from 7.7 s to 15.3 s on the build
  machine (MEASURED at frame 240). Fault 143. They are drawn into a map of their own now (`AURORA_MAP`).
- Level steps through the layer (a march): they showed as level bars. The deck is laid once with two more reads
  toward the sun.

## Cost

- The whole sky program on a frame: UNKNOWN in ms on a visitor's machine; on the build machine (software drawing)
  see the report of the head that carries this file.
- `DECK_SHEET`: one multiply and one add per sky pixel in `skyCloud`; in a kind of broken cloud one power per sky
  pixel more (STATED from the code).
- The program's size is the tight budget: 592 kB of 600 compressed at head `b3eed13d` (MEASURED by
  `node tools/hostcheck.mjs`). Shader comments count.

## How another unit takes it

- A new part of the sky: a named setting in `constants.ts`, its number worked in `air.ts`, handed by `setSky` as a
  uniform (declare it in `SKY_DECLARE` of `shaders.ts`, add its name to `SKY_NAMES` in `panorama.ts`), one term in
  `skyCloud` or `skyBlendWith`, a test `tests/sky-<name>.test.ts`, its row in `parts/PARTS.json`, and its name in
  `SKY_PARTS` of `src/world/sky/parts.ts` so the stand-in's box is gone.
- A unit that needs the sky's light imports nothing of the program: it reads `light()` and `env()` of
  `src/world/light/env.ts`. For a number in script, import from `src/world/sky/air.ts`
  (`import { fills, sunDirect, exposureOf } from '../sky/air'`).
- The soft shade behind type: `shadeSceneLine('col')` of `src/world/shared/shade.ts` in a body's own program.
