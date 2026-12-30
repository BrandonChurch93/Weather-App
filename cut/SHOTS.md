# The shot plan

One block for each shot of `cut/CUTLIST.json`: lens, move, framing, focus, what it starts and ends on, and the approved picture it is judged against. Frames are film frames at `film.fps` 60, read from the cut list.

- Every number here is a starting number (`kit/spec/FILM.md`, The film's own camera: no frame of the film exists yet to judge them on). The final ones are written here, shot by shot, as the shots are built.
- Where the spec gives a number it is used and its place is named. Where a number is chosen here it is marked "chosen", with why.
- Lenses are in 35 mm terms.
- For every shot: the move goes with `swell`, starts before its cut and is still moving after it; no whip pans, no speed ramps, no shake, no lens dirt (`kit/spec/FILM.md`, The film's own camera; `kit/01-BRIEF.md`, The camera). The flash limit of M10 holds in every film move (`kit/spec/MOTION.md`, 12.14).
- A cut stands on the frame of its beat or the frame before, never the frame after. The four joins that are not cuts are named in their shots.
- 20 shots, 69 cues, 6600 frames, 110 s.

## LAB, product first (D3470 film, Dec 18, 2026): look only, not passed, not on main

The blocks below this section are the starting plan of Dec 5, 2026 (20 shots, the street, the phone in the hand). For bars 1 to 24 they do not describe this branch. On this branch `cut/CUTLIST.json` has 23 shots and 67 cues, and bars 1 to 24 are these, by the lead's word of Dec 18 (product from frame zero; no street; no phone alone in the frame; Now once; no type cut by the frame; no storm before 29.1):

| Shot | Starts on (a hard cut) | Frames | Screen | Framing | On its cues |
| --- | --- | --- | --- | --- | --- |
| 1 | `street:open` 1.1 | 0 to 273 | Week, desktop | the whole frame, held | the Week's rain on 1.1 (whole bar), gust on 2.1; the bow and the glow of Monday are held |
| 2 | `street:rain` 3.1 | 274 to 548 | Tonight, iPad | the page whole, as tall as the frame, on the frosted stage, held | glint on the hour sculptures on 4.1 (whole bar) |
| 3 | `home:phone` 5.1 | 549 to 822 | Humidity, desktop | the whole frame, held | gust on 6.1 |
| 4 | `home:glint` 7.1 | 823 to 1096 | Pressure, desktop | the whole frame, held | `home:tap` 8.3 is fixed and fires nothing |
| 5 | `opens:arrive` 9.1 | 1097 to 2193 | Now, iPad (its only appearance) | the page whole, as tall as the frame, on the frosted stage, held for 8 bars: no push, no travel, no change of size | first-launch opening 9.1, rain 10.1, the bow 11.1; the point of the ring taken 12.1 and carried 1.3 hours (onto the 9 PM seat, 9:00 PM) by 12.3, the tap on NOW 13.1, the bow 13.3, gust 14.1, drip 15.3, sunbreak 16.1 |
| 6 | `sizes:desktop` 17.1 | 2194 to 2468 | Wind, desktop | the whole frame, held | gust on 18.1 |
| 7 | `tour:sun` 19.1 | 2469 to 2742 | Sun, desktop | the whole frame, held | sunbreak on 20.1 |
| 8 | `tour:moon` 21.1 | 2743 to 3016 | Moon, iPad | the page whole, as tall as the frame, on the frosted stage, held | gust on 22.1 |
| 9 | `tour:map` 23.1 | 3017 to 3290 | Map, desktop, the recorded day | the whole frame, as before | the real-data line 23.2, the hours from 23.3, as before |

- No lens and no camera of the film is in these shots: the app's own picture is the frame. Nothing here has been judged in motion.
- The names of the parts and cues (`street`, `home`, `sizes:phone`) are the cut list's fixed names (`config/showcase.json`, film.parts and the nine fixed cues) and no longer say what is shown.
- `kit/spec/FILM.md` still describes the older order. It is the kit's and is not changed here.
- From `desk:dark` 25.1 on, the cues and the cuts of the cut list are as they were; what the shots are on this branch is the next table.

### Bars 25 to 46 and the ring-out on this branch (the film seat, Dec 18, 2026, by the lead's word of 8:38 AM MT: look only, not passed)

WRONG, mended Dec 18, 10:50 AM MT: this heading said "Bars 25 to 48". The Dec 4 track has 46 bars (`cut/MAP.json`: 105 beats a minute, bar 46 from 102.867 s) and then rings out from 105.152 s, frame 6309, to frame 6599. There is no bar 47 and no bar 48.

The blocks below still number these shots 8 to 20 and name a street, a hand and a phone at the end. On this branch they are shots 10 to 23, there is no street, no hand and no phone alone in the frame after `desk:dark`, and the end is the app's page alone. Read from the shots' own states on every frame from 3291 to 6599 (`tests/film-desk-into-weather.test.ts`); the frames named as seen were drawn as stills by the real drawer at 960 by 540 on a4ba04d6, not watched as motion.

| Shot | Starts on | Frames | Screen | Framing | On its cues |
| --- | --- | --- | --- | --- | --- |
| 10 | `desk:dark` 25.1, a hard cut from the Map | 3291 to 4525 | Now on the desk's three screens (monitor, iPad, iPhone), one kind on all three at their own sizes: Clear Night from 25.1, Northern Lights from `desk:lights` 26.1, Thunderstorm from `desk:gather` 28.1. From `closeups:first` 33.1 the storm's cloud, close, no interface | the film's own camera, 35 mm: a slow push on the desk (2% a bar, 12% by 31.1); the dive into the monitor from `desk:dive` 31.1; the monitor's page covers the frame on `desk:glow3` 32.2; from there the dive lands (fastest at frame 4336, then slower each frame) and the close view is entered on 33.1 with no cut, at the close view's own speed | `desk:stars` 25.3, `desk:surge` 27.1; lightning in the room whole on `desk:strike` 29.1, at 0.35 on 30.1, 31.3 and 32.2, at no other frame |
| 11 | `closeups:sunny` 34.1, a hard cut | 4526 to 4662 | Sunny, close, no interface | 85 mm close view, a slow push | |
| 12 | `closeups:full_moon` 35.1 | 4663 to 4799 | Full Moon, close | as 11 | `closeups:glint` 35.3 |
| 13 | `closeups:snow` 36.1 | 4800 to 4936 | Snow, close | as 11 | |
| 14 | `closeups:hot` 37.1 | 4937 to 5073 | Hot, close | as 11 | `closeups:mercury` 37.2 |
| 15 | `closeups:showers` 38.1 | 5074 to 5210 | Showers, close | as 11 | `closeups:drip` 38.3 |
| 16 | `closeups:blizzard` 39.1 | 5211 to 5348 | Blizzard, close | as 11 | `closeups:whiteout` 39.2 |
| 17 to 20 | `closeups:run` 40.1, `run2` 40.2, `run3` 40.3, `run4` 40.4 | 5349, 5383, 5417, 5451 (34 or 35 frames each) | Smoke, Ice, Dust, Heavy Rain, close, one beat each | as 11 | |
| 21 | `closeups:tornado` 41.1 | 5486 to 5622 | Tornado, close | as 11 | `closeups:touchdown` 41.4 |
| 22 | `closeups:hurricane` 42.1 | 5623 to 5759 | Hurricane, close | as 11 | `closeups:tear` 42.2 |
| 23 | `closeups:back` 43.1 | 5760 to 6599 | Rainbow: the glass cloud close; the page at desktop size with its interface from `closeups:desktop` 44.1; at iPad size on `closeups:ipad` 44.3 and iPhone size on `closeups:iphone` 45.1, on the frosted stage; the whole frame again, with no interface, from `return:bow` 46.3 to the last frame | close, then the pull back from 43.3 to 44.1; the narrowing 44.1 to 45.1; held at iPhone size on the stage to `return:hand` 46.1; the widening 46.1 to 46.3; from 46.3 a slow push about the frame's middle through the ring-out (2% a bar from rest; the page 4.2% larger at frame 6599) | the bow on `closeups:bow` 43.2, `closeups:sun` 45.3; the interface leaves over two beats from 46.1 |

- The desk is the film's own room in CSS (the dark room, the violet glow, the desk top, the monitor's stand, the iPad's and the iPhone's bodies with their feet); the three screens are the app. Each device's foot lies on the desk top on every frame of the shot.
- The iPad's and the iPhone's screens are their own passes of a recording (`npm run film -- --panes`). Stills drawn without them (`--stills` with no `--panes-of`) show two black boxes labelled as stand-ins: that is the tool's proof mode, not a frame of the film.
- The kinds from 25.1 on are the app's showcase kinds (`config/showcase.json`, kinds): Denver on showcase days (June 18 at 10:00 PM for Clear Night and Thunderstorm, January 18 for Northern Lights, June 18 at 7:42 PM for Rainbow). They are not recorded data and no line on the page says they are; the real-data line stands on the Map alone (shot 9).
- The dive's landing (Dec 18, by the lead's word of 10:32 AM MT; `src/film/shots/desk.ts`, `divePane`; `src/film/shots/common.ts`, `landing`). MEASURED on the states before: the pane's width grew 25.9 film px into frame 4389 and 1.2 out of it, so the dive stopped in one frame on 33.1. Now, from the frame the page fills (4286) the dive goes on at the speed and the gathering it has there, is fastest at frame 4336 (28.7 film px a frame) and comes down to 1.13 into frame 4389, where the close view's own push is 1.12; no step of the dive or of the close view's first frames differs from the step before by 1 film px (before: 24.7). The cues are not moved: the page fills the frame on 32.2 and the close view starts on 33.1 at its own size, to the bit. `landing` is a fifth-degree curve and not the kit's `swell` (`kit/spec/FILM.md`, The film's own camera: "Every move goes with `swell`"): `swell` starts and ends at rest and cannot take over a move at speed. DECIDED by the film seat; the lead's to keep or strike.
- The end's framing (Dec 18, by the same word, "improve the ending framing"; `src/film/settings.ts`, END_PUSH; `src/film/shots/return.ts`, `endPush`). Before, the 360 frames from `return:bow` 46.3 to frame 6599 were one framing that did not move. Now the page closes in about the frame's middle from rest, its speed risen by `swell` over the first bar to 2% a bar (the desk's own slow push) and even from there to the last frame: 4.2% larger at frame 6599, which is inside what the film's layer may enlarge without a second drawing (`PUSH_BY_THE_LAYER`, 1.05). What stood within 41 film px of a side at 46.3 is out of the frame at the end; the week's seven plates stand 230 and 240 film px inside the sides at 46.3 and 214 and 210 at the last frame (MEASURED on stills of 960 by 540), so they stay whole. The kit's word for the end is "the shot holds" (`kit/spec/FILM.md`, Part 9): END_PUSH.perBar 0 is that hold again, to the bit. DECIDED by the film seat as a starting number; the lead's to keep or strike. The picture still has no interface and no words from 46.3 on (D1815): that is not changed.
- WRONG FOUND Dec 18, 10:50 AM MT, in this section's own earlier notes and in the film seat's 9:53 AM report: they gave speeds of the pane through the two changes of size (2.6 then 35.5 film px a frame at the iPad's size on 44.3; 47.1, then 30, then 15 in the last widening) as if they were the picture's. They are the state's, and through a change of size the state's pane is not what is drawn: the film hands the step to the app as a fitted move and takes back the frame the app's own move gives (`src/film/main.ts`, showApp; `src/motion/moves.ts`, sizeMove, with SIZE_FIT.roomShare 0.5 where a ring arrives or leaves). SEEN on 16 stills by the real drawer (960 by 540, frames 5932 to 6000 and 6181 to 6229): the pane is at the iPad's size by frame 5932 (44.2) and stands at it while the ring arrives, through 44.3, then narrows to the phone's size by 45.1; in the last widening it stands at the phone's size while the ring leaves, to about frame 6207 (46.2), and widens to the frame in the one beat that is left. So the picture has a rest at the iPad's size, not a jump of speed, and its last widening is one beat long, not two. At 10:50 AM it was left: the curve is the app's size-to-size move, not a film file. MENDED Dec 18 under the lead's word of 12:12 PM MT (D3477): the next line.
- The changes of size, mended (Dec 18, by the lead's word of 12:12 PM MT, D3477; commit 09894701; look only, not passed; `src/motion/settings.ts`, SIZE_FIT.travelShare 1; `src/motion/moves.ts`, sizeMove and ringClock; neither is a film seat's file, both changed under that word). Cause, READ: in a fitted move where the ring comes or goes the app's frame, camera and parts travelled in the room alone, half of the move (SIZE_FIT.roomShare 0.5), and the app's frame is what the film's pane takes. Now they travel through the whole fitted move and the ring comes or goes over them on its own clock, whose room is written on the move and is the half it was. MEASURED on 50 stills before and 50 after by the real drawer (960 by 540, every 4th frame, 5888 to 6000 and 6164 to 6244; the width over which a still carries sharp detail, film px): before, the picture stood from frame 5924 to 5968 (1500 to 1516) and from 6164 to 6204 (474 to 480), then widened to the whole frame in the 35 frames to 6240, 240 in 4 frames at its fastest; after, it narrows through the whole of 44.1 to 44.3 (1654 at frame 5932, 1560 at 5948, 1514 at 5964) and widens through the whole of 46.1 to 46.3 (498 at 6176, 978 at 6200, 1438 at 6216), 122 in 4 frames at its fastest. Outside the two moves the stills are the same before and after: 15 pairs differ in no pixel, frame 5968 in 0.001% of its pixels. SEEN on the stills, not in motion: the ring forms about the cloud while the frame still narrows and is a little larger while it forms; the hours' words stand by their seats; leaving, the ring is gone by about frame 6204 with the frame half widened. Only the film's page hands `fit`, so the app's own change of size is as it was (`tests/stage-size-fit.test.ts`, "without fit nothing differs"); the cues are not moved. Held by `tests/film-size-steps-drawn.test.ts` on every frame of the three steps. Still there: the legs 44.1 to 44.3 and 44.3 to 45.1 each start and end at rest, so on 44.3 the frame touches rest at the iPad's size for an instant (under 2 film px a frame for 4 frames before frame 5966 and 2 after); a touch, not a hold. The lead's to keep or strike.
- MEASURED on the states, held by the test: of the film's own moves the pane's largest step in one frame inside a shot is 46.1 film px (the pull back at its middle, frame 5855).

### Shot audit: what data each shot plays (the film seat, Dec 18, 2026, by the lead's word of 10:32 AM MT; look only, not passed)

READ from the shots' own states on all 6600 frames (the address of every frame) and from `data/recorded/`. Three words, kept apart: SHOWCASE is the authored day and the authored kinds of `config/showcase.json` (the kit never calls them real, `kit/spec/DATA.md` 10.1); RECORDED is real data of the National Weather Service API and NOAA, recorded live on its day and played back from `data/recorded/`; LIVE is the app asking the services as it runs. No frame of the film is LIVE: every address is given with `mode=capture`, so a frame is a function of its number.

| Shot | Bars of the Dec 4 track | Frames | Address | Data | Readings on the frame | Real-data line |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 to 2 | 0 to 273 | `/week`, desktop | SHOWCASE day | the week's seven days | no |
| 2 | 3 to 4 | 274 to 548 | `/tonight`, iPad | SHOWCASE day | the night's hours | no |
| 3 | 5 to 6 | 549 to 822 | `/humidity`, desktop | SHOWCASE day | humidity | no |
| 4 | 7 to 8 | 823 to 1096 | `/pressure`, desktop | SHOWCASE day | pressure | no |
| 5 | 9 to 16 | 1097 to 2193 | `/now`, iPad | SHOWCASE day; the hour carried 1.3 hours on, to 9:00 PM, and back in bars 12 and 13 (frames 1510 to 1782) | Denver, June 18, the showcase's reading and its hours | no |
| 6 | 17 to 18 | 2194 to 2468 | `/wind`, desktop | SHOWCASE day | wind | no |
| 7 | 19 to 20 | 2469 to 2742 | `/sun`, desktop | SHOWCASE day | the sun's times | no |
| 8 | 21 to 22 | 2743 to 3016 | `/moon`, iPad | SHOWCASE day | the moon | no |
| 9 | 23 to 24 | 3017 to 3290 | `/map?recorded=20261206T0001Z`, desktop | RECORDED: the day `20261206T0001Z` (the instant 2026-12-06 00:01 UTC) | the country's weather of that instant | yes, from frame 3035 (half a beat after 23.1) to the shot's last frame, on this shot alone |
| 10 | 25 to 33 | 3291 to 4525 | `/now?kind=clear_night`, then `northern_lights` from 26.1, `thunderstorm` from 28.1; desktop, iPad and iPhone | SHOWCASE kinds | each kind's authored reading on the three screens until the interface leaves before 32.2; none from there | no |
| 11 to 16 | 34 to 39, one bar each | 4526 to 5348 | `/now?kind=` sunny, full_moon, snow, hot, showers, blizzard | SHOWCASE kinds | none (no interface) | no |
| 17 to 20 | 40, one beat each | 5349 to 5485 | `/now?kind=` smoke, ice, dust, heavy_rain | SHOWCASE kinds | none | no |
| 21, 22 | 41, 42 | 5486 to 5759 | `/now?kind=` tornado, hurricane | SHOWCASE kinds | none | no |
| 23 | 43 to 46 and the ring-out (from frame 6309) | 5760 to 6599 | `/now?kind=rainbow`, desktop, iPad size on 44.3, iPhone size on 45.1, desktop from 46.3 | SHOWCASE kind | none to 44.1; Denver, June 18, 7:42 PM, 64 degrees, Light rain and the showcase's hours and week from 44.1 to 46.1; leaving over two beats; none from 46.3 | no |

- MEASURED Dec 18, 10:50 AM MT: from frame 3291 to frame 6599 no address carries `recorded`; the one shot that does is shot 9. The recorded day's files equal the SHA-256 of its manifest, 144 of 144, the manifest says `"recorded": true` and no file of it carries `"authored"` (the other day on disk, `20261205T0639Z`, 66 of 66, is played by no shot).
- Where the kit calls for recorded data it is used, and nowhere else: `kit/spec/FILM.md`, The real-data line, gives the recorded day to `tour:map` alone and says the line is never shown over the showcase day or a showcase kind. From 25.1 on the kit calls for showcase kinds. So no reading after 25.1 was changed, and none was made up: each is the app's own, of `config/showcase.json`.
- What a viewer cannot tell from the frame: that the readings of shots 1 to 8, 10 and 23 are authored. No line says so on the frame, and the kit asks for none; the kit's two sentences for the README and the review page say it outside the film (`kit/spec/FILM.md`, Said plainly outside the film).
- Seen and left as it is, the app's and not a film file: on shot 5, at the hour carried to 9:00 PM, the lit seat of the ring shows as a pale cloud and not as a bright point. The film's touch ring stands on the app's own mark (within 0.17 px, MEASURED on a4ba04d6).

### The cues' places against the Dec 4 track's own map (MEASURED Dec 18, 10:50 AM MT)

- All 67 cues of `cut/CUTLIST.json` were set against `cut/MAP.json` (the map of the track whose SHA-256 begins a3720e1ed92c): 66 are named by bar and beat, each lies on the map's own time for that bar and beat, and each `found` is the map's own cell there; the 67th, `return:hold`, is named in seconds (105.152 s), in the ring-out, where the map has no bar. None disagrees. `cut/cues.json` names the same 67 places.
- Each cue's frame starts 2.2 to 16.5 ms before its beat and never after it (frame = the whole frames before the beat's time).
- The map's landmarks carry these cues: 9.1 `opens:arrive`, 16.1 `sizes:phone`, 17.1 `sizes:desktop`, 25.1 `desk:dark`, 29.1 `desk:strike`, 33.1 `closeups:first`, 40.1 `closeups:run`, 41.1 `closeups:tornado`, 46.1 `return:hand`. The soft note on 8.4 and the last note on 46.2+ carry no cue.
- The film seat's own labels were wrong where they named bars 47 and 48 (the first form of this section and of `tests/film-desk-into-weather.test.ts`, and the strips and the report of 9:53 AM): those frames are the ring-out. Mended here and in the test; the delivered strips of 9:53 AM still carry the wrong labels.

## Shot 1: `street:open`

- Part: street.
- Starts on: `street:open`, 1.1, frame 0, a hard cut.
- Ends on: frame 548, before the cut to shot 2 on `home:phone` 5.1. Its last cue is `street:pocket`, 4.1, frame 411.
- Length: 549 frames, 9.150 s, 16 beats.
- Cues inside: `street:open` 1.1 (0), `street:drops` 2.1 (137), `street:rain` 3.1 (274), `street:pocket` 4.1 (411).
- Lens: 35 mm (`kit/spec/FILM.md`, The film's own camera, The street).
- Move: Follows the walker at walking pace, 2.5 m behind, at shoulder height (`kit/spec/FILM.md`, The film's own camera). No shake.
- Framing: The walker from behind, the street running away ahead. Chosen: the walker stands a little left of centre with the head on the upper third, so the sky ahead, where the bow will stand, is in the frame from the first frame. The sun is behind the camera and the bow is ahead (`kit/spec/FILM.md`, The sky of the film).
- Focus: Chosen: on the walker's shoulders, deep enough that the wet ground for a few metres ahead is sharp. Why: the first drops and the rings in the puddles are the events of bars 2 and 3 and must be seen.
- Judged against: No approved picture exists for the street. It is judged against the street stills, the working picture (`kit/01-BRIEF.md`, Shot by shot). In Preview 01 it is a stand-in card.
- In Preview 01 (`cut/ANIMATIC.json`): `street:open`: a stand-in card; `street:drops`: a stand-in card; `street:rain`: a stand-in card; `street:pocket`: a stand-in card.
- The proof shot, Dec 5, 2026: no generated clip of the walk passed in `work.takesPerAsset` (4) takes (`assets-src/street/RECIPE.md`). So this shot takes the named fallback (`kit/spec/FILM.md`, The street: fallback and proof shot): no walker and no hand; the phone, dark, held by nothing and keeping the walk's movement, against the build's own still street plate in the same light; the first drops land on its glass on `street:drops`. The lines Lens, Move, Framing and Focus above are those of the walk and no longer hold. The fallback's own follow. They are starting numbers (`kit/spec/FILM.md`, The film's own camera): no frame of the fallback exists yet to judge them on.
- Fallback, the plate: `assets-src/street/Weather App - Street Plate Empty - 1672x941.png`, the street of the walk without the walker, in the light of the moment (`assets-src/street/RECIPE.md`, The fallback's plate). It fills the frame (cover).
- Fallback, lens: Chosen: 35 mm. Why: `kit/spec/FILM.md` gives the street 35 mm and the plate was made as a 35 mm view of it, so a phone drawn through the same lens sits in the plate's own perspective. The change to the 50 mm of shot 2 falls on the cut on 5.1.
- Fallback, move: the phone keeps the walk's movement, a rise and fall of 0.4% of the frame's height on every beat (`kit/spec/MOTION.md`, 10. The film-only objects, The phone). The plate is one still and cannot drift past as a street does. Not chosen here: whether the plate takes a slow push; that is for the builder of `src/film/street/`, on a frame.
- Fallback, framing: Chosen: the phone upright, its glass to the camera, 0.80 m from the camera, which on 35 mm is about a third of the frame's height (a phone 0.147 m tall in a frame 0.46 m tall at that distance). Its centre stands at 0.38 of the frame's width, where the walker stood in the plate of the walk, and at half the frame's height. To its right the far end of the street, the puddles and the sky ahead, where the bow will stand, are clear. Why: for four bars the street is the picture and the phone is the one thing in it, as the walker was. Shot 2 is 0.55 m from the phone on 50 mm, about two thirds of the frame's height, so the cut on 5.1 is one clear step nearer to the same thing.
- Fallback, focus: Chosen: on the phone's glass for the whole shot. The plate keeps its own focus, the near stone sharp and the far end soft, and takes no added blur in this shot. Why: the drops on the glass are the event of `street:drops` and must be sharp, and the street must still be read as the place before the screen lights on 5.1; shot 2 then lets it go soft.
- Fallback, left open: `kit/spec/FILM.md` names what stands on `street:drops` and not what stands on `street:rain` (3.1) or `street:pocket` (4.1) when there is no walker and no hand.
- In the rough cut after Preview 01 the plate without the walker stands on `street:open` for the whole shot (`cut/ANIMATIC.json`, the field `plate`). The phone and the drops are not drawn in it.

## Shot 2: `home:phone`

- Part: home, opens.
- Starts on: `home:phone`, 5.1, frame 549, a hard cut.
- Ends on: frame 1508, before the cut to shot 3 on `hand:close` 12.1. Its last cue is `opens:bow`, 11.1, frame 1371.
- Length: 960 frames, 16.000 s, 28 beats.
- Cues inside: `home:phone` 5.1 (549), `home:wake` 6.1 (686), `home:glint` 7.1 (823), `home:tap` 8.3 (1029), `opens:arrive` 9.1 (1097), `opens:rain` 10.1 (1234), `opens:bow` 11.1 (1371).
- Lens: 50 mm. Chosen: the push of shot 3 is on 50 mm from 0.40 m, and one lens for both shots makes the cut on 12.1 a change of distance alone.
- Move: Bars 5 to 7: the frame keeps the walk's movement, which eases to rest over bar 7 (`home:glint`). Chosen from 8.3: a push of 1% a bar through the press and the opening, so the camera is moving into the cut on 12.1. Why so little: bars 9 to 11 are the app's own opening and the rainbow, and the film adds no move that competes with them.
- Framing: Chosen: 0.55 m from the phone. The phone upright in the hand, the whole pane and the thumb in the frame, the pane's centre on the frame's centre, the street soft behind. Why: the icon's swell on 8.3 and the pane's first frame on 9.1 are read on the whole pane. `home:tap` to `opens:arrive` is a join, not a cut: the icon swells until its blue fills the pane (`kit/spec/FILM.md`, Joins that are not cuts).
- Focus: On the phone's glass. The street behind is soft. Chosen: the focus stays on the glass through the shot.
- Judged against: From 9.1 the screen is judged against iphone-01. No approved picture exists for the home screen or the hand; they are judged against the working picture of the home screen (`kit/01-BRIEF.md`, Shot by shot).
- In Preview 01 (`cut/ANIMATIC.json`): `home:phone`: a stand-in card; `home:wake`: a stand-in card; `home:glint`: a stand-in card; `home:tap`: a stand-in card; `opens:arrive`: `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png`.

## Shot 3: `hand:close`

- Part: hand, sizes.
- Starts on: `hand:close`, 12.1, frame 1509, a hard cut.
- Ends on: frame 2468, before the cut to shot 4 on `tour:night` 19.1. Its last cue is `sizes:gust`, 18.1, frame 2331.
- Length: 960 frames, 16.000 s, 28 beats.
- Cues inside: `hand:close` 12.1 (1509), `hand:turn` 12.3 (1577), `hand:now` 13.1 (1646), `hand:bow` 13.3 (1714), `hand:gust` 14.1 (1783), `hand:push` 15.1 (1920), `hand:drip` 15.3 (1989), `sizes:phone` 16.1 (2057), `sizes:ipad` 16.3 (2126), `sizes:desktop` 17.1 (2194), `sizes:sun` 17.3 (2263), `sizes:gust` 18.1 (2331).
- Lens: 50 mm for the push (`kit/spec/FILM.md`, The film's own camera, The push into the screen). From `sizes:phone` 16.1 there is no film lens: the pane is the frame and grows (`kit/spec/FILM.md`, The film's own camera, The widening). Inside the pane: the app's own lens on iPhone: `camera.focalPx.iphone` 890 CSS px, a vertical field of 51.2 degrees (`kit/spec/MOTION.md`, 12.2); about 25 mm on a frame 24 mm tall (worked out here from that field); then iPad and desktop, as in shots 4 and 5.
- Move: 12.1 to 15.1: 0.40 m from the phone (`kit/spec/FILM.md`, The film's own camera). Chosen: a push of 1% a bar while the thumb turns the ring, so the shot is never still. 15.1 to 16.1: the push into the screen, from 0.40 m to where the pane's edges meet the frame's edges, in 1 bar (`kit/spec/FILM.md`, The film's own camera). 16.1 to 17.1: the pane widens, phone to iPad in 2 beats, iPad to desktop in 2 beats (`kit/spec/FILM.md`, The film's own camera). 17.1 to 19.1: desktop Now holds; only the app's own camera breathes.
- Framing: 12.1: closer on the phone, over the thumb, the hour ring in the middle of the frame. 16.1: the phone's pane is the whole frame's height. 17.1: desktop Now is the frame, pixel for pixel (`kit/01-BRIEF.md`, The camera). `hand:push` to `sizes:phone` to `sizes:desktop` is a join, not a cut.
- Focus: 12.1 to 16.1: on the screen; chosen: the thumb, nearer the lens, is soft, so the ring is read past it. From 16.1 the focus is the app's own (`camera.farSoftPx`).
- Judged against: iphone-01 to 16.1, ipad-01 on 16.3, desktop-01 from 17.1.
- In Preview 01 (`cut/ANIMATIC.json`): `hand:close`: `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png`, the part [0, 0.322, 1, 0.505]; `hand:push`: `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png`, the part [0, 0.18, 1, 0.72]; `hand:drip`: `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png`, the part [0, 0.07, 1, 0.9]; `sizes:phone`: `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png`; `sizes:ipad`: `references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png`; `sizes:desktop`: `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png`.

## Shot 4: `tour:night`

- Part: tour.
- Starts on: `tour:night`, 19.1, frame 2469, a hard cut.
- Ends on: frame 2742, before the cut to shot 5 on `tour:week` 21.1. Its last cue is `tour:hours`, 20.1, frame 2606.
- Length: 274 frames, 4.567 s, 8 beats.
- Cues inside: `tour:night` 19.1 (2469), `tour:hours` 20.1 (2606).
- Lens: No film lens: an interface shot, the pane shown as it is. Inside it: the app's own lens on iPad: `camera.focalPx.ipad` 1433 CSS px, a vertical field of 32.4 degrees (`kit/spec/MOTION.md`, 12.2); about 41 mm on a frame 24 mm tall (worked out here from that field).
- Move: Chosen: none from the film. The app's camera settles the hour sculptures in the first 2 beats and then breathes. Why: two bars is the time it takes to read this screen, and a film move over an iPad pane would move its dark surround as well.
- Framing: Chosen: the iPad pane whole, centred, as tall as the frame, a dark surround left and right. Why: the pane is narrower than the frame and is never cropped or stretched.
- Focus: The app's own (`camera.farSoftPx.ipad`).
- Judged against: ipad-02.
- In Preview 01 (`cut/ANIMATIC.json`): `tour:night`: `references/approved/screens/ipad/Weather App - iPad 02 Tonight - 2388x1668.png`.

## Shot 5: `tour:week`

- Part: tour.
- Starts on: `tour:week`, 21.1, frame 2743, a hard cut.
- Ends on: frame 3016, before the cut to shot 6 on `tour:map` 23.1. Its last cue is `tour:drip`, 22.1, frame 2880.
- Length: 274 frames, 4.567 s, 8 beats.
- Cues inside: `tour:week` 21.1 (2743), `tour:drip` 22.1 (2880).
- Lens: No film lens: an interface shot. Inside it: the app's own lens on desktop: `camera.focalPx.desktop` 1046 CSS px, a vertical field of 41.5 degrees (`kit/spec/MOTION.md`, 12.2); about 32 mm on a frame 24 mm tall (worked out here from that field).
- Move: Chosen: none from the film. The seven pillars arrive in the first 2 beats; then the app's camera breathes. Why: as shot 4.
- Framing: The desktop pane is the frame, pixel for pixel.
- Focus: The app's own (`camera.farSoftPx.desktop`).
- Judged against: desktop-03.
- In Preview 01 (`cut/ANIMATIC.json`): `tour:week`: `references/approved/screens/desktop/Weather App - Desktop 03 This Week - 2816x1584.png`.

## Shot 6: `tour:map`

- Part: tour.
- Starts on: `tour:map`, 23.1, frame 3017, a hard cut.
- Ends on: frame 3290, before the cut to shot 7 on `desk:dark` 25.1. Its last cue is `tour:steps`, 24.1, frame 3154.
- Length: 274 frames, 4.567 s, 8 beats.
- Cues inside: `tour:map` 23.1 (3017), `tour:dataline` 23.2 (3051), `tour:play` 23.3 (3086), `tour:steps` 24.1 (3154).
- Lens: No film lens: an interface shot. Inside it the Map's own camera, looking down on the slab (`kit/spec/MOTION.md`, 12.7 The Map's camera); the desktop lens is the one of shot 5.
- Move: Chosen: none from the film. The Map arrives in the first 2 beats and the time bar's knob runs an hour a beat from 23.3. Why: the real-data line stands alone on this shot and is read against a still frame.
- Framing: The desktop pane is the frame: the country in cast glass at its national view. The real-data line (`film.realDataLine`) is at full strength on 23.2 and stays to the cut on 25.1 (`kit/spec/FILM.md`, The real-data line). Preview 01 does not draw it.
- Focus: The app's own.
- Judged against: desktop-09, for the look of the Map only; its weather is the recorded day's.
- In Preview 01 (`cut/ANIMATIC.json`): `tour:map`: `references/approved/screens/desktop/Weather App - Desktop 09 Map Rain - 2816x1584.png`.

## Shot 7: `desk:dark`

- Part: desk, closeups.
- Starts on: `desk:dark`, 25.1, frame 3291, a hard cut.
- Ends on: frame 4525, before the cut to shot 8 on `closeups:sunny` 34.1. Its last cue is `closeups:first`, 33.1, frame 4389.
- Length: 1235 frames, 20.583 s, 36 beats.
- Cues inside: `desk:dark` 25.1 (3291), `desk:stars` 25.3 (3360), `desk:lights` 26.1 (3429), `desk:surge` 27.1 (3566), `desk:gather` 28.1 (3703), `desk:strike` 29.1 (3840), `desk:glow` 30.1 (3977), `desk:dive` 31.1 (4114), `desk:glow2` 31.3 (4183), `desk:glow3` 32.2 (4286), `closeups:first` 33.1 (4389).
- Lens: 35 mm from 25.1; in the dive, 35 mm narrowing to 85 mm (`kit/spec/FILM.md`, The film's own camera, The desk and The dive).
- Move: 25.1 to 31.1: a push of 2% a bar from 1.6 m from the monitor (`kit/spec/FILM.md`, The film's own camera). 31.1 to 33.1: the dive, one quarter of the way by 32.2, the rest with the riser; it ends 0.10 m from the storm cloud (`kit/spec/FILM.md`, The film's own camera). Chosen for 33.1 to 34.1: the dive's end eases into a push of 4% a bar, the close-ups' own rate, so the camera is still moving at the cut on 34.1.
- Framing: 25.1: the dark room, the three devices in one frame, the monitor between the iPad and the phone, the desk's edge low in the frame, as film-desk has them. 33.1: the monitor's storm cloud alone, no interface. `desk:dive` to `closeups:first` is a join, not a cut.
- Focus: Chosen for 25.1 to 31.1: deep, all three screens sharp. Why: the part's point is one sky on all three. In the dive the focus stays on the monitor's cloud and grows shallow as the lens narrows; at 33.1 it is on the nearest face of the cloud.
- Judged against: film-desk for the room. The skies on the three screens: the showcases of clear night, northern lights and thunderstorm. From 33.1: the showcase of the thunderstorm.
- In Preview 01 (`cut/ANIMATIC.json`): `desk:dark`: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`; `desk:stars`: `references/approved/showcases/Weather App - Showcase Clear Night - 2816x1584.png`; `desk:lights`: `references/approved/showcases/Weather App - Showcase Northern Lights - 2816x1584.jpg`; `desk:gather`: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`, the part [0.1, 0.06, 0.86, 0.86]; `desk:strike`: `references/approved/showcases/Weather App - Showcase Thunderstorm - 2816x1584.jpg`; `desk:glow`: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`, the part [0.1, 0.06, 0.86, 0.86]; `desk:dive`: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`, the part [0.22, 0.11, 0.7, 0.7]; `desk:glow2`: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`, the part [0.32, 0.21, 0.5, 0.5]; `desk:glow3`: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`, the part [0.471, 0.293, 0.17, 0.17]; `closeups:first`: `references/approved/showcases/Weather App - Showcase Thunderstorm - 2816x1584.jpg`, the part [0.15, 0.1, 0.7, 0.7].

## Shot 8: `closeups:sunny`

- Part: closeups.
- Starts on: `closeups:sunny`, 34.1, frame 4526, a hard cut.
- Ends on: frame 4662, before the cut to shot 9 on `closeups:full_moon` 35.1. Its last cue is `closeups:sunny`, 34.1, frame 4526.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:sunny` 34.1 (4526).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 4% a bar (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: a push, because the sun's flare builds toward the lens through the bar. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of sunny.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:sunny`: `references/approved/showcases/Weather App - Showcase Sunny - 2816x1584.jpg`.

## Shot 9: `closeups:full_moon`

- Part: closeups.
- Starts on: `closeups:full_moon`, 35.1, frame 4663, a hard cut.
- Ends on: frame 4799, before the cut to shot 10 on `closeups:snow` 36.1. Its last cue is `closeups:glint`, 35.3, frame 4731.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:full_moon` 35.1 (4663), `closeups:glint` 35.3 (4731).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: An arc of 6 degrees a bar, to the left (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: an arc, because the glint on 35.3 runs the moon's rim and a turning camera makes that light travel. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of the full moon.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:full_moon`: `references/approved/showcases/Weather App - Showcase Full Moon - 2816x1584.png`.

## Shot 10: `closeups:snow`

- Part: closeups.
- Starts on: `closeups:snow`, 36.1, frame 4800, a hard cut.
- Ends on: frame 4936, before the cut to shot 11 on `closeups:hot` 37.1. Its last cue is `closeups:snow`, 36.1, frame 4800.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:snow` 36.1 (4800).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 4% a bar (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: a push, because the frost grows across the glass through the bar and the frame closes on it. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of snow.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:snow`: `references/approved/showcases/Weather App - Showcase Snow - 2816x1584.jpg`.

## Shot 11: `closeups:hot`

- Part: closeups.
- Starts on: `closeups:hot`, 37.1, frame 4937, a hard cut.
- Ends on: frame 5073, before the cut to shot 12 on `closeups:showers` 38.1. Its last cue is `closeups:mercury`, 37.2, frame 4971.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:hot` 37.1 (4937), `closeups:mercury` 37.2 (4971).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: An arc of 6 degrees a bar, to the right (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: an arc, so two pushes do not stand side by side, and the mercury's rise on 37.2 is seen from the side. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of hot.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:hot`: `references/approved/showcases/Weather App - Showcase Hot - 2816x1584.jpg`.

## Shot 12: `closeups:showers`

- Part: closeups.
- Starts on: `closeups:showers`, 38.1, frame 5074, a hard cut.
- Ends on: frame 5210, before the cut to shot 13 on `closeups:blizzard` 39.1. Its last cue is `closeups:drip`, 38.3, frame 5143.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:showers` 38.1 (5074), `closeups:drip` 38.3 (5143).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 4% a bar (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: a push, toward the drop that swells under the cloud and lets go on 38.3. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of showers.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:showers`: `references/approved/showcases/Weather App - Showcase Showers - 2816x1584.jpg`.

## Shot 13: `closeups:blizzard`

- Part: closeups.
- Starts on: `closeups:blizzard`, 39.1, frame 5211, a hard cut.
- Ends on: frame 5348, before the cut to shot 14 on `closeups:run` 40.1. Its last cue is `closeups:whiteout`, 39.2, frame 5246.
- Length: 138 frames, 2.300 s, 4 beats.
- Cues inside: `closeups:blizzard` 39.1 (5211), `closeups:whiteout` 39.2 (5246).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: An arc of 6 degrees a bar, to the left (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: an arc, against the way the gust drives the snow on 39.2, so the snow crosses the frame faster. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of the blizzard.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:blizzard`: `references/approved/showcases/Weather App - Showcase Blizzard - 2816x1584.jpg`.

## Shot 14: `closeups:run`

- Part: closeups.
- Starts on: `closeups:run`, 40.1, frame 5349, a hard cut.
- Ends on: frame 5382, before the cut to shot 15 on `closeups:run2` 40.2. Its last cue is `closeups:run`, 40.1, frame 5349.
- Length: 34 frames, 0.567 s, 1 beats.
- Cues inside: `closeups:run` 40.1 (5349).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 2% a beat (`kit/spec/FILM.md`, The film's own camera: in the run, a push of 2% a beat).
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: the smoke glass sits dead centre, the same place in all four shots of the run, so the eye does not hunt across four cuts in one bar.
- Focus: On the nearest face of the glass; everything behind it soft.
- Judged against: The showcase of smoke.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:run`: `references/approved/showcases/Weather App - Showcase Smoke - 2816x1584.jpg`.

## Shot 15: `closeups:run2`

- Part: closeups.
- Starts on: `closeups:run2`, 40.2, frame 5383, a hard cut.
- Ends on: frame 5416, before the cut to shot 16 on `closeups:run3` 40.3. Its last cue is `closeups:run2`, 40.2, frame 5383.
- Length: 34 frames, 0.567 s, 1 beats.
- Cues inside: `closeups:run2` 40.2 (5383).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 2% a beat (`kit/spec/FILM.md`, The film's own camera: in the run, a push of 2% a beat).
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: the ice glass sits dead centre, the same place in all four shots of the run, so the eye does not hunt across four cuts in one bar.
- Focus: On the nearest face of the glass; everything behind it soft.
- Judged against: The showcase of freezing rain and sleet, which stands for the kind `ice`.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:run2`: `references/approved/showcases/Weather App - Showcase Freezing Rain and Sleet - 2816x1584.jpg`.

## Shot 16: `closeups:run3`

- Part: closeups.
- Starts on: `closeups:run3`, 40.3, frame 5417, a hard cut.
- Ends on: frame 5450, before the cut to shot 17 on `closeups:run4` 40.4. Its last cue is `closeups:run3`, 40.3, frame 5417.
- Length: 34 frames, 0.567 s, 1 beats.
- Cues inside: `closeups:run3` 40.3 (5417).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 2% a beat (`kit/spec/FILM.md`, The film's own camera: in the run, a push of 2% a beat).
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: the dust glass sits dead centre, the same place in all four shots of the run, so the eye does not hunt across four cuts in one bar.
- Focus: On the nearest face of the glass; everything behind it soft.
- Judged against: The showcase of dust.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:run3`: `references/approved/showcases/Weather App - Showcase Dust - 2816x1584.png`.

## Shot 17: `closeups:run4`

- Part: closeups.
- Starts on: `closeups:run4`, 40.4, frame 5451, a hard cut.
- Ends on: frame 5485, before the cut to shot 18 on `closeups:tornado` 41.1. Its last cue is `closeups:run4`, 40.4, frame 5451.
- Length: 35 frames, 0.583 s, 1 beats.
- Cues inside: `closeups:run4` 40.4 (5451).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 2% a beat (`kit/spec/FILM.md`, The film's own camera: in the run, a push of 2% a beat).
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: the heavy_rain glass sits dead centre, the same place in all four shots of the run, so the eye does not hunt across four cuts in one bar.
- Focus: On the nearest face of the glass; everything behind it soft.
- Judged against: The showcase of heavy rain.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:run4`: `references/approved/showcases/Weather App - Showcase Heavy Rain - 2816x1584.jpg`.

## Shot 18: `closeups:tornado`

- Part: closeups.
- Starts on: `closeups:tornado`, 41.1, frame 5486, a hard cut.
- Ends on: frame 5622, before the cut to shot 19 on `closeups:hurricane` 42.1. Its last cue is `closeups:touchdown`, 41.4, frame 5589.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:tornado` 41.1 (5486), `closeups:touchdown` 41.4 (5589).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: A push of 4% a bar (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: a push, because the funnel comes down through the bar and touches down on 41.4. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface. Chosen: the cloud's base sits high in the frame so the funnel has room to come down.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of the tornado.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:tornado`: `references/approved/showcases/Weather App - Showcase Tornado - 2816x1584.jpg`.

## Shot 19: `closeups:hurricane`

- Part: closeups.
- Starts on: `closeups:hurricane`, 42.1, frame 5623, a hard cut.
- Ends on: frame 5759, before the cut to shot 20 on `closeups:back` 43.1. Its last cue is `closeups:tear`, 42.2, frame 5657.
- Length: 137 frames, 2.283 s, 4 beats.
- Cues inside: `closeups:hurricane` 42.1 (5623), `closeups:tear` 42.2 (5657).
- Lens: 85 mm, shallow focus (`kit/spec/FILM.md`, The film's own camera, The close-ups).
- Move: An arc of 6 degrees a bar, to the right (`kit/spec/FILM.md`, The film's own camera: one move a shot, a push of 4% a bar or an arc of 6 degrees a bar). Chosen between the two: an arc, the way the storm turns, as the gust tears the rain sideways on 42.2. The move starts before the cut and is still going after it.
- Framing: 0.10 m from the glass (`kit/spec/FILM.md`, The film's own camera); the glass fills between `framing.closeup.minFill` 0.55 and `framing.closeup.maxFill` 0.9 of the frame (config). Chosen: it starts at 0.65 of the frame, so a push never passes the upper limit inside one bar. The camera stays level (`kit/spec/MOTION.md`, 12.14). No interface.
- Focus: On the nearest face of the glass; everything behind it soft. Chosen: the focus does not move inside the shot, because one bar is too short to read a pull.
- Judged against: The showcase of the hurricane.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:hurricane`: `references/approved/showcases/Weather App - Showcase Hurricane - 2816x1584.jpg`.

## Shot 20: `closeups:back`

- Part: closeups, return.
- Starts on: `closeups:back`, 43.1, frame 5760, a hard cut.
- Ends on: frame 6599, before the last frame of the film. Its last cue is `return:hold`, the ring-out, 105.152 s, frame 6309.
- Length: 840 frames, 14.000 s, to the end of the film.
- Cues inside: `closeups:back` 43.1 (5760), `closeups:bow` 43.2 (5794), `closeups:desktop` 44.1 (5897), `closeups:ipad` 44.3 (5966), `closeups:iphone` 45.1 (6034), `closeups:sun` 45.3 (6103), `return:hand` 46.1 (6171), `return:bow` 46.3 (6240), `return:hold` 105.152 s (6309).
- Lens: 85 mm on the cut; from the landing on 43.3, 85 mm widening to 50 mm (`kit/spec/FILM.md`, The film's own camera, The pull back). Between 44.1 and 45.1 the pane is the frame and narrows, with the app's own lenses of shots 3 to 5.
- Move: 43.1 to 43.3: chosen: a push of 4% a bar, the close-ups' own rate, into the bow's shot out of the cloud. 43.3 to 46.1: the pull back: to the framing of desktop Now by 44.1; then the pane narrows, to iPad size on 44.3 and to iPhone size on 45.1; from 45.1 out of the phone's screen, to 0.40 m from the phone on 46.1 (`kit/spec/FILM.md`, The film's own camera). 46.1 to 46.3: the hand lowers the phone; chosen: the camera does not follow it down. The ring-out: chosen: a push of 1% for each 4 beats' length of time, so the hold is not a freeze. Why: `return:hold` says the shot holds and the world does not freeze.
- Framing: 43.1: the glass cloud close, 0.10 m, no bow yet. 44.1: desktop Now is the frame. 45.1: the phone's pane is the frame's height. 46.1: the phone in the hand, in the street. 46.3 to the end: the street, the bow over it in the quarter of the sky where the app drew it (`kit/spec/FILM.md`, The sky of the film). `closeups:bow` to `return:hand` is a join, not a cut.
- Focus: 43.1: on the nearest face of the cloud, shallow. From 44.1 to 46.1: the app's own, then on the phone's glass. Chosen from 46.1 to 46.3: the focus goes from the phone to the street and the bow as the phone sinks. Why: the bow is the last thing the film asks to be read.
- Judged against: The showcase of rain with a rainbow to 44.1; desktop-01, ipad-01 and iphone-01 through the narrowing. No approved picture exists for the street: the street stills.
- In Preview 01 (`cut/ANIMATIC.json`): `closeups:back`: `references/approved/showcases/Weather App - Showcase Rain With a Rainbow - 2816x1584.jpg`, the part [0.22, 0.04, 0.5, 0.5]; `closeups:bow`: `references/approved/showcases/Weather App - Showcase Rain With a Rainbow - 2816x1584.jpg`; `closeups:desktop`: `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png`; `closeups:ipad`: `references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png`; `closeups:iphone`: `references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png`; `return:hand`: a stand-in card; `return:bow`: a stand-in card; `return:hold`: a stand-in card.
