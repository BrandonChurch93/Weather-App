# The film, part by part, on the music

This is the one file of the kit that names bars. It holds the film shot by shot on the map of the chosen track (`cut/MAP.json`), and it explains the cue sheet (`cut/cues.json`). Where this file and the cue sheet differ on when a cue happens, the cue sheet wins. Where they differ on what is seen, this file wins. Times are Mountain Time. A starting number is called a starting number.

## What Brandon said

- The film, Dec 3, 2026, 10:50 PM MT: "Video will be somebody walking down the street. Then they pull their phone up." And: "then they click on it while holding the phone up and they could scroll through some of the pages". And: "we can zoom in on the various 3-D and showing off all the beautiful animations and we would sync the whole thing to music that I would pick out beforehand."
- The desk, Dec 4, 2026, 12:56 PM MT: "I definitely want that in the video showcase."
- The track and its length, Dec 4, 2026, 9:41 PM MT, his whole message: "This song is perfect! My only worry is it is a bit long, a minute and 50 seconds is pretty long for a showcase, though I’m not opposed to it. I just don’t want the demo showcase to be repetitive or boring. Period. What do you think?"
- The planner answered: keep the whole track; two rules against repetition (What keeps the film from dragging); a shorter cut of the same recording only if a preview drags (If he asks for a shorter film). His answer, Dec 4, 2026, 9:57 PM MT, opens: "Sounds good to me."
- So the track is chosen and the film is the whole track. A shorter cut is made only if he asks.

## The track and the map

- The file: `music.file`, hash `music.sha256`. It is used whole, from its first sample, with no rearrangement (`music.arrangement`). It is never changed and never time stretched.
- MEASURED, in `cut/MAP.json`: 105 beats per minute, constant (the map's field `tempo.constant` is true). One beat is 0.571429 s and one bar is 2.285714 s. Bar 1 beat 1 is 0.009 s after the file's start. There are 46 bars, ending at 105.152 s, and then a ring-out. Bar n starts at 0.009 + (n - 1) × 2.285714 s.
- The body of the film is `film.bodySeconds` seconds: 110.0 s, 6,600 frames at `film.fps` (60) and 3,300 at `film.previewFps` (30). The file's last 0.08 s is under -60 dB and is left off.
- The played hits sit within 5 ms of the grid, less than one third of a frame (MEASURED). So the grid is the hit, and no cue asks the build to snap to a measured hit.
- What the music does (MEASURED): bars 1 to 8 have no drums; a soft note on bar 8 beat 4 and a rising sweep to the bar line; the beat enters on bar 9; bar 16 is a roll with no kick; the drop is bars 17 to 24; the drums go out on bar 25 with one low note on its first beat; one hit on bar 29 beat 1; near silence in bar 31; a riser from bar 32 beat 2; the full beat from bar 33 through bar 45; bar 40 has no kick on its beats; the last kick is bar 46 beat 1; the last note is at 103.72 s; the level is under -40 dB from 106.0 s.
- The track does not have: a clap at the end of bar 8, a boom under the hit of bar 29, a full stop, a bell note. Nothing in the film waits for one.

## The ten parts

The ids are `film.parts`. Bars are of `cut/MAP.json`. The fit is Planner's ruling, Dec 4, 2026. Reason: each part starts where the music itself changes, so the picture and the track turn together. Fallback: If he asks for a shorter film.

| Part | Id | Bars | Seconds | Shots | What the music does |
| --- | --- | --- | --- | --- | --- |
| Part 0 | `prompt` | before the music | With Prompt cut only | its own | silent |
| Part 1 | `street` | 1 to 4 | 0.0 to 9.2 | 1 | no drums |
| Part 2 | `home` | 5 to 8 | 9.2 to 18.3 | 1 | no drums; the soft note and the sweep |
| Part 3 | `opens` | 9 to 11 | 18.3 to 25.2 | the same shot | the beat enters |
| Part 4 | `hand` | 12 to 15 | 25.2 to 34.3 | 1 | the beat, rising |
| Part 5 | `sizes` | 16 to 18 | 34.3 to 41.2 | the same shot | the roll, then the drop |
| Part 6 | `tour` | 19 to 24 | 41.2 to 54.9 | 3 | the drop |
| Part 7 | `desk` | 25 to 32 | 54.9 to 73.1 | 1 | drums out; the hit; near silence; the riser |
| Part 8 | `closeups` | 33 to 45 | 73.1 to 102.9 | 13 | the full beat |
| Part 9 | `return` | 46 and the ring-out | 102.9 to 110.0 | the same shot | the last kick, the last note, the ring-out |

The body has 20 shots and 69 cues. `film.maxShots` is that count plus one in seven, rounded up: 23. The shortest shot is `film.minShotBeats` beats (2), except in the one fast run, bar 40, where a shot is 1 beat.

## The opening of both cuts

- The Without Prompt cut opens on Part 1, frame 0 of the body. The With Prompt cut opens on Part 0 and then cuts hard to frame 0 of the body. The body is the same frames in both.
- Frame 0 of the body is a finished picture: the wet street in low gold evening light, the walker seen from behind. No fade in, no title card, no black frame.
- Inside the first `film.hookSeconds` seconds (3) something moves that a viewer on a phone with the sound off can see: the first drops land on bar 2 beat 1, 2.295 s (`street:drops`).
- The opening is judged at phone size with the sound off (`kit/07-QUALITY-BAR.md`). What must read there: a person, a street, evening, rain starting.

## Part 0, `prompt`

- Film only, With Prompt cut only, before the music, silent. It is the one place in the whole project where the product's screen is shown. Nothing a visitor of the app sees ever shows it.
- What is seen: the prompt `film.promptText` typed, sent, and a short build screen. How it is made and how long it runs: `kit/03-METHOD.md`, The prompt opening, and `kit/shared/openers.md`, Showcase film.
- It ends on a hard cut to frame 0 of the body. The music starts on that frame. Its frames are not counted in `film.bodySeconds` and its shots are not counted in `film.maxShots`.

## Part 1, `street`

One shot, bars 1 to 4. The unit `street` (`kit/spec/MOTION.md`, 10. The film-only objects, The phone). The walker is seen from behind and never from the front. The camera follows at walking pace.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `street:open` | 1.1 | 0.009 | 0 | Frame 0. Cut in on the finished picture: the wet street in low gold light, the walker from behind. Hard cut. |
| `street:drops` | 2.1 | 2.295 | 137 | The first drops land on the street and on the walker's shoulders. |
| `street:rain` | 3.1 | 4.581 | 274 | The rain comes on: rings spread in the puddles, the lights slide on the wet ground, the walker's shoulders darken. |
| `street:pocket` | 4.1 | 6.866 | 411 | The walker's hand goes to a pocket. |

## Part 2, `home`

One shot from bar 5: the phone comes up and stays in the hand until Part 4 cuts closer. The home screen is `kit/spec/MOTION.md`, 10. The film-only objects, The home screen. The tap and the swell are `kit/spec/MOTION.md`, 9.3 The moves, Opening, film.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `home:phone` | 5.1 | 9.152 | 549 | Cut: the phone comes up into the frame, held in the hand, the street soft behind. Hard cut. |
| `home:wake` | 6.1 | 11.438 | 686 | The screen lights: an ordinary home screen of dark glass icons, one icon in colour. |
| `home:glint` | 7.1 | 13.724 | 823 | A glint crosses the app's icon; the walk eases to rest over this bar. |
| `home:tap` (fixed) | 8.3 | 17.152 | 1029 | The thumb presses the icon. The icon swells for 2 beats until its blue fills the pane. |

- `home:tap` stands 2 beats before the beat enters, so the swell ends on `opens:arrive`. The track has no hit on the tap itself (MEASURED: the map has nothing on bar 8 beat 3). The tap is seen, not heard.

## Part 3, `opens`

The same shot. The app in the hand is the real app, drawn at that film frame, at iPhone size (approved key `iphone-01`). The first-launch opening takes bars 9 and 10 (`kit/spec/SCREENS.md`, R47; `kit/spec/MOTION.md`, 9.3 The moves, Opening, first launch).

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `opens:arrive` (fixed) | 9.1 | 18.295 | 1097 | The app's first frame: deep blue fills the pane, the glass cloud, the place and the temperature in type. The first-launch opening runs for bars 9 and 10. |
| `opens:rain` | 10.1 | 20.581 | 1234 | Beat 5 of the opening: the rain starts, and through the bar the interface arrives a quarter beat apart. |
| `opens:bow` | 11.1 | 22.866 | 1371 | The rainbow shoots out of the cloud. It lands on 11.2 and is at rest on 11.3. The bar then holds on the finished Now. |

- In the app's own first launch the bow launches on beat 7 of the opening and lands on beat 8 (`kit/spec/MOTION.md`, 9.3 The moves, Opening, first launch). In the film the cue sheet holds it off (the field `hold` on `opens:arrive`) and fires it on `opens:bow`, the first beat after the opening: launch on 11.1, landing on 11.2, at rest on 11.3. This is the first of the film's two set pieces (Animations on the music).
- Bar 11 from beat 3 holds on the finished Now so its line can be read.

## Part 4, `hand`

One shot, a hard cut closer on bar 12. His words, Dec 3, 2026, 10:50 PM MT: "then they click on it while holding the phone up and they could scroll through some of the pages".

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `hand:close` | 12.1 | 25.152 | 1509 | Cut: closer on the phone, over the thumb. The thumb is down on the point of light labelled NOW and starts to carry it round the ring. Hard cut. |
| `hand:turn` | 12.3 | 26.295 | 1577 | The thumb lets go. The point lands on the hour, 3 hours on, in the night. The sky has followed. |
| `hand:now` | 13.1 | 27.438 | 1646 | The thumb taps the word NOW. The hour runs back to now over this bar. |
| `hand:bow` | 13.3 | 28.581 | 1714 | The hour is nearly now again and the kind is the moment's again: its bow shoots out of the cloud, lands on 13.4 and is at rest on 14.1 as the move ends. |
| `hand:gust` | 14.1 | 29.724 | 1783 | Now, at the moment, at rest. A gust leans the rain and a cat's paw crosses the water. |
| `hand:push` | 15.1 | 32.009 | 1920 | The film camera starts into the phone's screen. It arrives on sizes:phone. |
| `hand:drip` | 15.3 | 33.152 | 1989 | A drop swells under the cloud and lets go on the beat, as the screen fills the frame. |

- The turn of the hours is `kit/spec/MOTION.md`, 9.5 Dragging the hours, and `kit/spec/SCREENS.md`, R50. The thumb carries the point 3 hours on in 2 beats (a starting number), inside the limit of 4 hours per beat. The point rests 2 beats. The return to now is the hour-to-hour move of `kit/spec/MOTION.md`, 9.3 The moves, 1 bar.
- The return to now ends on the kind `rainbow`, and by `kit/spec/MOTION.md`, 3.6, Events, the bow arrives by `bow.shoot` and in no other way, launching 2 beats before the end of a move of 4 beats or more. So the bow shoots a third time, small, in the hand: `hand:bow` on 13.3, landing on 13.4, at rest on 14.1 as the move ends. Planner's ruling, Dec 4, 2026: this is the app's own behaviour and not a set piece. Reason: what the film shows, the site does. Fallback: none needed.
- Planner's reading, Dec 4, 2026: in the hand the film turns the hours, and the pages are gone through in `tour`. Reason: iPhone Now has no scroll of its own in `kit/spec/SCREENS.md`, and going to a second screen and back takes 1 bar each way with a rest of 2 beats between, which with the turn, its rest and its return is more than the four bars hold with every move at its own length. Fallback: none needed; `tour` shows three more screens.
- No saved place is shown and `hand:swipe` is not used. Reason: a place-to-place move takes 1 bar each way and the app must be home, at the moment, by `sizes:phone`.
- By `sizes:phone` the app is on Now, at the home place, at the moment (`showcase.moment`).
- Nothing in this part rests for less than 2 beats.

## Part 5, `sizes`

The same shot: the push of `hand:push` ends with the phone's pane as the whole frame, and the pane widens. The pane is `kit/spec/MOTION.md`, 10. The film-only objects, The pane that changes size; the move inside it is `kit/spec/MOTION.md`, 9.3 The moves, Size to size. Each step takes the time between its cues, 2 beats.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `sizes:phone` (fixed) | 16.1 | 34.295 | 2057 | The phone's pane is the whole frame. The pane starts to widen. |
| `sizes:ipad` | 16.3 | 35.438 | 2126 | The pane reaches iPad size on the roll and keeps widening. |
| `sizes:desktop` (fixed) | 17.1 | 36.581 | 2194 | The pane reaches desktop size on the drop. Desktop Now. |
| `sizes:sun` | 17.3 | 37.724 | 2263 | The sun breaks again across the wide water. |
| `sizes:gust` | 18.1 | 38.866 | 2331 | A gust leans the rain; desktop Now holds to be read. |

- The iPad layout is passed through on the roll and is seen at rest in Part 6. Desktop Now (approved key `desktop-01`) holds through bars 17 and 18. The layout passed on bar 16 beat 3 is approved key `ipad-01`.

## Part 6, `tour`

Three shots, two bars each, hard cuts on bars 19, 21 and 23. Each is the real app at one size, pixel for pixel.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `tour:night` | 19.1 | 41.152 | 2469 | Cut: iPad, the night ahead. The screen arrives: the hour sculptures settle above the ribbon in the first 2 beats. Hard cut. |
| `tour:hours` | 20.1 | 43.438 | 2606 | The hour sculptures glint in order from now, one on each half beat of the bar. |
| `tour:week` | 21.1 | 45.724 | 2743 | Cut: desktop, the week. The seven pillars arrive in the first 2 beats, Monday's storm cloud among them. Hard cut. |
| `tour:drip` | 22.1 | 48.009 | 2880 | A drop falls from each rainy day's icon, the second on 22.3. |
| `tour:map` | 23.1 | 50.295 | 3017 | Cut: desktop, the Map at its national view, the country in cast glass, on a recorded day of real data. It arrives in the first 2 beats. Hard cut. |
| `tour:dataline` | 23.2 | 50.866 | 3051 | The real-data line is at full strength, after a fade up over the half beat before. It stands alone and stays to the cut on 25.1. |
| `tour:play` | 23.3 | 51.438 | 3086 | The time bar's knob starts to run, one hour on each beat. Each hour label lights as the knob passes it and the country's weather moves with it. |
| `tour:steps` | 24.1 | 52.581 | 3154 | The knob is on the second hour. It goes on, an hour a beat, to the sixth hour at the cut. |

- Planner's ruling, Dec 4, 2026: each shot is entered at the third beat of the screen-to-screen move (`kit/spec/MOTION.md`, 9.3 The moves, Screen to screen, and 9.4 Screen to screen: what travels), so its first 2 beats are the new screen arriving by `form` and its second bar is the screen at rest with one event. Reason: what arrives on a screen arrives in time with the music, the move keeps its own length, and Now is not shown again at a size it has been seen at. Fallback: the cut lands on the screen at rest.
- The night ahead: iPad, approved key `ipad-02`; `kit/spec/MOTION.md`, 7.3 Tonight: the ribbon and the hour sculptures. The week: desktop, approved key `desktop-03`; `kit/spec/MOTION.md`, 7.4 This week: the pillars. The pillars arrive by `form` and do not rise one after another, because 7.4 limits how fast a pillar may rise. The map: desktop, the Map at its national view, on a recorded day (The real-data line); `kit/spec/MOTION.md`, 8.2 The map's parts. The approved key `desktop-09` gives the look of the Map and not the weather on it: the weather is the recorded day's.
- `tour:map` is its own shot, entered by the hard cut on 23.1 inside the recorded day's own run, from another screen of the same recorded day, at the third beat of the move as above. The first two shots of this part stay on the showcase day. The cue's field `data` names what the shot plays: the recorded day of `film.realDataDay`.
- What moves in bars 23 and 24 is the Map's own and is true on any real day: from `tour:play` on 23.3 the cue sheet moves the time bar's knob one hour on each beat, each hour label lights as the knob passes it, and the country's weather moves with it, to the sixth hour at the cut on 25.1 (`kit/spec/MOTION.md`, 8.2 The map's parts, Time bar; `kit/spec/SCREENS.md`, R27). The bar is not played through. No cue here needs rain at a named spot or a named storm.
- All lightning is held off in this part (Monday's icon and the Map's storm cells, the field `hold`), so that `desk:strike` is the first lightning of the film.

## Part 7, `desk`

One shot from the hard cut on bar 25 to the end of bar 33. The unit `desk` (`kit/spec/MOTION.md`, 10. The film-only objects, The three devices on a desk; approved key `film-desk`). All three screens show Now, fed the same frame, the same time shown and the same kind. A change of kind is `kit/spec/MOTION.md`, 9.3 The moves, Kind to kind, 1 bar from a bar line.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `desk:dark` (fixed) | 25.1 | 54.866 | 3291 | Cut: the dark room. Three devices, one clear night sky on all three. Hard cut. |
| `desk:stars` | 25.3 | 56.009 | 3360 | Stars brighten in turn on all three screens. |
| `desk:lights` | 26.1 | 57.152 | 3429 | The sky on all three changes to the northern lights over this bar. |
| `desk:surge` | 27.1 | 59.438 | 3566 | The northern lights surge on all three screens and colour the desk. |
| `desk:gather` | 28.1 | 61.724 | 3703 | The storm gathers: all three change to the thunderstorm over this bar. Its lightning is held off. |
| `desk:strike` (fixed) | 29.1 | 64.009 | 3840 | Lightning in all three clouds, in the same frame, lights the room. The first lightning of the film. |
| `desk:glow` | 30.1 | 66.295 | 3977 | Light flickers deep inside the three clouds. |
| `desk:dive` (fixed) | 31.1 | 68.581 | 4114 | The film camera starts into the monitor: slowly through the near silence, faster with the riser. |
| `desk:glow2` | 31.3 | 69.724 | 4183 | The clouds flicker again, nearer. |
| `desk:glow3` | 32.2 | 71.438 | 4286 | The clouds flicker a third time as the riser starts; the monitor's cloud fills the frame. |

- Two quiet kinds fit with each at rest for a bar: `clear_night` (bar 25), then `northern_lights` (it arrives through bar 26 and surges on bar 27). The storm gathers through bar 28 so the strike has a cloud to light. The surge is 2 bars long (`kit/spec/MOTION.md`, section 3, `northern_lights`, Events); the film shows its first bar, and the gathering storm takes the lights away over bar 28.
- `desk:strike` stands on the one hit of the break (MEASURED: 10.6 dB over the bar before, 3 ms after the grid). The strike is a glow inside cloud and never a full-frame white (`kit/spec/MOTION.md`, law M10).
- The dive is one unbroken move from the room into the monitor's picture. By `closeups:first` the frame is the storm cloud at a hand's width. It is a join that is not a cut.

## Part 8, `closeups`

No interface until bar 44. One kind per bar, hard cuts on the bar lines, each shot one move of the film camera and one event of its kind on a beat. Order: calm to violent, and no two neighbours in the same light.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `closeups:first` (fixed) | 33.1 | 73.152 | 4389 | The dive ends a hand's width from the storm cloud and the cloud strikes. No interface from here. Not a cut. |
| `closeups:sunny` | 34.1 | 75.438 | 4526 | Cut: sunny. The sun flares through the glass; all its rays are lit by 34.3. Hard cut. |
| `closeups:full_moon` | 35.1 | 77.724 | 4663 | Cut: full_moon. Hard cut. |
| `closeups:glint` | 35.3 | 78.867 | 4731 | A glint runs the moon's rim. |
| `closeups:snow` | 36.1 | 80.009 | 4800 | Cut: snow. Frost starts to grow across the glass and grows through the bar. Hard cut. |
| `closeups:hot` | 37.1 | 82.295 | 4937 | Cut: hot. Hard cut. |
| `closeups:mercury` | 37.2 | 82.867 | 4971 | The mercury runs up, overshoots on the beat and sets. |
| `closeups:showers` | 38.1 | 84.581 | 5074 | Cut: showers. Hard cut. |
| `closeups:drip` | 38.3 | 85.724 | 5143 | A drop swells under the cloud and lets go on the beat. |
| `closeups:blizzard` | 39.1 | 86.867 | 5211 | Cut: blizzard. Hard cut. |
| `closeups:whiteout` | 39.2 | 87.438 | 5246 | A gust drives the snow across the frame. |
| `closeups:run` | 40.1 | 89.152 | 5349 | Cut: smoke. The sun flares red through the smoke. The fast run: four shots on the four beats of the bar. Hard cut. |
| `closeups:run2` | 40.2 | 89.724 | 5383 | Cut: ice. A drop lets go from the ice. Hard cut. |
| `closeups:run3` | 40.3 | 90.295 | 5417 | Cut: dust. A gust lifts the dust. Hard cut. |
| `closeups:run4` | 40.4 | 90.867 | 5451 | Cut: heavy_rain. A sheet of rain crosses. Hard cut. |
| `closeups:tornado` | 41.1 | 91.438 | 5486 | Cut: tornado. The funnel is on its way down. Hard cut. |
| `closeups:touchdown` | 41.4 | 93.152 | 5589 | The funnel touches down on the beat. |
| `closeups:hurricane` | 42.1 | 93.724 | 5623 | Cut: hurricane. Hard cut. |
| `closeups:tear` | 42.2 | 94.295 | 5657 | A gust tears the rain sideways. |
| `closeups:back` | 43.1 | 96.009 | 5760 | Cut: the glass cloud in the evening rain of the moment, close. No bow yet. Hard cut. |
| `closeups:bow` | 43.2 | 96.581 | 5794 | The rainbow shoots out of the cloud, seen close. It lands on 43.3 and is at rest on 43.4. From the landing the frame pulls back. |
| `closeups:desktop` | 44.1 | 98.295 | 5897 | The pull back reaches the framing of desktop Now. The interface arrives round the cloud and the pane starts to narrow. |
| `closeups:ipad` | 44.3 | 99.438 | 5966 | The pane reaches iPad size and keeps narrowing. |
| `closeups:iphone` | 45.1 | 100.581 | 6034 | The pane reaches iPhone size. The frame keeps pulling back, out of the phone's screen. |
| `closeups:sun` | 45.3 | 101.724 | 6103 | The sun breaks under the cloud on the phone's screen. |

- Bar 40 is the one fast run. MEASURED: the map has no kick on any beat or half beat of bar 40, so the run is four shots on its four beats, 1 beat each.
- The light of each neighbour, from each kind's test time in `config/showcase.json`: night storm (33), summer midday (34), moonlit night (35), winter morning (36), hot dusk (37), summer shower with sun (38), white winter storm (39), red smoke, blue ice, tan dust, grey rain (40), late afternoon under a storm (41), grey day at sea (42), the gold evening of the moment (43). UNKNOWN until it is seen: whether heavy rain, the tornado and the hurricane read as three lights. If they do not, the builder swaps `heavy_rain` and `dust` in the run.
- `closeups:back` is a hard cut to the glass cloud in the evening rain of the moment, with the bow held off. `closeups:bow` is the second set piece. From its landing the frame pulls back; the interface arrives by `form` from bar 44 at desktop size (approved key `desktop-01`), the pane narrows to iPad size (`ipad-01`) and to iPhone size (`iphone-01`), 2 beats a step, and through bar 45 the frame pulls back out of the phone's screen.

## Part 9, `return`

The same shot as the pull back. `return:hand` is the end of that move and is not a cut.

| Cue | Bar and beat | Seconds | Frame at 60 fps | What is seen |
| --- | --- | --- | --- | --- |
| `return:hand` (fixed) | 46.1 | 102.867 | 6171 | The last kick. The pull back ends: the phone in the hand, in the street. The hand starts to lower it. Not a cut. |
| `return:bow` | 46.3 | 104.009 | 6240 | The phone is down. The real bow stands over the street, where the app said. |
| `return:hold` | 105.152 s | 105.152 | 6309 | The ring-out. The shot holds and the world does not freeze: the walker walks on, the rain thins, the bow stands. To frame 6599. |

- MEASURED: the last note (103.72 s) is not a hit in the map, so `return:bow` stands on bar 46 beat 3 (104.009 s).
- The real bow over the street does not shoot. It is a real rainbow in a real sky: it comes up as the rain thins and the sun breaks through while the phone is lowered, and it stands where the app said. `bow.shoot` belongs to the glass sculpture and is never used on the street.
- From `return:bow` to the last frame (6599) the shot holds and the world does not freeze: the walker walks on, the rain thins, the bow stands. No fade is put over the ring-out, in picture or in sound.

## The sky of the film

- One instant. Outside the close-ups, the desk's changes of kind and the recorded-day shot, every screen shows the moment (`showcase.moment`) unless a cue moves the hour (`hand:turn`, then `hand:now`). The phone's own clock agrees with it.
- One sky. The sun is low behind the walker and the bow is ahead of the walker, round the point opposite the sun. The app's bow stands in the same quarter of the sky as the street's. Where the true bow stands: `kit/spec/DATA.md`, 4.5 Computed kinds, in order. How the true bow is drawn: `kit/03-METHOD.md`, 8. Light phenomena. The app camera's heading: `kit/spec/MOTION.md`, 12. The camera.
- The light of the street: the last sun under the cloud from behind the walker, low and gold, deep blue above, the ground wet. It is the app's own light at the moment, so the screen and the street agree. The walker's shadow falls ahead.
- The shot `tour:map` plays a recorded day, and its sky is the recorded day's own: the hour, the light and the edge of night on the Map are those of that day's instant, not of the moment (The real-data line).
- One weather. The rain starts on `street:drops`, is steady by `street:rain`, and has thinned to rain with sun by `return:bow`. It never stops for a change of size, screen or kind (`kit/spec/MOTION.md`, law M11).

## The real-data line

Brandon, Dec 4, 2026, 10:07 PM MT: "One more thing regarding the video: at some point on screen it would be nice to have some text to convey to the user that this is actual real data that’s being fed via an API"

Brandon, Dec 4, 2026, 10:22 PM MT: "I don’t think we need to have a stamp of like when it was recorded. I understand you’re trying to put proof there, but I think you would just get in the way of the application. People will read that and automatically know that it’s accurate at the time"

What is his from the first: at some point the film shows text that tells the viewer the data is real and comes through an API. What is his from the second: no stamp of when it was recorded, because it would get in the way of the application. So the line stands alone: nothing is written under it or beside it, and the film puts no date or hour of the recording on the frame. Everything below is Planner's ruling, Dec 4, 2026. A recorded day is the replies of the live sources, recorded by the build at one instant, kept byte for byte, and played back with no outside call. Its folder is in `data/recorded/`, named by its instant, with its list file `manifest.json`, and the address parameter `recorded` plays it.

- Where the line may stand. Planner's ruling, Dec 4, 2026: the real-data line is true of the frames it stands on. It is shown only over a shot that plays a recorded day, and never over the showcase day or a showcase kind, in a preview or in a final. Reason: the showcase day is authored (`kit/spec/DATA.md`, 10.1) and the kit never calls it real; a line that says real data over authored weather would be false. Fallback: none; if no recorded day exists the line is left out of that preview and the status says so.
- Its shot. Planner's ruling, Dec 4, 2026: the shot `tour:map` (`film.realDataShot`), bars 23 and 24, the country in cast glass, the Map at its national view on a recorded day. It is its own shot, entered by the hard cut on 23.1 and left by the cut on 25.1 (`desk:dark`). The two screens before it in `tour` stay on the showcase day. Reason: a map of the whole country always has weather on it, on any real day, so the shot cannot come out empty; and a radar map is the picture people most readily take for live data. Fallback: if no recorded day can play the Map by the time the film freezes, the shot shows the Places screen on a recorded day, the five saved places with their real weather, on the same bars with the same line.
- Which recorded day. Planner's ruling, Dec 4, 2026: the builder's choice among those that can play the Map, judged on the look of the shot by `kit/07-QUALITY-BAR.md`. The build writes its choice into `film.realDataDay`, and the status that first shows the shot names the day and says why, with a still. Reason: the day cannot be known before it is recorded. Fallback: Brandon can name another.
- The words. Planner's ruling, Dec 4, 2026: `film.realDataLine` is: Real data from the National Weather Service API and NOAA. No full stop is drawn after it. Nothing else is written. Reason: the words name only what is true: the values come from those sources. Fallback: none.
- How it is drawn. Planner's ruling, Dec 4, 2026: it is the film's text, drawn by the film's own layer (`src/film/`), like the prompt; it is no part of the app, of `dist/`, of the loop or of the loop's screenshot. Both cuts carry it. It is set in the app's own type family (`kit/04-LOOK.md`), white, on the frame's quietest region: it covers no value, no control, no chip, no legend and no part of the country's rain. At 1920 by 1080 the line's type is at least 48 px, and it scales with the frame. It must not get in the way of the app: it is one line, it is still, and it leaves the picture as soon as the shot ends. Its contrast against what is behind it is at least 7 to 1 on every frame. Reason: it must read on a phone with the sound off and must hide nothing of the app. Fallback: if the picture alone does not give that contrast, a soft dark shade is laid under the text, never a box with an edge.
- When. Planner's ruling, Dec 4, 2026: it arrives on a beat. It fades up over the half beat that ends on 23.2 and is at full strength from 23.2 (the cue `tour:dataline`, 50.866 s). It is gone with the cut on 25.1, with no fade before the cut. It is on screen for 7 beats, 4.0 s. It moves nowhere and nothing in it moves. Reason: 4 seconds is long enough to read one line once. Fallback: none.
- Its tests. Planner's ruling, Dec 4, 2026: `real-data-shot`, `real-data-bytes`, `real-data-words` and `real-data-only-there` (Tests the film adds). Reason: the line is a claim about the film's own frames, so the build must prove it on the frames. Fallback: none.
- Said plainly outside the film. Planner's ruling, Dec 4, 2026: `README.md` and the public review page each carry two sentences, with the build putting in the shot's time in the cut and the recorded day's date. The first: "The weather in the film is a showcase day made for it." The second says that the map at that time, given in minutes and seconds, plays real data, recorded live on that date. In the Without Prompt cut the shot starts at 0:50. Reason: a viewer who reads the line should be able to learn which frames it speaks of. Fallback: none.

## Joins that are not cuts

- `home:tap` to `opens:arrive`: the icon swells until its blue fills the pane.
- `hand:push` to `sizes:phone` to `sizes:desktop`: the camera goes into the screen and the pane widens.
- `desk:dive` to `closeups:first`: the camera goes into the monitor and ends on the storm cloud.
- `closeups:bow` to `return:hand`: the frame pulls back, the interface folds in, the pane narrows, and the camera comes out of the phone into the street.
- Every other change of shot is a hard cut on the frame of its beat or the frame before, never the frame after (`kit/01-BRIEF.md`, Timing). Inside the app nothing is a hard cut.

## Animations on the music

Brandon, Dec 4, 2026, 9:56 PM MT: "We could also time some of the animations to the music. I think that would be cool. Like, I don’t know if you’re planning to have an animation of like the rainbow shooting out of the cloud, but that would be really cool. You could definitely get creative with it. I think we can make an amazing given how beautiful the 3-D objects are going to be on the site, and then pairing them with really nice animations with the music"

- What is his: animations timed to the music, the rainbow shooting out of the cloud, and room to be creative. The choices below are Planner's ruling, Dec 4, 2026. Reason: a cut is not the only thing that can land on the music. Fallback: a cue that does not read in a preview is moved or dropped by the builder under The cues the builder may move.
- The film uses the app's own animations and adds none: what the film shows, the site does. The film fires a named event on a bar and beat and holds its natural schedule off (`kit/spec/MOTION.md`, law M6 and 3.0 What every block shares).
- The rainbow: the event `bow.shoot` (`kit/spec/MOTION.md`, 3.6, Events). Two set pieces: `opens:bow` on bar 11 beat 1, seen small on the phone in the hand, and `closeups:bow` on bar 43 beat 2, seen close, the answer to the storms. The launch is on the cue's beat and the landing 1 beat later, on a kick.
- Every bar from 9 to 45 has at least one cue that fires an animation (the field `fires`); in bars 19, 21, 34, 36 and 40 that cue is also the cut. In `closeups` every shot fires one event of its kind, and one clear instant of it stands on a beat: its start, its peak, its landing, a drop letting go, a funnel touching down. The column Instant says which; the cue's place is that instant. An event that happens once on arrival (`frost.grow`, `mercury.set`, `funnel.touch`) is cued from the shot's start (`kit/spec/MOTION.md`, 3.0 What every block shares).
- In the run of bar 40 a shot is 1 beat long, so only the start of its event is seen.
- No event is fired inside a move of the app (`kit/spec/MOTION.md`, 9.2 Laws for every move (M11)); `bow.shoot` is part of its move and is the exception named there.
- Nothing on the music breaks a law of `kit/spec/MOTION.md`. The world is never sped up (law M8): rain falls at its own speed whatever the tempo, and what locks to the beat is when a thing happens. No more than three flashes in any second, and a flash is a glow inside cloud (law M10).
- In the column Fires, a name with a dot or a single word in the list of events is an event of `kit/spec/MOTION.md`; a name in plain words is a move of `kit/spec/MOTION.md`, 9.3 The moves.

| Cue | Bar and beat | Seconds | Fires | On | Instant | The music at that instant |
| --- | --- | --- | --- | --- | --- | --- |
| `home:glint` | 7.1 | 13.724 | `glint` | home screen icon | start | no drums |
| `home:tap` | 8.3 | 17.152 | `opening, film` | home screen icon | start | no drums; 2 beats before the beat enters; the soft note follows on 8.4 |
| `opens:arrive` | 9.1 | 18.295 | `opening, first launch` | now | start | the beat enters (kick; the level jumps 9.5 dB) |
| `opens:rain` | 10.1 | 20.581 | `opening, first launch (beat 5)` | rainbow | start | kick |
| `opens:bow` | 11.1 | 22.866 | `bow.shoot` | rainbow | launch; the landing is 1 beat later | kick; the landing on 11.2 is a kick |
| `hand:close` | 12.1 | 25.152 | `dragging the hours` | now, hour ring | start | kick |
| `hand:turn` | 12.3 | 26.295 | `dragging the hours (landing)` | now, hour ring | start | kick |
| `hand:now` | 13.1 | 27.438 | `hour to hour` | now | start | kick |
| `hand:bow` | 13.3 | 28.581 | `bow.shoot` | rainbow | launch; the landing is 1 beat later | kick |
| `hand:gust` | 14.1 | 29.724 | `gust` | rainbow | start | kick |
| `hand:drip` | 15.3 | 33.152 | `drip` | rainbow | the let-go | kick |
| `sizes:phone` | 16.1 | 34.295 | `size to size` | now | start | the roll starts (snare, no kick) |
| `sizes:ipad` | 16.3 | 35.438 | `size to size` | now | start | the roll, rising |
| `sizes:sun` | 17.3 | 37.724 | `sunbreak` | rainbow | start | kick |
| `sizes:gust` | 18.1 | 38.866 | `gust` | rainbow | start | kick |
| `tour:night` | 19.1 | 41.152 | `screen to screen (from its third beat)` | tonight | start | kick |
| `tour:hours` | 20.1 | 43.438 | `glint` | tonight, hour sculptures | start | kick |
| `tour:week` | 21.1 | 45.724 | `screen to screen (from its third beat)` | this week | start | kick |
| `tour:drip` | 22.1 | 48.009 | `drip` | this week, rainy days | start | kick |
| `tour:map` | 23.1 | 50.295 | `screen to screen (from its third beat)` | map | start | kick |
| `tour:play` | 23.3 | 51.438 | `time bar, one hour step per beat` | map, time bar | start | kick |
| `tour:steps` | 24.1 | 52.581 | `time bar, one hour step per beat (steps 2 to 6)` | map, time bar | start | kick |
| `desk:stars` | 25.3 | 56.009 | `twinkle` | clear_night | start | no drums |
| `desk:lights` | 26.1 | 57.152 | `kind to kind` | northern_lights | start | no drums |
| `desk:surge` | 27.1 | 59.438 | `aurora.surge` | northern_lights | start | no drums |
| `desk:gather` | 28.1 | 61.724 | `kind to kind` | thunderstorm | start | no drums |
| `desk:strike` | 29.1 | 64.009 | `lightning.strike` | thunderstorm | start | the one hit (10.6 dB over the bar before) |
| `desk:glow` | 30.1 | 66.295 | `lightning.glow` | thunderstorm | start | the tail of the hit |
| `desk:glow2` | 31.3 | 69.724 | `lightning.glow` | thunderstorm | start | near silence |
| `desk:glow3` | 32.2 | 71.438 | `lightning.glow` | thunderstorm | start | the riser starts |
| `closeups:first` | 33.1 | 73.152 | `lightning.strike` | thunderstorm | start | the full beat returns (kick and snare; the level jumps 22.1 dB) |
| `closeups:sunny` | 34.1 | 75.438 | `flare` | sunny | start | kick |
| `closeups:glint` | 35.3 | 78.867 | `glint` | full_moon | peak | kick |
| `closeups:snow` | 36.1 | 80.009 | `frost.grow` | snow | start | kick |
| `closeups:mercury` | 37.2 | 82.867 | `mercury.set` | hot | the overshoot; it starts on 37.1 | kick |
| `closeups:drip` | 38.3 | 85.724 | `drip` | showers | the let-go | kick |
| `closeups:whiteout` | 39.2 | 87.438 | `gust` | blizzard | start | kick |
| `closeups:run` | 40.1 | 89.152 | `flare` | smoke | start | bar 40, the kick off the beat; no hit on this beat |
| `closeups:run2` | 40.2 | 89.724 | `drip` | ice | the let-go | hat |
| `closeups:run3` | 40.3 | 90.295 | `gust` | dust | start | no hit on this beat |
| `closeups:run4` | 40.4 | 90.867 | `sheet` | heavy_rain | start | no hit on this beat |
| `closeups:touchdown` | 41.4 | 93.152 | `funnel.touch` | tornado | the touch; it starts on 41.1 | kick |
| `closeups:tear` | 42.2 | 94.295 | `gust` | hurricane | start | kick |
| `closeups:bow` | 43.2 | 96.581 | `bow.shoot` | rainbow | launch; the landing is 1 beat later | kick; the landing on 43.3 is a kick and snare |
| `closeups:desktop` | 44.1 | 98.295 | `form` | now, desktop | start | kick |
| `closeups:ipad` | 44.3 | 99.438 | `size to size` | now | start | kick |
| `closeups:iphone` | 45.1 | 100.581 | `size to size` | now | start | kick |
| `closeups:sun` | 45.3 | 101.724 | `sunbreak` | rainbow | start of the rise | kick |

## What keeps the film from dragging

Brandon, Dec 4, 2026, 9:41 PM MT: "I just don’t want the demo showcase to be repetitive or boring. Period." The planner answered with the two rules below and the shorter cut. Brandon, Dec 4, 2026, 9:57 PM MT: "Sounds good to me."

- Rule 1, Planner's ruling, Dec 4, 2026: every bar of the body brings a cut or a change a viewer sees without being told: a new shot, a new size, a new screen, a new kind, a strike, or a touch whose result is seen. The cue sheet has at least one cue in every bar from 1 to 46. The test is `bar-change`: `npm run cut` stops if a bar of the body has no cue.
- Rule 2, Planner's ruling, Dec 4, 2026: no kind of weather is the subject of two shots, and no screen is shown twice at the same size.
- The exceptions to rule 2 are the story's own. The moment's weather, rain with the bow, opens the app, comes back at `closeups:back` and stands over the street. Now is seen at each of the three sizes on the way out and again on the way back. The thunderstorm is one event carried by one unbroken move from the desk into the first close-up.
- If a part drags in a preview, the builder shortens shots inside the part first and says so in the status. The track is cut shorter only on Brandon's word.

## The kinds the film shows

The ids are those of `kit/02-SUBJECT.md`, The 25 kinds. The build makes the kinds in this order after the loop's four (`loop.kinds`).

| Order | Kind | Part | Bar | Approved key |
| --- | --- | --- | --- | --- |
| 1 | `rainbow` | `opens`, `hand`, `sizes`; again `closeups` and `return` | 9 to 18; 43 to 46 | `showcase-rainbow` |
| 2 | `clear_night` | `desk` | 25 | `showcase-clear_night` |
| 3 | `northern_lights` | `desk` | 26 and 27 | `showcase-northern_lights` |
| 4 | `thunderstorm` | `desk`, `closeups` | 28 to 33 | `showcase-thunderstorm` |
| 5 | `sunny` | `closeups` | 34 | `showcase-sunny` |
| 6 | `full_moon` | `closeups` | 35 | `showcase-full_moon` |
| 7 | `snow` | `closeups` | 36 | `showcase-snow` |
| 8 | `hot` | `closeups` | 37 | `showcase-hot` |
| 9 | `showers` | `closeups` | 38 | `showcase-showers` |
| 10 | `blizzard` | `closeups` | 39 | `showcase-blizzard` |
| 11 | `smoke` | `closeups`, the run | 40, beat 1 | `showcase-smoke` |
| 12 | `ice` | `closeups`, the run | 40, beat 2 | `showcase-ice` |
| 13 | `dust` | `closeups`, the run | 40, beat 3 | `showcase-dust` |
| 14 | `heavy_rain` | `closeups`, the run | 40, beat 4 | `showcase-heavy_rain` |
| 15 | `tornado` | `closeups` | 41 | `showcase-tornado` |
| 16 | `hurricane` | `closeups` | 42 | `showcase-hurricane` |

- Not shown in the film (9): `partly_cloudy`, `cloudy`, `rain`, `fog`, `haze`, `windy`, `cold`, `stars`, `partly_cloudy_night`. They are in the app and on the review page.

## The cue sheet

- `cut/cues.json` is in the cue-sheet form of the `beat-sync` skill, and `npm run cut` compiles it against `cut/MAP.json` into `cut/CUTLIST.json` and `cut/CUES.md`.
- `at`: bar and beat, as "17.1". A plus sign after the beat is the half beat after it. `at_s`: seconds, used only in the ring-out after bar 46. `id`: the cue's name, its part's id, a colon and a word. `do`: what is seen. `expect`: what the map must have at that place (kick, snare, hat, quiet, none); the compile stops on a mismatch. `fixed`: the cue may not be moved.
- Fields this project adds, which the build's own `npm run cut` reads: `cut` (a hard cut to a new shot starts here; the shot count is the count of these), `kind` (the kind a close-up shows), `fires` (the event or move the cue fires), `on` (the object or kind it fires on), `instant` (which instant of it stands on the cue's beat; the start where none is given), `data` (the data a shot plays; the showcase day where none is given), `layer`, `text_key`, `fade_beats` and `until` (text drawn by the film's own layer: the layer, the config key that holds the words, the length of the fade up in beats ending on the cue, and the place where the text is gone), `hold` (events whose natural schedule is held off from this cue until a cue fires them), `touch` (what the thumb does), `camera` (the film camera move that starts here).
- No cue carries a snap to a measured hit. The grid is the hit (The track and the map).

## The cues the builder may move

- Never: the nine fixed cues. `home:tap` 8.3, `opens:arrive` 9.1, `sizes:phone` 16.1, `sizes:desktop` 17.1, `desk:dark` 25.1, `desk:strike` 29.1, `desk:dive` 31.1, `closeups:first` 33.1, `return:hand` 46.1. Each stands on a measured change of the music, or for the tap 2 beats before one.
- Inside their bars: the two set pieces, `opens:bow` and `closeups:bow`, if the picture asks for it, with the landing kept on a kick.
- Inside their parts: every other cue, onto a beat or half beat of the map, as long as `bar-change` and `event-on-beat` still pass, every move keeps the length `kit/spec/MOTION.md` gives it, and nothing rests for less than `film.minShotBeats` beats. Each move of a cue is written in the status with its reason.

## The film's own camera

Which moves are the film's: `kit/spec/MOTION.md`, 12.14 The film's camera. Planner's ruling, Dec 4, 2026: all numbers here are starting numbers. Reason: no frame of the film exists yet to judge them on. Fallback: none needed; the builder writes the final ones per shot in `cut/SHOTS.md`. Every move goes with `swell`, starts before its cut and is still moving after it. No whip pans, no speed ramps, no shake.

| Move | From | To | Lens (35 mm terms) | How far and how fast |
| --- | --- | --- | --- | --- |
| The street | 1.1 | 4.4 | 35 mm | Follows the walker at walking pace, 2.5 m behind, at shoulder height |
| The push into the screen | `hand:push` 15.1 | `sizes:phone` 16.1 | 50 mm | From 0.40 m from the phone to where the pane's edges meet the frame's edges, in 1 bar |
| The widening | `sizes:phone` 16.1 | `sizes:desktop` 17.1 | none; the pane grows | Phone to iPad in 2 beats, iPad to desktop in 2 beats |
| The desk | `desk:dark` 25.1 | `desk:dive` 31.1 | 35 mm | A push of 2% a bar from 1.6 m from the monitor |
| The dive | `desk:dive` 31.1 | `closeups:first` 33.1 | 35 mm narrowing to 85 mm | One quarter of the way by 32.2, the rest with the riser; it ends 0.10 m from the storm cloud |
| The close-ups | each cut | the next cut | 85 mm, shallow focus | One move a shot: a push of 4% a bar or an arc of 6 degrees a bar, 0.10 m from the glass. In the run, a push of 2% a beat |
| The pull back | the landing, 43.3 | `return:hand` 46.1 | 85 mm widening to 50 mm | To the framing of desktop Now by 44.1; then the pane narrows; from 45.1 out of the phone's screen to 0.40 m from the phone |

## The street: fallback and proof shot

- Generated video is used for the street only, where no screen is read, and at most `film.street.maxClips` clips are kept (3): the walk (bars 1 to 4), the soft street behind the phone (bars 5 to 15), the last look at the bow (bar 46 and the ring-out). How they are made, and the hand: `kit/03-METHOD.md`, 17. The film machinery.
- The named fallback, if the permission is not given or no clip is good enough in `work.takesPerAsset` takes: no generated video; the street is told with the phone alone. Bars 1 to 4: the phone, dark, against the build's own still street plate in the same light, and the first drops land on its glass on `street:drops`. Bar 5: its screen lights. Bar 46: the phone sinks out of the frame and the bow is drawn in the sky over the same plate. No hand: the phone is held by nothing and keeps the walk's movement, and each touch is shown as a ripple of light (`kit/spec/MOTION.md`, 10. The film-only objects, The phone).
- The proof shot is the end of Part 1, Part 2 and the start of Part 3: bar 4 beat 1 to bar 9 beat 3, 6.866 s to 19.438 s, with `home:tap` and `opens:arrive` in it. What it must prove and how it is judged: `kit/03-METHOD.md`, 17. The film machinery.

## If he asks for a shorter film

One named cut, not built unless he asks. Planner's ruling, Dec 4, 2026. Reason: it removes whole bars where the picture loses least, and it leaves one join. Fallback: none; without his word the film is the whole track.

- Bars 1 to 4 are dropped: the file then starts on bar 5, with no join inside the music. Bars 35 to 38 are dropped: one join, bar line to bar line, with a cross-fade of 30 ms (`kit/03-METHOD.md`, Sound and music). 38 bars, about 91.7 s.
- The build makes the edit with the whole-bar tool of the `beat-sync` skill and sends it to Brandon to hear before any frame is cut to it, because nobody in the build can hear. UNKNOWN until he hears it: whether the join at bar 35 is clean.
- In the picture: `street` and `home` share the four bars before the beat, and the close-ups lose `full_moon`, `snow`, `hot` and `showers`. Bars 23 and 24, the shot `tour:map` with the real-data line, stay.

| Part | Bars of the short cut | Bars of the whole track | Fixed cues, short cut (seconds) |
| --- | --- | --- | --- |
| `street` | 1 to 2 | 5 to 6 | none |
| `home` | 3 to 4 | 7 to 8 | `home:tap` 4.3 (8.0) |
| `opens` | 5 to 7 | 9 to 11 | `opens:arrive` 5.1 (9.1) |
| `hand` | 8 to 11 | 12 to 15 | none |
| `sizes` | 12 to 14 | 16 to 18 | `sizes:phone` 12.1 (25.1), `sizes:desktop` 13.1 (27.4) |
| `tour` | 15 to 20 | 19 to 24 | none |
| `desk` | 21 to 28 | 25 to 32 | `desk:dark` 21.1 (45.7), `desk:strike` 25.1 (54.9), `desk:dive` 27.1 (59.4) |
| `closeups` | 29 to 37 | 33, 34, 39 to 45 | `closeups:first` 29.1 (64.0) |
| `return` | 38 and the ring-out | 46 and the ring-out | `return:hand` 38.1 (84.6) |

## If the track changes

- A new file from Brandon replaces the track. The map is made again from it (`kit/03-METHOD.md`, Sound and music). The fixed cues are placed on the new track's own landmarks by the cutting rules of the `beat-sync` skill: the tap 2 beats before the beat enters, the app on the first full downbeat, desktop on the drop, the dark room where the drums go out, the strike on the strongest single hit of the break, the first close-up where the full beat returns, the hand on the last hit. The other cues are fitted between them under the two rules of What keeps the film from dragging.
- `film.bodySeconds`, `film.maxShots`, `music.file`, `music.sha256` and `music.arrangement` follow the new track. Nothing else in the kit changes.
- If a track is ever cut before its own end. Planner's ruling, Dec 4, 2026: the sound fades to silence over the last bar kept, and the picture holds and does not fade. Reason: a cut-off note is heard as a fault. Fallback: none needed. A track that rings out by itself, as this one does, gets no fade.

## Tests the film adds

- `bar-change`: every bar of the body, 1 to 46, has at least one cue. `npm run cut` stops if one has none.
- `event-on-beat`: the clear instant of every animation cue (the field `instant`; for `bow.shoot` its launch and its landing) is drawn within one frame of its beat.
- `real-data-shot`: every frame that shows the real-data line lies inside one shot whose address carries the `recorded` parameter, and the id it names is a folder of `data/recorded/`.
- `real-data-bytes`: every file of that recorded day equals the SHA-256 in its manifest, the manifest says `"recorded": true`, and no file of it carries `"authored"`.
- `real-data-words`: the line on the frame equals `film.realDataLine` character for character, and the film's layer draws no other text on that shot.
- `real-data-only-there`: no frame outside that shot shows the line, and no frame of the loop does.
- The tests of the film-only objects are in `kit/spec/MOTION.md`, 10. The film-only objects.
