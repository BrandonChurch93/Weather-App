# Unit sheet: `map`

How to read this sheet. It copies what the kit files say about this one unit and adds nothing. Every row ends with its source: the file and the heading, and, for the Map's own parts (SCREENS' Map, METHOD part 13, MOTION 8 and 12.7, DATA 3.8, 7 and 10.8), the line of the file as it stands at `be175fc6`. Where this sheet and a kit file differ, the kit file is the one to read. Where two kit files disagree, both rows stand, each with its source, marked DISAGREE; the lead rules (`kit/00-README.md`, Which file wins, line 21); this sheet does not pick. Where the kit says nothing, the row reads "the kit is silent". A number measured on an approved picture is marked MEASURED with the tool named. Written Dec 6, 2026, Mountain Time.

## 1. What the unit is

| Item | Value | Source |
|---|---|---|
| Unit id | `map` | `kit/02-SUBJECT.md`, The units (line 137) |
| Built in | Phase 4 | `kit/02-SUBJECT.md`, The units (line 137) |
| Covers | Screens 9 to 12: one live map, four layers | `kit/02-SUBJECT.md`, The units (line 137); `config/showcase.json`, units (id `map`) |
| What it is | The lower 48 states as a slab of cast glass with raised relief, standing in the same sea, with four layers: rain, temperature, wind, cloud. Motion: flow marks, the time bar, the edge of night, storm cells: `kit/spec/MOTION.md`, section 8 | `kit/02-SUBJECT.md`, Core parts and behaviour (line 42) |
| Purpose | The weather across the country now and over the next 24 hours. Its lead object is the map: a glass slab in the shape of the land, lying in dark water, with the layer's weather standing on it | `kit/spec/SCREENS.md`, The Map (screens 9 to 12) is one live map with four layers (line 410) |
| Rank | Large (showcase, instrument, storm, map). The layer chosen is the hero of the screen (M9) | `kit/spec/MOTION.md`, 1.2 The motion laws (M9), line 53; 8.1 Rules for the whole map (line 1049) |
| Lane and order | Lane 2, the screens (10 units): `tonight`, `week`, then the five reading pages, then `map`, `storm`, `places` | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (line 128) |
| What it needs | `map` needs the fields of the scheduled job or their Showcase copies | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (line 128) |
| `owner` in the config | null | `config/showcase.json`, units (id `map`) |
| Folder and group | `src/scenes/map/`, group `screen` | `config/showcase.json`, units (id `map`) |
| Parts first made in this unit | The cast-glass country, its four layers, the edge of night, the chips, the time bar: `map`, part 13. Lightning in the cloud and as a bolt: `thunderstorm`, then `storm`, `tornado`, `map` (part 6). The glass wind ribbons: `windy`, `wind`, then `map` (wind layer) (part 10) | `kit/03-METHOD.md`, The parts register and fallback chain (lines 93, 97, 101) |
| Still 1 | "Desktop on rain": size `desktop`, route `map`, no query, frame 120, key `desktop-09`, `compare` "camera"; before it `setCues` with an empty list | `config/showcase.json`, units (id `map`) |
| Still 2 | "iPad on temperature": size `ipad`, route `map`, query `layer=temperature`, frame 360, key `ipad-10`, `compare` "camera"; the same cue call | `config/showcase.json`, units (id `map`) |
| Still 3 | "iPhone on wind": size `iphone`, route `map`, query `layer=wind`, frame 600, key `iphone-11`, `compare` "camera"; the same cue call | `config/showcase.json`, units (id `map`) |
| Still 4 | "A close-up of the cloud layer over the storm": size `desktop`, route `map`, query `layer=cloud&diag=closeup&ui=0`, frame 840, key `desktop-12`, `compare` "look"; region `cloud-over-the-storm` (0.179, 0.06, 0.822, 0.94); the same cue call | `config/showcase.json`, units (id `map`) |
| Stills in the unit's row | Desktop on rain; iPad on temperature; iPhone on wind; a close-up of the cloud layer over the storm | `kit/02-SUBJECT.md`, The units (line 137) |
| How the stills are compared | A camera match is asked only where a key stands at that camera: the three sizes of a screen unit beside its three keys. Every other still is a look comparison and the pack says so | `kit/07-QUALITY-BAR.md`, R1 · Match (line 180) |
| Clip | Desktop, the four layers in turn, then the time bar | `kit/02-SUBJECT.md`, The units (line 137) |
| Clip in the config | "Desktop, the four layers in turn, then the time bar": size `desktop`, scale 1, route `map`, no query, first frame 0, 2880 frames, 16 sheet frames; before it `setCues` with an empty list | `config/showcase.json`, units (id `map`) |
| Clip's parts in the config | `rain` first frame 0, 240 frames. `temperature` first frame 240, 240 frames, query `layer=temperature`, move from `/map` to `/map?layer=temperature` started at bar 1. `wind` first frame 480, 240 frames, query `layer=wind`, move from `/map?layer=temperature` to `/map?layer=wind` started at bar 2. `cloud` first frame 720, 240 frames, query `layer=cloud`, move from `/map?layer=wind` to `/map?layer=cloud` started at bar 3. `time-bar` first frame 960, 1440 frames, query `layer=cloud`, steps of the word `step` from 0 to 24. `loop` first frame 2400, 480 frames, query `layer=cloud` | `config/showcase.json`, units (id `map`) |
| Clip's form | A clip whose row names a move as well (`week`, `map`, `places`, `interface`) is one loop and that move, in the order its row gives, the move at the length `kit/spec/MOTION.md` gives it; where the row names no loop (`map`, `interface`) the loop comes after the move | `kit/02-SUBJECT.md`, The units (line 128) |
| Clip's length in seconds | The unit's owner writes the figure in seconds in the unit's sheet. The config gives 2880 frames at `film.fps` 60; `quality.clipSeconds` is 8 | `kit/02-SUBJECT.md`, The units (line 128); `config/showcase.json`, units (id `map`), film, quality |
| Clip rules | Drawn at the live bar, in Showcase mode, with world time held outside the move its row names. Only the loop part is held to the test that its first and last frames match. An event is fired in a clip only if it fits inside the loop and leaves the object as it found it, and then it is fired once on a stated beat | `kit/02-SUBJECT.md`, The units (line 128) |
| Loop and beat | Ambient motion repeats exactly every 2 bars; events follow a seeded schedule that repeats every 8 bars. `motion.liveBeatSeconds` 1 | `kit/spec/MOTION.md`, 1.2 The motion laws (M5); `config/showcase.json`, motion |
| How a still is drawn | In `capture`, in Showcase mode, on the reference frame of its size (`sizes`), at the moment (`showcase.moment`), with world time held and motion time at a fixed frame number written in `units`; each is a frame of the unit's own clip, counted from 0 at `film.fps` | `kit/07-QUALITY-BAR.md`, Judged stills and frames (line 120) |
| In the film | `tour:map`, bar 23 beat 1 (50.295 s, frame 3017): cut: desktop, the Map at its national view, the country in cast glass, on a recorded day of real data. It arrives in the first 2 beats. Hard cut. It is its own shot, entered by the hard cut on 23.1 and left by the cut on 25.1 (`desk:dark`) | `kit/spec/FILM.md`, Part 6, `tour` (lines 136, 143); The real-data line (line 235) |
| In the closing pictures | The Map, Storm and Places on one layout each | `kit/08-BUILD-ORDER.md`, BUILD COMPLETE (line 219) |
| Review stop | No phase has a review stop | `kit/08-BUILD-ORDER.md`, line 21 |

## 2. Approved pictures and what each is the target for

Never edit anything under `references/approved/` (`kit/agents/RULES.md`). Pixel sizes and bytes below are MEASURED on the files at `be175fc6` with Pillow (`Image.size`) and Python's `os.path.getsize`, Dec 6, 2026, 7:11 AM MT; each equals the `width`, `height` and `bytes` of its key in `config/showcase.json`, keys. All twelve are keys of this unit, set `screen`, approved B7.

| Key | Path | Target for | Source |
|---|---|---|---|
| `desktop-09` | `references/approved/screens/desktop/Weather App - Desktop 09 Map Rain - 2816x1584.png` (MEASURED 2816 x 1584 px, 4,412,922 bytes) | "Screen 9 of 16, Map Rain, in the desktop layout (Desktop 9 on the review page). How it is reached: Tap Map." Still 1, a camera match | `config/showcase.json`, keys; units (id `map`) |
| `desktop-10` | `references/approved/screens/desktop/Weather App - Desktop 10 Map Temperature - 2816x1584.png` (MEASURED 2816 x 1584 px, 4,166,404 bytes) | "Screen 10 of 16, Map Temperature, in the desktop layout. How it is reached: Tap Temperature on the map." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `desktop-11` | `references/approved/screens/desktop/Weather App - Desktop 11 Map Wind - 2816x1584.png` (MEASURED 2816 x 1584 px, 4,374,294 bytes) | "Screen 11 of 16, Map Wind, in the desktop layout. How it is reached: Tap Wind on the map." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `desktop-12` | `references/approved/screens/desktop/Weather App - Desktop 12 Map Cloud - 2816x1584.png` (MEASURED 2816 x 1584 px, 4,443,745 bytes) | "Screen 12 of 16, Map Cloud, in the desktop layout. How it is reached: Tap Cloud on the map." Still 4, the close-up, a look comparison | `config/showcase.json`, keys; units (id `map`) |
| `ipad-09` | `references/approved/screens/ipad/Weather App - iPad 09 Map Rain - 2388x1668.png` (MEASURED 2388 x 1668 px, 3,996,835 bytes) | "Screen 9 of 16, Map Rain, in the iPad layout (iPad 9 on the review page). How it is reached: Tap Map." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `ipad-10` | `references/approved/screens/ipad/Weather App - iPad 10 Map Temperature - 2388x1668.png` (MEASURED 2388 x 1668 px, 3,723,442 bytes) | "Screen 10 of 16, Map Temperature, in the iPad layout." Still 2, a camera match | `config/showcase.json`, keys; units (id `map`) |
| `ipad-11` | `references/approved/screens/ipad/Weather App - iPad 11 Map Wind - 2388x1668.png` (MEASURED 2388 x 1668 px, 3,928,009 bytes) | "Screen 11 of 16, Map Wind, in the iPad layout." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `ipad-12` | `references/approved/screens/ipad/Weather App - iPad 12 Map Cloud - 2388x1668.png` (MEASURED 2388 x 1668 px, 3,781,610 bytes) | "Screen 12 of 16, Map Cloud, in the iPad layout." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `iphone-09` | `references/approved/screens/iphone/Weather App - iPhone 09 Map Rain - 1179x2556.png` (MEASURED 1179 x 2556 px, 3,121,769 bytes) | "Screen 9 of 16, Map Rain, in the iPhone layout (iPhone 9 on the review page). How it is reached: Tap Map." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `iphone-10` | `references/approved/screens/iphone/Weather App - iPhone 10 Map Temperature - 1179x2556.png` (MEASURED 1179 x 2556 px, 3,256,397 bytes) | "Screen 10 of 16, Map Temperature, in the iPhone layout." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |
| `iphone-11` | `references/approved/screens/iphone/Weather App - iPhone 11 Map Wind - 1179x2556.png` (MEASURED 1179 x 2556 px, 3,039,497 bytes) | "Screen 11 of 16, Map Wind, in the iPhone layout." Still 3, a camera match | `config/showcase.json`, keys; units (id `map`) |
| `iphone-12` | `references/approved/screens/iphone/Weather App - iPhone 12 Map Cloud - 1179x2556.png` (MEASURED 1179 x 2556 px, 2,990,888 bytes) | "Screen 12 of 16, Map Cloud, in the iPhone layout." No still of the unit names it | `config/showcase.json`, keys; units (id `map`) |

- The reference frames: desktop 1408 x 792 CSS px at pixel ratio 2 (picture 2816 x 1584), margin 50; iPad 1194 x 834 at 2 (2388 x 1668), margin 44; iPhone 393 x 852 at 3 (1179 x 2556), margin 20, insets top 54 and bottom 22 (`config/showcase.json`, sizes).
- In the film: the approved key `desktop-09` gives the look of the Map (`kit/spec/FILM.md`, Part 6, `tour`, line 142).
- Known shortfall, not a target: on the approved pictures the four layers do not sit on exactly the same outline. The build uses one slab for all four (`kit/spec/MOTION.md`, 8.1 Rules for the whole map, line 1054).
- The approved pictures do not register with each other (on iPad a city moves up to 23 px between layers; MEASURED by the planner on the pictures); the build does (`kit/03-METHOD.md`, 13. The map, line 264; `kit/spec/SCREENS.md`, 12, row 1, line 911).
- The four pictures of a layout differ by up to about 20 px between layers; that is a known shortfall of the pictures, not a target, and the camera follows the rain layer's picture (`kit/spec/MOTION.md`, 12.7 The Map's camera, line 1451).
- Never raised as a Match fault: a settled point SP1 to SP35 (`kit/07-QUALITY-BAR.md`, R1 · Match, line 183). The known shortfalls of the pictures are not targets either: the four map layers that do not register with each other (`kit/07-QUALITY-BAR.md`, line 311).

## 3. The frame and camera on each of the three layouts

| Quantity | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Horizon | none in frame | none in frame | none in frame | `kit/spec/MOTION.md`, 12.6 (lines 1365, 1382, 1399) |
| The slab's box, CSS px | 176 to 1188 by about 241 to 676 | 97 to 1102 by 272 to 711 on the rain layer | cut by both side edges; its far edge 301 at the left edge to 337 at the right; Florida's tip at 346, 691 | `kit/spec/MOTION.md`, 12.6 (lines 1365, 1382, 1399) |
| Where it meets the water | lies in the water; its near wall's foot 672 to 676 | lies in the water | lies in the water; its wall's foot 549 at the left edge | `kit/spec/MOTION.md`, 12.6 (lines 1365, 1382, 1399) |
| The box in the config (`camera.screens.map.<layout>`) | `box` x 176 to 1188, y 241 to 676; `contactY` 672, 676; `horizonY`, `distanceM`, `heightM` null | `box` x 97 to 1102, y 272 to 711; `contactY`, `horizonY`, `distanceM`, `heightM` null | `box` null; `contactY` 549; `horizonY`, `distanceM`, `heightM` null | `config/showcase.json`, camera |
| What is seen | The slab is about 1012 px wide (176 to 1188) with its top face about 415 px deep and a near wall of 15 to 20 px | About 1005 px wide by 439 deep (97 to 1102 by 272 to 711 on the rain layer) | The slab is wider than the frame and is cut by both side edges; its far edge runs from 301 at the left edge to about 337 at the right, the near edge of its top face is at 537 at the left edge, Florida's tip is at about 346, 691, and Denver's dot is at about 196, 438 | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1448). MEASURED by eye there, about 3 to 5 px |
| The far edge's fall to the right | about 25 px in 400 | 31 in 435 | 36 in 393 | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1449) |
| The cloud over Denver on the rain layer, drawn width | 205 px | 202 px | 239 px | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1450) |
| Distance from the cloud along the line of sight (`camera.map.<layout>.sightM`) | 3.06 m | 4.26 m | 2.23 m | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1450); `config/showcase.json`, camera |

| Rule | What it says | Source |
|---|---|---|
| The camera looks down (ruling) | Planner's ruling, Dec 4, 2026: the Map is the one screen whose camera looks down, with no horizon in frame: sea fills the frame above and beside the slab. Reason: the pictures show the slab's top face broad and its near wall thin | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1447) |
| DISAGREE: how far the camera looks down (a) | It looks down about 45° (`camera.map.pitchDeg`) | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1447) |
| DISAGREE: how far the camera looks down (b) | `camera.map.pitchDeg` 60. D150: with the Map's pitch at the config's 45 degrees the worst anchor is 28.5 px off on Desktop and 21.0 on iPad; with the pitch free the fit settles at 60.3 degrees with the worst 4.7 px on both. Leave given for one key: `camera.map.pitchDeg` 45 to 60. Reason: MOTION 12.7 says "about 45", gives the pictures as its reason and calls its sizes starting numbers; the picture wins. D152: the fit is passed by its bar: `camera.map.pitchDeg` 60, 22 dots within 6 px (worst Desktop 4.20, iPad 5.18, iPhone 5.87, MEASURED by the builder) | `config/showcase.json`, camera; `kit/PROGRESS.md`, D150 (line 417) and D152 (line 419) |
| Level on every screen but the Map | The camera is level on every screen but the Map. `level-horizon`: the Map is excepted | `kit/spec/MOTION.md`, 12.1 What the camera fixes (line 1262); 12.15 Tests (line 1521) |
| The far edge is not level | The slab's far edge is not level in the frame: it falls to the right. That is the map's own shape and turn, as pictured, not a roll of the camera | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1449) |
| DISAGREE: the slab's width (a) | The glass cloud over Denver on the rain layer is the showcase, 0.60 m wide, so the slab is about 3.0 m from coast to coast (`camera.map.slabWidthM`). `camera.map.slabWidthM` 3.0. The map is a slab of cast glass about 3.0 m from coast to coast; these are the figures of `kit/spec/MOTION.md`, which owns them | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1450); `config/showcase.json`, camera; `kit/02-SUBJECT.md`, line 24 |
| DISAGREE: the slab's width (b) | The lower 48 states are one slab of `solid` cast glass, 2.0 m wide | `kit/03-METHOD.md`, 13. The map (line 262) |
| The slab's width for motion | For motion the slab's width counts as 2,800 miles | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1051) |
| Focal length | The focal length is the layout's own (12.6). Starting numbers. The focal lengths (soft, about 15%) and the Map's look-down angle: tuned on the blockout against the plates' ovals and the slab's depth | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1450); line 1530 |
| One camera for the four layers | One camera for the four layers of a layout; the camera follows the rain layer's picture. Settled point SP34 | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1451) |
| One map, one camera | Changing the layer changes only what stands on the slab; the land, the view, the step and the chips' places do not move | `kit/spec/SCREENS.md`, The Map (line 423) |
| Zoom and pan | The Map's zoom and pan are the Map's own (section 8.2) and start from these rest values. Pan and zoom move the camera over the fixed slab, from state | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1452); `kit/03-METHOD.md`, 13. The map (line 266) |
| Opening view | Desktop and iPad open on the lower 48 states. iPhone opens on the region round the current place. The Map tab keeps the last view while the app stays open | `kit/spec/SCREENS.md`, The Map (line 424) |
| The view's limits (R23) | The view can be 3 to 62 degrees wide and its centre stays over the lower 48 | `kit/spec/SCREENS.md`, The Map (line 426) |
| `view` in the address | `lat,lon,span` in degrees, two decimals: centre of the map view and its width; default the opening view for the size | `kit/spec/SCREENS.md`, 3. The journey, Addresses (line 116) |
| The opening views as numbers (`lat,lon,span`) | the kit is silent | `kit/spec/SCREENS.md`, The Map (line 424) |
| Turning the view | With a pointer only, dragging any large object turns the view. The Map is the one exception (screen 9). A finger never turns the view (R50). The Map is the exception to R10 and is not turned this way | `kit/spec/SCREENS.md`, 4. Every screen (R10, line 177); `kit/spec/MOTION.md`, 12.9 Turning the view (line 1472) |
| The Map's camera in the log: the land's projection | D150: Albers 29.5 and 45.5 through the config's cameras with depth share, turn, central meridian and each layout's scale and place free. D152: Albers 29.5 and 45.5 about 84.76 W. MOTION 12.7's "Florida's tip is at about 346, 691" on iPhone is the south tip of Texas (the Rio Grande's mouth); Florida is off the frame (MEASURED by the stage on iPhone 09). The lead does not edit the kit; this entry carries the reading | `kit/PROGRESS.md`, D150 (line 417) and D152 (line 419) |
| From Now to the Map | The camera leaves its rest values on Now and ends at the Map's own camera: it rises and comes to look down. The slab rises out of the sea as a rigid whole. The showcase sculpture is seen smaller and smaller and becomes the map's cloud over the place now on screen | `kit/spec/MOTION.md`, 9.4 Screen to screen: what travels (line 1146) |
| From the Map to Storm | The storm cell that was tapped. The camera goes from the Map's rest values to the Storm page's, falling toward the cell; the cell grows in the frame; on beat 3 its glass clears into the Storm sculpture's detail; on beat 4 the measuring rod arrives by `form`. The slab under the cell becomes the Storm page's slab | `kit/spec/MOTION.md`, 9.4 Screen to screen: what travels (line 1147) |
| Close-up fill | In a close-up still, the sculpture fills between `framing.closeup.minFill` (0.55) and `framing.closeup.maxFill` (0.9) of the frame's height and no part of it is cut by the frame unless the unit's sheet says so | `kit/02-SUBJECT.md`, Framing checks (line 158); `config/showcase.json`, framing |
| Close-up camera of this unit (height, distance, focal length) | the kit is silent | `kit/spec/MOTION.md`, 12.7 The Map's camera |
| Tests | 12.15, framing, on the rain layer; and the dot of every city sits within 0.5 px of the same spot on all four layers | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1453) |

## 4. Objects

Ranks on this screen: the map is large; the layer chosen is the hero of the screen (M9). Clouds and storm cells on the map are medium (M9) and move as the icons of section 4 of MOTION do. City chips and labels are small (`kit/spec/MOTION.md`, 1.2 The motion laws, M9, line 53; 8.1 Rules for the whole map, lines 1049 and 1052). In the region table the Map is "object, large" and fills the frame on all three layouts; storm cells are "objects"; chips are "type" (`kit/spec/SCREENS.md`, The Map, lines 419 to 421).

### 4.1 The slab: the land and its relief

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | There is one live map: a rigid glass slab in the shape of the lower 48 states, standing in the sea. The slab never moves, bends or `hover`s | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1049) |
| In the screens' words | A glass slab in the shape of the land, lying in dark water, with the layer's weather standing on it | `kit/spec/SCREENS.md`, The Map (line 410) |
| Land in the water | The water is open water with no shore, no boat and no land, except on the Map, where the country rises from it as cast glass | `kit/02-SUBJECT.md`, The world and subject (line 25) |
| How it is made | Planned, the country: never built before. The lower 48 states are one slab of `solid` cast glass, made ahead of time by a script in the repo from the baked relief, coastlines, state lines and lakes that `kit/spec/DATA.md` section 7.4 names | `kit/03-METHOD.md`, 13. The map (line 262) |
| Width | See section 3: the two DISAGREE rows on the slab's width (2.0 m and about 3.0 m) | this sheet, section 3 |
| Projection | One projection for everything: the one the weather fields already come in (the forecast model's own grid, with the numbers in the data's `meta.json`), so a cell of a field lies on its place on the slab with no second resampling | `kit/03-METHOD.md`, 13. The map (line 262) |
| The model's grid | HRRR's own, 1799 by 1059 cells of 3 km on a Lambert conformal map projection. The four map layers are published at half size, 900 by 530 cells of 6 km | `kit/spec/DATA.md`, 6.3 Files (line 629) |
| The projection in the log | The stage's fit of the land to the approved rain maps: Albers 29.5 and 45.5 about 84.76 W, 22 dots within 6 px, passed by its bar | `kit/PROGRESS.md`, D152 (line 419) |
| The top | The real relief, raised 30 times so the highest peaks of the Rockies stand about 6 cm above the coast | `kit/03-METHOD.md`, 13. The map (line 262) |
| The edge | The coast, cut straight down and bevelled | `kit/03-METHOD.md`, 13. The map (line 262) |
| State lines and lakes | State lines are fine grooves that catch the light; lakes are polished flats | `kit/03-METHOD.md`, 13. The map (line 262) |
| Heights | One 2048x1206 texture for the whole country, and a finer set for the region in view, laid in slice by slice, when the view is close (the iPhone opens on a region) | `kit/03-METHOD.md`, 13. The map (line 262) |
| Relief, the source | Terrain Tiles, terrarium format: height in metres = red x 256 + green + blue / 256 - 32768. Baked at build time for the lower 48 (latitude 20 to 55 north, longitude 130 to 60 west), tile zooms 4 to 7, served from the app's own address. Zoom 7 is about 1 km to a pixel, the same as the radar cells. The attribution list must be shown (12.4) | `kit/spec/DATA.md`, 7.4 Relief, coastlines, state lines (line 727) |
| Coastlines, state lines, lakes, the source | Natural Earth, 1 to 50 million: `ne_50m_coastline`, `ne_50m_admin_1_states_provinces_lines`, `ne_50m_lakes`. Baked at build time, cut to the same box. Public domain | `kit/spec/DATA.md`, 7.4 Relief, coastlines, state lines (line 728) |
| Baked (ruling D25) | Everything in this table is baked, so the map draws its ground with no call in either data mode. Brandon, Dec 3, 2026: "they would have a super high Rez map of the United States". So the fallback for size is the last resort, taken only after the size test of 13, item 13, fails with every other saving tried: drop zoom 7 outside a 300 km box around the 100 largest places, and say so in the next status with a still of the map before and after | `kit/spec/DATA.md`, 7.4 Relief, coastlines, state lines (line 730) |
| One slab for all four layers | On the approved pictures the four layers do not sit on exactly the same outline. The build uses one slab for all four | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1054) |
| Registration | The four layers, the relief, the state lines and the city chips all pass through one projection function | `kit/03-METHOD.md`, 13. The map (line 264) |
| Who may make the slab | Headless Blender may make the slab | `kit/03-METHOD.md`, Where image generation and other tools help (line 403) |
| Motion | The slab never moves, bends or `hover`s. Through a change of layer the slab, the sea, the chips, the time bar and the edge of night stay and keep moving | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (lines 1049, 1053) |
| Named fallback | The slab as `light glass`; rain and temperature as light and colour on the relief, shifted a little with the view so they sit inside the glass; cloud as soft raised shells from the same field. Wind is unchanged | `kit/03-METHOD.md`, 13. The map (line 269) |
| Tests | `map-relief` asserts the slab is higher at Denver than at Atlanta and highest in Colorado's mountains | `kit/03-METHOD.md`, 13. The map (line 268) |

### 4.2 The rain layer (screen 9)

| Aspect | What the kit says | Source |
|---|---|---|
| Purpose | Where it rains now and next. Opens when the Map tab is tapped for the first time | `kit/spec/SCREENS.md`, Screen 9. Map, rain (line 470) |
| Seen | Desktop 9, iPad 9, iPhone 9 | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1060) |
| DISAGREE: what the rain layer is made of (a) | On the slab stand glass clouds with blue rain light where rain falls, and a storm cell with lightning and a violet glow over each warned storm. Leading: under each rain cloud, fine rain falls to the slab and makes a moving patch of blue-white light on the glass. Supporting: the clouds' `vapour`; the storm cloud's violet light; a fog bank that travels along the Pacific Northwest coast; the sea round the slab | `kit/spec/SCREENS.md`, Screen 9. Map, rain (line 470); `kit/spec/MOTION.md`, 8.2 The map's parts (line 1060) |
| DISAGREE: what the rain layer is made of (b) | Rain: radar echo as soft cells of light standing up from the glass, taller and whiter where the echo is stronger, marched in 16 steps, with fine rain under the strong cells (part 5 at its small grade) | `kit/03-METHOD.md`, 13. The map (line 263) |
| Numbers and data (M7) | Rain under a cloud falls as `drops` in 4.4 (S 0.5). Lanes and the brightness of the rain light follow the rain rate: light (to 0.10 in per hour) 3 lanes, moderate (to 0.30) 5, heavy (above 0.30) 8 (start). Fog travels at the map clock's wind | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1060) |
| Loop, events, reduced motion | Closes every loop with the time shown held. Events: storm cells only. Reduced: lane period doubles; fog at half speed | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1060) |
| The field | NOW: MRMS `PrecipRate_00.00`, measured radar rain rate, family `rain`, every 5 minutes. Next 24 hours: HRRR rain rate (`PRATE`, surface), family `forecast`. The map shows rain rate, on a scale that grows by ratio, not by step | `kit/spec/DATA.md`, 7.1 The four layers (line 695) |
| Legend ends (ruling D22) | LIGHT at 0.02 inch per hour, the smallest step the layer holds; HEAVY at 2.00 inches per hour and over; under 0.02 nothing is drawn | `kit/spec/DATA.md`, 7.1 The four layers (line 695) |
| NOW is the radar (ruling D23) | For rain alone, NOW is the measured radar field, because a model's guess at where rain is falling must not be drawn as rain now when a measurement exists. Fallback: the HRRR rain field for that hour, with the note "Forecast" (6.5) | `kit/spec/DATA.md`, 7.1 The four layers (line 700) |
| The cloud over Denver | The glass cloud over Denver on the rain layer is the showcase, 0.60 m wide | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1450) |
| DISAGREE: the rank of the cloud over Denver (a) | Clouds and storm cells on the map are medium (M9) and move as the icons of section 4 do | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1052) |
| DISAGREE: the rank of the cloud over Denver (b) | The glass cloud over Denver on the rain layer is the showcase, 0.60 m wide. From Now to the Map the showcase sculpture is seen smaller and smaller and becomes the map's cloud over the place now on screen | `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1450); 9.4 Screen to screen: what travels (line 1146) |

### 4.3 The temperature layer (screen 10)

| Aspect | What the kit says | Source |
|---|---|---|
| Purpose | How warm it is across the view. The slab is lit from inside, from cool blue to warm amber and red. The storm chip keeps its violet dot and shows no note | `kit/spec/SCREENS.md`, Screen 10. Map, temperature (line 474) |
| Seen | Desktop 10 | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1061) |
| Leading | The light inside the slab, blue where cold through amber to red where hot. Slow swells of light, each about a tenth of the slab wide, drift through the colour | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1061) |
| Supporting and ambient | The colour's glow on the sea beside the slab, moved by the water | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1061) |
| Numbers and data (M7) | Colour at each point follows the temperature there. Swells rise and fall by 4% (start) and drift 1% of the slab's width per beat (start) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1061) |
| Loop, events, reduced motion | The swell pattern depends only on the loop position. No events. Reduced: swells rise and fall in place | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1061) |
| How it is made | Colour inside the glass itself, as if the slab were lit from within, cool to warm, with the relief still read on top and a slow shimmer over the hottest ground | `kit/03-METHOD.md`, 13. The map (line 263) |
| The field | NOW: HRRR temperature at 2 m (`TMP`), hour 01 of the newest hourly run, family `now`. Next 24 hours: the same field, family `forecast`. Degrees Fahrenheit | `kit/spec/DATA.md`, 7.1 The four layers (line 696) |
| Legend ends (ruling D22) | COOLER at -10°; WARMER at 110°; fixed all year so colours mean the same every day | `kit/spec/DATA.md`, 7.1 The four layers (line 696) |

### 4.4 The wind layer (screen 11)

| Aspect | What the kit says | Source |
|---|---|---|
| Purpose | How strong the wind is and where it goes. Glass wind streaks flow over the slab, thicker and faster where the wind is stronger, each along the true wind direction (law M7) | `kit/spec/SCREENS.md`, Screen 11. Map, wind (line 478) |
| Seen | Desktop 11 | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1062) |
| Leading | Bright glass streaks flow over the slab along the wind, faster and longer where the wind is stronger, curling where it curls (the swirl by the Great Lakes) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1062) |
| Supporting and ambient | Wind chips (Omaha 21 mph south, Atlanta 18 gusts 70). The sea | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1062) |
| Numbers and data (M7) | A streak moves (wind in mph ÷ 2,800) of the slab's width per beat: 21 mph is 0.75% per beat, 70 mph is 2.5%. Length = 3 beats of travel (start). Each streak is born at a seeded point at a fixed point in the loop, fades in over 1 beat, lives 4 to 8 beats, fades out over 1 beat. Streaks ride at two or more heights over the relief | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1062) |
| Loop, events, reduced motion | Births are fixed in the loop, so it closes. `gust` where gusts are at least 1.5 times the wind (Atlanta): 2 per schedule, 2 beats, local streaks at the gust speed. Reduced: streaks stand still and a band of light runs along each, 1 pass per loop | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1062) |
| How it is made | Wind: the running dashes of part 10. Planned, the map's wind layer: for each hour of the wind field, 2,000 paths on desktop (1,200 on iPad, 600 on iPhone) are followed through the field once, in slices, when that hour is loaded. Bright dashes then run along them by phase, longer and faster where the wind is stronger. This gives the look of the well-known moving wind maps without their frame-to-frame state | `kit/03-METHOD.md`, 13. The map (line 263); 10. Wind made visible (line 231) |
| The map clock (ruling) | Marks that show flow on the map (wind streaks, drifting mist) move as if 1 beat were 1 hour, and the time bar plays at 1 hour per beat. For motion the slab's width counts as 2,800 miles. Reason: at true scale a 20 mph wind would take about 140 hours to cross the slab and nothing would be seen to move. It is one of the two named exceptions to M8 | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1051); 11.1 One test per law (M8, line 1213) |
| The map clock's fallback | If the flow reads as rushed on the map's look, streaks become still glass marks with a band of light running along each, a whole number of passes per loop stepping with wind speed, as `ribbons` in 4.4 | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1051) |
| The field | NOW: HRRR wind at 10 m (`UGRD`, `VGRD`) and `GUST`, family `now`. Next 24 hours: the same, family `forecast`. Speed sets the colour and the length of the moving streaks; the two parts set their direction (motion law M7) | `kit/spec/DATA.md`, 7.1 The four layers (line 697) |
| Legend ends (ruling D22) | 0, 15, 30 mph; 30 and over is the top colour | `kit/spec/DATA.md`, 7.1 The four layers (line 697) |
| The wind's parts, grid or true north | UNKNOWN: whether HRRR's wind parts run along the model's grid or along true east and north. See 13, item 6. If along the grid, the job turns each pair by the angle a = 0.6225 x (longitude + 97.5) degrees before packing: east = u cos a + v sin a; north = -u sin a + v cos a | `kit/spec/DATA.md`, 7.1 The four layers (line 702) |
| Tests | A streak's speed equals wind ÷ 2,800 of the slab's width per beat within 10% at 10, 21 and 70 mph. Streak speed and count differ between a calm and a windy region (rules out a uniform overlay) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1071) |
| Tests of part 10 | `wind-heading` asserts the ribbons' mean heading is the data's wind direction within 5°. `wind-speed` asserts dashes at 30 mph move faster than dashes at 10 mph by the ratio `kit/spec/MOTION.md` sets (3.16, Checks), within 15%. `wind-calm` asserts that at 0 mph the ribbons still move (law M1). `wind-loop` asserts an exact repeat after 2 bars | `kit/03-METHOD.md`, 10. Wind made visible (line 232) |

### 4.5 The cloud layer (screen 12)

| Aspect | What the kit says | Source |
|---|---|---|
| Purpose | How much of the sky is covered. A storm cloud stands where a warned storm is | `kit/spec/SCREENS.md`, Screen 12. Map, cloud (line 482) |
| Seen | Desktop 12 | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1063) |
| DISAGREE: what the cloud layer is made of (a) | Glass cloud banks lie over the slab, as thick as the cover. Leading: the `vapour` inside the glass cloud banks, flowing along each bank's shape; in the spiral by the Great Lakes it flows inward along the arms. Supporting: the banks' shadows and reflections on the slab; the sea | `kit/spec/SCREENS.md`, Screen 12. Map, cloud (line 482); `kit/spec/MOTION.md`, 8.2 The map's parts (line 1063) |
| DISAGREE: what the cloud layer is made of (b) | Cloud: real cloud bodies over the map from the cloud-cover field, a thin layer marched in 24 steps (12 on iPhone), throwing their shadows on the relief | `kit/03-METHOD.md`, 13. The map (line 263) |
| Numbers and data (M7) | Cloud cover at each point sets where banks stand and how thick their vapour is (Chicago and Seattle 100%, Atlanta 96%, Denver 70%). Vapour's fastest point 0.06 m/s (start) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1063) |
| Loop, events, reduced motion | Closes every loop. No events. Reduced: vapour at half speed | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1063) |
| While the time bar plays | A cloud bank slides as a whole along its track; where its size changes by more than 20% it re-forms (`unform` and `form` overlapped in 1 beat) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| The field | NOW: HRRR total cloud cover (`TCDC`, entire atmosphere), family `now`. Next 24 hours: the same, family `forecast`. Percent of sky covered | `kit/spec/DATA.md`, 7.1 The four layers (line 698) |
| Legend ends (ruling D22) | 0%, 50%, 100% | `kit/spec/DATA.md`, 7.1 The four layers (line 698) |
| The close-up still | "A close-up of the cloud layer over the storm": region `cloud-over-the-storm` (0.179, 0.06, 0.822, 0.94), beside `desktop-12`, a look comparison | `config/showcase.json`, units (id `map`) |

### 4.6 The edge of night (all four layers)

| Aspect | What the kit says | Source |
|---|---|---|
| Seen | All four layers | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1065) |
| Leading | The soft band where day ends, pink on its day side, dark with city lights beyond | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1065) |
| Supporting and ambient | City-light specks on the dark side take turns to brighten (`twinkle`, 8 per schedule across the map). As the edge passes a city its specks fade up over 2 beats | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1065) |
| DISAGREE: where the line between day and night lies (a) | The band lies where the sun is between the horizon and 6 degrees below it at the time shown. Test: the edge of night lies where the sun's height is 0 degrees at five times within 1% of the slab's width | `kit/spec/MOTION.md`, 8.2 The map's parts (lines 1065, 1071) |
| DISAGREE: where the line between day and night lies (b) | The line between day and night is where the sun's height is -0.833° (`kit/spec/DATA.md` section 5.6), a warm band runs from that line to where the sun is 6° down. The line between day and night on the map is where the sun's altitude is -0.833 degrees at the step's valid time | `kit/03-METHOD.md`, 13. The map (line 265); `kit/spec/DATA.md`, 5.6 What the sky and the sculptures take from this module (line 574) |
| How it is made | For the shown instant the sun's height is found at every point of the slab from the place on Earth directly under the sun (part 4), so the day side takes the sun of `light()`; the night side is cool and dim with a small warm glow under each city chip. It moves as the time bar is played | `kit/03-METHOD.md`, 13. The map (line 265) |
| Speed | It moves west at 15 degrees of longitude per hour (360 degrees in 24 hours), about 795 mph at 40 degrees north (15 × 69.17 miles × cosine of 40 degrees). At rest it moves too slowly to see. With the time bar playing it crosses the slab, about 58 degrees of longitude, in under 4 beats | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1065) |
| Dragging the knob | The time shown follows the knob, and the light of day and night on the map follows no faster than 4 hours per beat (MOTION 9.5) | `kit/spec/SCREENS.md`, The Map, R27 (line 464); `kit/spec/MOTION.md`, 9.5 Dragging the hours (line 1158) |
| Loop, events, reduced motion | Specks close every loop. Reduced: no `twinkle`; specks swell once per loop | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1065) |
| Tests | `map-night` asserts that at the authored moment New York is on the night side, Los Angeles on the day side, and the sun at Denver is 7.5° up | `kit/03-METHOD.md`, 13. The map (line 268) |

### 4.7 Storm cells

| Aspect | What the kit says | Source |
|---|---|---|
| In the region table | Storm cells, objects: one over each warned storm, with a violet glow, on Desktop 9 to 12 and iPad 9 to 12; the same on iPhone 9 to 12, when in view | `kit/spec/SCREENS.md`, The Map (line 420) |
| DISAGREE: the layers that carry storm cells (a) | Seen: Rain layer; up to 8 | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067) |
| DISAGREE: the layers that carry storm cells (b) | One over each warned storm on Desktop 9 to 12, iPad 9 to 12 and iPhone 9 to 12. Screen 12: a storm cloud stands where a warned storm is. Screen 10: the storm chip keeps its violet dot and shows no note | `kit/spec/SCREENS.md`, The Map (line 420); Screen 10 (line 474); Screen 12 (line 482) |
| Leading | Each cell's dark glass cloud holds a moving violet light (`lightning.glow`) and strikes (`lightning.strike`); the light shows on the slab under it | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067) |
| Supporting and ambient | Rain under the cell as the rain layer's heavy class. On hover the cell's glow rises 15% | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067) |
| Where a cell stands | A cell stands where its storm is at the time shown and moves only when the time shown moves (the Atlanta storm, NE at 25 mph) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067) |
| DISAGREE: lightning in the cells (a) | Across the whole map at most one `lightning.strike` per bar, shared among the cells in a seeded order, never two within 3 beats (the screen's one timetable, 2.1). `lightning.glow`: 4 per schedule per cell, a slow swell of the violet light with no stroke. Screen 9: a storm cell with lightning and a violet glow over each warned storm | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067); `kit/spec/SCREENS.md`, Screen 9. Map, rain (line 470) |
| DISAGREE: lightning in the cells (b) | Lightning flickers only in a storm whose data gives a flash rate (part 14); none is made up | `kit/03-METHOD.md`, 13. The map (line 263) |
| The screen's one timetable | Every `lightning.strike` and every `lightning.glow` that has strokes, on every object of a screen (the hero, an icon, a dome, a map cell), takes its start from one seeded timetable for that screen, on which no two flashes start within 3 beats of each other, or within 1.1 s where 3 beats are shorter than that. An object whose turn has not come keeps its slow inner light | `kit/spec/MOTION.md`, 2.1 Scale, clocks and loops (line 126) |
| Reduced motion | No strike; glow once per loop | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067) |
| Tapping a cell | Tapping a storm chip or a storm cell opens Storm. Tapping a cell: section 9.4 (see section 3 of this sheet, From the Map to Storm) | `kit/spec/SCREENS.md`, The Map (line 444); `kit/spec/MOTION.md`, 8.2 The map's parts (line 1067) |
| In the film | All lightning is held off in this part (Monday's icon and the Map's storm cells, the field `hold`), so that `desk:strike` is the first lightning of the film | `kit/spec/FILM.md`, Part 6, `tour` (line 145) |
| Lightning first made | Lightning in the cloud and as a bolt: `thunderstorm`, then `storm`, `tornado`, `map` (part 6) | `kit/03-METHOD.md`, The parts register and fallback chain (line 93) |

### 4.8 City chips, as they stand on the slab

| Aspect | What the kit says | Source |
|---|---|---|
| Seen | All four layers | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1066) |
| Leading | The chosen chip (Denver): its larger dot swells on beat 1 of each bar | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1066) |
| Supporting and ambient | Every other chip's dot swells once per bar, each from its own seeded start. Chips are fixed to their points on the slab | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1066) |
| Numbers and data (M7) | Numbers on a chip follow the layer and the time shown. While the time bar plays a number changes on the beat by a quarter-beat cross-fade; digits never roll. Hover and pressed: section 9.6 | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1066) |
| Loop, events, reduced motion | Closes every loop. Reduced: dots swell once per loop | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1066) |
| How a chip is placed | A chip is interface type (part 15) placed each frame by projecting its city through the same function and the map camera | `kit/03-METHOD.md`, 13. The map (line 266) |
| Under each chip at night | The night side is cool and dim with a small warm glow under each city chip | `kit/03-METHOD.md`, 13. The map (line 265) |
| DISAGREE: the registration test (a) | Test: the dot of every city sits within 0.5 px of the same spot on all four layers | `kit/spec/SCREENS.md`, The Map (line 423); `kit/spec/MOTION.md`, 12.7 The Map's camera (line 1453) |
| DISAGREE: the registration test (b) | `map-register` asserts 12 named cities land within 1 px of the same place in all four layers, on the relief and under their chips, at each size | `kit/03-METHOD.md`, 13. The map (line 268) |
| Test | Chips do not move against the slab | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1071) |
| The chip's type, order and taps | See section 5 of this sheet | this sheet, section 5 |

### 4.9 The time bar, as it moves

| Aspect | What the kit says | Source |
|---|---|---|
| Seen | Desktop 9 to 12, all sizes | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| Leading | The knob. At rest its light swells on beat 1 of each bar | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| Supporting and ambient | The track, dark blue for night turning amber for day. The hour labels | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| Play | The knob runs from NOW through the next 24 hours in 6 bars, 1 hour per beat, at constant speed; each hour label lights as the knob passes it, on the beat; it holds at the end for 2 beats and returns to NOW in 6 beats at a constant 4 hours per beat, the limit of 9.5. One play is 8 bars | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| The return (ruling) | Planner's ruling, Dec 4, 2026. Reason: a return of 24 hours in 1 bar is 6 hours per beat, over that limit. Fallback: if the limit of 9.5 is halved, the return takes 12 beats at 2 hours per beat, the knob rests 2 beats at NOW, and one play is 10 bars | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| Between hours | Between forecast hours every field is blended, so nothing jumps at the hour | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| Steps in memory | The time bar has 25 steps (`kit/spec/DATA.md` section 7.3), one field a step for each layer; the layer in view keeps 3 steps in memory in textures made at the warm-up and blends between the two nearest | `kit/03-METHOD.md`, 13. The map (line 266) |
| Dragging the knob | On the Map the knob of the time bar follows the drag, on every layout. The time the world is shown at never moves faster than 4 hours per beat, a starting number | `kit/spec/MOTION.md`, 9.5 Dragging the hours (lines 1155, 1158) |
| Loop, events, reduced motion | At rest closes every loop. In the film the bar is not played through: the cue sheet moves the knob for as many beats as the shot has, at no more than 4 hours per beat (9.5). Reduced: play steps one hour per beat by cross-fade; the knob still moves | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1064) |
| Two clocks | The time shown (the knob on the time bar) decides where clouds, rain, storms, colours and the edge of night are. Motion time keeps everything alive while the time shown stands still | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1050) |
| Test | During play the knob is on an hour label at each beat within one frame, and no frame differs from the one before by more than a set step (rules out a jump at the hour) | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1071) |
| Phase 0 measure | The time to fetch, unpack and lay one step of one field (900x530 cells) into its texture, on the build machine and, when a device look comes, on the iPhone (probe). If one step takes more than 100 ms of work it is laid in strips over several frames; if it is still over, fields are halved in size on the iPhone | `kit/03-METHOD.md`, 13. The map (line 267) |
| The bar's panel, ticks, labels and keys | See section 5 of this sheet | this sheet, section 5 |

### 4.10 The change of layer

| Aspect | What the kit says | Source |
|---|---|---|
| DISAGREE: how one layer gives way to the next (a) | The old layer's glass leaves by `unform` and the new one's arrives by `form`, overlapped inside 2 beats. The slab, the sea, the chips, the time bar and the edge of night stay and keep moving | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1053) |
| DISAGREE: how one layer gives way to the next (b) | A change of layer is a move (law M11): the old form sinks as the new one rises | `kit/03-METHOD.md`, 13. The map (line 266) |
| What does not change | Changing the layer changes only what stands on the slab; the land, the view, the step and the chips' places do not move | `kit/spec/SCREENS.md`, The Map (line 423) |
| In the clip | The moves `/map` to `/map?layer=temperature`, to `layer=wind`, to `layer=cloud`, started at bars 1, 2 and 3 | `config/showcase.json`, units (id `map`) |
| Tests | With the time shown held, every layer differs by the M1 test of 11.1 and equals itself one loop later. `map-layers-move` asserts each layer's region changes in any 2 s. `map-absent` asserts a missing field hides its layer's form and makes nothing up | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1071); `kit/03-METHOD.md`, 13. The map (line 268) |

### 4.11 The sea round the slab

| Aspect | What the kit says | Source |
|---|---|---|
| What it is | The sea round the slab (section 2 of MOTION). Sea fills the frame above and beside the slab | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1060); 12.7 The Map's camera (line 1447) |
| The same sea | The lower 48 states stand in the same sea | `kit/02-SUBJECT.md`, Core parts and behaviour (line 42) |
| Through a change of layer | The sea stays and keeps moving | `kit/spec/MOTION.md`, 8.1 Rules for the whole map (line 1053) |
| On the temperature layer | The colour's glow on the sea beside the slab, moved by the water | `kit/spec/MOTION.md`, 8.2 The map's parts (line 1061) |
| The sky over the Map (no horizon in frame) | the kit is silent | `kit/spec/MOTION.md`, 12.7 The Map's camera |
