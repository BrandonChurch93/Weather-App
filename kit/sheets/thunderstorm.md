# Unit sheet: `thunderstorm`

How to read this sheet. It copies what the kit files say about this one unit and adds nothing. Every row ends with its source: the file and the heading, and, for the kind's own block, the lightning part and the film's part, the line of the file as it stands at `be175fc6`. Where this sheet and a kit file differ, the kit file is the plan (lead's brief for this sheet, Dec 6, 2026, 6:51 AM MT). Labels MEASURED, STATED, UNKNOWN and "starting number" are the kit's own and are copied with the figure (`kit/spec/MOTION.md`, 1.3 How to read the tables and blocks). Where two places in the kit differ, both rows stand, each with its source, and each is marked DISAGREE; this sheet does not pick, and which file wins is `kit/00-README.md`, Which file wins. Where the kit says nothing the row reads "the kit is silent". The full text to read before building is listed in `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units: this sheet; "Look lock" in `kit/PROGRESS.md`; for a film part, its part of `kit/spec/FILM.md`.

## 1. What the unit is

| Item | Value | Source |
|---|---|---|
| Unit id | `thunderstorm`, one of "the other 24 kinds, one unit each, named by kind" | `kit/02-SUBJECT.md`, The units |
| Built in | Phase 4 | `kit/02-SUBJECT.md`, The units |
| Covers | Now in that kind at the kind's test hour (`kinds.<kind>.testTime`): the sculpture, its weather, its sky, its water | `kit/02-SUBJECT.md`, The units |
| Kind row | `thunderstorm`, key `showcase-thunderstorm`: a dark cloud lit violet from inside, a bolt down to the water | `kit/02-SUBJECT.md`, The 25 kinds (line 61) |
| Lane and order | Lane 1, the kinds: first the four kinds of the portfolio loop (`loop.kinds`: `rainbow`, `thunderstorm`, `snow`, `northern_lights`), then the film's order | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units; `config/showcase.json`, loop |
| Order in the film's list | Order 4: `thunderstorm`, parts `desk` and `closeups`, bars 28 to 33, key `showcase-thunderstorm` | `kit/spec/FILM.md`, The kinds the film shows (line 333) |
| Who needs it | `storm` needs the kind `thunderstorm`; `desk` needs three kinds built | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units |
| Who makes it | The build team stages the unit in `src/scenes/<unit>/`. Where the unit needs a shared part that `src/world/` does not hold yet, the quality team makes that part from the "Look lock" recipes, and that is first making too. The build team never writes in `src/world/` | `kit/08-BUILD-ORDER.md`, First making and the clock (line 100) |
| `owner` in the config | null | `config/showcase.json`, units (id `thunderstorm`) |
| Folder and group | `src/scenes/thunderstorm/`, group `showcase` | `config/showcase.json`, units (id `thunderstorm`) |
| Parts first made in this unit | Lightning in the cloud and as a bolt: `thunderstorm`, then `storm`, `tornado`, `map` (part 6). The large sculpture of each kind (parts 1 to 10). Falling weather (part 5) names `thunderstorm` among its kinds | `kit/03-METHOD.md`, The parts register and fallback chain (lines 91 to 93) |
| Still 1 | "Desktop Now in the kind thunderstorm": size `desktop`, query `kind=thunderstorm`, frame 242, key `showcase-thunderstorm`; before it `setCues` with `lightning.strike` at bar 1 on `thunderstorm` | `config/showcase.json`, units (id `thunderstorm`) |
| Still 2 | "iPad Now in the kind thunderstorm": size `ipad`, the same query, frame, key and cue | `config/showcase.json`, units (id `thunderstorm`) |
| Still 3 | "iPhone Now in the kind thunderstorm": size `iphone`, the same query, frame, key and cue | `config/showcase.json`, units (id `thunderstorm`) |
| Still 4 | "A close-up": size `desktop`, query `kind=thunderstorm&diag=closeup&ui=0`, frame 242, the same key and cue; regions `glass` (0.3, 0.1, 0.7, 0.55) and `water` (0.25, 0.6, 0.75, 0.95) | `config/showcase.json`, units (id `thunderstorm`) |
| DISAGREE: how Still 1 is compared (a) | A camera match is asked only where a key stands at that camera: the desktop still of a kind beside `showcase-<kind>`. Every other still is a look comparison and the pack says so | `kit/07-QUALITY-BAR.md`, R1 · Match (line 180) |
| DISAGREE: how Still 1 is compared (b) | `compare` is "look" on all four stills, the desktop one included. The first judged list, ruling (1): the Desktop, iPad and iPhone stills of the 24 other kinds are look comparisons beside `showcase-<kind>`, as is the close-up of each of the 25; the showcase pictures stand at the close-up's framing with no interface, not at Desktop Now's camera | `config/showcase.json`, units (id `thunderstorm`), stills; `kit/PROGRESS.md`, D255 (line 522) |
| Stills 2, 3 and 4, how compared | Where a unit has no approved picture at that camera, the still is handed beside its look targets and the pack says in plain words that this is a look comparison and not a camera match. This holds for the iPad, iPhone and close-up stills of the 25 showcase units (look targets: `showcase-<kind>`, with `ipad-01` or `iphone-01` for the layout). `lookTargets` in the config: `ipad-01`, `iphone-01` | `kit/07-QUALITY-BAR.md`, Judged stills and frames (line 122); `config/showcase.json`, units (id `thunderstorm`) |
| Clip | Desktop, one loop | `kit/02-SUBJECT.md`, The units |
| Clip in the config | "Desktop, one loop": size `desktop`, scale 1, query `kind=thunderstorm`, first frame 0, 480 frames, 16 sheet frames, one part `loop` (first frame 0, 480 frames); before it `setCues` with `lightning.strike` at bar 1 on `thunderstorm` | `config/showcase.json`, units (id `thunderstorm`) |
| Clip's length in seconds | A clip whose row says "one loop" is `quality.clipSeconds` seconds (8). The unit's owner writes the figure in seconds in the unit's sheet | `kit/02-SUBJECT.md`, The units; `config/showcase.json`, quality |
| Clip rules | Drawn at the live bar, in Showcase mode, with world time held. Only the loop part is held to the test that its first and last frames match. An event is fired in a clip only if it fits inside the loop and leaves the object as it found it, and then it is fired once on a stated beat | `kit/02-SUBJECT.md`, The units |
| Loop and beat | Ambient motion repeats exactly every 2 bars; events follow a seeded schedule that repeats every 8 bars. `motion.liveBeatSeconds` 1 | `kit/spec/MOTION.md`, 1.2 The motion laws (M5); `config/showcase.json`, motion |
| How a still is drawn | In `capture`, in Showcase mode, on the reference frame of its size (`sizes`), at the kind's test hour (`kinds.<kind>.testTime`), with world time held and motion time at a fixed frame number written in `units`; each is a frame of the unit's own clip, counted from 0 at `film.fps` (60) | `kit/07-QUALITY-BAR.md`, Judged stills and frames; `config/showcase.json`, film |
| In the portfolio loop | Each kind of `loop.kinds` has 2 bars: it holds for 1 bar, then changes to the next over 1 bar by the kind-to-kind move. One lightning strike is cued in the hold of `thunderstorm` | `kit/01-BRIEF.md`, the portfolio loop (line 136); `config/showcase.json`, loop |
| Review stop | No | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units |

## 2. Approved pictures and what each is the target for

Never edit anything under `references/approved/` (`kit/agents/RULES.md`). Pixel sizes and bytes below are MEASURED on the files at `be175fc6` with Pillow (`Image.size`) and Python's `os.path.getsize`, Dec 6, 2026, 6:55 AM MT; each equals the `width`, `height` and `bytes` of its key in `config/showcase.json`, keys.

| Key | Path | Target for | Source |
|---|---|---|---|
| `showcase-thunderstorm` | `references/approved/showcases/Weather App - Showcase Thunderstorm - 2816x1584.jpg` (MEASURED 2816 x 1584 px, 316,544 bytes) | "The large showcase for the kind `thunderstorm` (Thunderstorm): the large glass sculpture with its real weather over the water under the sky, with no type and no interface." The unit's one approved picture. Approved B6 | `config/showcase.json`, keys; `kit/02-SUBJECT.md`, The units |
| `ipad-01` | `references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png` (MEASURED 2388 x 1668 px, 4,067,980 bytes) | Look target for the layout, iPad | `kit/02-SUBJECT.md`, The units; `config/showcase.json`, units (id `thunderstorm`), `lookTargets` |
| `iphone-01` | `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png` (MEASURED 1179 x 2556 px, 2,463,907 bytes) | Look target for the layout, iPhone | `kit/02-SUBJECT.md`, The units; `config/showcase.json`, units (id `thunderstorm`), `lookTargets` |
| `icon-I17` | `references/approved/icons/platform/Weather App - Icon I17 Thunderstorm - 2816x1584.png` (MEASURED 2816 x 1584 px, 2,981,229 bytes) | "Small sculpture I17 Thunderstorm ... standing on its round glass platform on the water." A key of the unit `icons`, not of this unit. Approved B6 | `config/showcase.json`, keys; units (id `icons`) |
| `icon-I18` | `references/approved/icons/platform/Weather App - Icon I18 Thunderstorm With Sun - 2816x1584.jpg` (MEASURED 2816 x 1584 px, 394,637 bytes) | Small sculpture I18 Thunderstorm With Sun on its platform. A key of the unit `icons`. Approved B6 | `config/showcase.json`, keys; units (id `icons`) |
| `icon-I19` | `references/approved/icons/platform/Weather App - Icon I19 Thunderstorm At Night - 2816x1584.png` (MEASURED 2816 x 1584 px, 3,363,076 bytes) | Small sculpture I19 Thunderstorm At Night on its platform. A key of the unit `icons`. Approved B6 | `config/showcase.json`, keys; units (id `icons`) |
| `free-thunderstorm` | `references/approved/icons/free/Weather App - Free thunderstorm - 512x512.png` (MEASURED 512 x 512 px, 173,418 bytes) | Cut-free piece `thunderstorm`: the sculpture of I17 without its platform, on a see-through background. A key of the unit `icons` | `config/showcase.json`, keys; units (id `icons`) |
| `free-thunder-sun` | `references/approved/icons/free/Weather App - Free thunder-sun - 512x512.png` (MEASURED 512 x 512 px, 198,995 bytes) | Cut-free piece `thunder-sun`: the sculpture of I18 without its platform. A key of the unit `icons` | `config/showcase.json`, keys; units (id `icons`) |
| `free-thunder-night` | `references/approved/icons/free/Weather App - Free thunder-night - 512x512.png` (MEASURED 512 x 512 px, 165,017 bytes) | Cut-free piece `thunder-night`: the sculpture of I19 without its platform. A key of the unit `icons` | `config/showcase.json`, keys; units (id `icons`) |
| `film-desk` | `references/approved/film/Weather App - Desk Scene - 2816x1584.png` (MEASURED 2816 x 1584 px, 1,565,379 bytes) | "The desk scene for the film: a monitor in the middle, an iPad to its left and an iPhone to its right, standing on a dark desk in a dark room, each showing the Now screen in its own layout." The key of the unit `desk`. Approved B7 | `config/showcase.json`, keys; units (id `desk`) |
| `desktop-13` | `references/approved/screens/desktop/Weather App - Desktop 13 Storm - 2816x1584.png` (MEASURED 2816 x 1584 px, 4,446,911 bytes) | Screen 13 of 16, Storm, in the desktop layout. A key of the unit `storm` | `config/showcase.json`, keys; units (id `storm`) |
| `ipad-13` | `references/approved/screens/ipad/Weather App - iPad 13 Storm - 2388x1668.png` (MEASURED 2388 x 1668 px, 3,481,650 bytes) | Screen 13, Storm, in the iPad layout. A key of the unit `storm` | `config/showcase.json`, keys; units (id `storm`) |
| `iphone-13` | `references/approved/screens/iphone/Weather App - iPhone 13 Storm - 1179x2556.png` (MEASURED 1179 x 2556 px, 2,915,892 bytes) | Screen 13, Storm, in the iPhone layout. A key of the unit `storm` | `config/showcase.json`, keys; units (id `storm`) |

- The block's picture: "picture Thunderstorm"; the file is `references/approved/showcases/Weather App - Showcase <Label> - 2816x1584.jpg`. The block adds motion to what the picture shows. It adds no object and changes no shape (`kit/spec/MOTION.md`, 3.0 What every block shares; 3.8 (Object), line 431).
- The four things that carry the pictures are seen by eye at full size on `desktop-01`, `ipad-01`, `iphone-01` and the showcases `rainbow`, `thunderstorm`, `sunny`, `heavy_rain`, `snow`, `clear_night` and `fog` (`kit/04-LOOK.md`, 2. What sells the subject, line 28).
- MEASURED Dec 4, 2026, 6:58 PM MT, by looking at the four showcase pictures (Thunderstorm, Snow, Freezing Rain and Sleet, Hot): none carries a word or a number (`kit/spec/DATA.md`, 10.9 Where the pictures and the computed truth differ, line 1104).
- A settled point is never raised as a Match fault (`kit/07-QUALITY-BAR.md`, R1 · Match).

## 3. The frame and camera on each of the three layouts

All figures are starting numbers unless called a ruling; a figure named by a config key is in `config/showcase.json` and there the config wins (`kit/spec/MOTION.md`, 12. The camera). The frame, the box and the camera are those of Now on each layout; the heading is the kind's own.

| Figure | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Reference frame, CSS px | 1408 × 792 | 1194 × 834 | 393 × 852 | `kit/spec/MOTION.md`, 12.1 What the camera fixes; `config/showcase.json`, sizes |
| Pixel ratio; picture px | 2; 2816 x 1584 | 2; 2388 x 1668 | 3; 1179 x 2556 | `config/showcase.json`, sizes |
| Margin; insets | 50; none | 44; none | 20; top 54, bottom 22 | `config/showcase.json`, sizes |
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
| Where seen | Each showcase is the Now screen in that weather, at three sizes. On desktop the sculpture floats over open water with the platform row in front of it and no ring. On iPad 01 Now and iPhone 01 Now the glass hour ring stands upright in front of the sculpture, facing the camera; the sculpture is seen through its opening and its weather lands on the water beyond the ring. The platform row is in front on all three | `kit/spec/MOTION.md`, 3.0 What every block shares |
| Level camera (ruling) | The camera is level; the horizon is put at its row by shifting the frame (an off-centre projection), never by tilting. Fallback: none | `kit/spec/MOTION.md`, 12.1 What the camera fixes |
| World scale | 1 unit is 1 m; sculpture 0.60 m wide (`world.sculptureWidthM`), lowest point 0.23 m over the resting water (`world.sculptureLowM`), `world.scale` 1 | `kit/03-METHOD.md`, Part-by-part methods; `kit/spec/MOTION.md`, 12.13 If the world's scale changes; `config/showcase.json`, world |
| Focus (ruling) | The camera focuses on the front of the hero's glass. Nothing in front of the hero is soft. Softness grows with distance behind it, the same live and in `capture` | `kit/spec/MOTION.md`, 12.1 What the camera fixes |
| Heading, the rule | `thunderstorm` is in the row of wind kinds: the direction the wind comes from + 90°; the wind crosses the frame from left to right, as in every picture that shows wind | `kit/spec/MOTION.md`, 12.4 Heading (line 1330) |
| Heading, the set | Wind from 270; rule used "wind: 270 + 90"; camera heading 0 | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1156) |
| Heading in the config | `kinds.thunderstorm.headingDeg` 0. The config wins over the table | `config/showcase.json`, kinds; `kit/spec/DATA.md`, 10.10 The 25 kinds |
| The two guards | The first (wind under 3 mph, or no direction) fires in no set. The second (the real sun or moon inside the frame beside a glass one) fires in no set: in `thunderstorm` the moon is 88 degrees left of the heading and the sun is down | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1177) |
| Side of the wind | The camera's heading puts the wind from screen left in every wind kind; no sculpture is ever mirrored | `kit/spec/MOTION.md`, 3.0 What every block shares |
| Across-screen wind | −speed × sin(wind-from direction − camera heading), positive to screen right. For the wind kinds the across-screen part is the whole wind, to screen right | `kit/spec/MOTION.md`, 2.2 The water (line 166) |
| A change of kind | A change of kind set by `?kind=` crosses the whole sky over and draws no turn | `kit/spec/MOTION.md`, 12.4 Heading (line 1339) |
| Smallest drawn mark (ruling) | No drop, bead, streak, flake or spark is drawn thinner than 1 CSS px (`camera.minDrawPx`); a thinner one is drawn at 1 CSS px and dimmed by the same ratio | `kit/spec/MOTION.md`, 12.5 Size on screen |
| Breathing | About 2 mm either way sideways and 1 mm in height (`camera.breathe.sideMm`, `camera.breathe.heightMm`), 1 cycle per loop, live and in `capture`, not under reduced motion; closes with the loop | `kit/spec/MOTION.md`, 12.10 Breathing and answering |
| Heading test | For each of the 25 sets at its instant, the heading the app works out is within 1 degree of the table's, and both guards hold; the wind value read from the set equals the row's; the rate the sculpture is given equals the row's; and neither guard changes any heading | `kit/spec/DATA.md`, 10.10 The 25 kinds (the heading test) |
| Close-up fill | In a close-up still, the sculpture fills between `framing.closeup.minFill` (0.55) and `framing.closeup.maxFill` (0.9) of the frame's height and no part of it is cut by the frame unless the unit's sheet says so. This sheet says nothing on it | `kit/02-SUBJECT.md`, Framing checks; `config/showcase.json`, framing |
| Close-up framing, what the log says | The showcase pictures stand at the close-up's framing with no interface (D126: the cloud with its rain fills 0.80 of the picture's height), not at Desktop Now's camera. Whether the close-up, whose camera is solved against the picture (D126), is asked as a camera match is settled with `rainbow` in Phase 3 | `kit/PROGRESS.md`, D255 (line 522) |
| Close-up camera of this unit (height, distance, focal length, box) | the kit is silent | `kit/spec/MOTION.md`, 12.2 Now (three layouts only) |

## 4. Objects

Ranks on this screen: the showcase is the hero (large); platform icons and hour sculptures are medium; anything drawn at 48 CSS px or less is small (`kit/spec/MOTION.md`, 1.2 The motion laws, M9). The kind's block is `kit/spec/MOTION.md`, 3.8 `thunderstorm`, lines 429 to 442. Not repeated in the blocks: `hover` and `turn` (2.4), the water at the state the wind gives (2.2), the sky and light (2.3), beads and glints on glass (2.4), the reduced-motion rule and the iPhone count (2.1) (`kit/spec/MOTION.md`, 3.0 What every block shares).

### 4.1 The glass cloud (the body)

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | Picture Thunderstorm. A storm cloud of glass with purple-white lightning inside it, one bolt to the water with spray at its foot and a column of reflected light, rain | `kit/spec/MOTION.md`, 3.8 (Object), line 431 |
| In the kinds' table | A dark cloud lit violet from inside, a bolt down to the water | `kit/02-SUBJECT.md`, The 25 kinds (line 61) |
| Feel | Power held inside glass. Long dark, then the cloud lights from within | `kit/spec/MOTION.md`, 3.8 (Feel), line 432 |
| Time scale | S = 0.5 | `kit/spec/MOTION.md`, 3.8 (Object), line 431; 2.1 Scale, clocks and loops (line 101) |
| Size and place | 0.60 m wide, lowest point 0.23 m over the resting water; drawn in the box of section 3 | `kit/spec/MOTION.md`, 12.2 Now |
| Budget for a large object | At most 1 per screen, 120,000 triangles, 12 draw calls | `kit/03-METHOD.md`, 11. The small family |
| Material | The app's own glass shader, two grades on one code path. Large objects use `full glass` (bends the picture already drawn behind it). The three.js transmission material is not used | `kit/03-METHOD.md`, 1. Glass |
| Body | `shell`: wall 4% of the lobe's radius thick; the middle bends little, the rim shows the bright and dark lines of blown glass | `kit/03-METHOD.md`, 1. Glass |
| Draw order | First the sky, the water and everything that is not glass. Then glass in depth layers, far to near. The inside of a hollow thing (its cloud, its liquid, its bolt) is drawn just before its shell | `kit/03-METHOD.md`, 1. Glass (line 133) |
| The rim in this kind | In `thunderstorm` the vapour is lit violet from inside and the glass rim takes that light | `kit/04-LOOK.md`, 2. What sells the subject (line 32) |
| Motion `hover` | The whole sculpture rises and sinks ±1% of its height, 1 cycle per loop, phase seeded per object (starting number) | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Motion `turn` | Turns ±2° about its upright axis, 1 cycle per loop, a quarter loop behind `hover` (starting number) | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Must be seen to move | The bent world slides inside the glass against the turn; highlights slide, they do not blink; the colour fringe shifts; the mirror image rises and sinks with `hover`; the caustic sways | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Beads | Water gathers as beads on the underside and lower sides in rain, fog and ice. A bead on a side wall rests 0.5 to 3 s, then slides 5 to 30 mm at 20 to 80 mm/s (starting numbers). It leaves no line. Each run is a slot | `kit/spec/MOTION.md`, 2.4 The glass itself (line 283) |
| Event `drip`, what it is | One large bead swells over 1 beat, lets go, falls and makes a tall crown and a `ring`. Natural rate is in each block. The film can cue it | `kit/spec/MOTION.md`, 2.4 The glass itself (line 284) |
| Event `drip`, its rate in this kind | the kit is silent | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| Event `glint`, what it is | A small star of light on a rim or bubble, rising over 0.25 beat and fading over 0.5 beat, less than 1% of the frame. Natural rate is in each block. The film can cue it | `kit/spec/MOTION.md`, 2.4 The glass itself (line 285) |
| Event `glint`, its rate in this kind | the kit is silent | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| Rigid | Glass never stretches, swells, breathes or fades in place; it moves only as a whole | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Arrives and leaves | Arriving and leaving are `form`, `unform` and the change of kind in section 9. A block names only what follows the arrival | `kit/spec/MOTION.md`, 3.0 What every block shares |
| Reduced motion | `hover` and `turn` stay at the same slow rate; beads stay | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Layout differences | `full glass` layers: 3 desktop, 2 iPad, 1 iPhone (the large sculpture only). Colour split: 3 reads desktop, 1 read iPad and iPhone. Caustic target 512x512, 256x256, 128x128 | `kit/03-METHOD.md`, 16. Devices and budgets |
| Named fallback | `light glass` for every object, and for the large sculpture one copy of the picture a frame read with a single-surface bend (two draws of the scene, never seven) | `kit/03-METHOD.md`, 1. Glass |
| Tests | `glass-bend`, `glass-not-white`, `glass-thickness`, `glass-through`, `caustic` | `kit/03-METHOD.md`, 1. Glass |
| Tests | Bent picture shifts by at least 2 CSS px at large size and over one `turn`; with the weather layer off the glass region still changes in any 2 seconds; the outline is the same in every frame once `hover` and `turn` are undone | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Test | `rigid-glass`: real size the same within 0.5% on all three layouts | `kit/spec/MOTION.md`, 12.15 Tests |

### 4.2 The vapour inside it

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | A real cloud body, marched through, inside the shell. Never built before (lightning inside a glass cloud). The density is a union of soft balls, one for each lobe of the shell and 12% smaller, cut into by a 3D noise of puffs and wisps | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 145) |
| Density in this kind | Density and darkness come from the kind: thin and bright for fair weather, three times as dense with a dark base for `thunderstorm` | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 147) |
| Ambient in this kind | Dark vapour churns; a faint purple light wanders inside the cloud at ±5% (1 cycle per loop), so the cloud is never dead between flashes | `kit/spec/MOTION.md`, 3.8 (Ambient), line 435 |
| Seen | In `thunderstorm` it is lit violet from inside and the glass rim takes that light. Failed: a flat grey fill; a texture stuck on the wall | `kit/04-LOOK.md`, 2. What sells the subject (line 32) |
| Texture | One tiling 3D texture of 64x64x64, made at load from the seed | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 145) |
| Light from outside | Along each view ray, steps from front to back; at each step the light that reaches it from the sun or moon is found by 6 short steps toward it; two lobes of the Henyey-Greenstein rule, 0.8 forward and 0.3 back; the zenith and horizon light of `light()` fill the shade | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 146) |
| Light from inside | Each lightning source in `light()` (part 6) adds light that falls off with distance and with the cloud between it and the step, so the cloud glows from within and its lobes show | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 146) |
| Steps | 48 steps for a large cloud on desktop, 32 on iPad, 20 on iPhone, 96 in `capture`; drawn at half size on iPad and iPhone. Each ray starts at an offset taken from a fixed pattern on the screen; the pattern never changes from frame to frame | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 147) |
| Motion | A stream that rolls slowly, rising in the middle and sinking along the walls, at 10 to 20 mm/s (starting number). Never leaves the glass, never shows a hard edge, returns at p = 1. Its amount follows the data (cloud cover, rain rate) | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Loop | Rain and vapour as 3.4: vapour and veil are streams | `kit/spec/MOTION.md`, 3.8 (Loop), line 438; 3.4 (Loop) |
| Reduced motion | Vapour at half speed | `kit/spec/MOTION.md`, 2.4 The glass itself |
| Named fallback | 24 flat slices through the same 3D texture, facing the camera, blended back to front, one stored light value per slice | `kit/03-METHOD.md`, 2. The cloud inside the glass |
| Test `cloud-inside-light` | At a lightning event the mean brightness inside the shell rises by at least 50% while the picture outside the shell, the bolt and their mirror image changes by less than 10% | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 151) |
| Tests | `cloud-lit` (the half of the cloud toward the sun is at least 25% brighter than the half away from it at the look sample's moment), `cloud-loop` (frame 0 and the frame 2 bars later are identical), `cloud-steady` (two draws of one frame are identical) | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 151) |

### 4.3 The rain

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | Supporting: rain at the 15 mm/h row (166 in the air); during a stroke every drop in the air shows as a sharp bright dot, with no streak | `kit/spec/MOTION.md`, 3.8 (Supporting), line 434 |
| Rate shown | `thunderstorm` 15 | `kit/spec/MOTION.md`, 2.2 The water, the rate each kind is shown at (line 200) |
| Rate in the set | 15 mm per hour (byte 30; 0.59). Pinned as the byte of the `rain` layer at the place (D40), at the rate `kit/spec/MOTION.md` 2.2 shows the kind at. `tornado` has the rate of `thunderstorm`, since its code is `tsra` | `kit/spec/DATA.md`, 10.10 The 25 kinds (lines 1156, 1145) |
| Rate in the config | `kinds.thunderstorm.rateMmH` 15 | `config/showcase.json`, kinds |
| Rain table row | 15 (0.59): 3870 drops of 0.5 mm and over per m² per s; 166 in the air at once under the cloud; 383 born per second on screen at S 0.5; 31% raise a crown (1.2 mm and over); 6.2% raise a tall crown and a jet (2 mm and over); ring height 0.64 mm rms; ring slope 0.12 rms | `kit/spec/MOTION.md`, 2.2 The water (the rain table) |
| Count gain (ruling) | The count is the physical count × a density gain of 3, a starting number | `kit/spec/MOTION.md`, 2.2 The water (line 175) |
| Where it falls | The sculpture's rain is born at the beads on its underside, not in the sky. The area under the cloud is 0.066 m² (an oval 0.42 m by 0.20 m). Drops are born over the whole area under the cloud, front to back | `kit/spec/MOTION.md`, 2.2 The water (lines 174, 175); 3.4 (Numbers) |
| Fall | A drop lets go from rest and falls under gravity (9.81 m/s²) from its bead's own height, 0.23 m at the lowest point: 0.22 s real, 0.43 s at S 0.5. It meets the water at about 2.1 m/s | `kit/spec/MOTION.md`, 2.2 The water (line 174) |
| Wind in the set | From 270, 9 mph (14.48), no gust | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1156) |
| Wind in the config | `kinds.thunderstorm.windFromDeg` 270, `windMph` 9, `gustMph` null | `config/showcase.json`, kinds |
| Wind at the sculpture | The wind at the sculpture (0.3 m up) is 0.68 × the reported wind (reported at 10 m; MEASURED by working the formula) | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 246) |
| Lean | MEASURED by working this law over the fall of 0.23 m: at 9 mph a 1.2 mm drop leans 16° and a 3 mm drop 6°. Cap 60°. On screen the tangent of its lean is the tangent above × the across-screen share of the wind: 1 in the wind kinds | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 247) |
| Data | Rain rate and wind as 3.4 (rain rate sets the count, the sizes, the crown share and the ring height; wind speed and direction set the lean and the sea). No live number drives the flashes | `kit/spec/MOTION.md`, 3.8 (Data), line 437; 3.4 (Data) |
| How a drop is stored | One slot of a fixed, seeded list: birth phase, its bead, size, lean. Place is a formula of age | `kit/03-METHOD.md`, 5. Falling weather |
| How a drop is drawn | A small capsule that faces the camera, stretched along its path by the distance it moves while the shutter is open. It shows the sky and sea behind it upside down, bright at the bottom, with one glint from the sun or a bolt | `kit/03-METHOD.md`, 5. Falling weather (line 183) |
| At a flash, the method | The rain under it glints. `flash-lights-all` asserts the glass rim, the rain and the water under the cloud each brighten at a flash | `kit/03-METHOD.md`, 6. Lightning (lines 192, 194) |
| Mist veil | Drops under 0.5 mm are not drawn one by one. They are the mist veil: a soft grey depth-layered haze under the cloud that drifts with the wind and thickens with the rate | `kit/spec/MOTION.md`, 2.2 The water (line 176) |
| Loop | Rain and vapour as 3.4: drops, crowns, rings and bead runs are slots; vapour and veil are streams | `kit/spec/MOTION.md`, 3.8 (Loop), line 438; 3.4 (Loop) |
| Event `gust` in this kind | the kit is silent | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| iPhone | Starting number: slot counts × 0.5 with drop and flake sizes unchanged, the same speeds, the same events, the same loop. UNKNOWN: the count the iPhone can hold at its frame rate floor | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 139) |
| Reduced motion | The leading weather keeps falling at half its count; no event that flashes, jumps or gusts fires. As 3.4: half the count; crowns become dimples; rings stay | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 137); 3.4 (Reduced motion) |
| Named fallback | Same list and formulas, drawn as plain soft streaks with one glint and no lens; slots, counts, rings and crowns stay | `kit/03-METHOD.md`, 5. Falling weather |
| Tests | `rain-sizes`, `rain-speed`, `rain-not-uniform`, `rain-follows-data` (a west wind leans the fall east), `rain-stored`, `rain-loop` | `kit/03-METHOD.md`, 5. Falling weather |
| Test | Count and slope within 20% of the table's row; every drop of 0.5 mm and over starts a ring, 1.2 mm and over a crown | `kit/spec/MOTION.md`, 2.2 The water |
| Checks | As 3.4: drops differ in size, speed, depth and lean (not uniform parallel streaks at one depth); the rain is not a flat overlay; every landing has a ring and the larger ones a crown; rings are packets, not sine ripples | `kit/spec/MOTION.md`, 3.4 (Checks) |
| The count on main, a fault in the list | Fault 114: the count of drops in the air does not follow the kind's rate; MEASURED by the rain's builder on the close-up: 110 streaks against the picture's 237 | `kit/FAULTS.md`, fault 114 (line 118) |

