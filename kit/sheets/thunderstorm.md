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
| In the portfolio loop | Each kind of `loop.kinds` has 2 bars: it holds for 1 bar, then changes to the next over 1 bar by the kind-to-kind move. One lightning strike is cued in the hold of `thunderstorm` | `kit/01-BRIEF.md`, The card (portfolio card) (line 136); `config/showcase.json`, loop |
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

### 4.4 Lightning: the glow in the cloud and the bolt

| Aspect | What the kit says | Source |
|---|---|---|
| Leading | `lightning.glow` and `lightning.strike` | `kit/spec/MOTION.md`, 3.8 (Leading), line 433 |
| Law M10, comfort | When the device asks for reduced motion: no camera moves, no slides, no flashes; objects keep only slow ambient motion and screens change by a fade. Always, for everyone and in the film: no more than three flashes in any one second, and a flash is a glow inside cloud, never a full-frame white | `kit/spec/MOTION.md`, 1.2 The motion laws (M10), line 54 |
| Ruling for M10 in this kind | Planner's ruling, Dec 4, 2026, for M10: a flash is 2 or 3 strokes inside 0.35 s, 0.10 to 0.12 s apart, then no stroke for at least 2 beats; the light stays in the cloud, the bolt and its image in the water; the frame's mean brightness rises no more than 10% per stroke | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436 |
| Event `lightning.glow` | The vapour lights from one seeded spot inside, 2 or 3 strokes at 100%, 70% and 45%, each rising in 1 frame and fading over 0.1 s, then an afterglow fading over 1 beat; 5 per schedule | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| Event `lightning.strike` | A glow first; on its first stroke the channel runs from the underside to the water over 2 frames, forked once or twice; later strokes relight the same channel; at its foot a crown 5 times the size of a tall crown and a `ring`; 1 per schedule | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| Start | Both start on a beat | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| Loop | Flashes are events only | `kit/spec/MOTION.md`, 3.8 (Loop), line 438 |
| One timetable per screen (ruling) | Planner's ruling, Dec 4, 2026: every `lightning.strike` and every `lightning.glow` that has strokes, on every object of a screen (the hero, an icon, a dome, a map cell), takes its start from one seeded timetable for that screen, on which no two flashes start within 3 beats of each other, or within 1.1 s where 3 beats are shorter than that. An object whose turn has not come keeps its slow inner light. Reason: M10 counts strokes over the whole frame, and objects seeded apart can flash on one beat. Fallback: none needed | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 126) |
| The timetable in the method | A flash is an event of law M6, on the seeded timetable or cued by the film. Inside one flash: a leader that grows down from the cloud, then 2 or 3 strokes. The app shows at most 3 strokes in a flash and after a flash no stroke anywhere on the screen for at least 2 beats, which keeps law M10 (no more than three flashes in any second; STATED: https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html) | `kit/03-METHOD.md`, 6. Lightning (line 191) |
| DISAGREE: the sources of light in the cloud (a) | The vapour lights from one seeded spot inside | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| DISAGREE: the sources of light in the cloud (b) | Each flash has 1 to 3 light sources on a hidden, seeded path inside the cloud body. They are entered in `light()`, and the march of part 2 does the rest: the cloud lights from within, its lobes and the glass rim show, the rain under it glints, and the water mirrors it. A flash is a glow inside cloud, never a white frame | `kit/03-METHOD.md`, 6. Lightning (line 192) |
| DISAGREE: the bolt's forks (a) | Forked once or twice | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| DISAGREE: the bolt's forks (b) | A seeded, forked path from the cloud's base to the water, made by splitting a line again and again with smaller sideways steps, with 2 to 4 side forks that die out | `kit/03-METHOD.md`, 6. Lightning (line 193) |
| The bolt, how drawn | A thin bright ribbon that faces the camera, 1.5 px at its core, with a soft glow round it. It reaches the water inside the rain shaft, raises a crown and a ring there (part 3), and is in the mirrored draw. Its shape is fixed for a flash and new for the next, from the flash's number and the seed | `kit/03-METHOD.md`, 6. Lightning (line 193) |
| A stroke at a frame | A lightning stroke's brightness at a frame is the mean of its curve over that frame's 1/60 s, not its value at one instant, so a short stroke is never missed between frames | `kit/03-METHOD.md`, Determinism and simulation caching (line 332) |
| Fast thin elements | Fast thin elements (bolts, sparks, storm particles) draw as shutter streaks or interpolated sub-frame motion so low sample counts do not break into separate dots | `kit/03-METHOD.md`, Determinism and simulation caching (line 331) |
| No stepped simulation (ruling) | Every drop, flake, ring, bank of fog, stroke of lightning and ribbon is a formula of motion time and a seed (law M3) | `kit/03-METHOD.md`, Determinism and simulation caching (line 329) |
| In `light()` | `light()` returns, among the rest, up to 4 short-lived lights (lightning, by part 6). No part has a lamp of its own, except light the weather itself makes (lightning, the sun sculpture's glow, the northern lights), and those are entered in `light()` so that everything else receives them | `kit/03-METHOD.md`, 4. Sky and light (line 172); What has to be true of any technique (line 73) |
| What it lights, the motion file | Light inside the glass (a lightning glow, a sun core) lights the vapour, the inner walls and the water below. It never whitens the whole frame (M10) | `kit/spec/MOTION.md`, 2.4 The glass itself (line 288) |
| What it lights, the look file | Lightning, inside the cloud, which lights the vapour from within, the glass rim and the water. Test: `one-light` | `kit/04-LOOK.md`, 3. The light (line 41) |
| DISAGREE: where the light of a stroke may show (a) | The light stays in the cloud, the bolt and its image in the water. Check: no frame is white outside the cloud, the bolt and its image. `cloud-inside-light`: the picture outside the shell, the bolt and their mirror image changes by less than 10% | `kit/spec/MOTION.md`, 3.8 (Numbers, Checks), lines 436, 442; `kit/03-METHOD.md`, 2. The cloud inside the glass (line 151) |
| DISAGREE: where the light of a stroke may show (b) | During a stroke every drop in the air shows as a sharp bright dot. `flash-lights-all` asserts the glass rim, the rain and the water under the cloud each brighten at a flash. The ring's rim catches the light of a `lightning.strike` | `kit/spec/MOTION.md`, 3.8 (Supporting), line 434; `kit/03-METHOD.md`, 6. Lightning (line 194); `kit/spec/MOTION.md`, 7.1 The hour ring (line 967) |
| DISAGREE: the quiet after a flash (a) | Then no stroke for at least 2 beats; after a flash no stroke anywhere on the screen for at least 2 beats | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436; `kit/03-METHOD.md`, 6. Lightning (line 191) |
| DISAGREE: the quiet after a flash (b) | No two flashes start within 3 beats of each other, or within 1.1 s where 3 beats are shorter than that | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 126) |
| DISAGREE: the colour, in words (a) | "A dark cloud lit violet from inside"; "lit violet from inside"; "violet lightning" | `kit/02-SUBJECT.md`, The 25 kinds (line 61); `kit/04-LOOK.md`, 2. What sells the subject (line 32); 5. Exposure, tone and colour (line 54) |
| DISAGREE: the colour, in words (b) | "Purple-white lightning inside it"; "a faint purple light wanders inside the cloud" | `kit/spec/MOTION.md`, 3.8 (Object, Ambient), lines 431, 435 |
| DISAGREE: the colour, in words (c) | STATED: the channel is blue-white, https://en.wikipedia.org/wiki/Lightning ; STATED: the core is blue-white | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436; `kit/03-METHOD.md`, 6. Lightning (line 191) |
| The colour, as a number | the kit is silent | `kit/04-LOOK.md`, 5. Exposure, tone and colour |
| DISAGREE: real lightning, STATED (a) | A flash is typically 3 or 4 strokes, 40 to 50 ms apart; a stroke lasts 60 to 70 millionths of a second; the median flash lasts 0.52 s, https://en.wikipedia.org/wiki/Lightning . At S 0.5 strokes are 0.08 to 0.10 s apart | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436; `kit/03-METHOD.md`, 6. Lightning (line 191) |
| DISAGREE: real lightning, STATED (b) | 3 to 5 strokes in one flash, about 60 ms apart, the whole flash 200 to 300 ms. STATED, https://www.eskom.co.za/wp-content/uploads/2026/10/75.-rakov-2007.pdf . S 0.5. Strokes 120 ms apart. Shown as 2 or 3 strokes inside 0.35 s, then no stroke for at least 2 beats (section 3, `thunderstorm`) | `kit/spec/MOTION.md`, 4.3 Real numbers, and what they become on an icon (line 732) |
| Cloud flashes against ground flashes | STATED: there are "roughly 5 to 10 times as many cloud flashes as there are ground flashes", https://www.nssl.noaa.gov/education/svrwx101/lightning/faq/ | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436 |
| Half speed | Rain, hail, splashes and lightning are shown as a camera at double frame rate would show them: half speed | `kit/spec/MOTION.md`, 1.2 The motion laws (M8), line 52 |
| Cued by the film | The film can cue every event a block lists, on any bar and beat, and can hold the natural rate off (M6). In every shot of a kind the film fires at least one event of that kind, on a beat or a hit of the music | `kit/spec/MOTION.md`, 3.0 What every block shares (line 319) |
| In a unit clip | The natural schedule is held off and the events listed for the clip, those that fit inside the loop and return, fire once each on a stated beat, and end before the loop ends, so the clip closes | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 125) |
| Scales | Medium keeps the glow and the rain. Small keeps the glow swelling inside the cloud, no strike | `kit/spec/MOTION.md`, 3.8 (Scales), line 440 |
| Reduced motion, the kind | No stroke and no bolt. The inner light swells and fades over 2 beats, by less than 10% of full brightness | `kit/spec/MOTION.md`, 3.8 (Reduced motion), line 441 |
| Reduced motion, the method | Under reduced motion there is no flash, only a slow glow in the cloud | `kit/03-METHOD.md`, 6. Lightning (line 191) |
| Reduced motion, every object | No event that flashes, jumps or gusts fires; slow events (`drip`, `twinkle`, `glint` at half rate) stay | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 137) |
| Reduced motion, a visitor | No camera moves, no slides, no flashes; objects keep slow ambient motion and falling weather keeps falling at a lower count; screens change by a one-beat fade | `kit/02-SUBJECT.md`, What a visitor can do (line 111) |
| Clip limits | Whites never clip except, among others, the core of a lightning bolt | `kit/04-LOOK.md`, 5. Exposure, tone and colour (line 55) |
| Glow | Bloom only on truly bright sources, among them the lightning bolt and its glow in the cloud. Never veil the subject or add decorative flares | `kit/04-LOOK.md`, 6. Glow (line 65) |
| Named fallback | 8 bolt paths made at load from the seed and drawn as the same ribbon; the glow in the cloud as one light whose strength falls with distance and with the cloud's density at each point, without the short march toward it | `kit/03-METHOD.md`, 6. Lightning (line 195) |
| Checks of the block | Never more than 3 strokes in any second; no frame is white outside the cloud, the bolt and its image; the same schedule and seed give the same bolt shape every time; the bolt never stays lit longer than 0.15 s per stroke | `kit/spec/MOTION.md`, 3.8 (Checks), line 442 |
| Tests of the method | `flash-count` asserts no window of 1 second holds more than 3 peaks of brightness, over a whole 8-bar timetable. `flash-area` asserts the share of the frame whose brightness changes by 10% or more between two frames is under 25% at every flash. `flash-lights-all` asserts the glass rim, the rain and the water under the cloud each brighten at a flash. `bolt-steady` asserts a flash drawn twice has the same path, and two flashes have different paths. `flash-cue` asserts a flash cued on a beat of a test map peaks within 1 frame of that beat | `kit/03-METHOD.md`, 6. Lightning (line 194) |
| Test of the law | With reduced motion asked for: no `lightning.strike` fires. Always, film included: in any one second no more than three strokes; no stroke raises the frame's mean brightness by more than 10%; no frame is more than half white | `kit/spec/MOTION.md`, 11.1 One test per law (M10), line 1215 |
| DISAGREE: what M10 counts (a) | No more than three flashes in any one second | `kit/spec/MOTION.md`, 1.2 The motion laws (M10), line 54; `kit/03-METHOD.md`, 6. Lightning (line 191) |
| DISAGREE: what M10 counts (b) | A flash is 2 or 3 strokes; in any one second no more than three strokes; never more than 3 strokes in any second; no window of 1 second holds more than 3 peaks of brightness | `kit/spec/MOTION.md`, 3.8 (Numbers, Checks), lines 436, 442; 11.1 One test per law (M10), line 1215; `kit/03-METHOD.md`, 6. Lightning (line 194) |
| DISAGREE: how white a frame may be (a) | A flash is a glow inside cloud, never a full-frame white; no frame is white outside the cloud, the bolt and its image | `kit/spec/MOTION.md`, 1.2 The motion laws (M10), line 54; 3.8 (Checks), line 442 |
| DISAGREE: how white a frame may be (b) | No frame is more than half white. The share of the frame whose brightness changes by 10% or more between two frames is under 25% at every flash | `kit/spec/MOTION.md`, 11.1 One test per law (M10), line 1215; `kit/03-METHOD.md`, 6. Lightning (line 194) |
| The lens | R4 Motion also looks for lightning that is hard to look at (M10) | `kit/07-QUALITY-BAR.md`, R4 · Motion (line 225) |

### 4.5 The water, the rings and the bolt's foot

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | One flat sea to the horizon, dark and near still; slope from three sources added: the wind's waves, the rings of drops, the wake of things that touch it | `kit/03-METHOD.md`, 3. Water |
| At a stroke | The water flashes a long broken column under the bolt | `kit/spec/MOTION.md`, 3.8 (Supporting), line 434 |
| In the picture | One bolt to the water with spray at its foot and a column of reflected light | `kit/spec/MOTION.md`, 3.8 (Object), line 431 |
| The bolt's foot, the block | At its foot a crown 5 times the size of a tall crown and a `ring` | `kit/spec/MOTION.md`, 3.8 (Events), line 439 |
| The bolt's foot, the method | It reaches the water inside the rain shaft, raises a crown and a ring there (part 3), and is in the mirrored draw | `kit/03-METHOD.md`, 6. Lightning (line 193) |
| A tall crown | 2 mm and over: a tall crown 20 to 35 mm wide, 8 to 15 mm tall; a jet rises 10 to 30 mm; 5 or 6 crests, seen out to 0.5 m or more, gone in 3 to 4 s real | `kit/spec/MOTION.md`, 2.2 The water |
| Smaller drops | 0.5 to 1.2 mm: a dimple and a bright point; no crown; 3 crests. 1.2 to 2 mm: a low crown 6 to 15 mm wide, 3 to 6 mm tall; 4 crests | `kit/spec/MOTION.md`, 2.2 The water |
| Ring speed | The front runs at 0.23 to 0.30 m/s real, 0.115 to 0.15 m/s shown at S 0.5 | `kit/spec/MOTION.md`, 2.2 The water |
| Sea state for the set's wind | The 4 to 12 mph row: "Small wavelets" to "Large wavelets. Crests begin to break"; longest wave 0.40 m; height 5 to 10 mm; crests none below 8 mph, then a few glassy ones; spray none | `kit/spec/MOTION.md`, 2.2 The water (line 157) |
| Mirror | The scene is drawn once more, mirrored in the water plane, at half size (the sculptures, the rain, the bolt; the sky is read from the panorama and needs no draw) | `kit/03-METHOD.md`, 3. Water (line 160) |
| Columns of light | Near the camera each ripple and ring breaks the column; far off, where ripples are smaller than a pixel, the mirror is read 4 times along the up-and-down line with fixed offsets whose spread comes from the slope, never from a new random number. Planner's arithmetic, not a measurement: a column seen from 7.5° above the water is about 8 times taller than wide | `kit/03-METHOD.md`, 3. Water (line 160) |
| How rings are drawn | Stamped squares into the top-down slope texture (1024x1024 desktop, 512x512 iPad and iPhone, the 2 m square under and round the sculptures) from the list of drops alive at this frame; nothing carried from the frame before | `kit/03-METHOD.md`, 3. Water |
| Layout differences | Mirror: whole scene at half size on desktop and iPad; large sculpture and its weather at one third size on iPhone | `kit/03-METHOD.md`, 16. Devices and budgets |
| Reduced motion | No stroke and no bolt, so no crown at a bolt's foot. As 3.4: crowns become dimples; rings stay | `kit/spec/MOTION.md`, 3.8 (Reduced motion), line 441; 3.4 (Reduced motion) |
| Named fallback | No mirrored draw; the water mirrors the sky from the panorama and each sculpture's reflection is a small picture taken from below at load and at each change of kind | `kit/03-METHOD.md`, 3. Water |
| Tests | `water-mirror`, `column`, `no-sine`, `water-loop`, `ring-born` (centre within 2 mm, first frame is the landing frame), `ring-speed` (within 10%) | `kit/03-METHOD.md`, 3. Water |
| A fault in the list | Fault 110: `thunderstorm` on Desktop, across the horizon on the right half, a saturated blue band lies across the line where the picture has a dim grey sea meeting a dark sky | `kit/FAULTS.md`, fault 110 (line 114) |

### 4.6 The sky and the light at its instant

| Aspect | What the kit says | Source |
|---|---|---|
| The instant | Night: the test instant is June 18, 2026, 10:00 PM MDT | `kit/spec/MOTION.md`, 3.8 (Object), line 431; `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122) |
| The instant in the config | `kinds.thunderstorm.testTime` 2026-06-19T04:00:00Z | `config/showcase.json`, kinds |
| Why this instant | Each instant is the one whose computed sky is the light of that kind's approved picture. Four of them moved on Dec 4, 2026: `thunderstorm` to night. In Phase 4 a builder may move a kind's instant if its look reads closer to the picture at another hour; that is logged | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1112) |
| Sun at the instant | -13.46 degrees, 317.75. Horizons: sun -13.364, 317.746. It is night by D10 (the sun is 13.5 degrees under the horizon) | `kit/spec/DATA.md`, 5.4 Two more checked instants (line 551); 10.10 The 25 kinds (line 1122) |
| Moon at the instant | 18.86 degrees, 272.38, 22.1 percent. Horizons: moon 18.859, 272.378. The moon is 88 degrees left of the heading and the sun is down | `kit/spec/DATA.md`, 5.4 Two more checked instants (line 551); 10.10 The 25 kinds (line 1177) |
| The old instant | June 18, 2026, 1:00 PM MDT: sun 73.68 degrees, 179.03; moon 36.82 degrees, 100.22, 18.6 percent | `kit/spec/DATA.md`, 5.4 Two more checked instants (line 550) |
| With `time=` | `?kind=thunderstorm` alone opens at 10:00 PM on June 18, 2026; `?kind=thunderstorm&time=13:00` opens at 1:00 PM on the same date with the same weather | `kit/spec/DATA.md`, 1.3 How the app picks a data mode (line 50) |
| Method | Sun and moon by Astronomy Engine from world time; the air by the sky of Hillaire 2020. Night: the same model lit by the moon at its phase, with the exposure set by a fixed curve of the sun's height, never by reading the picture | `kit/03-METHOD.md`, 4. Sky and light (line 169) |
| Stars | The bright stars of the HYG catalogue to magnitude 6.5, drawn as small squares, never as points, turned by the hour and the latitude so the sky is the true sky of the place | `kit/03-METHOD.md`, 4. Sky and light (line 170) |
| Sky cloud | A layer between 1.5 and 4 km, cover from the data, marched with 24 steps into the sky panorama 1024x512. In `capture` the panorama is made whole each frame; live, 8 strips over 8 frames | `kit/03-METHOD.md`, 4. Sky and light |
| Sky cover of the `thunderstorm` set | the kit is silent | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| The storm's sky by side (paler or darker, left or right), in the specs | the kit is silent | `kit/spec/MOTION.md`, 3.8 and 2.3; `kit/03-METHOD.md`, 4. Sky and light; `kit/04-LOOK.md`, 3. The light |
| The sky by side on the approved picture, MEASURED | MEASURED Dec 6, 2026, 7:10 AM MT with Pillow (`ImageStat.Stat(...).mean` of a crop of `showcase-thunderstorm` at 2816 x 1584; luma as 0.2126 R + 0.7152 G + 0.0722 B; left block x 0 to 700, right block x 2116 to 2816, both clear of the sculpture). Rows 0 to 400: left 6, 14, 25 (luma 13.3), right 5, 12, 22 (10.9). Rows 400 to 800: left 12, 24, 36 (22.0), right 7, 16, 28 (15.1). Rows 800 to 1100: left 16, 29, 41 (26.7), right 9, 19, 30 (17.4). Rows 1100 to 1300, the band over the horizon: left 42, 58, 70 (55.3), right 13, 26, 37 (24.0). The sea under it, rows 1320 to 1584: left 14, 24, 34 (22.4), right 6, 12, 21 (11.4). The largest fall of brightness down the picture (the horizon) is at row 1303 in the left block and row 1297 in the right | `references/approved/showcases/Weather App - Showcase Thunderstorm - 2816x1584.jpg` |
| The sky by side in the log, for the night's ground | Ruled: the night's ground as named settings (the zenith's colour, the horizon's colour, the band's height, the stronger side; the right side is two to four times brighter in the pictures, by its read), fitted to the approved night showcases (Clear Night Moon Down, Clear Night, Full Moon, Partly Cloudy Night). Ruled: the stronger side as a fixture of the stage, named as such in the settings, stands (the four pictures have it on the right at four headings). The ruling names those four pictures and does not name `thunderstorm` | `kit/PROGRESS.md`, D275 (line 542) |
| The sky at the horizon's right half, in the fault list | Fault 110: `thunderstorm` on Desktop, across the horizon on the right half: a saturated blue band lies across the line where the picture has a dim grey sea meeting a dark sky. Cause accepted: the sky's deck was fitted for `rainbow`, so at `thunderstorm`'s hour open twilight air shows under the deck's edge on the sun's side in the lowest 2 degrees and the sea mirrors it; with the deck shut the band is gone | `kit/FAULTS.md`, fault 110 (line 114) |
| Which side the wind goes | The wind crosses the frame from left to right, as in every picture that shows wind (heading 0 for wind from 270) | `kit/spec/MOTION.md`, 12.4 Heading (line 1330); `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1156) |
| Which side the rain leans, in the log | O31, added Dec 6: the same on `thunderstorm`, MEASURED by the rain's builder on the close-up under the cloud: the picture's streaks lean +10.4 degrees (their tops to the right), the build's -13.4; `kit/spec/MOTION.md` 12 gives that kind's heading as the direction the wind comes from + 90 degrees, so the wind crosses the frame from left to right and the rain goes with it. The law stands until Brandon rules | `kit/PROGRESS.md`, O31 (line 637); D284 (l) (line 551) |
| One light | `light()` returns the direct light of the sun or moon, the zenith light, the horizon light, the light the sea throws up, and up to 4 short-lived lights (lightning, by part 6). Every material and the water call it and nothing else | `kit/03-METHOD.md`, 4. Sky and light (line 172) |
| No lamp | There is no key lamp, fill lamp or rim lamp. The key is the sun or the moon where it truly stands | `kit/04-LOOK.md`, 3. The light (line 40) |
| Light in motion time | Colour and height of the light follow the sun or moon; in motion time it changes only with events: `sunbreak`, `lightning.glow`, `lightning.strike`, `flare` | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 241) |
| Sky cloud in motion | Billows: edges and inner shading change by a stream that returns each loop; no drift. Test: the sky region alone changes measurably in any 2 seconds, and its mean brightness changes by less than 2% outside events | `kit/spec/MOTION.md`, 2.3 The sky and the light (lines 239, 243) |
| Event `sunbreak` | Day kinds with cloud | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 251) |
| Sky cloud, real and shown | Real: drifts with the wind aloft; cover follows the cloud cover number. Shown: billows, no drift | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 239) |
| What moves in the sky | The real sky is too slow to see inside one loop. So in the sky M1 is met by billow, twinkle, the glitter on the water and the slow slide of haze, and by nothing faster | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 243) |
| Haze, distant veil | Real: thickens and thins with visibility. Shown: slides slowly sideways in two depth layers (stream) | `kit/spec/MOTION.md`, 2.3 The sky and the light (line 240) |
| Stars | Turn with the sky at the same rate; each star twinkles: ±10% overhead, rising to ±35% within 15° of the horizon, 8 to 16 swings per loop, each star on its own seed. The moon never twinkles | `kit/spec/MOTION.md`, 2.3 The sky and the light (lines 238, 244) |
| World time in a clip and live | In a unit clip and in the tests, world time is held at one instant for the whole clip, so the loop closes. Live, world time follows the real clock, so sky cloud drifts and the sun moves at their true rates | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 109) |
| Which way the sky's cloud billows or drifts by side (left or right), and its speed, for this kind | the kit is silent | `kit/spec/MOTION.md`, 2.3 The sky and the light; 3.8 |
| How bright the kind sits | MEASURED (the middle value of brightness, 0 to 255): the five darkest (`stars`, `partly_cloudy_night`, `full_moon`, `clear_night`, `thunderstorm`) 13 to 26 | `kit/04-LOOK.md`, 5. Exposure, tone and colour (line 57) |
| Clipped cores | MEASURED (pixels at brightness 248 or more; the radius of a circle of the same area, as a share of the picture's width). The largest single patch: 0.39% in `thunderstorm`. All such pixels in the picture together: 1.1% | `kit/04-LOOK.md`, 6. Glow (line 66) |
| Named fallback | Same sun, moon and stars; air from a table made ahead for sun heights from 18° below to 90° above in steps of 2°; sky clouds as two drifting layers of tiling texture | `kit/03-METHOD.md`, 4. Sky and light |
| Tests | `sun-place` (within 0.25°), `one-light`, `sky-steady`, `dusk-order`, `level-horizon`, `upright-edges` | `kit/03-METHOD.md`, 4. Sky and light |
| Faults in the list | Fault 91: Now at night, the sky's pixels are exactly 0,0,0 from the top to the horizon; no approved picture shows a day kind at night. Fault 101: the sky's cloud is not seen at night: thunderstorm draws a clear dark blue sky with no cloud | `kit/FAULTS.md`, faults 91 and 101 (lines 95, 105) |

### 4.7 The platforms and the hour ring under this hero

| Aspect | What the kit says | Source |
|---|---|---|
| One hero (M9) | An icon is never the hero of a screen. Where a screen's hero is a thunderstorm, the icons on it use `lightning.glow` in place of `lightning.strike` | `kit/spec/MOTION.md`, 4.6 Rules for every icon, and their tests (line 830) |
| The platform row | When the hero is itself a thunderstorm the icon uses `lightning.glow` only | `kit/spec/MOTION.md`, 7.2 The platforms row (line 985) |
| Icons that are not the hero | To keep one hero per screen (M9), an icon that is not the screen's hero fires only `twinkle`, `lightning.glow`, `sunbreak` and `drip`; the exceptions are stated in each block | `kit/spec/MOTION.md`, 7. The other screens' objects (line 958) |
| The ring | The showcase's weather is seen through the ring and lands on the water beyond it; the ring's rim catches the light of a `lightning.strike` and of the sun. The ring itself does not `hover` or `turn` | `kit/spec/MOTION.md`, 7.1 The hour ring (line 967) |
| The plates | No two plates move in step; the showcase's weather never lands on a plate | `kit/spec/MOTION.md`, 2.5 The platforms; 7.2 The platforms row |
| Which icons the row and the ring carry in this set | the kit is silent | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| A fault in the list | Fault 28: the thunderstorm by `?kind=`, after the move: all seven days read "88° 62°" with one icon; the icons of WIND, PRESSURE and SUNRISE are missing; the stand-in's pole stands on SUN's platform | `kit/FAULTS.md`, fault 28 (line 57) |

### 4.8 The icons I17, I18, I19

These are parts of the unit `icons` (`kit/02-SUBJECT.md`, The units). The rows are here because they are the small relatives of this kind.

| Aspect | What the kit says | Source |
|---|---|---|
| I17 | Thunderstorm, `thunderstorm`. Relative of `thunderstorm` (0.5). Leading `bolt`. Supporting: dark `vapour`; the bolt's light plays on the plate and water. Events `lightning.strike`, `lightning.glow`. Small: bolt glow swells. Feel: charged, waiting, then the strike | `kit/spec/MOTION.md`, 4.5 The 39 icons (line 803) |
| I18 | Thunderstorm with sun, `thunder-sun`. Relative of `thunderstorm` (0.5). Leading `bolt`. Supporting: dark `vapour`; `core` on the sun. Events `lightning.strike`, `lightning.glow`. Small: bolt glow swells | `kit/spec/MOTION.md`, 4.5 The 39 icons (line 804) |
| I19 | Thunderstorm at night, `thunder-night`. Relative of `thunderstorm` (0.5). Leading `bolt`. Supporting: dark `vapour`; `gleam` on the crescent. Events `lightning.strike`, `lightning.glow`. Small: bolt glow swells | `kit/spec/MOTION.md`, 4.5 The 39 icons (line 805) |
| The part `bolt` | The glass bolt always holds a low light that crawls from its top to its tip once per 2 beats. `lightning.strike` lifts it. 4 crawls per loop. Small: the bolt's glow swells and falls once per 2 beats. No strike. Reduced motion: glow swells once per loop | `kit/spec/MOTION.md`, 4.4 The moving parts (line 750) |
| `lightning.strike` on a medium icon | 1 beat. On the beat the bolt and the cloud's inside jump to full light within one frame and fall to 40% in 60 ms. A second stroke at 120 ms. On half the strikes (seeded) a third at 240 ms. Then the light fades to rest by the end of the beat. Light shows only in the cloud, the bolt, and their reflection on the plate and water | `kit/spec/MOTION.md`, 4.4 The moving parts (line 770) |
| `lightning.glow` on a medium icon | 4 per schedule, 2 beats. A soft light moves inside the cloud and fades. No stroke | `kit/spec/MOTION.md`, 4.4 The moving parts (line 771) |
| DISAGREE: the rate of `lightning.strike` on a medium icon (a) | 2 per schedule | `kit/spec/MOTION.md`, 4.4 The moving parts (line 770) |
| DISAGREE: the rate of `lightning.strike` on a medium icon (b) | On desktop and iPad the thunderstorm icon (MON on Desktop 1) may fire `lightning.strike` once per schedule, its light kept to its own plate and reflection. This is the one exception to the rule at the top of this section. Fallback, if it pulls the eye from the hero on the look sample, it drops to `lightning.glow` | `kit/spec/MOTION.md`, 7.2 The platforms row (line 985) |
| DISAGREE: what the medium size keeps (a) | Medium keeps the glow and the rain | `kit/spec/MOTION.md`, 3.8 (Scales), line 440 |
| DISAGREE: what the medium size keeps (b) | I17 at medium: leading `bolt`, dark `vapour`, `lightning.strike` and `lightning.glow`; the row names no drops. The number of drops, flakes and bars is fixed by the picture and does not change with data. Section 4 is the authority for the icon | `kit/spec/MOTION.md`, 4.5 The 39 icons (line 803); 4.6 Rules for every icon, and their tests (line 829); 3.0 What every block shares |
| Small size | A cut-free icon shows only the motion in the "Small" column. It keeps no events | `kit/spec/MOTION.md`, 4.6 Rules for every icon, and their tests (line 831) |
| On This week | The thunderstorm icon (MON) uses `lightning.glow` only | `kit/spec/MOTION.md`, 7.4 This week: the pillars (line 1013) |
| On Places | Atlanta: `lightning.glow` 4 per schedule; `lightning.strike` 1 per schedule, its light seen on the inside of the dome and on its plate only. Reduced motion: no `lightning.strike` | `kit/spec/MOTION.md`, 7.5 Places: the domes (lines 1027, 1028) |
| The glyph `bolt` | Lightning. A low light crawls from the bolt's top to its tip. Once per 2 beats. Never a strike. Reduced motion: glow once per loop. One of the fifteen with no place on a screen in version 1 | `kit/spec/MOTION.md`, 5. The 22 glyphs (lines 866, 847) |
| The scale of an icon (ruling) | An icon is the showcase sculpture drawn smaller, in the same world. The square an icon is drawn in stands for 0.80 m. The gap from the cloud base to the plate is 0.23 m at this scale | `kit/spec/MOTION.md`, 4.2 The scale of an icon (lines 717, 719) |
| The cheaper grade | `light glass` with one read; clouds by the formula of part 2 (no march); their weather is the glass kind the icon sheet shows, among it a glass bolt with a pulse of light running down it. Each has one clear motion that reads at its size and nothing finer than 1.5 px (law M9) | `kit/03-METHOD.md`, 11. The small family (line 238) |
| Which code gives which icon | `tsra`, Thunderstorm (high cloud cover): I17 by day and by night. `tsra_sct` (medium cloud cover) and `tsra_hi` (low cloud cover): I18 Thunderstorm With Sun by day, I19 Thunderstorm At Night by night. Kind `thunderstorm` by day and by night for all three. Words: Thunderstorms (Storms) | `kit/spec/DATA.md`, 4.3 The table (lines 365 to 367) |
| Close-up in the unit `icons` | "A close-up of I17 at a strike": size `desktop`, query `diag=icons-platforms&icon=I17`, frame 242, key `icon-I17`, `compare` "look" | `kit/02-SUBJECT.md`, The units; `config/showcase.json`, units (id `icons`) |

### 4.9 The Storm page's sculpture (the relative)

The Storm page is the unit `storm` (screens 13 and 14), with its own sheet, `kit/sheets/storm.md` (`config/showcase.json`, units, id `storm`). These rows are what the kit says of its lightning and of its tie to this kind.

| Aspect | What the kit says | Source |
|---|---|---|
| Tie to this kind | Desktop 13, iPad 13, iPhone 13; the `storm` unit; large; relative of `thunderstorm` (S 0.5). `storm` needs the kind `thunderstorm` | `kit/spec/MOTION.md`, 8.3 The Storm page: the sculpture (Seen), line 1077; `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (line 128) |
| What it is | A tall glass thundercloud made of clustered glass bubbles: a wide flat top, a narrow tower, a dark base. Lightning inside the tower. A curtain of rain and hail from the base onto a wet glass map slab. A glass measuring rod at the right marked 10,000 to 50,000 ft. A dusk horizon | `kit/spec/MOTION.md`, 8.3 (Seen), line 1077 |
| Leading | The lightning inside the tower. Between strikes a violet light crawls up through the tower (`lightning.glow`). On a `lightning.strike` the branches inside the glass light for 2 or 3 strokes, and the light reaches the flat top and the wet slab | `kit/spec/MOTION.md`, 8.3 (Leading), line 1078 |
| DISAGREE: the rate of its lightning (a) | `lightning.strike`: 8 per schedule on seeded beats, never two within 3 beats; live that is 15 per minute, which at S 0.5 stands for 30 per minute. Severe storms generally exceed 30 flashes per minute, STATED https://hal.science/hal-00162338/document. `lightning.glow`: 8 per schedule; on this page it is the violet light crawling up the tower and has no stroke | `kit/spec/MOTION.md`, 8.3 (Loop and events), line 1083 |
| DISAGREE: the rate of its lightning (b) | Lightning by part 6 at the block's flash rate, and no lightning when the block gives none. The block carries `flashRate` per minute and motion from the ProbSevere outline that overlaps the polygon most, when there is one. No live number drives the flashes (the kind's own block) | `kit/03-METHOD.md`, 14. The storm sculpture (line 274); `kit/spec/DATA.md`, 8.5 The storm block: what the sculpture is made from (line 810); `kit/spec/MOTION.md`, 3.8 (Data), line 437 |
| With the warning sheet open | The storm's `lightning.strike` rate halves, to 4 per schedule, so the words can be read | `kit/spec/MOTION.md`, 8.4 The Storm page: the warning sheet (While open), line 1093 |
| Ambient | `hover` and `turn` at half (±0.5% and ±1 degree), so the top stays level with its mark on the rod | `kit/spec/MOTION.md`, 8.3 (Ambient), line 1080 |
| Reduced motion | No `lightning.strike`. `lightning.glow` rises and falls over 2 bars and changes no part of the frame by more than 10% of full brightness. No `gust`. `hover` and `turn` off | `kit/spec/MOTION.md`, 8.3 (Reduced motion), line 1084 |
| Tests | In any one second no more than three strokes, and the frame's mean brightness never rises more than 10% in a stroke. Light from a strike is absent outside the sculpture, the curtain and the slab's reflection (asserts no full-frame white) | `kit/spec/MOTION.md`, 8.3 (Tests), line 1085 |
| Its size | The sculpture is 0.60 m wide and 0.45 m tall on desktop and iPad, and hangs 0.036 m over the slab, a starting number (`camera.heroes.storm.hoverM`). The iPhone layout draws a narrower make of the same storm, 0.44 m wide (SP33) | `kit/spec/MOTION.md`, 12.8 The Storm page's camera |
| What changes with the data | The event name, every fact, the shape and height of the sculpture, the lightning inside it | `kit/spec/SCREENS.md`, Screen 13. Storm (line 509) |
| What the Showcase pages must show | SEVERE THUNDERSTORM WARNING; Until 11:00 PM EDT (11 PM EDT on the map); MOVING NE 25 mph; Toward Athens; TOP GUST 70 mph; LARGEST HAIL 1.00 in, Quarter size; CLOUD TOP 50,000 ft; Atlanta's kind `thunderstorm` by rule 2 of 4.5; "Storms over Atlanta." on Map and Places | `kit/spec/DATA.md`, 10.7 The storm over Atlanta (line 1054) |
| `flashRate` of the authored storm, as a number | the kit is silent | `kit/spec/DATA.md`, 10.7 The storm over Atlanta |
| When the warning ends | `storm-ended`: the storm sculpture calms over 8 beats and its lightning stops | `kit/spec/SCREENS.md`, 5. States no picture shows (line 628) |
| Its stills in the config | "Desktop Storm", "iPad Storm" and "iPhone Warning" at frame 240; "A close-up of the sculpture at a strike" at frame 242; each with `lightning.strike` cued at bar 1. Clip: "Desktop, one loop with a strike", 480 frames, the same cue | `config/showcase.json`, units (id `storm`) |

### 4.10 The film's shot that shows it: `desk` (Part 7) and the first close-up

| Aspect | What the kit says | Source |
|---|---|---|
| The unit | `desk`, Phase 4, film only: the three devices on a desk; key `film-desk`. Stills: the room dark; the room lit by lightning; the push toward the monitor; the monitor's edge close. Clip: the dark room through the strike, from the cue `desk:dark` to the cue `desk:glow` | `kit/02-SUBJECT.md`, The units |
| Its stills and clip in the config | Size 1920x1080: "The room dark" frame 3321; "The room lit by lightning" frame 3840; "The push toward the monitor" frame 4200; "The monitor's edge close" frame 4265; each with key `film-desk`, `compare` "look". Clip 960x540, first frame 3291, 687 frames, parts `dark-to-strike` (549 frames) and `strike-to-glow` (first frame 3840, 138 frames) | `config/showcase.json`, units (id `desk`) |
| What the object is | A monitor in the centre, an iPad at the left, an iPhone at the right, a dark desk, a violet glow behind, all three showing Now. The three screens showing one weather: the same place, the same time shown and the same motion time, so rain lands and lightning strikes on all three in the same frame | `kit/spec/MOTION.md`, 10. The film-only objects (line 1193) |
| Its events | The room is dark on `desk:dark` and the lightning is the cue `desk:strike`. The move into the monitor is `desk:dive`. Any event cued here fires on all three screens at once. The violet glow behind rises and falls by 5% (start), once per 2 bars, peaking on the bar line | `kit/spec/MOTION.md`, 10. The film-only objects (line 1193) |
| The part in the brief | The drums go out. A dark room, three devices, one sky on all of them: a clear night, the northern lights, then a gathering storm. On the one hit of bar 29, lightning in all three clouds lights the room. Then the camera dives into the monitor | `kit/01-BRIEF.md`, Shot by shot (line 62) |
| DISAGREE: the bars of the shot (a) | Part 7, `desk`: 25 to 32; 54.9 to 73.1; 1 shot; drums out; the hit; near silence; the riser | `kit/spec/FILM.md`, The ten parts (line 35); `kit/01-BRIEF.md`, Shot by shot (line 62) |
| DISAGREE: the bars of the shot (b) | One shot from the hard cut on bar 25 to the end of bar 33 | `kit/spec/FILM.md`, Part 7, `desk` (line 149) |
| The shot | The unit `desk`. All three screens show Now, fed the same frame, the same time shown and the same kind. A change of kind is `kit/spec/MOTION.md`, 9.3 The moves, Kind to kind, 1 bar from a bar line | `kit/spec/FILM.md`, Part 7, `desk` (line 149) |
| `desk:gather` | 28.1; 61.724; frame 3703. The storm gathers: all three change to the thunderstorm over this bar. Its lightning is held off. Animation `kind to kind`, on thunderstorm; no drums | `kit/spec/FILM.md`, Part 7, `desk` (line 157); Animations on the music (line 291) |
| `desk:strike` (fixed) | 29.1; 64.009; frame 3840. Lightning in all three clouds, in the same frame, lights the room. The first lightning of the film. Animation `lightning.strike`; the one hit (10.6 dB over the bar before) | `kit/spec/FILM.md`, Part 7, `desk` (line 158); Animations on the music (line 292) |
| The hit | `desk:strike` stands on the one hit of the break (MEASURED: 10.6 dB over the bar before, 3 ms after the grid). The strike is a glow inside cloud and never a full-frame white (law M10) | `kit/spec/FILM.md`, Part 7, `desk` (line 165) |
| `desk:glow` | 30.1; 66.295; frame 3977. Light flickers deep inside the three clouds. Animation `lightning.glow`; the tail of the hit | `kit/spec/FILM.md`, Part 7, `desk` (line 159); Animations on the music (line 293) |
| `desk:dive` (fixed) | 31.1; 68.581; frame 4114. The film camera starts into the monitor: slowly through the near silence, faster with the riser | `kit/spec/FILM.md`, Part 7, `desk` (line 160) |
| `desk:glow2` | 31.3; 69.724; frame 4183. The clouds flicker again, nearer. Animation `lightning.glow`; near silence | `kit/spec/FILM.md`, Part 7, `desk` (line 161); Animations on the music (line 294) |
| `desk:glow3` | 32.2; 71.438; frame 4286. The clouds flicker a third time as the riser starts; the monitor's cloud fills the frame. Animation `lightning.glow`; the riser starts | `kit/spec/FILM.md`, Part 7, `desk` (line 162); Animations on the music (line 295) |
| `closeups:first` (fixed) | 33.1; 73.152; frame 4389. The dive ends a hand's width from the storm cloud and the cloud strikes. No interface from here. Not a cut. Animation `lightning.strike`; the full beat returns | `kit/spec/FILM.md`, Part 8, `closeups` (line 174); Animations on the music (line 296) |
| Why the storm gathers on bar 28 | The storm gathers through bar 28 so the strike has a cloud to light; the gathering storm takes the lights away over bar 28 | `kit/spec/FILM.md`, Part 7, `desk` (line 164) |
| Lightning held off before it | All lightning is held off in Part 6 (Monday's icon and the Map's storm cells, the field `hold`), so that `desk:strike` is the first lightning of the film | `kit/spec/FILM.md`, Part 6, `tour` (line 145) |
| One event, one move | The thunderstorm is one event carried by one unbroken move from the desk into the first close-up | `kit/spec/FILM.md`, What keeps the film from dragging (line 321) |
| The film's camera, the desk | `desk:dark` 25.1 to `desk:dive` 31.1; 35 mm | `kit/spec/FILM.md`, The film's own camera (line 371) |
| DISAGREE: the push on the desk (a) | A push of 2% a bar from 1.6 m from the monitor | `kit/spec/FILM.md`, The film's own camera (line 371) |
| DISAGREE: the push on the desk (b) | Until the move into the monitor that ends the part, the camera pushes in slowly, no more than 3% per bar (start) | `kit/spec/MOTION.md`, 10. The film-only objects (line 1193) |
| The film's camera, the dive | `desk:dive` 31.1 to `closeups:first` 33.1; 35 mm narrowing to 85 mm; one quarter of the way by 32.2, the rest with the riser; it ends 0.10 m from the storm cloud | `kit/spec/FILM.md`, The film's own camera (line 372) |
| If the track changes | The dark room where the drums go out, the strike on the strongest single hit of the break, the first close-up where the full beat returns | `kit/spec/FILM.md`, If the track changes (line 404) |
| A fault in the list | Fault 15: Part 7, bright whole-screen flashes on all three devices, the first of them before the thunderstorm's state, so they do not read as its lightning; the room is not lit in any of these frames | `kit/FAULTS.md`, fault 15 (line 39) |

## 5. The interface over it on each layout

The page is Now, in the kind. Positions are CSS px of the reference frame. Full pixel list: `kit/spec/SCREENS.md`, 4. Every screen, Screen 1. Now. Copy table: `kit/spec/SCREENS.md`, 6. The copy table. The close-up is drawn with `ui=0` (`config/showcase.json`, units, id `thunderstorm`).

| Block | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Place | left 50, top 50 | left 44, top 44 | left 20, top 60 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Hero | left 50, top 150: numeral at 188 px, the condition, the feels line, the note | left 44, top 136, numeral 164 px | top 120, numeral 112 px, no note (SP3) | `kit/spec/SCREENS.md`, Screen 1. Now |
| Hours | List, six rows, x 1058 to 1358, first row y 160, rows 36 px apart; icon 30 px at x 1120 | Ring radius 183 round (598, 370), twelve labels (14 px) | Ring radius 120 round (195, 456), six labels (10 px), k 1, 3, 5, 7, 9, 11 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Readings | Two by two at x 1058 and 1208, y 394 and 460, 30 px glyphs | Block left 914, top 139, width 236 | One column, four rows 23.5 px apart, right 20, top 119, width 140 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Week type | Labels y 700, high and low y 718, columns 163.9 px apart, first centre x 212 | Labels y 755, columns 136 px apart | Day y 717, high y 733, low y 752, columns 53.6 px apart, first centre x 40 | `kit/spec/SCREENS.md`, Screen 1. Now |
| Week plates | Row y 643, plates 132 px, 165 px apart | y 715, 112 px, 137 px apart | y 698, 49 px, 54 px apart | `kit/spec/SCREENS.md`, Screen 1. Now |

| Words and numbers of the kind's set | Source |
|---|---|
| Condition: `thunderstorm` "Thunderstorms" (`now.condition`, the Showcase word for each weather kind) | `kit/spec/SCREENS.md`, 6. The copy table (row 60, line 703) |
| Long and short form: "Thunderstorms" on the Map note and line, the This week sentence and the condition on Now; "Storms" on cells on Places, the narrowest storm chip and headlines | `kit/spec/SCREENS.md`, 6. The copy table (row 25, line 666) |
| Must come out: I17, Thunderstorms, 72°. No note: the kind is not one of the four that carry one (3.11) | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122) |
| The clock: `?kind=thunderstorm` alone opens at 10:00 PM on June 18, 2026 | `kit/spec/DATA.md`, 1.3 How the app picks a data mode (line 50) |
| The place: each kind is a full set of the files in 10.3 for Denver alone | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| A warning in the note's slot (R12): when the place in view is inside a warning, the note's slot holds the warning instead. The set carries no warning | `kit/spec/SCREENS.md`, Screen 1. Now (R12, line 231); `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122) |
| The set's other words and numbers on Now (the feels line, the high and the low, the hours, the four readings, the week): the kit is silent | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| Address: Now is route `/` with `place`; queries a builder uses here: `kind`, `time`, `size`, `chrome`, `state`, `mode` (`live`, `autopilot`, `capture`, `probe`), `diag`, `data` (`live`, `showcase`). Any of `kind`, `time` or `data=showcase` puts the app in Showcase mode | `kit/spec/SCREENS.md`, 3. The journey, Addresses |
| Legibility: 4.5 to 1; where the scene inside a text rectangle is over the limit, the scene darkens that zone in its own colour; the weather is never dimmed as a whole | `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather; `kit/03-METHOD.md`, 15. The interface over the picture |
| Clearance: no text block is overlapped by a large or medium object, and nothing falls across a reading | `kit/02-SUBJECT.md`, Framing checks |
| States no picture shows: read there; not copied | `kit/spec/SCREENS.md`, 5. States no picture shows |

## 6. Data: every value the unit shows and its source in Showcase mode

Each kind is a full set of the files in 10.3 for Denver alone, under `data/showcase/kinds/<showcase key>/`, with its own instant. The build may derive the sets from a summer base and a winter base, as long as the files on disk are complete. `?kind=` loads the set and the clock stands at the set's instant; `?time=` then moves the clock on that set's date and the sun and moon follow, while the weather stays the set's (`kit/spec/DATA.md`, 10.10 The 25 kinds, planner's ruling D36).

| Value shown | Value name | Value in the file | Source |
|---|---|---|---|
| The instant | none | June 18, 2026, 10:00 PM MDT; `kinds.thunderstorm.testTime` 2026-06-19T04:00:00Z | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122); `config/showcase.json`, kinds |
| "72°" | `now.temp` | OBS 22.22 | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122) |
| "Thunderstorms", icon I17, kind `thunderstorm` | `now.condition` | OBS `tsra`, "Thunderstorm"; no warning. The row for `tsra` in 4.3 gives I17 by day and by night, so the icon and the words are as before | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122); 4.3 The table (line 365) |
| Day or night | none | It is night by D10 (the sun is 13.5 degrees under the horizon) | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122) |
| The note | `now.note` | No note: the kind is not one of the four that carry one (3.11) | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1122) |
| Wind | none (drives the lean and the sea) | From 270, 9 mph (14.48 km/h stored), no gust. `kinds.thunderstorm.windFromDeg` 270, `windMph` 9, `gustMph` null | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1156); `config/showcase.json`, kinds |
| Rain rate | none (drives the drops) | 15 mm per hour (byte 30; 0.59), pinned as the byte of the `rain` layer at the place (D40). `kinds.thunderstorm.rateMmH` 15 | `kit/spec/DATA.md`, 10.10 The 25 kinds (lines 1156, 1145); `config/showcase.json`, kinds |
| Camera heading | none | Rule "wind: 270 + 90"; heading 0. `kinds.thunderstorm.headingDeg` 0 | `kit/spec/DATA.md`, 10.10 The 25 kinds (line 1156); `config/showcase.json`, kinds |
| Sun and moon | none | Sun -13.46 degrees, 317.75; moon 18.86 degrees, 272.38, 22.1 percent. Library values MEASURED Dec 4, 2026, 6:53 PM MT with the Python build of the library | `kit/spec/DATA.md`, 5.4 Two more checked instants (line 551); 10.10 The 25 kinds |
| The flashes | none | No live number drives the flashes | `kit/spec/MOTION.md`, 3.8 (Data), line 437 |
| Sky cover of the set | none | the kit is silent | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| The feels line, the high and the low, the hours, the readings, the week | `now.feels`, `day[d]`, `hour[k]`, the readings | the kit is silent | `kit/spec/DATA.md`, 10.10 The 25 kinds |
| What makes a place's kind `thunderstorm` in Live mode | none | The code `tsra`, `tsra_sct` or `tsra_hi` (4.3); or rule 2 of 4.5, as Atlanta's kind `thunderstorm` by rule 2 of 4.5 | `kit/spec/DATA.md`, 4.3 The table (lines 365 to 367); 10.7 The storm over Atlanta (line 1054) |
| In the showcase day's week | none | MON: `tsra,60`, I17 | `kit/spec/DATA.md`, 10.5 Denver's hours and week (line 1004) |
| Seed | none | `seed` 20260618; each object's seed is a hash of that seed and the object's name | `config/showcase.json`, seed; `kit/03-METHOD.md`, Determinism and simulation caching |
| Tests | none | Each of the 25 kinds yields the icon and words of its row. The heading test: the wind value read from the set equals the row's; the rate the sculpture is given equals the row's | `kit/spec/DATA.md`, 10.11 Tests for the whole section; 10.10 The 25 kinds |

## 7. Look

| Item | What the kit says | Source |
|---|---|---|
| How bright it sits | MEASURED, the middle value of brightness, 0 to 255: the five darkest (`stars`, `partly_cloudy_night`, `full_moon`, `clear_night`, `thunderstorm`) 13 to 26. A unit still whose middle value is more than `look.midToleranceLevels` (25) away from its picture's is a fault of exposure or grade before it is a fault of anything else. A starting number | `kit/04-LOOK.md`, 5. Exposure, tone and colour (line 57); `config/showcase.json`, look |
| Clipped cores | MEASURED: the largest single patch 0.39% in `thunderstorm`; all such pixels in the picture together 1.1%. So a source clips only at its heart, and the glow round it is colour, not white | `kit/04-LOOK.md`, 6. Glow (line 66) |
| Tone curve | The starting curve is AgX, as three.js ships it, with one grade after it, set beside `showcase-rainbow` and written to the log as "Look lock". Reason: the brightest things here are strongly coloured (the fire in the glass sun, violet lightning, a rose horizon), and that curve takes a bright colour toward white without turning its hue. Fallback: the ACES curve of three.js | `kit/04-LOOK.md`, 5. Exposure, tone and colour (line 54) |
| Exposure | A fixed curve of the sun's height; never read back from the frame | `kit/04-LOOK.md`, 5. Exposure, tone and colour (line 54) |
| Clip limits | Blacks are never crushed and whites never clip except, among others, the core of a lightning bolt. Clipped white at most `look.whiteClipMaxShare` (0.015) of the frame, near black at most `look.blackMaxShare` (0.025) | `kit/04-LOOK.md`, 5. Exposure, tone and colour (line 55); `config/showcase.json`, look |
| Glow | Bloom only on truly bright sources, among them the lightning bolt and its glow in the cloud. `look.bloom`: threshold 1.0, strength 0.15, radiusShare 0.04, maxVeil 0.03; test `no-veil` | `kit/04-LOOK.md`, 6. Glow (line 65); `config/showcase.json`, look |
| Grain and banding | `look.grain.sd` 0.5, `look.dither.steps` 1, `look.bandMaxRunPx` 24; test `no-banding` | `config/showcase.json`, look; `kit/04-LOOK.md`, 7. Grain and banding |
| Samples | `tiers.final.samples` 1 | `config/showcase.json`, tiers; `kit/04-LOOK.md`, 8. Samples |
| What sells it | Four things carry the pictures, in this order; the third is an inner volume of vapour: in `thunderstorm` it is lit violet from inside and the glass rim takes that light | `kit/04-LOOK.md`, 2. What sells the subject (lines 28, 32) |
| The light | Practical or internal lights: only the light the weather itself makes. Lightning, inside the cloud, which lights the vapour from within, the glass rim and the water | `kit/04-LOOK.md`, 3. The light (line 41) |
| What R1 Match looks for | The sculpture's outline and the number and size of its lobes; the tint, thickness and rim light of the glass; what is inside the glass and how much of it; the colour of the sky from the horizon up, for that hour; the tone of the sea and where the light lies on it; where the weather falls and where it does not; the direction the light comes from | `kit/07-QUALITY-BAR.md`, R1 · Match |
| Diagnostic views and the ladder | Read there; not copied | `kit/04-LOOK.md`, 9. Diagnostic views; 10. The ladder |

Settled points. No settled point names `showcase-thunderstorm` among its keys (`config/showcase.json`, settled). Those below name the unit's look targets or hold for every key. Never raised as a Match fault: a settled point SP1 to SP35 (`kit/07-QUALITY-BAR.md`, R1 · Match, line 183).

| Point | What stands | Source |
|---|---|---|
| SP3 | The phone Now has no sentence (`iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 3) |
| SP13 | The device draws the status and home bars; the app draws them only with `chrome=1` (`iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 13) |
| SP14 | The four readings are one control (`iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 14) |
| SP16, SP17, SP18 | The label names the next sun event; no Moon on Now; no chance of rain on the week row (`ipad-01`, `iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (rows 16 to 18) |
| SP22 | The showcase day is written by hand; on Now's date line it carries the word Showcase, except in `capture` frames (`ipad-01`, `iphone-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 22) |
| SP24 | The ring is a true circle of radius 183 px (`ipad-01`) | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 24) |
| SP35 | The plates change size between layouts, and only inside a move between layouts; all other glass is rigid (`ipad-01`, `iphone-01`) | `config/showcase.json`, settled; `kit/spec/MOTION.md`, 12.3 The ring and the plates |
| SP20 (`settledAll`) | Laws M1 to M11 of `kit/spec/MOTION.md`; sections 4 and 9 of `kit/spec/SCREENS.md` | `config/showcase.json`, settledAll; `kit/spec/SCREENS.md`, 12 (row 20) |
| SP27 (`settledAll`) | Round glass is true circles | `config/showcase.json`, settledAll; `kit/spec/MOTION.md`, 12.6 |
| SP9 (keys of other units, the Storm pages among them) | One canonical form and one short form, each in named places: "Thunderstorms" and "Storms" | `config/showcase.json`, settled; `kit/spec/SCREENS.md`, 12 (row 9, line 919) |
| SP33 (the Storm pages' keys) | A narrower make of the same storm on iPhone (`iphone-13`, `iphone-14`) | `config/showcase.json`, settled; `kit/spec/MOTION.md`, 12.8 The Storm page's camera |

## 8. Budgets and determinism rules that bind it

| Rule | What the kit says | Source |
|---|---|---|
| Budgets, desktop (`tiers.budgets.desktop`) | `high` 900,000 triangles, 220 draw calls, 384 MB, pixel ratio cap 2; `medium` 600,000, 180, 256 MB, 1.5; `low` 350,000, 140, 160 MB, 1 | `kit/03-METHOD.md`, The live picture |
| Budgets, iPad | `high` 600,000, 180, 256 MB, 1.5; `medium` 400,000, 150, 192 MB, 1.25; `low` 250,000, 120, 128 MB, 1 | `kit/03-METHOD.md`, The live picture |
| Budgets, iPhone | `high` 350,000, 140, 160 MB, 2; `medium` 250,000, 110, 128 MB, 1.5; `low` 150,000, 90, 96 MB, 1 | `kit/03-METHOD.md`, The live picture |
| Floors (`tiers.floorFps`) | `high` 50, `medium` 40, `low` 30 frames a second; aim 60; probe of 90 frames picks the level | `kit/03-METHOD.md`, The live picture; 16. Devices and budgets |
| Levels change numbers only | `high`, `medium` and `low` change only numbers, never which shader is used | `kit/03-METHOD.md`, 16. Devices and budgets |
| How many at once | Large (the showcase, an instrument, the storm, the country): most on one screen 1 on desktop, 1 on iPad, 1 on iPhone; most triangles each 120,000; most draw calls each 12 | `kit/03-METHOD.md`, 11. The small family |
| The cloud's march | 48 steps on desktop, 32 on iPad, 20 on iPhone, 96 in `capture`; half size on iPad and iPhone | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 147) |
| Lights | Up to 4 short-lived lights in `light()` (lightning, by part 6); each flash has 1 to 3 light sources | `kit/03-METHOD.md`, 4. Sky and light (line 172); 6. Lightning (line 192) |
| `capture` | Draws the size's own scene with the same shaders; only numbers differ | `kit/03-METHOD.md`, The live picture |
| No stepped simulation (ruling) | Every drop, flake, ring, bank of fog, stroke of lightning and ribbon is a formula of motion time and a seed (law M3) | `kit/03-METHOD.md`, Determinism and simulation caching (line 329) |
| A stroke at a frame | The mean of its curve over that frame's 1/60 s, not its value at one instant | `kit/03-METHOD.md`, Determinism and simulation caching (line 332) |
| The bolt's shape | Fixed for a flash and new for the next, from the flash's number and the seed. The same schedule and seed give the same bolt shape every time | `kit/03-METHOD.md`, 6. Lightning (line 193); `kit/spec/MOTION.md`, 3.8 (Checks), line 442 |
| Two clocks | World time and motion time and no other; in the film, the unit clips and the tests, both come from the frame number | `kit/spec/MOTION.md`, 1.2 The motion laws (M2) |
| Loops close | Ambient motion repeats exactly every 2 bars; events follow a seeded schedule that repeats every 8 bars | `kit/spec/MOTION.md`, 1.2 The motion laws (M5) |
| In a unit clip | World time is held at one instant for the whole clip, so the loop closes. The natural schedule is held off; listed events fire once each on a stated beat and end before the loop ends | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (lines 109, 125) |
| Loop test | Frame at p = 0 and frame at p = 1 of the loop part of any unit clip are the same, pixel for pixel, on the view `raw` | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 127) |
| A frame number changes only with a reason | The build writes them with the first judged list. After that a frame number changes only with a logged reason, and the unit's stills from before the change are not compared with those after it | `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| Fallback is taken once | A fallback on glass, water, sky or the rain model changes all 41 units, so it is taken once, on the look sample, and written in `kit/PROGRESS.md` with the measurement that forced it | `kit/03-METHOD.md`, The fallback chain |
| Stand-ins | A unit with a stand-in anywhere in it is recorded 4; a stand-in still moves | `kit/03-METHOD.md`, The parts register and fallback chain |
| Starting numbers | Every starting number is tuned by eye on the look sample in Phase 3, then carried to the other kinds in the same proportion | `kit/spec/MOTION.md`, 1.3 How to read the tables and blocks |

## 9. Tests and gate lines that name it

| Test or gate | Where it is written | Source |
|---|---|---|
| `flash-count`, `flash-area`, `flash-lights-all`, `bolt-steady`, `flash-cue` | Part 6 | `kit/03-METHOD.md`, 6. Lightning (line 194) |
| `cloud-inside-light`, `cloud-lit`, `cloud-loop`, `cloud-steady` | Part 2 | `kit/03-METHOD.md`, 2. The cloud inside the glass (line 151) |
| The block's checks: never more than 3 strokes in any second; no frame is white outside the cloud, the bolt and its image; the same schedule and seed give the same bolt shape every time; the bolt never stays lit longer than 0.15 s per stroke | 3.8 | `kit/spec/MOTION.md`, 3.8 (Checks), line 442 |
| M10: with reduced motion asked for, no `lightning.strike` fires; always, film included: in any one second no more than three strokes; no stroke raises the frame's mean brightness by more than 10%; no frame is more than half white | 11.1 | `kit/spec/MOTION.md`, 11.1 One test per law (M10), line 1215 |
| Checks every block carries without saying so: M1 on the sculpture, the weather, the water and the sky, each alone; the loop closes (2.1); no slot's draws change with time | 3.0 | `kit/spec/MOTION.md`, 3.0 What every block shares |
| `framing`, `level-horizon`, `rigid-glass`, `heading` (within 1°), `comfort` | 12.15 | `kit/spec/MOTION.md`, 12.15 Tests |
| The heading test and the kinds test: each of the 25 kinds yields the icon and words of its row; the heading within 1 degree; the wind and the rate equal the row's | 10.10, 10.11 | `kit/spec/DATA.md`, 10.10 The 25 kinds; 10.11 Tests for the whole section |
| `?kind=thunderstorm` alone opens at 10:00 PM on June 18, 2026; `?kind=thunderstorm&time=13:00` opens at 1:00 PM on the same date with the same weather | 1.3 | `kit/spec/DATA.md`, 1.3 How the app picks a data mode (line 50) |
| Loop: p = 0 equals p = 1 on the view `raw` | 2.1 | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 127) |
| Part tests: glass (4.1), cloud (4.2), rain (4.3), lightning (4.4), water (4.5), sky (4.6) of this sheet | Parts 1 to 6 | `kit/03-METHOD.md`, Part-by-part methods |
| Close-up fill 0.55 to 0.9 | Framing checks | `kit/02-SUBJECT.md`, Framing checks; `config/showcase.json`, framing |
| Machine checks before any critic | Machine checks | `kit/07-QUALITY-BAR.md`, Machine checks |
| R1 Match runs on every unit that has an approved key: the 25 kinds among them | R1 | `kit/07-QUALITY-BAR.md`, R1 · Match |
| R4 Motion: also look for lightning that is hard to look at (M10) | R4 | `kit/07-QUALITY-BAR.md`, R4 · Motion (line 225) |
| Phase 4 gate: every unit built with no stand-in left; parts check green for those units; a comparison image for every key that is a target; every unit has had its floor round "First look" | Phase 4 | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (line 135) |
| The film: `desk:strike` is the first lightning of the film; the strike is a glow inside cloud and never a full-frame white | Parts 6 and 7 | `kit/spec/FILM.md`, Part 6, `tour` (line 145); Part 7, `desk` (line 165) |
| Open faults that name the kind: 15, 27, 28, 91, 101, 103, 110, 114 | The list | `kit/FAULTS.md` (lines 39, 56, 57, 95, 105, 107, 114, 118) |

## 10. Open questions

Each cites both places and is not resolved here. Which file wins where two differ is in `kit/00-README.md`, Which file wins. D1 to D14 are the pairs of rows marked DISAGREE above. S1 to S12 are the rows where the kit is silent.

| No. | The question | The two places |
|---|---|---|
| D1 | How the desktop still is compared: a camera match beside `showcase-<kind>`, or a look comparison | `kit/07-QUALITY-BAR.md`, R1 · Match (line 180); `config/showcase.json`, units (id `thunderstorm`) and `kit/PROGRESS.md`, D255 |
| D2 | The light inside the cloud at a flash: one seeded spot, or 1 to 3 light sources on a hidden, seeded path | `kit/spec/MOTION.md`, 3.8 (Events), line 439; `kit/03-METHOD.md`, 6. Lightning (line 192) |
| D3 | The bolt's forks: forked once or twice, or 2 to 4 side forks that die out | `kit/spec/MOTION.md`, 3.8 (Events), line 439; `kit/03-METHOD.md`, 6. Lightning (line 193) |
| D4 | The colour of the lightning in words: violet; purple-white and purple; blue-white (STATED of the real channel). Three places | `kit/02-SUBJECT.md`, The 25 kinds (line 61) and `kit/04-LOOK.md`, 2 and 5 (lines 32, 54); `kit/spec/MOTION.md`, 3.8 (Object, Ambient), lines 431, 435; `kit/spec/MOTION.md`, 3.8 (Numbers), line 436 and `kit/03-METHOD.md`, 6. Lightning (line 191) |
| D5 | Real lightning as STATED: 3 or 4 strokes 40 to 50 ms apart with a median flash of 0.52 s, or 3 to 5 strokes about 60 ms apart with a flash of 200 to 300 ms; at S 0.5, 0.08 to 0.10 s apart (ruled 0.10 to 0.12 s) or 120 ms apart | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436; `kit/spec/MOTION.md`, 4.3 (line 732) |
| D6 | What M10 counts: three flashes in any one second, or three strokes (peaks of brightness), where one flash is 2 or 3 strokes | `kit/spec/MOTION.md`, 1.2 The motion laws (M10), line 54; `kit/spec/MOTION.md`, 3.8 (Checks), 11.1 (line 1215) and `kit/03-METHOD.md`, 6. Lightning (line 194) |
| D7 | `lightning.strike` on a medium icon: 2 per schedule, or once per schedule on the platform row of desktop and iPad | `kit/spec/MOTION.md`, 4.4 The moving parts (line 770); `kit/spec/MOTION.md`, 7.2 The platforms row (line 985) |
| D8 | What the medium size keeps: the glow and the rain, or I17's `bolt`, dark `vapour`, `lightning.strike` and `lightning.glow` with no drops named | `kit/spec/MOTION.md`, 3.8 (Scales), line 440; `kit/spec/MOTION.md`, 4.5 The 39 icons (line 803) |
| D9 | The Storm sculpture's lightning: 8 strikes per schedule, or the block's flash rate with no lightning when the block gives none | `kit/spec/MOTION.md`, 8.3 (Loop and events), line 1083; `kit/03-METHOD.md`, 14. The storm sculpture (line 274) |
| D10 | The film's shot: bars 25 to 32, or from the hard cut on bar 25 to the end of bar 33 | `kit/spec/FILM.md`, The ten parts (line 35) and `kit/01-BRIEF.md`, Shot by shot (line 62); `kit/spec/FILM.md`, Part 7, `desk` (line 149) |
| D11 | "The light stays in the cloud, the bolt and its image in the water" beside "during a stroke every drop in the air shows as a sharp bright dot", `flash-lights-all` (the glass rim, the rain and the water under the cloud each brighten) and the ring's rim that catches the light of a `lightning.strike` | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436; `kit/spec/MOTION.md`, 3.8 (Supporting), line 434, 7.1 (line 967) and `kit/03-METHOD.md`, 6. Lightning (line 194) |
| D12 | "No stroke for at least 2 beats" after a flash beside "no two flashes start within 3 beats of each other" | `kit/spec/MOTION.md`, 3.8 (Numbers), line 436; `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 126) |
| D13 | "Never a full-frame white" and "no frame is white outside the cloud, the bolt and its image" beside the tests "no frame is more than half white" and `flash-area` (under 25% of the frame changes by 10% or more) | `kit/spec/MOTION.md`, 1.2 (M10), line 54 and 3.8 (Checks), line 442; `kit/spec/MOTION.md`, 11.1 (line 1215) and `kit/03-METHOD.md`, 6. Lightning (line 194) |
| D14 | The push on the desk: "a push of 2% a bar" beside "no more than 3% per bar (start)" | `kit/spec/FILM.md`, The film's own camera (line 371); `kit/spec/MOTION.md`, 10. The film-only objects (line 1193) |
| S1 | The close-up's camera of this unit (height, distance, focal length, box) | section 3 of this sheet |
| S2 | The rate of `drip` in this kind | 4.1 of this sheet |
| S3 | The rate of `glint` in this kind | 4.1 of this sheet |
| S4 | The colour of the lightning as a number | 4.4 of this sheet |
| S5 | The sky cover of the `thunderstorm` set | 4.6 and section 6 of this sheet |
| S6 | Which icons the platform row and the hour ring carry in this set | 4.7 of this sheet |
| S7 | `flashRate` of the authored storm over Atlanta, as a number | 4.9 of this sheet |
| S8 | The set's other words and numbers on Now (the feels line, the high and the low, the hours, the readings, the week) | sections 5 and 6 of this sheet |
| S9 | Whether any part of the sculpture may be cut by the frame in the close-up: the kit leaves it to this sheet, and this sheet decides nothing | `kit/02-SUBJECT.md`, Framing checks; section 3 of this sheet |
| S10 | The event `gust` in this kind | 4.3 of this sheet |
| S11 | The storm's sky by side (paler or darker, left or right), in the specs | 4.6 of this sheet |
| S12 | Which way the sky's cloud billows or drifts by side, and its speed, for this kind | 4.6 of this sheet |
