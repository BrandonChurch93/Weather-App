# 02 · The subject

Project: Weather App.

This file describes what is built. `kit/03-METHOD.md` says how to build it. Where words here and an approved image disagree, the approved image wins, except on a settled difference (`kit/06-ASSETS.md`).

This file is the short account. The full one is in four spec files, and each wins over this file on its own ground: `kit/spec/SCREENS.md` (every screen, word, number and tap), `kit/spec/DATA.md` (where every value comes from), `kit/spec/MOTION.md` (how every object moves), `kit/spec/FILM.md` (the film).

## The world and subject

One world holds the whole app. Dark, still water runs to a level horizon under the true sky of a place and an hour. Over the water, at arm's length, hangs one large sculpture of glass: a cloud, a sun, a moon, a ribbon of wind, a spiral, a crystal. The weather is not drawn on the glass. It happens in it and around it: vapour turns inside the cloud, rain falls from its underside and rings the water, lightning lights it from within, snow drifts down, a bow of colour stands in the rain where the sun can reach it. Smaller sculptures of the same glass stand on glass platforms over the water, ride a ring of hours, or sit in the lines of type as icons. The words and numbers are set in clean white type over the picture, and the few panels are glass as well.

The single rule that holds the world together: everything on a screen is the same moment in the same place. The sky is the sky of that place at that hour, with the sun and the moon where they truly are. The weather in the glass is the weather the data reports, at its true rate, leaning with the true wind. The numbers say the same thing the picture shows. Nothing is decoration.

Brandon, Dec 3, 2026: "weather app but not just like any I mean like the best weather app ever made unbelievable 3-D photo realistic fidelity... think of it like a glass cloud... Take everything to the absolutely extreme like this is an application of the future".

Brandon, Dec 3, 2026, 8:13 PM MT: "I'm in picturing something super premium with glass so I'd like to see a few differ views of that think like 3-D icons with super realistic beautiful weather happening like rain or rainbow or whatever else Apple weather, but 20 years from now".

Brandon, Dec 4, 2026, 10:03 AM MT, on the layout: "What if we made a hybrid approach? On desktop, it looks closer to B but then on iPad and phones it switches to the way that C handles the data". So desktop lists the hours at the right and has no ring, and iPad and iPhone carry the hours on a ring round the sculpture. All three show the week on platforms.

Brandon, Dec 4, 2026, 4:23 PM MT, on motion: "essentially every 3-D object needs to be animated. That means lightning happening in a cloud or rain coming down and hitting the water and water droplet ripples are on the water and so on everything needs to be animated."

- Consistency: one sea and one sky on every screen, never cut or reset (`kit/spec/MOTION.md`, law M11). One light: every sculpture, panel and wave is lit by the same sky and by nothing else (`kit/03-METHOD.md`, Sky and light). One glass: every sculpture, large or small, is the same material at a different grade. One moment: every screen of a place shows the same instant. The layout and the type colour never change with the weather.
- Scale and dimensions: the world is at life size and the sculpture is at hand size. A large sculpture is 0.60 m wide and its lowest point hangs 0.23 m over the resting water, on every layout; an icon on a platform stands for 0.80 m of world; the map is a slab of cast glass about 3.0 m from coast to coast (`camera.map.slabWidthM`). These are the figures of `kit/spec/MOTION.md` (2.1 Scale, clocks and loops; 12.7 The Map's camera), which owns them. Rain, snow and waves are real rain, snow and waves at that size. On screen, positions and sizes are in CSS px of the three reference frames (`kit/spec/SCREENS.md`, section 2).
- Backdrop and environment: the sky is computed, never a photograph: air, sun, moon, stars, cloud layer, and what the weather adds to it (the bow, the halo, the northern lights). The water is open water with no shore, no boat and no land, except on the Map, where the country rises from it as cast glass. There is no ground, room or horizon object. The film adds two places of its own, a street and a desk (`kit/spec/FILM.md`).

## Core parts and behaviour

The keys named here are ids in `references/approved/` (`keys` in the config; the contact sheet is `references/contact-sheet.jpg`).

| Part or group | Approved reference(s) | What it is and how it looks | What moves or changes |
| --- | --- | --- | --- |
| The showcase | `showcase-<kind>` (25), `desktop-01`, `ipad-01`, `iphone-01` | The large sculpture at the centre of Now, one for each of the 25 kinds of weather, with its real weather, its sky and its water | Everything, always: `kit/spec/MOTION.md`, section 3, one block per kind |
| The water | every showcase and screen | Dark open water to the horizon. It mirrors the sky and the sculptures and answers the weather: rings and crowns under rain, chop under wind, glaze under freezing rain | Wind waves, rain rings, the glitter of sun and moon: `kit/spec/MOTION.md`, The water |
| The sky | every showcase and screen | The true sky of the place and hour, with the sky's own cloud by the data's cloud cover | Sun, moon and stars by world time; cloud drift; light: `kit/spec/MOTION.md`, The sky and the light |
| Platforms and platform icons | `icon-I01` to `icon-I39`, `desktop-01` | Glass discs standing over the water, each carrying a small sculpture of a day's weather. Seven of them carry the week on Now, at every size | Each icon lives at medium scale; the plates ride the water: `kit/spec/MOTION.md`, sections 2.5 and 4 |
| The ring of hours | `ipad-01`, `iphone-01` | iPad and iPhone only: a ring of glass round the showcase with twelve hour sculptures on it and a point of light at now | The ring itself never turns. The hours are turned by a drag and the point of light travels round it: `kit/spec/MOTION.md`, sections 7.1 and 9.5 |
| Small icons and glyphs | `free-<name>` (60 files: 39 weather, 21 other; the `wind` glyph is the weather file) | The same glass at 24 to 48 px in lists and beside labels: 39 weather icons and 22 glyphs | One clear motion each, nothing finer than 1.5 px: `kit/spec/MOTION.md`, sections 4 and 5 |
| Tonight | `desktop-02`, `ipad-02`, `iphone-02` | The night ahead as a ribbon of glass over the water with the hour sculptures above it | `kit/spec/MOTION.md`, section 7.3 |
| This week | `desktop-03`, `ipad-03`, `iphone-03` | Seven pillars of glass rising from the sea, one a day, their height the day's range | `kit/spec/MOTION.md`, section 7.4 |
| The five instruments | `desktop-04` to `-08`, `ipad-04` to `-08`, `iphone-04` to `-08` | Wind, Humidity, Pressure, Sun and Moon: one large glass instrument each, reading the true value | `kit/spec/MOTION.md`, section 6 |
| The map | `desktop-09` to `-12`, `ipad-09` to `-12`, `iphone-09` to `-12` | The lower 48 states as a slab of cast glass with raised relief, standing in the same sea, with four layers: rain, temperature, wind, cloud | Flow marks, the time bar, the edge of night, storm cells: `kit/spec/MOTION.md`, section 8 |
| The storm | `desktop-13`, `-14`, `ipad-13`, `-14`, `iphone-13`, `-14` | A warned storm seen from the ground: a sculpture built from the radar's own measurements of that storm, with a measuring rod, its facts, and the warning in the weather service's words | Lightning inside it and its rain curtain: `kit/spec/MOTION.md`, section 8.3. The warning sheet: section 8.4 |
| Places and Search | `desktop-15`, `-16`, `ipad-15`, `-16`, `iphone-15`, `-16` | Saved places as glass domes, each holding that place's weather; search over the scene | `kit/spec/MOTION.md`, sections 7.5 and 7.6 |
| The interface | all 48 screens | White type, glass panels, the tab pill, the Back pill, the search field, the time bar | Hover and pressed from the app's own state (`kit/spec/MOTION.md`, 9.6); the focus ring (`kit/spec/SCREENS.md`, 9. Reach and comfort, Keyboard); moves between screens and sizes: `kit/spec/MOTION.md`, section 9 |
| The street, the stage, the desk | `film-desk`; none for the street and the stage | Film only: `kit/spec/FILM.md` | `kit/spec/MOTION.md`, section 10 |

### The 25 kinds

Each kind is the Now screen in that weather. The config key is the kind's id everywhere (`kinds`). Which data gives which kind is in `kit/spec/DATA.md`. What moves in each is in `kit/spec/MOTION.md`, section 3.

| Kind | Picture | The sculpture and its weather |
| --- | --- | --- |
| `sunny` | `showcase-sunny` | A glass sun: a ball with fire in it and a ring of glass rays, its light on the water |
| `partly_cloudy` | `showcase-partly_cloudy` | A glass cloud with the glass sun behind its shoulder |
| `cloudy` | `showcase-cloudy` | A glass cloud full of grey vapour under an overcast sky |
| `rain` | `showcase-rain` | The cloud, dark inside, steady rain falling from it and ringing the water |
| `showers` | `showcase-showers` | Cloud and sun together, the rain lit gold |
| `rainbow` | `showcase-rainbow` | The cloud at dusk in light rain with a bow of colour beside it. The look sample |
| `heavy_rain` | `showcase-heavy_rain` | A dark cloud, dense rain, crowns thrown up from the water |
| `thunderstorm` | `showcase-thunderstorm` | A dark cloud lit violet from inside, a bolt down to the water |
| `snow` | `showcase-snow` | The cloud letting fall glass flakes |
| `blizzard` | `showcase-blizzard` | The cloud in driving snow over a whipped sea |
| `ice` | `showcase-ice` | The cloud hung with icicles in freezing rain, a sheet of glaze on the water |
| `fog` | `showcase-fog` | The cloud half lost in fog |
| `haze` | `showcase-haze` | The glass sun dull in tan air |
| `smoke` | `showcase-smoke` | The glass sun red in brown smoke |
| `dust` | `showcase-dust` | Glass ribbons of wind carrying dust |
| `windy` | `showcase-windy` | Glass ribbons of wind with curled ends over white water |
| `hot` | `showcase-hot` | The glass sun blazing, the air shimmering, a glass thermometer standing high |
| `cold` | `showcase-cold` | A glass snow crystal in a ring of light, a glass thermometer standing low |
| `tornado` | `showcase-tornado` | A dark cloud with a funnel reaching the water |
| `hurricane` | `showcase-hurricane` | A spiral of glass round an open eye over a storm sea |
| `clear_night` | `showcase-clear_night` | A glass crescent moon among stars, its light on the water |
| `stars` | `showcase-stars` | The moon is down: a glass star with smaller stars under the band of the galaxy |
| `partly_cloudy_night` | `showcase-partly_cloudy_night` | The crescent with a small glass cloud |
| `full_moon` | `showcase-full_moon` | A glass full moon |
| `northern_lights` | `showcase-northern_lights` | The crescent under curtains of green and violet light |

### States, variants, or progression

- The app has two data modes. Live mode shows real weather for the visitor's place and saved places. Showcase mode shows the authored day (the moment: `showcase.moment`) or any kind at any hour on demand, from authored data in the shape the real sources give. Showcase mode says "Showcase" on screen, except in `capture` frames: the film, the loop, every unit still and every unit clip (`kit/spec/DATA.md`, 10.1, owns the rule). The film, the approved pictures and every test use it (`kit/spec/DATA.md`). Planner's ruling, Dec 4, 2026: a recorded day (the replies of the live sources, recorded by the build at one instant, kept byte for byte, and played back with no outside call) can be played in place of the showcase day, by `?recorded=<id>`; one shot of the film and some tests do so, and `kit/spec/DATA.md` owns the rule.
- The screens and how each is reached and left: `kit/spec/SCREENS.md`, section 3. The eleven states no picture shows (first open, loading, no connection, stale data, no storm and the rest), with their exact words: `kit/spec/SCREENS.md`, section 5.
- The hour can be moved: by the ring on iPad and iPhone, by the hour list on desktop, by the time bar on the map. The sky, the sculpture and the numbers follow.
- Transition rules: a change of kind, place, screen or size is a move, never a jump, and the weather keeps falling while the layout changes (law M11). Glass never grows from nothing: vapour gathers into the outline, then the glass clears (`form`). Old weather is never removed: no new drops are born and the last ones land. Something always travels from the old screen to the new (`kit/spec/MOTION.md`, section 9). What must never show mid-change: a blank frame, a spinner, a grey box, a popped or half-loaded object, a sculpture with no weather.
- Motion and physics rules: the eleven motion laws M1 to M11 head `kit/spec/MOTION.md`. In short: nothing is ever still; every frame is a function of a time and a seed; motion is written in bars and beats; loops close; events can be cued; motion follows the data; the world is never sped up; one object leads each screen; comfort limits hold for everyone; nothing cuts inside the app.
- Fit and layering rules: type and panels sit above the scene and never under falling weather. No object passes through another or through the water's surface, except those that rise from it by rule (pillars, the map slab). Type keeps its contrast over any sky by composition first and a soft shade second (`kit/spec/SCREENS.md`, section 8). Nothing falls in front of an instrument's reading.

## The app (games, interactive 3D, apps and sites)

See `kit/shared/HOUSE-RULES.md`, Portfolio Live link (interactive 3D + film Live link goes to this interactive page; every film still has its public review page).
See `kit/shared/HOUSE-RULES.md`, Seeing the work (rule 5a: hosted apps/sites use live preview links plus screenshots in status messages).

For this project: the app's portfolio link reads "View it live" and goes to the app. The film's public review page is linked as "How it's made".

Brandon, Dec 4, 2026, 10:07 PM MT: "It also needs to be in real website that people can visit on my potfolio"

### Layout and controls

- First view: Now for the place last in view, or Denver, Colorado on a first open, with the sea, the sky and the temperature on the first frame and the sculpture forming. No menu, no banner, no question. The app never asks for location by itself (`kit/spec/SCREENS.md`, sections 5 and 11).
- Wide screen layout: the desktop layout, reference frame 1408 x 792 CSS px. Place and hero numeral at the left, the showcase in the centre, the hours as a list and four readings at the right, the week on seven platforms along the foot, the tab pill top centre, the search field top right (`kit/spec/SCREENS.md`, sections 2 and 4).
- Phone and tablet layout: phone size `393 x 852` CSS px, tablet size `1194 x 834` CSS px, minimum touch target `44 x 44` CSS px, plus two smaller layouts for frames no picture shows (Short and Glance) and the rule that picks a layout from the frame's own width and height (`kit/spec/SCREENS.md`, section 2). The app lays itself out from its own frame, not from the window, so the film can change its size in one shot. Gestures are kept apart: a drag on a large object turns the view a little and opens nothing; the map alone pans and zooms; the ring of hours alone turns.
- Controls and states: every control works by keyboard, has an accessible name, shows focus, and covers rest, hover, focus, pressed, selected, loading, and disabled states.
- Interface surfaces are never pure black or pure white. Copy lives in `src/ui/copy.ts` and config; no em dashes or exclamation points. The words themselves are fixed by `kit/spec/SCREENS.md`, section 6 (the copy table), and that file is the only source the copy module is written from.

### What a visitor can do

- Everything a visitor can do, screen by screen, with what each tap, key and drag opens: `kit/spec/SCREENS.md`, section 3 (the journey) and the "Taps and keys" list under each screen in section 4. In short: read the weather now; open the night ahead, the week and the five instruments; turn the hours; open the map, change its layer, pan and zoom it, run its time bar; open a warned storm and read its warning; search a city of the United States; save, reorder and remove places; move between them.
- Response: a touch is answered within one frame and its move starts at once (`kit/spec/MOTION.md`, section 9.2). Data never holds the picture: the scene and the last stored values show at once, and new values arrive by a fade.
- Every state has an address, and an address alone draws the same screen every time (`kit/spec/SCREENS.md`, Addresses). This is how a link is shared and how the film reaches a shot.
- Reduced motion: no camera moves, no slides, no flashes; objects keep slow ambient motion and falling weather keeps falling at a lower count; screens change by a one-beat fade (law M10; `kit/spec/SCREENS.md`, section 9).
- No-WebGL fallback (3D only): the app still tells the weather. The interface in type stands over a still picture of the kind (made from the build's own frames, one per kind, in `public/stills/`), with one sentence where the note goes: "This device cannot draw the live sky."
- Developer/review menu (optional): `review=1` in the address shows a hidden panel that sets the kind, the hour, the size, the place, the screen, the map layer, the data mode, the device bars and the state. With it set, the backquote key hides and shows it. It is out of the tab order, never offered to a visitor and never in a film frame (`kit/spec/SCREENS.md`, section 10).
- Installed: it can be added to a home screen and then opens full screen with its own icon, name (`app.shortName`) and opening (`kit/spec/SCREENS.md`, section 11).

### Performance and audio in the app

- Quality levels: auto-probe `tiers.probeFrames` frames, step down below `tiers.floorFps` for the level in use, step up again only after a longer steady spell. Each of the three sizes has its own designed scene with three levels (`high`, `medium`, `low`). A level changes numbers only: steps, counts, texture sizes, pixel ratio. It never changes what the sculpture is, what the weather is, or any word or number (`kit/03-METHOD.md`, Devices and budgets; `tiers` and `perf` in the config).
- Progressive loading: the first paint holds the sea, the sky, the type and the sculpture of the kind in view, behind a truthful opening and never a spinner. Everything else warms in small slices afterwards, and a counter proves nothing is made later during use. The map's fields, the storm and the other kinds load on demand (`kit/03-METHOD.md`; `perf` in the config).
- App audio: No sound in the app; max total audio size `N/A`.

## The units

A unit is one part of the project judged together (a scene in a film, or a screen, level, or character group in a game or app).

See `kit/shared/HOUSE-RULES.md`, Seeing the work (rules 3 to 3d) and `kit/shared/quality-bar.md` (rules 29, 51, 54): each unit has 4 fixed stills and 1 fixed clip [quality-bar.md, rule 29]; during build, quality judges on fixed test views before the build freezes [quality-bar.md, rule 51]; no unit is marked finished while quality hours remain [quality-bar.md, rule 54].

There are 41 units (`units` in the config, which holds each unit's exact stills, clip, keys and owner). Every unit's clip is drawn at the live bar (a film-only unit's clip excepted, below), in Showcase mode, with world time held outside the move its row names (`kit/spec/MOTION.md`, section 2.1). Planner's ruling, Dec 4, 2026: a clip whose row says "one loop" is `quality.clipSeconds` seconds. A clip whose row names a move as well (`week`, `map`, `places`, `interface`) is one loop and that move, in the order its row gives, the move at the length `kit/spec/MOTION.md` gives it; where the row names no loop (`map`, `interface`) the loop comes after the move. The clip of `rainbow` opens with `bow.shoot` (`kit/spec/MOTION.md`, 3.6) and is followed by one loop. The clip of a film-only unit (`street`, `stage`, `desk`) is the part of the film its row names, at the length `kit/spec/FILM.md` gives that part, drawn at the film's own bar; it has no loop part. Planner's ruling, Dec 4, 2026. The unit's owner writes the figure in seconds in the unit's sheet (`kit/sheets/<unit>.md`). Only the loop part is held to the test that its first and last frames match. An event is fired in a clip only if it fits inside the loop and leaves the object as it found it, and then it is fired once on a stated beat. A scrub or a pointer hover shown in a clip goes out and comes back inside the loop. An event longer than the loop (`burst`) and an event that happens once on arrival (`frost.grow`, `mercury.set`, `funnel.touch`, `needle.tap`) are not fired in the clip: the clip starts with the arrival already done, and the event is proven by its own test (`kit/spec/MOTION.md`, 11.1, M6). The one arrival a clip shows is `bow.shoot`, before the loop of `rainbow`: it is the first motion Brandon sees and the animation he asked about (`kit/spec/MOTION.md`, 1.1). Reason: a loop is 8 beats and a clip that must close cannot hold an event that does not return. Fallback: none needed.

| Unit | Built in | What it covers | Approved key(s) | Fixed stills and clip |
| --- | --- | --- | --- | --- |
| `rainbow` (the look sample) | Phase 3 | Now at the moment. It holds most of what the project shares: glass, vapour, rain, rings on the water, the sea, the sky at dusk, the bow, the platforms, the ring, the type over it | `showcase-rainbow`, `desktop-01`, `ipad-01`, `iphone-01` | Desktop, iPad and iPhone Now at the moment; a close-up a hand's width from the glass. Clip: desktop, `bow.shoot` (`kit/spec/MOTION.md`, 3.6), then one loop |
| The other 24 kinds, one unit each, named by kind | Phase 4 | Now in that kind at the kind's test hour (`kinds.<kind>.testTime`): the sculpture, its weather, its sky, its water | `showcase-<kind>`; `ipad-01` and `iphone-01` as look targets for the layout | Desktop, iPad and iPhone Now in that kind; a close-up. Clip: desktop, one loop |
| `tonight` | Phase 4 | Screen 2 | `desktop-02`, `ipad-02`, `iphone-02` | The three sizes; a close-up of the ribbon. Clip: desktop, one loop with the ribbon scrubbed |
| `week` | Phase 4 | Screen 3 | `desktop-03`, `ipad-03`, `iphone-03` | The three sizes; a close-up of the pillars. Clip: desktop, the pillars rising, then one loop |
| `wind`, `humidity`, `pressure`, `sun`, `moon` | Phase 4 | Screens 4 to 8, one unit each | `desktop-04` to `-08`, `ipad-04` to `-08`, `iphone-04` to `-08` | The three sizes; a close-up of the instrument. Clip: desktop, one loop |
| `map` | Phase 4 | Screens 9 to 12: one live map, four layers | `desktop-09` to `-12`, `ipad-09` to `-12`, `iphone-09` to `-12` | Desktop on rain; iPad on temperature; iPhone on wind; a close-up of the cloud layer over the storm. Clip: desktop, the four layers in turn, then the time bar |
| `storm` | Phase 4 | Screens 13 and 14: the storm and its warning sheet | `desktop-13`, `-14`, `ipad-13`, `-14`, `iphone-13`, `-14` | Desktop Storm; iPad Storm; iPhone Warning; a close-up of the sculpture at a strike. Clip: desktop, one loop with a strike |
| `places` | Phase 4 | Screens 15 and 16: Places and Search | `desktop-15`, `-16`, `ipad-15`, `-16`, `iphone-15`, `-16` | Desktop Places; iPad Search; iPhone Places; a close-up of one dome. Clip: desktop, one loop, then a place chosen |
| `icons` | Phase 4 | The 39 weather icons, I01 to I39, on platforms (medium) and cut free (small) | `icon-I01` to `icon-I39`; the 39 weather files of `free-<name>`; `sheet-icons` as an overview | All 39 on platforms in one frame; all 39 cut free at list size, shown at four times size; six in place on iPhone Now; a close-up of I17 at a strike. Clip: the 39 on platforms, one loop |
| `glyphs` | Phase 4 | The 22 glyphs | the 21 glyph files of `free-<name>` and `free-wind` | All 22 at true size, shown at four times size; in place on desktop Now; in place on an iPhone reading page; a close-up of `compass`. Clip: all 22, one loop |
| `interface` | Phase 4 | Glass panels, type, the tab pill, the Back pill, the search field, the time bar, hover, pressed and focus, the moves between screens and sizes, the review menu, the installed app | all 48 screens for panels and type | Desktop Now with a hover; iPad with keyboard focus on the ring; iPhone with the tab pill pressed; a close-up of type over the brightest sky (`fog` at noon). Clip: a tab change and a size change |
| `street` | Phase 4 | Film only: the walk, the phone raised, the return | None. Working pictures in `references/drafts/pictures/` | The walk; the phone raised with the home screen; the tap; the bow over the street. Clip: the phone raised, from the cue `home:phone` to the cue `home:tap` (`kit/spec/FILM.md`, Part 2, `home`) |
| `stage` | Phase 4 | Film only: the typing screen, the home screen, the pane that changes size | None | The typed prompt; the home screen alone; the pane at iPad size; the pane at full frame. Clip: the pane widening, from the cue `sizes:phone` to the cue `sizes:desktop` (`kit/spec/FILM.md`, Part 5, `sizes`) |
| `desk` | Phase 4 | Film only: the three devices on a desk | `film-desk` | The room dark; the room lit by lightning; the push toward the monitor; the monitor's edge close. Clip: the dark room through the strike, from the cue `desk:dark` to the cue `desk:glow` (`kit/spec/FILM.md`, Part 7, `desk`) |

- The showcase units have one approved picture each, the desktop one. Their iPad, iPhone and close-up stills are judged beside look targets: the showcase key for the sculpture and its weather, and `ipad-01` or `iphone-01` for the layout.
- The five sheets (`sheet-desktop`, `sheet-ipad`, `sheet-iphone`, `sheet-showcases`, `sheet-icons`) are overviews. They are never a judging target.
- Quality hours go to the 3D objects of the units, in Brandon's words of Dec 4, 2026, 4:23 PM MT: "I'm gonna give them upfront 36 hours to continually work on all the 3-D objects to continually make them better and better." Planner's reading, Dec 4, 2026: faults of type, layout and data are build work and are fixed outside the clock.

## Framing checks (films and 3D)

Tested automatically from the config (`framing`) on every unit still, in `capture` mode:

- The hero's drawn box on each of the 48 screens and the horizon's row on every level screen: the tests `framing` and `level-horizon` of `kit/spec/MOTION.md`, 12.15 Tests. This file gives no box and no tolerance of its own; the tolerances are `framing.boxPx`, `framing.boxShare` and `framing.horizonPx`.
- No text block is overlapped by a large or medium object, and nothing falls across a reading (`kit/spec/SCREENS.md`, section 8).
- Every platform icon stands inside its column and above its label; every hour sculpture sits on the ring at its clock position within 1 degree (`kit/spec/SCREENS.md`, Screen 1).
- In a close-up still, the sculpture fills between `framing.closeup.minFill` and `framing.closeup.maxFill` of the frame's height and no part of it is cut by the frame unless the unit's sheet says so.
- The bow on Now is the sculpture's own: its centre is under the sculpture's centre and its limb is on the side away from the sun (`kit/03-METHOD.md`, Light phenomena, test `bow-place`). Only the sky bow over the street in the film stands opposite the sun.

## Settled differences and rejected directions

- Settled differences (where the build intentionally improves on an approved image): the list is in `kit/06-ASSETS.md`, Settled differences, and in the config under `settled`. The ones a builder meets first: the pictures are still and the app moves (Brandon's words of Dec 4, above); the four map layers register exactly in the app though they do not in the pictures; the bow and the halo are the sculpture's own and stand where the rule puts them, while the real sun and moon stand where they truly are (SP26); the warning's words are the weather service's own; the first column of the hour charts is NOW; the computed moon and twilight values stand over the pictured ones. See `kit/06-ASSETS.md`, Settled differences.
- Rejected directions from earlier rounds (`references/drafts/`): Brandon chose a hybrid of two of three first directions. His words, Dec 4, 2026, 10:03 AM MT: "I think my favorite is a combination of directions C and B. I think pretty much everything looks better in C user interface wise. But I really like the platforms with the 3-D weather icons on B. I don't love that on desktop. We still get the rain around the main weather on C because I feel like that's taking away from the Visiual but that looks great on iPad and iPhone." Planner's reading, told to him that morning: "the rain around the main weather" is the ring of hours. So: never a ring on desktop; never direction A's rail; never the earlier clock layout that the sheet `Weather App - The Clock in Every Weather` shows on desktop. Everything in `references/drafts/` is a working picture and is never a target; `references/drafts/README.md` says what each one is.
