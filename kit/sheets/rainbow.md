# Unit sheet: `rainbow` (the look sample)

How to read this sheet. It copies what the kit files say about this one unit and adds nothing. Every row ends with its source: the file and the heading. Where this sheet and a kit file differ, the kit file is the plan (lead's brief for this sheet, Dec 4, 2026, 11:50 PM MT). Labels MEASURED, STATED, UNKNOWN and "starting number" are the kit's own and are copied with the figure (`kit/spec/MOTION.md`, 1.3 How to read the tables and blocks). The full text to read before building is listed in `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample: `kit/04-LOOK.md`; `kit/03-METHOD.md`, whole; `kit/spec/MOTION.md` sections 2, 3.0, 3.6, 7.1, 7.2 and 12.2 to 12.5; `kit/06-ASSETS.md`; `kit/07-QUALITY-BAR.md`.

## 1. What the unit is

| Item | Value | Source |
|---|---|---|
| Unit id | `rainbow` (the look sample) | `kit/02-SUBJECT.md`, The units |
| Built in | Phase 3 | `kit/02-SUBJECT.md`, The units |
| Covers | Now at the moment. It holds most of what the project shares: glass, vapour, rain, rings on the water, the sea, the sky at dusk, the bow, the platforms, the ring, the type over it | `kit/02-SUBJECT.md`, The units |
| Kind row | `rainbow`, key `showcase-rainbow`: the cloud at dusk in light rain with a bow of colour beside it | `kit/02-SUBJECT.md`, The 25 kinds |
| Who makes it | The quality team takes `rainbow` toward the bar; before "Look lock" is written it is the one unit the quality team makes for the first time | `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample; First making and the clock |
| `owner` in the config | null | `config/showcase.json`, units (id `rainbow`) |
| Folder and group | `src/scenes/rainbow/`, group `showcase` | `config/showcase.json`, units (id `rainbow`) |
| Parts first made in this unit | glass, the cloud inside the glass, the water, the sky and `light()`, the rain model, the rainbow (method parts 1, 2, 3, 4, 5, 8); the hour ring and the row of platforms with the icons the moment shows on them (parts 11, 1); levels, warm-up, preloader, a lost picture, the probe are proven first here (part 16) | `kit/03-METHOD.md`, The parts register and fallback chain |
| Still 1 | Desktop Now at the moment (frame number null at planning) | `config/showcase.json`, units (id `rainbow`); `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| Still 2 | iPad Now at the moment (frame null) | `config/showcase.json`, units (id `rainbow`) |
| Still 3 | iPhone Now at the moment (frame null) | `config/showcase.json`, units (id `rainbow`) |
| Still 4 | A close-up a hand's width from the glass (frame null) | `config/showcase.json`, units (id `rainbow`) |
| Clip | Desktop, `bow.shoot`, then one loop | `kit/02-SUBJECT.md`, The units |
| Clip rules | Drawn at the live bar, in Showcase mode, world time held. "One loop" is `quality.clipSeconds` seconds (8). The clip opens with `bow.shoot` and is followed by one loop; only the loop part must close | `kit/02-SUBJECT.md`, The units; `kit/spec/MOTION.md`, 3.6 (Loop) |
| Loop and beat | Loop = 2 bars = 8 s live; 1 beat = 1 s (`motion.liveBeatSeconds`); schedule = 8 bars = 32 s live | `kit/spec/MOTION.md`, 1.3 How to read the tables and blocks |
| `bow.shoot` length | Three beats in a row: launch on one, land on the next, at rest on the third, 2 beats after the launch | `kit/spec/MOTION.md`, 3.6 (Events) |
| Clip total in seconds | Not given as one figure. See section 10, Q1 | `kit/02-SUBJECT.md`, The units |
| How a still is drawn | In `capture`, Showcase mode, on the reference frame of its size, at `showcase.moment`, world time held, motion time at the fixed frame number written in `units` | `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| No Showcase word | `capture` frames carry no "Showcase" label | `kit/spec/DATA.md`, 10.1 What it is, and where the app says so |
| Phase 3 gate | Comparison images committed; "Look lock" written; score and faults in `kit/FAULTS.md`. Review stop: no | `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample |
| Brandon receives | The look sample beside `desktop-01`, `ipad-01` and `iphone-01`, side by side and unmarked; the close-up beside `showcase-rainbow`; a clip of one loop; the working address opened on it | `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample |

## 2. Approved pictures and what each is the target for

Never edit anything under `references/approved/` (`kit/agents/RULES.md`). The files are kept bit for bit and are never published as they are (`kit/03-METHOD.md`, The live picture).

| Key | Path | Target for | Source |
|---|---|---|---|
| `showcase-rainbow` | `references/approved/showcases/Weather App - Showcase Rain With a Rainbow - 2816x1584.jpg` | The large glass sculpture with its real weather over the water under the sky, with no type and no interface. The close-up is handed beside it. Grade and "Look lock" are set beside it. `camera.farSoftPx` is set beside it | `config/showcase.json`, keys; `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample; `kit/04-LOOK.md`, 5. Exposure, tone and colour; `kit/spec/MOTION.md`, Open measurements in section 12 |
| `desktop-01` | `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png` | Desktop Now still, camera match (box, horizon, plates measured on it) | `config/showcase.json`, keys; `kit/spec/MOTION.md`, 12.2 Now |
| `ipad-01` | `references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png` | iPad Now still, camera match; ring measured on it | `config/showcase.json`, keys; `kit/spec/MOTION.md`, 12.2 Now and 12.3 The ring and the plates |
| `iphone-01` | `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png` | iPhone Now still, camera match; ring measured on it | `config/showcase.json`, keys; `kit/spec/MOTION.md`, 12.2 Now and 12.3 The ring and the plates |

- A critic is handed the unit's still beside its approved key, unmarked, side by side, at the same size; every close-up is a look comparison, not a camera match (`kit/07-QUALITY-BAR.md`, Judged stills and frames).
- No picture shows motion; motion is never raised as a Match fault, and neither is a settled point SP1 to SP35 (`kit/07-QUALITY-BAR.md`, R1 · Match).

## 3. The frame and camera on each of the three layouts

All figures are starting numbers unless called a ruling; a figure named by a config key is in `config/showcase.json` and there the config wins (`kit/spec/MOTION.md`, 12. The camera).

| Figure | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Reference frame, CSS px | 1408 × 792 | 1194 × 834 | 393 × 852 | `kit/spec/MOTION.md`, 12.1 What the camera fixes |
| Pixel ratio; picture px | 2; 2816x1584 | 2; 2388x1668 | 3; 1179x2556 | `config/showcase.json`, sizes |
| Margin; insets | 50; 0 | 44 | 20; top 54, bottom 22 | `config/showcase.json`, sizes |
| Sculpture's box (`camera.now.<layout>.box`) | 449 to 895 by 122 to 394 | 452 to 739 by 246 to 426 | 100 to 292 by 377 to 497 | `kit/spec/MOTION.md`, 12.2 Now |
| Horizon row (`horizonY`) | 492 | 471 | 498 | `kit/spec/MOTION.md`, 12.2 Now |
| Axis column (`axisX`) | 672 (47.7% of the width) | 595.5 (49.9%) | 196 (49.9%) | `kit/spec/MOTION.md`, 12.1 What the camera fixes |
| Camera height over resting water, m (`heightM`) | 0.098 | 0.136 | 0.227 | `kit/spec/MOTION.md`, 12.2 Now |
| Focal length, CSS px, and vertical field (`camera.focalPx.<layout>`) | 1046 (41.5°) | 1433 (32.4°) | 890 (51.2°) | `kit/spec/MOTION.md`, 12.2 Now |
| Distance to the sculpture, m (`distanceM`) | 1.41 | 3.00 | 2.78 | `kit/spec/MOTION.md`, 12.2 Now |
| CSS px per mm at the sculpture | 0.74 | 0.48 | 0.32 | `kit/spec/MOTION.md`, 12.2 Now |
| Row where the sculpture's rain lands | 565 | 536 | 571 | `kit/spec/MOTION.md`, 12.2 Now |
| Half the horizontal field | 33.9° (32.7° left, 35.1° right) | 22.6° | 12.5° | `kit/spec/MOTION.md`, 12.2 Now |
| Platform row: row, plate width, pitch, CSS px | 643, 132, 165 | 715, 112, 137 | 698, 49, 54 | `kit/spec/MOTION.md`, 12.2 Now |
| Softening at the horizon (`camera.farSoftPx.<layout>`) | 4 | 4 | 3 | `kit/spec/MOTION.md`, 12.1 What the camera fixes (planner's, not measured) |

| Rule | What it says | Source |
|---|---|---|
| Level camera (ruling) | The camera is level; the horizon is put at its row by shifting the frame (an off-centre projection), never by tilting. Fallback: none | `kit/spec/MOTION.md`, 12.1 What the camera fixes |
| How it is made | three.js `setViewOffset` or the same shift in the projection matrix; the mirrored draw, the sky panorama read, the near volume and every ray from a pixel use that same matrix and its inverse | `kit/03-METHOD.md`, 4. Sky and light |
| World scale | 1 unit is 1 m; sculpture 0.60 m wide (`world.sculptureWidthM`), lowest point 0.23 m over the resting water (`world.sculptureLowM`), `world.scale` 1 | `kit/03-METHOD.md`, Part-by-part methods; `kit/spec/MOTION.md`, 12.13 If the world's scale changes |
| Formulas | Height = 0.23 − (horizon row − the box's bottom row) × 0.60 ÷ the box's width in px. Distance = focal length × 0.60 ÷ the box's width in px. Rain's landing row = the box's bottom row + 0.23 × the box's width in px ÷ 0.60 | `kit/spec/MOTION.md`, 12.2 Now |
| Focal lengths are soft | Fixed only to about 15%. Ruling: the look sample may move a focal length; the distance moves with it by the formula and the box and the horizon stay | `kit/spec/MOTION.md`, 12.2 Now |
| Focus (ruling) | The camera focuses on the front of the hero's glass. Nothing in front of the hero is soft. Softness grows with distance behind it, the same live and in `capture` | `kit/spec/MOTION.md`, 12.1 What the camera fixes |
| Heading | `rainbow`: the sun's azimuth + 38° (`camera.heading.rainbowOffsetDeg`), or + half the frame's horizontal field + 4° (`camera.heading.edgeMarginDeg`) where that is more. At the moment: 294° + 38° = 332°. The low sun stands just outside the left edge, its glow at the left of the horizon and the bow's limb at the right | `kit/spec/MOTION.md`, 12.4 Heading |
| Heading in the config | `kinds.rainbow.headingDeg` 332; the heading stays 332 at all twelve ring hours | `config/showcase.json`, kinds; `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| Across-screen wind | −speed × sin(wind-from − heading). Wind from 270°, heading 332°: 0.88 of the speed, to screen right | `kit/spec/MOTION.md`, 12.4 Heading |
| Smallest drawn mark (ruling) | No drop, bead, streak, flake or spark is drawn thinner than 1 CSS px (`camera.minDrawPx`); a thinner one is drawn at 1 CSS px and dimmed by the same ratio. A 2 mm drop is 1.5, 1.0 and 0.6 CSS px wide on desktop, iPad and iPhone. The look sample of `rainbow` on the three layouts judges it | `kit/spec/MOTION.md`, 12.5 Size on screen |
| Breathing | About 2 mm either way sideways and 1 mm in height (`camera.breathe.sideMm`, `camera.breathe.heightMm`), 1 cycle per loop, live and in `capture`, not under reduced motion; closes with the loop | `kit/spec/MOTION.md`, 12.10 Breathing and answering |
| Answering | About 4 mm sideways and 2 mm in height (`camera.answer.sideMm`, `camera.answer.heightMm`), `settle` over 2 beats; in `capture` only from the film's pointer cues. Both together never move the sculpture more than 5 CSS px (`camera.maxDriftPx`) | `kit/spec/MOTION.md`, 12.10 Breathing and answering |
| Turning the view | Pointer only: level arc up to 15° either way (`camera.turn.maxArcDeg`), rise up to 8° (`camera.turn.maxRiseDeg`), never under about 0.04 m (`camera.turn.minHeightM`), about 0.05° per CSS px (`camera.turn.degPerPx`); returns by `spring` over 2 beats | `kit/spec/MOTION.md`, 12.9 Turning the view |
| Change of layout | Camera eases between rest values by `swell`, 2 beats live; rigid glass keeps its size; the plates alone change size; the ring arrives or leaves by `form` or `unform`; the bow changes size | `kit/spec/MOTION.md`, 12.12 A change of layout |
| Close-up fill | The sculpture fills between `framing.closeup.minFill` (0.55) and `framing.closeup.maxFill` (0.9) of the frame's height; no part of it is cut by the frame unless the unit's sheet says so. This sheet says nothing on it (see section 10, Q2) | `kit/02-SUBJECT.md`, Framing checks; `config/showcase.json`, framing |
| Close-up staging | The bow of the close-up is the size "without the ring" | `kit/spec/MOTION.md`, 3.6 (Numbers) |

## 4. Objects

Ranks on this screen: the showcase is the hero (large); platform icons and hour sculptures are medium; anything drawn at 48 CSS px or less is small (`kit/spec/MOTION.md`, 1.2 The motion laws, M9). The ring stands upright in front on iPad and iPhone, and the platform row is in front on all three (`kit/spec/MOTION.md`, 3.0 What every block shares). At the moment the across-screen wind is 0.88 of the speed, to screen right (`kit/spec/MOTION.md`, 12.4 Heading).

### 4.1 The glass cloud

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | A glass cloud in the low sun of evening, 48 minutes before sunset, with warm rim light on its left | `kit/spec/MOTION.md`, 3.6 (Object) |
| Size and place | 0.60 m wide, lowest point 0.23 m over the resting water; drawn in the box of section 3 | `kit/spec/MOTION.md`, 12.2 Now |
| Budget for a large object | At most 1 per screen, 120,000 triangles, 12 draw calls | `kit/03-METHOD.md`, 11. The small family |
| Material | The app's own glass shader, two grades on one code path. Large objects use `full glass` (bends the picture already drawn behind it). The three.js transmission material is not used | `kit/03-METHOD.md`, 1. Glass |
| Body | `shell`: wall 4% of the lobe's radius thick; the middle bends little, the rim shows the bright and dark lines of blown glass | `kit/03-METHOD.md`, 1. Glass |
| Draw order | Sky, water and everything not glass first; then glass in depth layers, far to near, each layer reading a "behind" texture copied before it with smaller, blurred copies. The inside of a hollow thing is drawn just before its shell | `kit/03-METHOD.md`, 1. Glass |
| The bend | One pass draws back faces (normal and depth); the front-face shader bends the ray in, crosses the thickness, bends it out and reads the behind texture; off the picture it reads as `light glass` | `kit/03-METHOD.md`, 1. Glass |
| Numbers | Index 1.52 (glass), 1.333 (water); Schlick mirror, 4% face on; tint deepens with path length; colour split index spread 0.006 either side of 1.52; sun and moon reflect as discs 0.5° across | `kit/03-METHOD.md`, 1. Glass |
| Caustic | Glass drawn once from the sun's direction into a target; brightness is the ratio of patch area before and after the bend; added to the water and platform tops; fades as cloud covers the sun | `kit/03-METHOD.md`, 1. Glass |
| Motion `hover` | The whole sculpture rises and sinks ±1% of its height, 1 cycle per loop, phase seeded per object (starting number) | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Motion `turn` | Turns ±2° about its upright axis, 1 cycle per loop, a quarter loop behind `hover` (starting number) | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Must be seen to move | The bent world slides inside the glass against the turn; highlights slide, they do not blink; the colour fringe shifts; the mirror image rises and sinks with `hover`; the caustic sways | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Beads | On the underside and lower sides. A side bead rests 0.5 to 3 s, then slides 5 to 30 mm at 20 to 80 mm/s; leaves no line. Each run is a slot | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Event `drip` | One large bead swells over 1 beat, lets go, falls, makes a tall crown and a `ring`; 6 per schedule in `rainbow`; the film can cue it | `kit/spec/MOTION.md`, 2.4 The glass itself; 3.6 (Events) |
| Event `glint` | A small star of light on a rim or bubble, rising over 0.25 beat, fading over 0.5 beat, less than 1% of the frame | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Ambient in this kind | The warm rim on the glass slides with `turn` | `kit/spec/MOTION.md`, 3.6 (Ambient) |
| Rigid | Glass never stretches, swells, breathes or fades in place; it moves only as a whole | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Arrives and leaves | `form` and `unform`, 2 beats each | `kit/spec/MOTION.md`, 9.1 The words for how a move goes |
| Reduced motion | `hover` and `turn` stay at the same slow rate; beads stay | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Layout differences | `full glass` layers: 3 desktop, 2 iPad, 1 iPhone (the large sculpture only). Colour split: 3 reads desktop, 1 read iPad and iPhone. Caustic target 512x512, 256x256, 128x128 | `kit/03-METHOD.md`, 16. Devices and budgets |
| Named fallback | `light glass` for every object, and for the large sculpture one copy of the picture a frame read with a single-surface bend (two draws of the scene, never seven) | `kit/03-METHOD.md`, 1. Glass |
| Tests | `glass-bend`, `glass-not-white`, `glass-thickness`, `glass-through`, `caustic` | `kit/03-METHOD.md`, 1. Glass |
| Tests | Bent picture shifts by at least 2 CSS px at large size and over one `turn`; with the weather layer off the glass region still changes in any 2 seconds; the outline is the same in every frame once `hover` and `turn` are undone | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Test | `rigid-glass`: real size the same within 0.5% on all three layouts | `kit/spec/MOTION.md`, 12.15 Tests |

### 4.2 The vapour inside it

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | A real cloud body, marched through, inside the shell: a union of soft balls, one per lobe and 12% smaller, cut by a 3D noise of puffs and wisps | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Texture | One tiling 3D texture of 64x64x64, made at load from the seed | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Light | Front to back steps; 6 short steps toward the sun at each; two Henyey-Greenstein lobes, 0.8 forward and 0.3 back; zenith and horizon light of `light()` fill the shade | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Steps | 48 desktop, 32 iPad, 20 iPhone, 96 in `capture`; half size on iPad and iPhone. Ray start offsets from a fixed screen pattern that never changes from frame to frame | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Motion | A stream that rolls slowly, rising in the middle and sinking along the walls, at 10 to 20 mm/s (starting number). Never leaves the glass, never shows a hard edge, returns at p = 1. Its amount follows the data (cloud cover, rain rate) | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Loop | Over one loop the noise read place travels a whole number of tiles | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Colour | Near white, lit by the sky | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| Reduced motion | Vapour at half speed | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Phase 0 step-down | If the iPhone is under its floor: 12 steps at one third size; if still under, the named fallback | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Named fallback | 24 flat slices through the same 3D texture, facing the camera, blended back to front, one stored light value per slice | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Tests | `cloud-lit` (sun half at least 25% brighter at the look sample's moment), `cloud-loop`, `cloud-steady`, `cloud-inside-light` | `kit/03-METHOD.md`, 2. The cloud inside the glass |

### 4.3 The rain

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | Light rain as in 3.4, every drop rim-lit warm from the sun's side; the leading motion of the unit. Teardrops and threads of rain | `kit/spec/MOTION.md`, 3.6 (Leading, Object) |
| Time scale | S = 0.5 (half speed) | `kit/spec/MOTION.md`, 3.6 (Object) |
| Rate and counts | 1.5 mm/h: 43 drops in the air, 98 born per second on screen, 12% raise a crown | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| Rate in the config | `kinds.rainbow.rateMmH` 1.5; `windFromDeg` 270, `windMph` 9, `gustMph` 17 | `config/showcase.json`, kinds |
| Rain table row | 1.5 mm/h (0.06): 990 drops per m² per s, 43 in air, 98 born/s at S 0.5, 12% crown, 0.8% tall crown, ring height rms 0.20 mm, slope 0.04 | `kit/spec/MOTION.md`, 2.2 The water |
| Where it falls | Under the cloud only: area 0.066 m² (an oval 0.42 by 0.20 m); born over the whole area, front to back; absent where there is no cloud above | `kit/spec/MOTION.md`, 2.2 The water; 3.4 (Numbers); 11.2 Checks for the named faults |
| Fall | From rest at its bead, under gravity: 0.217 s real, 0.43 s shown over 0.23 m | `kit/03-METHOD.md`, 5. Falling weather (`rain-speed`) |
| Wind at the sculpture | W 9 mph, gusts 17: 2.7 m/s at the sculpture (0.68 × reported) | `kit/spec/MOTION.md`, 3.6 (Numbers); 2.3 The sky and the light |
| Lean | By the law over the fall of 0.23 m: at 9 mph a 1.2 mm drop leans 16° and a 3 mm drop 6°. Seen on screen at the moment: 15° for a 1.2 mm drop and 6° for a 3 mm drop (see section 10, Q5) | `kit/spec/MOTION.md`, 2.3 The sky and the light; 3.6 (Numbers) |
| How a drop is stored | One slot of a fixed, seeded list: birth phase, its bead, size, lean. Place is a formula of age. One buffer at warm-up at the largest count; all drops in one call | `kit/03-METHOD.md`, 5. Falling weather |
| How a drop is drawn | A small capsule facing the camera, stretched along its path by the distance moved in 1/60 s shown; a ball of water that shows sky and sea upside down, bright at the bottom, one glint; seeded depths across the whole underside | `kit/03-METHOD.md`, 5. Falling weather; `kit/spec/MOTION.md`, 3.4 (Numbers) |
| Mist veil | Drops under 0.5 mm are a veil, the near volume of part 7: a box 3 m wide, 32 steps desktop, 20 iPad, 12 iPhone at half size. In this kind it glows where the sun strikes it | `kit/spec/MOTION.md`, 2.2 The water; `kit/03-METHOD.md`, 7. Things in the air; `kit/spec/MOTION.md`, 3.6 (Ambient) |
| Loop | Drops, crowns, rings and bead runs are slots; vapour and veil are streams | `kit/spec/MOTION.md`, 3.4 (Loop) |
| Event `gust` | Wind rises from 9 to 17 mph over 1 beat, holds 2 beats, eases back over 3 beats; a 1.2 mm drop swings out to 40° on screen, the veil streams, a cat's paw crosses the water; 2 per schedule | `kit/spec/MOTION.md`, 3.6 (Events) |
| Events `crown`, `ring` | A tall crown at a named spot, cue only | `kit/spec/MOTION.md`, 3.4 (Events) |
| With the ring | Rain is seen through the ring's opening, lands beyond the ring; a drop that crosses the ring's band on screen is behind the glass | `kit/spec/MOTION.md`, 3.4 (Checks); 7.1 The hour ring |
| iPhone | Slot counts × 0.5, same sizes, speeds, events and loop (starting number). UNKNOWN: the count the iPhone can hold (Phase 2); steps of 0.1 down to × 0.3, veil thickens | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops |
| Reduced motion | No `gust`; half the count; crowns become dimples; rings stay | `kit/spec/MOTION.md`, 3.6 and 3.4 (Reduced motion) |
| Named fallback | Same list and formulas, drawn as plain soft streaks with one glint and no lens; slots, counts, rings and crowns stay. Crowns are not given up | `kit/03-METHOD.md`, 5. Falling weather |
| Tests | `rain-sizes`, `rain-speed`, `rain-not-uniform`, `rain-follows-data` (a west wind leans the fall east), `rain-stored`, `rain-loop` | `kit/03-METHOD.md`, 5. Falling weather |
| Checks | At least three depths; size, speed and lean each vary by at least 20%; no two lanes let go on the same frame; one drop per loop passes behind a nearer object and one in front of the far water | `kit/spec/MOTION.md`, 11.2 Checks for the named faults |
| Test | On iPhone 1 in `capture` no weather mark is under 1 CSS px wide, and the rain region's summed light is within 5% of the frame with the floor off | `kit/spec/MOTION.md`, 12.5 Size on screen |

### 4.4 The rings on the water

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | Every landing drop is the same drop that fell, by its number; a ring starts where and when its thread ends. A ring is a short train of unequal crests that spreads and weakens | `kit/03-METHOD.md`, 3. Water |
| 0.5 to 1.2 mm drop | A dimple and a bright point; no crown; 3 crests, seen out to 5 cm, gone in 1 s real | `kit/spec/MOTION.md`, 2.2 The water |
| 1.2 to 2 mm drop | A low crown 6 to 15 mm wide, 3 to 6 mm tall; 4 crests, seen out to 20 cm, gone in 2 s real | `kit/spec/MOTION.md`, 2.2 The water |
| 2 mm and over | A tall crown 20 to 35 mm wide, 8 to 15 mm tall; a jet rises 10 to 30 mm; 5 or 6 crests, seen out to 0.5 m or more, gone in 3 to 4 s real | `kit/spec/MOTION.md`, 2.2 The water |
| Speed | The front runs at 0.23 to 0.30 m/s real, 0.115 to 0.15 m/s shown at S 0.5 | `kit/spec/MOTION.md`, 2.2 The water |
| Floating bead | On about 1 impact in 8 a bead or a bubble is left floating for 0.3 to 1.5 s real (starting numbers) | `kit/spec/MOTION.md`, 2.2 The water |
| How drawn | Stamped squares into the top-down slope texture (1024x1024 desktop, 512x512 iPad and iPhone, the 2 m square under and round the sculptures) from the list of drops alive at this frame; nothing carried from the frame before | `kit/03-METHOD.md`, 3. Water |
| Crowns | A ring of 16 segments of thin glass (`light glass`); rises, breaks into 3 to 6 beads on plain arcs; largest drops raise a thin jet that sheds one bead. All formulas of age | `kit/03-METHOD.md`, 3. Water |
| Bow's foot | On desktop a `ring` spreads from the bow's foot at the landing of `bow.shoot` | `kit/spec/MOTION.md`, 3.6 (Events) |
| Reduced motion | Crowns become dimples; rings stay | `kit/spec/MOTION.md`, 3.4 (Reduced motion) |
| Named fallback | 8 ring pictures made at load, stamped from the same list of drops | `kit/03-METHOD.md`, 3. Water |
| Tests | `ring-born` (centre within 2 mm, first frame is the landing frame), `ring-speed` (within 10%) | `kit/03-METHOD.md`, 3. Water |
| Tests | Count and slope within 20%; every drop of 0.5 mm and over starts a ring, 1.2 mm and over a crown | `kit/spec/MOTION.md`, 2.2 The water |
| Checks | Rain meets water with nothing; sine-wave ripples (rings from two landings cross) | `kit/spec/MOTION.md`, 11.2 Checks for the named faults |

### 4.5 The sea

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | One flat sea to the horizon, dark and near still; slope from three sources added: the wind's waves, the rings of drops, the wake of things that touch it | `kit/03-METHOD.md`, 3. Water |
| Wind waves | 64 waves from a wind-sea spectrum, seeded headings and phases, summed into a 256x256 tiling slope texture each frame, laid at two scales; each wave's rate rounded to a whole number of turns in the loop | `kit/03-METHOD.md`, 3. Water |
| Sea state at the moment | Wind 4 to 12 mph row: longest wave 0.40 m, height 5 to 10 mm, crests none below 8 mph, then a few glassy ones; at least five trains, spread 20° to 35° either side of the wind | `kit/spec/MOTION.md`, 2.2 The water |
| Mirror | The scene drawn once more, mirrored in the water plane, at half size (sculptures, rain, bolt); sky from the panorama. Far off the mirror is read 4 times along the up-and-down line with fixed offsets | `kit/03-METHOD.md`, 3. Water |
| Glass meets water | A rim 3 mm wide where water climbs the glass; darker close under a platform; the part under the surface is seen bent and dim | `kit/03-METHOD.md`, 3. Water |
| Laws | One sea and one sky, never cut, reset or redrawn from the start | `kit/spec/MOTION.md`, 9.2 Laws for every move (M11) |
| Layout differences | Mirror: whole scene at half size on desktop and iPad; large sculpture and its weather at one third size on iPhone | `kit/03-METHOD.md`, 16. Devices and budgets |
| Named fallback | No mirrored draw; the water mirrors the sky from the panorama and each sculpture's reflection is a small picture taken from below at load and at each change of kind | `kit/03-METHOD.md`, 3. Water |
| Tests | `water-mirror`, `column`, `no-sine`, `water-loop` | `kit/03-METHOD.md`, 3. Water |

### 4.6 The sky at dusk

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | Pink and violet sky; the last light after rain | `kit/spec/MOTION.md`, 3.6 (Object, Feel) |
| Sun at the moment | 7.5° up at azimuth 294°, just outside the left edge of the frame (library 7.54°, 294.39°); sunset 8:30 PM, 48 min 13 s away | `kit/spec/MOTION.md`, 3.6 (Numbers); `kit/spec/DATA.md`, 5.3 Test values: the showcase moment |
| Moon at the moment | 44.5° up at azimuth 248.5; 21% lit. No Moon on Now (SP17) | `kit/spec/DATA.md`, 5.3 Test values: the showcase moment; `config/showcase.json`, settled |
| Method | Sun and moon by Astronomy Engine from world time; the air by the sky of Hillaire 2020 (tables 256x64 and 32x32 at load; whole-sky table 200x100 desktop, 96x50 iPad and iPhone) | `kit/03-METHOD.md`, 4. Sky and light |
| Sky cloud | A layer between 1.5 and 4 km, cover from the data, marched with 24 steps into the sky panorama 1024x512. In `capture` the panorama is made whole each frame; live, 8 strips over 8 frames | `kit/03-METHOD.md`, 4. Sky and light |
| No bow in the sky | On Now the panorama holds no rainbow and no halo; those belong to the sculpture (SP26) | `kit/03-METHOD.md`, 4. Sky and light; `config/showcase.json`, settled |
| One light | `light()` returns the direct light, zenith light, horizon light, light the sea throws up and up to 4 short-lived lights. Every material and the water call it and nothing else | `kit/03-METHOD.md`, 4. Sky and light |
| The look of the light | A low warm light from screen left, a deep blue fill from above, a rose band; no key, fill or rim lamp | `kit/04-LOOK.md`, 3. The light |
| Motion | The evening cloud billows; the glow round the sun's disc breathes ±3% (cycle, 1 per loop) | `kit/spec/MOTION.md`, 3.6 (Ambient); 2.3 The sky and the light |
| Event `sunbreak` | Direct light on the sculpture and water rises 15% over 2 beats, holds 2 beats, eases back over 4 beats; reduced motion: half strength. Rate: see section 10, Q4 | `kit/spec/MOTION.md`, 2.3 The sky and the light |
| Named fallback | Same sun, moon and stars; air from a table made ahead for sun heights from 18° below to 90° above in steps of 2°; sky clouds as two drifting layers of tiling texture | `kit/03-METHOD.md`, 4. Sky and light |
| Tests | `sun-place` (within 0.25°), `one-light`, `sky-steady`, `dusk-order`, `level-horizon`, `upright-edges` | `kit/03-METHOD.md`, 4. Sky and light |

### 4.7 The bow

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | The sculpture's own bow (SP26): an upright circle facing the camera, centred under the sculpture's centre, on an upright plane at the back of the sculpture's rain, 0.15 m behind the sculpture's centre. Light, not glass | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| Centre height | `lift` − radius × tan(the sun's altitude) ÷ tan(42°) against the resting water | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| Without the ring (desktop, close-up) | Radius 0.36 m (0.60 × the sculpture's width), `lift` 0, centre 0.053 m under the water at the moment; the limb runs down to the water and has its image in the water | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| With the ring (iPad, iPhone) | Radius 0.26 m (0.43 × the width), `lift` 0.12 m, centre 0.082 m over the water; the limb ends level with its own centre, or at the water where that is higher, fades out over its last fifth, stays inside the ring's opening, no image in the water | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| As seen, centre and radius, CSS px | Desktop 672, 593 and 242; iPad 596, 496 and 118; iPhone 196, 542 and 79 (MEASURED within about 3 CSS px of the band) | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| Band | 0.18 × the radius wide, red outside. Only the limb on the side away from the sun is drawn (at the right). No second bow | `kit/spec/MOTION.md`, 3.6 (Numbers, Data) |
| Colours | A strip of 256 colours made ahead by a script from the scattering of light by a water drop of 0.5 mm, read across the band, not a painted gradient | `kit/03-METHOD.md`, 8. Light phenomena |
| Strength | The sculpture's rain met along the view ray (slots and mist) times the sunlight reaching that rain. No rain in sunlight, no bow. Where the limb reaches the water the bow is in the mirrored draw | `kit/03-METHOD.md`, 8. Light phenomena |
| Rest motion | Does not slide or change size; moves only with the sculpture's `hover`, as one rigid whole with its rain. Brightness shimmers ±8%, 1 cycle per loop (starting number); its image in the water is broken by the rings | `kit/spec/MOTION.md`, 3.6 (Supporting) |
| `bow.shoot`, launch beat | A point of white-gold light kindles where the bow's circle passes behind the edge of the glass, on the side away from the sun; the bow runs along its own circle, head first, to its end. The run takes 1 beat, `settle`. Head about 1.5 times the band's width; the band opens into its colours within a quarter of the arc behind the head | `kit/spec/MOTION.md`, 3.6 (Events) |
| `bow.shoot`, next beat | It lands. Desktop: the head meets the water, a `ring` spreads from the foot, the image in the water lights from the foot back toward the cloud over half a beat. iPad and iPhone: the head dies out over the bow's last fifth; no ring, no image | `kit/spec/MOTION.md`, 3.6 (Events) |
| `bow.shoot`, third beat | At the landing the bow is 25% over its resting brightness; it eases to rest over 1 beat, `swell`. Frame mean brightness rises by no more than 10% | `kit/spec/MOTION.md`, 3.6 (Events) |
| Trigger | Part of the move that brings the kind, not an event of the schedule; no natural schedule. In a move of 4 beats or more ending on `rainbow` the launch is 2 beats before the move's end; in a shorter move, on the move's last beat. The cue sheet can hold it off and fire it | `kit/spec/MOTION.md`, 3.6 (Events); 9.2 Laws for every move (M11) |
| First-launch opening | 2 bars; `bow.shoot` launches on beat 7 and lands on beat 8 | `kit/spec/MOTION.md`, 9.3 The moves |
| Leaving | Thins from its end back to the cloud over the first 2 beats of the move that takes the kind away, no head | `kit/spec/MOTION.md`, 3.6 (Events) |
| Fallback | If the head reads as a comet or a laser after three tries on the look sample, the bow lights along its arc with no head and the log says so. The bow needs no method fallback (six blended colours if the strip cannot be made) | `kit/spec/MOTION.md`, 3.6 (Events); `kit/03-METHOD.md`, 8. Light phenomena |
| Layout change | In a move between a layout with the ring and one without, the bow eases from one size to the other | `kit/spec/MOTION.md`, 3.6 (Numbers) |
| Reduced motion | The bow steady; `bow.shoot` becomes a fade up over 2 beats where it stands, no run, no head | `kit/spec/MOTION.md`, 3.6 (Reduced motion) |
| Tests | `bow-place` (desktop circle centre 672, 593, radius 242 within `framing.boxPx`; centre height within 5 mm at two sun heights; no limb below its centre or outside the ring's opening on iPad and iPhone; panorama holds no bow), `bow-needs-both`, `bow-width` (0.16 to 0.20 of the radius) | `kit/03-METHOD.md`, 8. Light phenomena |
| Test of `bow.shoot` | First lit pixel within 3 px of the start; every lit pixel within 2 px of the band; lit length never shrinks; head reaches the end within one frame of the beat after the launch; resting brightness within one frame of 2 beats after the launch | `kit/spec/MOTION.md`, 11.1 One test per law |
| Checks | Foot on desktop in the sculpture's rain area or within one radius of it; never on the sun's side; the far sky holds no bow | `kit/spec/MOTION.md`, 3.6 (Checks) |

### 4.8 The platforms (the week row)

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | Seven round, thick, clear glass plates floating in a row at the water, in front of the sculpture, one per day, a small weather icon above each and a mirror image beneath; on all three layouts | `kit/spec/MOTION.md`, 2.5 The platforms; 7.2 The platforms row |
| Drawn size | Plates 132, 112 and 49 CSS px wide, pitch 165, 137 and 54, rows 643, 715 and 698 (desktop, iPad, iPhone) | `kit/spec/MOTION.md`, 2.5 The platforms |
| World size | 0.086, 0.062 and 0.056 m wide (`camera.plates.<layout>.widthM`); pitch 0.107, 0.076 and 0.061 m (`pitchM`); 0.68, 0.80 and 1.01 m from the camera (`distanceM`) | `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| Exception to rigid glass (SP35) | Inside a move between layouts, and only there, each plate and its icon ease to the new size as one whole (11% from phone to tablet, 38% from tablet to desktop) | `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| Material | `solid` glass body; medium objects use `light glass` | `kit/03-METHOD.md`, 1. Glass |
| Icons at the moment | I12, I01, I03, I01, I17, I12, I03 (TODAY to WED) | `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| Icon scale | Medium on desktop and iPad. On iPhone the icons are about 35 CSS px wide, so each is small: one clear motion, no `hover`, no wave | `kit/spec/MOTION.md`, 7.2 The platforms row |
| Budget for medium objects | At most 14 per screen, 6,000 triangles and 2 draw calls each; small: 16, 16, 12 per screen, 1,200 triangles, 1 draw call | `kit/03-METHOD.md`, 11. The small family |
| Plate motion | Rises and sinks ±1.5% of its width and tips ±0.8°, 1 cycle per loop, each plate one seventh of a loop behind the plate on its upwind side (starting numbers) | `kit/spec/MOTION.md`, 2.5 The platforms |
| Plate ambient | A faint packet of 2 crests leaves the rim once per loop at a third of the height of a rain ring; the water line on the rim moves | `kit/spec/MOTION.md`, 2.5 The platforms |
| Row motion | Icon `hover` starts one seventh of a loop later from each plate to the next, so a slow wave crosses the row left to right. TODAY's plate carries a lit rim, steady | `kit/spec/MOTION.md`, 7.2 The platforms row |
| Events | `ring` (2 crests leave the rim when the icon's drops land). On desktop and iPad the thunderstorm icon (MON) may fire `lightning.strike` once per schedule; fallback `lightning.glow` | `kit/spec/MOTION.md`, 2.5 The platforms; 7.2 The platforms row |
| Hover and pressed | Hover: the icon rises 3% of its height and the rim brightens 15% in half a beat (start). Pressed: the icon sinks 2% and one `ring` leaves the plate, then This week opens | `kit/spec/MOTION.md`, 7.2 The platforms row |
| Reduced motion | Rise and tip at half size; no rim packets; no wave, no hover lift | `kit/spec/MOTION.md`, 2.5 The platforms; 7.2 The platforms row |
| Checks | No two plates move in step; the showcase's weather never lands on a plate; drops from a rain icon end on its plate | `kit/spec/MOTION.md`, 2.5 The platforms; 7.2 The platforms row |

### 4.9 The hour ring (iPad and iPhone)

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | A thin glass ring with tick marks, upright and facing the camera, in front of the showcase, which is seen through its opening. One rigid ring, the same real size on both layouts. It never turns | `kit/spec/MOTION.md`, 7.1 The hour ring |
| Real size | Radius of its centre line 0.22 m (`camera.ring.radiusM`) | `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| As seen (`camera.ring.<layout>.seen`) | iPad: centre 598, 370; radius 183. iPhone: centre 195, 456; radius 120. Desktop: none (null) | `kit/spec/MOTION.md`, 12.3 The ring and the plates; `config/showcase.json`, camera |
| Place | iPad: 1.72 m from the camera, 1.27 m in front of the sculpture, centre 0.257 m over the water, lowest point 0.037 m. iPhone: 1.63, 1.15, 0.304, 0.084 | `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| Tube and band | Tube about 12 px on iPad, 10 px on iPhone; the ring's band is 44 px wide (161 to 205 px on iPad, 98 to 142 px on iPhone) | `kit/spec/SCREENS.md`, Screen 1. Now |
| Material | `solid` glass; `full glass` on iPad, `light glass` on iPhone | `kit/03-METHOD.md`, 11. The small family |
| Hour sculptures | Twelve, one at each hour's clock position, 30 degrees apart; hour h at the clock position of h. iPad shows twelve labels, iPhone six. About 35 to 50 CSS px wide on iPad, 25 to 30 on iPhone (MEASURED by eye) | `kit/spec/MOTION.md`, 7.1 The hour ring |
| Icons at the moment | 8 PM I12, 9 PM I09, 10 PM and 11 PM I06, 12 AM to 5 AM I07, 6 AM and 7 AM I01 | `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| NOW point | A lit white point labelled NOW at the clock position of the time now (lower left at 7:42 PM; 231 degrees). Its light swells on beat 1 of every bar; 15% (start). Travels 30 degrees per hour | `kit/spec/MOTION.md`, 7.1 The hour ring |
| Ambient | A point of light runs once round the tick marks per loop; the rim catches the sun. The ring itself does not `hover` or `turn`. A medium sculpture's `hover` starts one hour-step later than its neighbour's | `kit/spec/MOTION.md`, 7.1 The hour ring |
| Between layouts | iPhone to iPad: slides and rises as a whole, keeps its size. To desktop: the first six hour sculptures travel to the hours list; the rest and the ring leave by `unform` | `kit/spec/MOTION.md`, 9.3 The moves |
| Reduced motion | The NOW point swells once per loop; sculptures keep their reduced icon motion | `kit/spec/MOTION.md`, 7.1 The hour ring |
| Fallback (ruling) | If the ring cannot stand in the scene and be framed as SCREENS gives it, it is drawn in its own space over the scene with the same light and no image in the water | `kit/spec/MOTION.md`, 7.1 The hour ring |
| Settled | SP24: the ring is a true circle, radius 183 px on iPad (the pictures draw it about 4% taller than wide) | `config/showcase.json`, settled; `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| Tests | Each sculpture at 30 degrees × its hour within 1 degree; point of light at 231 degrees at 7:42 PM within 1 degree; real radius the same on both layouts within 0.5%; the rain's landing line is above the ring's lowest point in the frame; no drop is drawn in front of the ring's glass | `kit/spec/MOTION.md`, 7.1 The hour ring |

### 4.10 The type over it

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | A real page of type and controls laid over the one canvas (React, TypeScript, CSS Modules, Vite). Panel glass is drawn by the canvas from a list of panel rectangles the interface gives each frame | `kit/03-METHOD.md`, 15. The interface over the picture |
| Type | Inter variable; hero numeral 188, 164 and 112 px, weight 200; condition 28, 28 and 22 px; type shadow 1 px down, 14 px blur, rgb(4, 6, 22) at 60% | `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather |
| Legibility | 4.5 to 1; the ground's relative luminance at most 0.183 under white type. The pictures keep the type zones at a middle value of 0.013 to 0.019 | `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather; `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| Soft shade | Where the scene inside a text rectangle is over the limit, the scene darkens that zone in its own colour, fall-off at least 48 CSS px; never a hard box; the weather is never dimmed as a whole | `kit/03-METHOD.md`, 15. The interface over the picture |
| Clearance | No text block is overlapped by a large or medium object, and nothing falls across a reading | `kit/02-SUBJECT.md`, Framing checks |
| Tests | `legible`, `panel-register`, `layout-from-frame`, `layout-slide`, `no-browser-time`; `no-debug-pixels`, `fonts-first` before any judged still | `kit/03-METHOD.md`, 15. The interface over the picture; `kit/07-QUALITY-BAR.md`, Machine checks |

## 5. The interface over it on each layout

Positions are CSS px of the reference frame. Full pixel list: `kit/spec/SCREENS.md`, 4. Every screen, Screen 1. Now. Copy table: `kit/spec/SCREENS.md`, 6. The copy table (row 60: `rainbow` "Light rain"; row 61: the note).

| Block | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Place | left 50, top 50: "Denver, Colorado" / "Thursday, June 18 · 7:42 PM" | left 44, top 44, same words | left 20, top 60: "Denver" / "Thursday, June 18" | `kit/spec/SCREENS.md`, Screen 1. Now |
| Hero | left 50, top 150: "64°" at 188 px, "Light rain", "Feels like 62° · High 84° · Low 57°", the note | left 44, top 136, numeral 164 px | top 120, "64°" 112 px, no note (SP3) | `kit/spec/SCREENS.md`, Screen 1. Now |
| Note | "Sun breaking through." / "Rainbow in the eastern sky."; bar 3 x 40 px; at most 330 px wide | same | none | `kit/spec/SCREENS.md`, Screen 1. Now |
| Hours | List, six rows, x 1058 to 1358, first row y 160, rows 36 px apart; icon 30 px at x 1120 | Ring radius 183 round (598, 370), twelve labels (14 px) | Ring radius 120 round (195, 456), six labels (10 px), k 1, 3, 5, 7, 9, 11 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Readings | Two by two at x 1058 and 1208, y 394 and 460, 30 px glyphs (wind, drop, gauge, sunset) | Block left 914, top 139, width 236 | One column, four rows 23.5 px apart, right 20, top 119, width 140 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Week type | Labels y 700, high and low y 718, columns 163.9 px apart, first centre x 212 | Labels y 755, columns 136 px apart | Day y 717, high y 733, low y 752, columns 53.6 px apart, first centre x 40 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Week plates | Row y 643, plates 132 px, 165 px apart | y 715, 112 px, 137 px apart | y 698, 49 px, 54 px apart | `kit/spec/SCREENS.md`, Screen 1. Now |

- The plate pitch and the type column pitch agree within 2 px a column; each day's type is centred on its own plate as drawn, so where the two figures part the type follows the plate (`kit/spec/SCREENS.md`, Screen 1. Now).

| Words and numbers of the showcase day | Source |
|---|---|
| Hours (desktop six): "8 PM" I12 "40%" "62°"; "9 PM" I09 "61°"; "10 PM" I06 "60°"; "11 PM" I06 "59°"; "12 AM" I07 "59°"; "1 AM" I07 "58°" | `kit/spec/SCREENS.md`, Screen 1. Now |
| Hours (iPad adds): "2 AM" "58°"; "3 AM" "57°"; "4 AM" "57°"; "5 AM" "57°"; "6 AM" "58°"; "7 AM" "61°"; the "NOW" mark on iPad and iPhone | `kit/spec/SCREENS.md`, Screen 1. Now |
| Hours (iPhone names every second one, k 1, 3, 5, 7, 9, 11): "8 PM" "62°" "40%"; "10 PM" "60°"; "12 AM" "59°"; "2 AM" "58°"; "4 AM" "57°"; "6 AM" "58°"; all twelve hour sculptures stay | `kit/spec/SCREENS.md`, Screen 1. Now |
| Readings: "WIND" "W 9 mph" "Gusts 17"; "HUMIDITY" "71%" "Dew point 54°"; "PRESSURE" "29.92 in" "Steady"; "SUNSET" "8:30 PM" "In 48 min" (third lines on desktop only) | `kit/spec/SCREENS.md`, Screen 1. Now |
| Week: "TODAY" 84°/57°; "FRI" 86°/58°; "SAT" 88°/60°; "SUN" 91°/62°; "MON" 85°/59°; "TUE" 74°/54°; "WED" 79°/55° | `kit/spec/SCREENS.md`, Screen 1. Now |
| Address: Now is route `/` with `place`; queries a builder uses here: `kind`, `time`, `size`, `chrome`, `state`, `mode` (`live`, `autopilot`, `capture`, `probe`), `diag`, `data` (`live`, `showcase`). Any of `kind`, `time` or `data=showcase` puts the app in Showcase mode | `kit/spec/SCREENS.md`, 3. The journey, Addresses |
| Gestures a 3D builder must leave room for: R10 (pointer drag turns the view), R50 (ring drag turns the hours; a sideways swipe outside the ring's band is place to place) | `kit/spec/SCREENS.md`, Screen 1. Now; `kit/spec/MOTION.md`, 9.2 Laws for every move (M11) |
| States no picture shows: `kit/spec/SCREENS.md`, 5. States no picture shows (read there; not copied) | `kit/spec/SCREENS.md`, 5. States no picture shows |

## 6. Data: every value the unit shows and its source in Showcase mode

Showcase mode reads only authored files that ship with the app, with no outside call; world time is fixed at Thursday, June 18, 2026, 7:42 PM MDT (2026-06-19T01:42:00Z) (`kit/spec/DATA.md`, 1.2 The two data modes; 1.4 How Showcase mode is pinned with no outside call). The day is authored, not real weather (SP22); only the sun and the moon are real (`kit/spec/DATA.md`, 10.1 What it is, and where the app says so). No word or number is set anywhere but in a fixture file, the place list or the rule tables (`kit/spec/DATA.md`, 10.11 Tests for the whole section).

| Value shown | Value name | Value in the file | Source |
|---|---|---|---|
| "64°" | `now.temp` | OBS `temperature.value` 17.78 | `kit/spec/DATA.md`, 10.4 Denver now |
| "Light rain", kind `rainbow`, icon I16 | `now.condition` | OBS `textDescription` "Light Rain", icon `rain_showers_hi,40`: I14, light; then `rainbow` by 4.5 (sun 7.54 degrees up) | `kit/spec/DATA.md`, 10.4 Denver now |
| The kind rule | none | Rule 3: base icon I11, I12 or I14; sun's altitude more than 0.0 and at most 40.0 degrees; sky cover 75 percent or less, or the code is `rain_showers_hi` | `kit/spec/DATA.md`, 4.5 Computed kinds, in order |
| "Feels like 62°" | `now.feels` | GRID `apparentTemperature` 16.67 | `kit/spec/DATA.md`, 10.4 Denver now |
| "High 84°", "Low 57°" | `day[0].high`, `day[0].low` | GRID `maxTemperature` 28.89, `minTemperature` 13.89 | `kit/spec/DATA.md`, 10.4 Denver now |
| "W 9 mph", "Gusts 17" | `wind.dir`, `wind.speed`, `wind.gust` | OBS 14.48 km/h, 270, 27.36 km/h | `kit/spec/DATA.md`, 10.4 Denver now |
| "71%", "Dew point 54°" | `hum.value`, `hum.dew` | OBS `relativeHumidity.value` 71.0, `dewpoint.value` 12.44 | `kit/spec/DATA.md`, 10.4 Denver now |
| "29.92 in", "Steady" | `pres.value`, `pres.trend` | OBS 101320 Pa; past 3 hours +0.01 in | `kit/spec/DATA.md`, 10.4 Denver now |
| "SUNSET" "8:30 PM" "In 48 min" | `sun.next`, `sun.next_time`, `sun.until` | Computed: sunset 8:30:13 PM, 48 min 13 s (SP19: 8:30 PM stands) | `kit/spec/DATA.md`, 5.3 Test values: the showcase moment; 10.9 Where the pictures and the computed truth differ |
| Sky cover 70 | none (drives the cloud) | GRID `skyCover` 70 | `kit/spec/DATA.md`, 10.4 Denver now |
| Rain rate 1.5 mm per hour | none (drives the drops) | Step 0 of the `rain` layer at Denver (byte 3; 0.06) | `kit/spec/DATA.md`, 10.10 The 25 kinds; 10.5 Denver's hours and week |
| Hours: label, icon, chance, temperature | `hour[k].label`, `.icon`, `.pop`, `.temp` | HOURLY periods, table of 10.5 | `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| Kinds of the twelve ring hours | none | k 1 `rainbow` "Rain" 62°; k 2 `partly_cloudy_night`; k 3, 4 `clear_night`; k 5 to 10 `stars`; k 11, 12 `sunny` | `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| Week: name, high, low, icon | `day[d].name`, `.high`, `.low`, `.icon` | FORECAST periods, table of 10.5 | `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| Note sentences | `now.note` | "Sun breaking through." "Rainbow in the eastern sky." by the rules of 3.11 | `kit/spec/DATA.md`, 10.5 Denver's hours and week |
| Place and date | `place.name`, `place.state`, `place.date`, `place.time` | Denver, 39.7392 north, 104.9903 west, 1,609 m | `kit/spec/DATA.md`, 5.3 Test values: the showcase moment |
| Sun and moon | none | Computed in the page for the place and instant, in both modes | `kit/spec/DATA.md`, 1.4 How Showcase mode is pinned with no outside call |
| Kind set | none | `rainbow`: June 18, 2026, 7:42 PM MDT, the showcase day itself; must come out I16, Light rain, the note of 3.11 | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| Seed | none | `seed` 20260618; each object's seed is a hash of that seed and the object's name | `config/showcase.json`, seed; `kit/03-METHOD.md`, Determinism and simulation caching |

## 7. Look

| Item | What the kit says | Source |
|---|---|---|
| Palette, by eye | The sky and the sea are rich and clean (deep blue, rose, amber); the glass takes its colour from them and has almost none of its own; the vapour is near white lit by the sky. The grade never tints the whole frame one colour | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| MEASURED on `showcase-rainbow` | Mean colour strength 0.56; middle brightness in the 44 to 78 group; a still more than `look.midToleranceLevels` (25) from its picture's middle value is a fault of exposure or grade first | `kit/04-LOOK.md`, 5. Exposure, tone and colour; `config/showcase.json`, look |
| Tone curve | `look.toneCurve` "agx", as three.js ships it, with one grade after it (contrast and colour strength) set beside `showcase-rainbow` and written to the log as "Look lock". Fallback: the ACES curve of three.js | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| Exposure | A fixed curve of the sun's height; never read back from the frame | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| Clip limits | Clipped white at most `look.whiteClipMaxShare` (0.015) of the frame, near black at most `look.blackMaxShare` (0.025) | `kit/04-LOOK.md`, 5. Exposure, tone and colour; `config/showcase.json`, look |
| Glow | `look.bloom`: threshold 1.0, strength 0.15, radiusShare 0.04, maxVeil 0.03; test `no-veil` | `config/showcase.json`, look; `kit/04-LOOK.md`, 6. Glow |
| Grain and banding | `look.grain.sd` 0.5, `look.dither.steps` 1, `look.bandMaxRunPx` 24; grain from the seed and the frame number; tests run on the view `raw`; test `no-banding` | `config/showcase.json`, look; `kit/04-LOOK.md`, 7. Grain and banding |
| Samples | `tiers.final.samples` 1 | `config/showcase.json`, tiers; `kit/04-LOOK.md`, 8. Samples |
| Depth of field | On the three Now pictures the sculpture, the ring and the plates are all sharp and only the far sea is a little soft; the one number is `camera.farSoftPx.<layout>` | `kit/04-LOOK.md`, 4. The lens and camera |
| What sells it | Four things, in this order: glass that reads as thick cast glass; weather that falls and lands; an inner volume of vapour; a sea that carries the image of the sculpture, under a sky with a real sun or moon in the right place | `kit/04-LOOK.md`, 2. What sells the subject |
| Panels | A panel is the scene behind it, blurred and lifted to a blue grey (search field about rgb(41, 48, 73)), with a lit upper rim and a soft shadow, never a flat dark box | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| Diagnostic views and the ladder | Read there; not copied | `kit/04-LOOK.md`, 9. Diagnostic views; 10. The ladder |

Settled points that name this unit's keys. A settled point is never raised as a Match fault (`kit/07-QUALITY-BAR.md`, R1 · Match).

| Point | What stands | Source |
|---|---|---|
| SP3 | The phone Now has no sentence (`iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 3) |
| SP13 | The device draws the status and home bars; the app draws them only with `chrome=1` (`iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 13) |
| SP14 | The four readings are one control (`iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 14) |
| SP16 | The label names the next sun event; the page keeps its name | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 16) |
| SP17 | No Moon on Now | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 17) |
| SP18 | No chance of rain on the week row | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 18) |
| SP19 | 8:30 PM and 70 percent stand | `config/showcase.json`, settled; `kit/spec/DATA.md`, 10.9 Where the pictures and the computed truth differ |
| SP22 | The showcase day is written by hand; "Showcase" on the date line except in `capture` | `config/showcase.json`, settled; `kit/spec/DATA.md`, 10.1 What it is, and where the app says so |
| SP24 | The ring is a true circle of radius 183 px (`ipad-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 24) |
| SP26 | The bow and the halo are the sculpture's own (`showcase-rainbow` among its keys) | `config/showcase.json`, settled; `kit/spec/MOTION.md`, 3.6 |
| SP35 | Plates change size between layouts only inside a move | `config/showcase.json`, settled; `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| SP20 (`settledAll`) | Laws M1 to M11 of `kit/spec/MOTION.md`; sections 4 and 9 of `kit/spec/SCREENS.md` (the pictures show no motion, no hover, pressed or focus look, no move between sizes) | `config/showcase.json`, settledAll; `kit/spec/SCREENS.md`, 12 (row 20) |
| SP27 (`settledAll`) | Round glass is true circles | `config/showcase.json`, settledAll; `kit/spec/MOTION.md`, 12.6 |

## 8. Budgets and determinism rules that bind it

| Rule | What the kit says | Source |
|---|---|---|
| Budgets, desktop (`tiers.budgets.desktop`) | `high` 900,000 triangles, 220 draw calls, 384 MB, pixel ratio cap 2; `medium` 600,000, 180, 256 MB, 1.5; `low` 350,000, 140, 160 MB, 1 | `kit/03-METHOD.md`, The live picture |
| Budgets, iPad | `high` 600,000, 180, 256 MB, 1.5; `medium` 400,000, 150, 192 MB, 1.25; `low` 250,000, 120, 128 MB, 1 | `kit/03-METHOD.md`, The live picture |
| Budgets, iPhone | `high` 350,000, 140, 160 MB, 2; `medium` 250,000, 110, 128 MB, 1.5; `low` 150,000, 90, 96 MB, 1 | `kit/03-METHOD.md`, The live picture |
| Floors (`tiers.floorFps`) | `high` 50, `medium` 40, `low` 30 frames a second; aim 60; probe of 90 frames picks the level; down after 2 s under the floor, up after 10 s well over it | `kit/03-METHOD.md`, The live picture; 16. Devices and budgets |
| Levels change numbers only | `high`, `medium` and `low` change only numbers, never which shader is used | `kit/03-METHOD.md`, 16. Devices and budgets |
| Three designed scenes | Near volume 32, 20, 12 steps; other rows are in sections 4.1, 4.2 and 4.5 of this sheet | `kit/03-METHOD.md`, 16. Devices and budgets |
| `capture` | Draws the size's own scene with the same shaders; only numbers differ (step counts, panorama whole each frame, no cap on pixel ratio) | `kit/03-METHOD.md`, The live picture |
| Load | Code bundle at most 600 kB compressed; first paint at most 2.5 MB; loaded at most 40 MB desktop, 30 MB iPad, 20 MB iPhone | `kit/03-METHOD.md`, The live picture |
| Warm-up and counter | Everything made behind the preloader in slices of at most 50 ms, one shader to a slice; four counts must not rise after the preloader | `kit/03-METHOD.md`, 16. Devices and budgets |
| Shader guards | `safePow`, `safeNormalize`, `safeAsin`, `safeAcos`, `safeAtan` only; `npm run strict` | `kit/03-METHOD.md`, 16. Devices and budgets |
| No stepped simulation (ruling) | Every drop, ring and bank of mist is a formula of motion time and a seed; no random call while drawing | `kit/03-METHOD.md`, Determinism and simulation caching |
| Two clocks | World time and motion time and no other; in clips and tests both come from the frame number | `kit/spec/MOTION.md`, 1.2 The motion laws (M2) |
| Pure function | Any frame draws the same on a fresh page; no state carried from frame to frame | `kit/spec/MOTION.md`, 1.2 The motion laws (M3) |
| Loops close | Ambient motion repeats exactly every 2 bars; events follow a seeded schedule that repeats every 8 bars | `kit/spec/MOTION.md`, 1.2 The motion laws (M5) |
| Four ways to close | Cycle, Slot, Stream, Event; a cycle may differ from its physical period by up to 15% | `kit/03-METHOD.md`, Determinism and simulation caching |
| In a unit clip | The natural schedule is held off; listed events fire once each on a stated beat and end before the loop ends | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops |
| Shutter | A drop is drawn as the path it covers in 1/60 s, as a formula, at every frame rate | `kit/03-METHOD.md`, Determinism and simulation caching |
| Fallback is taken once | A fallback on glass, water, sky or the rain model changes all 41 units, so it is taken once, on the look sample, and written in `kit/PROGRESS.md` with the measurement that forced it | `kit/03-METHOD.md`, The fallback chain |
| Stand-ins | A unit with a stand-in anywhere in it is recorded 4; a stand-in still moves | `kit/03-METHOD.md`, The parts register and fallback chain |
| Starting numbers | Every starting number is tuned by eye on the look sample in Phase 3, then carried to the other kinds in the same proportion | `kit/spec/MOTION.md`, 1.3 How to read the tables and blocks |

## 9. Tests and gate lines that name it

| Test or gate | Where it is written | Source |
|---|---|---|
| `framing` (box within 8 CSS px or 2% of the hero's width), `level-horizon` (2 CSS px), `rigid-glass`, `heading` (within 1°), `comfort` | 12.15 Tests | `kit/spec/MOTION.md`, 12.15 Tests |
| One test per law M1 to M11, and the test of `bow.shoot` | 11.1 | `kit/spec/MOTION.md`, 11.1 One test per law |
| The named faults (uniform streaks, flat overlay, rain meets water with nothing, sine-wave ripples, reseed flicker, anything still, stutter, floating falls, stretching glass, the cut check) | 11.2 | `kit/spec/MOTION.md`, 11.2 Checks for the named faults |
| Breathing: over one loop on Desktop 1 the plates' row moves against the horizon by at least 1 CSS px, the box centre by no more than 5 CSS px; first and last frames match | 12.10 | `kit/spec/MOTION.md`, 12.10 Breathing and answering |
| Loop: p = 0 equals p = 1 on the view `raw` | 2.1 | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops |
| `loop-closes`, `no-random`, `fresh-page`, `loop-seam` | Determinism | `kit/03-METHOD.md`, Determinism and simulation caching |
| Part tests: glass (4.1), cloud (4.2), rain (4.3), water (4.4, 4.5), sky (4.6), bow (4.7) of this sheet | Parts 1, 2, 3, 4, 5, 8 | `kit/03-METHOD.md`, Part-by-part methods |
| `family-moves`, `family-fine`, `family-count`, `family-lit` for the icons on the ring and plates | Part 11 | `kit/03-METHOD.md`, 11. The small family |
| `budget`, `made-early`, `slice-short`, `lost-and-back`, `strict`, `level-both-ways` | Part 16 and The live picture | `kit/03-METHOD.md`, 16. Devices and budgets; The live picture |
| Close-up fill 0.55 to 0.9 | Framing checks | `kit/02-SUBJECT.md`, Framing checks |
| Data: the twelve hours test; each kind yields its row; words and numbers equal the picture's list | 10.5, 10.10, 10.11 | `kit/spec/DATA.md`, 10.5 Denver's hours and week; 10.11 Tests for the whole section |
| No outside call; repeatable; same path | 1.4 | `kit/spec/DATA.md`, 1.4 How Showcase mode is pinned with no outside call |
| Numbers that agree: every row of that table that names a value shown on Now (read there; the rows are not copied) | 7 | `kit/spec/SCREENS.md`, 7. Numbers that must agree |
| Legibility 4.5 to 1 | 8 | `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather |
| Machine checks before any critic: `npm run build`, `npm run strict`, `npm run determinism`, `npm run budget`, approved pictures unchanged, `no-debug-pixels`, `fonts-first`, stand-in count | Machine checks | `kit/07-QUALITY-BAR.md`, Machine checks |
| Lenses: R1 Match, R3 Surface and detail (a rainbow on the wrong side of the sky is a named fault), R4 Motion (judged on the clip), R8 Interface. Clocked rounds R1, R3 and R4 run on `rainbow` in Phase 3 | The critics | `kit/07-QUALITY-BAR.md`, R1, R3, R4, R8; Rounds and their limits |
| Ceiling | Until the comparison sets exist no unit can be given more than 6; the sample "reaches 7" when it is `6, clear` | `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample |
| Spread | When `rainbow` is `clear` or a quarter of `quality.hours` (36) is used, the quality team spreads to every unit | `kit/07-QUALITY-BAR.md`, Until the sets exist |
| Phase 3 gate | Comparison images committed; "Look lock" written; score and faults in `kit/FAULTS.md` | `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample |

## 10. Open questions

Each cites both places and is not resolved here (lead's brief for this sheet, Dec 4, 2026, 11:50 PM MT). Which file wins where two differ is in `kit/00-README.md`, Which file wins.

| No. | The question | The two places |
|---|---|---|
| Q1 | The clip's length in seconds is not given as one figure. "One loop" is `quality.clipSeconds` (8) and `bow.shoot` carries three beats, but `bow.shoot` "is part of the move that brings the kind", and the clip's row names no move and no beat for the launch | `kit/02-SUBJECT.md`, The units; `kit/spec/MOTION.md`, 3.6 (Events, Loop) |
| Q2 | The close-up's camera is UNKNOWN: "a hand's width from the glass" and the fill of 0.55 to 0.9 are given; no height, distance, focal length or box is. Framing checks leave any cut by the frame to this sheet, which may decide nothing | `kit/02-SUBJECT.md`, The units and Framing checks; `kit/spec/MOTION.md`, 12.2 Now (three layouts only) |
| Q3 | The four stills' frame numbers are null, and `owner` is null in the config while Phase 3 names the quality team | `config/showcase.json`, units (id `rainbow`); `kit/07-QUALITY-BAR.md`, Judged stills and frames; `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample |
| Q4 | `sunbreak` rate: "Natural rate 2 per schedule" against "`sunbreak`, 1 per schedule" for this kind | `kit/spec/MOTION.md`, 2.3 The sky and the light; `kit/spec/MOTION.md`, 3.6 (Events) |
| Q5 | Lean of a 1.2 mm drop at 9 mph: 16° by the law, 15° seen on screen with the across-screen part 0.88, while the 3 mm drop is 6° in both; in a gust 43° at 17 mph against "swings out to 40° on screen" | `kit/spec/MOTION.md`, 2.3 The sky and the light; `kit/spec/MOTION.md`, 3.6 (Numbers, Events) |
| Q6 | Centre columns differ on iPad and iPhone: axis 595.5 and 196; bow centre x 596 and 196; ring centre x 598 and 195. The bow is "centred under the sculpture's centre" and must stay "inside the ring's opening" | `kit/spec/MOTION.md`, 12.1 What the camera fixes and 3.6 (Numbers); `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| Q7 | The ring on the pictures is about 4% taller than wide (iPad x 418 to 777, y 183.5 to 555.5), the ring built is a true circle (SP24), so "a circle is good to about 5 px and no better" while `framing.boxPx` is 8 | `kit/spec/MOTION.md`, 12.3 The ring and the plates; `config/showcase.json`, settled and framing |
| Q8 | Which unit makes the small things on Desktop Now that are not on the ring or the plates: the six cut-free hour icons, the four reading glyphs and the type. The register gives `rainbow` "the hour ring and the row of platforms, with the icons the moment shows on them", gives panels and type to `interface` (a phase later) and the family to `icons` and `glyphs` (Phase 4), yet a stand-in anywhere holds the unit at 4 and the unit "holds ... the type over it" | `kit/03-METHOD.md`, The parts register and fallback chain; `kit/02-SUBJECT.md`, The units |
| Q9 | How the iPhone's small icons on the plates and the ring are drawn: small ones are "drawn by the same canvas at places the interface gives it" (icon boxes), medium ones "stand in the scene, so the water mirrors them"; on iPhone the plate and ring icons are small but sit on scene glass | `kit/03-METHOD.md`, 11. The small family; `kit/spec/MOTION.md`, 7.1 The hour ring and 7.2 The platforms row |
| Q10 | Phase 3 lists "the platforms with their small icons on desktop, the hour ring on iPad and iPhone"; the row is on all three layouts | `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample; `kit/spec/MOTION.md`, 7.2 The platforms row |
| Q11 | UNKNOWN: the count of rain slots the iPhone can hold (starting × 0.5; Phase 2) | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops |
| Q12 | UNKNOWN: each hour sculpture's and each list icon's drawn size in CSS px on each layout (Phase 2) | `kit/spec/MOTION.md`, 11.3 What is still unknown |
| Q13 | Not measured: `camera.farSoftPx` 4, 4, 3 (set on the look sample); the focal lengths are soft to about 15% | `kit/spec/MOTION.md`, 12.1 What the camera fixes; 12.2 Now; Open measurements in section 12 |
| Q14 | UNKNOWN: every frame rate on a real iPhone or iPad, and what any budget costs on a real card | `kit/03-METHOD.md`, 16. Devices and budgets; The live picture |
| Q15 | UNKNOWN: whether composition and the soft shade are enough in `blizzard`, `fog` and `snow` at noon on iPhone; Phase 3 (the look sample) runs the test on those three with the interface over them | `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather; `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample |
| Q16 | Every number marked "starting number" or "(start)" on this sheet is open until the eye on the look sample tunes it | `kit/spec/MOTION.md`, 11.3 What is still unknown |
