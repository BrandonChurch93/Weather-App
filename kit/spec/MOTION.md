# Weather App: motion

Written Dec 4, 2026 (Mountain Time). This is the only account of how every thing moves and where it is seen from.

## How to use this file

- What this file owns. The approved pictures are stills. This file is the only place that says how each thing moves (sections 1 to 11) and where each thing is seen from (section 12).
- What it leaves alone. Nothing here changes what a picture shows. It adds motion to the approved pictures and adds no objects.
- What it does not own. How things are made: `kit/03-METHOD.md`. What a screen holds: `kit/spec/SCREENS.md`. Where a value comes from: `kit/spec/DATA.md`. Where a cue falls in the film: `kit/spec/FILM.md` and `cut/cues.json`.
- The film. This file carries no bar number, beat number or second of the film. It names a film moment by its cue's name in `cut/cues.json` (`home:tap`, `sizes:phone`) and gives lengths in bars and beats.
- Numbers. A config key is named in backticks and lives in `config/showcase.json`. Where this file also gives the value, the config wins.
- Words, labels and whose words: 1.3.
- Tests. A line that starts "Test:" or sits under Checks says what a test asserts. Section 11 says how the tests of sections 1 to 11 are run; 12.15 holds the camera's tests.
- What is still open. Three lists, each with its sections: "Open measurements in sections 1 to 3" at the end of section 3, 11.3 for sections 4 to 11, and "Open measurements in section 12" at the end of section 12.

| Section | What it holds |
|---|---|
| 1. Brandon's words and the laws | His words on motion, the laws M1 to M11, and how to read the tables and blocks |
| 2. The shared world | Scale, clocks and loops; the water; the sky and the light; the glass; the platforms |
| 3. The 25 showcases | One block for each weather kind's large sculpture |
| 4. The 39 icons (I01 to I39) | Where an icon is seen and at what size, its moving parts, and the rules and tests for every icon |
| 5. The 22 glyphs | The one motion each glyph has |
| 6. The instruments | The five instruments of the reading pages: Wind, Humidity, Pressure, Sun and Moon |
| 7. The other screens' objects | The hour ring, the platforms row, Tonight, This week, Places and Search |
| 8. The map and the Storm page | The map's rules and parts, the Storm sculpture and the warning sheet |
| 9. Moves between things | The words for how a move goes, the laws for every move, and each move |
| 10. The film-only objects | The home screen, the phone, the pane that changes size and the three devices on a desk |
| 11. How motion is proven | One test per law, checks for the named faults, and what is still unknown |
| 12. The camera | Where every screen is seen from on each layout, and the camera's tests |

## 1. Brandon's words and the laws

### 1.1 Brandon's words

Brandon, Dec 4, 2026, 4:23 PM MT: "One thing that is not shown here is the animations essentially every 3-D object needs to be animated. That means lightning happening in a cloud or rain coming down and hitting the water and water droplet ripples are on the water and so on everything needs to be animated."

Brandon, Dec 4, 2026, 9:56 PM MT: "We could also time some of the animations to the music. I think that would be cool. Like, I don’t know if you’re planning to have an animation of like the rainbow shooting out of the cloud, but that would be really cool. You could definitely get creative with it. I think we can make an amazing given how beautiful the 3-D objects are going to be on the site, and then pairing them with really nice animations with the music"

What is his in the second line: animations timed to the music, the rainbow shooting out of the cloud, and room to be creative. How it is done (the event `bow.shoot` of 3.6, and the film's events on the music, 3.0) is Planner's ruling, Dec 4, 2026.

### 1.2 The motion laws

Planner's rulings, Dec 4, 2026, on top of his words in 1.1. They are copied here word for word and are never restated differently anywhere in this file.

- M1, nothing is still (his words, 1.1). Every 3D object moves the whole time it is on screen: the large showcases, the icons on platforms, the cut-free icons in lists, the glyphs, the instruments, the map, the storm, the platforms, the ring, the water, the sky. The caption on the icon sheet says the small cast-glass weather "hangs still"; his later word wins, so it moves too. Test: in any 2 seconds, every object's own region of the picture changes by a measurable amount.
- M2, two clocks and no other. World time is the date and hour the screen shows; it sets the sun, the moon, the sky and the data. Motion time drives every loop and event. Live, world time follows the real clock and motion time follows it while the page is being drawn (2.1); in the film, the unit clips and the tests, both come from the frame number. Nothing reads a wall clock directly.
- M3, pure function. The state of every object at motion time t comes from t and a fixed seed alone, so any frame draws the same on a fresh page and the film can start at any frame. No state carried from frame to frame unless it is cached the way `kit/03-METHOD.md` (Determinism) says.
- M4, bars and beats. Motion is written in bars and beats, not seconds. Live, one beat is 1 second (`motion.liveBeatSeconds`) and one bar is 4 beats, so 4 seconds. In the film the bar is the music's bar, so the same motion lands on the music. Things that fall or flow (rain, snow, water rings, cloud drift) keep their physical speed in seconds whatever the bar; what locks to the beat is when things happen (a flash, a gust, a pulse of light, a change of kind).
- M5, loops close. Every object's ambient motion repeats exactly every 2 bars (its loop), so a clip of one loop plays seamlessly. Events (a lightning strike, a gust) follow a seeded schedule that repeats every 8 bars.
- M6, events can be cued. Each object lists its named events. Live, they fire on their seeded natural schedule, snapped to the beat. The film's cue sheet can fire any event on a bar and beat and can hold the natural schedule off.
- M7, motion follows the data. Wind speed and direction lean the rain and turn the vane; the rain rate sets how many drops; cloud cover sets how much cloud; the sun and moon stand where they truly are for the place and instant. Each such link is a test line.
- M8, real speed, or half speed where real is too fast to read. The world is never sped up. Rain, hail, splashes and lightning are shown as a camera at double frame rate would show them: half speed. One time scale per kind, written in its table. The first motion clip Brandon sees is the look sample (`rainbow`), so his eye sets the tempo early.
- M9, one hero. On each screen one object leads (on Now, the showcase). Everything else moves less: smaller, slower, never competing. Three scales: large (showcase, instrument, storm, map), medium (platform icons, hour sculptures, pillars, domes), small (cut-free icons and glyphs of 48 CSS px or less: one clear motion that reads at that size, nothing finer than 1.5 px).
- M10, comfort. When the device asks for reduced motion: no camera moves, no slides, no flashes; objects keep only slow ambient motion and screens change by a fade. Always, for everyone and in the film: no more than three flashes in any one second, and a flash is a glow inside cloud, never a full-frame white.
- M11, no hard cuts inside the app. A change of weather kind, of place, of screen or of size is a move, never a jump, and the weather keeps falling while the layout changes.

How two of the laws are read. Planner's ruling, Dec 4, 2026. In M8, "kind" means weather kind, and M8 holds for weather seen at life size. Two things are not that and keep their own clocks, each named where it is specified: the map (its flow marks and its time bar run on the map's clock, 8.2) and wind drawn as light inside rigid glass (a reading, like a gauge needle, 4.4). Reason: the map is a model of the country over hours and the light in the glass is a reading, so neither is weather at life size. Fallback: none; these two are the whole list. M4 against M5 in the film: fall laws, lives and wave speeds stay in physical seconds. A cycle takes the whole number of turns per loop that puts its period nearest its physical value; that may differ from the physical value by up to 15%. A motion that cannot come within 15% closes on the 8-bar schedule instead of the 2-bar loop.

### 1.3 How to read the tables and blocks

Whose words. Brandon's words are the two quoted lines in 1.1 and the one quoted line in section 10, each with its date. Every other choice in this file is Planner's ruling, Dec 4, 2026. A ruling that a reader might expect to be open is marked with those words, its reason and its fallback.

Labels. MEASURED means it was checked, and the line says how. STATED means a source says it, with the full address. UNKNOWN means the build must measure it; the line says which phase and what happens for each outcome. Plain spec lines carry no label.

Starting numbers. A number chosen for feel is marked "starting number". Every starting number is tuned by eye on the look sample (`rainbow`) in Phase 3, then carried to the other kinds in the same proportion. A number with a source is not tuned; if the picture and the physics disagree, the builder logs it under "Differs from the picture".

Words used one way only.

| Word | Meaning |
|---|---|
| beat, bar, bar line | As in M4. Live: 1 beat = 1 s (`motion.liveBeatSeconds`), 1 bar = 4 beats = 4 s. A bar line is the instant a bar starts, which is its beat 1. Film: the bar is the music's bar; a track's tempo need not be constant, so each bar's own start and length come from `cut/MAP.json`. The present track's tempo is constant (MEASURED by the planner, Dec 4, 2026: 105 BPM; a straight grid fitted on 68 snare hits gives 104.9986 BPM, 0.81 ms RMS, 2.95 ms at worst), and code still reads each bar from the map, so a change of track changes no code. This file names no bar of the film by number: a move counts its own beats from its start, and a moment of the film is named by its cue's name in `cut/cues.json` (`home:tap`, `sizes:phone` and the like) |
| loop | 2 bars, as in M5. Live 8 s; in the film, 2 bars of the music |
| schedule | 8 bars, as in M5. Live 32 s; in the film, 8 bars of the music |
| loop phase p | How far through the loop, from 0 to 1 |
| S | The time scale of M8. S = 1 is real speed, S = 0.5 is half speed. Physical seconds passed = seconds of motion time × S |
| leading, supporting, ambient | The three ranks of motion in a block. Leading is what the eye follows. Supporting answers it. Ambient is what still moves when nothing is happening |
| event | A named happening with a start and an end, on the schedule or cued by the film (M6). Written in code type, for example `gust` |
| large, medium, small | The three scales of M9. Small is anything drawn at 48 CSS px or less |
| near world, far sky | Near world: the sculpture, its own weather (the bow of `rainbow` and the ring of light of `cold` among it), the water near it. Far sky: sun, moon, stars, sky cloud, aurora |

Names used in more than one section. `hover` and `turn` (the two ambient motions every glass object has, 2.4; each object has its own seeded starting point in the loop). `form` and `unform` (a glass object arriving and leaving, 9.1). Rigid glass (2.3 and M3): solid glass never stretches, swells or bends; it may slide, rise, sink or turn as a whole, and only what is inside it or on it flows. The mark "(start)" after a number in sections 4 to 11 means a starting number. Events: `lightning.strike`, `lightning.glow`, `gust`, `lull`, `flare`, `ring`, `crown`, `drip`, `twinkle`, `pulse`, `glint`, `burst`, `sheet`, `sunbreak`, `aurora.surge`, `funnel.touch`, `frost.grow`, `mercury.set`, `bow.shoot`.

Each block in section 3 has the same lines in the same order: Object, Feel, Leading, Supporting, Ambient, Numbers, Data, Loop, Events, Scales, Reduced motion, Checks. A line starting "Test:" or sitting under Checks says what a test asserts. Section 11 says how the tests are run.

## 2. The shared world

Every showcase stands in the same world: one sheet of water, one sky with one light, glass that behaves one way, and a row of glass platforms in front of the sculpture on all three layouts of Now. Where a figure depends on where the camera stands or which way it looks, The camera (section 12) gives it. Section 3 names only what each kind adds.

### 2.1 Scale, clocks and loops

World scale. Planner's ruling, Dec 4, 2026: every large sculpture is a hand-made glass object 0.60 m wide whose lowest point hangs 0.23 m over the resting water, on every layout, seen from close by. The weather round it is real weather at the sculpture's own size, not a time-lapse of a storm seen from far away.

- MEASURED on `references/approved/showcases/Weather App - Showcase Rain - 2816x1584.jpg`, by counting pixels: the cloud is about 1380 px wide; the beads hanging under it are 8 to 16 px wide; the crowns on the water are 50 to 80 px wide and about 30 px tall; the fall from the underside to the water is 0.26 to 0.38 of the cloud's width. A hanging bead of water is 3 to 7 mm, so 1 px of that picture is about 0.43 mm, the cloud is 0.60 m and the fall is 0.16 to 0.23 m. That range is the measurement. The ruling is 0.23 m from the lowest point, so a bead higher on the underside falls a little further.
- Reason for the ruling: a fall of 0.23 m from rest under gravity takes 0.217 s real, 0.43 s at S 0.5, which the eye reads as a calm slow-motion close-up. Fall time grows with the square root of height, so 0.6 m at half speed moves like an object 2.4 m wide at real speed.
- Fallback: if Brandon's eye on the look sample says the world feels like a toy, the scale changes to 1.2 m (all lengths × 2, all fall and wave times × 1.41) and nothing else in this file changes.

Time scale S. One S per weather kind, as M8 says. It covers the whole near world of that kind: what falls, what splashes, the rings and the waves.

| S | Kinds |
|---|---|
| 0.5 | `rain`, `showers`, `rainbow`, `heavy_rain`, `thunderstorm`, `snow`, `blizzard`, `ice`, `tornado`, `hurricane` |
| 1 | `sunny`, `partly_cloudy`, `cloudy`, `fog`, `haze`, `smoke`, `dust`, `windy`, `hot`, `cold`, `clear_night`, `stars`, `partly_cloudy_night`, `full_moon`, `northern_lights` |

- The far sky always runs at S = 1.
- Where a screen mixes kinds (the platform row, Tonight), an icon's own weather takes the S of the icon's kind and the water takes the S of the screen's hero.
- When the kind changes, S eases from one value to the other over the move in section 9. It never steps.
- Test: for each kind, a drop or flake tracked between two frames 0.1 s apart moves the distance its law gives at that kind's S, within 10%.

The two clocks in a clip. Planner's ruling, Dec 4, 2026: in a unit clip and in the tests, world time is held at one instant for the whole clip, so the loop closes. Live, world time follows the real clock, so sky cloud drifts and the sun moves at their true rates; no seam is ever seen live because nothing cuts back. In the film the cue sheet says when world time moves. Reason: M5 asks for a loop that closes in 2 bars, and true cloud drift never returns.

A page that was not being drawn. Planner's ruling, Dec 4, 2026: live, motion time advances by the real time between two drawn frames, and by no more than 0.1 s for any one frame, a starting number. So after the tab was hidden, the device slept or a frame ran long, motion goes on from where it stopped and nothing jumps. World time is not held back: it is read from the real clock on the first frame drawn again. If it has moved by more than a minute and by no more than 30 minutes, the sky goes there by the hour-to-hour move of 9.3. After more than 30 minutes away the app opens as a later launch does (9.3; `kit/spec/SCREENS.md`, 11. The installed app), at the present time, and no travel is drawn. The same holds in a browser tab. Planner's ruling, Dec 4, 2026. The level rule of `kit/03-METHOD.md`, part 16, does not count the first 2 s after drawing starts again. In `capture` none of this applies: both clocks come from the frame number. Reason: M11 allows no jump. Fallback: none needed.

How a loop closes. Every moving thing uses one of four ways. All four draw from t and the seed alone (M3).

| Way | Used for | Rule |
|---|---|---|
| Cycle | hover, swell, waves, breathing light, turning swirls | Period = loop ÷ a whole number. A swirl with n like arms turns a whole number of arm spacings per loop |
| Slot | drops, flakes, pellets, sparks, embers, crowns, rings, beads that run | Each slot has a seeded birth phase between 0 and 1, a life in physical seconds, and seeded size, place and path. It is born again at the same phase every loop; where its life is as long as the loop or longer it is drawn as copies (below, A slot that outlives the loop). Slots = births per loop |
| Stream | vapour in glass, fog, smoke, dust, snow veils, aurora folds | A pattern that repeats along its path and is carried along it. Travel per loop = a whole number of pattern lengths; the pattern's own change in time also returns at p = 1 |
| Event | everything named in code type | Starts on a whole beat of the schedule, runs its written length, and leaves the object exactly in its ambient state |

- Physical speed against the bar (M4). Lives, fall laws and wave speeds are in physical seconds. Birth phases, periods and event starts are in beats. In the film the loop is 2 bars of the music, not 8 s, and each bar's own length comes from `cut/MAP.json`. So each cycle takes the whole number of turns per loop that puts its period nearest its physical value, which may differ from the physical value by up to 15%; a motion that cannot come within 15% closes on the 8-bar schedule instead of the 2-bar loop (1.2); and each slot keeps its life in seconds.
- A slot that outlives the loop. Planner's ruling, Dec 4, 2026: where a slot's life in motion time is as long as the loop or longer, the slot is drawn as copies born one loop apart, as many as its life divided by the loop, rounded up (a ring of 7 s in a loop of 2 s is 4 copies), each with the slot's own seeded size, place and path. It is still a formula of t and the seed. Reason: at S 0.5 the rings of large drops live 6 to 8 s, and in the portfolio loop a loop is 2 s. Fallback: none needed.
- Seed. Every draw comes from the seed in `config/showcase.json`, the object's name and the slot's number. A slot's draws never change with time; nothing is drawn again per frame (the named fault "flicker from reseeding").
- Natural schedule. Each event line gives how many times it fires per schedule. Starts are seeded, snapped to a whole beat, and no two events of one object start on the same beat. In a unit clip the natural schedule is held off and the events listed for the clip, those that fit inside the loop and return, fire once each on a stated beat, and end before the loop ends, so the clip closes. A scrub or a pointer hover shown in a clip goes out and comes back inside the loop. The clip of `rainbow` opens with `bow.shoot` before its loop (3.6).
- Lightning is timed per screen. Planner's ruling, Dec 4, 2026: every `lightning.strike` and every `lightning.glow` that has strokes, on every object of a screen (the hero, an icon, a dome, a map cell), takes its start from one seeded timetable for that screen, on which no two flashes start within 3 beats of each other, or within 1.1 s where 3 beats are shorter than that. An object whose turn has not come keeps its slow inner light. Reason: M10 counts strokes over the whole frame, and objects seeded apart can flash on one beat. Fallback: none needed.
- Test: frame at p = 0 and frame at p = 1 of the loop part of any unit clip are the same, pixel for pixel, on the view `raw`.

What `kit/03-METHOD.md` must allow, so the tests can be run:

- Any frame drawn from t and the seed alone, on a fresh page.
- Each layer drawn alone: the falling weather, the water, the sky, the glass.
- The place, size and age of every slot read out as numbers at any t.
- The height of the water read out at any point and t.
- A list of events with start beat and length for any schedule.

Reduced motion, for every object unless its block says more (M10): `hover` and `turn` stay; the ambient rank stays; the leading weather keeps falling at half its count; no event that flashes, jumps or gusts fires; slow events (`drip`, `twinkle`, `glint` at half rate) stay. Planner's ruling, Dec 4, 2026: falling weather counts as slow ambient motion under M10, because M1 and M11 say it never stops. Fallback: if a tester on reduced motion finds the rain too busy, its count drops to a quarter.

iPhone. The iPhone scene is its own lighter scene. Starting number: slot counts × 0.5 with drop and flake sizes unchanged, the same speeds, the same events, the same loop. UNKNOWN: the count the iPhone can hold at its frame rate floor; measured in Phase 2 on the blockout; if × 0.5 does not hold, the count drops in steps of 0.1 down to × 0.3 and the mist veil thickens to keep the rain reading as dense.

### 2.2 The water

What it is. Planner's ruling, Dec 4, 2026: the water at rest follows a water look Brandon approved in an earlier build (`kit/03-METHOD.md`, What has been measured before, cyberpunk-car-perplexity): a dark still sheet that mirrors light as long columns broken by drop rings. It reaches the horizon. Near the sculpture it is seen at hand scale.

At rest (wind under 4 mph). The water is never a flat mirror.

- Leading: the mirror image of the sculpture and of the sky's lights, drawn out into long columns that waver.
- Supporting: a low swell of three wave trains crossing at different angles, and drifting patches of fine wind ripple (cat's paws: darker, rougher patches that slide with the wind).
- Ambient: the bright patch of light the glass throws on the water (the caustic) sways with `hover`; glints come and go along the columns.
- Feel: a sheet of dark glass that breathes.

Waves follow the wind (M7). The state comes from the wind speed on the screen. The words in the second column are STATED, https://www.weather.gov/mfl/beaufort . The sizes are starting numbers for a hand-scale sea; the water is treated as a small sheltered sea so no crest reaches the sculpture.

| Wind at 10 m | Sea, in the Beaufort words | Longest wave | Height, trough to crest | White crests | Spray |
|---|---|---|---|---|---|
| 0 to 3 mph | "Sea like a mirror" to "Ripples with the appearance of scales" | 0.30 m | up to 2 mm | none | none |
| 4 to 12 mph | "Small wavelets" to "Large wavelets. Crests begin to break" | 0.40 m | 5 to 10 mm | none below 8 mph, then a few glassy ones | none |
| 13 to 24 mph | "fairly frequent white horses" to "many white horses" | 0.60 m | 20 to 35 mm | up to 5% of crests | a little off the tallest |
| 25 to 38 mph | "white foam crests are more extensive", foam "blown in streaks" | 0.90 m | 50 to 70 mm | about 15% | off most white crests, with the wind |
| 39 mph and over | "edges of crests begin to break into spindrift", "Dense streaks of foam" | 1.20 m | 80 to 100 mm | about 30% | spindrift (spray torn from crests) and long foam streaks |

- Speed is physical. STATED: in deep water a wave's speed is the square root of (g × wavelength ÷ 2π), with g = 9.8 m/s², and wave groups travel at half that speed, https://en.wikipedia.org/wiki/Wind_wave . So a 0.3 m wave runs at 0.68 m/s with a period of 0.44 s, and a 1.2 m wave at 1.37 m/s with a period of 0.88 s (MEASURED by working the formula, with surface tension added for waves under 0.1 m). On screen these are multiplied by S.
- Each train's period is the loop's physical length ÷ a whole number, and the whole numbers of the trains share no common factor, so the pattern closes at the loop and not sooner.
- At least five trains, spread 20° to 35° either side of the wind. Short ripples ride on long waves. Crests are sharper than troughs. Heights swell and fade in groups. One train alone, or smooth equal waves, is the named fault "sine-wave ripples".
- STATED: a wave breaks when its height passes about 0.17 of its length, https://en.wikipedia.org/wiki/Wind_wave . A crest turns white only where the summed water is that steep. Foam is born at the crest, slides down the back, stretches along the wind and fades within 2 to 4 s (starting number).
- Waves run with the wind. The wind's across-screen part is −speed × sin(wind-from direction − camera heading), positive to screen right. The camera's compass heading on Now is given by The camera (section 12). For the wind kinds it is the direction the wind comes from + 90°, so the across-screen part is the whole wind, to screen right.
- Test: with the wind set to 2, 10, 20, 30 and 45 mph, the measured wave height near the sculpture falls in the row's range, and white crests cover the row's share within a factor of 2.

Rain on the water. Rain, drop sizes and rings come from one physical model at the shown rate (a lesson carried in from earlier builds).

- STATED: the count of drops by size follows N(D) = 8000 × exp(−Λ × D) per m³ per mm, with Λ = 4.1 × R^−0.21 per mm and R the rain rate in mm/h (the Marshall-Palmer law), https://en.wikipedia.org/wiki/Raindrop_size_distribution .
- STATED: a drop of diameter D mm falls through still air at 9.65 − 10.3 × exp(−0.6 × D) m/s, https://journals.ametsoc.org/view/journals/atot/37/2/jtech-d-18-0026.1.xml . That gives 2.0 m/s at 0.5 mm, 4.0 at 1 mm, 6.5 at 2 mm, 8.0 at 3 mm, 9.1 at 5 mm.
- STATED: rain is light under 2.5 mm/h, moderate from 2.5 to 7.6, heavy over 7.6 and violent over 50, https://en.wikipedia.org/wiki/Rain .
- The sculpture's rain is born at the beads on its underside (2.4), not in the sky. A drop lets go from rest and falls under gravity (9.81 m/s²) from its bead's own height, 0.23 m at the lowest point: 0.22 s real, 0.43 s at S 0.5. It meets the water at about 2.1 m/s. It never reaches the speeds in the line above; those speeds are used for the lean (2.3) and the count.
- Count. MEASURED by adding up the two laws above over sizes from 0.5 to 8 mm: the table's second column. The third column is the second × the area × the gain below × the fall of 0.217 s; the fourth is the second × the area × the gain × 0.5. The area under the cloud is 0.066 m² (an oval 0.42 m by 0.20 m). Planner's ruling, Dec 4, 2026: the count is the physical count × a density gain of 3, a starting number. Reason: the Rain picture shows about 120 drops in the air and about 11 crowns at once (MEASURED by a rough count), which is three times what sky rain of that weight would put over so small an area; a glass cloud gathers its rain. Sizes and the steps between rates stay physical. Fallback: gain 1 with the mist veil carrying the density.
- Drops under 0.5 mm are not drawn one by one. They are the mist veil: a soft grey depth-layered haze under the cloud that drifts with the wind and thickens with the rate.

| Rate R, mm/h (in/h) | Drops of 0.5 mm and over, per m² per s | In the air at once under the cloud | Born per second on screen at S 0.5 | Share that raise a crown (1.2 mm and over) | Share that raise a tall crown and a jet (2 mm and over) | Ring height, rms | Ring slope, rms |
|---|---|---|---|---|---|---|---|
| 1.3 (0.05) | 900 | 39 | 89 | 12% | 0.7% | 0.19 mm | 0.03 |
| 1.5 (0.06) | 990 | 43 | 98 | 12% | 0.8% | 0.20 mm | 0.04 |
| 2.5 (0.10) | 1380 | 59 | 137 | 16% | 1.4% | 0.26 mm | 0.05 |
| 7.6 (0.30) | 2680 | 115 | 265 | 25% | 3.7% | 0.46 mm | 0.08 |
| 15 (0.59) | 3870 | 166 | 383 | 31% | 6.2% | 0.64 mm | 0.12 |
| 25 (0.98) | 5040 | 216 | 499 | 36% | 8.5% | 0.83 mm | 0.15 |
| 50 (1.97) | 7070 | 303 | 700 | 43% | 12.5% | 1.17 mm | 0.21 |

- Ring height and slope. STATED: on rain-roughened water the rings' rms height is 0.166 × √R mm, their mean square slope is 0.0334 × height², and their energy sits near 6 waves per second, https://escholarship.org/content/qt2nm3p62k/qt2nm3p62k.pdf . The last two columns are that law worked for each rate. They are the target inside the area under the cloud; outside it the rings thin out with distance.
- The rate comes from `kit/spec/DATA.md` 4.4 (the map's rain field at the place, else the word: light 0.05, moderate 0.20, heavy 0.60 inches per hour, which are 1.3, 5.1 and 15.2 mm per hour). In Showcase mode each kind's set pins the rate this file shows that kind at. In between table rows, values are found by straight-line steps between rows.
- Test: at each rate in the table, the count of slots in the air and the rms slope of the water under the cloud are within 20% of the row.

The rate each kind is shown at.

| Kind | Rate shown, mm per hour |
|---|---|
| `rainbow` | 1.5 |
| `showers` | 2.5 to 5, with bursts to 10 |
| `ice` | 2.5 |
| `rain` | 7.5 |
| `thunderstorm` | 15 |
| `tornado` | 15, over a third of the area under the cloud |
| `heavy_rain` | 25 |
| `hurricane` | 50 |

Planner's ruling, Dec 4, 2026. `rain` is 7.5, the nearest step to the 7.6 that ends "moderate", because a kind's set stores its rate in steps of 0.5 mm per hour (`kit/spec/DATA.md` 4.4). `ice` is a light fall, as its picture shows sparse drips. `tornado` has the rate of `thunderstorm` and carries it under one edge only (3.19). Fallback: none needed; these are the rates the sets pin.

On screen. The camera (section 12) gives how many CSS px a millimetre is on each layout of Now, and the floor on what is drawn: nothing is drawn thinner than 1 CSS px.

What one drop does at the water. Real lengths first, then on screen at S 0.5.

- STATED: a drop meeting a pool throws up a crown and digs a cavity; the cavity closes and a jet rises: a jet "begins to rise" at 45 ms and "reaches a maximum height at 75 ms", https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=911500 ; the whole rise and fall of the jet takes "typically less than 100 ms" and jets reach "a few centimeter", https://pure.tudelft.nl/ws/files/89283364/PhysRevFluids.6.034801.pdf .
- STATED: rings on water cannot travel slower than 0.23 m/s, which is the speed of a 1.7 cm wave, and a dropped droplet's rings spread outside a growing circle of water at rest, https://en.wikipedia.org/wiki/Capillary_wave .

| Drop | 0 to 20 ms real (0 to 0.04 s shown) | 20 to 110 ms real (0.04 to 0.22 s shown) | Rings |
|---|---|---|---|
| 0.5 to 1.2 mm | a dimple and a bright point | the dimple fills; no crown | 3 crests, seen out to 5 cm, gone in 1 s real |
| 1.2 to 2 mm | a low crown 6 to 15 mm wide, 3 to 6 mm tall | it falls back; a short stalk 3 to 6 mm rises and sinks | 4 crests, seen out to 20 cm, gone in 2 s real |
| 2 mm and over | a tall crown 20 to 35 mm wide, 8 to 15 mm tall, with 6 to 10 points that each throw a droplet | the cavity closes; a jet rises 10 to 30 mm, sheds one droplet from its tip on half of them, and falls; the droplets make dimples of their own | 5 or 6 crests, seen out to 0.5 m or more, gone in 3 to 4 s real |

- A ring is a packet, not one circle: the crests are unequal, 1 to 2.5 cm apart, tightest at the leading edge, with a calm disc growing inside. The front runs at 0.23 to 0.30 m/s real, 0.115 to 0.15 m/s shown at S 0.5. Height falls with the square root of the radius. Rings pass through each other and add.
- On about 1 impact in 8 a bead or a bubble is left floating for 0.3 to 1.5 s real, then winks out (starting numbers; the Rain picture shows them).
- Crown sizes and the jet height are starting numbers inside the stated ranges; the crown sizes match the Rain picture.
- Test: every drop of 0.5 mm and over that reaches the water starts a ring packet at its landing point in the same frame or the next; every drop of 1.2 mm and over starts a crown. No ring is a set of equal, evenly spaced circles.

Loop. Swell and waves are cycles. Rings, crowns, foam and floating beads are slots. Event: `ring` (one tall crown and its packet at a named spot; fires with the `drip` of 2.4, or on the film's cue).

Scales. Medium (the water round a platform, an hour sculpture, a pillar or a dome): two wave trains, rings as one soft packet per drop group, no crowns. Small: no water.

Reduced motion. Swell at half height; rings stay; crowns become low dimples; no spray.

### 2.3 The sky and the light

One sky and one light feed every sculpture and the water. The sun and the moon stand where they truly are for the place and the instant (M7); `kit/spec/DATA.md` gives the place and the instant.

| Thing | Moves in world time | Moves in motion time (loops) |
|---|---|---|
| Sun, moon | STATED: the sky turns about the pole at 15° per hour × the cosine of the object's declination, https://en.wikipedia.org/wiki/Diurnal_motion . STATED: sun and moon are each about 0.5° wide, https://en.wikipedia.org/wiki/Angular_diameter . So each crosses its own width in about 2 minutes | Glow round the disc breathes ±3% (cycle, 1 per loop) |
| Stars, Milky Way | Turn with the sky at the same rate | Each star twinkles (below) |
| Sky cloud | Drifts with the wind aloft; cover follows the cloud cover number | Billows: edges and inner shading change by a stream that returns each loop; no drift |
| Haze, distant veil | Thickens and thins with visibility | Slides slowly sideways in two depth layers (stream) |
| Light on the world | Colour and height of the light follow the sun or moon | Changes only with events: `sunbreak`, `lightning.glow`, `lightning.strike`, `flare` |

- The real sky is too slow to see inside one loop. So in the sky M1 is met by billow, twinkle, the glitter on the water and the slow slide of haze, and by nothing faster. Test: the sky region alone changes measurably in any 2 seconds, and its mean brightness changes by less than 2% outside events.
- Twinkle. STATED: stars twinkle because their light passes through moving layers of air; it is "much more pronounced near the horizon"; the moon and planets show a disc, so their light evens out and they twinkle far less, https://en.wikipedia.org/wiki/Twinkling . Starting numbers: each star's brightness swings ±10% overhead, rising to ±35% within 15° of the horizon, 8 to 16 swings per loop, each star on its own seed. The moon never twinkles.
- Glitter. Light from the sun, the moon or a sculpture's own bright core lies on the water as a path of separate glints, not a painted stripe. In the clear kinds the heading (section 12) puts the real sun or moon behind the camera, so the path seen on Now lies under the glass sun or moon and is its light (2.4). Each glint lives 0.1 to 0.4 s real. The path widens as the water roughens (its half-width in degrees is about the waves' steepest slope in degrees). Starting number: 200 to 600 glints alive at once on desktop.
- Wind near the water. STATED: wind grows with height as the logarithm of height ÷ roughness length, and the roughness length of open sea is 0.0002 m, https://en.wikipedia.org/wiki/Roughness_length . So the wind at the sculpture (0.3 m up) is 0.68 × the reported wind (reported at 10 m; MEASURED by working the formula).
- Lean of rain. A falling drop is pushed sideways at g × ((wind at the sculpture − the drop's own sideways speed) ÷ the drop's terminal speed)². Small drops bend more than big ones and every path curves. MEASURED by working this law over the fall of 0.23 m: at 9 mph a 1.2 mm drop leans 16° and a 3 mm drop 6°; at 17 mph, 43° and 21°. Cap 60°. A drop travels sideways along the wind. On screen the tangent of its lean is the tangent above × the across-screen share of the wind (2.2): 1 in the wind kinds, 0.88 in `rainbow` at the moment. The rest shows as drops drifting away from or toward the camera. Test: mean lean on screen at 0, 9 and 17 mph matches the law within 5°, and drops of different sizes lean differently.
- Rainbow. STATED: a rainbow is a circle at an angle of 40 to 42° round the point opposite the sun, red on the outside, and is not seen when the sun is higher than 42°, https://en.wikipedia.org/wiki/Rainbow . That is what a real bow is: fixed in the sky, moving only as the sun moves. At the moment the true bow stands behind the camera (its centre is at azimuth 114°; the camera looks toward 332°), so the app's sky draws no bow on Now. The one sky bow the project draws is over the street in the film (`kit/spec/FILM.md`). The bow on Now is the sculpture's own (3.6). A rainbow on the sun's side of the sky stays a named fault for the street bow.
- Changing world time is a move of section 9. The world time shown never moves faster than 4 hours per beat (9.5). It is a starting number; if it still reads as flicker on the look sample, it is halved. A change of hour on the same date at the same place (dragging the hours, the review menu, a film cue) draws the sun's or the moon's true travel at up to that rate; as a move of its own it is at least 1 bar long. A change of date or of place (a kind set, place to place) crosses the sky over within the move's own length and draws no travel. Reason: a lesson carried in, never change the time of day faster than the eye can read.

Event `sunbreak` (day kinds with cloud): the direct light on the sculpture and water rises 15% over 2 beats, holds 2 beats, eases back over 4 beats. Natural rate 2 per schedule. The film can cue it. Reduced motion: stays, at half strength.

Scales. Medium and small objects take the same light but no sky events of their own.

### 2.4 The glass itself

Glass is rigid. It never stretches, swells, breathes or fades in place. It moves only as a whole.

| Motion | Large size | Loop |
|---|---|---|
| `hover` | The whole sculpture rises and sinks ±1% of its height | 1 cycle per loop, smooth ease at both ends, phase seeded per object |
| `turn` | The whole sculpture turns ±2° about its upright axis | 1 cycle per loop, a quarter loop behind `hover` |

Both are starting numbers. Where a showcase has two or more glass pieces (a cloud and a sun, a moon and stars, a thermometer), each piece has its own phase, so the gaps between them open and close a little. Section 4 gives the share medium and small sizes keep.

What must be seen to move because the glass moves:

- The world behind, bent. The horizon, the sky and the water seen through the glass are bent and magnified by it. As the sculpture turns, that bent picture slides inside the glass, against the turn. Test: with the sculpture hidden and then shown, the picture inside a lobe's outline differs by a shift of at least 2 CSS px at large size, and over one `turn` that bent picture moves by at least 2 CSS px (on desktop the horizon is below the sculpture, so the test reads whatever is truly behind the lobe). A lobe that shows the background unbent, or as flat grey or white, is a named fault (glass with no bend or thickness; glass as a grey or white dome).
- Highlights. Bright lines and points of reflected light run along rims and lobes as the sculpture turns. They slide; they do not blink.
- Edges. The thin colour fringe at thick edges shifts with `turn`.
- The mirror image in the water rises and sinks with `hover` and is broken by rings (2.2).
- The caustic on the water sways with `hover`.

What moves inside the glass:

- Vapour (the cloud stuff inside the hollow clouds): a stream that rolls slowly, rising in the middle and sinking along the walls, at 10 to 20 mm/s (starting number). It never leaves the glass, never shows a hard edge, and returns at p = 1. Its amount follows the data (cloud cover, rain rate).
- Swirl cores (suns, the tornado, the aurora moon): the bright pattern moves along the swirl's arms by a whole number of arm spacings per loop, faster near the centre.
- Seed bubbles and flecks cast in the glass are fixed in it. They only glint as the sculpture turns.
- Liquid in a thermometer: set by the temperature (`mercury.set`, blocks 3.17 and 3.18).

What moves on the glass:

- Beads. Water gathers as beads on the underside and lower sides in rain, fog and ice. A bead swells, sags and lets go; the place refills. A bead on a side wall rests 0.5 to 3 s, then slides 5 to 30 mm at 20 to 80 mm/s, swallowing smaller beads in its way and leaving a few tiny ones behind (starting numbers). It leaves no line. A track drawn ahead of a bead, or a tail like a scratch behind it, is a fault named in earlier builds. Each run is a slot.
- Event `drip`: one large bead swells over 1 beat, lets go, falls and makes a tall crown and a `ring`. Natural rate is in each block. The film can cue it.
- Event `glint`: a small star of light on a rim or bubble, rising over 0.25 beat and fading over 0.5 beat, less than 1% of the frame. Natural rate is in each block. The film can cue it.
- Frost, rime, snow caps, glaze ice and icicles are rigid once made. They grow only when the sculpture arrives, in event `frost.grow` (block 3.9), and afterwards only sparkle and carry moving water. Ice is clear, with highlights that move; ice as opaque white is a named fault.

Light inside the glass (a lightning glow, a sun core) lights the vapour, the inner walls and the water below. It never whitens the whole frame (M10).

Test for this section: with the weather layer switched off, the glass region still changes in any 2 seconds (M1), and the outline of each glass piece, once `hover` and `turn` are undone, is the same in every frame. The one named exception: inside a move between layouts the plates of 2.5, each with its icon, ease to the new layout's size as one whole (section 12).

Reduced motion. `hover` and `turn` stay at the same slow rate; vapour and swirls at half speed; beads stay.

### 2.5 The platforms

Object. Seven round, thick, clear glass plates floating in a row at the water, in front of the sculpture, each with a small weather icon hovering above it and a mirror image beneath. The row is on all three layouts of Now. This section is the plate as an object; the row and what it shows are section 7; the icon above each plate is section 4.

- Size. MEASURED (planner, by eye on a pixel grid laid over the three Now pictures in `references/approved/screens/`: `desktop/Weather App - Desktop 01 Now - 2816x1584.png`, `ipad/Weather App - iPad 01 Now - 2388x1668.png`, `iphone/Weather App - iPhone 01 Now - 1179x2556.png`): the plates are 132, 112 and 49 CSS px wide at a pitch of 165, 137 and 54 CSS px on desktop, iPad and iPhone, on the rows 643, 715 and 698. In the world a plate is 0.086, 0.062 and 0.056 m wide, at a pitch of 0.107, 0.076 and 0.061 m, and the row lies 0.68, 0.80 and 1.01 m from the camera, on desktop, iPad and iPhone (starting numbers, solved in The camera, 12.3). The plates lie on the water, so the pictures fix a different real width on each layout. They are the one named exception to rigid glass, and 12.3 says how a plate goes from one size to the next.
- Feel: seven coasters of clear glass riding a quiet sea, each answering the same swell a moment after its neighbour.
- Leading: none. A plate never leads (M9); the showcase is the hero.
- Supporting: each plate rides the swell. It rises and sinks ±1.5% of its width and tips ±0.8°, 1 cycle per loop, each plate one seventh of a loop behind the plate on its upwind side, so the swell is seen to pass along the row.
- Ambient: the bright line where the water climbs the rim rises and falls with the plate; the light gathered under the plate sways; the icon's mirror image in the plate's top face and the plate's own image in the water waver; a faint packet of 2 crests leaves the rim once per loop at a third of the height of a rain ring.
- Numbers: all starting numbers. In rough water the rise grows with the sea state of 2.2 up to ±4% of the plate's width and ±2°, and no further; a plate never ships water over its top.
- Data: wind speed sets the sea state; the wind's across-screen part (2.2) sets which end of the row the swell comes from. In the wind kinds that is the left end.
- Loop: all cycles; the rim packet is a slot.
- Events: `ring` (a packet of 2 crests leaves the rim; fired by the icon's own weather when its drops land, section 4, or by the film). `pulse` on the chosen plate belongs to section 7.
- Scales: this is a medium object. It has no small form.
- Reduced motion: rise and tip at half size; no rim packets.
- Checks: no two plates move in step; a plate's outline never changes shape; the water line on the rim moves; the weather of the showcase never lands on a plate (the row stands nearer the camera than the area under the sculpture).

## 3. The 25 showcases

### 3.0 What every block shares

- Where seen. Each showcase is the Now screen in that weather, at three sizes. On desktop (Desktop 01 Now) the sculpture floats over open water with the platform row of 2.5 in front of it and no ring. On iPad 01 Now and iPhone 01 Now the glass hour ring (section 7) stands upright in front of the sculpture, facing the camera; the sculpture is seen through its opening and its weather lands on the water beyond the ring. The platform row is in front on all three. The camera's place and heading are The camera (section 12). It is also the first object of the opening (section 9) and what the film zooms in on.
- Pictures. Each block names its picture by label; the file is `references/approved/showcases/Weather App - Showcase <Label> - 2816x1584.jpg` (`.png` for Fog, Dust, Windy, Clear Night, Clear Night Moon Down and Full Moon). The block adds motion to what the picture shows. It adds no object and changes no shape.
- Not repeated in the blocks: `hover` and `turn` (2.4), the water at the state the wind gives (2.2), the sky and light (2.3), beads and glints on glass (2.4), the reduced-motion rule and the iPhone count (2.1). A block's Ambient line lists only what is special to the kind.
- Arriving and leaving are `form`, `unform` and the change of kind in section 9. A block names only what follows the arrival.
- Events. The film can cue every event a block lists, on any bar and beat, and can hold the natural rate off (M6). "Per schedule" means per 8 bars. In every shot of a kind the film fires at least one event of that kind, on a beat or a hit of the music; which event stands on which beat is in `kit/spec/FILM.md` (Animations on the music) and `cut/cues.json`, never in this file (Planner's ruling, Dec 4, 2026; see the second quoted line of 1.1). So every kind has at least one event that reads at a glance in a close-up of about one bar and has a clear instant, a start or a peak, that can stand on a hit; an event that happens once on arrival (`frost.grow`, `mercury.set`, `funnel.touch`) can be cued at the start of a shot, with the object drawn as it is before the event.
- Scales. Each block ends with what the medium and small sizes keep. Section 4 is the authority for the icon; the line here says which motion of the large version it is.
- Side of the wind. The camera's heading (section 12) puts the wind from screen left in every wind kind, as the pictures of `blizzard`, `dust` and `windy` show it; no sculpture is ever mirrored. With the wind under 3 mph the kind uses the clear rule and nothing leans.
- Checks every block carries without saying so: M1 on the sculpture, the weather, the water and the sky, each alone; the loop closes (2.1); no slot's draws change with time.

### 3.1 `sunny`

- Object: picture Sunny. S = 1. A glass orb with 12 glass spike rays and a gold swirling core with seed bubbles, over a rippled blue sea with a gold glitter path; cumulus on the horizon.
- Feel: a warm lamp that is alive; steady and generous.
- Leading: the gold core. Its bright pattern flows along the swirl's arms, one arm spacing per loop at the rim and two near the centre.
- Supporting: the ring of 12 rays turns as one rigid piece about the orb's centre, one ray spacing (30°) per loop; light runs out along each ray as it passes the upper right. The glitter path on the water flickers (2.3).
- Ambient: the core's glow breathes ±4%, 1 cycle per loop; seed bubbles glint as the orb turns; horizon cloud billows.
- Numbers: no falling weather. Flow speeds, the 30° and the ±4% are starting numbers.
- Data: cloud cover sets how much horizon cloud; wind sets the sea state and so the width of the glitter path; world time sets the colour and height of the light.
- Loop: core and rays are cycles; glints of the glitter path are slots.
- Events: `flare`, the rays brighten in turn round the orb over 2 beats and fade over 2 beats, 4 per schedule on the first beat of every other bar. `glint`, 8 per schedule.
- Scales: medium keeps the core's flow and the rays' turn. Small keeps the rays turning one ray spacing per loop.
- Reduced motion: core at half speed; rays keep turning; no `flare`.
- Checks: no ray bends or changes length; the core is never the same in two frames 1 s apart; the glitter is separate glints.

### 3.2 `partly_cloudy`

- Object: picture Partly Cloudy. S = 1. A hollow glass cloud with white vapour inside; behind its upper right, an amber sun orb with 8 stubby rays; blue sea with glitter.
- Feel: fair weather; sun and cloud drifting past each other without ever parting.
- Leading: the vapour in the cloud rolls slowly (2.4), lit warm on the glass sun's side.
- Supporting: cloud and sun `hover` a quarter loop apart, so the sun's light slides across the vapour and the cloud's rim; the sun's core flows as in 3.1 at half the speed, and its ray ring turns one ray spacing (45°) per loop.
- Ambient: sky cumulus billows; glitter.
- Numbers: vapour 10 to 20 mm/s; starting numbers.
- Data: cloud cover sets how full of vapour the cloud is, from 40% full at scattered cloud to 80% at broken; wind sets the sea and the roll speed (× 1 at calm to × 2 at 25 mph).
- Loop: vapour is a stream; the rest are cycles.
- Events: `sunbreak` (2.3), 2 per schedule. `glint`, 6 per schedule.
- Scales: medium keeps the vapour's roll and the sun's slow turn. Small keeps the light sliding inside the cloud.
- Reduced motion: as 2.1; `sunbreak` at half strength.
- Checks: the vapour never crosses the glass wall; the sun seen through the cloud's glass is bent and shifts with `turn`.

### 3.3 `cloudy`

- Object: picture Cloudy. S = 1. Two glass clouds, the front one with pale vapour and the back one with dark slate vapour, under an overcast sky over calm steel water.
- Feel: a grey, settled day; heavy but not threatening. After `haze`, the quietest kind.
- Leading: the two clouds `hover` half a loop apart, the back one at 0.7 of the front one's rise, so the gap between them opens and closes and the dark vapour slides behind the front glass.
- Supporting: vapour rolls in both, the back one at half the speed of the front one.
- Ambient: the overcast billows; the columns of reflected light on the water waver.
- Numbers: starting numbers; nothing here has a real speed to cite.
- Data: cloud cover sets the darkness of the overcast and how full both clouds are; wind sets the roll speed and the sea.
- Loop: cycles and streams only.
- Events: `glint` on the front cloud's rim, 4 per schedule. `pulse`, a new event (Planner's ruling, Dec 4, 2026): a thinner patch of the overcast passes over and the pale vapour of the front cloud lights from within, 20% brighter over 1 beat, held 1 beat, easing back over 2 beats, and the columns of light on the water brighten with it; 4 beats in all, 2 per schedule, starting numbers. Reason: the kind had no event that reads at a glance and can stand on a beat of the music (3.0). Fallback: none needed.
- Scales: medium keeps both rolls. Small keeps the light sliding inside the front cloud.
- Reduced motion: as 2.1.
- Checks: the back cloud seen through the front one is bent, not a flat copy; with so little happening, M1 must still pass on each cloud alone.

### 3.4 `rain`

- Object: picture Rain. S = 0.5. A glass cloud with grey vapour, beads on its underside, rain falling to calm grey water, crowns, rings and floating beads; overcast.
- Feel: steady, soft, endless rain seen in slow motion; every drop finishes its story on the water.
- Leading: drops let go of the beads, fall faster as they go, and land (2.2).
- Supporting: crowns, jets and ring packets where they land; beads swelling and running on the glass; the mist veil drifting under the cloud.
- Ambient: grey vapour rolls, darker and slower at the bottom; the overcast billows.
- Numbers: rate 7.5 mm/h in Showcase mode, a straight-line step under the 7.6 row of the table in 2.2: 114 drops in the air, 262 born per second on screen, 25% raise a crown. Fall from the lowest point 0.43 s shown (2.2). A drop is drawn as a bright bead with a streak as long as it travels while the shutter is open, which is one frame of the film, 1/60 s shown (`film.shutterDegrees` at `film.fps`): almost round at the top, about 18 mm long at the water. Drops are born over the whole area under the cloud, front to back, so near drops are larger and sharper than far ones.
- Data: rain rate sets the count, the sizes, the crown share and the ring height (table in 2.2); wind speed and direction set the lean (2.3) and the sea.
- Loop: drops, crowns, rings and bead runs are slots; vapour and veil are streams.
- Events: `drip` (2.4), 8 per schedule. `crown` and `ring`, a tall crown at a named spot, cue only.
- Scales: medium keeps falling drops and one soft ring packet per group of drops. Small keeps drops falling, no rings.
- Reduced motion: half the count; crowns become dimples; rings stay.
- Checks: drops differ in size, speed, depth and lean (not uniform parallel streaks at one depth); the rain is not a flat overlay (on iPad and iPhone it is seen through the ring's opening, a drop that crosses the ring's band on screen is behind the glass, and every drop is in front of the far water); every landing has a ring and the larger ones a crown; rings are packets, not sine ripples.

### 3.5 `showers`

- Object: picture Showers. S = 0.5. The cloud and sun of 3.2, raining; drops lit gold; choppy blue sea with glitter.
- Feel: a passing shower in sunshine; the rain comes and goes in waves and the sun keeps catching it.
- Leading: rain as in 3.4, but its rate swells and thins once per loop.
- Supporting: each drop is a small lens; between the camera and the glass sun's side it flashes gold for a moment as it falls. The sun slides across the cloud as in 3.2.
- Ambient: glitter and chop; white vapour rolling.
- Numbers: the rate moves between 2.5 and 5 mm/h over the loop (1 cycle) and reaches 10 mm/h in a `burst`; rows of the table in 2.2. Lean in Showcase mode: wind 9 mph, all of it across the screen by the heading (3.0), about 16° for a 1.2 mm drop (2.3); the picture shows about 15° (MEASURED on the picture by eye).
- Data: rain rate sets the middle of the swing (the swing is ± a third of it); wind sets lean and sea; cloud cover sets the vapour.
- Loop: the rate's swing is a cycle that shapes how many slots are born at each phase.
- Events: `burst`, the rate rises to 10 mm/h over 2 beats, holds 4 beats, falls over 4 beats, 2 per schedule. `sunbreak`, 2 per schedule, never inside a `burst`. `drip`, 4 per schedule.
- Scales: medium keeps falling drops with the swing. Small keeps drops falling.
- Reduced motion: no swing and no `burst`; steady rain at half the count.
- Checks: as 3.4; and the count of drops in the air at the thin and thick ends of the loop differs by at least 1.5 times.

### 3.6 `rainbow` (the look sample)

- Object: picture Rain With a Rainbow. S = 0.5. The Now screen at the film's moment: Denver, Thursday June 18, 2026, 7:42 PM MDT, light rain with sun. A glass cloud in the low sun of evening, 48 minutes before sunset, with warm rim light on its left, teardrops and threads of rain, splashes and their reflections; a rainbow rising from the sea behind the cloud, with its reflection; pink and violet sky.
- Feel: the last light after rain; quiet, golden, a little unreal. This clip is the first motion Brandon sees and it sets the tempo for all the others (M8).
- Leading: light rain as in 3.4, every drop rim-lit warm from the sun's side.
- Supporting: the rainbow. It is the sculpture's own (2.3). It does not slide or change size (the one exception is a move between layouts, Numbers); it moves only with the sculpture's `hover`, as one rigid whole with its rain. Its brightness shimmers ±8% as denser and thinner rain passes in front of it (1 cycle per loop, starting number), and its image in the water is broken by the rings. It arrives by `bow.shoot` (Events) and in no other way, and it leaves by thinning away from its end.
- Ambient: the warm rim on the glass slides with `turn`; the evening cloud billows; the mist veil glows where the sun strikes it.
- Numbers: rate 1.5 mm/h: 43 drops in the air, 98 born per second on screen, 12% raise a crown. Wind W 9 mph, gusts 17: 2.7 m/s at the sculpture. Lean on screen at the moment: the wind is from 270° and the heading is 332° (section 12), so the across-screen part is 0.88 of the wind, to screen right, and the lean seen is 15° for a 1.2 mm drop and 6° for a 3 mm drop (2.3). Sun 7.5° up at azimuth 294°, just outside the left edge of the frame. The bow is an upright circle facing the camera, centred under the sculpture's centre, on an upright plane at the back of the sculpture's rain, just behind the glass (0.15 m behind the sculpture's centre). Its centre stands at `lift` − radius × tan(the sun's altitude) ÷ tan(42°) against the resting water, so the bow stands taller as the sun sinks and is gone as the sun nears 42°. It has two sizes, by whether the layout has the hour ring. Without the ring (desktop, and the close-up): radius 0.36 m (0.60 × the sculpture's width), `lift` 0, so the centre is 0.053 m under the water at the moment; the limb on the side away from the sun runs down to the water and has its image in the water. With the ring (iPad and iPhone): radius 0.26 m (0.43 × the width), `lift` 0.12 m, so the centre is 0.082 m over the water at the moment; the limb ends level with its own centre, or at the water where that is higher, fades out over its last fifth, stays inside the ring's opening and has no image in the water. The band is 0.18 × the radius wide, red outside. No second bow. As seen at the moment, centre and radius in CSS px: desktop 672, 593 and 242; iPad 596, 496 and 118; iPhone 196, 542 and 79. MEASURED (planner, Dec 4, 2026, 7:00 PM MT, the desktop circle again at 7:22 PM MT through the re-measured desktop camera): circles fitted to the band's green and blue-green pixels on the three Now pictures through the cameras of section 12 lie within about 3 CSS px of the band; the arc seen is short, so the pictures fix where the limb runs better than they fix the radius. In a move that crosses between a layout with the ring and one without, the bow eases from one size to the other; it is light, not glass. These are starting numbers, except the order of the colours. The true bow of the real sky (centre at azimuth 114°, 7.5° below the horizon) is the bow of `kit/spec/DATA.md` 4.5; it is not drawn here.
- Data: rain rate, wind and gusts as 3.4; the bow shows whenever the kind is `rainbow` (`kit/spec/DATA.md` 4.5, rule 3). Its limb is on the side away from the sun: at the right when the sun is left of the heading. The sun's altitude sets the height of the bow's centre (Numbers).
- Loop: as 3.4; the shimmer is a cycle. `bow.shoot` is no part of the loop: the unit's clip opens with it and is followed by one loop, and only the loop part must close.
- Events: `gust`, the wind rises from 9 to 17 mph over 1 beat, holds 2 beats, eases back over 3 beats; a 1.2 mm drop swings out to 40° on screen, the veil streams and a cat's paw crosses the water; 2 per schedule. `drip`, 6 per schedule. `sunbreak`, 1 per schedule. `bow.shoot`, how the bow arrives, every time it arrives. Planner's ruling, Dec 4, 2026. The bow's circle stands where Numbers puts it and never moves or changes size; `bow.shoot` only lights it along its length, so the rule that the bow never slides and never changes size stands. Before the launch there is no bow. On the launch beat a point of white-gold light kindles where the bow's circle passes behind the edge of the glass, on the side away from the sun, and the bow runs out of the cloud along its own circle, head first, to its end (desktop: the water; iPad and iPhone: its faded end inside the ring's opening). The run takes 1 beat, `settle`. The head is white-gold and about 1.5 times the band's width; the band opens into its colours within a quarter of the arc behind the head. On the next beat it lands. Desktop: the head meets the water, a `ring` spreads from the foot, and the bow's image in the water lights from the foot back toward the cloud over half a beat. iPad and iPhone: the head dies out over the bow's last fifth; no ring, no image. At the landing the bow is 25% over its resting brightness; it eases to rest over 1 beat, `swell`, and then the shimmer of Supporting takes over. So three beats in a row carry it: it launches on one, lands on the next and is at rest on the third, 2 beats after the launch. All M10 limits hold: the head is a light in the rain, never a flash of the frame (the frame's mean brightness rises by no more than 10%). When it fires: it is part of the move that brings the kind, not an event of the schedule, so the rule of 9.2 that holds events off during a move does not stop it. In a move of 4 beats or more that ends on `rainbow` (the first-launch opening, kind to kind, place to place, hour to hour, a screen change into Now) the launch is 2 beats before the move's end, so the bow is at rest as the move ends. In a shorter move it launches on the move's last beat. Where both ends of a move are `rainbow` the bow stays and nothing fires. It has no natural schedule. The film's cue sheet can hold it off and fire it on any beat on which the kind is `rainbow` and the bow is not yet there (M6). In the portfolio loop (`kit/01-BRIEF.md`, The card) the last change lands back on `rainbow`, so the bow launches on beat 3 of that bar, lands on beat 4 and is at rest on the loop's frame 0. Leaving: with the kind. The bow thins away from its end back to the cloud over the first 2 beats of the move that takes the kind away, with no head. These are starting numbers. Reason: Brandon's second line in 1.1; and a bow that is drawn along a fixed circle keeps the truth rule of this block (it never slides) while giving the film an animation it can land on a hit. Fallback: if the head reads as a comet or a laser after three tries on the look sample, the bow lights along its arc with no head (the medium scale's version) and the log says so.
- Scales: medium keeps falling drops and a still bow. Small keeps drops falling. `bow.shoot`: at medium the bow lights along its arc in 1 beat with no head, no ring and no image; at small it fades up over 1 beat.
- Reduced motion: no `gust`; half the count; the bow steady. `bow.shoot` becomes a fade: the bow fades up over 2 beats where it stands, with no run and no head. The fade starts when the 1-beat fade of the move that brings the kind ends (9.2); on a first launch that is when the fade from the blue ends, so the bow is whole 3 beats after the launch.
- Checks: as 3.4; the bow is red outside; its limb is on the side of the sculpture away from the sun; on desktop its foot stands in the sculpture's rain area or within one radius of it, and on iPad and iPhone its limb ends inside the ring's opening; it never slides, never changes size outside a move between layouts, and never shows on the sun's side; the far sky holds no bow. On every frame of `bow.shoot` every lit pixel of the bow lies on the bow's fixed circle; the lit length only grows; the head never passes the bow's end; from the landing on, the bow is whole; on desktop a `ring` starts at the foot within one frame of the landing.

### 3.7 `heavy_rain`

- Object: picture Heavy Rain. S = 0.5. A cloud packed with dark vapour, its underside thick with hanging drops, dense rain, large crowns and overlapping rings under a dark sky.
- Feel: weight. A wall of water, loud even in silence, still falling in slow motion.
- Leading: dense rain: many large drops, tall crowns everywhere, the water under the cloud never at rest.
- Supporting: a low haze of spray 20 to 30 mm deep over the water, made of the crowns' own droplets; the mist veil thick enough to dim the far water; beads on the underside swelling and falling in quick turns.
- Ambient: dark vapour churning, twice the roll speed of 3.4; the dark sky billows.
- Numbers: the 25 mm/h row: 216 drops in the air, 499 born per second on screen, 36% raise a crown, 8.5% a tall crown and jet; ring height 0.83 mm rms. The fall is from rest as in 2.2: 0.22 s real, 0.43 s shown from the lowest point.
- Data: as 3.4. From 50 mm/h the 50 row applies.
- Loop: as 3.4.
- Events: `sheet`, a denser curtain (rate × 1.6) crosses the area under the cloud from back to front over 4 beats, 2 per schedule. `drip`, 8 per schedule.
- Scales: medium keeps dense falling drops and a rough patch of water. Small keeps drops falling, thicker than in `rain`.
- Reduced motion: half the count; no `sheet`; crowns become dimples.
- Checks: as 3.4; rings overlap and add; the spray haze is deeper where the crowns are densest, not a flat band.

### 3.8 `thunderstorm`

- Object: picture Thunderstorm. S = 0.5. Night: the test instant is June 18, 2026, 10:00 PM MDT. A storm cloud of glass with purple-white lightning inside it, one bolt to the water with spray at its foot and a column of reflected light, rain.
- Feel: power held inside glass. Long dark, then the cloud lights from within.
- Leading: `lightning.glow` and `lightning.strike`.
- Supporting: rain at the 15 mm/h row (166 in the air); during a stroke every drop in the air shows as a sharp bright dot, with no streak; the water flashes a long broken column under the bolt.
- Ambient: dark vapour churns; a faint purple light wanders inside the cloud at ±5% (1 cycle per loop), so the cloud is never dead between flashes.
- Numbers: STATED: a flash is typically 3 or 4 strokes, 40 to 50 ms apart; a stroke lasts 60 to 70 millionths of a second; the median flash lasts 0.52 s; the channel is blue-white, https://en.wikipedia.org/wiki/Lightning . STATED: there are "roughly 5 to 10 times as many cloud flashes as there are ground flashes", https://www.nssl.noaa.gov/education/svrwx101/lightning/faq/ . At S 0.5 strokes are 0.08 to 0.10 s apart. Planner's ruling, Dec 4, 2026, for M10: a flash is 2 or 3 strokes inside 0.35 s, 0.10 to 0.12 s apart, then no stroke for at least 2 beats; the light stays in the cloud, the bolt and its image in the water; the frame's mean brightness rises no more than 10% per stroke.
- Data: rain rate and wind as 3.4. No live number drives the flashes.
- Loop: rain and vapour as 3.4. Flashes are events only.
- Events: `lightning.glow`, the vapour lights from one seeded spot inside, 2 or 3 strokes at 100%, 70% and 45%, each rising in 1 frame and fading over 0.1 s, then an afterglow fading over 1 beat; 5 per schedule. `lightning.strike`, a glow first; on its first stroke the channel runs from the underside to the water over 2 frames, forked once or twice; later strokes relight the same channel; at its foot a crown 5 times the size of a tall crown and a `ring`; 1 per schedule. Both start on a beat.
- Scales: medium keeps the glow and the rain. Small keeps the glow swelling inside the cloud, no strike.
- Reduced motion: no stroke and no bolt. The inner light swells and fades over 2 beats, by less than 10% of full brightness.
- Checks: never more than 3 strokes in any second; no frame is white outside the cloud, the bolt and its image; the same schedule and seed give the same bolt shape every time; the bolt never stays lit longer than 0.15 s per stroke.

### 3.9 `snow`

- Object: picture Snow. S = 0.5. A glass cloud with a cap of snow and frost ferns on its lower lobes; large star-shaped flakes falling below it; pads of slush on blue twilight water. The test instant is January 15, 2026, 7:10 AM MST: the sun is about 2° under the horizon and a glow lies low at the left edge (`kit/spec/DATA.md` 10.10).
- Feel: hush. Each flake takes its time and none falls like another.
- Leading: the flakes. Each falls at its own steady speed, sways side to side, rocks and slowly spins, showing its six arms and then its edge.
- Supporting: landing. A flake settles on the water with one faint dimple and ring, lies 0.5 to 2 s real, turns glassy and sinks into the slush. The slush pads ride the swell and nudge each other.
- Ambient: the snow cap and frost sparkle; pale vapour rolls slowly inside.
- Numbers: STATED: unrimed star-shaped crystals of 1 to 4 mm fall at 0.3 to 0.6 m/s and clusters of flakes at 0.5 to 1.4 m/s, https://www.atmos.albany.edu/facstaff/rfovell/NWP/locatelli-hobbs-1974.pdf ; most snow falls at 1 to 4 mph and light flakes at about 1.5 mph (0.7 m/s), https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/snow . Here: 0.4 to 0.8 m/s real, 0.2 to 0.4 m/s shown; a fall of 0.23 m takes 0.6 to 1.2 s shown. Starting numbers: sway ±6 mm with a period of 0.6 to 1.2 s real; rock ±20°; spin 0.2 to 1 turn per second real; large flakes 8 to 15 mm, about 28 in the air (the picture shows about 25, MEASURED by a rough count), and twice as many small flakes of 2 to 4 mm behind them.
- Data: snow rate sets the count (15 large flakes in the air for light snow, 28 for moderate, 50 for heavy); wind leans the paths with tan(lean) = wind at the sculpture ÷ fall speed, capped at 60°.
- Loop: flakes and landings are slots; the pads are cycles.
- Events: `frost.grow`, in the bar after the sculpture arrives the ferns spread from the lobes' lower edges to the picture's extent and the cap settles; never again while it is on screen. `twinkle`, a point on the cap or a fern flashes for half a beat, 12 per schedule.
- Scales: medium keeps flakes falling with sway. Small keeps flakes falling with sway.
- Reduced motion: half the count, no spin; `twinkle` at half rate.
- Checks: no two flakes share speed, sway and spin; flakes stand at three depths or more; a flake never falls in a straight line; snow and frost are never flat white: they sparkle and shade as the sculpture turns.

### 3.10 `blizzard`

- Object: picture Blizzard. S = 0.5. A glass cloud plastered with snow on its windward side, snow streaming flat across the whole frame, a plume tearing off the lee side; whitecaps and spindrift on a dark sea.
- Feel: the cloud holding its place in a gale. Everything else is leaving, fast.
- Leading: the snow stream. It crosses the frame with the wind in veils: denser and thinner bands that pass every 2 to 4 beats.
- Supporting: the flow parts round the cloud and closes behind it; in the lee, snow curls back in a slow eddy; the plume tears off the lee side in rags; grains skitter off the edge of the plastered snow.
- Ambient: whitecaps break, spindrift flies off the crests, foam streaks stretch along the wind (the 39 mph row of 2.2).
- Numbers: STATED: a blizzard has winds of 35 mph or more and visibility of a quarter mile or less for three hours or more, https://en.wikipedia.org/wiki/Blizzard . At 35 mph the wind at the sculpture is 24 mph, 10.6 m/s (2.3); shown at S 0.5, 5.3 m/s. Flakes near the camera are streaks as long as they travel in 1/60 s shown, about 9 cm; far flakes cross the frame slowly because they are far. Starting numbers: paths scatter ±12° about the wind and drop 5° to 15°; speed varies ±30% from veil to veil; 6 depth layers from 1 m to 30 m.
- Data: wind speed sets the stream's speed and the sea; by the heading the windward side is screen left (3.0); snow rate and visibility set the density.
- Loop: flakes are slots; veils, eddy and plume are streams.
- Events: `gust`, speed × 1.4 and density × 1.5 for 3 beats, the cloud nearly lost to view, 3 per schedule. `lull`, speed × 0.6 for 4 beats, the cloud seen clear, 1 per schedule. `frost.grow` on arrival (3.9): the plaster builds on the windward side.
- Scales: medium keeps the stream past the cloud. Small keeps light running along the stream's lines.
- Reduced motion: half the count at half the speed; no `gust`; no spray.
- Checks: the streaks are not parallel and not at one depth; flakes pass both in front of and behind the cloud; the plaster sits on the side the wind comes from; the stream bends round the cloud and does not pass through it.

### 3.11 `ice`

- Object: picture Freezing Rain and Sleet. S = 0.5. A glass cloud under a clear glaze of ice, about 16 icicles on its underside with drips, sleet falling, a round plate of ice on the water carrying beads and pellets; blue twilight with a glow low at the left edge (the test instant of 3.9: January 15, 2026, 7:10 AM MST, the sun about 2° under the horizon).
- Feel: cold that glitters. Slow drips, small hard taps, everything sheathed and clear.
- Leading: the drips. A film of water runs down each icicle as moving lines of light; a bead swells at the tip and falls.
- Supporting: sleet pellets fall between the icicles, strike the ice plate and bounce 2 to 4 times, each bounce lower, then skitter, lie for 2 to 4 beats and melt into the wet glaze. A drip that lands on the plate makes no crown: it spreads into a small star 6 to 10 mm wide that dulls over 2 beats.
- Ambient: the ice plate rides the swell as one rigid piece (±1 mm, ±0.5°); its wet face shines and the water line round it moves; rain rings on the open water beyond it.
- Numbers: STATED: freezing rain freezes on contact into glaze ice, https://en.wikipedia.org/wiki/Freezing_rain ; sleet is "small, hard, translucent balls of ice" of 5 mm or less that "bounce when they hit a hard surface", https://en.wikipedia.org/wiki/Ice_pellets ; an icicle at its fastest lengthens by a little over 1 cm a minute, https://en.wikipedia.org/wiki/Icicle , which is too slow to see in a loop, so the icicles do not grow on screen. Rate shown: 2.5 mm/h, the 2.5 row of the table in 2.2, drips and pellets counted together. Starting numbers: film on the icicles 30 to 60 mm/s; a tip bead takes 1.5 to 4 s real to swell; pellets 1 to 4 mm, falling as rain does here (about 2.1 m/s at the plate), first bounce 30% of the fall.
- Data: the kind's code sets the mix: freezing rain alone gives drips and rain, sleet gives 70% pellets, a mix gives 40%; rain rate sets the count; temperature near 32° speeds the drips (× 1.5 from 30° to 32°).
- Loop: drips, pellets and stars are slots; the films are streams.
- Events: `drip`, the largest icicle sheds a big bead, 8 per schedule. `frost.grow` on arrival (3.9): the glaze creeps over the cloud and the icicles lengthen to the picture's lengths. `twinkle`, 8 per schedule.
- Scales: medium keeps the drips. Small keeps one drip falling from the icicles.
- Reduced motion: drips stay; pellets at half the count with one bounce.
- Checks: the ice is clear with moving highlights, never opaque white; the vapour is still seen through the glaze; pellets bounce on the plate and ring on open water; nothing piles up over a loop.

### 3.12 `fog`

- Object: picture Fog. S = 1. A glass cloud with grey vapour; a bank of fog streaming across, through and behind it; pale light; the water barely seen.
- Feel: the world closed in to a few metres, drifting past without a sound.
- Leading: the fog travels across the frame in at least 4 depth layers, each at its own speed, the near ones as thin wisps in front of the glass, the bank behind.
- Supporting: wisps part round the cloud, cling to it and close behind it in a slower wake; the far water and horizon come and go as thicker and thinner fog passes.
- Ambient: fine beads gather on the glass and now and then one runs (2.4); grey vapour rolls; the water is nearly at rest.
- Numbers: STATED: fog cuts visibility to less than 1 km, and advection fog is carried by the wind, https://en.wikipedia.org/wiki/Fog . Starting numbers: far bank 2% of the frame's width per beat, middle layers 5%, near wisps 12%; near wisps cover no more than 15% of the sculpture; the water is lost to view at 4 m × (visibility ÷ 0.25 mile), at most 40 m.
- Data: wind speed scales the layer speeds (the numbers above are for 3 mph; × wind ÷ 3, held between × 0.5 and × 3); by the heading they travel from screen left to screen right (3.0); visibility sets the density, where `kit/spec/DATA.md` carries it, otherwise the picture's density.
- Loop: every layer is a stream.
- Events: `lull`, a thinner patch crosses the sculpture over 6 beats and it stands clearer, 2 per schedule. `drip`, 2 per schedule.
- Scales: medium keeps two layers sliding past. Small keeps the bars sliding.
- Reduced motion: layers at half speed; no `lull`.
- Checks: fog that only thins in place is the named fault: two frames 1 beat apart must match best at a sideways shift that is not zero, in every layer; fog passes in front of and behind the glass; it is not one flat overlay.

### 3.13 `haze`

- Object: picture Haze. S = 1. A sun orb whose core is a flat, dull peach disc with no swirl; a dark band of haze across the middle sky; olive and tan light; flat water with a faint reflection.
- Feel: a stale, heavy afternoon. This is the stillest kind; it moves like held breath.
- Leading: the haze band creeps sideways in two layers, 1% and 0.5% of the frame's width per beat.
- Supporting: the peach disc dims and clears ±5% as thicker haze passes it, and its edge softens and firms with it. The ray ring turns one ray spacing per loop.
- Ambient: an oily low swell (2 mm); the faint reflection wavers.
- Numbers: all starting numbers.
- Data: visibility sets the band's density (as 3.12); the sun's true height sets the colour; wind sets the creep (× 1 to × 2) and the sea.
- Loop: streams and cycles only.
- Events: `glint`, dull and small, 2 per schedule. `flare`, a new event (Planner's ruling, Dec 4, 2026): a thinner stretch of the haze band passes the orb, and the peach disc clears and brightens 15% over 1 beat, holds 1 beat and dulls again over 2 beats, its edge firming and its reflection answering; 4 beats in all, 2 per schedule, starting numbers. Reason: the kind had no event that reads at a glance and can stand on a beat of the music (3.0). Fallback: none needed.
- Scales: medium keeps the dimming disc and the creep. Small keeps the bars sliding.
- Reduced motion: as 2.1.
- Checks: M1 still passes on the orb, the band and the water, each alone; the disc never swirls or flares.

### 3.14 `smoke`

- Object: picture Smoke. S = 1. A sun orb with an ember-red swirling core; brown and black billows of smoke; embers; red glitter on dark water.
- Feel: a sun seen through a fire's breath; slow, rolling, uneasy.
- Leading: the smoke. Billows roll as they travel, turning over on themselves, in at least 4 depth layers, some passing in front of the orb.
- Supporting: the red core flows as in 3.1 at half the speed and dims to a dull coal when thick smoke crosses it; embers rise, wander, flicker and die.
- Ambient: red glitter on the water comes and goes as the smoke uncovers the orb.
- Numbers: starting numbers: near smoke 4% of the frame's width per beat, far smoke 1.5%; a billow turns over once in 6 to 10 beats; 20 to 40 embers in the air, rising and drifting at 0.3 to 1.0 m/s, each living 1 to 3 s.
- Data: wind sets the smoke's speed and direction; visibility sets its density, where the data carries it.
- Loop: smoke is a stream; embers are slots.
- Events: `flare`, a gap in the smoke passes the orb: the core brightens 20% over 1 beat, holds 1 beat, dims over 2 beats, 3 per schedule. `gust`, smoke × 1.5 for 3 beats and embers streak, 2 per schedule.
- Scales: medium keeps the dimming core and one smoke layer. Small keeps light climbing the smoke.
- Reduced motion: smoke at half speed; half the embers; no `gust`.
- Checks: smoke shows depth and rolls (it is not a sliding picture); it never only thins in place; embers do not rise in straight lines.

### 3.15 `dust`

- Object: picture Dust. S = 1. The wind sculpture: three streams of glass with tails at the left and curled ends at the right, in brown air; dust streaming along and off the glass, a heap of dust held in the top curl; muddy chop.
- Feel: a dry gale made visible. Grit pouring along the glass like sand off a dune.
- Leading: dust runs along the three glass streams from tail to curl, wraps once round each curl and tears off downwind as a trailing plume.
- Supporting: grains hop along the glass; the heap in the top curl is fed and shed at the same rate, its face creeping, with one small slide down it per loop.
- Ambient: brown air streams past in depth layers as in 3.10 (the far ones slow because they are far); muddy chop.
- Numbers: STATED: the winds of a dust storm reach 35 to 100 km/h (22 to 62 mph), https://en.wikipedia.org/wiki/Haboob . Planner's ruling, Dec 4, 2026: the dust on the glass is the slow layer that clings to a surface; it runs at 6% of the wind at the sculpture (starting number). At 30 mph that is 0.55 m/s, about 1.2 s from tail to curl. Reason: at the free wind's 9 m/s the stream could not be read. Free dust in the air moves at the wind's own speed.
- Data: wind speed sets the stream's speed and the plume's length; by the heading the wind is from screen left, the side the tails are on (3.0); visibility sets the air's density.
- Loop: the stream travels a whole number of pattern lengths per loop; grains are slots.
- Events: `gust`, × 1.5 for 3 beats, the plume lengthens and a dark cat's paw crosses the water, 3 per schedule. `lull`, × 0.5 for 4 beats, the glass shows clear, 1 per schedule.
- Scales: medium keeps the stream along the glass. Small keeps light running along the ribbons.
- Reduced motion: stream at half speed; no `gust`; free dust at half the count.
- Checks: the glass does not bend or wave; the dust follows the glass round the curls; the air's dust is in depth layers and not one overlay; the heap neither grows nor empties over a loop.

### 3.16 `windy`

- Object: picture Windy. S = 1. The same wind sculpture, clear, with white vapour streaming along it and peeling off its curls; streaks of high cloud in a blue sky; whitecaps and spray.
- Feel: a bright, clean, strong wind; fast but glad.
- Leading: white vapour forms at the tails, thickens along the glass, wraps the curls and peels away.
- Supporting: each curl sheds two small whirls per loop, one after the other, which spin, drift downwind and are gone within 0.3 m; spray leaves the whitecaps with the wind.
- Ambient: the high cloud's streaks billow along their length; the sea is at the state its wind gives (2.2).
- Numbers: the vapour runs at 6% of the wind at the sculpture, as 3.15. At 20 mph that is 0.36 m/s, about 1.8 s from tail to curl. Starting numbers.
- Data: the wind speed on the screen sets the stream's speed and the sea; by the heading the wind is from screen left, the side the tails are on (3.0); the gust number sets the strength of `gust` (gust speed ÷ wind speed).
- Loop: vapour is a stream; whirls and spray are slots.
- Events: `gust`, the stream speeds up by the gust ratio (in Showcase mode × 1.5) over 1 beat, holds 2 beats, eases over 3 beats, 3 per schedule. `lull`, × 0.6 for 4 beats, 1 per schedule. `glint`, 6 per schedule.
- Scales: medium keeps the stream along the glass. Small keeps light running along the ribbons.
- Reduced motion: stream at half speed; no `gust`; no spray.
- Checks: the stream speed at 10 and 30 mph differs by 3 times, within 15%; the vapour leaves the glass only at the curls; the glass does not bend or wave.

### 3.17 `hot`

- Object: picture Hot. S = 1. A sun orb with a bright gold swirling core and 12 rays in glare, rings of heat shimmer round it; to its right a glass thermometer with red liquid about 70% of the way up; haze rising off the water; strong glitter. The light is that of a low amber sun: the test instant is July 15, 2026, 7:15 PM MDT, the sun about 12° up.
- Feel: heat you can see. The air itself wobbles.
- Leading: the heat shimmer. Rings of bent light leave the orb's edge, widen to 1.6 times the orb's radius over 4 beats, rise a little and fade; two are alive at once. Everything seen through them wobbles, the horizon most.
- Supporting: the core flows at 1.5 times the speed of 3.1; the ray ring turns one ray spacing per loop; the glare breathes ±6%; the red liquid stands at the temperature and its top trembles ±0.5% of the tube's length.
- Ambient: haze rises off the water in slow leaning columns; strong glitter.
- Numbers: starting numbers: the wobble shifts what is behind it by no more than 2 px at large size; haze columns rise at 0.1 to 0.3 m/s. Planner's ruling, Dec 4, 2026: the hot tube reads 40° at the bulb's top and 120° at the tube's top, so 96° stands at 70% as in the picture. Reason: the picture's level then matches a hot day. Fallback: none needed.
- Data: temperature sets the liquid's level; wind leans the haze columns and sets the sea; the sun's true height sets the glare's colour.
- Loop: shimmer rings are slots, two per loop each; the rest are cycles and streams.
- Events: `mercury.set`, in the bar after arrival the liquid climbs from the bulb to its level over 2 beats, passes it by 3% and settles in 1 beat; a later change of temperature moves it over 2 beats without the overshoot. `flare`, the glare swells 15% over 2 beats and eases over 2 beats, 3 per schedule.
- Scales: medium keeps the core's flow and one shimmer ring. Small keeps the rays turning.
- Reduced motion: no wobble of the background; the shimmer rings stay as faint light only; no `flare`.
- Checks: the liquid's level at 90°, 100° and 110° is 62.5%, 75% and 87.5% of the tube, within 1%; the shimmer bends the background (a ring drawn over an unbent background fails); the thermometer's glass is rigid.

### 3.18 `cold`

- Object: picture Cold. S = 1. A large glass snow crystal with six arms, inside a ring of light with a bright spot at its left and right (the sculpture's own ring, in the shape of a halo with two sundogs); a frosted glass thermometer with blue liquid low in it; glittering ice dust in the air; smoke rising off the sea at the horizon; pans of ice.
- Feel: bitter, bright, perfectly clear. The air glitters and nothing hurries.
- Leading: the ice dust. Tiny crystals drift down and each flashes for 1 to 3 frames when its face catches the light. The flashes are thickest on the ring and brightest at its two bright spots, so the ring is seen to be made of them.
- Supporting: the crystal turns in its own plane, 60° per loop, and light runs out along each arm as it passes upright; the ring and its two bright spots shimmer ±6%; the blue liquid stands at the temperature.
- Ambient: sea smoke at the horizon rises, leans and curls; ice pans ride the swell, turn up to 1° and back, and nudge each other; frost on the thermometer sparkles.
- Numbers: where the idea comes from. STATED: a halo's radius is about 22°, reddish on its inner edge, https://en.wikipedia.org/wiki/22%C2%B0_halo ; sundogs sit "around 22° to the left and right of the Sun, and at the same altitude", red on the side nearest it, https://en.wikipedia.org/wiki/Sun_dog ; diamond dust is "first noticed by the brief flashes caused when the tiny crystals, tumbling through the air, reflect sunlight", https://en.wikipedia.org/wiki/Diamond_dust ; sea smoke "has a turbulent appearance and may form spiraling columns", https://en.wikipedia.org/wiki/Sea_smoke . Starting numbers: dust falls at 0.05 to 0.15 m/s; about 150 flashes per second across the frame on desktop; sea smoke rises at 0.2 to 0.5 m/s. Planner's ruling, Dec 4, 2026: the cold tube reads −40° at the bulb's top and 40° at the tube's top. The ring and its two bright spots are the sculpture's own ring of light round the glass crystal, centred on it at the picture's size and moving with it. They are not a halo round the real sun, which by the heading rule (section 12) is behind the camera.
- Data: temperature sets the liquid's level; wind leans the sea smoke and drifts the dust.
- Loop: dust flashes are slots; the crystal's turn and the shimmer are cycles; sea smoke is a stream.
- Events: `mercury.set` (3.17): here the blue liquid rises from the bulb to its low level by the same rule. `glint`, a facet of one arm, 8 per schedule. `twinkle` on the frost, 8 per schedule. `pulse`, a new event (Planner's ruling, Dec 4, 2026): a denser fall of ice dust crosses the ring of light, and the ring and its two bright spots brighten 20% over 1 beat and ease back over 2 beats; 3 beats in all, 2 per schedule, starting numbers. Reason: the kind had no event after its arrival that reads at a glance and can stand on a beat of the music (3.0). Fallback: none needed.
- Scales: medium keeps the crystal's turn and a few flashes. Small keeps the crystal turning 60° per loop.
- Reduced motion: the crystal turns at the same slow rate; dust flashes at a quarter of the count; the ring steady.
- Checks: the level at −20°, 0° and 20° is 25%, 50% and 75% of the tube, within 1%; flashes are denser on the ring than off it by 3 times or more; the crystal and frost are clear ice with moving highlights, never opaque white.

### 3.19 `tornado`

- Object: picture Tornado. S = 0.5. A wide flat glass cloud holding a dark turning spiral with a purple centre; below it, outside the glass, a grey funnel reaching the sea with a ring of spray at its foot; two wisps circling the funnel; rain under the cloud's right edge; a green-dark sky.
- Feel: dread, held at arm's length. Slow, heavy turning that never stops.
- Leading: the funnel turns. Bands on its face travel from screen left to screen right, fastest at the narrow waist, and the whole funnel sways.
- Supporting: the spray ring at the foot whirls the same way and throws droplets up and out that fall back and ring the water; the two wisps circle the funnel half a turn apart, passing behind it and then in front; the dark spiral in the glass turns one arm spacing per loop about the purple centre.
- Ambient: rain under the right edge (the 15 mm/h row over a third of the area: about 55 drops in the air), leaning in toward the funnel; a storm sea; the purple centre's light wanders ±5%.
- Numbers: STATED: tornadoes normally turn so that "when viewed from above, this is counterclockwise in the Northern Hemisphere", https://en.wikipedia.org/wiki/Tornado ; the visible funnel "is made up of water droplets and extends downward from the base of the thunderstorm", https://www.nssl.noaa.gov/education/svrwx101/tornadoes/ . Counterclockwise from above means the near face moves left to right. Starting numbers: the funnel is about 30 mm wide at its waist (MEASURED on the picture by eye: about a twentieth of the cloud's width); 4 turns per loop at the waist, 2 at the top, 1 for the spray ring and for each wisp; the foot wanders ±4% of the cloud's width on a closed path and the funnel bends after it.
- Data: wind sets the sea and the rain's lean; no live number drives the turning.
- Loop: whole turns per loop at every height; spray droplets are slots.
- Events: `funnel.touch`, in the bar after arrival the funnel lowers from the cloud's base to the water over 3 beats and the spray ring bursts out as it touches. `lightning.glow` (3.8), purple, inside the spiral, 3 per schedule. `gust`, the spray ring widens by a third for 3 beats, 2 per schedule.
- Scales: medium keeps the funnel turning and swaying. Small keeps the funnel turning.
- Reduced motion: turning at half speed; no sway; no `lightning.glow`; the spray low and soft.
- Checks: every band, the spray and both wisps go the same way round; a wisp is hidden when behind the funnel; the funnel never detaches from the cloud after `funnel.touch`; the glass cloud itself does not turn.

### 3.20 `hurricane`

- Object: picture Hurricane. S = 0.5. A glass spiral with a clear ring for an eye and two trailing arms, wrapped in white cloud bands; rain shafts below it; a storm sea.
- Feel: one vast slow wheel of weather, calm at its centre.
- Leading: the cloud bands flow along the glass arms and in toward the eye, counterclockwise as the camera sees it, fastest beside the eye and slowest at the arm tips. The glass stays; the cloud moves.
- Supporting: rags of cloud tear off the arms' outer edges and trail behind; the rain shafts under the lower arm lean hard, and the densest shaft sweeps along beneath the arm once per loop.
- Ambient: the eye stays clear and calm, with only the bent sky sliding in its ring as the sculpture turns and a few thin wisps sinking; spindrift and foam streaks on the sea (the 39 mph row of 2.2).
- Numbers: STATED: air spirals in "in a counter-clockwise pattern in the northern hemisphere"; the eye is a "relatively calm, generally clear area" with winds that "usually do not exceed 15 mph"; the eyewall has "usually the strongest winds"; an eye forms above 74 mph, https://www.noaa.gov/jetstream/tropical/tropical-cyclone-introduction/tropical-cyclone-structure . Starting numbers: the band beside the eye goes round twice per loop, the middle of the arms once, the tips move one pattern length per loop. Rain at the 50 mm/h row (303 in the air), lean at the 60° cap.
- Data: the storm's wind speed scales the band speeds (× wind ÷ 74 mph, held between × 0.7 and × 1.5; a tropical storm takes × 0.7); the app covers the United States, so the turning is always counterclockwise.
- Loop: bands are streams with whole pattern lengths per loop; rags and drops are slots.
- Events: `gust`, bands × 1.3 and a sheet of spray crosses the water, 3 beats, 4 per schedule. `sheet` (3.7) in the rain shafts, 2 per schedule.
- Scales: medium keeps the bands flowing round the eye. Small keeps the spiral itself turning half a turn per loop (section 4); at that size the turn of the whole shape is the one motion that reads.
- Reduced motion: bands at half speed; no `gust`; rain at half the count.
- Checks: every band moves counterclockwise and inward; speed beside the eye is at least twice the speed at the tips; no cloud crosses the inside of the eye ring; at large size the glass spiral's outline is fixed apart from `hover` and `turn`.

### 3.21 `clear_night`

- Object: picture Clear Night. S = 1. A glass crescent holding silver dust, with a curl of mist round it and four small four-pointed glass stars beside it; the Milky Way; calm black water with a path of moon-glow.
- Feel: deep quiet. A night you could hear a pin drop in.
- Leading: the silver dust inside the crescent drifts along its curve, sinking and turning, single grains winking.
- Supporting: the mist curl slowly unwinds and winds again along its own path; the four small stars `hover` each on its own phase and take turns to `twinkle`.
- Ambient: sky stars twinkle and the Milky Way turns with world time (2.3); the glow path on the water trembles in slow glints.
- Numbers: starting numbers: dust 5 to 10 mm/s; the mist travels one pattern length per loop; the glow path holds 100 to 300 glints, each living 0.2 to 0.6 s.
- Data: wind sets the sea and so the glow path's width; world time and place set the star field and where the true moon and its light stand. The sculpture's crescent shape is fixed; the true phase is shown by the sky and by the Moon screen.
- Loop: dust and mist are streams; glints are slots.
- Events: `twinkle`, light runs out to the four points of one small star over half a beat and fades over 1 beat, 8 per schedule, never two in one beat. `glint` on the crescent's rim, 4 per schedule.
- Scales: medium keeps the drifting dust and one star's twinkle. Small keeps a gleam crossing the lit part.
- Reduced motion: dust at half speed; `twinkle` at half rate.
- Checks: the small stars' glass does not change shape when they twinkle (only light moves); sky stars near the horizon twinkle more than those overhead; no shooting stars or other added things.

### 3.22 `stars`

- Object: picture Clear Night Moon Down. S = 1. A large eight-pointed glass star with a bright core and four small eight-pointed stars; the Milky Way; dark water. The moon is down.
- Feel: the darkest, fullest sky. Slow light that answers itself.
- Leading: the large star's core swells and sends a soft wave of light out along its eight points, twice per loop.
- Supporting: the four small stars answer, each half a beat after the one before; the star's image in the water trembles as a short column of points.
- Ambient: the richest star field of any kind, twinkling (2.3); the Milky Way turns with world time; the water holds faint points of starlight that tremble.
- Numbers: starting numbers: each wave runs from core to tips in 1.5 beats, holds half a beat and fades over 2 beats; the core's light changes by no more than ±12%.
- Data: world time and place set the star field, seen looking south (heading 180°, section 12); wind sets the sea; cloud cover dims the field.
- Loop: the waves are cycles (2 per loop); sky twinkle is a stream per star.
- Events: `pulse`, one stronger wave (+25%) that all four small stars answer together, rising over 1 beat and easing back over 3 beats, 4 beats in all, 2 per schedule on the first beat of a bar (Planner's ruling, Dec 4, 2026: the length, a starting number. Reason: the film can cue it, and a cue needs a length and a peak to place on the music. Fallback: none needed). `twinkle` on the small stars, 6 per schedule.
- Scales: medium keeps the core's wave. Small keeps the cores swelling in turn.
- Reduced motion: one wave per loop at half strength; no `pulse`.
- Checks: the glass points never lengthen; the light's rise and fall is slow enough that no frame differs from the last by more than 2% in mean brightness; no shooting stars.

### 3.23 `partly_cloudy_night`

- Object: picture Partly Cloudy Night. S = 1. A glass crescent with a small glass cloud in front of it and three small stars; dim night cloud in the sky.
- Feel: a mild night with company; cloud drifting across a patient moon.
- Leading: the vapour in the small cloud rolls, lit silver from behind by the crescent.
- Supporting: crescent and cloud `hover` a quarter loop apart, so the crescent's light slides across the cloud and its rim; the three stars take turns to `twinkle`.
- Ambient: night cloud in the sky billows with silver edges; sky stars twinkle where the cloud leaves them clear.
- Numbers: as 3.2 for the vapour; starting numbers.
- Data: cloud cover sets the vapour and how much sky cloud hides the stars; wind sets the sea.
- Loop: as 3.2.
- Events: `pulse`, the crescent's glow swells 10% over 2 beats and eases over 2 beats as if thinner cloud passed, 2 per schedule. `twinkle`, 6 per schedule.
- Scales: medium keeps the vapour's roll and the sliding light. Small keeps a gleam crossing the lit part.
- Reduced motion: as 2.1; no `pulse`.
- Checks: the crescent seen through the cloud's glass is bent and shifts with `turn`; the vapour never leaves the cloud.

### 3.24 `full_moon`

- Object: picture Full Moon. S = 1. A glass sphere with the moon's surface inside it and two small stars; a strong path of glitter on the water.
- Feel: bright, still, silvered. The water does the moving.
- Leading: the glitter path. Hundreds of glints, born and gone, the whole path trembling as one.
- Supporting: the moon's surface does not spin (the Moon keeps one face to us); the thick glass magnifies it, so as the sphere turns ±2° the craters near the edge slide and stretch; a thin glow round the sphere breathes ±3%.
- Ambient: the two small stars `hover` and `twinkle`; few sky stars show in the moonlit sky, and they twinkle weakly.
- Numbers: STATED: the Moon is about half a degree wide, https://en.wikipedia.org/wiki/Angular_diameter . Starting numbers: 400 to 600 glints alive at once on desktop, each living 0.1 to 0.4 s; the path's width follows the sea state (2.3).
- Data: wind sets the path's width and the sea; world time and place set where the true moonlight comes from.
- Loop: glints are slots; the glow is a cycle.
- Events: `glint` on the sphere's rim, 6 per schedule. `twinkle`, 4 per schedule. `pulse`, the glow swells 8% over 2 beats and eases over 2 beats, 1 per schedule.
- Scales: medium keeps the sliding craters and the glow. Small keeps a gleam crossing the lit part.
- Reduced motion: glints at half the count and twice the life.
- Checks: the surface inside never rotates past ±2° of apparent turn at its centre; the glitter is separate glints and not a painted stripe; the path is broken by the swell.

### 3.25 `northern_lights`

- Object: picture Northern Lights. S = 1. A glass crescent with a swirl of shifting colour inside and ice crystals along its lower edge; green curtains of light with purple and magenta tops; their reflection in the water; a dark shoreline.
- Feel: awe. Silent, slow, larger than anything else on the screen, yet never hurried.
- Leading: the curtains. Folds travel along each curtain; fine upright rays drift along with them and lengthen and shorten; the lower edge stays sharp and brightest.
- Supporting: the green reflection lies on the water in long columns broken by the swell; the swirl inside the crescent turns one arm spacing per loop and takes the curtain's colour one beat late; the ice crystals sparkle.
- Ambient: stars twinkle through the thinner light; the purple tops change slowest, by slow breathing only.
- Numbers: STATED: green light (557.7 nm, oxygen) dominates lower down and red higher up; rays are "light and dark stripes across arcs"; arcs often carry folds; the lower edge ends abruptly; change runs from too slow to notice "down to the sub-second scale"; green rises and fades with a lag of 0.7 s and red 107 s; pulsating aurora has periods of 2 to 20 seconds, https://en.wikipedia.org/wiki/Aurora . So green never changes faster than a 0.7 s fade and red-purple only over many seconds. Starting numbers: the far curtain moves one fold length per loop, the near one two; rays change length by ±15%.
- Data: `kit/spec/DATA.md` 4.5 carries the aurora number A (0 to 100; the rule switches the kind at 30). Starting numbers: brightness and the rate of `aurora.surge` scale with A in a straight line, from × 0.5 at A = 30 to × 2 at A = 100, the rate rounded to a whole number per schedule. The showcase set carries A = 60, which is × 1.14. The camera looks north (heading 0°, section 12).
- Loop: folds and rays are streams; the swirl is a cycle.
- Events: `aurora.surge`, a brightening runs along the curtain from one end to the other over 1 bar while the rays lengthen by 30%, then eases over 1 bar, 2 per schedule at × 1 (1 to 4 by the Data line), starting on a bar line. `pulse`, patches of the lower curtain swell and fade with a period of 4 beats for 2 bars, 1 per schedule. `twinkle` on the ice crystals, 8 per schedule.
- Scales: medium keeps one curtain's travelling folds. Small keeps light sliding along the curtain.
- Reduced motion: folds at half speed; no `aurora.surge`; no `pulse`.
- Checks: the curtains travel sideways and do not fade in place; green never jumps in brightness faster than a 0.7 s fade; the reflection moves with the curtain and is broken by the water; no frame brightens as a whole by more than 10% in a second.

### Open measurements in sections 1 to 3

- The slot count the iPhone holds (2.1): Phase 2.
- Every starting number: tuned by eye on the look sample in Phase 3, then carried to the other kinds in the same proportion.

## 4. The 39 icons (I01 to I39)

### 4.1 Where an icon is seen, and at what size

| Size (M9) | Where it is seen | What is drawn | What moves |
| --- | --- | --- | --- |
| Medium, called platform size | Wherever the icon is drawn larger than 48 CSS px: the week row on Now (Desktop 1, iPad 1), above each pillar on This week (Desktop 3), above the ribbon on Tonight (Desktop 2), and the larger hour sculptures on the hour ring (iPad 1). The Icon Family sheet. | The glass icon as in `references/approved/icons/platform/Weather App - Icon I01 Sunny - 2816x1584.png` to I39. In the week row it stands above its glass plate (section 2.5). On the ring, the ribbon and the pillars it has no plate. | Leading, supporting and ambient, as in the table in 4.5. |
| Small, called list size | The hours list on Desktop 1. The rows on Search (Desktop 15, iPad 15, iPhone 15). The week row and the hour ring on iPhone 1 (measured in 7.1 and 7.2). Any place the icon is drawn at 48 CSS px or less. | The cut-free icon, `references/approved/icons/free/Weather App - Free <name> - 512x512.png`. | One clear motion only (last column but one of 4.5). Nothing finer than 1.5 CSS px moves. No `hover`, no `turn`, no rings, no events except where 4.4 says. |

MEASURED, by listing `references/approved/icons/free/` and matching names to The Icon Family sheet and to the tables in 4.5 and section 5: the folder holds 60 approved files, 39 weather and 21 other glyphs. `Free wind` serves both I25 Windy and the glyph `wind`. The spare rainbow piece (a rainbow with a small cloud) is a working picture in `references/drafts/pictures/`, not a target; it is not used in version 1 and gets no motion.

### 4.2 The scale of an icon

Planner's ruling, Dec 4, 2026: an icon is the showcase sculpture drawn smaller, in the same world. The square an icon is drawn in stands for 0.80 m, so a cloud that fills three quarters of it stands for 0.60 m, the width section 2 gives a showcase cloud. Reason: one world, so an icon's rain and a showcase's rain agree. Result: every speed below is a real speed in metres per second, and its speed on screen scales with the drawn size. On a square drawn 96 CSS px wide, 1 px is 8.3 mm. Fallback: if section 2 changes the cloud width, the 0.80 m changes in step.

The gap from the cloud base to the plate is 0.23 m at this scale, the height the large sculpture hangs over the water (section 2). On a cut-free icon there is no plate: things fall the same 0.23 m and fade out over the last 20% of it.

### 4.3 Real numbers, and what they become on an icon

| Thing | Real number and label | Time scale (M8) | On an icon |
| --- | --- | --- | --- |
| Rain drop, 2.0 mm | Top speed 6.49 m/s. STATED, Gunn and Kinzer table at https://www.madsci.org/posts/archives/2000-07/962626446.Ph.r.html | S 0.5 | Over 0.23 m a drop that lets go from rest never reaches top speed; it lands at about 2.1 m/s. Fall time = square root of (2 × 0.23 m ÷ 9.81 m/s²) = 0.217 s. Shown: 0.43 s. |
| Heavy rain drop, 4.0 mm | Top speed 8.83 m/s. STATED, same table. | S 0.5 | Same fall, 0.43 s shown. Heavy rain differs by more drops and more often, not by falling faster over so short a gap. |
| Drizzle drop, 0.3 mm | Drizzle is drops under 0.5 mm. STATED, https://cloudatlas.wmo.int/drizzle.html. Top speed 1.17 m/s. STATED, same Gunn and Kinzer table. | S 0.5 | So small a drop is slowed by the air in step with its speed. It is at three quarters of its top speed after the first 0.1 m and at 1.08 m/s at the plate. 0.23 m takes 0.31 s. Shown: 0.61 s. |
| Snowflake | Unrimed star-shaped flakes 1 to 4 mm across fall at 0.3 to 0.6 m/s; clumps of them at 0.5 to 1.4 m/s. STATED, https://www.atmos.albany.edu/facstaff/rfovell/NWP/locatelli-hobbs-1974.pdf. This file uses 0.6 m/s, inside the range section 3 uses for `snow`. | S 0.5 | Steady 0.6 m/s from the start. 0.23 m takes 0.38 s. Shown: 0.77 s. |
| Sleet pellet, 1.5 to 2.0 mm | Fast pellets average 5.0 m/s. STATED, https://journals.ametsoc.org/view/journals/mwre/143/11/mwr-d-15-0054.1.xml. They "bounce on impact". STATED, https://www.nssl.noaa.gov/education/svrwx101/winter/types/ | S 0.5 | Falls like a drop, 0.43 s shown, then bounces once. |
| Hailstone, 1.00 in | 25 to 40 mph for stones of 1 to 1.75 in. STATED, https://www.nssl.noaa.gov/education/svrwx101/hail/. This file uses 25 mph (11.2 m/s) for 1.00 in. | S 0.5 | Falls like a drop, 0.43 s shown, then bounces. |
| Ring on water | The slowest ripple water can carry moves at 0.23 m/s and is 1.7 cm long. STATED, https://en.wikipedia.org/wiki/Capillary_wave | S of the screen's hero | Ring shape and speed are section 2's. Sections 4 to 11 only say where a ring starts and how often. |
| Lightning | 3 to 5 strokes in one flash, about 60 ms apart, the whole flash 200 to 300 ms. STATED, https://www.eskom.co.za/wp-content/uploads/2026/10/75.-rakov-2007.pdf | S 0.5 | Strokes 120 ms apart. Shown as 2 or 3 strokes inside 0.35 s, then no stroke for at least 2 beats (section 3, `thunderstorm`). |
| Flash limit | "Web pages do not contain anything that flashes more than three times in any one second period". STATED, https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html | none | The 2 or 3 stroke rule above keeps every screen inside M10. |
| Wind, 9 mph | 4.0 m/s. Force 3, "Gentle Breeze", 8 to 12 mph, "wind extends light flag". STATED, https://www.weather.gov/mfl/beaufort | S 1 | Wind is shown as light running through rigid glass ribbons. That is a reading, not moving air. See `ribbons` in 4.4. |
| Aurora | Patches "pulse on and off within an approximately 10 second period"; curtains can cross the sky "in a few tens of seconds". STATED, https://www.spaceweather.gov/content/aurora-tutorial | S 1 | One slow fold pass per loop (8 s live). |

### 4.4 The moving parts

Each icon is put together from these parts. A part is written once here and named in 4.5. Every part is a pure function of the loop position (M3, M5): it is defined for all time, not started when the page loads, so the frame at any time and the frame one loop later are the same.

| Part | What moves, with numbers | How the loop closes | At small size | Reduced motion (M10) |
| --- | --- | --- | --- | --- |
| `hover`, `turn` | The whole icon, as in the words table. In a row of icons each starts one row-step later in the loop, so a slow wave crosses the row. | One cycle per loop. | Off. | Off. |
| `vapour` | The mist inside a glass cloud drifts and folds inside the glass. Fastest point moves 0.06 m/s (start). The glass does not move. | The mist pattern depends only on loop position. | A soft band of light slides across the cloud once per loop. | Half speed. |
| `drops` | Each drawn rain drop is a lane. In a lane a bead swells under the cloud, lets go, falls 0.23 m in 0.43 s, and lands. Lane period: 1 beat for rain, 0.5 beat for heavy rain. Lanes start a seeded fraction apart, held fixed. On a plate each lane's landings start one soft `ring` packet (2.2, Scales). | A whole number of drops per lane per loop (8 or 16). | Drops fall and fade. No bead, no ring. A drop is never drawn thinner than 1.5 px. | Lane period doubles. |
| `beads` | Drizzle. As `drops`, with small round beads, fall 0.61 s, lane period 1 beat, 5 or 6 lanes as drawn. No ring bigger than the bead. | 8 per lane per loop. | Beads fall and fade. | Lane period doubles. |
| `flakes` | Each drawn flake is a lane. A flake fades in under the cloud as it starts to fall, falls 0.23 m in 0.77 s at steady speed, swaying ±0.02 m side to side (start) and turning a sixth of a turn as it falls. Lane period 1 beat. It settles on the plate and melts away in 0.5 beat. No ring. | 8 per lane per loop. | Flakes fall with the sway. | Lane period doubles. |
| `pellets` | Sleet. As `drops`, 3 lanes. Each pellet bounces once to 15% of the gap (start) and comes to rest, then fades. | 8 per lane per loop. | Pellets fall. No bounce. | Lane period doubles. |
| `icicles` | A bead of water runs down each clear icicle and leaves the tip as a `drip`. One icicle after another, lane period 2 beats. The icicles stay clear glass. | 4 per icicle per loop. | One bright bead runs down the icicles in turn. | One bead per loop. |
| `bolt` | The glass bolt always holds a low light that crawls from its top to its tip once per 2 beats. `lightning.strike` lifts it. | 4 crawls per loop. | The bolt's glow swells and falls once per 2 beats. No strike. | Glow swells once per loop. |
| `rays` | The ring of glass rays turns as one rigid piece by exactly one ray spacing per loop. With 14 rays (MEASURED, counted on I01) that is 25.7 degrees per loop. Rays are built alike and evenly spaced so the turn closes. | One spacing per loop. | The rays turn. | Off. |
| `core` | The light in the sun's amber core rises and falls by 6% (start), once per loop. | One cycle per loop. | Not shown. | Kept. |
| `gleam` | A soft band of light crosses the lit part of a moon, once per loop. On half, gibbous and full moons the ball turns under a fixed light, so the lit edge never moves. | One pass per loop. | The gleam crosses. | Kept, half as bright. |
| `stars` | Each star's bright core rises and falls by 15% (start). Stars are a fifth of a loop apart, so they take turns. | One cycle per star per loop. | Cores swell in turn. | Kept. |
| `ribbons` | Light and fine bubbles run through the rigid glass wind ribbons from tail to curled end. Passes per loop step with the forecast wind of that hour or day: 2 passes up to 7 mph, 4 from 8 to 18 mph, 8 from 19 mph. Planner's ruling, Dec 4, 2026: these are the Wind instrument's steps (6.1) held between 2 and 8, so an icon and the instrument beside it agree from 2 to 38 mph. Reason: a ribbon a few px long cannot show 16 passes, and 1 pass is kept for reduced motion. Fallback: none needed. | A whole number of passes per loop. | A band of light runs along the ribbons. | 1 pass per loop. |
| `grains` | Dust. As `ribbons`, and the sand grains inside stream the same way. | As `ribbons`. | As `ribbons`. | 1 pass per loop. |
| `bars` | The frosted bars slide sideways by ±0.03 m (start), each bar opposite to its neighbour. Mist creeps along each bar the way it slides. | One cycle per loop. | The bars slide. | Half the distance. |
| `strands` | Grey vapour climbs inside each rigid glass smoke strand, bottom to top, 2 climbs per loop. | 2 per loop. | A band of light climbs the strands. | 1 climb per loop. |
| `funnel` | The ribbed glass funnel turns about its own axis as one rigid piece, one full turn per bar (start), and tilts ±3 degrees about its top, once per loop. | 2 turns per loop. | The funnel turns. | 1 turn per loop, no tilt. |
| `spiral` | The glass spiral turns as one rigid piece, counter-clockwise seen from above, half a turn per loop. It has two arms, so half a turn closes the loop. White vapour inside flows inward along the arms. The eye stays clear. | Half a turn per loop. | The spiral turns. | Stops turning. The vapour flows. |
| `curtain` | Folds of light travel along the rigid glass curtain, one fold pass per loop. Colour slides upward, green low, violet high. | 1 pass per loop. | A band of light slides along the curtain. | Kept. |
| `bow` | A gleam runs along the rainbow arc from the water up and over, once per loop. | 1 pass per loop. | Not shown. The bow is steady. | Kept. |
| `thermo` | The liquid in the thermometer stands at a height set by the temperature. Its top edge trembles by ±1% of the tube (start), once per 2 beats. | 4 per loop. | Not shown. | Still liquid. |
| `crystal` | The large snow crystal turns as one rigid piece by 60 degrees per loop. It has six arms alike, so 60 degrees closes the loop. | 60 degrees per loop. | The crystal turns. | Off. |

Events on icons (M6). Each starts on a beat. Live, each follows a seeded schedule that repeats every 8 bars. In the film a cue sheet line can fire any of them on a bar and beat, and the seeded schedule is then held off.

| Event | Natural rate on a medium icon | Length | The look over its length |
| --- | --- | --- | --- |
| `lightning.strike` | 2 per schedule | 1 beat | On the beat the bolt and the cloud's inside jump to full light within one frame and fall to 40% in 60 ms. A second stroke at 120 ms. On half the strikes (seeded) a third at 240 ms. Then the light fades to rest by the end of the beat. Light shows only in the cloud, the bolt, and their reflection on the plate and water. |
| `lightning.glow` | 4 per schedule | 2 beats | A soft light moves inside the cloud and fades. No stroke. |
| `gust` | 1 per schedule | 2 beats | Half a beat in, 1 beat held, half a beat out. Streams of light run faster and gain exactly one extra pass, so they rejoin the loop in step. Falling things lean 6 degrees further on an icon (start); on large objects the lean is section 2.3's law for the gust speed. |
| `flare` | 1 per schedule | 2 beats | A four-point star of light grows across the sun's glass and fades. The star is 15% brighter than the glass under it (start). |
| `sunbreak` | 1 per schedule | 2 beats | The sun's glow reaches past the cloud's edge and draws back. |
| `burst` | 2 per schedule | 1 bar | Showers only. Between bursts one lane rains. In a burst all lanes rain. |
| `twinkle` | 4 per schedule | 1 beat | One star's core rises to 140% and returns. |
| `drip` | Stated per object | 3 beats, then the fall | A bead grows for 3 beats, lets go on a beat, falls, and starts a `ring` where it lands. |
| `aurora.surge` | 1 per schedule | 1 bar | The curtain brightens by 20% (start) and the folds gain one extra pass. |
| `mercury.set` | On arrival only | 2 beats | The liquid runs from empty to its height and settles. |

### 4.5 The 39 icons

"Relative of" names the showcase in section 3 whose small relative the icon is. The icon's own weather runs at that kind's S. The name in code type is the `<name>` of the file `references/approved/icons/free/Weather App - Free <name> - 512x512.png`. Every medium icon also has `hover` and `turn` as ambient, and in the week row the rings of its plate (section 2.5); these are not repeated in each row.

| Code | Name, file | Relative of (S) | Leading | Supporting | Events | Small: the one motion | The eye should feel |
| --- | --- | --- | --- | --- | --- | --- | --- |
| I01 | Sunny, `sun` | `sunny` (1) | `rays` | `core` | `flare` | Rays turn | A slow warm wheel. |
| I02 | Mostly sunny, `mostly-sunny` | `partly_cloudy` (1) | `rays` | `core`. The small cloud slides ±0.02 m across the sun, once per loop; `vapour` inside it. | `flare` | Rays turn | Sun first, a cloud passing by. |
| I03 | Partly cloudy, `partly-cloudy` | `partly_cloudy` (1) | `vapour` in the cloud. The cloud slides ±0.02 m across the sun. | `rays` behind, `core` | `sunbreak` | Light slides in the cloud | A cloud drifting over a steady sun. |
| I04 | Mostly cloudy, `mostly-cloudy` | `cloudy` (1) | `vapour` in the big cloud | `core` where the sun peeks out | `sunbreak` | Light slides in the cloud | Grey, with the sun trying. |
| I05 | Cloudy, `cloud` | `cloudy` (1) | `vapour` in the front cloud | The back cloud slides ±0.015 m against the front one, once per loop | none | Light slides in the cloud | Two slow clouds, never still. |
| I06 | Clear night, `clear-night` | `clear_night` (1) | `gleam` along the crescent | none | none | Gleam crosses | A quiet moon breathing light. |
| I07 | Clear night, moon down, `stars` | `stars` (1) | `stars` | none | `twinkle` | Cores swell in turn | Stars taking turns. |
| I08 | Mostly clear night, `mostly-clear-night` | `partly_cloudy_night` (1) | `gleam` | `vapour` in the small cloud; it slides ±0.02 m | none | Gleam crosses | Moon first, a cloud passing by. |
| I09 | Partly cloudy night, `cloudy-night` | `partly_cloudy_night` (1) | `vapour` in the cloud | `gleam` on the crescent behind | none | Light slides in the cloud | A cloud drifting past the moon. |
| I10 | Mostly cloudy night, `mostly-cloudy-night` | `partly_cloudy_night` (1) | `vapour` in the big cloud | `gleam` where the crescent shows | none | Light slides in the cloud | Night cloud, a hint of moon. |
| I11 | Drizzle, `drizzle` | `rain` (0.5) | `beads` | `vapour` | none | Beads fall | Fine and soft, hardly falling. |
| I12 | Rain, `rain` | `rain` (0.5) | `drops`, 3 lanes, the centre lane lets go first | `vapour`. Each landing rings the bead of water on the plate. | `gust` | Drops fall | Steady rain, one drop after another. |
| I13 | Heavy rain, `heavy-rain` | `heavy_rain` (0.5) | `drops`, 5 lanes, lane period 0.5 beat, slanted as drawn | Dark `vapour`, fastest point 0.10 m/s (start) | `gust` | Drops fall | It is coming down hard. |
| I14 | Showers, `sun-shower` | `showers` (0.5) | `drops`, 3 lanes, in bursts | `rays` and `core` on the sun at top right; `vapour` | `burst`, `flare` | Drops fall | Rain that comes and goes in sunlight. |
| I15 | Showers at night, `showers-night` | `showers` (0.5) | `drops`, 3 lanes, in bursts | `gleam` on the crescent; `vapour` | `burst` | Drops fall | Passing rain under a moon. |
| I16 | Rain with a rainbow, `rain-rainbow` | `rainbow` (0.5) | `drops`, 3 lanes | `bow`, which arrives as 3.6 gives it for the size: at medium it lights along its arc in 1 beat with no head, at small it fades up over 1 beat; `vapour` | `sunbreak` | Drops fall | Rain, and light coming through it. |
| I17 | Thunderstorm, `thunderstorm` | `thunderstorm` (0.5) | `bolt` | Dark `vapour`. The bolt's light plays on the plate and water. | `lightning.strike`, `lightning.glow` | Bolt glow swells | Charged, waiting, then the strike. |
| I18 | Thunderstorm with sun, `thunder-sun` | `thunderstorm` (0.5) | `bolt` | Dark `vapour`; `core` on the sun | `lightning.strike`, `lightning.glow` | Bolt glow swells | A storm with the sun still out. |
| I19 | Thunderstorm at night, `thunder-night` | `thunderstorm` (0.5) | `bolt` | Dark `vapour`; `gleam` on the crescent | `lightning.strike`, `lightning.glow` | Bolt glow swells | A storm lit from inside at night. |
| I20 | Snow, `snow` | `snow` (0.5) | `flakes`, 3 lanes | White `vapour`, fastest point 0.03 m/s (start) | none | Flakes fall with the sway | Soft, slow to the eye, never in a line. |
| I21 | Blizzard, `blizzard` | `blizzard` (0.5) | `ribbons`, 8 passes per loop. The 3 flakes ride the ribbons from tail to curl, turning as they go. | `vapour` | `gust` | Light runs along the ribbons | Snow going sideways. |
| I22 | Rain and snow, `rain-snow` | `snow` (0.5) | 2 lanes of `drops` and 1 lane of `flakes` | `vapour` | none | All three fall; the flake sways | Two kinds falling two ways. |
| I23 | Sleet, `sleet` | `ice` (0.5) | `pellets`, 3 lanes | `vapour` | none | Pellets fall | Small hard beads that bounce. |
| I24 | Freezing rain, `freezing-rain` | `ice` (0.5) | `icicles`, 5 as drawn | `vapour` | `drip` (the part itself) | One bead runs down the icicles in turn | Clear ice, slowly dripping. |
| I25 | Windy, `wind` | `windy` (1) | `ribbons` | none | `gust` | Light runs along the ribbons | Air moving through glass. |
| I26 | Windy and cloudy, `wind-cloud` | `windy` (1) | `ribbons` | `vapour` in the cloud, streaming the way the ribbons run | `gust` | Light runs along the ribbons | A cloud being pushed along. |
| I27 | Fog, `fog` | `fog` (1) | `bars`, 3 | `vapour` in the cloud sinks toward the top bar | none | Bars slide | Layers sliding past each other. |
| I28 | Haze, `haze` | `haze` (1) | `bars`, 2, across the sun | `core`, at half strength behind the bars | none | Bars slide | A sun seen through thick air. |
| I29 | Smoke, `smoke` | `smoke` (1) | `strands`, 3 | `core` on the sun behind dims by 10% as each climb passes it | none | Light climbs the strands | Smoke rising across the sun. |
| I30 | Dust, `dust` | `dust` (1) | `grains` | none | `gust` | Light runs along the ribbons | Gritty air on the move. |
| I31 | Hot, `hot` | `hot` (1) | `core`, rising and falling by 10% (start) | `rays`; `thermo`, red, standing high | `flare`, `mercury.set` | Rays turn | Heat pressing outward. |
| I32 | Cold, `cold` | `cold` (1) | `crystal` | `thermo`, blue, standing low. A point of light runs out along one arm at a time. | `mercury.set` | Crystal turns | Still, sharp cold. |
| I33 | Tornado, `tornado` | `tornado` (0.5) | `funnel` | Dark `vapour` in the cloud, turning the same way | `gust` | Funnel turns | A tight, steady spin. |
| I34 | Hurricane, `hurricane` | `hurricane` (0.5) | `spiral` | White vapour flowing inward | none | Spiral turns | A slow, heavy wheel. |
| I35 | Tropical storm, `tropical-storm` | `hurricane` (0.5) | `spiral` | Thin vapour flowing inward | none | Spiral turns | The same wheel, lighter. |
| I36 | Northern lights, `aurora` | `northern_lights` (1) | `curtain` | The colour sliding upward | `aurora.surge` | Light slides along the curtain | A curtain in a slow draught. |
| I37 | Half moon, `half-moon` | `clear_night` (1) | `gleam` on the lit half | The clear dark half catches a thin rim light as the ball turns | none | Gleam crosses | Half a moon, quietly alive. |
| I38 | Gibbous, `gibbous-moon` | `clear_night` (1) | `gleam` | As I37 | none | Gleam crosses | Nearly full. |
| I39 | Full moon, `full-moon` | `full_moon` (1) | `gleam` across the whole pearl ball | none | none | Gleam crosses | A full, calm light. |

### 4.6 Rules for every icon, and their tests

- What the data drives (M7): the code shown comes from that hour's or day's forecast (`kit/spec/DATA.md`). The night codes are used when the sun is down at that hour. The moon codes follow the moon's lit share. The forecast wind of that hour or day sets the pass count of `ribbons` and `grains`. The number of drops, flakes and bars is fixed by the picture and does not change with data. An icon is never mirrored to show wind direction.
- One hero (M9): an icon is never the hero of a screen. Where a screen's hero is a thunderstorm, the icons on it use `lightning.glow` in place of `lightning.strike`.
- Small size: a cut-free icon shows only the motion in the "Small" column. It keeps no events.
- Test, nothing still: for each of the 39 codes at both sizes, a first frame is compared with the frames 0.3, 0.7, 1.1 and 2.0 beats after it, and at least one differs inside the icon's own square. The test asserts a mean difference above 0.5% of full scale.
- Test, loop: with events held off, the frame at any time and the frame one loop later are the same. The test asserts they match for each of the 39 codes at both sizes.
- Test, one motion: at small size, the moving area lies inside the named part and no moving feature is thinner than 1.5 CSS px. The test asserts both.
- Test, speed: a drop's fall from cloud base to plate takes 0.43 s, a bead 0.61 s, a flake 0.77 s, live and in the film alike (M4). The test asserts each within one frame.
- Test, faults: no two lanes on an icon let go on the same frame (rules out uniform streaks). No frame-to-frame change of a lane's seeded offsets (rules out reseed flicker). Icicles, flakes and the crystal let the sky show through (rules out opaque white ice). Fog bars travel sideways by at least 1.5 px (rules out fog that only thins in place). The test asserts each.

## 5. The 22 glyphs

A glyph is always small (M9). MEASURED, by matching the 22 names in the table below to `references/approved/icons/free/`: 22 glyph names come from 21 further files plus `Free wind`, which I25 Windy also uses, so the folder's 60 files are 39 weather and 21 other glyphs. The rules for all 22:

- One clear motion each, named in the table. No `hover`, no `turn`, no rings.
- What moves is at least 1.5 CSS px wide and travels at least 1.5 CSS px, and no more than 8% of the glyph's width.
- Each glyph has its own seeded starting point in the loop, so a row of glyphs never pulses together.
- No glyph flashes. Its light never changes by more than 15% of its brightest part, and never in less than half a beat.
- A glyph fires no event on its own. The three exceptions are in the table.
- `kit/spec/SCREENS.md` places seven of the 22 glyph names on its screens: `search`, `pin`, `drop`, `gauge`, `sunset`, `sunrise` and `wind`. Those move where SCREENS places them. MEASURED on Desktop 1: the four readings on Now carry `wind`, `drop`, `gauge` and `sunset`. The other fifteen (`bolt`, `clock`, `compass`, `crystal`, `eye`, `hail`, `layers`, `leaf`, `moonrise`, `moonset`, `star`, `thermometer`, `umbrella`, `uv`, `warning`) have no place on a screen in version 1 (`kit/spec/SCREENS.md`, section 13, Not in this version). They are built and move as the table gives, and each is judged on the family's own still, its file in `references/approved/icons/free/`. `clear-night`, where a screen uses it small, is a weather file (I06) and not one of the 22.

| Glyph | Shows | The one motion | Numbers | What the data drives (M7) | Reduced motion (M10) |
| --- | --- | --- | --- | --- | --- |
| `wind` | Wind | A band of light runs along the glass ribbons, tail to curl. | 2 passes per loop up to 7 mph, 4 from 8 to 18 mph, 8 from 19 mph (the steps of `ribbons`, 4.4). At 9 mph: 4. | Wind speed sets the passes. When gusts are at least 1.5 times the wind (17 against 9 is), one `gust` per schedule. | 1 pass per loop. |
| `compass` | Wind direction | The needle swings about its heading. | ±4 degrees (start), once per loop. | Heading = the way the wind blows toward: wind direction plus 180 degrees. Wind from 270 degrees points the needle to 90 degrees, east, as the arrow on Desktop 4 does. A new heading is reached in 2 beats. | Needle steady. Its tip glows once per loop. |
| `drop` | Humidity | A gleam slides down the drop from shoulder to tip. | Once per loop. | None. The number beside it carries the value. | Kept. |
| `gauge` | Pressure | The amber needle quivers about its mark. | ±2 degrees (start), once per 2 beats. | The needle's mark follows pressure on the scale of section 6.3. | Needle steady. Its tip glows once per loop. |
| `thermometer` | Feels like | The top of the amber liquid rises and falls. | 1.5 px, once per 4 beats. | Liquid height: 0°F at the bottom of the tube, 110°F at the top (start). `mercury.set` on arrival. | Still liquid. Glows once per loop. |
| `umbrella` | Chance of rain | The umbrella tips about its handle. | ±4 degrees (start), once per loop. | None. | Still. A gleam crosses the canopy once per loop. |
| `uv` | UV index | The light in the small sun's core rises and falls. | 10% (start), once per 4 beats. | None in version 1. | Kept. |
| `eye` | Visibility | A gleam crosses the pupil. The eye does not blink. | Once per loop. | None. | Kept. |
| `leaf` | Air quality | The leaf sways about its stem. | ±5 degrees (start), once per loop. | None in version 1. | Still. A gleam runs along the midrib once per loop. |
| `sunrise` | Sunrise | The arrow lifts and returns. | 1.5 px up, once per 4 beats. | None. The time beside it carries the value. | Arrow still. The half sun glows once per loop. |
| `sunset` | Sunset | The arrow sinks and returns. | 1.5 px down, once per 4 beats. | None. | As `sunrise`. |
| `moonrise` | Moonrise | The arrow lifts and returns. | 1.5 px up, once per 4 beats. | None. | Arrow still. The crescent glows once per loop. |
| `moonset` | Moonset | The arrow sinks and returns. | 1.5 px down, once per 4 beats. | None. | As `moonrise`. |
| `crystal` | Snowfall | The crystal turns as one rigid piece. | 60 degrees per loop; six arms alike, so the loop closes. | None. | Still. A gleam runs out along the arms once per loop. |
| `hail` | Hail | The balls fall from the cloud in turn. | Fall 0.43 s (S 0.5), one ball per beat. | None. | One ball per 2 beats. |
| `bolt` | Lightning | A low light crawls from the bolt's top to its tip. | Once per 2 beats. Never a strike. | None. | Glow once per loop. |
| `warning` | Warning | The light in the sign's mark rises and falls. It never goes out. | 10% (start), on beats 1 and 3 of each bar. | None in version 1: it has no place on a screen. | Once per loop. |
| `clock` | Time | A gleam circles the rim. | Once per loop. | The amber hands show the hour and minute of the time shown and move with it. It has no place on a screen in version 1. | Kept. |
| `pin` | Place | The light in the pin's centre rises and falls. | 10% (start), once per 4 beats. | None. | Once per loop. |
| `star` | Saved place | The glowing core rises and falls. | 10% (start), once per 4 beats. | One `twinkle` at the moment a place is saved. | Once per loop. |
| `layers` | Map layers | The three plates lift and settle one after another, bottom to top. | 1.5 px each, the wave once per loop. | None. | Plates still. A gleam crosses the top plate once per loop. |
| `search` | Search | A gleam circles the rim of the lens. | Once per loop. | None. | Kept. |

Tests for the glyphs: for each of the 22, a first frame is compared with the frames 0.3, 0.7, 1.1 and 2.0 beats after it, and at least one differs inside the glyph (asserts a mean difference above 0.5% of full scale); the frame at any time equals the frame one loop later with events held off; the `compass` heading equals wind direction plus 180 degrees within 1 degree at five sample directions; the `clock` hands match the time on screen within 1 minute.

## 6. The instruments

Each instrument is the hero of its own page and is large (M9). The rules they share:

- The sea, the sky and the light on the page follow the weather kind of the moment as section 2 sets them. Nothing falls in front of an instrument, and no showcase sculpture is on the page.
- The hour chart beside Wind, Humidity and Pressure (`kit/spec/SCREENS.md`, The five reading pages) is not a hero and not a control: no hour can be chosen on it. Its first column, NOW, is lit and stays lit. When the values change (new data, or a new time shown by the review menu or a film cue) each dot slides to its new height in 1 beat.
- The row of five tabs (Wind, Humidity, Pressure, Sun, Moon): the underline slides to the new tab in 1 beat, fast at first and slow to stop.
- The small relatives of the instruments are the glyphs `compass`, `drop`, `gauge`, `sunset` and the moon icons. There is no medium form.
- Planner's ruling, Dec 4, 2026: the readings an instrument shows by moving light (streams, travelling rings) are readings, like a needle, not air or water at real speed. They run a whole number of passes per loop. Reason: at the size of an instrument a 9 mph wind would cross in a tenth of a second, and M8 forbids anything faster than real. Fallback: if the look sample shows the steps too coarse, add steps; never make the count a fraction.

### 6.1 Wind

| Field | What must be true |
| --- | --- |
| Seen | Desktop 4, iPad 4, iPhone 4. A glass compass ring with tick marks and four pointed cardinal marks (N, E, S, W), glass swirls inside, and an arrow. |
| Leading | Light and fine bubbles stream through the rigid glass swirls the way the wind blows. For wind from the west they run toward the east, the way the arrow points. |
| Supporting | The arrow swings gently about its heading. The letter the wind comes from (W) stays lit. On a `gust` the streams quicken and the arrow swings wider. |
| Ambient | `hover` at full, `turn` at half (±1 degree) so the letters stay readable. Points of light slide round the tick marks, once per loop. The water under the ring is section 2's. |
| The eye should feel | A steady breath crossing the ring. The direction is clear before the letter is read. |
| Numbers and data (M7) | Arrow heading = wind direction plus 180 degrees (270 degrees gives 90 degrees, east). Streams: 1 pass per loop at 0 to 1 mph, 2 at 2 to 7 mph, 4 at 8 to 18 mph, 8 at 19 to 38 mph, 16 from 39 mph. The steps follow the Beaufort groups, STATED https://www.weather.gov/mfl/beaufort. At 9 mph: 4 passes, one every 2 beats. Arrow swing: ±(2 degrees + 0.5 degree for each mph the gusts exceed the wind) (start); at 9 mph gusting 17 that is ±6 degrees, once per 4 beats. A new hour's values are reached in 2 beats. |
| Loop and events (M5, M6) | Streams and swing are whole counts per loop. `gust`: 2 per schedule when gusts are at least 1.5 times the wind, else none; 2 beats; the streams gain exactly one extra pass and the swing doubles. |
| Reduced motion (M10) | Arrow steady on its heading. Streams at 1 pass per loop. No `gust`. |
| Tests | The arrow's mean heading over one loop equals wind direction plus 180 degrees within 1 degree. The pass count equals the step for the wind speed at 0, 5, 9, 25 and 45 mph. The streams change every frame (asserts no two frames in a row alike). |

### 6.2 Humidity

| Field | What must be true |
| --- | --- |
| Seen | Desktop 5, iPad 5, iPhone 5. A glass drop with gauge marks, water inside to the 71 mark, mist above the water and drifting off, a small drip at the tip. |
| Leading | The water inside. Its flat top sits at the humidity mark and rocks slowly, never a regular wave. |
| Supporting | The mist in the space above the water curls, gathers, and spills out and away to the right and down, as drawn. |
| Ambient | Bubbles rise through the water. A bead grows at the tip and falls (`drip`). `hover` and `turn` at full. The water under the drop is section 2's. |
| The eye should feel | Held water, heavy and calm, with damp air breathing off it. |
| Numbers and data (M7) | Water height = humidity, in percent of the marked height (71% reaches the 71 mark). The top tilts ±1.5 degrees (start), once per 4 beats, with a second, slower sway of ±0.5 degree once per loop laid over it. Mist amount = 1 minus (temperature minus dew point) ÷ 30°F, held between 0 and 1 (start); at 64° and 54° that is 0.67. Mist drifts at 0.05 m/s (start) and always travels; it never fades in place. A bubble crosses the water's height in 3 beats (start). A new hour's level is reached in 2 beats, slow to start and slow to stop, and the top rocks once more as it arrives. |
| Loop and events (M5, M6) | Rock, sway, mist and bubbles depend only on the loop position. `drip`: none below 40% humidity, 2 per schedule from 40% to 59%, 4 from 60% to 79%, 8 from 80%. At 71%: 4, one every 2 bars. The bead falls under gravity at the page's S and starts a `ring` on the sea (section 2). |
| Reduced motion (M10) | Level steady. Mist at half speed. No `drip`. |
| Tests | The water top's mean height equals humidity within 1% of the marked height at 20%, 50%, 71% and 95%. The mist's centre of mass moves at least 2 px in any 2 beats (rules out fog that only thins in place). The water top is not a single sine wave (asserts two rates present). |

### 6.3 Pressure

| Field | What must be true |
| --- | --- |
| Seen | Desktop 6, iPad 6, iPhone 6. A glass ring with tick marks and pointed marks, a thin needle pointing straight up, a ribbed glass disc at the centre, LOW at the left and HIGH at the right. |
| Leading | The needle. It rests on its mark and is never dead still. |
| Supporting | Rings of light travel across the ribs of the centre disc: outward when pressure is rising, inward when it is falling, standing and gently swelling when it is steady. The glass disc itself does not move. |
| Ambient | `hover` at full, `turn` at half. Points of light slide round the tick marks, once per loop. The water is section 2's. |
| The eye should feel | A fine instrument at rest, alive at the tip of the needle. |
| Numbers and data (M7) | The scale is that of `kit/spec/SCREENS.md`, R20: needle angle from straight up = (pressure minus 29.92 in) × 60 degrees per 1.00 in, to the left for lower and to the right for higher, stopping at 75 degrees either way. At 29.92 the needle is straight up, as on Desktop 6. The needle quivers ±0.4 degree (start), once per 2 beats. Trend is the word R20 gives: rising when the change over the past 3 hours is +0.02 in or more, falling when it is -0.02 in or less, steady between. On the showcase day it is +0.01 in, steady. Rings on the disc: 4 per loop when rising or falling. |
| Loop and events (M5, M6) | Quiver and rings are whole counts per loop. `needle.tap`: on arrival and each time the reading changes (new data, or a new time shown), never on its own schedule; 2 beats; the needle passes its new mark by 3 degrees and settles back once. The film can cue it. |
| Reduced motion (M10) | Needle steady; its tip glows once per loop. Rings swell in place. `needle.tap` becomes a 1-beat fade to the new angle. |
| Tests | The needle's mean angle equals the formula within 0.5 degree at 29.42, 29.92 and 30.42 in (30 degrees left, upright, 30 degrees right), and is 75 degrees at 31.42 in. The rings run inward, stand and run outward at a 3-hour change of -0.02, +0.01 and +0.02 in. |

### 6.4 Sun

| Field | What must be true |
| --- | --- |
| Seen | Desktop 7, iPad 7, iPhone 7. A glass arch with tick marks rising from the sea, its left foot at sunrise (5:32 AM) and its right foot at sunset (8:30 PM), an amber glass sun on the arch, a bright gold path of light on the water. |
| Leading | The amber sun on the arch, at the true point of the day, with the light in its core rising and falling. |
| Supporting | The gold path on the water under the sun, broken and moved by the water (section 2). `flare` on the sun's glass. |
| Ambient | Points of light run along the arch's tick marks, outward from the sun both ways, once per loop. The arch stands in the sea and does not `hover`; the sun on it does, at half. Rings at the arch's two feet are section 2's. |
| The eye should feel | The day's whole path in one look, and the sun low and warm near its end. |
| Numbers and data (M7) | Place along the arch = (time now minus sunrise) ÷ (sunset minus sunrise). At 7:42 PM that is 850 of 898 minutes, 0.947 of the way. In the sky the sun moves 15 degrees per hour (360 degrees in 24 hours); on the arch it moves too slowly to see, so the core light (6%, once per loop, (start)) and the water carry M1. Outside sunrise to sunset the sun rests just under the water at the nearer foot as a glow beneath the surface, and the arch's feet show the next sunrise and the sunset just past (`kit/spec/DATA.md` 3.7, D43). Passing sunset or sunrise, the sun sinks or rises through the water line and starts one `ring`. |
| Loop and events (M5, M6) | Core light and tick lights are whole counts per loop. `flare`: 1 per schedule in daylight, 2 beats, as in 4.4. |
| Reduced motion (M10) | Core light kept. No `flare`. Tick lights at 1 per loop. |
| Tests | The sun's centre lies on the arch at the stated share within 0.5% of the arch's length at five times of day. At night the sun's centre is below the water line. |

### 6.5 Moon

| Field | What must be true |
| --- | --- |
| Seen | Desktop 8, iPad 8, iPhone 8. A glass ball with a lit pearly crescent on the right, glass stars inside the ball (three on Desktop 8, four on iPhone 8), a soft glow on the water. |
| Leading | The lit crescent: a `gleam` moves along it, and its edge holds still while the ball turns under it. |
| Supporting | The stars inside the ball shift a little against each other as the ball turns, and their cores take turns to brighten. |
| Ambient | `hover` and `turn` at full. The glow on the water is section 2's. |
| The eye should feel | A thin moon in a clear ball, quiet, with small lights alive inside. |
| Numbers and data (M7) | Lit share of the ball's face = the moon's lit share (21% at the moment), on the right when waxing and on the left when waning. The light that makes the crescent is fixed in the scene; the ball's ±2 degree `turn` does not move the lit edge. Star cores: 15% (start), each once per loop, evenly spaced through the loop. |
| Loop and events (M5, M6) | `gleam`, `turn` and cores are one per loop. `twinkle`: 4 per schedule, 1 beat, one star at a time. |
| Reduced motion (M10) | `gleam` at half brightness. Cores kept. No `twinkle`. No `turn`. |
| Tests | The lit share of the ball's face equals the moon's lit share within 2 points at 0%, 21%, 50% and 100%. The lit edge moves less than 1 px over a loop. Each star differs by the M1 test of 11.1. |

## 7. The other screens' objects

Icons that ride on these objects move as section 4 says for medium size. To keep one hero per screen (M9), an icon that is not the screen's hero fires only `twinkle`, `lightning.glow`, `sunbreak` and `drip`; the exceptions are stated in each block.

### 7.1 The hour ring (iPad, iPhone)

| Field | What must be true |
| --- | --- |
| Seen | iPad 1 and iPhone 1; part of the `rainbow` unit, the look sample, where it is first made (Planner's ruling, Dec 4, 2026; `kit/03-METHOD.md`, The parts register and fallback chain). A thin glass ring with tick marks, upright and facing the camera, standing in the scene in front of the showcase; the showcase is seen through its opening. It is one rigid ring, the same real size on both layouts: the radius of its centre line is 0.22 m. Where it stands on each layout (its distance from the camera and its height over the water) is in The camera (section 12). As seen, its centre line is a circle of radius 183 CSS px round (598, 370) on iPad and of radius 120 CSS px round (195, 456) on iPhone; starting numbers. Between the two layouts it slides and rises as a whole and keeps its size. On both layouts twelve hour sculptures ride on the ring, one at each hour's clock position; iPad shows twelve labels and iPhone six. A lit white point labelled NOW sits on the ring at the clock position of the time now (at the lower left at 7:42 PM). The point of light is the ring's hand. |
| Leading | The showcase inside the ring is the screen's hero (section 3). Of the ring's own parts the NOW point leads: its light swells on beat 1 of every bar. |
| Supporting | The hour sculptures. Each moves as its icon does at the size it is drawn (4.1). MEASURED by eye on a grid of 10 CSS px laid over the pictures: they are about 25 to 30 CSS px wide on iPhone 1 and about 35 to 50 on iPad 1. So on iPhone, and on iPad wherever one is drawn at 48 CSS px or less, each is small and shows its one clear motion. Where one is medium its `hover` starts one hour-step later in the loop than its neighbour's, so a slow wave runs round the ring. |
| Ambient | A point of light runs once round the ring's tick marks per loop. The showcase's weather is seen through the ring and lands on the water beyond it; the ring's rim catches the light of a `lightning.strike` and of the sun. The ring itself does not `hover` or `turn`. |
| The eye should feel | The hours standing round the weather like a dial, turning too slowly to see, alive at every hour. |
| Numbers and data (M7) | The twelve hour sculptures stand 30 degrees apart on both layouts. The hour h stands at the clock position of h, clockwise from the top (8 PM at eight o'clock), as `kit/spec/SCREENS.md`, screen 1, gives it. The ring's glass does not turn. The NOW point travels round the ring with the clock, 30 degrees per hour (0.5 degree per minute) on both layouts, too slowly to see. The twelve sculptures are the twelve whole hours after the time now. When the NOW point, travelling with the clock, passes an hour's position, that hour has passed: on the next bar line its sculpture leaves by `unform` and the hour twelve later arrives in the same position by `form`. While the hours are turned (9.5) no sculpture leaves or arrives, the word NOW stays at the clock position of the time now, and the point of light stands at the hour shown. Each sculpture's code comes from that hour's forecast. NOW point: 15% (start). |
| Loop and events (M5, M6) | With the clock held, the ring's lights and the sculptures close every loop. The sculptures fire only the events named at the top of this section. |
| Reduced motion (M10) | At the hour the passed sculpture changes to the new one by a 1-beat fade. Sculptures keep their reduced icon motion. The NOW point swells once per loop. |
| Tests | On iPad and on iPhone twelve hour sculptures are on the ring, each at 30 degrees × its hour clockwise from the top, within 1 degree; iPad shows twelve labels and iPhone six. The point of light's angle equals the clock position of the time shown within 1 degree (231 degrees at 7:42 PM), and the word NOW is at the clock position of the time now. The first sculpture after the NOW point, clockwise, is the next whole hour. The ring's real radius is the same on both layouts within 0.5%. The rain's landing line is above the ring's lowest point in the frame (asserts it lands beyond the ring), and no drop is drawn in front of the ring's glass. |
| Fallback | Planner's ruling, Dec 4, 2026: if the ring cannot stand in the scene and be framed as `kit/spec/SCREENS.md` gives it, the ring is drawn in its own space over the scene with the same light and no image in the water. Reason: the ring's place on the screen is the interface's and must hold. |

### 7.2 The platforms row

| Field | What must be true |
| --- | --- |
| Seen | Desktop 1, iPad 1 and iPhone 1: seven glass plates in the sea, one per day, an icon above each. The row is on all three layouts of Now; on iPad and iPhone it lies below the ring. Sizes, starting numbers, set in The camera (section 12): a plate is drawn 132 CSS px wide on desktop (0.086 m, 0.68 m from the camera), 112 on iPad (0.062 m, 0.80 m) and 49 on iPhone (0.056 m, 1.01 m); plates stand 165, 137 and 54 CSS px apart. The plates lie on the water, so their real width differs by layout; inside a move between layouts, and only there, each plate and its icon ease to the new size as one whole (The camera; the one named exception to rigid glass). Part of the `rainbow` unit, the look sample, where it is first made, as the ring of 7.1 is (Planner's ruling, Dec 4, 2026; `kit/03-METHOD.md`, The parts register and fallback chain). The plate itself, how it floats and the rings round it, is section 2.5. |
| Leading | Nothing in the row leads; the showcase is the hero. TODAY's plate carries a lit rim, steady. No rim moves. |
| Supporting | The seven icons, each moving as section 4 says for medium size. |
| Ambient | `hover` starts one seventh of a loop later from each plate to the next, so a slow wave crosses the row left to right. Rings round each plate (section 2.5). Things that fall from an icon land on its plate and ring it. MEASURED by eye on a grid of 10 CSS px laid over iPhone 1: the icons over the 49 px plates are about 35 CSS px wide. So on iPhone each is small (M9) and moves as 4.1 says for small size: its one clear motion, no `hover`, no wave. |
| The eye should feel | Seven small weathers standing in the same sea, each quietly its own. |
| Numbers and data (M7) | Each icon's code, and the pass count of any `ribbons`, come from that day's forecast. Hover: the icon rises 3% of its height and its plate's rim brightens 15% in half a beat (start). Pressed: the icon sinks 2% and one `ring` leaves the plate, then This week opens (section 9.4). A day is not a control of its own state: every day opens This week (`kit/spec/SCREENS.md`, R17). |
| Loop and events (M5, M6) | Closes every loop. On desktop and iPad the thunderstorm icon (MON on Desktop 1) may fire `lightning.strike` once per schedule, its light kept to its own plate and reflection. This is the one exception to the rule at the top of this section. Planner's ruling, Dec 4, 2026; reason, without its strike the thunderstorm icon reads as a plain dark cloud; fallback, if it pulls the eye from the hero on the look sample, it drops to `lightning.glow`. When the hero is itself a thunderstorm the icon uses `lightning.glow` only. |
| Reduced motion (M10) | No wave, no hover lift. Icons keep their reduced motion. Pressed is a 1-beat brightening of the rim. |
| Tests | On all three layouts each of the seven icons differs by the M1 test of 11.1. On desktop and iPad no two icons are at the same point of `hover` on any frame, and drops from a rain icon end on its plate, not on the sea beyond it. |

### 7.3 Tonight: the ribbon and the hour sculptures

| Field | What must be true |
| --- | --- |
| Seen | Desktop 2 (9 hours), iPad 2, iPhone 2 (5 hours); the `tonight` unit. A long clear glass tube across the sea, shaped like the night's temperature line, bubbles inside it, an hour sculpture above each hour, and the tube's colours on the water: pink at the left, blue in the middle, gold at the right toward sunrise. |
| Leading | The ribbon is the hero. A soft bead of light travels inside the tube from the left end to the right end, the way the night runs, once per loop. Each hour sculpture catches a `glint` as the bead passes under it. |
| Supporting | The hour sculptures, as icons at medium size. The sculpture for the hour now is at full strength; the others at half the `hover` and half the event rate. |
| Ambient | Fine bubbles inside the tube: each is born at a seeded point, drifts half an hour-step to the right in 1 bar, and fades (start). The gold glow at the sunrise end rises and falls by 5% (start), once per loop. The colours on the water move with the water (section 2). The tube does not `hover`. |
| The eye should feel | The night as one line, with a quiet light walking through it toward morning. |
| Numbers and data (M7) | The tube's height above the water at each hour follows that hour's temperature (62°, 61°, 60°, 59°, 59°, 58°, 58°, 57°, 57° and on). Gold begins where sunrise (5:32 AM) falls on the line. The glass is rigid: when the forecast or the place changes, the old ribbon leaves by `unform` and the new one arrives by `form`, overlapped inside 1 bar. |
| Loop and events (M5, M6) | The bead, the bubbles and the glow close every loop. `glint`: one per sculpture per loop, half a beat. `twinkle` in the star clusters: 2 per schedule. |
| Reduced motion (M10) | The bead becomes a glow resting at the hour now, swelling once per loop. Bubbles at half count. |
| Tests | The tube is lowest at the hour with the lowest temperature and its heights keep the order of the temperatures. The bead passes sculpture number i of n at loop position i ÷ n within one frame. |

### 7.4 This week: the pillars

| Field | What must be true |
| --- | --- |
| Seen | Desktop 3, iPad 3, iPhone 3; the `week` unit. Seven round-topped glass columns standing in the sea, a white wisp of vapour and bubbles inside each, small rings at each foot, an icon above each. |
| Leading | The row of pillars is the hero. In each a white wisp climbs from foot to top; the pillar for TODAY leads, at full brightness, the others at 70% (start). |
| Supporting | The icon above each pillar, as section 4 at medium size. What falls from a rain or snow icon lands on the pillar's round top; rain gathers into beads that slide down the glass and leave by `drip`. |
| Ambient | Bubbles rise inside each pillar. Rings at each foot (section 2). Icons `hover` one seventh of a loop apart. The pillars do not `hover`. |
| The eye should feel | Seven days standing like lit glasses of weather, the warm days taller. |
| Numbers and data (M7) | A pillar's height above the water follows that day's high (84°, 86°, 88°, 91°, 85°, 74°, 79°: SUN is tallest, TUE shortest); the exact heights are in `kit/spec/SCREENS.md`. The glass is rigid: a pillar changes height only by rising or sinking through the water as a whole, at no more than 5% of its height per beat, slow to start and slow to stop, with one `ring` at its foot. Each wisp climbs its pillar once per loop, so taller pillars' wisps move faster. A bubble climbs in 3 beats (start). |
| Loop and events (M5, M6) | Wisps and bubbles close every loop. `drip`: on rainy days only, 2 per schedule. The thunderstorm icon (MON) uses `lightning.glow` only. |
| Reduced motion (M10) | Wisps at half brightness, same speed. No rising or sinking: a new height arrives by a 1-beat fade. No `drip`. |
| Tests | The pillars' heights keep the order of the highs. Each pillar's inside differs by the M1 test of 11.1. No pillar's width or outline changes while its height changes (asserts rigid glass). |

### 7.5 Places: the domes

| Field | What must be true |
| --- | --- |
| Seen | Desktop 16, iPad 16, iPhone 16 (two by two, with page dots); the `places` unit. One glass bell jar per saved place, each on a glass plate in the sea, each holding that place's weather. |
| Leading | The dome of the place now on screen (Denver) is the hero and moves at full medium strength. The other domes move at half the `hover`, half the speed of light and vapour, and half the event rate. Falling things keep their real speed in every dome; their lane period doubles. |
| Supporting | Inside each dome, the weather of its kind as the matching icon moves at medium size. Seen on Desktop 16: Denver, rain falling inside, drops beading on the inside of the glass and sliding down it. Nampa, a sun with `rays` and `core` and a warm haze drifting across the dome. Seattle, a cloud over fog pooled on the plate, the fog creeping round the foot of the glass. Atlanta, a dark cloud with violet light inside. New York, a crescent with `gleam` and stars. |
| Ambient | The sea's light slides over each dome's glass as the water moves. Rings round each plate (section 2.5). Domes do not `hover`; what is inside them does. |
| The eye should feel | A shelf of small weathers under glass, each one true to its city, one of them yours. |
| Numbers and data (M7) | Each dome's kind, its day or night, and its numbers come from that place's data at that place's own local time. All domes share one motion clock. Beads on the Denver glass: 6 at any time (start), each slides its length in 2 bars and leaves by `drip`. Seattle's fog travels round the dome's foot at 0.03 m/s (start). Hover: the dome's rim brightens 15% in half a beat. Pressed: one `ring` leaves its plate. iPhone page dots: the page slides in 2 beats, fast at first and slow to stop, and the domes keep moving as they slide. |
| Loop and events (M5, M6) | Every dome closes every loop. Atlanta: `lightning.glow` 4 per schedule; `lightning.strike` 1 per schedule, its light seen on the inside of the dome and on its plate only. |
| Reduced motion (M10) | Icons' reduced motion inside each dome. Pages change by a 1-beat fade. No `lightning.strike`. |
| Tests | Each dome's kind matches its place's data. Each dome differs by the M1 test of 11.1. The fog's features travel at least 2 px in 2 beats. Across the whole screen no two flashes start within 3 beats of each other (2.1). |

### 7.6 Search

| Field | What must be true |
| --- | --- |
| Seen | Desktop 15 and iPad 15: a glass drop list under the search field, over a dimmed Now. iPhone 15: a full screen with the keyboard. Each row carries a cut-free icon. The first row is lit. |
| Leading | The lit row. Its light moves to the row under the pointer, finger or arrow key in half a beat, fast at first and slow to stop. |
| Supporting | The list arrives by `form` in 2 beats; its rows fade up top to bottom a quarter beat apart. Results that change while typing cross-fade in half a beat; rows never jump. |
| Ambient | On desktop and iPad the Now behind dims evenly to 0.72 of its brightness, a starting number (MEASURED on the approved pictures: about 0.70 on Desktop 15 and 0.73 on iPad 15). The camera holds and the scene does not move: nothing behind the list changes place when it opens or closes. The scene keeps moving in itself: its weather keeps falling under the dim. Each row's icon keeps its one small motion. The text cursor's light falls to 40% and returns once per beat; it never goes fully out. |
| The eye should feel | A calm sheet of glass laid over a world that has not stopped. |
| Numbers and data (M7) | Each row's icon is that place's code now. On iPhone the keyboard rises in 2 beats and the list sits above it. Closing takes 2 beats: rows fade, the list leaves by `unform`, the dim lifts. |
| Loop and events (M5, M6) | The row icons close every loop. No events fire on this screen's own parts. |
| Reduced motion (M10) | The list, the keyboard and the dim change by a 1-beat fade. The lit row moves at once. |
| Tests | With the list open, the dimmed Now differs by the M1 test of 11.1 and the count of falling drops in it is unchanged from before the list opened. Outside the list and the field, the picture with the list open equals the picture with it closed at the same motion time, darkened to 0.72: nothing has moved, within 1 px, and the mean brightness is 0.72 of the closed picture's within 0.03. Each row icon shows only its one motion. |

## 8. The map and the Storm page

### 8.1 Rules for the whole map

- There is one live map: a rigid glass slab in the shape of the lower 48 states, standing in the sea. The slab never moves, bends or `hover`s. The layer chosen is the hero of the screen (M9); the `map` unit.
- Two clocks, as M2 says. The time shown (the knob on the time bar) decides where clouds, rain, storms, colours and the edge of night are. Motion time keeps everything alive while the time shown stands still.
- Planner's ruling, Dec 4, 2026, the map clock: marks that show flow on the map (wind streaks, drifting mist) move as if 1 beat were 1 hour, and the time bar plays at 1 hour per beat. For motion the slab's width counts as 2,800 miles. Reason: at true scale a 20 mph wind would take about 140 hours to cross the slab and nothing would be seen to move; M8's "never sped up" governs weather seen at life size, and the map is a model of the country over hours with its own stated clock; it is one of the two named exceptions to M8 (the other is wind drawn as light in rigid glass, 4.4). Fallback: if the flow reads as rushed on the map's look, streaks become still glass marks with a band of light running along each, a whole number of passes per loop stepping with wind speed, as `ribbons` in 4.4.
- Clouds and storm cells on the map are medium (M9) and move as the icons of section 4 do. City chips and labels are small.
- Change of layer: the old layer's glass leaves by `unform` and the new one's arrives by `form`, overlapped inside 2 beats. The slab, the sea, the chips, the time bar and the edge of night stay and keep moving.
- Known shortfall, not a target: on the approved pictures the four layers do not sit on exactly the same outline. The build uses one slab for all four.

### 8.2 The map's parts

| Part | Seen | Leading | Supporting and ambient | Numbers and data (M7) | Loop, events, reduced motion |
| --- | --- | --- | --- | --- | --- |
| Rain layer | Desktop 9, iPad 9, iPhone 9 | Under each rain cloud, fine rain falls to the slab and makes a moving patch of blue-white light on the glass. | The clouds' `vapour`. The storm cloud's violet light. A fog bank that travels along the Pacific Northwest coast. The sea round the slab (section 2). | Rain under a cloud falls as `drops` in 4.4 (S 0.5). Lanes and the brightness of the rain light follow the rain rate: light (to 0.10 in per hour) 3 lanes, moderate (to 0.30) 5, heavy (above 0.30) 8 (start). The three classes are STATED at https://ftp.cptec.inpe.br/chuva/read_me/alcantara/eq_disdrometer/esp_thies/thies_manual.pdf. Fog travels at the map clock's wind. | Closes every loop with the time shown held. Events: storm cells only (below). Reduced: lane period doubles; fog at half speed. |
| Temperature layer | Desktop 10 | The light inside the slab, blue where cold through amber to red where hot. Slow swells of light, each about a tenth of the slab wide, drift through the colour. | The colour's glow on the sea beside the slab, moved by the water. | Colour at each point follows the temperature there. Swells rise and fall by 4% (start) and drift 1% of the slab's width per beat (start). | The swell pattern depends only on the loop position. No events. Reduced: swells rise and fall in place. |
| Wind layer | Desktop 11 | Bright glass streaks flow over the slab along the wind, faster and longer where the wind is stronger, curling where it curls (the swirl by the Great Lakes). | Wind chips (Omaha 21 mph south, Atlanta 18 gusts 70). The sea. | A streak moves (wind in mph ÷ 2,800) of the slab's width per beat: 21 mph is 0.75% per beat, 70 mph is 2.5%. Length = 3 beats of travel (start). Each streak is born at a seeded point at a fixed point in the loop, fades in over 1 beat, lives 4 to 8 beats, fades out over 1 beat. Streaks ride at two or more heights over the relief. | Births are fixed in the loop, so it closes. `gust` where gusts are at least 1.5 times the wind (Atlanta): 2 per schedule, 2 beats, local streaks at the gust speed. Reduced: streaks stand still and a band of light runs along each, 1 pass per loop. |
| Cloud layer | Desktop 12 | The `vapour` inside the glass cloud banks, flowing along each bank's shape; in the spiral by the Great Lakes it flows inward along the arms. | The banks' shadows and reflections on the slab. The sea. | Cloud cover at each point sets where banks stand and how thick their vapour is (Chicago and Seattle 100%, Atlanta 96%, Denver 70%). Vapour's fastest point 0.06 m/s (start). | Closes every loop. No events. Reduced: vapour at half speed. |
| Time bar | Desktop 9 to 12, all sizes | The knob. At rest its light swells on beat 1 of each bar. | The track, dark blue for night turning amber for day. The hour labels. | Play: the knob runs from NOW through the next 24 hours in 6 bars, 1 hour per beat, at constant speed; each hour label lights as the knob passes it, on the beat; it holds at the end for 2 beats and returns to NOW in 6 beats at a constant 4 hours per beat, the limit of 9.5 (Planner's ruling, Dec 4, 2026. Reason: a return of 24 hours in 1 bar is 6 hours per beat, over that limit. Fallback: if the limit of 9.5 is halved, the return takes 12 beats at 2 hours per beat, the knob rests 2 beats at NOW, and one play is 10 bars). One play is 8 bars. Between forecast hours every field is blended, so nothing jumps at the hour. A cloud bank slides as a whole along its track; where its size changes by more than 20% it re-forms (`unform` and `form` overlapped in 1 beat). Dragging the knob: section 9.5. | At rest closes every loop. In the film the bar is not played through: the cue sheet moves the knob for as many beats as the shot has, at no more than 4 hours per beat (9.5). Reduced: play steps one hour per beat by cross-fade; the knob still moves. |
| Edge of night | All four layers | The soft band where day ends, pink on its day side, dark with city lights beyond. | City-light specks on the dark side take turns to brighten (`twinkle`, 8 per schedule across the map). As the edge passes a city its specks fade up over 2 beats. | The band lies where the sun is between the horizon and 6 degrees below it at the time shown. It moves west at 15 degrees of longitude per hour (360 degrees in 24 hours), about 795 mph at 40 degrees north (15 × 69.17 miles × cosine of 40 degrees). At rest it moves too slowly to see. With the time bar playing it crosses the slab, about 58 degrees of longitude, in under 4 beats. | Specks close every loop. Reduced: no `twinkle`; specks swell once per loop. |
| City chips | All four layers | The chosen chip (Denver): its larger dot swells on beat 1 of each bar. | Every other chip's dot swells once per bar, each from its own seeded start. Chips are fixed to their points on the slab. | Numbers on a chip follow the layer and the time shown. While the time bar plays a number changes on the beat by a quarter-beat cross-fade; digits never roll. Hover and pressed: section 9.6. | Closes every loop. Reduced: dots swell once per loop. |
| Storm cells | Rain layer; up to 8 | Each cell's dark glass cloud holds a moving violet light (`lightning.glow`) and strikes (`lightning.strike`); the light shows on the slab under it. | Rain under the cell as the rain layer's heavy class. On hover the cell's glow rises 15%. | A cell stands where its storm is at the time shown and moves only when the time shown moves (the Atlanta storm, NE at 25 mph). Across the whole map at most one `lightning.strike` per bar, shared among the cells in a seeded order, never two within 3 beats (the screen's one timetable, 2.1). | `lightning.glow`: 4 per schedule per cell, a slow swell of the violet light with no stroke. Reduced: no strike; glow once per loop. Tapping a cell: section 9.4. |

On iPhone the map opens on the region round the current place (iPhone 9: the Mountain West) with the layer row near the foot. The parts move the same way. Panning follows the finger one for one and everything on the slab keeps moving while it pans.

Tests for the map: with the time shown held, every layer differs by the M1 test of 11.1 and equals itself one loop later. A streak's speed equals wind ÷ 2,800 of the slab's width per beat within 10% at 10, 21 and 70 mph. Streak speed and count differ between a calm and a windy region (rules out a uniform overlay). During play the knob is on an hour label at each beat within one frame, and no frame differs from the one before by more than a set step (rules out a jump at the hour). The edge of night lies where the sun's height is 0 degrees at five times within 1% of the slab's width. Chips do not move against the slab.

### 8.3 The Storm page: the sculpture

| Field | What must be true |
| --- | --- |
| Seen | Desktop 13, iPad 13, iPhone 13; the `storm` unit; large; relative of `thunderstorm` (S 0.5). A tall glass thundercloud made of clustered glass bubbles: a wide flat top, a narrow tower, a dark base. Lightning inside the tower. A curtain of rain and hail from the base onto a wet glass map slab. A glass measuring rod at the right marked 10,000 to 50,000 ft. A dusk horizon. |
| Leading | The lightning inside the tower. Between strikes a violet light crawls up through the tower (`lightning.glow`). On a `lightning.strike` the branches inside the glass light for 2 or 3 strokes, and the light reaches the flat top and the wet slab. |
| Supporting | Vapour inside the glass bubbles climbs the tower and spreads outward under the flat top. The curtain of rain and hail falls from the base, leans with the wind, and lands on the slab's wet film with rings and crowns (section 2). Hailstones bounce. |
| Ambient | `hover` and `turn` at half (±0.5% and ±1 degree), so the top stays level with its mark on the rod. A point of light climbs the rod's marks once per loop; the mark level with the storm's top stays lit. The sea and sky are section 2's. |
| The eye should feel | A great storm held in glass, lit from inside, with real weight coming out of its base. |
| Numbers and data (M7) | Shape: from the storm's radar profile, or its top height alone as the fallback (`kit/spec/DATA.md`). Top: level with its height on the rod (50,000 ft). Fall: from rest over the drawn gap G from base to slab at the scale of section 2, time = square root of (2 × G ÷ 9.81 m/s²), doubled at S 0.5; for G = 0.036 m (section 12.8, a starting number), 0.086 s real and 0.17 s shown. Hailstone size on screen follows the hail size (1.00 in); hail falls 25 mph or more in the open air, STATED https://www.nssl.noaa.gov/education/svrwx101/hail/, but over this gap it falls as the rain does and differs by bouncing, to 20% of the gap (start). Curtain lean: by the lean law of section 2.3, from the wind reported at the storm's place, toward the way that wind blows, never more than 60 degrees. Curtain: three or more depths, with different drop sizes and lane starts. Vapour's fastest point 0.10 m/s (start). |
| Loop and events (M5, M6) | Vapour, curtain and rod light close every loop. `lightning.strike`: 8 per schedule on seeded beats, never two within 3 beats; live that is 15 per minute, which at S 0.5 stands for 30 per minute. Severe storms generally exceed 30 flashes per minute, STATED https://hal.science/hal-00162338/document. `lightning.glow`: 8 per schedule; on this page it is the violet light crawling up the tower and has no stroke. `gust`: 2 per schedule, shaped as in section 3 (1 beat in, 2 held, 3 out); the curtain leans as section 2.3's law gives for the gust speed (70 mph), held to 60 degrees. The film can cue any of them. |
| Reduced motion (M10) | No `lightning.strike`. `lightning.glow` rises and falls over 2 bars and changes no part of the frame by more than 10% of full brightness. No `gust`. `hover` and `turn` off. Falling weather as section 1 sets for M10. |
| Tests | The storm's top is level with its height mark within 1% of the rod's length. In any one second no more than three strokes, and the frame's mean brightness never rises more than 10% in a stroke. Light from a strike is absent outside the sculpture, the curtain and the slab's reflection (asserts no full-frame white). The curtain holds three depths and no two lanes let go on the same frame. Rings or crowns appear on the slab within one frame of each landing. The curtain's lean equals section 2.3's law within 2 degrees at 0, 9 and 70 mph. |

### 8.4 The Storm page: the warning sheet

| Field | What must be true |
| --- | --- |
| Seen | Desktop 14 and iPad 14: a dark glass sheet at the left with an X. iPhone 14: a dark glass sheet from the bottom with a grab bar and an X. The scene behind does not move. On desktop and iPad the sheet stands at the left and the storm stands right of centre, clear of it. On iPhone the sheet covers the lower part of the storm and its top stays in view above the sheet, as on iPhone 14. |
| Arrives | In 2 beats, fast at first and slow to stop: from the left edge on desktop and iPad, from the bottom on iPhone. The camera holds and nothing in the scene changes place. The sheet's text fades up over the second beat. |
| While open | The storm keeps moving behind and beside the sheet. The scene is not dimmed outside the sheet's own shadow. The storm's `lightning.strike` rate halves, to 4 per schedule, so the words can be read. The storm is seen bent through the sheet's glass edge. The sheet carries no glyph in version 1 (`warning` is built and unplaced, section 5). |
| Leaves | By the X in 2 beats, the reverse of arriving. On iPhone the sheet also follows a downward drag one for one; let go past 30% of its height it leaves, otherwise it springs back in 1 beat. |
| Reduced motion (M10) | The sheet arrives and leaves by a 1-beat fade. |
| Tests | With the sheet open, the picture outside the sheet and its shadow equals the picture with the sheet closed at the same motion time (nothing moved, within 1 px), and the storm still differs by the M1 test of 11.1. The sheet's arrival ends on a beat within one frame. |

## 9. Moves between things

### 9.1 The words for how a move goes

| Word | Plain meaning |
| --- | --- |
| `settle` | Fast at first, slow to stop. Three quarters of the way is covered in the first half of the time. |
| `swell` | Slow to start and slow to stop. |
| `spring` | As `settle`, but it passes its mark by no more than 5% and comes back once. |
| `steady` | Constant speed. Only for things that follow a clock or a finger. |
| `form` | How rigid glass arrives, in 2 beats. It never grows from nothing. Beat 1: vapour gathers out of the air into the object's outline. Beat 2: the glass clears from its core outward, and its first point of light lands on the next beat. The object's own weather starts as the glass clears. |
| `unform` | The reverse, in 2 beats. Beat 1: the glass clouds over into vapour. Beat 2: the vapour thins away. Nothing new is born from the object once `unform` starts; what is already in the air finishes its fall at its own speed. |

### 9.2 Laws for every move (M11)

- There is one sea and one sky. They are never cut, reset or redrawn from the start. Motion time never restarts.
- Nothing in the air is removed. When a weather ends, no new drops or flakes are born and the last ones land.
- Live, a touch is answered within one frame (9.6) and the move starts at once. The move is lengthened by up to 1 beat so that it ends on a beat. In the film every move starts and ends on the beat its cue names.
- Where the two ends have different S, the time scale eases across the move (section 2.1); it never steps.
- Events are held off during a move and start again on the first beat after it. `bow.shoot` is part of the move that brings `rainbow`, not an event of the schedule, and is not held off (3.6).
- Where a move moves the camera, it starts from and ends at the rest values The camera (section 12) gives for the screen and layout at each end. This section gives the length and the ease; The camera gives the places.
- On iPad and iPhone a sideways swipe on Now, outside the ring's band, is place to place. Dragging a large object to turn the view is for pointer devices only (`kit/spec/SCREENS.md`, R10).
- Reduced motion (M10): every move becomes a 1-beat fade from the old screen to the new. Nothing slides, grows or travels, and the camera does not move. The weather keeps falling through the fade.

### 9.3 The moves

| Move | Length | What happens, beat by beat | Ease | What the weather does meanwhile |
| --- | --- | --- | --- | --- |
| Opening, first launch | 2 bars | Beat 1: the icon's deep blue fills the frame, the glass cloud holds where the icon was, and the place and the temperature are there in type from the first frame when data is on hand; numbers are never held back for the show. Beats 2 to 4: the blue opens into the sky of the hour, the water comes in under it, and the cloud becomes the kind's sculpture by `form` (where the kind's sculpture is the cloud, the glass stays). Beat 5: its weather starts; the first drops reach the sea about half a second later and ring it. Beats 5 to 8: what belongs to the kind arrives (for `rainbow`, `bow.shoot` of 3.6 launches on beat 7 and lands on beat 8, so the bow is at rest as the opening ends) and the rest of the interface arrives by `form`, a quarter beat apart, in the order `kit/spec/SCREENS.md` gives: condition, readings, hours, week, the tab pill last. Any tap or key ends the opening at once. With no data by the end of beat 4 the cloud stays a cloud and the `first-open` state of `kit/spec/SCREENS.md` holds. | `swell` for the sky and the light; `bow.shoot` as 3.6 gives it; `form` as defined | The cloud's `vapour` moves from the first frame. The water moves from the frame it comes in. Rain begins on beat 5 and does not stop. |
| Opening, later launches | 2 beats; none when the app is come back to within 30 minutes | Beat 1: the blue opens into the sky and the water, and the cloud becomes the kind's sculpture. Beat 2: its weather starts and the interface arrives. | `swell` | As above; rain begins on beat 2. |
| Opening, film | 2 beats, then 2 bars | The icon is pressed on the cue `home:tap` and swells until its blue fills the pane on `opens:arrive` (2 beats; section 10, the home screen). The 2 bars from `opens:arrive` are the first-launch opening above. | `swell` | As above. |
| Kind to kind | 1 bar, from a bar line in the film | Beat 1: the old weather stops being born and the old glass clouds over into vapour. Beat 2: the same vapour moves into the new outline. Beat 3: the new glass clears and the new weather starts. Beat 4: all settles. The sky, the light and the water's state cross over the whole bar; where the date or the camera's heading differs between the two, the sky crosses over and no travel of the sun or moon and no turn of the camera is drawn. If both kinds use the same sculpture, the glass stays and only the weather, the light and the water change. | `swell` | The last of the old weather lands during beats 1 and 2. The new begins on beat 3. The water never stops. |
| Place to place | 1 bar | Started by choosing a place on Places (a dome), in Search or on the Map, or on iPad and iPhone by a sideways swipe on Now outside the ring's band (`kit/spec/SCREENS.md`, R50). The sea and the horizon stay; it is the same sea. Beat 1: the old place's sculpture slides off the way of the swipe and clouds over. Beat 2: the new one gathers from the other side; the numbers cross-fade. Beat 3: it clears and its weather starts. Beat 4: all settles. The sky crosses over to the new place's hour, kind and heading within the bar; no travel of the sun or moon and no turn of the camera is drawn. During a swipe the sculptures follow the finger one for one until let go. | `settle` for the slide, `swell` for the sky | As kind to kind. If both places have the same kind, the sculpture and its weather stay and never stop; only the numbers, the sky and the wind's lean change. |
| Screen to screen | 1 bar between screens; 2 beats for tabs, sheets and lists | Something always travels from the old screen to the new; 9.4 says what. The rest of the old screen leaves by `unform` in beats 1 and 2 and the rest of the new arrives by `form` in beats 3 and 4. | `swell` for what travels and for the camera | The water and sky are shared and never stop. Weather on the old screen stops being born on beat 1; weather on the new starts as its glass clears. |
| Size to size | Live: follows the window's edge every frame, with a 2-beat re-flow when a size boundary of `kit/spec/SCREENS.md` is crossed. Film: the change has no length of its own. The phone's pane is the whole frame on `sizes:phone`, it reaches iPad size on `sizes:ipad` and desktop size on `sizes:desktop`. Each step ends on its cue and takes the time between the cues in `cut/cues.json`, never less than 2 beats. | The camera goes from one layout's rest values to the next (The camera), so the showcase is seen at its new place and size as one rigid whole. Phone to tablet: the pane widens; the ring keeps its size and slides and rises as a whole to its iPad place (The camera); both layouts carry the same twelve hour sculptures at the same clock positions, 30 degrees apart, so none arrives or leaves; the six labels iPhone does not show fade up as the ring reaches its iPad place. Tablet to desktop: the first six hour sculptures lift off the ring, travel to the hours list and settle there at list size as the cut-free icons; the rest and the ring leave by `unform`; the bow of `rainbow` eases to its size without the ring (3.6); the readings and the platforms row slide to their desktop places. In both steps each plate and its icon ease to the new layout's size as one whole. Wider to narrower is the reverse. | `swell` | The weather never stops: the same drops keep falling through the whole change, on the same seeds, and motion time runs on. |
| Hour to hour | 1 bar, or the hours moved ÷ 4 in beats where that is more | A change of hour on the same date at the same place, as a move of its own (the return to now of 9.5, the review menu, a film cue): the sun or the moon travels its true path and the sky follows, at no more than 4 hours per beat (9.5). A change of date or of place is not this move: there the sky crosses over within that move's own length and no travel is drawn. | `swell` | Keeps falling. If the kind changes on the way, kind to kind runs inside the move. |
| Dragging the hours | As long as the finger is down; lands on a beat | See 9.5. | `steady` under the finger, `spring` on letting go | Keeps falling at its own speed and never runs backward. |
| Hover and pressed | Hover half a beat; pressed within one frame; release 1 beat | See 9.6. | `settle` in, `spring` out | Unchanged. An object's place in its loop is never changed by a touch. |
| Scroll | Follows the finger; the stop takes up to 2 beats | See 9.7. | `steady` under the finger, `settle` to the stop | Unchanged; it keeps falling behind the panels. |

### 9.4 Screen to screen: what travels

| From, to | What travels |
| --- | --- |
| Now to Tonight | The camera goes from the rest values of Now to those of Tonight (The camera). The hour sculptures (from the ring on iPad and iPhone; from the hours list on desktop, growing from list size to medium) travel to their places above the ribbon, which arrives by `form` beneath them. The showcase sculpture draws back and becomes the first hour sculpture. |
| Now to This week | The camera goes from the rest values of Now to those of This week (The camera). The seven icons of the platforms row rise, and their pillars rise out of the sea beneath them as rigid wholes. The plates sink under the water. |
| Now to Wind, Humidity, Pressure or Sun | The camera goes from the rest values of Now to the instrument page's (The camera). The reading's glyph (`wind`, `drop`, `gauge`, `sunset`) travels to the centre and the instrument arrives round it by `form`. The showcase leaves by `unform`. |
| Instrument to instrument (tabs) | The camera holds. Nothing travels across the screen. In 2 beats the old instrument clouds over and its vapour clears into the new one. The sea and the chart's frame stay. |
| Now to Map | The camera leaves its rest values on Now and ends at the Map's own camera (The camera): it rises and comes to look down. The slab rises out of the sea as a rigid whole. The showcase sculpture is seen smaller and smaller and becomes the map's cloud over the place now on screen. |
| Map to Storm | The storm cell that was tapped. The camera goes from the Map's rest values to the Storm page's (The camera), falling toward the cell; the cell grows in the frame; on beat 3 its glass clears into the Storm sculpture's detail; on beat 4 the measuring rod arrives by `form`. The slab under the cell becomes the Storm page's slab. |
| Storm to Warning | The warning sheet (section 8.4), 2 beats. The camera holds and the scene does not move. |
| Places to Now | The chosen dome's glass lifts off its plate and clears away while the camera goes from the rest values of Places to those of Now (The camera), moving in. The weather that was inside it is the showcase. |
| Any screen to Search | The camera holds and the scene does not move. The list (section 7.6), 2 beats. Choosing a row closes the list, then place to place. |
| Going back | The same move run the other way. |

### 9.5 Dragging the hours

- Where: on iPad and iPhone a drag that starts inside the hour ring's band, by finger or by pointer, turns the hours (`kit/spec/SCREENS.md`, R50). The point of light labelled NOW is the hand: the drag carries it round the ring, 30 degrees per hour on both layouts. The ring's glass does not turn and the hours keep their clock positions (7.1). The time shown is the clock position of the point. It runs from the time now forward to the last hour the ring carries, never into the past and never beyond that hour. On the Map the knob of the time bar follows the drag, on every layout.
- Desktop Now has no control that changes the hour shown. Its hours are the hours list, six rows that open Tonight as one control, and the hour columns of the reading pages are not controls (`kit/spec/SCREENS.md`, screen 1 and The five reading pages). On desktop the hour shown changes only by the review menu, by `time` in the address or by a film cue, and that change is the hour-to-hour move of 9.3.
- The time shown follows the finger one for one. On Now the point of light, the numeral and the condition follow at once, and the showcase, the sky and the water follow as the next lines say. What Now shows in type while the time shown is not now (the numeral, the condition and the date line; the feels line and the note are not shown) is in `kit/spec/SCREENS.md`, screen 1. The word NOW stays at the clock position of the time now; the point of light stands at the hour shown.
- Planner's ruling, Dec 4, 2026: the time the world is shown at (the sun, the moon, the sky and its light) never moves faster than 4 hours per beat, a starting number. This is the one limit on how fast the sky's hour may change; section 2.3 points here. If the finger is faster, the sky trails and catches up at that rate after letting go (12 hours behind takes 3 beats). Reason: an earlier build showed that a day passing in half a second reads as flicker. Fallback: if 4 hours per beat still reads as flicker on the look sample, it is halved.
- The camera's heading holds while the hours are dragged (The camera).
- When the kind at the time shown changes, the showcase changes kind in a short form of 2 beats (cloud over and move, then clear). Only one change runs at a time. While the finger moves faster than 2 hours per beat the sculpture stays as vapour, and clears into the kind under the finger when it slows.
- Motion time runs on throughout. Falling weather keeps its speed and direction even when the hand is dragged back toward now.
- Letting go: the point settles on the nearest whole hour, or on the time now when that is nearer, with `spring`, landing on the next beat. In the film it lands on the beat its cue names (`hand:turn`).
- The way back to now: a tap on the word NOW (a 44 px target); a change of place or of screen; or `motion.hourHoldBars` bars after the last touch (8, a starting number: one schedule). The return is the hour-to-hour move of 9.3; under reduced motion it is a 1-beat fade. The hour shown is not in the address: a reload shows now.
- Tests: with a scripted drag from now to the last hour the ring carries in 1 beat, the sky's brightness changes by no more than 4 hours' worth per beat; motion time is unbroken; drops never move upward; the settle ends on a beat within one frame. A drag backward past the word NOW leaves the time shown at now. With the hours turned and no touch, the time shown is now again `motion.hourHoldBars` bars after the last touch; a tap on the word NOW starts the return within one frame.

### 9.6 Hover and pressed

- Both come from a state the app sets, never from the browser's own hover, so a recorded frame shows them exactly.
- Hover, in half a beat: a medium object rises 3% of its height as a rigid whole and its rim brightens 15% (start). Small things brighten only.
- Pressed, within one frame: the object sinks 2% and a ring of light spreads over the glass from the point touched, taking 1 beat. In the film this ring is the touch itself if no hand is shown.
- Release: back to rest in 1 beat with `spring`.
- Test: with the state set by script, the object's rise and brightening are present on the frame half a beat later, and its `hover` phase is unchanged after release.

### 9.7 Scroll

- Panels follow the finger one for one. The scene behind moves as one rigid whole at 30% of that (start), by shifting the frame; the camera stays level and does not tilt (The camera). Its weather keeps falling.
- Let go, the panels glide and stop with `settle` in up to 2 beats. At either end they pass the edge by no more than 5% and `spring` back in 1 beat. In the film the stop lands on the beat its cue names.
- The Warning sheet and the Search list are not such panels: while either is open, or is scrolled inside itself, the scene does not move (8.4, 7.6).
- Reduced motion: the scene behind does not move with the panels.
- Test: during a scripted scroll the count of falling drops in the scene is unchanged and the cut check of section 11.2 passes.

A move that ends on `rainbow` carries `bow.shoot` as 3.6 says. Planner's ruling, Dec 4, 2026: in a move of 4 beats or more (the first-launch opening, kind to kind, place to place, hour to hour, a screen change into Now) the bow launches 2 beats before the move's end, so that it lands on the move's last beat and is at rest as the move ends; in a shorter move (the opening on later launches, a tab change of 2 beats) it launches on the move's last beat and comes to rest after it. Where both ends are `rainbow` the bow stays. A move that takes `rainbow` away thins the bow from its end back to the cloud over its first 2 beats. With reduced motion the bow fades up over 2 beats where it stands, starting when the move's own 1-beat fade ends; on a first launch that is the end of the fade from the blue.

## 10. The film-only objects

In the film every frame is drawn from its frame number. The bar is the music's bar: a track's tempo need not be constant, so each bar's start and length come from `cut/MAP.json`; the present track's is constant (MEASURED, 1.3), and code still reads each bar from the map, so a change of track changes no code. Lengths below are in the music's bars and beats. A moment of the film is named by its cue's name in `cut/cues.json`; the bar each cue stands on is in `kit/spec/FILM.md` and `cut/cues.json` and nowhere in this file. Camera moves are allowed. Which camera moves are the film's own is in The camera (section 12); their numbers are in `kit/spec/FILM.md`. The flash limit of M10 still holds. The home screen and the pane belong to the unit `stage`, the phone to `street`, the three devices to `desk`.

| Object | Seen | Leading | Supporting | Ambient | Cues and numbers |
| --- | --- | --- | --- | --- | --- |
| The home screen | On the phone held up in the street: dark glass icons, and the app's icon the one in colour, labelled `Weather`. The app's icon is the build's own render of its glass cloud on the deep sky. Working pictures, not targets: `references/drafts/pictures/Weather App - Home Screen iPhone - 1179x2556.png` and the street storyboard, Film Stills The Street, in the same folder. | The app icon: `vapour` drifts in its cloud, and a `glint` crosses it on the bar before the tap, to draw the eye. | The tap: the icon is pressed as in 9.6, then swells (the camera moves into it) with `swell` until its blue fills the pane; the other icons slide outward and fade as it passes. Then the opening of 9.3. | A slow sheen crosses the dark icons, one icon per bar. The street's lights slide over the phone's glass. | The tap is the cue `home:tap`; its contact frame is on the beat that cue names. No cue of the present sheet carries `"snap": "hit"`: the track has no drums before `opens:arrive`, and its grid is within 3 ms of every played hit (MEASURED by the planner, Dec 4, 2026), so a cue on the grid is on the hit. The swell runs from there to `opens:arrive` (2 beats). `glint`: half a beat. The cloud's `vapour` as in 4.4. |
| The phone | The `street` unit: a hand holding the phone up on a wet evening street with soft round lights behind, in the light `kit/spec/FILM.md` gives the street. Film Stills The Street is a working picture for the framing of hand and phone, not a target. | The phone's screen, which is the app itself drawn at that film frame. | The hand and phone move with the walk: a rise and fall of 0.4% of the frame's height on every beat (start), easing to rest over 1 bar before the tap. The thumb scrolls and swipes; what it touches follows it one for one. | The lights behind drift past with the walk and slow as it stops. The wet ground's reflections move. The screen's light falls on the thumb. | Taps, scroll stops and swipes land on the beats the cue sheet names (`cut/cues.json`). Fallback, if a believable hand cannot be made: the phone is held by nothing, keeps the same movement, and each touch shows as the ring of light of 9.6. |
| The pane that changes size | The `stage` unit: a frosted-glass stage with one clear pane. The phone's pane is the whole frame on `sizes:phone`; it reaches iPad size on `sizes:ipad` and desktop size on `sizes:desktop`. Each step ends on its cue (`sizes:phone`, `sizes:ipad`, `sizes:desktop`) and takes the time between the cues in `cut/cues.json`, never less than 2 beats. | The pane's edges, and inside them the size-to-size move of 9.3. | The frosted stage shows a soft blurred echo of the app's colours, moving as the app moves. A line of light runs round the pane's edge once per loop. | Slow drifts of light across the frost. | Each step goes with `swell`, ends on its cue and takes the time between the cues, never less than 2 beats. The pane's corners keep each device's roundness until the pane meets the frame. The weather never stops inside the pane. |
| The three devices on a desk | The `desk` unit, `references/approved/film/Weather App - Desk Scene - 2816x1584.png`: a monitor in the centre, an iPad at the left, an iPhone at the right, a dark desk, a violet glow behind, all three showing Now. Brandon, Dec 4, 2026, 12:56 PM MT: "I really like that scene that you showed where it was like the three devices sitting on a desk. I definitely want that in the video showcase." | The three screens showing one weather: the same place, the same time shown and the same motion time, so rain lands and lightning strikes on all three in the same frame. | Until the move into the monitor that ends the part (`kit/spec/FILM.md`), the camera pushes in slowly, no more than 3% per bar (start). Each screen's light and weather show in the desk's surface beneath it. | The violet glow behind rises and falls by 5% (start), once per 2 bars, peaking on the bar line. | The room is dark on `desk:dark` and the lightning is the cue `desk:strike`. The move into the monitor is `desk:dive`. Any event cued here fires on all three screens at once. |
| The real-data line | The film's text over the one shot that plays a recorded day (`film.realDataShot`; `kit/spec/FILM.md`): the words of `film.realDataLine`, alone, with nothing written under them or beside them. Drawn by the film's own layer, like the prompt; no part of the app, of the loop or of the loop's screenshot. | None: it is type, not an object. | None. | None. It moves nowhere and nothing in it moves; the shot under it keeps moving. | It fades up over the half beat that ends on its cue and is at full strength on the cue. It is gone with the next cut, with no fade before the cut. Planner's ruling, Dec 4, 2026. Reason: words that must be read arrive on a beat and then hold still. Fallback: none needed. |

Tests for the film-only objects: each object differs by the M1 test of 11.1 (the real-data line is type and is not held to it: its place and size are the same on every frame that shows it, it is at full strength on the frame of its cue, and the first frame after the next cut does not show it); the three desk screens are fed the same frame number and the same time shown (asserts equal values on every frame); falling drops are present inside the pane on every frame of each size step; every cue (each tap, scroll stop and swipe among them) starts on its cued beat within one frame; a cue that carries `"snap": "hit"` is tested against the map's hit, and the present sheet has none.

## 11. How motion is proven

Every test runs on the real page with both clocks fed from a frame number (M2), at 60 frames per second, live bar length unless the line says film. A test line states what is asserted; a picture looked at by eye is not a test. The tests written under each table in sections 2 to 10 run as well; this section adds one test per law and the checks for the named faults.

### 11.1 One test per law

| Law | What the test asserts |
| --- | --- |
| M1, nothing is still | On the view `raw` (`kit/04-LOOK.md`, 9. Diagnostic views): for every object on every screen at every size: a first frame is compared with the frames 0.3, 0.7, 1.1 and 2.0 seconds after it, and at least one of them differs from it inside that object's own region by more than the noise floor (the difference between two draws of the same frame, which must be 0). Small things: the differing part is at least 1.5 px across. Planner's ruling, Dec 4, 2026: four gaps are sampled and not one. Reason: a motion that repeats every 1 or 2 beats shows the same frame 2 beats later. Fallback: none needed. |
| M2, two clocks | With the device's own clock frozen, then set forward a day, every frame drawn from a given frame number is unchanged. With the time shown held and motion time advanced, the sun, moon and sky do not move; with motion time held and the time shown advanced, no drop moves. |
| M3, pure function | Frame N drawn on a fresh page, frame N drawn after playing frames 0 to N, and frame N drawn after frame N + 500 are the same picture, pixel for pixel, for N chosen in every unit. |
| M4, bars and beats | Every event and every move starts within one frame of a beat (in the film every cue starts on its cued beat within one frame; a cue that carries `"snap": "hit"` is tested against the map's hit, and the present sheet has none), at the live bar (4 s) and at the film's bars as `cut/MAP.json` gives them. The time a drop takes to fall, and a ring's speed over the water, are the same in seconds at both bar lengths, within one frame. |
| M5, loops close | On the view `raw` (`kit/04-LOOK.md`, 9. Diagnostic views): with events held off and the time shown held, the frame at t and the frame at t plus 2 bars are the same for every object. With events on, the frame at t and at t plus 8 bars are the same. Checked at three values of t. |
| M6, events can be cued | For every event named in sections 2 to 10: a cue sheet line fires it and its first frame is the frame of that bar and beat. With the natural schedule held off, none fires uncued over 8 bars. |
| M7, motion follows the data | Fed set values, each link reads back within its stated margin: wind direction and speed against the lean of rain and the Wind arrow; rain rate against the count of drops; cloud cover against the amount of cloud; place and instant against the sun's and moon's positions; and every "Numbers and data" line in sections 4 to 8. Each is run at three values, never one. |
| M8, real speed | A tracked drop, bead, flake and ring move the distance their law gives at the kind's S between two frames 0.1 s apart, within 10%. No weather seen at life size moves faster than at S = 1. The two named exceptions keep their own clocks and are tested against them, within 10%: the map, whose flow marks and time bar run at 1 hour per beat (8.1 and the time bar of 8.2); and wind drawn as light in rigid glass, a reading that makes a whole number of passes per loop set by the wind speed (`ribbons` in 4.4, and the Wind instrument in 6.1). |
| M9, one hero | On each screen the summed frame-to-frame change inside the hero's region is larger than inside any other object's region, measured over one schedule. No non-hero object fires an event outside the list at the top of section 7 and the exceptions its blocks state. No motion on a small thing is finer than 1.5 px. |
| M10, comfort | With reduced motion asked for: over every move, the camera and every panel hold their place and the change is a fade of 1 beat; no `lightning.strike` fires; `hover` and `turn` stay on every object whose own block does not turn them off (the icons of 4.4 and the Storm sculpture of 8.3 do). Always, film included: in any one second no more than three strokes; no stroke raises the frame's mean brightness by more than 10%; no frame is more than half white. |
| M11, no hard cuts | Across every move of section 9, run from every screen and at every size: the cut check of 11.2 passes; motion time has no step; the number of falling drops or flakes in the air never reaches 0 unless both ends of the move have none; no object appears or vanishes in a single frame. |

One event has a test of its own here, because it draws a thing along a fixed shape. `bow.shoot` (3.6), run on the three layouts through the first-launch opening, through kind to kind into `rainbow` and from a cue: no pixel of the bow is lit before the launch beat; the first lit pixel is within 3 px of where the bow's circle passes behind the edge of the glass, on the side away from the sun; on every frame every lit pixel of the bow lies within 2 px of the band of the fixed circle of 3.6; the lit length never shrinks; the head never passes the bow's end; the head reaches the end within one frame of the beat after the launch; on desktop a `ring` starts at the foot within one frame of that beat and the image in the water is whole half a beat later; the bow's brightness is back at its resting value within one frame of 2 beats after the launch; no frame's mean brightness is more than 10% over the frame before the launch. At medium scale no head, ring or image is drawn; with reduced motion the bow's lit length is whole from the first frame and only its brightness rises, over 2 beats. The pixel margins are starting numbers.

### 11.2 Checks for the named faults

Planner's ruling, Dec 4, 2026: these faults are named because earlier builds made them. Each has a check that fails the build. The numbers are starting numbers for the margins, tuned once in Phase 3 and then fixed.

| Fault | What the check asserts |
| --- | --- |
| Uniform parallel streaks at one depth | Among the drops in one frame of any raining object: at least three depths; drop size, speed and lean each vary by at least 20% between smallest and largest; no two lanes let go on the same frame. |
| A flat overlay of weather | At least one drop per loop passes behind a nearer object (the ring, a platform, the sculpture's own edge) and one passes in front of the far water. Rain is absent where there is no cloud above it. |
| Fog that thins in place | Tracked features in fog, mist and vapour move across the frame; the fog's centre of brightness travels at least 2% of the frame's width per loop and returns. No fog changes only by getting fainter. |
| Rain meets water with nothing | Within one frame of every landing on water or the slab at large scale there is a `ring`, and for drops of 1.2 mm and over a `crown` (2.2); there the count of rings equals the count of landings. On a wet plate and all other water at medium scale (2.2, Scales) each drop group has one soft packet within one frame of its first landing, and no crown is asked for. |
| Sine-wave ripples | A ring starts at a point, spreads at the speed section 2.2 gives, and fades; rings from two landings cross. No region of water holds evenly spaced straight wave lines for a whole loop. |
| Opaque white ice | Through every ice, frost and icicle object, the sky or water behind is visible and shifted (asserts the region is not a flat white of more than 10% of the object's area). |
| Reseed flicker | The cut check below; and the set of drops in the air one frame after any move, drag or resize is the same set, one frame older. |
| Anything still | The M1 test, per object, per size. |
| Stutter | Between each pair of frames a tracked drop, a tracked ring and the hero's `hover` each move by their law's amount within 10%; no frame repeats and none is skipped. |
| Floating, weightless falls | A tracked drop's speed grows as it falls (later half of the fall faster than the first half); a flake's does not. |
| Stretching glass | The outline of every rigid glass object keeps its proportions within 0.5% at every frame, moves included, and its size in the world within 0.5% at every frame outside a move between layouts. Inside such a move the plates alone, each with its icon, change size, as one whole (The camera). |
| The cut check | No frame differs from the frame before by more than 10% of full brightness over more than 25% of the picture, except the first frame of the app. |

### 11.3 What is still unknown

| UNKNOWN | What settles it, and when | What happens for each outcome |
| --- | --- | --- |
| The drawn sizes The camera does not give: each hour sculpture's and each list icon's size in CSS px on each layout, and the size boundaries | `kit/spec/SCREENS.md` and the blockout, Phase 2 (engine and blockout) | Speeds on screen follow from the scale in 4.2 with no change to this file. Anything drawn at 48 CSS px or less follows the small-size rules of 4.1; anything larger moves as medium. |
| Every number marked (start) | The eye on the look sample, Phase 3 (look sample) | Tuned numbers replace the starting ones here, and carry to the other kinds in the same proportion. |
| Whether snow at 0.77 s per fall on an icon reads as calm | The eye on the look sample's platform row, Phase 3 | If it reads fast, section 2.1's fallback scale applies to all kinds together; one kind is never slowed alone. |
| How many hours apart the forecast's map frames are | `kit/spec/DATA.md`, Phase 0 (ground truth) | 1 hour or less: the time bar plays as in 8.2. Coarser: the map eases between frames over the beats between them and the knob still moves 1 hour per beat. |
| Whether a storm's radar profile is on hand, or only its top height | `kit/spec/DATA.md`, Phase 0 | Profile: the Storm sculpture's shape follows it. Top only: the fallback shape of 8.3. |
| Where each named cue falls in the film | `kit/spec/FILM.md` and `cut/cues.json` give each named cue its place on the film's track; the builder proves the map of the music again in Phase 1 (rough cut) | Lengths in this file are in bars and beats and do not change. This file names cues, not bars, so a change of track or of cut changes nothing here. |
| Whether a believable hand can be made for the street | The `street` unit, Phase 4 (remaining units) | Yes: the hand of 10. No: the phone held by nothing and the ring of light for each touch. |

The other open measurements stand with their sections and are not repeated here: "Open measurements in sections 1 to 3" at the end of section 3, and "Open measurements in section 12" at the end of section 12.

## 12. The camera

Every other section of this file says where a thing moves. This section says where it is seen from. Sections 2, 3, 7, 8, 9 and 10 point here for every rest value of the camera.

How to read it. A row is a y in CSS px of the layout's reference frame, counted down from the top edge; a column is an x counted from the left edge. A box is written x0 to x1 by y0 to y1. Every figure in this section is a starting number unless it is called a ruling. A figure this section names by a key is in the `camera` block or the `world` block of `config/showcase.json`, and there the config wins. A figure it gives with no key is this file's own, and the build keeps it as a named setting in its code (`kit/05-ARCHITECTURE.md`, The config). The ids under `camera`: `<layout>` is `desktop`, `ipad` or `iphone`. `<screen>` is the screen's address without its slash: `tonight`, `week`, `wind`, `humidity`, `pressure`, `sun`, `moon`, `map`, `storm`, `warning`, `search`, `places`; the four Map layers share `map`, and Now is `camera.now`. `<hero>` is `hourSculpture`, `ribbon`, `pillars`, `instrumentRing`, `drop`, `archWide`, `archNarrow`, `ball`, `domes`, `storm` or `rod`. Warning and Search hold one line for each layout and no figures of their own: `sameAs`, which is `storm` for Warning and `underneath` for Search. A box is held as `x0`, `x1`, `y0`, `y1`; where a table gives two rows for one thing, the key holds both in a list. The planner's working sheet that solved the figures is `camera.py`, kept with the three framing reports in `references/drafts/reports/`. It is a record and not a build tool: the build writes its own solver in Phase 2 (engine and blockout) and proves it against the table of 12.2.

### 12.1 What the camera fixes

- The three reference frames are those of `kit/spec/SCREENS.md`, The three reference frames: desktop 1408 × 792, iPad 1194 × 834, iPhone 393 × 852 CSS px. Each layout has its own rest values on each screen.
- Planner's ruling, Dec 4, 2026: the camera is level on every screen but the Map. The horizon is put at its row by shifting the frame (an off-centre projection), never by tilting the camera. Reason: a tilted camera makes upright things lean toward each other, and the pictures show the ring, the pillars, the rod and the dome walls upright from edge to edge. Fallback: none.
- The projection's axis meets the frame at the horizon row and at the hero's centre column. On Now that column is 672 on desktop (47.7% of the width), 595.5 on iPad (49.9%) and 196 on iPhone (49.9%) (`camera.now.<layout>.axisX`). So the camera looks straight at the hero, level, and the frame is cut out of the picture round that point.
- What a rest value is: for one screen on one layout, the horizon's row, the axis column, the focal length in CSS px, the camera's height over the resting water and its distance from the hero. 12.2 gives them for Now, 12.6 to 12.8 for the other screens.
- Focus. Planner's ruling, Dec 4, 2026: the camera focuses on the front of the hero's glass. Nothing in front of the hero is soft. Softness grows with distance behind it and is the same in the live app and in `capture`. Its one number is `camera.farSoftPx.<layout>`, the width of the softening at the horizon in CSS px on the reference frame. Starting numbers 4, 4 and 3 (desktop, iPad, iPhone); they are the planner's and are not measured. Reason: it is what the approved pictures show, as `kit/04-LOOK.md`, 4. The lens and camera, reads them by eye; and one rule for the live app and `capture` keeps the app and the film the same picture. The look sample (Phase 3) sets them beside `showcase-rainbow` and `desktop-01`.
- Test `level-horizon`: 12.15.

### 12.2 Now

MEASURED Dec 4, 2026, on pixel grids laid over `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png`, `ipad/Weather App - iPad 01 Now - 2388x1668.png` and `iphone/Weather App - iPhone 01 Now - 1179x2556.png`, by the planner and again by the three framing readers; the readings agree within about 3 px. The first three rows of the table are what is seen. The rest is solved from them.

| | Desktop 1408 × 792 | iPad 1194 × 834 | iPhone 393 × 852 |
|---|---|---|---|
| Sculpture's box, CSS px (`camera.now.<layout>.box`) | 449 to 895 by 122 to 394 | 452 to 739 by 246 to 426 | 100 to 292 by 377 to 497 |
| Horizon row (`camera.now.<layout>.horizonY`) | 492 | 471 | 498 |
| Platform row: row, plate width, pitch, CSS px | 643, 132, 165 | 715, 112, 137 | 698, 49, 54 |
| Camera's height over the resting water, m (`camera.now.<layout>.heightM`) | 0.098 | 0.136 | 0.227 |
| Focal length, CSS px, and the vertical field (`camera.focalPx.<layout>`) | 1046 (41.5°) | 1433 (32.4°) | 890 (51.2°) |
| Distance to the sculpture, m (`camera.now.<layout>.distanceM`) | 1.41 | 3.00 | 2.78 |
| CSS px per mm at the sculpture | 0.74 | 0.48 | 0.32 |
| Row where the sculpture's rain lands | 565 | 536 | 571 |
| Half the horizontal field | 33.9° (32.7° left, 35.1° right, because the axis column is left of centre) | 22.6° | 12.5° |

- The formulas, with the sculpture 0.60 m wide and its lowest point 0.23 m over the resting water (2.1; `world.sculptureWidthM`, `world.sculptureLowM`):
- Height = 0.23 − (horizon row − the box's bottom row) × 0.60 ÷ the box's width in px. It does not depend on the focal length.
- Distance = focal length × 0.60 ÷ the box's width in px.
- Px per mm at the sculpture = the box's width in px ÷ 600.
- The rain's landing row = the box's bottom row + 0.23 × the box's width in px ÷ 0.60.
- The focal lengths are the soft figures. The plates' ovals fix them only to about 15%. Planner's ruling, Dec 4, 2026: the look sample may move a focal length; when it does, the distance moves with it by the formula and the box and the horizon stay.
- Check by arithmetic: desktop 0.23 − (492 − 394) × 0.60 ÷ 446 = 0.098 m; 1046 × 0.60 ÷ 446 = 1.41 m.
- Test: 12.15, framing.

### 12.3 The ring and the plates

The hour ring (iPad and iPhone). Planner's ruling, Dec 4, 2026: the ring is real glass in the scene and one rigid piece on both layouts: an upright circle facing the camera, in front of the sculpture, the radius of its centre line 0.22 m (`camera.ring.radiusM`). Reason: a rigid ring cannot have two sizes. It is a clock face: its hours sit at their clock positions and it never turns (section 7.1); nothing the camera does turns it either.

| | iPad | iPhone |
|---|---|---|
| As seen: centre and radius, CSS px (`camera.ring.<layout>.seen`) | 598, 370; 183 | 195, 456; 120 |
| Distance from the camera, m | 1.72 | 1.63 |
| In front of the sculpture, m | 1.27 | 1.15 |
| Its centre over the resting water, m | 0.257 | 0.304 |
| Its lowest point over the resting water, m | 0.037 | 0.084 |

- MEASURED: the iPad ring's centre line reads x 418 to 777 and y 183.5 to 555.5; the iPhone ring's x 77 to 314 and y 334 to 580. The pictures draw the ring about 4% taller than wide, so a circle is good to about 5 px and no better.
- Solved: distance = focal length × 0.22 ÷ the radius in px; the centre's height = the camera's height + (horizon row − the centre's row) × 0.22 ÷ the radius in px.
- Between the two layouts the ring slides and rises as a whole and keeps its size. The showcase's rain is seen through the ring and lands beyond it.
- Fallback: the ring is drawn in its own space over the scene, with the same light and no image in the water.

The plates (all three layouts). They lie on the water in front of the sculpture.

| | Desktop | iPad | iPhone |
|---|---|---|---|
| Distance from the camera, m (`camera.plates.<layout>.distanceM`) | 0.68 | 0.80 | 1.01 |
| A plate's width, m (`camera.plates.<layout>.widthM`) | 0.086 | 0.062 | 0.056 |
| Pitch, m (`camera.plates.<layout>.pitchM`) | 0.107 | 0.076 | 0.061 |

- Solved: a plate's real width = its width in px × the camera's height ÷ (its row − the horizon row), whatever the focal length. Its distance = focal length × the camera's height ÷ (its row − the horizon row).
- Planner's ruling, Dec 4, 2026: the plates are the one named exception to rigid glass. Reason: they lie on the water and the three pictures fix them there, so no single size fits. Inside a move between layouts, and only there, each plate and the small icon over it ease to the new size as one whole (11% from phone to tablet, 38% from tablet to desktop). At every other time a plate is rigid. Settled point SP35.

The two stagings of Now. With the ring (iPad and iPhone) and without it (desktop, where the hours are the hours list). Inside a staging every piece of glass keeps its size. In a move that crosses between the two, the ring arrives or leaves by `form` or `unform` and the bow changes size. The bow's sizes and places are in 3.6 and are not repeated here.

### 12.4 Heading

The heading is the compass direction the camera looks toward on Now. Planner's ruling, Dec 4, 2026, by kind (`camera.heading`):

| Kinds | Heading | What it does |
|---|---|---|
| `rainbow` | the sun's azimuth + 38° (`camera.heading.rainbowOffsetDeg`), or + half the frame's horizontal field + 4° (`camera.heading.edgeMarginDeg`) where that is more | the low sun stands just outside the left edge, its glow at the left of the horizon and the bow's limb at the right, as on all three Now pictures. At the moment: 294° + 38° = 332° |
| `rain`, `showers`, `heavy_rain`, `thunderstorm`, `snow`, `blizzard`, `ice`, `fog`, `dust`, `windy`, `tornado`, `hurricane`, `cloudy` | the direction the wind comes from + 90° | the wind crosses the frame from left to right, as in every picture that shows wind |
| `sunny`, `partly_cloudy`, `haze`, `smoke`, `hot`, `cold`, `clear_night`, `partly_cloudy_night`, `full_moon` | the azimuth of the sun, or of the moon by night, + 180° | the real sun or moon is behind the camera and is never seen beside the glass one |
| `stars` | 180° | looking south |
| `northern_lights` | 0° | looking north |

- Guard 1: with the wind under 3 mph (`camera.heading.calmMph`) or with no direction, a wind kind uses the clear rule.
- Guard 2: in any kind whose sculpture carries a glass sun or moon, the real one never stands inside the frame. If the rule would put it there, the heading turns the short way until it is 10° outside the frame's edge (`camera.heading.guardDeg`).
- The heading of each of the 25 showcase sets is in `kit/spec/DATA.md`, 10.10 The 25 kinds. It is not repeated here.
- When it is set. From the true time's kind when a place's Now arrives. Every screen of that place keeps it; the Map and the Storm page have their own cameras (12.7, 12.8).
- When it may turn. It holds while the hours are turned (9.5); only guard 2 may turn it then. If new data moves it by more than 20° (`camera.heading.turnOverDeg`) while the screen is open, the camera turns to it over 2 bars from the next bar line (`camera.heading.turnBars`). A change of kind set by `?kind=` crosses the whole sky over and draws no turn. While the view is turned by a drag (12.9), guard 2 holds.
- The across-screen wind is −speed × sin(wind-from − heading), positive to screen right (2.2). At the moment the wind is from 270° and the heading is 332°, so it is 0.88 of the speed, to screen right. The lean of rain and snow follows the data, whatever the heading (M7).
- The look sample of a kind may move its heading; the two guards always hold.
- Test: the heading test of `kit/spec/DATA.md`, 10.10 The 25 kinds (12.15).

### 12.5 Size on screen

- At the showcase 1 mm is 0.74 CSS px on desktop, 0.48 on iPad and 0.32 on iPhone (12.2). A thing nearer the camera is larger by distance to the sculpture ÷ its own distance.
- Planner's ruling, Dec 4, 2026: no drop, bead, streak, flake or spark is drawn thinner than 1 CSS px (`camera.minDrawPx`). One that would be thinner is drawn at 1 CSS px and dimmed by the same ratio, so its light is unchanged. Reason: a 2 mm drop is 1.5, 1.0 and 0.6 CSS px wide on desktop, iPad and iPhone, and a thinner line flickers. The look sample of `rainbow` on the three layouts judges it.
- Test: on iPhone 1 in `capture`, no weather mark has a drawn width under 1 CSS px, and the summed light of the rain region is within 5% of the same frame drawn with the floor off.

### 12.6 The other fifteen screens

What is seen. MEASURED by eye by the three framing readers on the approved pictures in `references/approved/screens/`, about 3 to 5 px (their files are in `references/drafts/reports/`). The build measures again in Phase 2 (engine and blockout) and logs what it finds. A hero that floats has its lowest row in the last column; one that stands has the row where it meets the water. Keys: `camera.screens.<screen>.<layout>.horizonY`, `.box`, `.contactY`.

Desktop, 1408 × 792:

| Screen | Horizon row | Hero's box | Meets the water, or lowest row |
|---|---|---|---|
| 2 Tonight | 516 | ribbon 0 to 1408 by 372 to 580, cut by both side edges | floats; lowest 580 at x about 840 |
| 3 This week | 490 | seven pillars 200 to 1209 by 336 to 627; each 70 to 73 wide, pitch 156 | stand at 626 |
| 4 Wind | 552 | ring 603 to 1091 by 183 to 700; with its points 585 to 1116 by 156 to 727 | floats; lowest 727 |
| 5 Humidity | 552 | drop 688 to 986 by 164 to 709 | floats; lowest 709 |
| 6 Pressure | 552 | as Wind | as Wind |
| 7 Sun | 552 | arch 497 to 1214 by 264 to 668 | feet at 664 and 668 |
| 8 Moon | 552 | ball 608 to 1095 by 190 to 696 | floats; lowest 696 |
| 9 to 12 Map | none in frame | slab 176 to 1188 by about 241 to 676 | lies in the water; its near wall's foot 672 to 676 |
| 13 Storm | about 395 | sculpture 571 to 1163 by 133 to 577; rod 1186 to 1213 by 138 to 612 | over the slab; rod's foot 612; rain lands 600 to 612 |
| 14 Warning | as 13 | as 13 | as 13 |
| 15 Search | as Now | as Now | as Now |
| 16 Places | 492 | five domes on plates 12 to 1392 by 287 to 642; domes 211 to 219 wide, plates 258, pitch 280 | plates on the water at 641 |

iPad, 1194 × 834:

| Screen | Horizon row | Hero's box | Meets the water, or lowest row |
|---|---|---|---|
| 2 Tonight | 498 | ribbon 0 to 1194 by 374 to 556, cut by both side edges | floats; lowest 556 at x about 720 |
| 3 This week | 500 | seven pillars 150 to 1043 by 363 to 622; each 63 wide, pitch 138 | stand at 620 to 623 |
| 4 Wind | 565 | ring 587 to 1077 by 189 to 717; with its points 566 to 1102 by 161 to 741 | floats; lowest 741 |
| 5 Humidity | 565 | drop 667 to 970 by 170 to 723 | floats; lowest 723 |
| 6 Pressure | 565 | as Wind | as Wind |
| 7 Sun | 565 | arch 420 to 1146 by 272 to 681 | feet at 676 and 681 |
| 8 Moon | 565 | ball 587 to 1082 by 195 to 710 | floats; lowest 710 |
| 9 to 12 Map | none in frame | slab 97 to 1102 by 272 to 711 on the rain layer | lies in the water |
| 13 Storm | about 400 | sculpture 505 to 1027 by 159 to 549; rod 1049 to 1073 by 161 to 580 | over the slab; rod's foot 580; rain lands 570 to 585 |
| 14 Warning | as 13 | as 13 | as 13 |
| 15 Search | as Now | as Now | as Now |
| 16 Places | 557 | five domes on plates 16 to 1180 by 354 to 677; domes 185 wide, plates 214, pitch 236.5 | plates on the water at 677 |

iPhone, 393 × 852:

| Screen | Horizon row | Hero's box | Meets the water, or lowest row |
|---|---|---|---|
| 2 Tonight | 600 | ribbon 0 to 393 by 458 to 576, cut by both side edges | floats; lowest 576 at x about 241 |
| 3 This week | 496 | seven pillars 25 to 368 by 447 to 618; each 34.5 wide, pitch 51.3 | stand at 618 |
| 4 Wind | 519 | ring 89 to 301 by 369 to 586; with its points 72 to 318 by 353 to 602 | floats; lowest 602 |
| 5 Humidity | 519 (the picture has 540; see the rulings) | drop 113 to 275 by 321 to 628 | floats; lowest 628 |
| 6 Pressure | 519 | as Wind | as Wind |
| 7 Sun | 519 | arch 53 to 337 by 384 to 606 | feet at 605 |
| 8 Moon | 519 | ball 86 to 304 by 370 to 589 | floats; lowest 589 |
| 9 to 12 Map | none in frame | slab cut by both side edges; its far edge 301 at the left edge to 337 at the right; Florida's tip at 346, 691 | lies in the water; its wall's foot 549 at the left edge |
| 13 Storm | soft, 421 to 427 | sculpture 22 to 290 by 234 to 509; rod 298 to 306 by 241 to 533 | over the slab; rod's foot 533; rain lands 537 to 547 |
| 14 Warning | hidden by the sheet; as 13 | as 13 above the sheet, which covers all below 372 | hidden |
| 15 Search | as Now | as Now | as Now |
| 16 Places | 333 | four domes on plates, two rows of two, 21 to 372 by 287 to 673; see the rulings | near row's plates on the water at 673 |

Rulings that go with the tables. Planner's ruling, Dec 4, 2026, each:

- One focal length per layout on every level screen: 1046, 1433 and 890 CSS px (`camera.focalPx.<layout>`). Reason: the pictures fix each screen's horizon row and hero box, not its lens, and one lens lets a move between screens be a move of the camera alone.
- The five instrument pages (Wind, Humidity, Pressure, Sun, Moon) share one camera on each layout, and a change of tab holds it (9.4). The iPhone Humidity picture's horizon of 540 is a known difference in the picture and not a target: the page is built with the horizon of the other four, 519. Settled point SP28.
- Search and Warning use the camera of the screen underneath and move nothing. MEASURED: Search against Now and Warning against Storm match with 0 px of shift on all three layouts.
- Each hero has one real size on all three layouts, so glass stays rigid when the layout changes. The camera stands where that size gives the picture's box. Where one size cannot give all three pictures within about 10%, the lines under the table say so and name the picture the ruling follows.
- The axis column on these screens is the centre column of the hero's box; where the hero is cut by both side edges (Tonight) it is the frame's centre column.

The one real size of each hero, and the camera that follows. Starting numbers. For a hero that stands in the water, the camera's height = (the row where it stands − the horizon row) × its real width ÷ its width in px. For one that floats, the hover is ruled and the camera's height = the hover + (its lowest row − the horizon row) × its real width ÷ its width in px. Distance = focal length × real width ÷ width in px. Keys: `camera.heroes.<hero>.widthM`, `.hoverM` (the ribbon has no width of its own and holds `tubeM`; the rod holds `heightM`; a hero that stands in the water has no hover); `camera.screens.<screen>.<layout>.distanceM`, `.heightM`.

| Hero | One real size | Desktop: distance, camera's height, m | iPad | iPhone |
|---|---|---|---|---|
| Tonight's ribbon | an hour sculpture on it 0.16 m wide; the tube 0.04 m thick. Lowest point 0.02 m over the water on desktop and iPad, 0.11 m on iPhone | 1.31, 0.100 | 2.12, 0.106 | 2.01, 0.056 |
| This week's pillars | each 0.10 m wide; the tallest of the showcase day 0.41 m tall | 1.46, 0.190 | 2.27, 0.193 | 2.13, 0.293 |
| The instrument ring (Wind, Pressure) | 0.66 m across as seen and 0.70 m tall; lowest point 0.03 m over the water. This hero sets the shared camera of the five pages | 1.41, 0.267 | 1.93, 0.267 | 2.77, 0.288 |
| Humidity's drop | 0.40 m wide, 0.74 m tall; lowest point 0.06 m over the water (0.02 m on iPhone) | 1.40, shared | 1.89, shared | 2.20, shared |
| Sun's arch, wide (desktop, iPad) | 1.68 m wide, 0.95 m tall; stands in the water | 2.45, shared | 3.32, shared | not used |
| Sun's arch, narrow (iPhone) | 0.95 m wide, 0.74 m tall; stands in the water | not used | not used | 2.98, shared |
| Moon's ball | 0.66 m across; lowest point 0.07 m over the water | 1.42, shared | 1.91, shared | 2.69, shared |
| Places' domes | plate 1.00 m wide, dome 0.84 m wide; the weather inside is the 0.60 m showcase | 4.05, 0.578 | 6.70, 0.561 | 5.39, 2.06 (near row) |

How each size was reached (MEASURED widths from the tables, worked at Now's px per mm unless said):

- The instrument ring and the Moon's ball: desktop 488 px ÷ 0.74 = 0.66 m; iPhone 212 px ÷ 0.32 = 0.66 m; the ball 487 and 218 px give 0.66 and 0.68 m. On iPad the same glass is drawn 490 and 495 px wide, so the camera simply stands closer there (1.93 m against Now's 3.00 m). All three pictures are served within 3%.
- The ring's hover is ruled at 0.03 m; with it the ball's hover reads 0.072, 0.074 and 0.076 m on the three layouts (ruled 0.07) and the drop's 0.056 and 0.058 m on desktop and iPad (ruled 0.06).
- The arch stands in the water, so the shared camera's height fixes its size: desktop (666 − 552) px under the horizon with the camera at 0.267 m is 2.34 mm per px, and 717 px is 1.68 m; iPad gives 1.68 m; iPhone gives 0.95 m.
- The pillars: 71.5 px on desktop is 0.096 m at Now's px per mm; ruled 0.10 m.
- The hour sculpture on the ribbon: 128, 108 and 71 px on desktop, iPad and iPhone against a tube 32, 27 and 19 px thick, a steady 4 to 1; ruled 0.16 m and 0.04 m. The tube's thickness is read to about 3 px in 19 to 32, so these two distances are soft, about 15%.
- The domes: Denver's dome holds a glass cloud 0.70 of the dome's width (150 in 215 px on desktop, 127 in 185 on iPad), and that cloud becomes the showcase when the dome opens (9.4), so the dome is 0.60 ÷ 0.70 = about 0.84 m and its plate 1.00 m. The three pictures give domes of 0.80 to 0.86 m.

Where one size cannot serve the three pictures, said plainly:

- Round glass (SP27). The pictures draw round things about 4% taller than wide (the ball 487 by 506 px on desktop; the instrument ring 488 by 517). Planner's ruling, Dec 4, 2026: round glass is drawn as true circles; the ball's top and bottom then sit about 10 px inside the picture's on desktop and iPad. The ring is turned about 20° about its upright axis at rest, which gives its 0.66 by 0.70 m.
- Humidity on iPhone (SP28). The picture's drop is 1.25 times the size the shared camera gives it at the ring's distance, and its horizon is 21 px low. The ruling follows the picture's box and not its horizon: the drop stands 0.57 m nearer the camera than the ring does (2.20 m against 2.77 m) and hovers at 0.02 m, so its box is the picture's with the horizon at 519.
- Sun's arch (SP29). The iPhone picture's arch is a different shape: 284 by 222 px, 0.78 as tall as wide, against 0.56 on desktop and iPad. No one piece of glass is both. Ruling: two makes of the arch, as Now has two stagings: the wide arch on desktop and iPad, the narrow arch on iPhone. In a move that crosses between them one leaves by `unform` and the other arrives by `form`. Fallback: the wide arch alone, seen on iPhone from 5.26 m, 284 px wide by 161 px tall with its feet at 568; this follows the desktop and iPad pictures and not the iPhone one.
- This week's pillars on iPhone (SP30). For their width the picture's pillars are 1.21 times as tall as on desktop and iPad (171 px tall and 34.5 wide, against 290 and 71.5). Ruling: the iPhone camera follows the picture's heights and the group's box, so each pillar is drawn 42 px wide where the picture has 34.5, with a gap of 10 px in place of 17. The pitch of the row is an arrangement, not glass, and is 0.218 m on desktop and iPad and 0.123 m on iPhone. Fallback: follow the picture's widths (camera 2.58 m away, 0.354 m high); the tops then stand up to 30 px lower than pictured.
- Tonight's ribbon on iPhone (SP31). The picture has the ribbon's lowest point 24 px over the horizon, where desktop and iPad have it 64 and 58 px under. One hover cannot give both, so the hover is 0.11 m on iPhone and 0.02 m on the others. The glass is the same.
- Places on iPhone (SP32). The picture's two rows cannot both stand on one flat sea under a level camera: the far row's plates read 132 px wide at 68 px under the horizon and the near row's 165 px wide at 340 px under it, and on flat water a thing 5 times nearer the horizon's row is 5 times smaller, not 1.25. A true view of the two rows as boxed would need a camera looking down 44° to 61°, which has no horizon in frame and shows the domes from above. Ruling: the camera is level, the horizon is at 333 and the near row is the picture's (plates 165 px wide on the water at 673; camera 5.39 m away and 2.06 m high). The far row is the same glass in true perspective: 2 times as far, its plates 81 px wide on the water at 500, its domes about 68 px wide. This follows the picture's horizon and near row and not its far row. The far row's box is UNKNOWN until it is measured on the blockout, Phase 2 (engine and blockout). Fallback: if the far row's cells do not read at that size on the blockout, the layout shows one row of two cells at the near row's size and pages sideways to the other two.
- The Storm sculpture on iPhone (SP33): see 12.8.

### 12.7 The Map's camera

- Planner's ruling, Dec 4, 2026: the Map is the one screen whose camera looks down. It looks down about 45° (`camera.map.pitchDeg`), with no horizon in frame: sea fills the frame above and beside the slab. Reason: the pictures show the slab's top face broad and its near wall thin.
- What is seen. Desktop: the slab is about 1012 px wide (176 to 1188) with its top face about 415 px deep and a near wall of 15 to 20 px. iPad: about 1005 px wide by 439 deep (97 to 1102 by 272 to 711 on the rain layer). iPhone: the slab is wider than the frame and is cut by both side edges; its far edge runs from 301 at the left edge to about 337 at the right, the near edge of its top face is at 537 at the left edge, Florida's tip is at about 346, 691, and Denver's dot is at about 196, 438. MEASURED by eye, about 3 to 5 px.
- The slab's far edge is not level in the frame: it falls to the right by about 25 px in 400 on desktop, 31 in 435 on iPad and 36 in 393 on iPhone. That is the map's own shape and turn, as pictured, not a roll of the camera.
- Size. The glass cloud over Denver on the rain layer is the showcase, 0.60 m wide (9.4: the showcase becomes the map's cloud). It is drawn 205, 202 and 239 px wide on desktop, iPad and iPhone, so the slab is about 3.0 m from coast to coast (`camera.map.slabWidthM`) and the camera stands 3.06, 4.26 and 2.23 m from the cloud along its line of sight (`camera.map.<layout>.sightM`). The focal length is the layout's own (12.6). Starting numbers.
- One camera for the four layers of a layout (`kit/spec/SCREENS.md`, The Map (screens 9 to 12) is one live map with four layers). The four pictures differ by up to about 20 px between layers; that is a known shortfall of the pictures, not a target, and the camera follows the rain layer's picture. Settled point SP34.
- The Map's zoom and pan are the Map's own (section 8.2) and start from these rest values.
- Test: 12.15, framing, on the rain layer; and the dot of every city sits within 0.5 px of the same spot on all four layers.

### 12.8 The Storm page's camera

- Level, as every screen but the Map. The horizon stands above the frame's middle row: about 395 on desktop, about 400 on iPad, and a soft edge at 421 to 427 on iPhone (`camera.screens.storm.<layout>.horizonY`). It is the only page where the horizon is above the middle.
- The slab under the sculpture is a piece of the map and is not square to the frame, as pictured: its near edge falls to the right by about 4° on desktop and on iPad (93 px across the frame on desktop, 80 on iPad). It is cut by both side edges. The camera stays level; the slab is turned.
- Size. The rod is the measure: 0.48 m from its foot on the slab to its top mark (`camera.heroes.rod.heightM`), on all three layouts (474, 419 and 292 px). The sculpture is 0.60 m wide and 0.45 m tall on desktop and iPad, and hangs 0.036 m over the slab, a starting number (`camera.heroes.storm.hoverM`; the pictures give 0.035 to 0.039 m). This is the gap G of 8.3. The camera is 1.06, 1.64 and 1.46 m from the rod and 0.220, 0.206 and 0.179 m over the slab's top face on desktop, iPad and iPhone. The slab's top face stands about 0.03 m over the water. Starting numbers.
- Where one size cannot serve, said plainly (SP33). The iPhone picture's sculpture is 0.74 as wide for its height as on desktop and iPad (268 px wide beside a rod of 292, against 592 beside 474). Planner's ruling, Dec 4, 2026: the height is the fixed size, because the rod measures it; the iPhone layout draws a narrower make of the same storm, 0.44 m wide, shaped from the same radar profile. In a move that crosses between iPhone and the other two layouts the sculpture clouds over and clears into the other make, as in a change of kind (9.3). Fallback: the 0.60 m make on every layout, drawn on iPhone 1.74 m from the camera, about 307 px wide by 230 px tall; this follows the desktop and iPad pictures.
- Warning uses this camera and moves nothing (12.6).

### 12.9 Turning the view

`kit/spec/SCREENS.md`, R10, gives the gesture: with a pointer only, a drag on a large object turns the view, and it changes no word. This is what the camera does.

- The camera travels a level arc about the hero's upright axis, up to 15° either way (`camera.turn.maxArcDeg`), and rises or sinks by up to 8° as seen from the hero (`camera.turn.maxRiseDeg`), never lower than about 0.04 m over the water (`camera.turn.minHeightM`).
- The camera stays level throughout, and the frame's shift follows so that the hero stays where it was in the frame. The horizon's row therefore moves as the camera rises and sinks; the hero's box does not.
- Rate: about 0.05° per CSS px of drag (`camera.turn.degPerPx`), so the full arc takes a drag of 300 px. Starting number.
- Guard 2 of 12.4 holds while turning: the arc stops where the real sun or moon would enter the frame beside a glass one.
- On release the camera returns to its rest values by `spring` over 2 beats.
- A finger never turns the view (R50). The Map is the exception to R10 and is not turned this way.
- Reduced motion: the drag still turns the view, under the pointer. On release the view returns by a 1-beat fade, not by a spring (`kit/spec/SCREENS.md`, Reduced motion, the interface only: "the view does not ease or drift after a drag").
- Test: a scripted pointer drag of 400 px to the right on the showcase of Desktop 1 turns the view 15° and no further; the sculpture's box centre moves less than 4 CSS px during the drag; the horizon stays level within 2 CSS px; the sculpture's outline differs from the rest frame's (it is truly seen from the side); 2 beats after release the frame matches the rest frame. A touch drag of the same length turns nothing.

### 12.10 Breathing and answering

- Breathing. The camera is never quite still: it drifts about 2 mm either way sideways and 1 mm in height (`camera.breathe.sideMm`, `camera.breathe.heightMm`), 1 cycle per loop, on every screen, live and in `capture`, except under reduced motion. It is the camera's ambient motion and closes with the loop (2.1).
- Answering. The camera answers the pointer's place in the frame, or a phone's tilt, by about 4 mm sideways and 2 mm in height either way (`camera.answer.sideMm`, `camera.answer.heightMm`), eased by `settle` over 2 beats.
- Planner's ruling, Dec 4, 2026: the app never asks for a tilt permission. If the device needs a prompt to give tilt, there is no tilt answer. Reason: a permission box for a 4 mm drift is a bad trade.
- Planner's ruling, Dec 4, 2026: under reduced motion the camera neither breathes nor answers the pointer. Reason: M10 allows no camera move, and M10 wins over "always". In `capture` the answer comes only from the film's pointer cues, so a recording is the same every time (M3).
- Bound: the two together never move the sculpture more than 5 CSS px in the frame (`camera.maxDriftPx`).
- Starting numbers, all.
- Test: over one loop on Desktop 1 with no pointer, the plates' row moves against the horizon by at least 1 CSS px (the breathing is seen as parallax) and the sculpture's box centre by no more than 5 CSS px; the first and last frames of the loop match.

### 12.11 Other window sizes

- The camera follows the scale s of `kit/spec/SCREENS.md`, Which layout a frame gets (R03): desktop min(W ÷ 1408, H ÷ 792); iPad min(W ÷ 1194, H ÷ 834); iPhone min(W ÷ 393, H ÷ 852), held between 1.00 and 1.60.
- The focal length in px is the layout's × s. The camera's height and distance in metres do not change, so every object is drawn s times larger and none changes real size.
- The horizon row and the axis column keep their fractions of the room SCREENS leaves the scene. Where the frame is wider or taller than the scaled reference, the extra room goes to the scene and more sky and water are seen; nothing is stretched.
- Short and Glance layouts: the camera of the iPhone layout, with the axis column at the centre of the room SCREENS gives the object.
- Test: at 1920 × 1080 and 2560 × 1440 px the showcase's box is the reference box × s within the framing tolerance of 12.15; at 3440 × 1440 px the horizon runs level to both frame edges.

### 12.12 A change of layout

- When the frame crosses a layout boundary, the camera eases from one layout's rest values to the other's over the move, by `swell` (9.3). Live the move takes 2 beats. In the film each size step ends on its cue (`sizes:phone`, `sizes:ipad`, `sizes:desktop`) and takes the time between the cues in `cut/cues.json`, never less than 2 beats. Height, distance, focal length, horizon row and axis column all ease together.
- The weather keeps falling throughout (M11). Rigid glass keeps its size; the plates, and they alone, change size with the move (12.3); the ring, the arch's two makes and the Storm sculpture's two makes arrive and leave as 12.3, 12.6 and 12.8 say; the bow changes size (3.6).
- Under reduced motion the change is a 1-beat fade and the camera does not travel.
- Test: in a recorded sweep from 393 × 852 to 1408 × 792 px, the horizon is level in every frame, the count of falling drops never falls to zero, and the sculpture's drawn width changes by no more than 6% from one frame to the next.

### 12.13 If the world's scale changes

As planned `world.scale` is 1: the large sculpture is `world.sculptureWidthM` m wide. The fallback of 2.1: if the world is rebuilt at 1.2 m (`world.scale` 2), every length in metres in this section doubles and every figure in px, every angle and every focal length stays. Nothing else in this section changes.

### 12.14 The film's camera

- In the film the app's own camera does what this section says, driven by the cue sheet. The film adds moves of its own, which belong to the film and not to the app:
- the push into the phone's screen in the part `hand` (cue `hand:push`);
- the widening in the part `sizes`, as the pane grows from phone to tablet to desktop (cues `sizes:phone`, `sizes:ipad`, `sizes:desktop`); inside the pane the app's camera makes the layout moves of 12.12;
- the dive into the monitor in the part `desk` (cue `desk:dive`);
- the close-ups' slow pushes and arcs on a long lens in the part `closeups` (from the cue `closeups:first`, through `closeups:run`);
- the pull back from the landing of `closeups:bow`.
- Their places, lengths and lenses are in `kit/spec/FILM.md` and `cut/SHOTS.md`, and when each happens is in `cut/cues.json`. This section gives none of them and names no bar.
- A close-up keeps the rules of this section that are about truth: the camera stays level unless the shot's sheet says otherwise, guard 2 of 12.4 holds, the floor of 12.5 holds, and the framing of a close-up still is judged by `framing.closeup.minFill` and `framing.closeup.maxFill` (`kit/02-SUBJECT.md`).
- The flash limit of M10 holds in every film move.

### 12.15 Tests

| Test | What passes |
|---|---|
| `level-horizon` | On every level screen at rest, on each of the three reference frames, the horizon is within 2 CSS px (`framing.horizonPx`) of its row from the left edge to the right edge. It stays level within 2 CSS px through a turn of the view (12.9) and through a change of layout (12.12). The Map is excepted: it has no horizon |
| `framing` | On each of the 48 screens (16 screens on three reference frames) the hero's drawn box is within 8 CSS px or 2% of the hero's width, whichever is more, of the box in 12.2, 12.6, 12.7 and 12.8 (`framing.boxPx`, `framing.boxShare`). Starting number. Where a ruling of 12.6 or 12.8 departs from a picture by name (SP27 to SP34), the test uses the ruled box. `kit/02-SUBJECT.md`, Framing checks, runs this test and gives no tolerance of its own |
| `rigid-glass` | The real size of every glass object, solved back from its drawn size and the camera, is the same within 0.5% on all three layouts and at every frame of a move between them. Excepted by name: the plates of the platform row, each with its icon, inside a move between layouts (12.3, SP35). A piece that has two makes (the hour ring's two stagings, the arch, the Storm sculpture) is tested within each make |
| `heading` | The test of `kit/spec/DATA.md`, 10.10 The 25 kinds: for each of the 25 sets the camera's heading is the one given there within 1°, and both guards of 12.4 hold |
| `comfort` | With reduced motion asked for, the camera's place, height and heading do not change between two frames except under a pointer drag, in any move of section 9; every such move is a 1-beat fade (M10). No tilt permission is ever asked for |

### Open measurements in section 12

- Every box, row and horizon of 12.6 to 12.8: measured again on the blockout, Phase 2 (engine and blockout), and logged.
- The focal lengths (soft, about 15%) and the Map's look-down angle: tuned on the blockout against the plates' ovals and the slab's depth.
- The hovers and real sizes of 12.6: starting numbers, judged on each unit's first still.
- The softening at the horizon, `camera.farSoftPx.<layout>` (12.1): set on the look sample, Phase 3, beside `showcase-rainbow` and `desktop-01`.
- The far row's box on iPhone Places (12.6): Phase 2 (engine and blockout).
