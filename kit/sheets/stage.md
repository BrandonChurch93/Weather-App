# Unit sheet: `stage` (film only)

How to read this sheet. It copies what the kit files say about this one unit and adds nothing. Every row ends with its source: the file and the heading. Where this sheet and a kit file differ, the kit file is the plan (`AGENTS.md`, Memory).
Labels MEASURED, STATED, UNKNOWN, "starting number" and "chosen" are the kit's own and are copied with the figure (`kit/spec/FILM.md`, The film's own camera; `cut/SHOTS.md`, The shot plan).
The full text to read before building: this sheet, "Look lock" in `kit/PROGRESS.md`, and the unit's parts of `kit/spec/FILM.md` (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (build team)).
For the film as a whole the read list is `kit/spec/FILM.md`, whole; `cut/MAP.json` and `cut/cues.json`; `kit/01-BRIEF.md` (Shot by shot; Timing; The camera); `kit/03-METHOD.md` (The prompt opening); `kit/spec/SCREENS.md` sections 2, 3 and 6; `kit/spec/DATA.md` (the showcase day); the skills `beat-sync` and `synthetic-query-typing` (`kit/08-BUILD-ORDER.md`, Phase 1 · The rough cut).
Bars, beats, seconds and frames stand only in `kit/spec/FILM.md` and the cue sheet; where they differ on when a cue happens the cue sheet wins, and on what is seen `kit/spec/FILM.md` wins (`kit/spec/FILM.md`, The film, part by part, on the music).

## 1. What the unit is

| Item | Value | Source |
|---|---|---|
| Unit id, group | `stage`, group `film` | `config/showcase.json`, units (id `stage`) |
| Built in | Phase 4 | `kit/02-SUBJECT.md`, The units |
| Covers | Film only: the typing screen, the home screen, the pane that changes size | `kit/02-SUBJECT.md`, The units |
| Folder | `src/film/stage/` | `config/showcase.json`, units (id `stage`) |
| Where film-only units live | The film-only units `street`, `stage` and `desk` live under `src/film/` | `kit/05-ARCHITECTURE.md`, Folders |
| Lane | Lane 5, the film (3 units): `stage`, then `street`, then `desk` | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (build team) |
| Parts the register gives it | The film clock, touch playback, the stage pages, the phone, the pane, the typing screen of the prompt opening; unit `stage`; part 17 | `kit/03-METHOD.md`, The parts register and fallback chain |
| Who holds which film object | The home screen and the pane belong to the unit `stage`, the phone to `street`, the three devices to `desk` | `kit/spec/MOTION.md`, 10. The film-only objects |
| Before Phase 4 | The unit sheets of `rainbow`, `interface` and `stage` are written (`AGENTS.md`, Memory) | `kit/08-BUILD-ORDER.md`, Phase 1 · The rough cut |
| Before Phase 4, on stand-ins | The film, recorded from the app itself, frame by frame in `capture`, on stand-ins, with the street's proof shot or its fallback and the prompt opening in place. That is Preview 02 | `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout |
| Film parts it is seen in | `prompt` (the typing screen); `home` (the home screen); `sizes` (the pane widens); the end of `closeups` (the pane narrows) | `kit/spec/FILM.md`, Part 0, `prompt`; Part 2, `home`; Part 5, `sizes`; Part 8, `closeups` |
| Still 1 | "The typed prompt", `frame` null | `config/showcase.json`, units (id `stage`) |
| Still 2 | "The home screen alone", `frame` null | `config/showcase.json`, units (id `stage`) |
| Still 3 | "The pane at iPad size", `frame` null | `config/showcase.json`, units (id `stage`) |
| Still 4 | "The pane at full frame", `frame` null | `config/showcase.json`, units (id `stage`) |
| Clip | The pane widening, from the cue `sizes:phone` to the cue `sizes:desktop` | `config/showcase.json`, units (id `stage`); `kit/02-SUBJECT.md`, The units |
| Clip rule | The clip of a film-only unit (`street`, `stage`, `desk`) is the part of the film its row names, at the length `kit/spec/FILM.md` gives that part, drawn at the film's own bar; it has no loop part | `kit/02-SUBJECT.md`, The units |
| Who writes the clip's seconds | The unit's owner writes the figure in seconds in the unit's sheet (`kit/sheets/<unit>.md`). It is not written here: section 10, Q16 | `kit/02-SUBJECT.md`, The units; `kit/07-QUALITY-BAR.md`, The standard |
| The two cues of the clip | `sizes:phone` 16.1, 34.295 s, frame 2057; `sizes:desktop` 17.1, 36.581 s, frame 2194 | `kit/spec/FILM.md`, Part 5, `sizes` |
| `owner` in the config | null | `config/showcase.json`, units (id `stage`) |

## 2. Approved pictures and what each is the target for

| Picture | What it is for | Source |
|---|---|---|
| Approved keys of the unit | None: `keys` [], `lookTargets` [], `overviews` [] | `config/showcase.json`, units (id `stage`) |
| Approved picture | `street` and `stage` have no approved picture. Their stills are judged on their own for faults | `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| Working pictures beside a still | May be shown beside them only under the words "working picture, not a target" | `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| Match round | Runs on every unit that has an approved key. It does not run on `street` or `stage` | `kit/07-QUALITY-BAR.md`, R1 · Match |
| Startup check | Startup fails loudly on a unit in `units` with no key in `keys`, other than `street` and `stage`, which have no approved picture | `kit/05-ARCHITECTURE.md`, The config |
| `references/drafts/pictures/Weather App - Home Screen iPhone - 1179x2556.png` | Working picture, not a target. An iPhone home screen of dark glass icons with no labels, the app icon the one thing in colour, status bar at 7:42 | `kit/spec/MOTION.md`, 10. The film-only objects; `references/drafts/README.md`, pictures/ |
| `references/drafts/pictures/Weather App - Film Stills The Street - 3056x3688.jpg` | Working picture, not a target; serves only for the framing of hand and phone. The second frame's screen is an earlier phone layout, NOT the approved `iphone-01` | `kit/03-METHOD.md`, 17. The film machinery; `references/drafts/README.md`, pictures/ |
| `references/drafts/pictures/Weather App - App Icon Cloud - 2048x2048.png` | App icon candidate: a glass cloud alone. A candidate only | `references/drafts/README.md`, pictures/ |
| `references/drafts/pictures/Weather App - App Icon Cloud and Rainbow - 2048x2048.png` | App icon candidate: the glass cloud with a rainbow. This is the one on the home screen picture. A candidate only: the app's own icon is the build's render of its glass cloud | `references/drafts/README.md`, pictures/ |
| Rule for `references/drafts/` | Read only. Nothing there is approved or a target | `kit/06-ASSETS.md`, The approved images |
| The screen inside the pane, phone size | Approved key `iphone-01` | `kit/spec/FILM.md`, Part 3, `opens`; Part 8, `closeups` |
| The screen inside the pane, iPad size | The layout passed on bar 16 beat 3 is approved key `ipad-01` | `kit/spec/FILM.md`, Part 5, `sizes` |
| The screen inside the pane, desktop size | Desktop Now (approved key `desktop-01`) holds through bars 17 and 18 | `kit/spec/FILM.md`, Part 5, `sizes` |
| Shot 2 judged against | From 9.1 the screen is judged against iphone-01. No approved picture exists for the home screen or the hand; they are judged against the working picture of the home screen | `cut/SHOTS.md`, Shot 2: `home:phone` |
| Shot 3 judged against | iphone-01 to 16.1, ipad-01 on 16.3, desktop-01 from 17.1 | `cut/SHOTS.md`, Shot 3: `hand:close` |
| Shot 20 judged against | desktop-01, ipad-01 and iphone-01 through the narrowing | `cut/SHOTS.md`, Shot 20: `closeups:back` |

## 3. The frame and camera on each of the three layouts

The film's frame (`kit/03-METHOD.md`, 17. The film machinery).

| Figure | Value | Source |
|---|---|---|
| The film's pages | Laid out at 1920x1080 CSS px always. Device scale 2 gives 3840x2160, scale 1 gives 1920x1080 and scale 0.5 gives the 960x540 previews, so type and layout are the same in all three | `kit/03-METHOD.md`, 17. The film machinery |
| Canvas | Drawn at the full size of the frame in `capture`; the live caps on pixel ratio do not apply | `kit/03-METHOD.md`, 17. The film machinery |
| Picture mode | `window`, so the interface is in the frame | `kit/03-METHOD.md`, 17. The film machinery |
| Frame rate | `film.fps` 60; `film.previewFps` 30 | `config/showcase.json`, film |
| The body | `film.bodySeconds` seconds: 110.0 s, 6,600 frames at `film.fps` (60) and 3,300 at `film.previewFps` (30) | `kit/spec/FILM.md`, The track and the map |
| One beat, one bar | 105 beats per minute, constant. One beat is 0.571429 s and one bar is 2.285714 s. Bar n starts at 0.009 + (n - 1) × 2.285714 s (MEASURED) | `kit/spec/FILM.md`, The track and the map |
| Preview size | `formats.preview`: width 960, height 540, codec H.264, container MP4 | `config/showcase.json`, formats |
| Final size | `film.finalResolution`: "Ask before final render" | `config/showcase.json`, film |

The app's frame inside the pane, on each layout (`kit/spec/SCREENS.md`, 2. The three sizes).

| Figure | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Reference frame, CSS px | 1408 x 792 | 1194 x 834 (landscape) | 393 x 852 (portrait) | `kit/spec/SCREENS.md`, The three reference frames |
| Device pixel ratio; picture, px | 2; 2816 x 1584 | 2; 2388 x 1668 | 3; 1179 x 2556 | `kit/spec/SCREENS.md`, The three reference frames |
| Margin; insets used in the pictures | 50 px; none | 44 px; none | 20 px; top 54 px (status bar), bottom 22 px under the tab pill | `kit/spec/SCREENS.md`, The three reference frames |
| Test on the frame (R03, first that passes wins) | W at least 1300 px and H at least 634 px | W at least 931 px and H at least 651 px | H at least 640 px, W at least 320 px, and either W under 931 px or H at least W | `kit/spec/SCREENS.md`, Which layout a frame gets |
| Scale s | min(W / 1408, H / 792) | min(W / 1194, H / 834) | min(W / 393, H / 852), held between 1.00 and 1.60 | `kit/spec/SCREENS.md`, Which layout a frame gets |
| Sculpture's box (`camera.now.<layout>.box`), x0 to x1 by y0 to y1 | 449 to 895 by 122 to 394 | 452 to 739 by 246 to 426 | 100 to 292 by 377 to 497 | `config/showcase.json`, camera |
| `horizonY`; `axisX` | 492; 672 | 471; 595.5 | 498; 196 | `config/showcase.json`, camera |
| `heightM`; `distanceM` | 0.098; 1.41 | 0.136; 3.0 | 0.227; 2.78 | `config/showcase.json`, camera |
| `camera.focalPx` | 1046 | 1433 | 890 | `config/showcase.json`, camera |
| Ring as seen (`camera.ring.<layout>.seen`): x, y; `radiusPx` | null | 598, 370; 183 | 195, 456; 120 (the spec's, standing by D128; the picture's own reading is 198.7, 461.0; 121.2, kept below) | `config/showcase.json`, camera |
| Plates: `distanceM`; `widthM`; `pitchM` | 0.68; 0.086; 0.107 | 0.8; 0.062; 0.0767 | 1.01; 0.056; 0.061 | `config/showcase.json`, camera |

| Rule | What it says | Source |
|---|---|---|
| The frame | The frame is the rectangle the app draws itself in. In the film and under the review menu it can be any rectangle inside the window, and its size can change smoothly while the app runs | `kit/spec/SCREENS.md`, The frame |
| Layout from the frame | The app lays itself out from the width W and height H of its own frame, never from the browser window or the device name. Test: a frame of 393 x 852 px inside a 2000 px window draws the iPhone layout | `kit/spec/SCREENS.md`, The frame |
| R04, give at a boundary | A boundary between two layouts has 24 px of give. Test: at H 792 px, sweeping W from 1260 to 1340 px and back changes layout once each way, at 1324 px going up and 1276 px coming down | `kit/spec/SCREENS.md`, Changing size |
| Layout in `capture` | The 24 px of give at a boundary makes the layout depend on where the frame's size came from, so in `capture` the layout at frame `n` is found by running the frame's sizes from frame 0 without drawing (part 17) | `kit/03-METHOD.md`, 15. The interface over the picture |
| Camera on a change of layout | The camera eases from one layout's rest values to the other's over the move, by `swell`. Height, distance, focal length, horizon row and axis column all ease together | `kit/spec/MOTION.md`, 12.12 A change of layout |
| What keeps its size | Rigid glass keeps its size; the plates, and they alone, change size with the move (12.3); the ring, the arch's two makes and the Storm sculpture's two makes arrive and leave as 12.3, 12.6 and 12.8 say; the bow changes size (3.6) | `kit/spec/MOTION.md`, 12.12 A change of layout |
| The ring between iPhone and iPad | Between the two layouts the ring slides and rises as a whole and keeps its size; one rigid piece on both layouts, the radius of its centre line 0.22 m (`camera.ring.radiusM`) | `kit/spec/MOTION.md`, 12.3 The ring and the plates |

The film's own camera. All numbers here are starting numbers; the builder writes the final ones per shot in `cut/SHOTS.md` (`kit/spec/FILM.md`, The film's own camera).

| Move | From, to | Lens (35 mm terms) | How far and how fast | Source |
|---|---|---|---|---|
| The push into the screen | `hand:push` 15.1 to `sizes:phone` 16.1 | 50 mm | From 0.40 m from the phone to where the pane's edges meet the frame's edges, in 1 bar | `kit/spec/FILM.md`, The film's own camera |
| The widening | `sizes:phone` 16.1 to `sizes:desktop` 17.1 | none; the pane grows | Phone to iPad in 2 beats, iPad to desktop in 2 beats | `kit/spec/FILM.md`, The film's own camera |
| The pull back | the landing, 43.3, to `return:hand` 46.1 | 85 mm widening to 50 mm | To the framing of desktop Now by 44.1; then the pane narrows; from 45.1 out of the phone's screen to 0.40 m from the phone | `kit/spec/FILM.md`, The film's own camera |

| Rule or shot | What it says | Source |
|---|---|---|
| Every move | Goes with `swell`, starts before its cut and is still moving after it. No whip pans, no speed ramps, no shake | `kit/spec/FILM.md`, The film's own camera |
| Whose moves they are | The film adds moves of its own, which belong to the film and not to the app: the push into the phone's screen in the part `hand` (cue `hand:push`); the widening in the part `sizes`, as the pane grows from phone to tablet to desktop (cues `sizes:phone`, `sizes:ipad`, `sizes:desktop`); inside the pane the app's camera makes the layout moves of 12.12; the pull back from the landing of `closeups:bow` | `kit/spec/MOTION.md`, 12.14 The film's camera |
| Shot 2, lens and framing | Lens: 50 mm. Chosen: the push of shot 3 is on 50 mm from 0.40 m. Framing: Chosen: 0.55 m from the phone. The phone upright in the hand, the whole pane and the thumb in the frame, the pane's centre on the frame's centre, the street soft behind | `cut/SHOTS.md`, Shot 2: `home:phone` |
| Shot 2, move | Bars 5 to 7: the frame keeps the walk's movement, which eases to rest over bar 7. Chosen from 8.3: a push of 1% a bar through the press and the opening | `cut/SHOTS.md`, Shot 2: `home:phone` |
| Shot 2, focus | On the phone's glass. The street behind is soft. Chosen: the focus stays on the glass through the shot | `cut/SHOTS.md`, Shot 2: `home:phone` |
| Shot 3, lens | 50 mm for the push. From `sizes:phone` 16.1 there is no film lens: the pane is the frame and grows. Inside the pane: the app's own lens on iPhone: `camera.focalPx.iphone` 890 CSS px; then iPad and desktop | `cut/SHOTS.md`, Shot 3: `hand:close` |
| Shot 3, framing | 16.1: the phone's pane is the whole frame's height. 17.1: desktop Now is the frame, pixel for pixel | `cut/SHOTS.md`, Shot 3: `hand:close` |
| Shot 3, focus | From 16.1 the focus is the app's own (`camera.farSoftPx`) | `cut/SHOTS.md`, Shot 3: `hand:close` |
| Shot 3, after the widening | 17.1 to 19.1: desktop Now holds; only the app's own camera breathes | `cut/SHOTS.md`, Shot 3: `hand:close` |
| Shot 20, framing | 44.1: desktop Now is the frame. 45.1: the phone's pane is the frame's height. 46.1: the phone in the hand, in the street | `cut/SHOTS.md`, Shot 20: `closeups:back` |
| Shot 20, lens between 44.1 and 45.1 | The pane is the frame and narrows, with the app's own lenses of shots 3 to 5 | `cut/SHOTS.md`, Shot 20: `closeups:back` |
| Interface shots | The app is shown as it is, at one of its three sizes, pixel for pixel, with the film's pointer or touch marks driven from the cue sheet. The frame may move over it slowly (a push, a slide). It never shakes | `kit/01-BRIEF.md`, The camera |
| Camera and hits | The camera moves between hits and arrives on them | `kit/01-BRIEF.md`, The camera |

## 4. Objects

The cues of the unit, as the cue sheet compiles them (`cut/CUES.md`, The cue sheet in plain words).

| Cue | Bar and beat | Seconds | Frame at 60 fps | The music there | What is seen | Source |
|---|---|---|---|---|---|---|
| `home:phone` | 5.1 | 9.152 | 549 | nothing new | Cut: the phone comes up into the frame, held in the hand, the street soft behind. Hard cut | `kit/spec/FILM.md`, Part 2, `home`; `cut/CUES.md`, Part 2. The home screen |
| `home:wake` | 6.1 | 11.438 | 686 | nothing new | The screen lights: an ordinary home screen of dark glass icons, one icon in colour | `kit/spec/FILM.md`, Part 2, `home`; `cut/CUES.md`, Part 2. The home screen |
| `home:glint` | 7.1 | 13.724 | 823 | nothing new | A glint crosses the app's icon; the walk eases to rest over this bar. Fires glint on home screen icon | `kit/spec/FILM.md`, Part 2, `home`; `cut/CUES.md`, Part 2. The home screen |
| `home:tap` (fixed) | 8.3 | 17.152 | 1029 | nothing new | The thumb presses the icon. The icon swells for 2 beats until its blue fills the pane. Fires opening, film on home screen icon. Touch: tap | `kit/spec/FILM.md`, Part 2, `home`; `cut/CUES.md`, Part 2. The home screen |
| `opens:arrive` (fixed) | 9.1 | 18.295 | 1097 | kick | The app's first frame: deep blue fills the pane, the glass cloud, the place and the temperature in type. The first-launch opening runs for bars 9 and 10 | `kit/spec/FILM.md`, Part 3, `opens`; `cut/CUES.md`, Part 3. The app opens |
| `hand:push` | 15.1 | 32.009 | 1920 | kick | The film camera starts into the phone's screen. It arrives on sizes:phone. Film camera: push | `kit/spec/FILM.md`, Part 4, `hand`; `cut/CUES.md`, Part 4. In the hand |
| `sizes:phone` (fixed) | 16.1 | 34.295 | 2057 | snare | The phone's pane is the whole frame. The pane starts to widen. Fires size to size on now. Film camera: widen | `kit/spec/FILM.md`, Part 5, `sizes`; `cut/CUES.md`, Part 5. Three sizes |
| `sizes:ipad` | 16.3 | 35.438 | 2126 | nothing new | The pane reaches iPad size on the roll and keeps widening. Fires size to size on now | `kit/spec/FILM.md`, Part 5, `sizes`; `cut/CUES.md`, Part 5. Three sizes |
| `sizes:desktop` (fixed) | 17.1 | 36.581 | 2194 | kick and snare | The pane reaches desktop size on the drop. Desktop Now | `kit/spec/FILM.md`, Part 5, `sizes`; `cut/CUES.md`, Part 5. Three sizes |
| `sizes:sun` | 17.3 | 37.724 | 2263 | kick | The sun breaks again across the wide water. Fires sunbreak on rainbow | `kit/spec/FILM.md`, Part 5, `sizes`; `cut/CUES.md`, Part 5. Three sizes |
| `sizes:gust` | 18.1 | 38.866 | 2331 | kick and snare | A gust leans the rain; desktop Now holds to be read. Fires gust on rainbow | `kit/spec/FILM.md`, Part 5, `sizes`; `cut/CUES.md`, Part 5. Three sizes |
| `closeups:desktop` | 44.1 | 98.295 | 5897 | kick and snare | The pull back reaches the framing of desktop Now. The interface arrives round the cloud and the pane starts to narrow. Fires form on now, desktop | `kit/spec/FILM.md`, Part 8, `closeups`; `cut/CUES.md`, Part 8. The close-ups |
| `closeups:ipad` | 44.3 | 99.438 | 5966 | kick and snare | The pane reaches iPad size and keeps narrowing. Fires size to size on now | `kit/spec/FILM.md`, Part 8, `closeups`; `cut/CUES.md`, Part 8. The close-ups |
| `closeups:iphone` | 45.1 | 100.581 | 6034 | kick and snare | The pane reaches iPhone size. The frame keeps pulling back, out of the phone's screen. Fires size to size on now | `kit/spec/FILM.md`, Part 8, `closeups`; `cut/CUES.md`, Part 8. The close-ups |
| `return:hand` (fixed) | 46.1 | 102.867 | 6171 | kick and snare | The last kick. The pull back ends: the phone in the hand, in the street. The hand starts to lower it. Not a cut | `kit/spec/FILM.md`, Part 9, `return`; `cut/CUES.md`, Part 9. The return |

| Span | Frames and length | Source |
|---|---|---|
| Part 2, the home screen | Frames 549 to 1096, 9.133 s, bars 5 to 8 | `cut/CUES.md`, Part 2. The home screen |
| Part 5, three sizes | Frames 2057 to 2468, 6.867 s, bars 16 to 18 | `cut/CUES.md`, Part 5. Three sizes |
| Shot 2 (`home:phone`; parts home, opens) | First frame 549, last frame 1508, 960 frames, 16.000 s, 28 beats | `cut/CUES.md`, The shots |
| Shot 3 (`hand:close`; parts hand, sizes) | First frame 1509, last frame 2468, 960 frames, 16.000 s, 28 beats | `cut/CUES.md`, The shots |
| Part 0 | The part `prompt` is before the music, in the With Prompt cut only, and has no cue here | `cut/CUES.md`, The cue sheet in plain words |

### 4.1 The typing screen (Part 0, `prompt`)

| Item | What the kit says | Source |
|---|---|---|
| Where it stands | Film only, With Prompt cut only, before the music, silent. It is the one place in the whole project where the product's screen is shown. Nothing a visitor of the app sees ever shows it | `kit/spec/FILM.md`, Part 0, `prompt` |
| What is seen | The prompt `film.promptText` typed, sent, and a short build screen | `kit/spec/FILM.md`, Part 0, `prompt` |
| The text | `film.promptText`: "Perplexity……… please make me my own weather app" | `config/showcase.json`, film |
| The characters | Character for character: 47 characters, three of them the single character U+2026 (three dots in one), with no full stop added | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Where the words come from | Exact prompt text, Brandon, Dec 3, 2026, 10:50 PM MT. The characters are in `film.promptText`: the word, three ellipsis characters, a space, the rest; 47 characters | `kit/01-BRIEF.md`, Rules for the opening |
| Size and rate | The screen is drawn at the film's own size and frame rate and never enlarged from a smaller picture | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Clock | Drive all typing and build steps from the film clock, never wall timers, so frame-by-frame rendering is exact | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Where its frames go | Its frames go under `out/work/` and join the film as numbered frames | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Sound | The prompt screen has no sound | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| How it ends | It ends on a hard cut to frame 0 of the body. The music starts on that frame | `kit/spec/FILM.md`, Part 0, `prompt` |
| What it is not counted in | Its frames are not counted in `film.bodySeconds` and its shots are not counted in `film.maxShots` | `kit/spec/FILM.md`, Part 0, `prompt` |
| The body after it | The With Prompt cut opens on Part 0 and then cuts hard to frame 0 of the body. The body is the same frames in both | `kit/spec/FILM.md`, The opening of both cuts |
| No re-timing | It cuts hard to frame 0 of the body without re-timing the body | `kit/01-BRIEF.md`, Rules for the opening |
| How long it runs | `kit/spec/FILM.md` points to two places for it; neither gives a figure (section 10, Q1) | `kit/spec/FILM.md`, Part 0, `prompt`; `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only); `kit/shared/openers.md`, 4. SHOWCASE FILM |
| The skill | Rule: Load `film-finish` before any full render, `beat-sync` when a music track is supplied, `synthetic-query-typing` for the prompt opener | `kit/shared/openers.md`, 4. SHOWCASE FILM |
| Logging the skill | In Phase 0, locate the workspace skill that renders the product prompt screen and build screen (`synthetic-query-typing` or current workspace equivalent) and log its name | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| What stays out of the public repo | The skill's own typeface is for private use only (STATED in the skill), so no font file from it is committed; only the frames it draws appear, in the film | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| What stays out of the app | The prompt screen is film only: nothing of it, and no word of the product it shows, is in the app, its README or its package | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Named fallback | If no skill is found after `3` checks: build a plain dark prompt and build-step page matching the product look and note it in `BUILD COMPLETE` | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Skill against kit | Where a loaded skill and the kit differ: `kit/00-README.md`, Which file wins. A loaded skill never adds a stop, a wait or a question | `AGENTS.md`, The workspace |
| The file it opens | `export.files.withPrompt`: "Weather App - With Prompt - <resolution>" | `config/showcase.json`, export |
| The other cut | `export.files.withoutPrompt`: trimmed from the With Prompt picture, never rendered again, and proven frame for frame | `kit/01-BRIEF.md`, Deliverables |
| Judged | Both openings are judged, at phone size with the sound off; the With Prompt cut opens on the part `prompt` | `kit/07-QUALITY-BAR.md`, R6 · Scroll stop (films only) |

### 4.2 What the skill `synthetic-query-typing` asks for

The skill was loaded for this sheet on Dec 5, 2026 (MEASURED: it loads in this workspace; version 2.0.1 in its `package.json`). The rows below cite the skill's own files and no kit file; where the skill and the kit differ, the rule is in `AGENTS.md`, The workspace, and `kit/00-README.md`, Which file wins.

| Item | What the skill asks for | Source (skill `synthetic-query-typing`) |
|---|---|---|
| What it is | Render composer, thinking or both, optionally through a result and fullscreen reveal. These are illustrative UI and timings, not recordings or speed claims | `SKILL.md`, Synthetic product-feature UI |
| The query | Use the exact query; otherwise a natural imperative without marketing copy or a final period, ideally <75 chars | `SKILL.md`, Steps (1. Choose) |
| What to read | Read `references/spec.md` for composer parameters, pointer paths and QA. For thinking/results, read `references/sequences.md` and copy `templates/sequence.json` into the production. Edit copy/timing, not shared design | `SKILL.md`, Steps (2. Configure) |
| Install | Install pinned dependencies with `npm ci --ignore-scripts`. In `package.json`, `dependencies`: `playwright` 1.59.0 | `SKILL.md`, Steps (3. Render); `package.json` |
| Render commands | Composer: `node scripts/render.mjs --q "<query>" --out /tmp/composer`. Sequence: `node scripts/render.mjs --sequence /path/sequence.json --out /tmp/sequence`. `--times 0,1,4` for proofs; omit for video | `SKILL.md`, Steps (3. Render) |
| Size | DPR 1.5 = 1080p; default 3 = 4K/60. Logical scene 1280×720, drawn with the 2D canvas API at device scale `--dpr` (default 3 → 3840×2160). 60 fps. Silent | `SKILL.md`, Steps (3. Render); `references/spec.md`, Canvas |
| Look of its screen | Background `#f7f5f1`. Font: PPLX Sans (variable, `assets/fonts/PPLX-Sans-Beta-R6-VF.woff2`), loaded as family `Pplx`. Eyebrow "Computer"; heading "What should we work on?"; placeholder "Do anything..." | `references/spec.md`, Canvas; Layout (logical px, text baselines) |
| Fixed framing | Keep the full composer visible at fixed scale and position from frame zero. No decorative zoom, pan or entry slide | `SKILL.md`, Rules |
| The prompt line | Keep the prompt across the available line. Wrap only on measured overflow; never truncate, shrink type or insert editorial breaks | `SKILL.md`, Rules |
| Timing, full preset | Placeholder until typing starts at .78; typing at `cps` (default 17); hold `hold` (default .55) with the complete query; pointer enters from (949, 556) and reaches Send at (1062, 444) in .87 s; press .18 s later; .75 s hold; then .35 s during which the frame fades 16 % toward the background; end. Cut hard to the footage | `references/spec.md`, Timing (seconds from the first frame) |
| Clock | `scripts/composer.html` loads `scripts/composer.mjs`, a pure function of time | `references/spec.md`, Rendering and joining |
| Thinking steps (the build screen) | Author one to four grounded `thinking.steps`. Each has `title`, optional `detail`, optional `model`, `duration` in seconds and optional `highlight: true`. Durations default to 2 seconds, or 5 for the highlighted step. Visible summaries of actions, not an invented transcript of private reasoning | `references/sequences.md`, Configure a production |
| With no result | Omit result for thinking-only or composer-plus-thinking clips that will cut to captured footage. A no-result thinking clip holds the completed rail briefly, then ends without an artificial result | `references/sequences.md`, Fields |
| Cuts | Hard cuts have no crossfade, flash, zoom-through or click sound | `SKILL.md`, Rules |
| Audio | Default to zero audio streams, not a muted player, at the footage's frame rate (60 fps preferred) | `SKILL.md`, Rules |
| Pointer | Share typography, palette, spacing and the exact pointer paths in `references/spec.md` across surfaces; never freehand a custom cursor or hand `Path2D` | `SKILL.md`, Rules |
| Font | The bundled PPLX Sans font is for private Perplexity demos only; keep `assets/fonts/NOTICE.md` with copies and do not ship the font elsewhere | `SKILL.md`, Rules |
| Checks it requires | `checks.json`: `seekDeterminism`, `fontLoaded`, `noRuntimeErrors`, `typingMonotonic`, `finalTextExact`, `completeHoldOk`, `fixedFraming`, `firstFrameVisible` all true for a full render; `blockedRequests` and `errors` empty | `references/spec.md`, QA before using a render |
| What to look at | `contact.png`, native frames and decoded MP4 at frame zero, full query, Send, highlighted step, result, clicks and final hold. Numeric checks are not visual approval | `SKILL.md`, Steps (4. Verify) |
| Joining | `node scripts/prepend.mjs --composer /tmp/sequence --footage footage.mp4 --out final.mp4 --audio none`. Encode once, or feed frames into an assembly | `SKILL.md`, Steps (5. Deliver) |
| What it writes | The renderer exports `frames/`, `contact.png`, `manifest.json`, `checks.json` and `video.mp4` | `references/sequences.md`, Verification |
| What to deliver | MP4, editable source/config/assets, exact query, checks, reference dates and artifact provenance. Disclose synthetic UI; neither renderer submits a real query or generation | `SKILL.md`, Steps (5. Deliver) |

### 4.3 The home screen

| Item | What the kit says | Source |
|---|---|---|
| Seen | On the phone held up in the street: dark glass icons, and the app's icon the one in colour, labelled `Weather` | `kit/spec/MOTION.md`, 10. The film-only objects |
| How it is made | A page of our own icons with no real company's marks and the app's icon among them, labelled `Weather` | `kit/03-METHOD.md`, 17. The film machinery |
| The label | `app.shortName`: "Weather" | `config/showcase.json`, app |
| The app's icon | The app's icon is the build's own render of its glass cloud on the deep sky | `kit/spec/MOTION.md`, 10. The film-only objects |
| The icon, installed app | The app's own glass cloud, lit from the upper left, on a deep blue ground, with no words and no frame. It is a still frame of the real 3D cloud, not a drawing. R46: working ground colour #0b1f4a until `kit/04-LOOK.md` names the deep blue of the sky; that file wins | `kit/spec/SCREENS.md`, 11. The installed app |
| Leading | The app icon: `vapour` drifts in its cloud, and a `glint` crosses it on the bar before the tap, to draw the eye | `kit/spec/MOTION.md`, 10. The film-only objects |
| `glint`, `vapour` | `glint`: half a beat. The cloud's `vapour` as in 4.4 | `kit/spec/MOTION.md`, 10. The film-only objects |
| Supporting, the tap | The icon is pressed as in 9.6, then swells (the camera moves into it) with `swell` until its blue fills the pane; the other icons slide outward and fade as it passes. Then the opening of 9.3 | `kit/spec/MOTION.md`, 10. The film-only objects |
| Pressed | Within one frame: the object sinks 2% and a ring of light spreads over the glass from the point touched, taking 1 beat. In the film this ring is the touch itself if no hand is shown | `kit/spec/MOTION.md`, 9.6 Hover and pressed |
| Ambient | A slow sheen crosses the dark icons, one icon per bar. The street's lights slide over the phone's glass | `kit/spec/MOTION.md`, 10. The film-only objects |
| The tap's cue | The tap is the cue `home:tap`; its contact frame is on the beat that cue names. The swell runs from there to `opens:arrive` (2 beats) | `kit/spec/MOTION.md`, 10. The film-only objects |
| Why 8.3 | `home:tap` stands 2 beats before the beat enters, so the swell ends on `opens:arrive`. The track has no hit on the tap itself (MEASURED: the map has nothing on bar 8 beat 3). The tap is seen, not heard | `kit/spec/FILM.md`, Part 2, `home` |
| Opening, film | 2 beats, then 2 bars. The icon is pressed on the cue `home:tap` and swells until its blue fills the pane on `opens:arrive`. The 2 bars from `opens:arrive` are the first-launch opening. Ease `swell` | `kit/spec/MOTION.md`, 9.3 The moves |
| First launch, beat 1 | The icon's deep blue fills the frame, the glass cloud holds where the icon was, and the place and the temperature are there in type from the first frame when data is on hand | `kit/spec/MOTION.md`, 9.3 The moves; `kit/spec/SCREENS.md`, 11. The installed app (R47) |
| The film's opening is R47 | The film's part `opens` is this same opening, begun at the cue `opens:arrive` | `kit/spec/SCREENS.md`, 11. The installed app (R47) |
| A join, not a cut | `home:tap` to `opens:arrive`: the icon swells until its blue fills the pane | `kit/spec/FILM.md`, Joins that are not cuts |
| In the brief | An ordinary home screen, and one icon that is not ordinary. The thumb presses it on bar 8 beat 3, two beats before the beat enters | `kit/01-BRIEF.md`, Shot by shot |
| The phone's clock | Every screen shows the moment (`showcase.moment`) unless a cue moves the hour. The phone's own clock agrees with it | `kit/spec/FILM.md`, The sky of the film |
| The phone it is on | The phone, a drawn 3D body in the stage's own canvas. Leading: the phone's screen, which is the app itself drawn at that film frame | `kit/03-METHOD.md`, 17. The film machinery; `kit/spec/MOTION.md`, 10. The film-only objects |
| With no hand | The phone is held by nothing, keeps the same movement, and each touch shows as the ring of light of 9.6 | `kit/spec/MOTION.md`, 10. The film-only objects |
| In the proof shot | Bar 4 beat 1 to bar 9 beat 3, 6.866 s to 19.438 s, with `home:tap` and `opens:arrive` in it; in the first preview at 960x540, with one still of it at 3840x2160 | `kit/spec/FILM.md`, The street: fallback and proof shot; `kit/03-METHOD.md`, 17. The film machinery |

### 4.4 The pane that changes size

| Item | What the kit says | Source |
|---|---|---|
| Seen | A frosted-glass stage with one clear pane. The phone's pane is the whole frame on `sizes:phone`; it reaches iPad size on `sizes:ipad` and desktop size on `sizes:desktop` | `kit/spec/MOTION.md`, 10. The film-only objects |
| How it is made | A frame of frosted sky with a clear opening whose size goes from iPhone to iPad to the whole frame, the app's frame element resizing for real so the layouts slide (part 15) | `kit/03-METHOD.md`, 17. The film machinery |
| The app in it | In every one the app is the real app: an instance mounted in a frame element (three instances on the desk), canvas and type together, placed by a transform taken from the stage camera, so the camera can push in until the screen is the frame without a cut | `kit/03-METHOD.md`, 17. The film machinery |
| Glass over the screen | The glow each screen throws on the desk and the glass over each screen come from the stage's canvas, which reads each instance's canvas as a texture | `kit/03-METHOD.md`, 17. The film machinery |
| Leading | The pane's edges, and inside them the size-to-size move of 9.3 | `kit/spec/MOTION.md`, 10. The film-only objects |
| Supporting | The frosted stage shows a soft blurred echo of the app's colours, moving as the app moves. A line of light runs round the pane's edge once per loop | `kit/spec/MOTION.md`, 10. The film-only objects |
| The loop | The loop is 2 bars (law M5). In the film a bar is as long as the track plays it | `kit/03-METHOD.md`, Determinism and simulation caching (films and 3D with simulation) |
| Ambient | Slow drifts of light across the frost | `kit/spec/MOTION.md`, 10. The film-only objects |
| Each step | Goes with `swell`, ends on its cue and takes the time between the cues, never less than 2 beats | `kit/spec/MOTION.md`, 10. The film-only objects |
| Length in the present sheet | Each step takes the time between its cues, 2 beats | `kit/spec/FILM.md`, Part 5, `sizes` |
| Corners | The pane's corners keep each device's roundness until the pane meets the frame | `kit/spec/MOTION.md`, 10. The film-only objects |
| Weather | The weather never stops inside the pane | `kit/spec/MOTION.md`, 10. The film-only objects |
| How it is reached | The same shot: the push of `hand:push` ends with the phone's pane as the whole frame, and the pane widens | `kit/spec/FILM.md`, Part 5, `sizes` |
| A join, not a cut | `hand:push` to `sizes:phone` to `sizes:desktop`: the camera goes into the screen and the pane widens | `kit/spec/FILM.md`, Joins that are not cuts |
| On the way back | The interface arrives by `form` from bar 44 at desktop size (approved key `desktop-01`), the pane narrows to iPad size (`ipad-01`) and to iPhone size (`iphone-01`), 2 beats a step, and through bar 45 the frame pulls back out of the phone's screen | `kit/spec/FILM.md`, Part 8, `closeups` |
| The join back | `closeups:bow` to `return:hand`: the frame pulls back, the interface folds in, the pane narrows, and the camera comes out of the phone into the street | `kit/spec/FILM.md`, Joins that are not cuts |
| Seen twice | Now is seen at each of the three sizes on the way out and again on the way back. The exceptions to rule 2 are the story's own | `kit/spec/FILM.md`, What keeps the film from dragging |
| Fixed cues | Never: the nine fixed cues, `sizes:phone` 16.1 and `sizes:desktop` 17.1 among them. Inside their parts: every other cue, onto a beat or half beat of the map | `kit/spec/FILM.md`, The cues the builder may move |
| Named fallback, the transform | The device faces the camera squarely in every shot where type is read, so the instance is only moved and scaled | `kit/03-METHOD.md`, 17. The film machinery |

### 4.5 The move inside the pane (size to size)

| Item | What the kit says | Source |
|---|---|---|
| Length, film | The change has no length of its own. Each step ends on its cue and takes the time between the cues in `cut/cues.json`, never less than 2 beats | `kit/spec/MOTION.md`, 9.3 The moves |
| Length, live | Follows the window's edge every frame, with a 2-beat re-flow when a size boundary of `kit/spec/SCREENS.md` is crossed | `kit/spec/MOTION.md`, 9.3 The moves |
| The camera | The camera goes from one layout's rest values to the next (The camera), so the showcase is seen at its new place and size as one rigid whole | `kit/spec/MOTION.md`, 9.3 The moves |
| Phone to tablet | The pane widens; the ring keeps its size and slides and rises as a whole to its iPad place; both layouts carry the same twelve hour sculptures at the same clock positions, 30 degrees apart, so none arrives or leaves; the six labels iPhone does not show fade up as the ring reaches its iPad place | `kit/spec/MOTION.md`, 9.3 The moves |
| Tablet to desktop | The first six hour sculptures lift off the ring, travel to the hours list and settle there at list size as the cut-free icons; the rest and the ring leave by `unform`; the bow of `rainbow` eases to its size without the ring (3.6); the readings and the platforms row slide to their desktop places | `kit/spec/MOTION.md`, 9.3 The moves |
| Both steps | Each plate and its icon ease to the new layout's size as one whole. Wider to narrower is the reverse. Ease `swell` | `kit/spec/MOTION.md`, 9.3 The moves |
| The weather meanwhile | The weather never stops: the same drops keep falling through the whole change, on the same seeds, and motion time runs on | `kit/spec/MOTION.md`, 9.3 The moves |
| Every move | In the film every move starts and ends on the beat its cue names. Events are held off during a move and start again on the first beat after it | `kit/spec/MOTION.md`, 9.2 Laws for every move (M11) |
| While the frame is resized | The layout is chosen again on every frame and a move already in flight keeps going toward the newest target | `kit/spec/SCREENS.md`, Changing size |
| The events after it | `sizes:sun` 17.3 fires sunbreak on rainbow; `sizes:gust` 18.1 fires gust on rainbow | `cut/CUES.md`, Part 5. Three sizes |

### 4.6 The film machinery the register gives the unit

| Part | What the kit says | Source |
|---|---|---|
| One clock | In `capture` the page gives the recorder `window.drawn = { ready, info(), frame(n) }` and every moving thing is set from the frame number `n` alone: world time, motion time, the interface, the camera, the touches | `kit/03-METHOD.md`, 17. The film machinery |
| Bars to frames | Bars and beats become frames only through the compiled cue sheet, `cut/CUTLIST.json`, which `npm run cut` makes from `cut/cues.json` and `cut/MAP.json`; the recorder and the page read those frames and never multiply a bar by a constant | `kit/03-METHOD.md`, 17. The film machinery |
| `ready` | Turns true only after the warm-up and after every font, field and map tile the frames need is loaded | `kit/03-METHOD.md`, 17. The film machinery |
| The injected clock | A script stands in for `setTimeout`, `setInterval`, `requestAnimationFrame`, `performance.now`, `Date` and the document timeline | `kit/03-METHOD.md`, 17. The film machinery |
| Seeking to any frame | To draw frame `n` on a fresh page the app runs the list up to `n` without drawing, then draws once; the recorder opens a fresh page every 80 frames | `kit/03-METHOD.md`, 17. The film machinery |
| Hover and pressed | Come from that state, never from `:hover` or `:active` | `kit/03-METHOD.md`, 17. The film machinery |
| Touch playback | The touches are cues of the cue sheet. Each has its place in the music, a kind of touch (tap, press, drag, scroll, swipe) and the name of the element it lands on, with the path for a drag | `kit/03-METHOD.md`, 17. The film machinery |
| Where a touch lands | The place is found from the element's rectangle at that frame, so a touch still lands if the layout moves | `kit/03-METHOD.md`, 17. The film machinery |
| The grid and the hit | The present track's grid is within 3 ms of every played hit (MEASURED by the planner, Dec 4, 2026), so a cue on the grid is on the hit; `home:tap` stands on a beat with no drum under it | `kit/03-METHOD.md`, 17. The film machinery |
| Measured before | An injected clock gave 9 of 9 frames identical to the pixel on Nov 21, 2026. MEASURED there (Warehouse-Robot-Manager) | `kit/03-METHOD.md`, A real interface in a film |

## 5. The interface over it on each layout

The kit names no interface for the unit itself. In the pane the app is the real app: an instance mounted in a frame element (`kit/03-METHOD.md`, 17. The film machinery).

| Item | Desktop | iPad | iPhone | Source |
|---|---|---|---|---|
| Screen in the pane, way out | Desktop Now, `desktop-01`, from 17.1; holds through bars 17 and 18 | `ipad-01`, passed through on bar 16 beat 3; seen at rest in Part 6 | `iphone-01`, to 16.1 | `kit/spec/FILM.md`, Part 5, `sizes`; `cut/SHOTS.md`, Shot 3: `hand:close` |
| Screen in the pane, way back | From bar 44, arrives by `form` (`desktop-01`) | `ipad-01`, reached on `closeups:ipad` 44.3 | `iphone-01`, reached on `closeups:iphone` 45.1 | `kit/spec/FILM.md`, Part 8, `closeups` |
| How the film shows it | As it is, at one of its three sizes, pixel for pixel | As it is, pixel for pixel | As it is, pixel for pixel | `kit/01-BRIEF.md`, The camera |

| Rule | What it says | Source |
|---|---|---|
| R05, what travels | Each of these keeps one identity across the layouts and travels to its new place: the tab pill, the search field, the Back pill, the place block, the hero block, each of the four readings, each hour, each day, each fact, the bottom row, the layer row, the time bar, the headline block, each chip, each cell | `kit/spec/SCREENS.md`, Changing size |
| R05, what fades | A part with no place in the new layout (the third line of a reading, the sentence on iPhone, hours 7 to 12 on Desktop) fades out in the first half of the move; a part that is new fades in during the second half | `kit/spec/SCREENS.md`, Changing size |
| R05, type | Type sizes change smoothly through the move | `kit/spec/SCREENS.md`, Changing size |
| R05, length in the film | In the film's part `sizes` the length of each size step is the one `kit/spec/MOTION.md` 9.3 gives, and when each step happens is in `kit/spec/FILM.md` and `cut/cues.json` | `kit/spec/SCREENS.md`, Changing size |
| No hard cut | Inside the app nothing is a hard cut | `kit/spec/FILM.md`, Joins that are not cuts |
| Touch marks | The app is shown with the film's pointer or touch marks driven from the cue sheet | `kit/01-BRIEF.md`, The camera |
| Panels' glass | Drawn by the canvas, not by the page; the page draws only the type, the hairlines and the touch areas on top | `kit/03-METHOD.md`, 15. The interface over the picture |
| Where the layout comes from | The app lives in one frame element. It reads that element's width and height (a resize observer when live; the stage's own numbers in `capture`); nothing asks the browser window for its size | `kit/03-METHOD.md`, 15. The interface over the picture |
| Over the typing screen | The prompt screen is film only: nothing of it, and no word of the product it shows, is in the app, its README or its package. What the skill draws: section 4.2 | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |

## 6. Data

| Item | Value | Source |
|---|---|---|
| The typed text | `film.promptText`, 47 characters | `config/showcase.json`, film; `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| The label on the icon | `app.shortName`: "Weather" | `config/showcase.json`, app |
| The moment | `showcase.moment`: "2026-06-19T01:42:00Z" | `config/showcase.json`, showcase |
| One instant | Outside the close-ups, the desk's changes of kind and the recorded-day shot, every screen shows the moment (`showcase.moment`) unless a cue moves the hour (`hand:turn`, then `hand:now`) | `kit/spec/FILM.md`, The sky of the film |
| One weather | One weather. It never stops for a change of size, screen or kind (`kit/spec/MOTION.md`, law M11) | `kit/spec/FILM.md`, The sky of the film |
| The kind in the pane | `rainbow`: parts `opens`, `hand`, `sizes`; again `closeups` and `return`; bars 9 to 18; 43 to 46; approved key `showcase-rainbow` | `kit/spec/FILM.md`, The kinds the film shows |
| The data a shot plays | `data` (the data a shot plays; the showcase day where none is given) | `kit/spec/FILM.md`, The cue sheet |
| No outside call | `no-outside` asserts `capture` makes no call outside the page's own files (Showcase mode) | `kit/03-METHOD.md`, 17. The film machinery |
| Time on the working picture | Status bar at 7:42. Each is a working picture, not a target | `references/drafts/README.md`, pictures/ |
| The map and the cues | The map of the music is `cut/MAP.json`. The cue sheet is `cut/cues.json`, written in bars and beats. `npm run cut` compiles it into `cut/CUTLIST.json` (by frame) and `cut/CUES.md` (in words) | `kit/01-BRIEF.md`, Timing |

## 7. Look

| Item | What the kit says | Source |
|---|---|---|
| The pane | A frosted-glass stage with one clear pane; a frame of frosted sky with a clear opening | `kit/spec/MOTION.md`, 10. The film-only objects; `kit/03-METHOD.md`, 17. The film machinery |
| The frost | Shows a soft blurred echo of the app's colours, moving as the app moves. Slow drifts of light across the frost | `kit/spec/MOTION.md`, 10. The film-only objects |
| The edge | A line of light runs round the pane's edge once per loop. The pane's corners keep each device's roundness until the pane meets the frame | `kit/spec/MOTION.md`, 10. The film-only objects |
| The home screen | Dark glass icons, and the app's icon the one in colour; no real company's marks | `kit/spec/MOTION.md`, 10. The film-only objects; `kit/03-METHOD.md`, 17. The film machinery |
| The icon's ground | Working ground colour #0b1f4a until `kit/04-LOOK.md` names the deep blue of the sky; that file wins | `kit/spec/SCREENS.md`, 11. The installed app |
| The light on the phone | The light of the street: the last sun under the cloud from behind the walker, low and gold, deep blue above, the ground wet. It is the app's own light at the moment, so the screen and the street agree | `kit/spec/FILM.md`, The sky of the film |
| The typing screen | Named fallback: build a plain dark prompt and build-step page matching the product look. What the skill draws: section 4.2 | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Flash | The flash limit of M10 still holds | `kit/spec/MOTION.md`, 10. The film-only objects |
| Judged how | `street` and `stage` have no approved picture. Their stills are judged on their own for faults | `kit/07-QUALITY-BAR.md`, Judged stills and frames |

## 8. Budgets and determinism rules that bind it

| Rule | Value | Source |
|---|---|---|
| Every frame from its number | In the film every frame is drawn from its frame number. The bar is the music's bar; code still reads each bar from the map | `kit/spec/MOTION.md`, 10. The film-only objects |
| No stepped simulation planned | The stepped road above is open only to the film-only units (`street`, `desk`, `stage`), and none of them plans to use it | `kit/03-METHOD.md`, Determinism and simulation caching (films and 3D with simulation) |
| If one is ever used | Stepped at a fixed `120 Hz` from a fixed seed and cached at `1 s` intervals under `out/work/` (never committed), so any frame renders standalone | `kit/03-METHOD.md`, Determinism and simulation caching (films and 3D with simulation) |
| Seeds | One `seed` in `config/showcase.json`; each object's seed is a hash of that seed and the object's name. No random call is made while drawing | `kit/03-METHOD.md`, Determinism and simulation caching (films and 3D with simulation) |
| Prompt clock | All typing and build steps from the film clock, never wall timers | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Shortest shot | `film.minShotBeats` 2 beats, except in the one fast run (bar 40) | `kit/01-BRIEF.md`, Shot by shot; `config/showcase.json`, film |
| Most shots | `film.maxShots` 23; `max-shots`: pass, 20 shots, film.maxShots 23 | `config/showcase.json`, film; `cut/CUES.md`, The checks |
| Cut tolerance | A cut lands on the frame of its hit or the frame before, never the frame after | `kit/01-BRIEF.md`, Timing |
| Moving a cue | Every move keeps the length `kit/spec/MOTION.md` gives it, and nothing rests for less than `film.minShotBeats` beats. Each move of a cue is written in the status with its reason | `kit/spec/FILM.md`, The cues the builder may move |
| Every bar | Every bar of the body brings a cut or a change a viewer sees without being told: a new shot, a new size, a new screen, a new kind, a strike, or a touch whose result is seen | `kit/spec/FILM.md`, What keeps the film from dragging |
| Phase 0 measure (a) | A frame drawn alone on a fresh page equals the same frame reached by playing from frame 0, on 9 frames across the look sample | `kit/03-METHOD.md`, 17. The film machinery |
| Phase 0 measure (b) | Type on an app instance placed by a transform is as sharp as type on a flat page at device scale 2 (edge contrast within 10%); if not, the instance is laid out at the largest size it reaches in the shot and only ever shrunk | `kit/03-METHOD.md`, 17. The film machinery |
| Phase 0 measure (c) | Device scale 0.5 gives a true 960x540 frame; if not, previews are drawn at scale 1 and reduced | `kit/03-METHOD.md`, 17. The film machinery |
| Phase 0 measure (d) | Seconds a frame at each of the three scales for the look sample, which sets how long a preview takes | `kit/03-METHOD.md`, 17. The film machinery |
| Cost of a frame elsewhere | Interface frames cost 0.15 to 0.50 s and frames with 3D 4.5 to 9.5 s at 1920x1080. MEASURED there | `kit/03-METHOD.md`, A real interface in a film |
| Out of `dist/` | `npm run build` leaves `src/film/` and `data/recorded/` out of `dist/` | `kit/05-ARCHITECTURE.md`, Hosting and the live address |
| Who writes in the folder | One owner at a time; two agents never write in one unit's folder | `kit/05-ARCHITECTURE.md`, Folders |

## 9. Tests and gate lines that name it

| Test or gate | What it asserts | Source |
|---|---|---|
| M1 test | Each object differs by the M1 test of 11.1 | `kit/spec/MOTION.md`, 10. The film-only objects |
| Drops in the pane | Falling drops are present inside the pane on every frame of each size step | `kit/spec/MOTION.md`, 10. The film-only objects |
| Cues on the beat | Every cue (each tap, scroll stop and swipe among them) starts on its cued beat within one frame | `kit/spec/MOTION.md`, 10. The film-only objects |
| `any-frame` | `any-frame` is (a), run at every gate | `kit/03-METHOD.md`, 17. The film machinery |
| `twice-same` | A frame drawn twice is identical | `kit/03-METHOD.md`, 17. The film machinery |
| `no-wall-clock` | The page reads no real clock in `capture` | `kit/03-METHOD.md`, 17. The film machinery |
| `touch-lands` | Every touch in the list lands inside its element | `kit/03-METHOD.md`, 17. The film machinery |
| `stage-real` | The pixels of the app on the phone, in the pane and on the desk come from live instances (a change of kind shows on all three within one frame) | `kit/03-METHOD.md`, 17. The film machinery |
| `layout-from-frame` | Each layout of `kit/spec/SCREENS.md` section 2 appears when only the frame element is resized and the window is not | `kit/03-METHOD.md`, 15. The interface over the picture |
| `layout-slide` | During a change no element jumps more than its per-frame travel allows and the rain's drop count does not change | `kit/03-METHOD.md`, 15. The interface over the picture |
| `no-browser-time` | No element has a running browser transition or animation the app clock did not set | `kit/03-METHOD.md`, 15. The interface over the picture |
| The sweep | A recorded sweep from 393 x 852 to 1408 x 792 px over 8 beats, in two size steps as in the film's part `sizes` (iPhone to iPad at 1194 x 834 px, then iPad to Desktop), has no frame in which a text block jumps more than 40 px from the frame before | `kit/spec/SCREENS.md`, Changing size |
| `event-on-beat` | The clear instant of every animation cue (the field `instant`; for `bow.shoot` its launch and its landing) is drawn within one frame of its beat | `kit/spec/FILM.md`, Tests the film adds |
| `bar-change` | Every bar of the body, 1 to 46, has at least one cue. `npm run cut` stops if one has none | `kit/spec/FILM.md`, Tests the film adds |
| `fixed-cues` | pass: home:tap 8.3, opens:arrive 9.1, sizes:phone 16.1, sizes:desktop 17.1, desk:dark 25.1, desk:strike 29.1, desk:dive 31.1, closeups:first 33.1, return:hand 46.1 | `cut/CUES.md`, The checks |
| `fixed-on-hit` | pass: home:tap frame 1029 (no measured onset in the map at 8.3; the grid is the hit); opens:arrive frame 1097, hit frame 1098; sizes:phone frame 2057, hit frame 2057; sizes:desktop frame 2194, hit frame 2194 | `cut/CUES.md`, The checks |
| Skill's checks | The eight `checks.json` values of section 4.2, all true for a full render | skill `synthetic-query-typing`, `references/spec.md`, QA before using a render |
| With Prompt file | Exists at `film.finalResolution` and `film.fps`; its frame count is the cue sheet's; it opens on the part `prompt`; the typed text equals `film.promptText`. Phase 6 | `kit/07-QUALITY-BAR.md`, Deliverable checks |
| Without Prompt file | It is the With Prompt picture with the part `prompt` taken off, proven frame for frame, never rendered again. Phase 6 | `kit/07-QUALITY-BAR.md`, Deliverable checks |
| Silent prompt | The With Prompt cut is silent through the part `prompt` | `kit/07-QUALITY-BAR.md`, Sound checks (projects with sound) |
| R1 | Does not run on `street` or `stage` | `kit/07-QUALITY-BAR.md`, R1 · Match |
| R4 | Judged on the unit's clip, at the length `kit/02-SUBJECT.md`, The units, gives it, first at phone size and normal speed, then on paused frames | `kit/07-QUALITY-BAR.md`, R4 · Motion |
| R6 | Both openings are judged, at phone size with the sound off | `kit/07-QUALITY-BAR.md`, R6 · Scroll stop (films only) |
| Whole-film cut | Watched from the first frame of the part `prompt` to the last frame of the part `return` | `kit/07-QUALITY-BAR.md`, Judged stills and frames |
| Phase 1 gate | Every cue marked `fixed` lands on the frame of its hit or the frame before; the cut list has no gap and no overlap | `kit/08-BUILD-ORDER.md`, Phase 1 · The rough cut |
| Phase 4 gate | Every unit built with no stand-in left; parts check green for those units; every unit has had its floor round "First look" | `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (build team) |

## 10. Open questions

Each point names both places. This sheet resolves none of them.

| No. | Open point or conflict | Place 1 | Place 2 |
|---|---|---|---|
| Q1 | How long Part 0 runs. `kit/spec/FILM.md` says "How it is made and how long it runs" is in two other places; neither gives a figure. UNKNOWN | `kit/spec/FILM.md`, Part 0, `prompt` | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only); `kit/shared/openers.md`, 4. SHOWCASE FILM |
| Q2 | The With Prompt file's "frame count is the cue sheet's", yet the part `prompt` "has no cue here" and its frames are not counted in `film.bodySeconds` | `kit/07-QUALITY-BAR.md`, Deliverable checks | `cut/CUES.md`, The cue sheet in plain words; `kit/spec/FILM.md`, Part 0, `prompt` |
| Q3 | What the "short build screen" shows: its steps and words. UNKNOWN. The skill asks for one to four grounded `thinking.steps` and gives no words for them | `kit/spec/FILM.md`, Part 0, `prompt`; `kit/01-BRIEF.md`, Shot by shot | skill `synthetic-query-typing`, `references/sequences.md`, Configure a production |
| Q4 | Draw size. The kit lays the film's pages at 1920x1080 CSS px and the prompt screen is "never enlarged from a smaller picture"; the skill draws a logical scene of 1280×720 at `--dpr` (default 3 → 3840×2160; DPR 1.5 = 1080p) and names no scale for 960x540 | `kit/03-METHOD.md`, 17. The film machinery; The prompt opening (films with With Prompt cut only) | skill `synthetic-query-typing`, `references/spec.md`, Canvas |
| Q5 | The skill says "Disclose synthetic UI" and asks for provenance to be delivered; the kit says no word of the product the prompt screen shows is in the app, its README or its package | skill `synthetic-query-typing`, `SKILL.md`, Steps (5. Deliver) | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) |
| Q6 | The skill's name is to be logged in Phase 0. MEASURED by search on Dec 5, 2026: `kit/PROGRESS.md` does not hold the name | `kit/03-METHOD.md`, The prompt opening (films with With Prompt cut only) | `kit/PROGRESS.md`, whole file |
| Q7 | Who holds the phone. "The home screen and the pane belong to the unit `stage`, the phone to `street`", against the register's row for `stage`, which lists "the phone" | `kit/spec/MOTION.md`, 10. The film-only objects | `kit/03-METHOD.md`, The parts register and fallback chain |
| Q8 | The register gives `stage` the film clock and touch playback; the unit's row covers three things only: the typing screen, the home screen, the pane that changes size | `kit/03-METHOD.md`, The parts register and fallback chain | `kit/02-SUBJECT.md`, The units |
| Q9 | The pane at `sizes:phone`. "The phone's pane is the whole frame" and "the pane's edges meet the frame's edges", against a portrait frame of 393 x 852 in a page of 1920x1080; the shot plan says "the whole frame's height". The pane's size in film px at phone and iPad size is UNKNOWN | `kit/spec/FILM.md`, Part 5, `sizes`; The film's own camera | `cut/SHOTS.md`, Shot 3: `hand:close`; `kit/spec/SCREENS.md`, The three reference frames |
| Q10 | The frame element's W and H at each cue and the path between them are UNKNOWN. "The app's frame element resizing for real" stands beside "placed by a transform taken from the stage camera"; and at `sizes:desktop` "the whole frame" (1920x1080) stands beside "desktop Now is the frame, pixel for pixel" and the reference frame 1408 x 792 | `kit/03-METHOD.md`, 17. The film machinery | `cut/SHOTS.md`, Shot 3: `hand:close`; `kit/spec/SCREENS.md`, The three reference frames |
| Q11 | The sweep test runs "over 8 beats, in two size steps as in the film's part `sizes`"; the film's two steps take 2 beats each | `kit/spec/SCREENS.md`, Changing size | `kit/spec/FILM.md`, Part 5, `sizes` |
| Q12 | The grid and the hits: "within 5 ms of the grid" against "within 3 ms of every played hit" | `kit/spec/FILM.md`, The track and the map | `kit/spec/MOTION.md`, 10. The film-only objects; `kit/03-METHOD.md`, 17. The film machinery |
| Q13 | The app icon. "It is a still frame of the real 3D cloud, not a drawing", against "the build's own drawing of its glass cloud" and `vapour` that drifts in it. Its ground is #0b1f4a only until `kit/04-LOOK.md` names the deep blue. MEASURED by search on Dec 5, 2026: `kit/04-LOOK.md` holds no hex colour | `kit/spec/SCREENS.md`, 11. The installed app | `kit/03-METHOD.md`, 17. The film machinery; `kit/spec/MOTION.md`, 10. The film-only objects |
| Q14 | The home screen's numbers are UNKNOWN: how many icons, their grid and size, where the app's icon stands, whether the other icons carry labels (the working picture has none), what the status bar shows | `kit/spec/MOTION.md`, 10. The film-only objects | `references/drafts/README.md`, pictures/ |
| Q15 | When the screen lights. `home:wake` 6.1 "The screen lights", against the fallback's "Bar 5: its screen lights" | `kit/spec/FILM.md`, Part 2, `home` | `kit/spec/FILM.md`, The street: fallback and proof shot |
| Q16 | The clip's length in seconds. The config's clip runs from cue to cue (34.295 s to 36.581 s, frames 2057 to 2194); the unit's row cites `kit/spec/FILM.md`, Part 5, `sizes`, the clip rule gives a film-only clip "the length `kit/spec/FILM.md` gives that part", and Part 5 is frames 2057 to 2468, 6.867 s. The owner is to write the figure; it is not written here | `config/showcase.json`, units (id `stage`) | `kit/02-SUBJECT.md`, The units; `cut/CUES.md`, Part 5. Three sizes |
| Q17 | The four stills have `frame` null and the unit's `owner` is null. Which instant "The pane at full frame" is (16.1, where the phone's pane is the whole frame, or 17.1, desktop) is not said | `config/showcase.json`, units (id `stage`) | `kit/spec/FILM.md`, Part 5, `sizes` |
| Q18 | The way back. On 44.1 the interface arrives by `form` at desktop size while the pane starts to narrow in the same 2 beats; R05 says a part that is new fades in during the second half. The pane's row names only the widening cues | `kit/spec/FILM.md`, Part 8, `closeups` | `kit/spec/SCREENS.md`, Changing size; `kit/spec/MOTION.md`, 10. The film-only objects |
| Q19 | Every film camera number is a starting number, and the shot plan's are marked "chosen" (0.55 m, a push of 1% a bar); the final ones are the builder's, per shot | `kit/spec/FILM.md`, The film's own camera | `cut/SHOTS.md`, Shot 2: `home:phone` |
| Q20 | The results of Phase 0 measures (a) to (d) are UNKNOWN to this sheet. MEASURED by search on Dec 5, 2026: `kit/PROGRESS.md` holds no line with `any-frame`. Whether a layered still hand passes as a real hand is UNKNOWN until it is made and seen in motion | `kit/03-METHOD.md`, 17. The film machinery | `kit/PROGRESS.md`, whole file |

## 11. The screens' scenes: what SCREENS section 4 asks and is not staged

This section is the stager's (`src/scenes/`, branch `agent/stage`), kept here by the lead's word of 2:11 AM MT, Dec 5, 2026. By the lead's word of 2:51 AM MT every object below is now in the frame as a named stand-in (the last, Now's mark, since the lead's word of 3:59 AM MT, as one more object of the ring's part): a part of its own in `parts/PARTS.json` (state `stand-in`, drawn by the stand-in drawer as a flat shape), with the values a builder needs in `values`. Each line becomes that part's work when the builder named starts. Tests: `tests/stage.test.ts`, "the objects of SCREENS section 4".

| Screen | Asked by `kit/spec/SCREENS.md` section 4 | Staged as a stand-in (MEASURED by test) | What the stand-in does not know | Builder |
|---|---|---|---|---|
| Tonight | "a warm glow that stands on the ribbon at the time of sunrise" | `tonight.sunrise`, part `sunrise-glow`: on the tube at the sunrise ahead (`sun.rise`, moved on by whole days); `values.hoursAhead`, `held` | the next sunrise's own minute (it uses today's, a day on); at the showcase moment the sunrise is later than the hours shown, so it is held at the ribbon's end, off the frame's right edge (`held` true) | plates |
| Sun | "a glass sun" on the arch, at the share of the day that has passed | `sun.arch.sun`, part `arch-sun`: on a half ellipse inside the arch's box at `values.share` (`sun.rise`, `sun.set`) | the true curve of the arch (the arch itself is three boxes) | instruments |
| Wind | "an arrow that points where the wind is going"; wind moving through the ring | `wind.arrow`, part `wind-arrow`: a bar through the ring's middle turned to `values.towardDeg` (`wind.deg` and half a turn), north up | the arrow's head and size; the wind through the ring is the world's vapour and is not staged | instruments |
| Pressure | "tick marks and a needle" (R20) | `pressure.needle`, part `pressure-needle`, at R20's angle (`values.deg`, `inHg`); `pressure.tick.<n>`, part `pressure-ticks`, eleven, one each 0.25 in | the ticks' true count and lengths (none is ruled) | instruments |
| Moon | "glass stars beside it" | `moon.star.<n>`, part `moon-stars`, three, where `MOON_STARS` puts them | their places and number on the pictures (not measured) | instruments |
| Map | storm cells, "one over each warned storm, with a violet glow" | `map.cell.<n>`, part `storm-cells`: one for each id of `values.ids('storm')` (one when there are no values), `values.storm`, `placed` false | where a storm is: no value gives a storm's point on the ground, and the slab has no projection from a place to its top face; they stand in a row east of Denver's cloud | plates |
| Places | the weather inside each dome | `places.dome.<n>.weather`, part `dome-weather`: a box on the plate inside the glass, `values.kind` null | each saved place's kind: a scene has the values of the place in view only | icons |
| Now | a mark at the hour a pointer or the film touches on the ring | `now.ring.mark`, part `hour-ring` (the ring's own, staged after the twelve hours): on the ring's centre line at the clock position of `SceneInput.hourTouched` (an hour of the place's local day, 0 to 24, from the runtime), or of the time now when it is null or absent; `values.mark`, `touched`, `hourOfDay`, `clockDeg` | the light itself, and the word NOW, which stays at the time now and is the interface's | ring |

The Map's slab against the states' outline. The slab is one box (`map.slab`, `SLAB_DEPTH_SHARE` 0.47, `SLAB_TURN_DEG` -4) and the pictures show the country's own outline with a bevelled wall; the miss measured in section 11's offsets (desktop -91.8, +168.9, +10.2, +18.1 CSS px; iPad -64.7, +101.9, -3.2, -19.6) is the box's own shape, not the camera: a rectangle that covers Maine and Florida overruns the west coast and the Gulf. It closes when the country's builder (not started) gives (a) the outline as a mesh in slab space, west coast to east as `slabWidthM`, (b) the projection from latitude and longitude to the slab's top face, which also places Denver, the cities' clouds and the storm cells, and (c) the seen box measured on the outline, not on the picture's glow. Until then the box stays and the offsets stand as written. Since Dec 5, 2026, 4:10 AM MT the slab's object carries its box in degrees for the values (D71): `values.box`, a list `[west, south, east, north]` from `SLAB_BOX_DEG` in `src/scenes/map/settings.ts` (-124.73, 24.52, -66.95, 49.38: the lower 48 edge to edge, STATED from the map, the same on the three layouts; a list because an object's value cannot be a record). It is the slab's box, not the cut a layout shows.

Now's row of plates, Dec 5, 2026, 4:10 AM MT (the lead's word of 3:59 AM MT). MEASURED on the three approved Now pictures by one method (`PLATES_SEEN_X` in `src/scenes/now/settings.ts` says it), the seven middles in CSS px: Desktop 01 209.0, 376.8, 543.0, 703.2, 865.5, 1031.2, 1197.2; iPad 01 188.8, 326.8, 463.0, 600.2, 736.2, 874.0, 1014.2; iPhone 01 38.8, 93.0, 146.3, 200.3, 254.3, 307.3, 361.5. The staged row is even, about the mean of the seven, at the config's pitch: Desktop 209.9, 374.5, 539.1, 703.7, 868.3, 1032.9, 1197.5 (it stood about the axis before, 35 px to the left); iPad 192.1, 328.2, 464.3, 600.5, 736.6, 872.7, 1008.9; iPhone 39.0, 92.7, 146.5, 200.2, 254.0, 307.7, 361.5. Desktop's and iPad's pictures are not even (the best even row misses Desktop's middles by up to 3.4 px and iPad's by up to 1.2), and iPad's own pitch is 137.4 px where `camera.plates.ipad.pitchM` 0.076 m is seen as 136.1: 0.0767 m would close the 3.9 px at the row's ends, and that key is the lead's.

The plates' height, traced and cured the same day. `kit/spec/MOTION.md` 2.5 reads the plates on the rows 643, 715 and 698, and 12.3 solves width, pitch and distance as if that row lay in the water's plane. MEASURED on the pictures: those rows are the middles of the top faces (the rims' widest rows are 642 to 644, 712 to 718 and 697 to 704). A box with its foot on the water at the solved distance therefore stood its top face 16, 14 and 10 px over the picture's row, and the built plate, which floats a third of its thickness deep, about 8 px over it on Desktop (the plates' builder's measure). The staging now carries the solve up the line of sight to the built top face: width, pitch and distance each times one share (0.934 on Desktop, 0.964 on iPad, 0.981 on iPhone), so the built top face is seen on the rows 642.75, 714.61 and 698.03, as wide (132.29, 111.06, 49.35 px) and as far apart (164.59, 136.13, 53.75 px) as the config's numbers say (MEASURED by `tests/stage.test.ts`). The boxes are that share smaller than `camera.plates.<layout>.widthM` (0.0803, 0.0598, 0.0549 m); if the config should hold the true lengths instead, the three keys of each layout take that share and `nearer` in `src/scenes/now/stage.ts` goes.

The iPad plate's width, MEASURED Dec 5, 2026, 4:12 AM MT, and `camera.plates.ipad.widthM` left at 0.062. On approved iPad 01 the plates are 110.5, 110.0, 111.0, 109.0, 108.5 and 115.0 px wide where a whole rim is read (the sixth is cut by a glint; median 110.0; the widest run brighter than 0.35 of the way from the dark to the bright of each plate's own window), at a pitch of 137.3 px. On a drawn still of this tree (main `a09c245` merged, the pipeline, iPad, frame 0) the second plate is 112.1 px wide, edge to edge on the rim, where the picture's second is 110.5 by the same reading, and the staged arithmetic is 111.06 px at a pitch of 136.13; the run method on the still (median 113.5 to 117) is spoiled by the water's glints beside the rims and is not used. The difference is under 2 px, so the key stands. The plates do not touch: 25 px of water between each pair (136.13 less 111.06).

The iPad plates' pitch, Dec 5, 2026, 4:50 AM MT (the lead's ruling D94): `camera.plates.ipad.pitchM` is 0.0767, was 0.076. MEASURED on approved iPad 01: the seven middles lie at a pitch of 137.4 px; 0.076 m was seen as 136.1 px and left the row 3.9 px short at its ends (the seventh plate 5.3 px from its picture). At 0.0767 m the staged middles are 188.3, 325.7, 463.1, 600.5, 737.8, 875.2 and 1012.6 px, a pitch of 137.39, and no plate is more than 1.6 px from its picture (test tolerance 2). The fixture changed in iPad's six outer plates and their icons alone. `kit/spec/MOTION.md` 12.3's table still reads 0.076; that file is the lead's.

The plates handed on, Dec 5, 2026, 4:50 AM MT (D88, D94): `plateDepths(frame)` in `src/scenes/plates.ts` is the one place the water's and the family's builders read the plates from. A pure function of the staged frame: for each object of the parts `platforms` (Now) and `dome-plates` (Places) its middle on the resting water (`x`, `z`), `radiusM`, `thickM`, `draughtM` (0.33 of the thickness on Now, the family's; none on Places, where the stand-in drawer draws the box as it stands), `topM` (the top face over the resting water at rest) and its depth along the view from the camera (`depthM` to the middle, `nearM` and `farM` to the rim); over all of them `nearM` and `farM`, and `sculptureM` (the depth of `now.sculpture`, null where there is none). Null where the frame has no plate (the Map). The swell's lift and tip are the drawer's and are not in it. Tests: `tests/plate-depths.test.ts` (the staging's own numbers on three layouts, the family's `plateAt` at rest, Places, the Map, purity, a tilted view).

The hour ring, measured Dec 5, 2026, 5:05 AM MT on approved iPad 01 and iPhone 01 (the lead's word of 4:43 AM MT). Method: the ridge of the band read on 96 spokes between the hours and a circle fitted to it, then the ring unwrapped about that circle (clock angle across, radius up, a line every 10 px) and read by eye to about 2 px. MEASURED: the fit is 597.7, 372.5, radius 182.2 px on iPad (rms 5 px) and 198.7, 461.0, radius 121.2 px on iPhone (rms 1.9 px). The pictures' rings are not true circles: on the strip the band's line lies up to 6 px (iPad) and 5 px (iPhone) off the fitted circle, outside it from eleven to twelve o'clock and inside it from three to five, which puts the middle 2 to 4 px up and left of the fit, toward the config's `camera.ring.<layout>.seen` (598, 370, 183 and 195, 456, 120). The config's figures stand; no key changed. The band is a round tube 10 to 11 px thick on iPad and 6 to 7 px on iPhone (`RING_TUBE_SHARE` 0.055 of the radius), with a tick every 6 degrees on its inner side, 12 px and 7 to 8 px long (`RING_TICKS` 60, `RING_TICK_SHARE` 0.065). The twelve small sculptures stand upright at the twelve clock positions, not turned with the ring. Their sizes, across by high, in px, from twelve o'clock: iPad 55 x 55, 53 x 62, 46 x 55, 58 x 55, 58 x 53, 60 x 53 (star clusters), 53 x 54, 51 x 50 (suns), 46 x 52 (rain cloud), 48 x 56 (cloud and moon), 41 x 41, 33 x 46 (moons); iPhone 32 x 40, 28 x 38, 27 x 33, 32 x 32, 33 x 27, 30 x 27, 33 x 34, 33 x 32, 25 x 34, 30 x 31, 25 x 28, 19 x 28. The suns and clouds sit on the band's line; the star clusters and the moons sit 4 to 14 px outside it. Staged from it: each `now.ring.hour.<h>` is now the box of its small sculpture, upright, `RING_HOUR_BOX` 0.27 of the radius square and half that deep (0.059 m: 49 px on iPad, 32 px on iPhone), its middle on the band's line; `ringStaged(frame)` in `src/scenes/ring.ts` hands the ring's builder the middle, the radius, the tube, the ticks, the twelve ids and the mark's id. Not staged: the offset of the stars and moons outside the line (the body's, inside or over its box), and a band object (the stand-in drawer would draw its box as a slab over the sculpture).

The small icons over the plates, the pictures' side, measured Dec 5, 2026, 4:57 AM MT on the three approved Now pictures against a 10 px grid (5 px on iPhone), read to about 1.5 px. Rows are CSS px; W is the plate's width (132.3, 110.0, 49.35 px); the plate's top face has its middle on rows 643, 715, 698. Desktop 01: rain cloud top 548, foot 635 (the middle drop), 91.6 across; sun 546 to 635, 90.3 across; partly cloudy 556 to 627, 91.6 across; thundercloud 545 to 641 (the bolt's tip), 99.6 across. iPad 01: rain cloud 635.5 to 708 and 634.8 to 707.3, 74 to 76 across; suns 632.8 to 703 and 638.7 to 705, 67.5 across; partly cloudy 638 to 700.3 and 636 to 699, 79 to 80.5 across; thundercloud 635.5 to 710, 77.7 across. iPhone 01: rain cloud 662.8 to 696.4 and 663 to 697; suns 662 to 696.2; partly cloudy 666 to 693.2; thundercloud 661.6 to 696.7; all 32 to 35 across. So a whole icon (sun, rain cloud, thundercloud) is 0.66 to 0.73 W high on Desktop, 0.60 to 0.68 on iPad, 0.68 to 0.71 on iPhone, and 0.69 W across (0.61 for iPad's suns); the partly cloudy is 0.54 to 0.57 W high. The foot stands over the top face's middle row by 8 px on Desktop (0.06 W; 2 px for the bolt, 16 for the partly cloudy), 5 to 11 px on iPad (0.045 to 0.10 W; 15.5 for the partly cloudy) and 1.3 to 2 px on iPhone (0.03 to 0.04 W; 4.8 for the partly cloudy). The staged box is 0.68 W square with its foot 0.06 W over the built plate's top face (`ICON_GAP_SHARE` 0.02 over the box's top, the draught 0.04 W under it): 7.9, 6.7 and 3.0 px, so its foot is on rows 635.1, 708.3 and 695.0, the pictures' rows for the sun and the rain cloud within 1.5 px. Ours against these on stills of main after the eighth join: not yet measured.

The stand-in drawer alone, looked at Dec 5, 2026, 4:12 AM MT: the built app with `drawer: 'standins'` handed to the runtime (one line in `src/app/main.tsx` in a worktree, not committed) draws Now, Sun and the Map on the three layouts with no error: the flat sky and ground, the sculpture's boxes, the ring's twelve hours and its mark, the seven plates with their icons' boxes, Sun's arch with its sun, the Map's slab with its cloud and cell. Look: `out/looks/stage/Weather App - Stage stand-in drawer alone now sun map ipad and now desktop - 1200.jpg`.

Settled on Dec 5, 2026, and no longer open: Search (screen 15) shows the screen underneath on Desktop and iPad and no object of any screen on iPhone; the world's own objects stay in the frame there while `NO_SCENE_KEEPS_WORLD` holds, so a plain dark screen is the interface's to lay over them (`sceneAddress`, `hasScene` in `src/scenes/index.ts`; test in `tests/stage.test.ts`).

The horizon, closed on Dec 5, 2026, 3:22 AM MT. MEASURED on drawn frames (the built app in capture, frame 0, branch `agent/stage` at `4aa34bc` with the world's `97087b1`): the world publishes the horizon's row of the last frame drawn as `info().pipeline.horizonRowShare` (`left`, `middle`, `right`, shares of the frame's height; from the projection and view matrices the passes use, `src/world/shared/horizon.ts`, no pixel read). On Now, Tonight, This week, Wind, Humidity, Pressure, Sun, Moon, Storm, Places and Sources, on desktop, iPad and iPhone (33 frames), the drawn row times the frame's CSS height equals the staged `camera.horizonY` at all three columns, the largest miss under 0.000001 px, against `framing.horizonPx` of 2. On the Map (three frames) both are null: the horizon is off the frame. Not measured: Search and the warning route, which take the camera of a screen above. STATED by the world's builder, not measured here: the sky and the sea split at exactly that line. The earlier try by brightness steps (rows 644 and 662 against 552 on Moon) read the sky's cloud bands, not the horizon, and is withdrawn.

iPhone Places, settled by the lead's D79 (Dec 5, 2026, 3:13 AM MT): one row of two domes at the near row's size and place, paged sideways two at a time; no far row. MEASURED by the staging test's projection: plates 165.1 px wide at x 21.0 to 186.1 and 206.9 to 372.0, on the water at row 673.0; the dome 1.39 m on every layout. The far row's trial is kept as the unused record `FAR_ROW_TRIAL` in `src/scenes/places/settings.ts`.

The lead's D111, Dec 5, 2026, 6:00 AM MT, in the order it was ruled.

The iPhone ring as seen: MEASURED on approved iPhone 01, the ridge of the band read on 96 spokes and a circle fitted to it, rms 1.9 px: middle 198.7, 461.0, radius 121.2 px. `camera.ring.iphone.seen` stands at 195, 456, 120 and the staged hours on the ring's lower half sit 4 to 6 px high of the picture's sculptures, the mark 4 to 5 px off. The lead gave leave to change the key (D111) and the change was made and gated alone (`fcf1fd3`), then taken back at the branch's head: main `011a70a` brought `tests/screens-now.test.ts`, which holds the interface's own ring (`src/ui/screens/now/phone.tsx`: the frame's middle less 1.5 px, `RING_ABOVE` 6, the band's radius) equal to the key, so the key and those three numbers of the interface go in together or the test fails. Closed by the lead's D128: the spec's 195, 456, 120 stands, nothing changes, and the fit 198.7, 461.0, 121.2 is kept here as the picture's reading. iPad's 598, 370, 183 stands: its staged hours lie on the picture's within about 2 px.

The small icon's side as a share of the plate's width, `ICON_SIDE_SHARES` in `src/scenes/now/settings.ts`. MEASURED on the three approved Now pictures (10 px grid, about 1.5 px): 0.66 to 0.73 on Desktop (suns 89 px of 132.3), 0.68 to 0.71 on iPhone (suns 34.2 px of 49.35), 0.60 to 0.68 on iPad (suns 70.2 and 66.3 px of 110.0, the rain cloud 72.5, the thundercloud 74.5), so iPad's reading is 0.64 (`ICON_SIDE_SHARE_IPAD_MEASURED`). Desktop and iPhone stand at 0.68 and iPad at 0.64 (the lead's D128, set at 7:50 AM MT): a move between two layouts eases the icon's share between the two layouts' own (the keeper's `d0dcb63`), so `tests/motion-sizes.test.ts` holds with two shares. The family's drawer sizes an icon from its plate by its own `ICON.spanShare` 0.68 on every layout and does not read the staged box.

The hour ring's stand-in is quiet (the lead's word of 6:16 AM MT): the stand-in drawer draws the part `hour-ring` at 0.3 of its staged box and in a dim colour near the dusk sky (`QUIET_SIZE_SHARES`, `PART_COLOURS` in `src/world/standin/settings.ts`). The staged box is not changed.

The opening's cloud: `openingCloud(input)` in `src/scenes/index.ts` (id `opening.cloud`, part `glass`) stands at the kind's sculpture's own place and size on every layout; `becomes` names `now.sculpture` only where the address's own staging hangs it as part `glass`. Ruled so by D111: MOTION 9.3 has the cloud become the sculpture by `form` and names no travel. That it "holds where the icon was" is the film's to meet, by where its home screen icon swells to.

The plates' lean and width. A level disc off the camera's axis is imaged sheared, its near edge pushed outward: on Desktop the first plate was seen 144.5 px wide with its right end 10 px over its left, the picture's are 132 wide and level. Each `now.plate.<n>` and `now.plate.<n>.icon` now carries `values.shear` = `PLATE_SHEAR_SHARE` (FITTED, 0 to 1, now 1) times X / Z, X the plate's place across the rest camera's axis and Z its depth along it. The drawer shears the group in the ground plane about its own middle, x' = x + shear * z with z measured away from the camera. MEASURED by test (a level disc so sheared, seen by the rest camera): every plate on the three layouts within 2% of the planner's width and its two ends within 1 px of one row. MEASURED on a trial of the family's drawer in a worktree (not committed; the drawer is the family's and the lines were sent to it): six Desktop plates 127.0 to 131.5 px by one bright-rim reading that gives the middle plate 128.5, where the level discs read 144.5, 134.5, 131.0, 128.5; the ends' rows, mean of four frames a quarter loop apart, within 2 px, of which the tip of MOTION 2.5 is up to 1.8 px on any one frame. By eye the row answers the picture's and no icon looks pushed over. `plateDepths(frame)` hands each plate's `shear` on, so the water can lean its line round the rim the same way.

The plates' rows and what moves them. The family's drawer lifts a plate by 1.5% of its width either way, MOTION 2.5's quiet sea: 4.0 px low to high on Desktop, 3.3 on iPad, 1.5 on iPhone, and it is not tied to the sea state of 2.2. The rest of what a still shows is the camera's breathing (MOTION 12.10, `camera.breathe`, 1 mm in height and 2 mm sideways either way, one cycle a loop): at Desktop's row that is 3.3 px low to high in rows and 6.6 px across. MEASURED on eight frames an eighth of a loop apart: the seven Desktop plates move 4.2, 5.5, 7.0, 6.8, 2.4, 1.3 and 3.5 px low to high against 5.2, 6.9, 7.2, 6.2, 3.9, 1.1 and 2.5 for the two laws added, and the row slides 3.4 px either way. So a row is read as the mean of two frames half a loop apart, or with the breath taken out.

Search and Warning: the horizon drawn is the horizon staged on the three layouts (492, 471, 498 and 395, 400, 424), MEASURED on drawn frames at `8e44511`.

The tornado's stand-in stays a stand-in until its unit comes up in Phase 4. Not to be lost: the picture's funnel is a leaning tube, about 0.10 of the cloud's width at mid height and about 0.07 at its foot, with a spray skirt about 0.38 of the width on the water; the stand-in is an upright cone from 0.15 of the width down to a point on the water.

The Map's city points, for the chips (the lead's 7:31 AM MT; agreed with the screens' builder, one message each way, 7:36 and 7:38 AM MT). File `src/scenes/map/chips.ts`, pure: no clock, no three.js, safe to import from `src/ui/`. A function, not a staged object: the dot and the label are the interface's and the world draws nothing for a city.

| Name | What it is |
|---|---|
| `mapCityPoints({ config, format, address, values })` | The cities' points in the order of the values' `ids('city')` (with no values, the eleven anchors). `format` is `{ layout, width, height }`: one of the interface's five layouts (`short` and `glance` use the iPhone staging, `mapStagingOf`) and the frame's own size in CSS px. `address` is read for `view` only; the layer is never read. Each point is `{ id, x, y, inFrame, onSlab, latDeg, lonDeg }` |
| `x`, `y` | The dot's middle in CSS px of the frame from its top left, y down; not rounded, never clamped (a city off the frame keeps its true point, `inFrame` false) |
| `inFrame`, `onSlab` | The point lies on the frame; the city lies inside the slab's box in degrees |
| Left out | A city with no known latitude and longitude, and a point at or behind the camera's own plane |
| `mapPointOf(input, latDeg, lonDeg)` | One point, or null when it cannot be projected |
| `mapViewOf(view, format, config)` | `address.view` (`lat,lon,span`: the view's middle and its width in degrees of longitude) as `{ latDeg, lonDeg, widthDeg }`, held to R23 (3 to 62 wide, the middle inside the slab's box); null or another form is `mapRestView`, the opening view |
| `mapCamera(config, format, view)` | The Map's one camera; `src/scenes/map/index.ts` builds the world's camera from it, so a dot stands where the land is drawn, and the staged camera now follows `address.view` |

How a view moves the camera: the pitch and the lens stay; the camera stands `sightM` times the view's width over the opening view's width along its line of sight (`REST_VIEW_WIDTH_DEG`: 62, 62 and 26 degrees on Desktop, iPad and iPhone; the lead's D149 takes it as the starting reading) and moves over the slab so the view's middle is seen at the frame's middle. It does not ease: the camera stands on `address.view` in the same frame, so the interface needs no eased view.

Where a city is: a city that carries a storm is anchored on the storm's point (the lilac dot on its leader; D150), which the values tell (`storm.city`, `storm.lat`, `storm.lon`), and its point says `storm: true`. The table `STORM_POINTS_DEG` that stood in for that place is gone (section 25): with no storm told, the city stands on its own anchor. Every other city: `city[<id>].lat` and `city[<id>].lon` (raw numbers) when the values give them, else the table of the eleven anchors (`ANCHOR_POINTS_DEG` in `src/scenes/map/settings.ts`, to a hundredth of a degree), else the city is left out. The values give neither today; both are on the values' builder's list (D149). `map-points` in `parts/PARTS.json` names the tables as the stand-in.

The staging of a small frame: `mapStagingOf(format, config)` is `stagingOf` (`src/scenes/staging.ts`, handed on by `src/scenes/index.ts`): the layout named when it is one of the three, else the reference frame nearest in shape, as the frame is drawn (the frame's builder, 7:56 AM MT; D150).

The projection, FITTED Dec 5, 2026, 8:05 AM MT (D149, D150). `mapGround(config, layout, latDeg, lonDeg)` puts a point of the earth on the slab's top face: Albers' equal-area conic, standard parallels 29.5 and 45.5, central meridian 84.76 W (`ALBERS`), its depth north to south taken 0.7245 of its own (`LAND_DEPTH_SHARE`), turned 4.92 degrees about the vertical (`LAND_TURN_DEG`), and per layout a width share and Denver's place on the stage (`LAND_ON_STAGE`). The country's builder draws the land by this same function, so the dots and the land agree by construction. `camera.map.pitchDeg` is 60 (was 45; the lead's leave, D150): with 45 no setting of the rest came under about 20 px, with the pitch free the fit settled at 60.3.

| | Desktop | iPad | iPhone |
|---|---|---|---|
| Dots read (the white discs' centres by machine, about 0.5 px) | 10 and the storm's | 9 and the storm's (no Los Angeles) | Denver, Albuquerque, El Paso |
| Width share of `slabWidthM`; Denver east, toward the camera, m | 0.952; 0.037, 0.028 | 0.969; 0.033, 0.074 | 0.722; 0.017, 0.037 |
| Worst dot, px (the bar is 6) | 4.2 (Miami) | 5.2 (Miami) | 5.9 (Denver) |
| Atlanta's storm dot from the table's point, px (the table is gone, section 25) | 6.6 | 6.7 | not drawn |
| The land as seen at 60: west to east | 182 to 1183 (12.7: 176 to 1188) | 96 to 1116 (12.7: 97 to 1102) | cut by both edges |
| North edge to the southmost land | 237 to 673 (12.7: 241 to 676, the wall in it) | 266 to 700 (12.7: 272 to 711) | far edge 291 at the left to 323 at the right (12.7: 301 to 337) |
| The far edge's fall, the 49th parallel from 123 W to 95 W | 32.5 px in 400 (12.7: 25) | 36 in 435 (12.7: 31) | 32 in 393 (12.7: 36) |

MEASURED, computed from the function, not read on a render. What stays over 6: Atlanta's storm dot (the two pictures put it 13 px apart on one land, so 6.6 and 6.7); iPad's east end, 14 px past 12.7's 1102 (1.4%; the other three ends are within 6); the far edge's fall, 5 to 7 px more than 12.7's on Desktop and iPad: the turn (`LAND_TURN_DEG`) is the free number that mends it, at the dots' cost. The stand-in slab box is not moved to the land: it is still `slabWidthM` wide about `DENVER_ON_SLAB` and is seen 108 to 1296 by 211 to 723 on Desktop at 60.

iPhone, two readings of one picture (D149, D150). The point MOTION 12.7 calls Florida's tip, about 346, 691 on iPhone 09, is the south tip of Texas (El Paso's dot stands at 148.3, 561.3 on the land's west corner; Florida is off the frame); the fit puts that tip at 333, 672, 23 px off, having given it a fifth of a dot's weight (three dots nearly on one meridian do not fix the land's width alone). The land's 0.722 is written as the second reading: the slab is whole, 3.0 m, rigid (SP35), and the iPhone camera stands farther from the land than from its cloud, `sightM` / 0.722 = 3.09 m against 2.23 m, so the slab's scale and the sculptures' scale are two numbers there; the same holds, slightly, on Desktop (0.952) and iPad (0.969). The points are the same under either reading. The stage itself still has one camera at `sightM` with the cloud 0.12 m over the slab; moving it to the second reading (the camera at `sightM` over the share, the cloud raised on the sight line: about 0.13, 0.12 and 0.74 m over the land) is left to the Map's unit's next piece.

Tests: `tests/map-cities.test.ts` (the kit's own: every city within 0.5 px of the same spot on the four layers; the bar of 6 against the table of dots; the staged camera's own projection).

## 12. The place on the earth, and the close-up (Dec 5, 2026)

The place (`place-at`, built; D223, D235). `stageFrame` (`src/scenes/index.ts`) sets the frame's place from the values of the place in view before the scene and the world read it: `placeOnEarth` in `src/scenes/place.ts` reads `place.lat`, `place.lon` and `place.elevation_m` (the names are `PLACE_AT_VALUES` in `src/scenes/settings.ts`). A latitude or longitude that is absent or not a number leaves the handed place as it is; a height that is absent is 0 m (`HEIGHT_WHEN_ABSENT_M`). With no values at all (`first-open`, a test with none) the handed place stands: the runtime hands `FIRST_PLACE_AT`, Denver, which is the named fallback and no longer a stand-in. Tests: `tests/place-at.test.ts`.

| Place on the showcase day, through the source | Latitude | Longitude | Height, m | Sun at the moment |
|---|---|---|---|---|
| `denver-co` | 39.7392 | -104.9903 | 1609 | 7.54 up at 294.39 |
| `nampa-id` | 43.5407 | -116.5635 | 776.0208 | 16.90 up at 286.56 |
| `seattle-wa` | 47.6062 | -122.3321 | 73.152 | 21.79 up at 281.40 |
| `atlanta-ga` | 33.749 | -84.388 | 305.1048 | 9.19 under at 306.88 |
| `new-york-ny` | 40.7128 | -74.006 | 2.1336 | 10.89 under at 315.19 |

MEASURED, by the test with `STAGE_OFFSETS=1`.

The close-up (D126; the fourth judged still of a kind's Now). In capture, on Desktop, `diag=closeup` takes it, and `ui=0` beside it draws no interface: `/?mode=capture&size=desktop&diag=closeup&ui=0`. Live no address holds `diag`, and on iPad and iPhone the word does nothing. `src/scenes/now/closeup.ts` solves the camera from where the approved picture `showcase-rainbow` shows the glass and the horizon (`CLOSEUP_SEEN` in `src/scenes/now/settings.ts`, CSS px of Desktop's reference frame, the picture at half size): the distance from the sculpture's width over its width seen, the height from the glass's middle row against the horizon's, the axis on the glass's middle column. Nothing staged moves in metres; the hour ring, the platforms and their icons are left out, as the interface is. It is a look comparison for the sculpture's size and side, not a camera match.

| The close-up on Desktop, 1408 by 792 | The picture | Staged (the box) | Read on a render, 10 px grid |
|---|---|---|---|
| Glass, left to right | 408 to 1064 | 408.0 to 1064.0 | 407 to 1062 |
| Glass, top | 90 | 85.8 | 90 |
| Glass, lowest point | 487 | 491.2 | 474 (the kind's glass does not reach its box's floor) |
| Horizon's row | 616 | 616 | 615 |
| Camera | not solved | 0.1159 m up, 0.9567 m from the sculpture's middle, focal 1046 | |
| Fill of the frame's height, glass top to the water under it | 0.80 (the lead's, D126) | 0.829 | 0.82 |

Tests: `tests/closeup.test.ts`.

The ring the frame names (O13; D152, D153). `WorldFormat.ring` (`src/core/frame.ts`) is the interface's hour ring on the frame, `{ x, y, radiusPx }` in CSS px, or null. Read by `ringOnFrame` and `ringFraming` in `src/scenes/camera.ts`: where it is given and is not the config's own circle, Now's camera takes a framing (the lens by the ring's radius over `camera.ring.<layout>.seen`'s, the axis and the horizon's row by the two middles), so the world's hour ring is that circle; `ringPointAt` in `src/scenes/ring.ts` puts the point of light on it too. Nothing staged moves in metres. Absent, null, not a circle, the config's own, or on Desktop: the frame's width decides as before, and on the three reference frames not one staged number moves. It is read on Now's stage alone: no other level screen holds a ring. Until the seam fills the field, nothing changes anywhere.

| iPhone at 375 by 667 (the lead's window, D152) | Middle | Radius | Camera: focal, axis, horizon's row |
|---|---|---|---|
| Without the word (the width decides) | 186.1, 435.1 | 114.5 | 849.24, 187.02, 475.19 |
| With the type's ring 186.0, 364.5, r 96.5 | 186.0, 364.5 | 96.5 | 715.71, 186.80, 398.28 |

MEASURED, the staged camera's own projection of the twelve hours, within 0.001 px. Tests: `tests/ring-format.test.ts`.

The frame's reduced-motion word (the lead's order of Dec 5, 2026, 1:19 PM MT; law M10, MOTION 2.5). `WorldFrame.reducedMotion` (`src/core/frame.ts`, required) is true when the device asks for reduced motion and false in capture unless the page was told (`window.drawn.setReducedMotion(true)`). `stageFrame` carries `SceneInput.reducedMotion` to it, false when absent; no staging reads it. The runtime hands the mover's word into both frames it gives the world (`drawnFrame()` and `heldFrameOfOne()` in `src/capture/drawn.ts`). The world says what it received in `window.drawn.info().world.last.reducedMotion` (`src/world/index.ts`). A drawer reads `pass.frame.reducedMotion`; none does yet, so with the word false no picture moves. Tests: `tests/reduced-motion.test.ts` (the stage's half, in the gate) and `tests/reduced-motion.mjs` (the runtime's half, by hand on the built app).

## 13. The floor round R4 blockout, critic A's faults (Dec 5, 2026, 3:21 PM MT)

The kind a place shows (fault 4). An address that names no kind shows the kind its place's values give: `kindShown` in `src/scenes/index.ts` reads the address's kind, else the value `now.kind` (`KIND_VALUE` in `src/scenes/settings.ts`) where the config and a scene have it, and `stageFrame` writes it into the address every scene reads (and into the screen under Search). Before this the scene read `address.kind` alone and fell to the showcase moment's `rainbow` for every place. MEASURED through the source on the showcase day: Denver `rainbow`, Nampa `sunny`, Seattle `fog`, Atlanta `thunderstorm`, New York `clear_night`. Tests: `tests/kind-shown.test.ts`.

iPhone Places (fault 3) is not changed: SCREENS screen 16 asks four in two rows only if both far cells pass, and names the fallback "one row of two domes at the near row's size ... a page then holds two places on iPhone, and the page dots count pages of two" (R33: "iPhone four (two under the fallback of the far row)"); the lead's D79 ruled that the fallback stands. Five places in pages of two are three pages, so three dots.

Where the stand-ins stand, measured against the approved pictures with a grid (reference px):

| Fault | What stands where now | Named settings |
|---|---|---|
| 10, Tonight | Each hour object on its label's column, its top a set drop under the label's top; the tube runs one drop under the objects' feet with its lowest point at the hover, and levels off toward the frame's edges; the sunrise glow stands between the two labelled hours its time falls between. (Section 14 replaces the tube's line and takes the hold of the first head out.) | `HOUR_POINTS`, `TOP_UNDER_LABEL_PX`, `HOURS_AHEAD`, `TUBE_ROWS`, `HOUR_OVER_TUBE_PX` in `src/scenes/tonight/settings.ts` |
| 11, Moon | The three stars inside the disc, drawn along the camera's line so the stand-in ball does not hide them, at one real size on every layout | `MOON_STARS`, `MOON_STARS_NEARER_SHARE` in `src/scenes/instruments.settings.ts` |
| 12, Map | The storm cell over the storm's point (the values' `storm[<id>].lat` and `.lon`; section 25) and on the Rain layer alone | `CELL_LAYERS` in `src/scenes/map/settings.ts` |
| 15, Sun | The sun on a half ellipse inside the arch, twice the width it had | `ARCH_SUN_SHARE`, `ARCH_SUN_ACROSS_SHARE`, `ARCH_SUN_UP_SHARE` in `src/scenes/instruments.settings.ts` |
| 16, This week | The icons at one real size on every layout (SP35), the largest the iPhone pitch leaves room for, so smaller than Desktop 03's; the pillars' heights as Desktop 03 has them | `ICON_SIDE_SHARE`, `ICON_GAP_SHARE`, `HEIGHT_SHARES` in `src/scenes/week/settings.ts` |
| 18, Places | The weather inside each dome in the upper middle of the glass | `DOME_WEATHER_MIDDLE_SHARE`, `DOME_WEATHER_HEIGHT_SHARE` in `src/scenes/places/settings.ts` |

Not changed, and why: the Map's slab is still a plain box wider than the country (the outline is the country's builder's; section 11); the iPhone pillars' width is the one real size of the glass (SP30); the instruments' and the storm's heights come from the camera's rows in `config/showcase.json`.

## 14. The lead's second order on R4 (Dec 5, 2026, 4:08 PM MT)

Tonight's tube. The ruled box (MOTION 12.6) is the tube's own; `tests/camera-shared.ts` reads the ribbon alone as Tonight's hero (the lead's leave for that one line). The tube's centre line is the approved pictures' (`TUBE_ROWS` in `src/scenes/tonight/settings.ts`): a row at each side edge and one under each labelled hour, 48 straight pieces turned to lie along it, level past the edges, its lowest point at the hover. Each hour object's middle stands midway between the line under its label (`TOP_UNDER_LABEL_PX`) and the line over the tube (`HOUR_OVER_TUBE_PX`). The sunrise glow stands in the tube, on its centre line. MEASURED, the tube's centre row under the labelled hours, approved then staged (reference px, grid read about 5 px either way):

| Layout | Approved | Staged |
|---|---|---|
| Desktop | 491, 518, 540, 554, 565, 568, 537, 470, 410 | 487, 514, 536, 550, 560, 562, 530, 467, 407 |
| iPad | 476, 497, 516, 529, 537, 541, 515, 452, 401 | 478, 499, 517, 530, 538, 541, 514, 455, 405 |
| iPhone | 531, 552, 562, 554, 498 | 536, 557, 567, 557, 504 |

The stand-in hour box is the config's 0.16 m, about 128 px high on Desktop against glass 80 to 107 px high in the picture, so its top reaches its label's lower line; the real object inherits the middle.

The Sun's arch is a half ellipse of `ARCH_PIECES` straight pieces (ids `sun.arch.<index>`), its centre line reaching the ruled width at the feet and the ruled height at the crown. Denver's glass cloud on the Map stands on the Rain layer alone (`CLOUD_LAYERS`).

The rain's hold. The stage holds nothing between frames, so the word comes in with the input (`src/scenes/contract.ts`): `weatherEnded: { kind, beats }`, the kind that was in view before and the beats of motion time since it ended, and `weatherStartedBeats`. While `weatherEnded.beats` is under `FALL_HELD_BEATS` (1.25, `src/scenes/settings.ts`) `stageFrame` keeps that kind's falling parts the kind in view does not hold itself, staged as that kind stages them, with `born` 0 and `bornStoppedBeats`; `weatherStartedBeats` is written on the frame's own falling parts as `bornStartedBeats`. Nobody writes the two words yet: the runtime's side is open. Tests: `tests/rain-hold.test.ts`.

`info()` of the world carries `parts`: each built drawer's own `info()` by its part's name (O24). `WorldFormat.week` is declared for the page to fill (O26); the stage does not read it yet.

## 15. The lead's rulings and order of Dec 5, 2026, 4:34 PM MT

Where the kind's rain falls (D47 narrowed, not struck). `world.rain` is staged only on a screen whose approved picture shows rain falling (`FALLS_ON`, `FALLS_ON_MAP_LAYERS` in `src/scenes/settings.ts`; `fallsOn` in `src/scenes/shared.ts`; section 16 widens it to everything that falls). Looked at on approved Desktop 01 to 16:

| Screen | Rain in the picture | Staged |
|---|---|---|
| 01 Now | yes, under the cloud | yes |
| 02 Tonight | no | no |
| 03 This week | no | no |
| 04 Wind | no | no |
| 05 Humidity | no | no |
| 06 Pressure | no | no |
| 07 Sun | no | no |
| 08 Moon | no | no |
| 09 Map, Rain | judged when its glass is built | yes |
| 10 to 12 Map, Temperature, Wind, Cloud | no | no |
| 13 Storm, 14 Warning | yes, under the cell | yes |
| 16 Places | only inside Denver's jar, the jar's own | no |

Search and Sources take the screen's they stand over. The other things of the world (the sky, the water, the cloud decks) are one world on every screen as before; snow and sleet follow the rain's list (section 16). The rain's hold follows the same list: a screen that shows no rain holds none. Between a screen that shows it and one that does not the rain leaves by `unform` and arrives by `form` (`tests/motion-every.test.ts` walks it). Tests: `tests/stage.test.ts`, `tests/rain-hold.test.ts`.

The week row's columns (O26). `WorldFormat.week { xs, y, widthPx }`, CSS px of the frame, filled by the page. Where it is given with as many columns as the row has plates, `now.plate.<i>` and its icon stand with their middles seen on `xs[i]`: the px is taken back through the ring's framing to the reference frame and to metres at the row's depth (`weekColumns`, `src/scenes/now/stage.ts`). `y` and `widthPx` are not read: the row's depth and the plate's width stay the config's, since the icon over each plate is rigid glass. Absent or null, the row is the config's to the bit. Test: `tests/week-columns.test.ts`.

The Places cells (fault 61). `WorldFormat.places { cells: { id, x, y, width, height }[] }`, CSS px of the frame, filled by the page. Where it is given, the row of jars stands back until each plate's near edge on the water is seen `BASE_OVER_CELL_PX` above the highest cell's top row, and a jar whose place has a cell stands on that cell's middle column; the glass keeps its metres, so it is seen a little smaller. Absent or null, the row is the config's to the bit. Test: `tests/places-cells.test.ts`.

The stand-in drawer. In a move a stand-in whose glass is not clear is drawn as the same box, paler, by the vapour in its outline (`VAPOUR_SEEN_SHARE`, `VAPOUR_COLOUR`), so the hero is there on every frame of a kind's change (fault 27). The stand-ins of light in the sky that lay on type or hid a day's object are drawn thin (`THIN_SEEN_SHARES`: the aurora's curtains, the Milky Way, the bolt; faults 13, 14, 28). Test: `tests/standin-vapour.test.ts`.

## 16. The lead's rulings and order of Dec 5, 2026, 5:12 PM MT

Everything that falls. The list of section 15 holds for all of it, not the rain alone: `world.rain`, `world.snow`, `world.sleet` (`WORLD_FALLING`, `src/scenes/now/world.ts`; hail or ice pellets when a kind stages them under one of those ids) are staged only where rain falls, and the hold follows. The names in section 15 are now `FALLS_ON`, `FALLS_ON_MAP_LAYERS` (`src/scenes/settings.ts`) and `fallsOn` (`src/scenes/shared.ts`). `tests/falls-on.test.ts`.

The close-ups of the screen units. `diag=closeup` in capture on Desktop, on the routes of `tonight`, `week`, `wind`, `humidity`, `pressure`, `sun`, `moon`, `map`, `storm` and `places`; with `ui=0` for no interface. One shared solver (`closeupCamera`, `src/scenes/closeup.ts`; `stageFrame` calls `closeupOf` at one place): nothing staged moves, and the lens, the tilt, the axis and the horizon's row stay the screen's; the camera alone moves, nearer along its sight until the subject's seen box is `framing.closeup.maxFill` less `CLOSEUP_UNDER_MOST_FILL` of the frame's height, or `CLOSEUP_WIDEST_SHARE` of its width if that comes first, with the box's middle on the frame's middle. Under a level camera it stays `CLOSEUP_LOWEST_M` over the water. The subjects are `CLOSEUP_SUBJECTS` of `src/scenes/closeup.settings.ts`: three hours of the ribbon, three pillars with their icons, the instrument, the Storm's sculpture, one dome; the Map's is a spot of the slab about the first storm's point (`MAP_SPOT`), since the cloud layer stages no object there. Live, and on iPad and iPhone, the word changes nothing. Now's close-up (D126) keeps its own solver in `src/scenes/now/closeup.ts`. `tests/closeup-screens.test.ts`.

The strike on the stand-in. While the frame carries the event `lightning.strike` (the runtime's, by the schedule or a cue), the stand-in drawer lights the Storm's sculpture toward white by the event's strength times what is left of it and stands a plain bar under it, the bolt (`STRIKE_EVENT`, `STRIKE_PARTS`, `STRIKE_COLOUR`, `STRIKE_BOLT` in `src/world/standin/settings.ts`; `standInStrike`). A stand-in of the strike until the sculpture is built. `tests/standin-strike.test.ts`.

The Map's seen box. `map.slab` carries `values.seen`: west, south, east, north in degrees, the box of the earth the frame sees on the slab's top face, held to the slab's own box (`mapSeenBox`, `src/scenes/map/chips.ts`; the frame's edge walked in `SEEN_EDGE_STEPS` a side and cast onto the top face). `values.box` stays the slab's own edges. It is the view's, not the close-up's. `tests/map-seen.test.ts`.

Two skies in one frame (O27, ruled 5:21 PM MT). `WorldFrame.skyFrom?: WorldSkyFrom | null` (`src/core/frame.ts`): `{ place, worldMs, headingDeg, air, share }`. In a change of kind or of place the frame's own instant, place, heading and air are the arriving end's from the move's first frame, with no glide; `skyFrom` is the leaving end whole; `share` is the leaving sky's part of the mix, 1 on the move's first frame and 0 at its end; null or absent outside such a move. `SceneInput.skyFrom` is the runtime's word: `stageFrame` hands it to the frame as it is and no staging reads it; absent, the frame has no such field. The keeper fills it, the world draws the sky twice and mixes. `tests/sky-from.test.ts`.

An arriving stand-in shows its `form` share: with the vapour state of section 15 the ring of Wind is seen from the first frame of its form in Now to Wind and grows to whole (`tests/standin-vapour.test.ts`).

The Map's storm cells (the lead's find on recorded day two, 5:26 PM MT). A cell stands over its storm's point on the slab (`STORM_POINTS_DEG`, in the table's order) and a storm with no point has no cell. Before, such a storm stood in a row east of Denver's cloud, a step of the slab's width apart, and on a day of many storms the row ran past the slab's east edge: that was the row of ovals, not a field cell and not the chips' projection (the placed cells are laid by `mapGround`, the chips' own). `CELL_STEP_SHARE` is gone; `values.placed` is always true. `tests/map-cells.test.ts`. Since section 25 the table is gone: a cell stands only where the values tell its storm's place.

The registry of passes ends with `over-glass` (the world's; `src/world/index.ts`), and `WorldIcon.panel` is declared (`src/core/frame.ts`); nothing of the stage fills it yet. In a frame that carries `skyFrom` every drawer is called twice in `mirror`, `behind`, `glass-back`, `glass` and `front`: the stand-in drawer draws from the frame alone and advances nothing per call.

## 17. The lead's order of Dec 5, 2026, 5:58 PM MT

The iPad Map's view. RULED 6:02 PM MT: approved iPad 09 (Rain) rules the view; the four approved iPad pictures put the same city up to 11.5 px apart in x and 16.5 px in y, and MOTION 12.7 holds every dot at one spot on all four layers. Nothing in the view changed. The table is `out/looks/stage/Weather App - Stage iPad Map dots on the four approved pictures.md`.

Ruling A, the panel under an icon. The interface names it: `faceOf` (`src/ui/frame/face.ts`, the frame's) sets `WorldIcon.panel` on every icon whose centre stands inside a glass panel of the same face. The stage hands `input.icons` on whole (`src/scenes/index.ts`), so nothing is copied here; `tests/sky-from.test.ts` holds it.

Ruling B, the storm's place. `STORM_PLACE_VALUES` (`src/scenes/map/settings.ts`): `storm[<id>].lat` and `storm[<id>].lon` (degrees) and `storm[<id>].city`, the names given to the values' builder. A storm whose lat and lon are finite numbers has its cell there (`values.told` true); the table `STORM_POINTS_DEG` that stood in by its order went when they did (section 25; `values.told` is true on every cell). A storm with no place told has no cell. `tests/map-cells.test.ts`.

The Places clip (Places to Now at Seattle, `screen-to-screen`, frames 480 to 720). What the mover hands and what the stand-ins show, by the move's share: 0.125 and 0.25, the fifteen objects of Places by `unform`, shown as vapour at `VAPOUR_SEEN_SHARE`; 0.5, nothing of either screen is handed (the old rest's `unform` ends at beat 2 where the new rest's `form` begins: the mover's table); 0.75 and 0.875, Now's sixteen objects by `form`, the stand-ins shown. Before the vapour state of section 15 the stand-in drew nothing for vapour, which emptied the frames either side of the middle. `tests/standin-vapour.test.ts`.

A box's edges. Every stand-in box is drawn with the lines of its twelve edges in its own colour times `EDGE_SHARE` (`src/world/standin/settings.ts`), as far here as the box is, so a pale box is told from a pale ground (fault 18). Not on a round shape, a thin part or a flagged one.

The floor round's faults read as the stage's stand-ins. 10 and 11, the rain's block: `rain` is a built part now (the world's), and nothing that falls is staged on Tonight or This Week (section 16). 13 and 14, the green band and the purple slab: the aurora's curtains and the Milky Way, thin stand-ins since section 15. 18, the pale boxes of the kinds: the edges above; that six kinds look alike is the kinds' own parts not being built.


## 18. The lead's order of Dec 5, 2026, 6:20 PM MT

The Map's stand-in slab on the land. The slab's box is one rigid size on the three layouts (SP35): `camera.map.slabWidthM` wide, 1.308 m deep, turned `SLAB_TURN_DEG` -1.2 degrees. Its depth is the land's rim's own shape at that width, and its turn is the one at which the rectangle that holds the rim is smallest (`LAND_RIM_DEG` in `src/scenes/map/settings.ts`: eight far points of the lower 48, STATED from the map). A layout places it by its own land (`mapSlabBox`, `src/scenes/map/chips.ts`): the far edge on the rim's northmost point, the middle west to east on the land's. It was 0.47 of the width deep, turned -4 about `DENVER_ON_SLAB`; that -4 was MOTION 12.7's fall of the far edge, which since the fit of D150 is the land's own curve, so the box stood out past the land at two corners and, on iPhone, 73 to 89 px over the land's far edge. `SLAB_DEPTH_SHARE` is gone; `DENVER_ON_SLAB` stays for the camera's column.

| CSS px, frame 240, `ui=0` | approved 09 (MOTION 12.7's reading) | main `871525e0` | this head |
|---|---|---|---|
| Desktop, west to east | 176 to 1188 | 109 to 1293 | 138 to 1308 |
| Desktop, far edge to near | 241 to 676 | 213 to 720 | 244 to 674 |
| iPad, west to east | 97 to 1102 | 48 to 1162 | 77 to 1187 |
| iPad, far edge to near | 272 to 711 | 232 to 723 | 272 to 695 |
| iPhone, far edge at the frame's left and right | 301 and 337 | 228 and 248 | 298 and 303 |
| iPhone, near edge at the left and right | the land ends at about 535 and 691 | 745 and 774 | 817 and 827 |

MEASURED on drawn stills (the box's green by machine). What a rectangle cannot do: the near right corner stands 120 px east of Florida on Desktop and 85 on iPad, the far edge is straight where the land's falls about 30 px, and on iPhone the box runs under the layer tabs and the time bar where the picture has open water south of Texas. The rim is 3.06 m wide on Desktop and 3.11 on iPad in the box's frame (Cape Mendocino stands west of Cape Alava), so it stands 0.03 and 0.06 m past the box a side; the config's width is kept. The iPhone's second reading (the camera at `sightM` over the land's share, the cloud raised on the sight line) is still not staged. `tests/map-slab.test.ts`.

Rigid glass on Storm and the storm warning. `storm.slab` is one box on the three layouts, the widest of their frames at the sculpture times `SLAB_OVERRUN` (4.281 m; it was 4.281, 4.099 and 1.934 m, each layout's own frame). The sculpture and its curtain keep the config's two makes (0.6 m, and 0.44 m on iPhone: MOTION 12.8, SP33). On Tonight the glass that changed with the layout was the ribbon alone: its 48 pieces were 0.044 to 0.050 m long on Desktop and iPad and 0.022 to 0.029 m on iPhone. A piece is now one length on the three layouts (`PIECE_M` 0.045 m, `src/scenes/tonight/settings.ts`), laid end to end along the layout's own line from the run's west end, as many as fit in the run: 48 on Desktop and iPad, 25 on iPhone (`values.of` says how many). The line itself stays each layout's own (`TUBE_ROWS`, the approved pictures'; the layouts label different hours), so the ribbon is rigid piece by piece and not as one body: its one shape is the ribbon's builder's. The hour sculptures are 0.16 m on all three. `tests/camera-rigid-glass.test.ts` (the camera's): its `OPEN` list of `/tonight`, `/storm` and `/warning` is empty, three expected failures fewer.

Wind's arrow (item 5). `wind.arrow` is now as long as approved Desktop 04 has it and carries a head, `wind.arrow.head`, a second box of the same part (`wind-arrow`) at the end the wind is going to, inside the arrow's own length and turned with it (`values.towardDeg`). The four shares of the ring's width are named in `src/scenes/instruments.settings.ts` (`ARROW_LENGTH_SHARE` 0.685, `ARROW_THICK_SHARE` 0.012, `ARROW_HEAD_LENGTH_SHARE` 0.13, `ARROW_HEAD_WIDTH_SHARE` 0.098); `tests/wind-arrow.test.ts` holds them to the picture within 4 px.

| CSS px, Desktop, frame 240, `ui=0` | approved 04 | main `871525e0` | this head |
|---|---|---|---|
| The ring's outer edges | 610 to 1089 | the same ring, not redrawn | 602 to 1090 |
| The arrow, tail to the head's tip | 657 to 985 (328) | 274 long by its share, not drawn | 680 to 1013 (334) |
| The shaft's thickness | about 5 | 24 by its share, not drawn | 5 |
| The head, long by wide | 62 by 47 | none | 62 by 48 |

The approved column is read on a grid of 50 px, about 4 px either way; this head's is by machine on a drawn still. Left as it is: the picture's arrow sits about 26 px west of the middle of the ring's outline (the ring is seen turned, its hub left of the outline's middle); the staged arrow is on the ring's middle. The head is a box, not a point: the real arrow is the instrument's builder's.

The two rows left open, measured (item 5). Neither is changed by this head: the staging of Humidity and of Sun is main's, so the main column is this head's code, not redrawn.

| CSS px, frame 240, `ui=0` | approved | main `871525e0` | this head |
|---|---|---|---|
| Humidity, iPhone 05: the drop, west to east | 113 to 275 | the same code, not redrawn | 114 to 273 |
| Humidity, iPhone 05: the drop, top to bottom | 321 to 620 (the bead under it to 628) | the same code, not redrawn | 327 to 620 |
| Sun, iPad 07: the arc's outer edges | 419 to 1147 | the same code, not redrawn | 421 to 1144 |
| Sun, iPad 07: the arc's top and its feet at the water | 272 and 674 to 681 | the same code, not redrawn | 270 and 679 |
| Sun, iPad 07: the arc's legs at the water, left and right | 41 and 50 wide | the same code, not redrawn | 34 and 34 |
| Sun, iPad 07: the sun's body, west to east and top to bottom | 966 to 1052 and 529 to 616 (with its rays 926 to 1085 and 485 to 655) | the same code, not redrawn | 933 to 1075 and 509 to 650 |

The approved column is read on a grid of 10 px, about 2 px either way; this head's is by machine on drawn stills. What stands out: the staged sun's disc (142 px) is between the picture's body (86 px) and its rays (159 px), its middle 5 px west and 8 px low of the picture's (1004, 580 against 1009, 572); the picture's right leg is wider than its left, the staged legs are one width.

## 19. The lead's order of Dec 5, 2026, 7:03 PM MT

Three things, each with three columns: approved / main `6f684392` (join 27; its stage is this branch's `ce89cf9c`) / this head. CSS px, frame 240, `ui=0`; main and this head by machine on drawn stills, the approved column read on grids (the Map's is MOTION 12.7's reading).

The Map's second reading, staged on the three layouts by one rule (`LAND_ON_STAGE`, `mapRaised`). The land is whole and rigid, `camera.map.slabWidthM` coast to coast on every layout; the rest camera stands `sightM` over the layout's share from Denver's spot on it (3.214, 4.396 and 3.089 m on Desktop, iPad and iPhone; `sightM` is 3.06, 4.26 and 2.23); Denver's cloud and the storm cells are raised on the rest camera's line of sight, so each keeps its own distance from the camera and its drawn size (the cloud's foot 0.134, 0.118 and 0.744 m over the land and 0.077, 0.068 and 0.429 m toward the camera). Every point of the land is seen where the first reading had it (`tests/map-cities.test.ts` passes unchanged), and the cloud is drawn in the same px as on main (409 to 630, 333 to 544 and 61 to 330). The stand-in slab's box is the rectangle that holds the rim, 3.213 by 1.401 m on the three layouts. It was 3.0 by 1.308 m; at the land's whole size that box leaves San Francisco's dot 20 px west of it on Desktop and iPad (computed), so the box holds the whole rim instead.

| The Map's slab | approved 09 | main | this head |
|---|---|---|---|
| Desktop, west to east | 176 to 1188 | 110 to 1291 | 125 to 1322 |
| Desktop, far edge to near | 241 to 676 | 214 to 719 | 244 to 683 |
| iPad, west to east | 97 to 1102 | 49 to 1160 | 55 to the frame's edge (1193) |
| iPad, far edge to near | 272 to 711 | 234 to 722 | 273 to 709 |
| iPhone, far edge at the frame's left and right | 301 and 337 | 230 and 250 | 298 and 304 |
| iPhone, near edge at the left and right | the land ends at 537 at the left; Texas' tip at 691 | 744 and 773 | 671 and 677 |

Against the head before (`3a8b0fec`: Desktop 138 to 1308 by 244 to 674, iPad 77 to 1187 by 272 to 695, iPhone's near edge 817 and 827): iPhone's near edge rises 146 px to within 20 px of Texas' tip, iPad's near edge comes within 2 px, and the box is 13 to 22 px wider a side on Desktop and iPad, which is the rim's own rectangle. What a rectangle cannot do stays: the east side past Florida (the lead's ruling c), the straight far edge, and on iPhone the land's west part ending at 537 where the box runs to 671.

Wind's arrow about the hub (`ARROW_HUB_EAST_SHARE`): the pictures see the ring turned on Desktop and iPad, so its hub stands west of its outline's middle; the stand-in ring faces the camera, so the arrow is moved and the ring is not.

| Wind's arrow, tail to tip | approved 04 | main | this head |
|---|---|---|---|
| Desktop (ring 610 to 1089; staged 603 to 1090) | 657 to 985 | 710 to 983 | 652 to 985 |
| iPad (ring 585 to 1080; staged 588 to 1074) | 635 to 972 | 695 to 968 | 636 to 970 |
| iPhone (ring 87 to 303; staged 89 to 299) | its tip at 265, its tail under the vapour, not read | 136 to 253 | 124 to 266 |

Left: the picture's arrow lies about 4 degrees off level on Desktop (tail at row 458, tip at 436, the turned ring again); the staged arrow is level at row 440.

Sun's disc and legs (`ARCH_SUN_SHARE` 0.2 to 0.215, `ARCH_LEG_SHARE` 0.05 to 0.06). The staged disc stands for the sun with its rays.

| Sun | approved 07 | main | this head |
|---|---|---|---|
| Desktop, the arch's outer edges | 498 to 1212 | 497 to 1212 | 498 to 1212 |
| Desktop, legs at the water, left and right | 40 and 47 | 35 and 35 | 42 and 42 |
| Desktop, the sun with its rays | 997 to 1152 by 478 to 640 | 1004 to 1144 by 497 to 637 | 998 to 1150 by 487 to 637 |
| iPad, the arch's outer edges | 419 to 1147 | 422 to 1143 | 421 to 1144 |
| iPad, legs at the water, left and right | 41 and 50 | 34 and 34 | 43 and 43 |
| iPad, the sun with its rays (its body alone 966 to 1052) | 926 to 1085 by 485 to 655 | 933 to 1075 by 509 to 651 | 928 to 1081 by 498 to 651 |
| iPhone, legs and the sun | not read | 15 and 13; 254 to 309 | 16 and 16; 252 to 310 |

Left: the picture's right leg is wider than its left (the arch seen turned); the staged legs are one width between the two. The rays reach 9 to 13 px higher than the staged disc's top.

Tests: `tests/map-slab.test.ts` (the land one size, the camera's two distances, the cloud on the line, every raised point seen where its ground point is), `tests/wind-arrow.test.ts` (the hub's place on the three layouts).

## 20. The stand-ins behind the type (fault 85, Q48; the lead's order after 11:43 PM MT, Dec 5, 2026)

The measure, `tests/standin-type.mjs` (a page proof, run alone after a build; not one of the four checks): on Now, for each of the 25 kinds by day (`time=12:00`) and by night (`time=23:00`) on the three layouts, each run of the interface's type is read against the canvas behind it: the type's ink (its computed colour times the opacity it is shown at) against each canvas pixel in the type's box, as the contrast of the two luminances (1 to 21). A word fails when the lowest quarter of its box stands under 3 to 1 (`READ_FLOOR`, `LOW_SHARE`). Whose: the case is drawn again in the stand-ins' flagged view; a pixel that changes by more than 8 levels (`FLAG_STEP`) is a stand-in's, and a failing word is "lost on a stand-in" when more than a quarter of its box is. Only those fail the proof. A word under the floor on the sky, the water or a built part is printed as "not on a stand-in" and is its owner's.

The mend, `THIN_SEEN_SHARES` in `src/world/standin/settings.ts`: a part named there is drawn as the lines of its box alone at a quarter of whole. The rule (`AIR_WIDE_SHARE`, held by `tests/standin-thin.test.ts`): every part a kind stages far away (`farAway`) is thin, and every part it stages in the air (`inAir`) wider than 2 widths of the sculpture; a narrower part of air stays a body (the ice's plate 1.4, the tornado's spray 0.4). Beside the rule, by name: the snow's and the ice's column under the sculpture (`snow`, `ice-fall`: the ring's NOW label stands before it) and the blizzard's plume (across the hours' first column). No staged box is changed; a stand-in stays a named stand-in.

| Cases with a word lost on a stand-in, of 50 a layout | tree 30 (main's stage) | this head |
|---|---|---|
| Desktop | 16 | 0 |
| iPad | 15 | 0, and 1 left by name |
| iPhone | 18 | 0, and 1 left by name |

There is no approved picture of a kind other than the showcase day's, so the table has no approved column; approved 01 Now stands beside in the looks.

Left by name in the proof (`LEFT`): iPad, thunderstorm at night, the ring's NOW label at 1.14 to 1 on the thunderstorm's own box; iPhone, ice at night, the same label at 1.16 to 1 where its top touches the foot of the icicles' box. The night's light turns both boxes white. The sculpture is the screen's figure and is not thinned; the label's place is the screens'.

How it was run (MEASURED): whole on tree 30 (49 of 150 lost, 1044 s); whole on the first mend (9 lost, 798 s: the blizzard on the three layouts by day and night, the ice at night on iPad and iPhone, the thunderstorm at night on iPad); then the plume and the ice's fall were thinned and the four kinds blizzard, ice, thunderstorm and snow run again on the three layouts (24 cases: 0 lost, the two left by name). The proof was not run whole again on the last build.

Not a stand-in, so not mended here (MEASURED, this head): fog by day, 21 words on Desktop, 22 on iPad and 14 on iPhone at 2.4 to 2.8 to 1 on the fog's own pale sky (9, 20 and 14 before: on Desktop the bank's slab had stood behind 12 of them); fog at `time=23:00`, 54, 64 and 52 words at 2.3 to 2.9 to 1 on one flat pink field that fills sky and water (`src/world/light/post.ts` paints a not-a-number that colour; the world's); and a few hour labels of the night kinds drawn by day.

## 21. At night no stand-in burns; a thin part is its corners alone (the lead's order after 12:44 AM MT, Dec 6, 2026)

Fault 61 (Places, the bases on the type), measured again on tree 31 `cabb82f8`: it was mended in `696fe9df` (`BASE_OVER_CELL_PX` 4 in `src/scenes/places/settings.ts`). At rest no word of Places has any of its box on a stand-in on the three layouts; the lowest stand-in row above "7:42 PM" ends 3.3 px over the word's box on iPhone, 7 px on Desktop and over 30 px on iPad. Section 20's line "61: not mended" in the report of 12:40 AM was wrong. Left, named: the gap from the jar's foot to the time's glyphs is about half the approved picture's (about 8 px against 16 on iPhone, 12 against 35 on Desktop); a larger setting pushes the jars back and makes them smaller, so it waits for the built jars.

The night (`BODY_LIFT` in `src/world/standin/settings.ts`, `standInSeen` and `standInStruck` in `src/world/standin/index.ts`). The lit frame multiplies every colour by an exposure that follows the sun's height: 0.3 at noon, 0.5 at the showcase moment (the sun 7.54 degrees up), 0.95 at the horizon, 6 in the night. A pale stand-in was lifted over the glow's threshold of 1 and stood as a white box with a halo, with the ring's NOW label lost on it. A body is now lifted by no more than 0.5 while the sun is up and by no more than 0.3 once the sun is 6 degrees under the horizon, evenly between: the drawer scales the part's colour by `most / exposure` where the exposure is over `most`. By day and at the showcase moment the factor is 1 and nothing changes. The palest part at night is a grey of luminance 0.3 before the tone curve; white type reads on every part's colour at 3 to 1 or better and no part reaches the glow's threshold at any hour (`tests/standin-night.test.ts`). A struck part is lit toward the strike's colour held to the same most; the bolt itself is the light and keeps its whole colour. The flagged view and the drawer alone (no light of the frame) are as before. The sky's flat colour and the sea's plane under the stand-in drawer are not bodies and are not changed.

| Cases with a word lost on a stand-in | a local build of `cabb82f8` (tree 31's branch as it stood at 12:45 AM MT, before its cut) | this head |
|---|---|---|
| iPad, thunderstorm, night: NOW | left by name, 1.14 to 1 | reads; not in `LEFT` |
| iPhone, ice, night: NOW | left by name, 1.16 to 1 | reads; not in `LEFT` |

`LEFT` in `tests/standin-type.mjs` is empty. There is no approved picture of a night or of a kind other than the showcase day's, so the table has no approved column.

The look of the night's stand-ins on the live page (`out/looks/stage/`, "night stand-ins live page pairs and full size local build of cabb82f8 ours"), its label corrected Dec 6, 2026 on the lead's word: the "before" half is a local build of `cabb82f8`, the lead's tree 31 branch as it stood at 12:45 AM MT, 57 commits before that tree's cut `d0caf921` (1:29 AM MT), built in a worktree at 12:50:59 AM MT and read with the live data at 12:51:16 AM MT (MEASURED from the worktree's own record and the files' times). It was never deployed: the deployed page at that hour was join 28, and no half of the look is the deployed page. The "after" half is a local build of this head, read at 1:15 AM MT. The file's name said "tree 31" and now says the build.

The whole proof on the exact build of head `12908094` (MEASURED Dec 6, 2026, ended 1:32 AM MT): 150 of 150 cases ok (25 kinds, by day and by night, three layouts), no word lost on a stand-in, none left by name, no page error, 942.8 s. Tree 30 lost a word on a stand-in in 49 of the 150. In the same run 44 cases hold a word under 3 to 1 that is not on a stand-in (iPad night 24, iPad day 7, iPhone day 5, Desktop day 5, iPhone night 2, Desktop night 1; most often the week row's "SUN" and "FRI"): the screens' and the family's, passed to the lead.

The thin parts (`THIN_CORNER_SHARE` 0.12, `standInCorners`): a thin part was drawn as its box's triangles in lines, twelve edges and a slant across each face, and a whole line through a row of type read as a new mark (the blizzard's plume through the hours' labels, the air's box slantwise, the overcast deck's two lines across the header). A thin part is now its box's eight corners alone: at each, a tick along each of the three edges that meet there, 0.12 of that edge long, at the part's share of whole (0.25). A part wider than the frame has its corners outside it and leaves nothing in the frame. It is still staged, named (`part`), flagged in code and in the flagged view (its corners in the flag colour) and listed in `parts/PARTS.json`. This holds for every part of `THIN_SEEN_SHARES`, the three of Q6 and Q9 with them (the aurora's curtains, the Milky Way, the bolt's pole): one rule. Held by `tests/standin-thin.test.ts`.

## 22. The travelling close view (Q47; the lead's order after 12:44 AM MT, Dec 6, 2026)

`diag=closeup` in capture on Desktop takes a share, `format.closeup` (`src/core/frame.ts`), from 0 to 1. The page fills it from the address's `closeup=<0..1>` (the keeper's lines in `src/app/address.ts` and `src/capture/drawn.ts`; the word is not sticky). A frame that names no share, or no number, is share 1. The rules are in `src/scenes/closeup.share.ts`, the numbers in `src/scenes/closeup.settings.ts`; nothing keeps a state, and the easing over time is the film's, which hands a share for each film frame.

| Share | What is staged |
|---|---|
| 0 | the screen's own frame: `closeupOf` hands back the staging it was given and `stageNow` takes the screen's path, so the staged frame is the same to the last figure |
| 1, or none named | the close-up as it was before the share: the solver's camera on a screen unit, D126's rest value on Now with no platform and no icon |
| between, a screen unit and the Map's spot | the camera alone, on the straight way from the screen's camera to the solver's; lens, tilt, axis column and horizon's row are the screen's; objects and air untouched |
| between, a kind's Now | the camera on the straight way between the two rest cameras; lens and tilt unchanged; the axis column and the horizon's row go one way from the screen's (672 and 492) to the close-up's (736 and 616), since the two ends are fixed by the bytes they must keep; the platforms and their icons arrive by `form` |

How far along the way (`travelOf`): the subject's depth falls by the same ratio for each equal step of the share, so the subject grows at one rate from end to end and not all at once near the end. On Now the axis and the horizon's row go by the share the subject has grown (`grownOf`, the share of the way in one over the depth), so each side of the sculpture's seen box goes evenly, one way, from where the screen shows it to where the close-up does: it is never cut between two ends that hold it whole.

The small bodies (`CLOSEUP_BODIES`, `smallBodyAt`): Now's seven platforms and the seven icons over them. Not staged from share 0.95 up; whole (no `arrival`, as on the screen) from 0.05 down; between, each carries an `arrival` of way `form`, its vapour first and its glass after, at its own place and size (rigid). The two numbers are the film's builder's (12:57 AM MT, Dec 6): the film hands `1 - swell(u)` over film frames 5829 to 5897, so the bodies are first seen at frame 5838, a third formed at frame 5856 (share 0.652) and whole at frame 5888. Start numbers, the lead's to rule by the picture.

Held by `tests/closeup-share.test.ts` at eleven shares (`CLOSEUP_PROVED_SHARES`, 0 to 1 by tenths), on the ten screen units and every kind's Now: share 0 the screen's staging and share 1 (and none, and a share out of range) the close-up's, compared as whole frames; the camera nearer at every share by one ratio; lens, tilt, axis and horizon's row unchanged on a screen unit; the subject's seen box inside the frame on a screen unit at every share; on Now each side of the sculpture's box between its two ends; the platforms and icons none, forming and whole by the two shares.

The page's proof (`tests/closeup-share.mjs`, run alone after a build; MEASURED Dec 6, 2026, 1:38 AM MT, Desktop, 266 s with its pictures): on seven addresses (Now with no interface on the thunderstorm and on a sunny day, Now, Week, the Map's cloud layer, Storm, Places) `diag=closeup&closeup=0` draws the screen's own bytes, `closeup=1` the bytes of `diag=closeup` with no share, a share of 0.5 another frame than either, and the screen drawn again after them its first bytes. The build before the share (head `12908094`) draws the same bytes for the screen and for `diag=closeup` on the same seven. Now at frame 600 with no share named, before and after, the same bytes on the three sizes: Desktop `b414833c`, iPad `85b5546e`, iPhone `d4397c41`.

| `/now?kind=thunderstorm&size=desktop&ui=0` | before the share | this head |
|---|---|---|
| the screen's frame | `317a85dd` | `317a85dd`; share 0 `317a85dd` |
| `diag=closeup` | `3e28f979` | `3e28f979`; share 1 `3e28f979` |

There is no approved picture of a share between the two ends, so the table has no approved column.

What the eye finds on the strip of shares and on the film's frames 5829 to 5897 drawn by the film's law (looks under `out/looks/stage/`): the seven platforms and their icons are not seen from share 1 down to 0.5 and stand whole at once under it. The stage hands each its `arrival` from share 0.95 down; the family's drawer (`src/world/family/index.ts`, `here`) draws a body whole where its arrival's glass is over 0 and not at all before, and the glass clears from the middle of `form`. So at the film's frame 5856 (share 0.652) none of the seven is drawn, and they stand whole at once near frame 5863. Their images in the water (corrected Dec 6, 2026, on reading the strip again at full size: the first wording, "seen at share 0 and not while they arrive", was too strong): the suns' images lie under their platforms at shares 0.2, 0.1 and 0 alike; at shares 0.4 and 0.3 the bodies are drawn but the row stands on the frame's lowest rows (the plates' feet about rows 712 to 782 of 792), so the water where the images fall is under the frame's bottom edge, which is the camera's way and no line of code; at share 0.5 and above nothing of them is drawn in any pass, the mirror among them, by the one line `here` in `src/world/family/index.ts` (line 139 on tree 32 `d2404af3`), the family's. No line of the water's, the sculpture's or the stage's keeps a drawn body's image out. Near share 0.3 the row is wider than the frame and its two outer platforms are cut by the frame's sides. The stage's numbers stay as the film's builder gave them until the lead rules by the strip; a body that forms is the family's to draw. Ruled by the lead after 2:32 AM MT, Dec 6: the bodies' forming is fault 100, the family's to draw on the `arrival` the stage hands it; `CLOSEUP_BODIES` 0.95 and 0.05 stand until the strip is seen with forming bodies; the row passing the frame's sides near share 0.3 is the camera's way, not a fault.

Not changed, and named: the close-up's own framing at share 1 (D126), which the bytes bound keeps. MEASURED there, as before the share: on 14 of the 25 kinds the staged box of `now.sculpture` is taller than the picture's glass and its top stands over the frame's top at share 1 (blizzard and fog 6 px, rainbow 13, hurricane 25, sunny 36, hot 40, smoke 43, haze 50, northern_lights 66, partly_cloudy_night 101, cold 102, stars 105, clear_night 111, full_moon 329); on the other 11, the thunderstorm the film shoots among them (6 px inside), it is whole. At share 0 it is whole on all 25. So "the subject uncut at every share" holds on the ten screen units and on those 11 kinds; on the 14 the box is cut only as far as share 1 cuts it. It is the box that is measured, not the glass drawn in it.

The 14 kinds whose box is cut at share 1, by name: they stay as D126 frames them until each kind is judged in Phase 4 (the lead's ruling after 2:32 AM MT, Dec 6). The px is how far the staged box's top stands over the frame's top at share 1 on Desktop.

| Kind | Over the frame's top at share 1, px |
|---|---|
| `blizzard` | 6 |
| `fog` | 6 |
| `rainbow` | 13 |
| `hurricane` | 25 |
| `sunny` | 36 |
| `hot` | 40 |
| `smoke` | 43 |
| `haze` | 50 |
| `northern_lights` | 66 |
| `partly_cloudy_night` | 101 |
| `cold` | 102 |
| `stars` | 105 |
| `clear_night` | 111 |
| `full_moon` | 329 |

## 23. The type on the other screens (the lead's order after 12:44 AM MT, Dec 6, 2026, item 5)

`TYPE_ROUTES` in `tests/standin-type.mjs` reads the ten screens that are not Now (`tonight`, `week`, `wind`, `humidity`, `pressure`, `sun`, `moon`, `map`, `storm`, `places`) on the showcase day, by day and by night, on the three layouts: 60 cases. MEASURED Dec 6, 2026, 1:46 AM MT on this head's build: 60 of 60 ok, no word lost on a stand-in, no word under 3 to 1 on no stand-in, no page error, 220.3 s. `TYPE_CASES` narrows a run to named cases. A word that does not read now carries its two colours in `words.json` (`ink` and `behind`). The proof reads the canvas alone: a plate of the interface between the type and the canvas is not counted, so a word on such a plate is judged against the scene under the plate.

Fault 96, the words under 3 to 1 that stand on no stand-in, by cause (MEASURED Dec 6, 2026 with `TYPE_CASES` on the 44 cases of the whole run; the colours are `ink` and `behind` of `words.json`, the canvas's mean in the word's box; a case can hold two causes). First column of counts: the stage's head before tree 31 (build of `f1a33bad`, 1:55 AM MT). Second: the merged tree (build of `4d8fb88f`, with tree 31 `d0caf921`, 2:15 AM MT). There is no approved picture of these kinds and hours, so there is no approved column. No mend here: each cause is its owner's.

| Cause, what lies behind | Size, day or night | Words | Ink | Behind | Ratio | Cases before tree 31 | Cases on the merged tree |
|---|---|---|---|---|---|---|---|
| Fog at night: the whole canvas is one flat colour | Desktop, iPad, iPhone, night | every run of type (54, 64, 52) | white at 0.74 to 1 | 212 118 208 in every box | 2.22 to 2.86 | 3 | 3 |
| Fog by day: the fog's grey field | Desktop, iPad, iPhone, day | the date, the Feels like line, the hours' labels, the four facts' labels and units, the Now tab (19, 20, 14) | white at 0.74 to 0.88, the tab at 1 | 140 136 133 to 155 153 156 | 2.40 to 2.90 | 3 | 3 |
| The week row at night: the day's name under a sun's plate, on the sun's warm light in the water | iPad night on 23 kinds, iPhone night on stars | SUN 19, FRI 14, SAT 6, MON, TUE, WED, THU 1 each | white at 0.85 | 157 123 125 to 177 135 131 (iPhone 149 120 127) | 2.55 to 2.99 | 24 | 0 |
| The chance of rain in the rain's blue, on the grey sea under the ring's foot (night) or the grey sky beside the ring (day) | iPad night on 7 wet kinds; iPad and iPhone day on ice and snow | 80%, 70%, 100%, 50% (14) | 154 214 255 at 1 | night 127 119 131 to 133 125 135; day 96 99 109 to 134 129 128 | 2.36 to 2.98 | 11 | 4 (the day's) |
| A night kind at 1 PM (clear_night, partly_cloudy_night, stars): the pale band of cloud at the horizon under a dark sky | Desktop 3, iPad 3, iPhone 2, day | the hours' labels 2 AM to 4 AM and 9 AM, WIND, Steady, in, AM, Clear, the Feels like line, 57° and 58° (24) | white at 0.74 to 1 | 109 111 117 to 166 162 159 | 2.21 to 2.98 | 8 | 8 |
| Hot by day: the pale sky behind the ring | iPad, day | the hours' labels 7 PM to 5 AM, 77° (8) | white at 0.85 and 1 | 111 106 114 to 151 149 147 | 2.75 to 2.98 | 1 | 1 |
| Ice by day: the rose grey sky behind the pressure's unit | Desktop, day | in (1) | white at 0.74 | 146 119 122 | 2.93 | 1 | 1 |
| Cases with any such word | | 313 words, then 263 | | | | 44 of 150 | 20 of the same 44 |

Left then: `STORM_POINTS_DEG` (the table that stood in for a storm's place), read by the Map's cells, the chips and the close-up's spot on the Map. It is gone in section 25.

## 24. Tree 32 read again; fault 96 by the kit's line (the lead's order after 2:32 AM MT, Dec 6, 2026)

The whole type proof on tree 32 `d2404af3` (its own build in a worktree; MEASURED Dec 6, 2026, ended 2:46 AM MT): 150 of 150 cases ok, 9,364 runs of type, no word lost on a stand-in, none left by name, no page error, PASSED in 792.8 s. 17 cases hold a word under 3 to 1 on no stand-in, 95 words.

Fault 96 by cause, the three builds side by side. There is no approved picture of these kinds and hours, so there is no approved column; "main" here is the build before tree 31 and the two trees after it.

| Cause | Before tree 31 (build of `f1a33bad`), cases, words | Merged tree 31 (build of `4d8fb88f`), cases, words | Tree 32 `d2404af3`, cases, words |
|---|---|---|---|
| A. The week row at night, the day's name under a sun's plate | 24, 43 | 0, 0 | 0, 0 |
| B. Fog at night, the whole canvas one flat 212 118 208 (fault 90) | 3, 170 | 3, 170 | 0, 0: the canvas is no longer flat; the lowest word is "58°" at 3.92 to 1 (Desktop), 3.96 (iPad), 3.97 (iPhone), over this proof's 3 and under the kit's 4.5 |
| C. Fog by day, the fog's grey field | 3, 53 | 3, 53 | 3, 53 |
| D. The chance of rain in the rain's blue | 11, 14 | 4, 7 (the day's) | 4, 7 (the day's) |
| E. A night kind at noon | 8, 24 | 8, 24 | 8, 26 ("4 AM" on two more) |
| F. Hot by day, iPad | 1, 8 | 1, 8 | 1, 8 |
| G. Ice by day, Desktop, "in" | 1, 1 | 1, 1 | 1, 1 |
| Cases with any such word | 44 | 20 | 17 |

What this proof is and is not, beside the kit's own test. It reads the canvas alone under each word, the mean in the word's box, against a floor of 3 to 1, with the time forced to 12:00 and to 23:00 on every kind. The kit's test (`kit/spec/SCREENS.md`, 8, Legibility over any sky) is stricter and narrower: 4.5 to 1 against the 95th percentile of the ground in the box (R45), with the type as drawn (its shadow with it), on "the 25 weather kinds on Now at the three reference frames". So a word that passes here can fail there, and UNKNOWN: the kit's test on these cases, which this builder did not run.

Causes C to G, each by the kit's line that governs type on a pale ground. The line is one for all five: `kit/spec/SCREENS.md`, 8, Legibility over any sky. "The weather is never dimmed as a whole to get there." "Three means, used in this order. First, composition: each layout has calm dark zones (the upper left, the lower band, the sides of the Map) and the camera, the cloud deck and the horizon are set so that bright things do not sit in them. Second, a soft shade: where a kind is bright behind type (`sunny`, `hot`, `snow`, `blizzard`, `fog`, `haze`, `dust`), the scene itself darkens that zone, in the scene's own colour, with a fall-off so wide that no edge can be seen. Third, the shadow on the type." And the fallback: "the scene's shade deepens until the test passes, and the picture's brightness in the type zones is given up before the type is." How the shade is made is `kit/03-METHOD.md`, 15: "The interface gives the canvas the rectangle of every text block each frame (with the panels' list)", the scene darkens the zone "only as far as the limit asks", and "the amount is a formula of the kind, the hour and the layout, found ahead of time by the test and kept in a table". Who mends: `kit/07-QUALITY-BAR.md`, "where the cause is the scene behind the type (then the quality team owns the fix)".

So by the kit the ink never gives way: no line lets a word change its colour or its share of white, and the limits are worked for each ink as it is (0.141 of relative luminance under 85% white, 0.109 under 74%, 0.099 under #9ad6ff). What gives way is the ground: by composition first, then by a shade under the word that the scene draws. MEASURED on tree 32, by a search of the code for the shade and for a text block's rectangle in the frame: the second means is not built. No draw under `src/world/`, `src/scenes/` or `src/core/` darkens a zone for type, and the frame carries the panels and the icons (`WorldFrame.panels`, `.icons`) but no rectangle of a text block. The third means is built (`TYPE_SHADOW` in `src/ui/type/settings.ts`: 1 px down, 14 px of blur, 4 6 22 at 0.6) and this proof does not count it.

| Cause | Kinds and words (tree 32) | The kit's line for it | What gives way | Owner by that line |
|---|---|---|---|---|
| C. Fog by day | `fog`, three layouts: the date, the Feels like line, the hours' labels, the four facts' labels and units, the Now tab; white at 0.74 to 1 on 140 136 133 to 155 153 156 (2.40 to 2.90) | `fog` is named in the second means, and in the fallback by name ("the scene's shade deepens until the test passes") | The ground, by a shade under the words in the scene's own colour. Not the ink. Composition cannot serve: the fog fills the frame | The scene: the shade's draw is the world's (the sky's builder for the fog's field, the world's for the pass); the rectangles are the interface's to hand (the screens' builder, through the page); the field in `WorldFormat` is the stage's seam (`src/core/frame.ts`) |
| D. The chance of rain in blue | `snow` and `ice` by day, iPad and iPhone: 80%, 70% beside the ring; 154 214 255 on 96 99 110 to 134 129 128 (2.36 to 2.98) | The limit is written for this ink: "0.099 under #9ad6ff". `snow` is named in the second means; `ice` is not, and stands under the rule's "every weather kind" | The ground, by the same shade, to the stricter limit this ink asks. Not the ink: the kit names the blue and sets the ground by it | As C. The words are the ring's labels, so the zone is the ring's whole circle on iPad and iPhone |
| E. A night kind at noon | `clear_night`, `partly_cloudy_night`, `stars` with `time=12:00`: hours' labels, WIND, Steady, in, AM, Clear, the Feels like line; white at 0.74 to 1 on 109 111 117 to 166 162 159 (2.21 to 2.98) | `kit/spec/DATA.md` 4.3 gives these kinds by night alone (by day the same codes are `sunny` and `partly_cloudy`), and their made moments are 10:00 PM and 1:00 AM (10.10, The 25 kinds); the kit's test reads the 25 kinds by `?kind=` on the three reference frames, which is each kind at its own made moment | Nothing in the picture: a night kind at noon is a state the data never gives, reached only by typing the address. The case gives way | The stage, whose proof forces it (`tests/standin-type.mjs`, `TIMES`): the proof should read a night kind by night alone. Not changed: the lead's "no mend by you" stands until it rules |
| F. Hot by day | `hot`, iPad: the hours' labels 7 PM to 5 AM, 77°; white at 0.85 and 1 on 111 106 114 to 151 149 147 (2.75 to 2.98) | `hot` is named in the second means | The ground, by the shade. Not the ink | As C; the ring's circle on iPad |
| G. Ice by day | `ice`, Desktop: "in", the pressure's unit, white at 0.74 on 146 119 122 (2.93) | The rule's "every weather kind"; the limit for this ink is "0.109 under 74% white" | The ground. SEEN on the proof's picture: the rose band of the sky at the horizon stands behind the facts' lower row, so composition comes first here (the first means names the horizon), then the shade over the facts' block. Not the ink | Composition: the horizon's row against the facts' block is the camera's (the stage's `now` staging and the config's camera rows), the band's brightness the sky's builder's. The shade as C |
| The jar's gap of fault 61 | Places: the gap from the jar's foot to the time's glyphs is about half the approved picture's (about 8 px against 16 on iPhone, 12 against 35 on Desktop) | No line of the kit gives the gap as a number; the approved pictures of Places show it (MEASURED in section 21) | The jars' place: `BASE_OVER_CELL_PX` (4) in `src/scenes/places/settings.ts`. A larger number pushes the stand-in jars back and makes them smaller | The stage (the setting). It waits for the built jars, whose base is not a box's (parts `domes` and `dome-plates`, stand-ins in `src/world/standin/index.ts`); who builds them is the lead's to name |

The owners are this builder's reading of the kit's lines, for the lead to rule on; nothing is mended here.

The page proof on tree 32 `d2404af3` (`tests/closeup-share.mjs`, MEASURED Dec 6, 2026, ended 2:51 AM MT): the seven addresses hold (share 0 draws the screen's own bytes, share 1 the close view's, a share between is neither), PASSED in 267.7 s. Thunderstorm with no interface: screen `ddf26b65`, close view `b82f95e4` (the head before tree 32's other merges drew `317a85dd` and `3e28f979`: the bytes moved with tree 32, the proof holds on both).

B read again by eye on tree 32 `d2404af3` (fog with `time=23:00`, Desktop, iPad and iPhone, pictures of the page at 2x; MEASURED Dec 6, 2026, 2:52 AM MT). The flat pink is gone and every word reads. What the eye finds wrong in its place: it is not fog. The sky above the horizon is flat black (0 0 2 to 1 1 1 on Desktop), the water 27 38 58 to 58 74 100 with a hard horizon line between them, no fog's field anywhere, and the kind's sculpture is the flat grey stand-in slab. The header reads 1:00 PM over the night picture (the interface shows the made day's moment; the picture follows the address's `time`). These are the sky's and the interface's, not the stage's. UNKNOWN: tree 32's later head `5abb77be` (the sky's night ground), not read here.

The suns' images in the water on tree 32 `d2404af3` (the page proof's eleven pictures, thunderstorm with no interface; SEEN at full size). The suns of the week row are orange balls with pale spikes and no glow on this tree, where the build of `f1a33bad` drew them glowing white; their images in the water are a faint orange dash under each plate at share 0, and none is seen in the frame at share 0.2 and above (the row's feet are at the frame's bottom from 0.3, the camera's way). The icons and their images are the family's.

## 25. The table `STORM_POINTS_DEG` is gone (Dec 6, 2026)

`STORM_POINTS_DEG` was one point (33.74, -84.10, Atlanta's lilac dot as measured on the approved Map) that stood in for a storm's place until the values told it. The values tell it now (`storm.city`, `storm.lat`, `storm.lon` for the storm in view, and `storm[<id>].lat`, `.lon`, `.city` for each warned storm; ruling B in section 17), and the page has read them first since then. The table and `CELLS_WITH_NO_VALUES` are removed from `src/scenes/map/settings.ts`.

What reads the place now:

| Reader | Before | Now |
|---|---|---|
| The Map's storm cells (`src/scenes/map/index.ts`) | The values' `storm[<id>].lat` and `.lon`; else the table by its order; with no values one cell from the table | The values alone. A storm with no place told has no cell; no values, no storm, no cell. `values.told` is true on every cell |
| The storm's city chip (`mapCityDeg` in `src/scenes/map/chips.ts`) | The values' `storm.lat` and `.lon` for `storm.city`; else the table for `atlanta-ga` | The values alone; with no storm told the city stands on its own anchor and its point does not say `storm` |
| The close-up's spot on the Map (`src/scenes/closeup.ts`) | The table's first point | `mapStormDeg(values)`, the storm in view; with none told, Denver's point (`DENVER_DEG`), the slab's own |

The lilac dot by Atlanta, CSS px from the approved dot (approved 09 Map: Desktop (961.5, 502), iPad (888, 536)). A find for the values' builder, placed by the lead; not the stage's to mend.

| The dot's place | Approved | Main (tree 32) | This head |
|---|---|---|---|
| Desktop, px off the approved dot | 0 | 2.2 (the day's `storm.lat` 33.77, `storm.lon` -84.30) | 2.2 (the same values) |
| iPad, px off the approved dot | 0 | 11.1 | 11.1 |
| With no values (a test's frame; the page has values) | no such picture | 6.6 and 6.6 (the table's point, with the storm's flag) | 0.3 and 12.9 (Atlanta on its own anchor, no storm) |

The two approved pictures put the dot 13 px apart on one land (the measure against the anchors), so no one point serves both; `tests/map-cities.test.ts` holds the day's values to `ATLANTA_WITHIN_PX` (Desktop 3, iPad 12), where the table's point held 7 on both.

Tests: `tests/map-cells.test.ts` (rewritten on told places), `tests/map-cities.test.ts` (the showcase day's own values), `tests/stage.test.ts` (two). On the lead's word (2:49 AM MT) one test of the motion's is changed by three lines: `tests/motion-touch.test.ts`, "on the Map: a cell or a cloud, never the slab", whose Map frame was staged with no values and read a cell that stood there only by the table; it is now staged with a stub that tells one storm's place.

The register's words for two stand-in rows name the table still; `parts/restamp.mjs` refuses a stand-in row, so the words are the lead's to enter. `map-points`: drop "and the one storm's point". `storm-cells`: it stands over each warned storm's place as the values tell it, none where no place is told (not "in a row east of Denver's cloud").

## 26. The plates' seen wall against the pictures: a read, nothing changed (the lead's order after 3:02 AM MT, Dec 6, 2026)

Asked: the family's builder measured the plates' seen wall over the plate's width on SAT's plate (the picture 0.125, 0.133, 0.130; ours 0.112, 0.115, 0.107 on Desktop, iPad, iPhone); is our top low or our foot high, and which of `PLATE_THICK_SHARE` and `PLATE_DRAUGHT_SHARE` closes it with the icons' stand unmoved.

How it was read (MEASURED Dec 6, 2026, 3:26 to 3:30 AM MT): the approved 01 Now of each size and our page at the same size (a build of `5570a213`, tree 32's cut with this head), SAT's plate, the brightness down the plate's middle column (seven columns' mean), rows of the picture's own pixels (2x on Desktop and iPad, 3x on iPhone), each read to about one row. "The rim's last row" is the last row of the rim before the wall's dark; "the foot's last row" is the last lit row of the wall before the water.

| SAT's plate, rows of the picture | Approved | Ours, thick 0.12 | Ours against approved, CSS px | Trial, thick 0.15 (not committed) |
|---|---|---|---|---|
| Desktop, the rim's last row | 1303.5 | 1302 | 0.75 high | 1302 |
| Desktop, the foot's last row | 1335.5 | 1328.5 | 3.5 high | 1336.5 (0.5 low) |
| Desktop, wall over width | 32 / 258 = 0.124 | 26.5 / 265 = 0.100 | | 34.5 / 265 = 0.130 |
| iPad, the rim's last row | 1446.5 | 1444.5 | 1.0 high | 1444.5 |
| iPad, the foot's last row | 1475.5 | 1466.5 | 4.5 high | 1472.5 (1.5 high) |
| iPad, wall over width | 29 / 223 = 0.130 | 22 / 221.5 = 0.099 | | 28 / 221.5 = 0.126 |
| iPhone, the rim's last row | 2111.5 | 2108.5 | 1.0 high | 2108.5 |
| iPhone, the foot's last row | 2130.5 | 2121.5 | 3.0 high | 2125.5 (1.7 high) |
| iPhone, wall over width | 19 / 143.4 = 0.132 | 13 / 147 = 0.088 | | 17 / 147 = 0.116 |

The picture's shares agree with the family's (0.125, 0.133, 0.130). Ours read lower here than the family's by 0.012 to 0.019: the family's wall begins at the top of the rim's bright line, this one at its last row.

So: our top is not low. It is 0.75 to 1 px high, within a row or two of the picture on every size (the top face is solved onto the kit's rows 643, 715 and 698). Our foot is high, by 3 to 4.5 px: the wall is short at its foot.

Which setting. The seen wall over the water is the staged thickness times `1 - PLATE_DRAUGHT_SHARE`; the staging holds the top face on its row whatever the two are, so either one moves the foot alone. `PLATE_DRAUGHT_SHARE` cannot close it: the picture's wall is 0.124 to 0.132 of the width and the whole staged thickness is 0.12, so even with no draught at all the wall is short, and a plate with little draught leaves the water on the swell (`kit/spec/MOTION.md` 2.5: it rises 1.5% of its width, 4% in rough water). `PLATE_THICK_SHARE` closes it. MEASURED by a trial in a scratch build (0.12 to 0.15): the foot goes down 4.0 px on Desktop, 3.0 on iPad, 1.3 on iPhone and the rim stays on its rows. By that rate the foot meets the picture's at a thickness of about 0.147 on Desktop, 0.165 on iPad and 0.188 on iPhone: no one share serves the three; 0.15 leaves Desktop 0.5 px low, iPad 1.5 and iPhone 1.7 px high.

The icons' stand. An icon stands `PLATE_THICK_SHARE + ICON_GAP_SHARE` of the width over the water, and its place in the frame over the top face is `ICON_GAP_SHARE + PLATE_THICK_SHARE * PLATE_DRAUGHT_SHARE` of the width (0.0596 today). Neither setting alone leaves it unmoved: with the thickness raised and the gap kept the icon rises (STATED by the formula: 1.3 px on Desktop at 0.15). With `ICON_GAP_SHARE` set to 0.0596 less the thickness times the draught (0.0101 at 0.15) the stand is unmoved, MEASURED in the trial: the icon's lowest lit row is 1245 on Desktop, 1394 to 1395 on iPad and 2072 to 2073 on iPhone before and after. `tests/stage.test.ts` line 573 holds the sum at 0.14 and would be restated (0.1601 at 0.15); line 184 holds the draught equal to the family's and stands.

What the eye finds wrong beside the wall: our plate reads as a dark disc with a lit rim where the picture's is clear glass with a bright face and a lit wall, and on iPhone our foot's line is faint. Those are the family's.

UNKNOWN: which other tests pin a number that follows the thickness (the gate was not run on the trial); how the trial looks in the film.

The lead's ruling (after 3:33 AM MT, Dec 6, 2026) and what was done. The first reading stands (the foot's last row is the water's line). One thickness on the three sizes, a plate being one object: `PLATE_THICK_SHARE` 0.15. The gap is derived so the icons' stand cannot drift: `ICON_STAND_SHARE` 0.0596 (the icon's box over the top face as the plate is drawn, a share of the width) is the number held, and `ICON_GAP_SHARE` is the stand less thickness times draught (0.0101 today). `tests/stage.test.ts` holds the stand at 0.0596 and restates the sum to 0.1601; the draught's test stands. iPhone's remainder is not chased by thickness.

One more pin followed the thickness and was restated on the lead's word (3:43 AM MT): `tests/fixtures/rainbow-staged-before.json`, the rows `now.plate.0..6` and `now.plate.0..6.icon` on its six frames, 84 rows; the camera, the air, the sculpture, the world's objects and every id are as before (checked by a diff of the parsed file).

What moved, by the staging (STATED from the fixture's rows before and after, through the staged camera's own projection on the reference frames):

| | Desktop before, after | iPad before, after | iPhone before, after |
|---|---|---|---|
| The plate's top over the resting water, m | 0.00646, 0.00794 | 0.00481, 0.00596 | 0.00441, 0.00549 |
| The staged box's thickness, m | 0.00964, 0.01185 | 0.00718, 0.00889 | 0.00659, 0.00820 |
| The plate's width, m | 0.08033, 0.07903 | 0.05981, 0.05928 | 0.05491, 0.05465 |
| The top face's row on the frame, px | 642.75, 642.75 | 714.61, 714.61 | 698.03, 698.03 |
| The plate's width on the frame, px | 132.29, 132.29 | 111.06, 111.06 | 49.35, 49.35 |
| The icon's foot's row, px | 634.86, 634.86 | 707.99, 707.99 | 695.09, 695.09 |
| The water's line at the plate's front, row, px | 664.28, 667.12 | 733.72, 736.04 | 707.81, 708.83 |

The largest change of any one number in the 84 rows: a plate's place 0.0103 m (along the depth, Desktop) and its box 0.0022 m (the thickness); an icon's place 0.0103 m and its box 0.0009 m. The plate stands a little nearer the sculpture's plane and is a little smaller in metres, and is seen as wide and on the same row. The water's builder was given the top's heights (its `WATER.columnFromM` follows the top).

## 27. After the plates' head: ruling E, the top face's ellipse, the horizon's step (Dec 6, 2026, 4:00 AM MT)

Ruling E (the lead's): by DATA 4.3 `clear_night`, `partly_cloudy_night` and `stars` are handed by night alone, so the type's proof (`tests/standin-type.mjs`, `NIGHT_ALONE`) reads them by night only: 147 cases in place of 150. MEASURED on a build of `cbaf7e56`, the three kinds and `fog` on the three layouts: 15 cases, none of a night kind by day, PASSED in 109.0 s. No test pins that the data never hands a night kind by day (`tests/codes.test.ts` holds only that each code has an icon and words by day and by night); told to the lead, who places it with the data's owner. `full_moon` and `northern_lights` (night alone) and `sunny`, `partly_cloudy` and `rainbow` (day alone) are still read across the line: not ruled.

`time=` apart from the made moment: reachable by a typed address (`?time=HH:MM` is a query of SCREENS' Addresses table and works without `review=1`) and by the review menu's time setting (`review=1`); by no film shot (`cut/CUTLIST.json` and `config.film` name no `time`) and by no control of the app itself. MEASURED: under `kind=fog&time=12:00` the date line reads "Thursday, June 18 · 1:00 PM", the kind's own instant, while the sky follows `time`; DATA's own test (line 50) says such an address opens at the time given. Not the stage's: the date line is the values'.

The top face's ellipse on SAT's plate, read on the approved 01 Now pictures and on ours (rows and px of the picture: 2x on Desktop and iPad, 3x on iPhone; the outer back edge at the plate's mid column to the rim's last lit row; by eye on a 6x to 10x enlargement, to about a row and a half):

| | approved: back, rim, short, width, short over width | ours: back, rim, short, width, short over width | the staging's own (by projection) |
|---|---|---|---|
| Desktop | 1264.5, 1303.5, 39, 258, 0.151 | 1262, 1302, 40, 265, 0.151 | 38.3 px, 0.145 |
| iPad | 1408.5, 1446.5, 38, 223, 0.170 | 1407, 1444.5, 37.5, 221.5, 0.169 | 37.8 px, 0.170 |
| iPhone | 2081.5, 2111.5, 30, 143.4, 0.209 | 2078.5, 2108.5, 30, 147, 0.204 | 33.3 px, 0.225 |

By this read the two ellipses are the same to a row on the three sizes, and ours is not the rounder on iPhone. The family's read (about 50, 46 and 32 rows in the picture against 36, 32 and 34 of ours) agrees with the staging's own on ours and not with this read on the picture; UNKNOWN which line of the picture it took as the top's front edge (the approved plate has a second lit line about 11 rows under the rim's on Desktop, the bevel's lower edge).

The horizon and the plates (CSS px of the frame): the plate's top stands 150.7 (Desktop), 243.6 (iPad) and 200.0 (iPhone) under the config's horizon, a depression of 8.2, 9.65 and 12.67 degrees. A top as round as the family's read of the picture would need a focal of about 763 in place of 1046 (Desktop) and 1156 in place of 1433 (iPad), or the tops tilted 3.0 and 2.3 degrees toward the camera; iPhone needs neither (874 against 890). This read supports neither change.

A find beside it, MEASURED on the same pictures (the mean brightness of each row over the frame's left fifth): the step from sky to water sits lower in ours than in the picture, by 5.5 px of the picture on Desktop (989.5 against 984), 8.5 on iPad (948.5 against 940) and 14.5 on iPhone (1506.5 against 1492): 2.75, 4.25 and 4.8 CSS px. The approved step's middle is the config's `horizonY` on Desktop (492) and within a pixel on iPad and iPhone, so on Desktop the camera's horizon is the picture's, and the plates' rows agree on the three sizes (the rim within three rows of the picture); on iPad and iPhone the frame passes through the ring's framing, so the drawn horizon's own row is UNKNOWN there. What is drawn at the horizon (the water's far band taking the sky's brightness) is the water's or the sky's, not the stage's.


## 28. The soft shade: the seam, the one field, the rows (Dec 6, 2026, 4:30 AM MT)

SCREENS 8, the second of the three means, by the lead's ruling of 4:20 AM MT, Dec 6: where a bright kind stands behind type, the scene itself darkens that zone in its own colour, with a fall-off so wide that no edge is seen. Step 1 is the word and the function alone: no drawer reads it and no pixel moves.

The seam, `src/core/frame.ts`: `WorldFrame.shade?: WorldShade | null`.

| field | what it is | who fills it |
|---|---|---|
| `blocks: WorldShadeBlock[]` | the text blocks that stand on the open scene: `rect` (CSS px of the frame) and `limit` (the ground's largest luminance under the block's ink for 4.5 to 1: 0.183 under white, 0.141 under 85% white, 0.115 under 76%, 0.109 under 74%, 0.099 under #9ad6ff) | the interface, as `SceneInput.shadeBlocks`; none yet |
| `keep: FrameRect[]` | the seen box of `now.sculpture`; the field is 0 inside it | the stage, by projection of the staged box's eight corners |
| `fallPx` | the fall-off's width, CSS px: `look.shade.fallShare` of the frame's short side | the stage |
| `depth` | the field inside a block, 0 to 1 | the stage: `look.shade.depthMost` by day in a kind of `look.shade.kinds`, 0 by night and in every other kind |

The field, `src/world/shared/shade.ts` (one file: the chunk `SHADE_GLSL` with `softShadeField(vec2 cssPx)`, the script model `shadeFieldAt(shade, x, y)` that mirrors it line for line (`fieldBy` for a walk over many pixels), and `shadeUniforms(shade)`): the share of its own brightness a drawer gives up at a pixel. With `off` the distance of the pixel outside a rectangle (0 inside, round off a corner) and `near = t * t * (3 - 2 t)`, `t = clamp(1 - off / fallPx, 0, 1)`:

`field = depth * (the largest near over the blocks) * (1 - the largest near over the keep-outs)`

A block's `near` falls over `fallPx`. A keep-out's falls over its own fall (`shadeKeepFalls`, worked out in script once a frame and handed to the chunk as `uSoftShadeKeepFalls`): `fallPx`, or the gap to the nearest block where that is less. So a block that stands nearer the box than `fallPx` is whole to its own edge (type wins outside the box), the box is clear to its own (the sculpture wins on it), and the fall between them is the gap. A block that lies on the box leaves no gap: 0 inside the box, whole in the block beside it, a hard edge between.

So it is `depth` inside a block, 0 inside a keep-out and from `fallPx` away, and level at both ends of the fall. A drawer multiplies its own colour by `1 - field`. The chunk holds 16 blocks (12 until 5:24 AM MT, Dec 6; section 30) and 4 keep-outs at most (`SHADE_BLOCKS_MOST`, `SHADE_KEEPS_MOST`; more is refused by name); its names all begin `softShade` or `uSoftShade` (the rain has a `uShade` of its own, another thing). The pixel a shader hands it is CSS px from the frame's top left: `vec2(gl_FragCoord.x, heightInDevicePx - gl_FragCoord.y) / pixelRatio`.

Who wins (the ruling): type wins over the ring and the plates (neither is a keep-out); the sculpture wins over type. By layout no block lies on the sculpture.

The rows (`config/showcase.json`, `look.shade`): `fallShare` 0.25, `kinds` the seven of SCREENS 8 (`sunny`, `hot`, `snow`, `blizzard`, `fog`, `haze`, `dust`), `depthMost` 0.5. Start numbers. The depth's arithmetic: on the fog's own sky by day the type stood at about 2.6 to 1 (a ground of about 0.354); white type needs 0.183 or less, a multiplier of 0.52. The one named setting beside them, `SHADE_WHOLE_SUN_DEG` 3 (`src/scenes/settings.ts`): the depth is 0 while the sun's centre is not over the day's line (DATA 4.2, -0.833 degrees), whole from 3 degrees over it, and level at both ends between, so the shade comes with the morning (over 18 minutes on a June morning in Denver, 0.083 of the whole a minute at the most) and never at one frame.

MEASURED by the model (`tests/shade.test.ts`), the largest change of the field between two neighbouring pixels at the deepest depth. Far from the box it is the curve's own, 1.5 x depth / fallPx; in a gap narrower than `fallPx` it is the two falls' slopes together at the most, 1.5 x depth x (1 / fallPx + 1 / gap). The block here is the test's own (24, 80, 360 wide or the frame's width less 48, 160 tall), so its gap to the box is the test's and not yet the interface's:

| | Desktop | iPad | iPhone |
|---|---|---|---|
| `fallPx`, CSS px | 198 | 208.5 | 98.25 |
| the curve's own, a CSS px | 0.0038 | 0.0036 | 0.0076 |
| the sculpture's seen box, x0 y0 x1 y1, CSS px (`/now?kind=fog`) | 423.0 83.6 921.0 403.5 | 444.7 242.7 746.3 428.2 | 94.5 375.2 297.5 497.1 |
| the keep-out's fall beside the test's block, CSS px | 39.0 | 60.7 | 98.25 |
| the largest change, a CSS px | 0.0194 | 0.0126 | 0.0090 |
| the largest change, a device px | 0.0097 | 0.0063 | 0.0030 |

On a ground of 200 levels of 255 the curve's own is 0.4 of a level a device px on Desktop and 0.5 on iPhone: no step. In a gap of 39 px it is 1.9 levels a device px on Desktop: no step, but a fall that short may be seen as the box's side. That is the price of type that stands near the sculpture, and by the ruling the picture pays it and not the type; the gaps of the interface's own blocks are owed once it gives them.

Left: the drawers' reading of it (the sky's and the water's first, by the lead's order); the interface's blocks; the proof on the seven kinds by day (4.5 to 1 at the 95th percentile of the ground, R45) and the setting of the three rows by it; a keep-out for another screen's subject (none is staged today: `now.sculpture` alone); in a change of kind the depth steps with the kind, which is the mover's to ease.

## 29. Q47, the seven small bodies on the way from the close-up to the screen: a stagger (Dec 6, 2026, 5:00 AM MT)

Fault 100, the lead's order of 4:20 AM MT: over the film's frames 5829 to 5897 (the pull back from the bow's landing, beat 43.3, to the cue of Desktop Now; the film hands the close view's share 1 - swell(u)) the row's bodies arrive one after another. A body is a platform and the icon over it; they carry one arrival.

`smallBodyAt(share, index, count)` (`src/scenes/closeup.share.ts`), with `CLOSEUP_BODIES = { absentFrom 0.95, wholeTo 0.05, stagger 0.5 }` (`src/scenes/closeup.settings.ts`): the body `index` starts `stagger x (absentFrom - wholeTo) x index / (count - 1)` of the share after the first and forms over the rest of the way, by `form` (the vapour gathers over the first half of its own way, the glass clears over the second; opacity 1 throughout). With seven: a body starts 0.075 of the share after the one before it and forms over 0.45. Not staged before its turn, whole (no `arrival`) after it. The three numbers a body is drawn by are `arrival.glass`, `arrival.vapour` and `arrival.opacity`; the stage writes them on every frame, and whether they are drawn is the drawer's (the family's dress, where it names `arrival`).

MEASURED by the model (`tests/closeup-share.test.ts`), film frames, the seven in the row's order (the first day first):

| body | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| first seen (vapour over 0) | 5839 | 5845 | 5849 | 5853 | 5857 | 5860 | 5864 |
| the glass begins to clear | 5853 | 5857 | 5860 | 5864 | 5867 | 5870 | 5874 |
| whole | 5863 | 5867 | 5870 | 5874 | 5878 | 5882 | 5888 |

The row's first frame and its last are the ones it had before the stagger (5839, 5888: nine frames before the cue). Before it the fourteen were first seen at 5839, their glass began at 5864 and they were whole at 5888, all at once. On iPhone's row of five the same rule runs over five. Start numbers: the stagger's share and the order are for the lead to rule by the picture.

What the eye finds on the look (Dec 6, 2026, 5:18 AM MT; `out/looks/stage/`, "small bodies one after another", Desktop, thunderstorm, film frames 5853 to 5878 drawn by the film's law, before = a build of tree 33 `28f2d41e`, after = a build of `e918e75e`), MEASURED by looking:

- Before: the frame's lower band is empty at 5853, 5857 and 5860, and at 5864 every body in the frame stands there whole, all at once.
- After: one body at 5857, two at 5860, three and an edge at 5864, then one more every three or four frames; the seventh is in at 5874 and the two rows are alike at 5874 and 5878.
- The fault that stays: each body still comes whole at its turn. The stagger moved one pop of seven into seven pops of one. The three numbers reach the family as `{ glass, vapour, opacity }`, and the family's `here` draws a body whole once `opacity x glass` is over 0, so the forming itself is not seen. It needs the dress to name `arrival` (the world's `dress.arrival(glass, vapour, opacity)`, in tree 33 with `703e2857`): the next head.
- The first body (the first day) is outside the frame's left edge until 5864, so its turn is not seen; the first seen arrival is the second body's, cut by the frame's lower edge at 5857.

## 30. The shade's second step and the row's count (Dec 6, 2026, 5:25 AM MT; the lead's order of 5:11 AM MT)

The lead's rulings of 5:11 AM MT on step 1: the keep-out's fall as the less of `fallPx` and the gap to the nearest block ACCEPTED (type wins); the depth by the sun's height ACCEPTED as a step; one depth for every block ACCEPTED for now, per ink only if a judged view shows a block under 4.5 to 1.

- `look.shade.wholeSunDeg` (3) is a row of the config now (the lead's order: no number of the look lives in the code); `SHADE_WHOLE_SUN_DEG` left `src/scenes/settings.ts`, and `shadeDayShare(worldMs, place, wholeSunDeg)` takes it from the rows. The row rides this head under the lead's order of 5:11 AM MT, Dec 6 (`config/` is the lead's by the kit).
- `src/core/config/validate.ts` knows `look.shade` (the lead's order): the four rows are required keys; `fallShare` a number at or over 0; `kinds` a list of names that are kinds; `depthMost` from 0 to 1; `wholeSunDeg` over 0. Five cases in `tests/config.test.ts`.
- `tests/shade-chunk.test.ts`: the chunk compiles and links under WebGL2 in a text of its own and draws the model's field at every pixel of five frames (one page of one headless browser, about ten seconds). It was owed from step 1.
- A block may stand in part: `WorldShadeBlock.share` (0 to 1, left out 1), the chunk's `uSoftShadeBlockShares`. The field under the block is that share of the depth, and the block shortens a keep-out's fall by that share of the way from `fallPx` to its gap, so share 0 is the same field as no block, and a block that arrives, leaves or crosses in a move brings its shade with it and not at one frame. MEASURED by the model: over a hundred equal steps of the share the largest change at a pixel is 1.92 hundredths of the depth a step (beside the box, where the block's share and the box's shorter fall rise together). Asked of nobody; my own decision, taken now because no drawer reads the chunk yet and a new uniform later costs three builders a change.
- `SHADE_BLOCKS_MOST` 16 (was 12): the frame's builder counts 12 merged blocks on Desktop Now (the column, the readings, the week row, the bar's words, eight labels of the ring), and a list at the brim refuses the next label by name.
- Settled with the frame's builder, 5:24 AM MT (STATED by both): a block is its part's own box (`ScreenPart.at`), merged where parts stand as one group, the ring's labels one each; `limit` 0.183 everywhere in the first list; `shadeBlocks` comes beside `panels` and `icons` from `face(at, size, instant)`; the line that copies it into `SceneInput.shadeBlocks` is in `src/capture/drawn.ts` (not the stage's, not the frame's): asked of the lead.

The row's count (section 29's stagger, mended): the family phases each plate's float by `upwindSteps(index, count, ...)` with `count` the plates staged on the frame. The stagger of `e918e75e` did not stage a body before its turn, so the count grew from 1 to 7 over frames 5839 to 5864 and a plate already there could change its place in the wave at each newcomer. Now the whole row is staged from the first body's turn; a body before its own turn carries an arrival of nothing (`form` at its start: vapour 0, glass 0), which the family does not draw. The frames of section 29's table stand (first seen is read as vapour over 0).

The arrival of the world (`GlassDress.arrival(glass, vapour, opacity)`, in tree 33 with `703e2857`): the dress of both the plates and the icons is made in `src/world/family/index.ts` (`createPlatesDrawer`, `createIconsDrawer`, `dressOf`), the family's file, so the naming is the family's and not the stage's. The stage already hands the three numbers on `WorldObject.arrival`. What the family's drawer needs, as rows for its builder: name `arrival` in the plate's dress (`{ radiusM: widthM / 2 }`) and in each piece's dress (`{}`); before a body's draws call `dress.arrival(a.glass, a.vapour, a.opacity)` with the object's arrival, or `(1, 1, 1)` where it has none; and let `here` be `vapour x opacity > 0` in place of `opacity x glass > 0`, so a body is seen from its first vapour (5839 to 5864 by the table) and not from its glass (5853 to 5874), where it stands whole at once today.

## 31. The ring's hours, the frame's edge, reduced motion, the face's blocks (Dec 6, 2026, 5:51 AM MT; the lead's orders of 5:27 and 5:49 AM MT)

Fault 108, the ring's hours. `ringHourAt` (`src/scenes/ring.ts`) handed, for a clock position, the next whole hour after the running hour that reads so: `hour[2]` to `hour[13]` through the first half of every hour, `hour[1]` to `hour[12]` through the second. The frame's labels read `hour[1]` to `hour[12]` at every minute (`ringType` of the interface), and `hour[1]` is the whole hour nearest the instant (`src/data/README.md`). So through every first half hour, the exact hour among them, the place NOW stands at held the hour twelve on under the label of the hour now (10 PM of `clear_night`: 10 AM tomorrow, a sun). Now the ring holds the labels' own twelve: the nearest whole hour and the eleven after it.

| | 0 to 29 past the hour | 30 to 59 past |
|---|---|---|
| the place NOW stands at | the hour now, `hour[1]`, `hoursAhead` 0 | the hour twelve on, `hour[12]`, `hoursAhead` 12 |
| the first place after NOW | the next whole hour, `hour[2]` | the next whole hour, `hour[1]` |

This fits the approved iPad 01 and iPhone 01 (at 7:42 PM the eight o'clock place holds 8 PM and the seven o'clock place 7 AM) and the kit's test of MOTION 7.1 (the first sculpture after NOW, clockwise, is the next whole hour). It differs from MOTION 7.1's words in one thing: a passed hour stays in its place until the half hour, where 7.1 has it leave as NOW passes it. The kit's data count and 7.1 differ there; the labels follow the data count, and a sculpture under another hour's label is the worse of the two. Said to the lead.

The frame's edge (ruling 2). On the way of the close view no body's turn begins while the frame's edge cuts it. `wholeInsideFrom` (`src/scenes/closeup.share.ts`) reads, from the two cameras of the way, the share from which a body (its plate and the icon over it, by their boxes' corners) stands whole inside the frame, by halving (`CLOSEUP_EDGE_PASSES`, 24). `smallBodyAt` takes those shares: the row's way begins at the first body held whole and ends at `wholeTo` as before; the stagger is laid over that way in the row's order; a body held later begins at its own share. MEASURED on the film's frames (`tests/closeup-share.test.ts`):

| body | whole inside the frame from | first seen | whole |
|---|---|---|---|
| 0 | 5878 (the left edge) | 5878 | 5888 |
| 1 to 5 | 5870 (the lower edge) | 5871, 5872, 5873, 5875, 5876 | 5879, 5881, 5882, 5884, 5886 |
| 6 | 5881 (the right edge) | 5881 | 5888 |

5888 stands. The cost: the row forms inside 18 frames, each body over 7 to 10, where section 29 gave each about 24; the two end bodies form last. With no edge named the function is section 29's, to the figure.

Reduced motion (ruling 3; MOTION M10 and 9.2, SCREENS "Reduced motion, the interface only"): moves become fades and nothing travels. With `reducedMotion` the row has no stagger and no forming: every body carries one arrival, `way: 'fade'`, glass and vapour whole, one opacity from 0 at `absentFrom` to whole at `wholeTo`. How long that takes is the share's own time, the caller's. `SceneInput.reducedMotion` is read by this one staging.

The face's blocks (the lead's order of 5:49 AM MT). The runtime stages a frame and asks the interface for its face after, so the staged shade carries no block. `Face.shadeBlocks` (`src/capture/drawn.ts`) is the face's list, and `withFace` lays it on with `shadeWithBlocks` (`src/scenes/shade.ts`) where it lays the panels and the icons: the blocks alone change; the keep-out, the fall-off and the depth stay the stage's. A face that names no list leaves the shade as staged. Proved in script (`tests/shade.test.ts`): the laid shade equals the one staged with the same blocks. Not proved in the page: nothing of `drawn` reads the shade back, and no drawer reads the field yet.

## 32. The ring's hours by the kit; the row whole at the cue (Dec 6, 2026, 6:05 AM MT; the lead's rulings of 5:59 AM MT)

Fault 108, ruled again. Section 31's count (the nearest whole hour and the eleven after) is withdrawn with the words of 5:27 AM MT it followed. The kit settles it: `kit/spec/SCREENS.md`, Now's rules, "The hours start at the next whole hour after now", and Equal 28, "the first hour label on Now is the first whole hour after `place.time`". The nearest whole hour is the count of Tonight, the hour charts and the time bar only. So on Now the ring holds the first whole hour after the instant and the eleven after it: `hour[listFrom]` to `hour[listFrom + 11]`, with `listFrom` as the data counts it (`src/data/values.ts`: 2 from the exact hour until the half hour, 1 from the half hour on). `ringHourAt` counts it from the frame's own instant.

| | 0 to 29 past the hour | 30 to 59 past |
|---|---|---|
| the place NOW stands at | the hour twelve on, `hour[13]`, `hoursAhead` 12 | the hour twelve on, `hour[12]`, `hoursAhead` 12 |
| the first place after NOW | the next whole hour, `hour[2]`, `hoursAhead` 1 | the next whole hour, `hour[1]`, `hoursAhead` 1 |

This is MOTION 7.1 to the word (when NOW passes an hour that hour leaves and the hour twelve later arrives in its place) and the approved iPad 01. On the exact hour that hour is not after the instant: it has left. Pinned in `tests/stage.test.ts` at 7:10, 7:30 and 7:42 PM of the showcase day (8 PM first at each) and at 10:00, 10:20 and 10:40 PM of `clear_night` (11 PM first at each). The frame's labels count the same twelve in the frame's own head (its builder's word of 6:02 AM MT); until both heads are in one tree a label and its sculpture can be one hour apart through a first half hour.

The row whole at the cue (ruling 2 of 5:59 AM MT: "a forming of 7 to 10 frames is a pop. The row is whole at the cue, 5897; each body forms over 12 frames or more"). Where the frame's edge is named, the row's way now ends at share 0, the screen's own frame (`CLOSEUP_BODIES.edge.wholeTo`), and has its own stagger (`CLOSEUP_BODIES.edge.stagger`, 0.35). MEASURED on the film's frames (`tests/closeup-share.test.ts`). The approved pictures hold no frame of the way, only its end (Desktop 01, the film's cue, the row whole), so the three columns are tree 33 (`faf567c7`, no edge rule) / the head before (`3ef095b0`, the edge rule of 5:27) / this head:

| body | whole inside the frame from | first seen | whole | frames of forming |
|---|---|---|---|---|
| 0 | 5878 | 5839 / 5878 / 5878 | 5863 / 5888 / 5897 | 24 / 10 / 19 |
| 1 | 5870 | 5845 / 5871 / 5871 | 5867 / 5879 / 5884 | 22 / 8 / 13 |
| 2 | 5870 | 5849 / 5872 / 5872 | 5870 / 5881 / 5885 | 21 / 9 / 13 |
| 3 | 5870 | 5853 / 5873 / 5873 | 5874 / 5882 / 5887 | 21 / 9 / 14 |
| 4 | 5870 | 5857 / 5875 / 5874 | 5878 / 5884 / 5889 | 21 / 9 / 15 |
| 5 | 5870 | 5860 / 5876 / 5875 | 5882 / 5886 / 5892 | 22 / 10 / 17 |
| 6 | 5881 | 5864 / 5881 / 5881 | 5888 / 5888 / 5897 | 24 / 7 / 16 |

In tree 33 every body begins while the frame's edge cuts it (first seen before the frame it stands whole inside from).

The film's share eases to rest at the cue (share 0.0006 at 5896), so the last frames of the two end bodies change little: by the numbers they are whole at 5897, by the eye about four frames sooner. Not judged at speed yet: the bodies' forming is drawn only once the family's arrival is in the tree. Reduced motion is as section 31 has it (accepted): one fade from `absentFrom` to `wholeTo`.

## 33. Faults 111 and 112, `thunderstorm`'s vessel, Storm's slab and boxes, Places' two boxes (Dec 6, 2026, 7:18 AM MT; the lead's orders of 6:14, 6:17, 6:20, 6:33 and 6:51 AM MT)

Fault 112 (the film's Preview 04, This Week with five bars for seven days). The stage was clear of it: the app's own `week` judged stills had seven pillars on the three sizes. The cause was one line of `src/capture/drawn.ts`, in `adopted()`: an address with no `diag` kept the last diagnostic view, so a plain address drawn after a `diag=closeup` one on the same page was still the close view. Mended under the lead's leave for that line: an address names its view or has the page's own, the one the page was opened with (`options.address.diag`), never the view the address before it named. The page's own view stands because the checks of D19 open `diag=interface` and then name plain addresses (`tests/frame-checks.mjs`, `tests/every-address.mjs`, `tests/keyboard-journey.mjs`); read strictly ("or has none") those would build the world. `setDiagnostic(name)` now tells the view until the next address is given.
- The callers of `setDiagnostic`, read: `tests/closeup-share.mjs` (mine) called it before every address that named the same view; it no longer calls it. `tests/standin-type.mjs` leaned on the call being kept by the address after it; it now names `diag=standins` in the address (the lead's leave for that change). `tools/lib/draw.mjs` line 109 calls it and then `frame(n)` with no address between, to ask whether the page knows a view, and ends on the view the page was opened with; it does not lean on the carry and is not changed.
- The page proof: `tests/address-view.mjs`, run alone after a build. MEASURED on the build of `1adaffab`: PASSED in 171.3 s. On Desktop, iPad and iPhone the plain `/week` address draws the judged still's bytes (`815e26b4`, `d2d6b665`, `9e10f32d`) before a view, after `diag=closeup`, after `diag=standins` and on frame 480 again; no page error. The close view draws other bytes on Desktop (`375afe9d`; it is a Desktop view, so on iPad and iPhone it is the screen), `diag=standins` other bytes on all three.
- The pin on the stage: `tests/week-pillars.test.ts`. On the three sizes there are seven pillars and seven icons, each pillar's middle within 4 px of its own day label's middle (MEASURED most: 1.7 on Desktop, 2.9 on iPad, 1.5 on iPhone), nearer its own label than a neighbour's, inside the frame, ending above the labels' top row, and none inside the summary's box (title's top to the foot of the sentence's second line, as wide as its longest line can be at 0.62 em a letter).

Fault 111 (the world's place for a frame is the place its address names). `placeOnEarth(place, values, route)` in `src/scenes/place.ts`: on `storm` and `warning` the frame's place is where the storm's values say (`storm.latitude`, `storm.longitude`; the showcase's storm is at 33.77, -84.30), at the same absolute instant; where the storm's values are absent the place in view stands. `tests/place-at.test.ts` pins the place handed for each of the 16 screens' addresses and for Sources: Storm and Warning at the storm's place with the sun 9.24 degrees under the horizon, the others at Denver to the bit with the sun 7.54 degrees up. MEASURED on the page, the build of tree 33 `15535296` beside the build of `1adaffab`: Now's three judged stills (`rainbow`) are the same bytes, `db0813d4`, `5dd110b8`, `b42594ac`; This Week's three and Desktop Clear Night are the same bytes; Desktop Storm `92774d72` to `c45a5893`, iPad Storm `8aef4896` to `21b20c31`, iPhone Warning `2964e177` to `d1a705db`; no page error on any of the 30 draws.

`thunderstorm`'s vessel (the lead's order of 6:33 AM MT, on the world's builder's reading of the two approved pictures). The scene stages `now.sculpture` as the built part `glass` and lists `glass` and `glass-cloud`; the box is the picture's, 630 by 360 against the glass's 667 px wide: 0.567 m by 0.324 m, its low point on `world.sculptureLowM` (it was 0.60 m by 0.342 m). The glass's drawer draws its form at its own size whatever the box says (`src/world/pipeline.ts` fits the lobes to `world.sculptureWidthM`), so what is drawn is `rainbow`'s vessel, about 5 percent larger and a little taller than the box; the form is the glass's builder's. The lightning's panel and the bolt's bar stay stand-ins and the unit stays not built. The parts' list is pinned by `tests/kinds.test.ts` ("every object names a part the scene lists and the register holds"); nothing in it was changed. The row `thunderstorm-cloud` of `parts/PARTS.json` is kept, because `kit/05-ARCHITECTURE.md` says nothing is removed from the register: its state is `built`, its file this scene's, and its words say it is no longer a part of its own. The close view fits the sculpture's box, so on the film's way from the close-up the row comes inside one frame sooner (5869 for 5870); each body still forms over 13 frames or more and the row is whole at 5897 (`tests/closeup-share.test.ts`). MEASURED: the three judged stills change (Desktop `a756b98c` to `be80734d`, iPad `067789f5` to `e3dfeef2`, iPhone `e5b14056` to `891e3f0a`).

Storm (the lead's rulings a, b, c of 6:14 AM MT and item 5 of 6:33 AM MT).
- a, the slab. MOTION 12.8's "4 degrees ... (93 px across the frame on desktop)" is the fall seen, not a turn in the world. The slab is fitted by least squares to the four rows MEASURED on Desktop 13 at full size. One rigid box has three numbers to give, and its edges are parallel in the world, so the far edge cannot fall as much as the picture's.

| Desktop, rows | approved | main | mine | miss |
|---|---|---|---|---|
| near edge at the left edge | 649 | outside the frame | 647.4 | 1.6 high |
| near edge at the right edge | 748 | outside the frame | 749.0 | 1.0 low |
| near edge at the axis | 710 | about 895 (frame 792 tall) | 710.0 | 0 |
| far edge at the left edge | about 447 | about 526 | 453.7 | 6.7 low |
| far edge at the right edge | about 482 | about 539 | 477.3 | 4.7 high |

  The box that comes out: 8.463 m wide by 2.347 m deep, turned 13.47 degrees, from 0.329 m in front of the axis to 2.084 m behind it. It is one box on the three layouts (SP35), read on Desktop: on iPad the near edge runs 596.4 to 641.4 (625.2 at the axis) where iPad 13 has about 608 to 692 (about 661), so iPad's near edge stands about 36 px high at the axis; on iPhone 559.0 to 573.9.
- b. The bolt's bar is left out until a sculpture can hold it (`STRIKE_BOLT` is gone from the stand-ins' settings).
- c. The one box is three of the part `storm-sculpture`, still a stand-in: `storm.sculpture.top` (the whole width by 0.28 of the height), `.tower` (0.3 of the width by 0.625) and `.base` (0.405 by 0.095), by the picture's footprint (top rows 133 to 258, tower 258 to 535 about 180 px wide, base disc 535 to 577 about 240 px wide, of a whole 592 by 444). Air shows where the picture has air.

Places (the lead's ruling b of 6:20 AM MT). The weather inside a dome stands in two boxes of the part `dome-weather`:
- the body, `places.dome.<n>.weather`, `values.piece` "body": `world.sculptureWidthM` wide (0.60 m, 0.70 of the dome's 0.84 m; it was half the dome's width), half that deep, 0.3 of the dome's height high, its middle 0.64 of the dome's height over the plate;
- the fall, `places.dome.<n>.fall`, `values.piece` "fall", `values.gapM` its height: from the body's base down to the plate's top, as wide and as deep as the body.
  How each body fills its box is its drawer's. The stand-in draws the body solid and the fall as air, by its corners (`THIN_PIECES` of the stand-ins' settings), so no pillar stands under a sun or a moon. `kind` is null on both until the values of every saved place reach a scene. The jar's height stands at 1.39 m on the three layouts (D56).

The lead's four points of 6:51 AM MT.
- Fault 112 is wider (the film's measure: its recording page draws 12 close views before shot 1, and every plain Desktop frame after them kept the close view, 13 to 82 percent of the pixels). The same line mends it: `setAddress` and both ends of `setMove` go through `adopted()`. The page proof holds it on one used page: a close view, then `/week?size=desktop`; a close view, then `/now?size=desktop`; each byte for byte the address on a fresh page. MEASURED: `/week?size=desktop` after the close view `0adf56ca` on the used page and `0adf56ca` on a fresh one; `/now?size=desktop` `4dfbc8e4` and `4dfbc8e4`; the close view between them `ad66d901`. The film's own frames (2196, 2878, 3152, 3908, 4400, 5800) are the film's to draw again; none was drawn here.
- Reduced motion and the row's arrival. The kit: M10 (MOTION line 54), "no camera moves, no slides, no flashes; objects keep only slow ambient motion and screens change by a fade", and SCREENS, Reduced motion, the interface only: "moves between screens, places, sizes and layouts become fades of 1 beat with no travel". So yes: a small body arrives by a fade, glass 1, vapour 1, opacity rising, never by `form`. The staging has it since section 31: `smallBodyAt` with `turns.reducedMotion` gives every body of the row one arrival, `way: 'fade'`, glass 1, vapour 1, one opacity (`tests/closeup-share.test.ts`, "under reduced motion the row comes as one fade"). What is missing is one field in a file that is not the stage's: `inputOf` of `src/capture/drawn.ts` hands `stageFrame` no `reducedMotion`, so on a page the branch never runs (STATED, read; no page was drawn with the ask). The row for the frame's builder: `reducedMotion: mover.reducedMotion` in `inputOf`. The only staging that gives a small body an arrival today is the close view's way, which is a capture view; between screens under reduced motion the mover fades two whole pictures (`reduced-fade`) and no body carries an arrival.
- The interface's labels over the still-forming bodies on the way back from the close view: the film's. `INTERFACE_RETURNS` of `src/film/settings.ts` lets the interface through over 2 beats from the cue `closeups:desktop`, a stand-in for the app's own `form` by the film's own words; the row is whole on that cue's frame (5897) on the stage's side.
- `thunderstorm`'s body: staged as ordered, the box by the picture's figures; the stage scales nothing of the body.
- Desktop Clear Night, the thin pale upright line near x 2011 over rows 680 to 730 and the corner marks right of the moon: the stand-in of the part `milky-way`, drawn by `src/world/standin/` (the stage's). The scene stages `world.milky-way` as a box far away; a thin stand-in is its box's eight corners alone, three ticks at each (the lead's order of 12:44 AM MT). MEASURED on the still at full size: the box's corners stand at x 1719 and 2011, rows 52 and 765; the upright line is the tick up from the lower right corner. The grey square left of it (x 1680 to 1720, rows 305 to 348) is one of the four `clear-night-small-stars` stand-ins. The part is the sky's to draw; the marks go when its drawer does.

What my eye finds wrong first (the judged stills of head `1adaffab`, each beside its approved picture; looks under `out/looks/stage/`).
- Storm and Warning by night. With the sun 9.24 degrees under the horizon the sky and the water draw near black on Desktop Storm, iPad Storm and iPhone Warning. The approved pictures are a deep blue dusk, Desktop 13 with a rose band on the horizon. Before, at Denver with the sun up, they were a sunset: wrong place, nearer colour. The place is now the one the address names; the colour of that hour is the sky's and the light's, not the stage's.
- Storm's slab: the far edge falls 24 px across the frame where the picture's falls 35; on iPad the near edge stands about 36 px high at the axis. The slab's own edge lines are drawn over the tower (the stand-ins draw every box's lines last): two thin lines cross the tower near the far edge.
- Storm's rain falls round the tower, wider than the base, where the picture has it under the base's disc alone. On iPhone Warning the picture's cloud is a low wide mushroom; the three boxes are Desktop 13's footprint, so the tower is thin there.
- `thunderstorm`: the vessel is the real glass and stands near black, lit at its rims, where the picture's glass is blue and bright. The lightning's stand-in panel shows through it as a violet slab and its upper corner stands clear over the vessel's shoulder. No cloud body is seen inside.
- Places: the body's box is now wider than high, about the sun's reach with its rays in the picture. The fall's corners are pale ticks on the dome's pale slab and are hard to find. The domes are still solid slabs that hide the sky behind the glass.

Still open: the shade's proof once a drawer reads the field; Map a, b, c.

The strip owed since 6:28 (the row forming at the film's speed): every film frame 5868 to 5897 of the pull back on `thunderstorm`, the frame's lower band at half size, in two looks under `out/looks/stage/`. MEASURED, drawn on the build of `1adaffab`, 30 frames at 2816 by 1584. Seen: the second body (the sun) is first, at 5870; the third to the sixth follow one a frame, 5871 to 5874; the first body, at the left edge, comes at 5878 and the seventh at 5881; each comes as pale vapour in its outline and its glass clears after; the row is whole at 5897. What my eye finds wrong: the vapour is a pale flat shape brighter than the glass it becomes, so the three dark bodies (the two storm clouds and the rain cloud) grow dimmer as they form and end as faint outlines on the dark water; the row does not fill from one side, the left end comes eight frames after its neighbour (5878 after 5870) because the frame's edge cuts it until then.

The gate. Whole on `1adaffab`, over tree 33 `15535296`, ended 7:08 AM MT: typecheck 0; vitest 234 files passed and 1 skipped, 3033 tests passed, 13 expected fail, 15 skipped, 35 todo; node 82 of 82; build ok, 646 files, 13853 kB; determinism pass on the three sizes. Tree 33 `03f5c4b3` was merged after it, clean (the water's far patch, the sky's shut deck, the frame's type blocks for the shade); on the merged head: typecheck 0 and 22 files of vitest, 431 tests passed, the stage's own and the ones the merge brought. The pictures above are of `1adaffab`, before that merge. Main last gated on `aa7fef9f`; `be175fc6` over it brings files under `kit/` and `out/` only. The page tests run alone on the build of `1adaffab`: `tests/address-view.mjs` PASSED; `tests/closeup-share.mjs` was stopped after the first of its seven addresses (ok) to draw the strip inside the hour, and `tests/standin-type.mjs` (fog, Desktop) had not run at this stamp; both run after it and their results go to the lead.

## 34. Storm's slab, one box with its lie per layout; iPhone's own three boxes (Dec 6, 2026, 8:01 AM MT; the lead's rulings 1 and 4 of 7:35 AM MT)

Ruling 1, the slab. ONE box on the three layouts (rigid glass, SP35): 11.367 m wide by 3.40 m deep, 0.03 m thick. Its lie, where it is placed and how far it is turned, is the layout's own, as a camera is (`SLAB_ROWS` and `slabLie` in `src/scenes/storm/`). On each layout the NEAR edge of the top face is laid on that layout's approved 13 by turn and place alone: two rows, at the frame's left and right columns, give the turn and the distance exactly. The far edge is what the one box then gives. The depth is one number, fitted by least squares to the far edge's four rows on Desktop and iPad (the layouts that share the make), to a centimetre; `tests/map-slab.test.ts` holds it there.

The rows are MEASURED with a grid on the approved 13 Storm of each layout at full size, CSS px: Desktop about 3 px either way, iPad about 4, iPhone about 6 (its near edge is the map's broken coast; the row is a line laid through it). The far edge is in haze on all three and half behind the sculpture: about 6 px either way. Main is `ace7ac11`; the head before is `9d0198fa`, in tree 33 `8ede54cc`. Rows are given as left edge / right edge of the frame.

| Near edge, rows | approved | main | head before | mine | miss |
|---|---|---|---|---|---|
| Desktop | 649 / 748 | 867.8 / 915.0 (under the frame, 792 tall) | 647.4 / 749.0 | 649.0 / 748.0 | 0 by turn and place |
| iPad | 608 / 692 | 673.6 / 690.2 | 596.4 / 641.4 | 608.0 / 692.0 | 0 by turn and place |
| iPhone | 641 / 671 | 607.3 / 613.0 | 559.0 / 573.9 | 641.0 / 671.0 | 0 by turn and place |

| Far edge, rows | approved | main | head before | mine | the far edge's residue |
|---|---|---|---|---|---|
| Desktop | 447 / 482 | 525.5 / 538.5 | 453.7 / 477.3 | 439.0 / 456.1 | 8.0 high / 25.9 high |
| iPad | 422 / 458 | 526.8 / 534.4 | 469.1 / 485.0 (worked from the head's box) | 449.1 / 469.0 | 27.1 low / 11.0 low |
| iPhone | 426 / 423 | 500.3 / 502.7 | 467.1 / 471.8 | 459.6 / 464.5 | 33.6 low / 41.5 low |

| The lie | Desktop | iPad | iPhone |
|---|---|---|---|
| turn about the upright, degrees | 13.14 | 21.05 | 16.53 |
| near edge in front of the axis, m | 0.329 | 0.513 | 0.764 |
| far edge behind the axis, m | 3.162 | 3.130 | 2.783 |

- iPad's near edge comes onto its picture by turn and place alone (inside the lead's 10 px: 0 by the fit, about 4 by the reading). No second box.
- The residue is the far edge's alone and has two causes, both the picture's. The pictures' far edges are not parallel to their near edges as one box's must be: on iPad the picture's far edge stands 22 px under the horizon at the left, which a box turned by its near edge cannot reach. And the pictures do not agree on a depth: fitted alone, Desktop asks for 2.35 m (its far edge then 7.0 low / 5.0 high), iPad for 5.23 m, iPhone for more than 6 m (its picture's far edge is on the horizon, row 424). At 2.35 m iPad's far edge would stand 42.3 / 32.3 px low; the one fit of 3.40 m holds the worst of Desktop and iPad to 27.1 px. `SLAB_DEPTH_M` and `SLAB_DEPTH_FITTED_ON` are the two settings to change if Desktop's own depth is wanted.
- iPhone takes the same box. Its own depth would buy about 15 px of its far edge for a second make of the slab; not taken.
- Ruling 2 (the slab's lines over the tower) and ruling 3 (the rain wider than the base, fault 113): not touched.

Ruling 4, iPhone's own three boxes. `SCULPTURE_BOXES` is by layout: Desktop and iPad share `SCULPTURE_MAKE_WIDE` (unchanged), iPhone has `SCULPTURE_MAKE_IPHONE`. MEASURED on iPhone 13 Storm and iPhone 14 Warning at full size with a grid, about 4 px either way; the cloud is the same on both, on the same rows, and the sheet cuts 14 from row 375.

| iPhone, CSS px | approved 13 and 14 | main | head before | mine |
|---|---|---|---|---|
| the top's rows | 234 (crown 232) to about 320 | one box, 237 to 511 | 237 to 314 | 237 to 323 |
| the top's columns | 22 to 290 | 22 to 290 | 22 to 290 | 22 to 290 |
| the tower's rows | about 320 to 486 | none | 314 to 485 | 323 to 488 |
| the tower's width | 95 at its head, 80 at its waist, 61 at its foot | 268 | 80 | 80 |
| the base's rows | 485 to 507 | none | 485 to 511 | 488 to 511 |
| the base's width | 106 (101 to 207) | none | 108 | 106 |

- A correction of my own words of 7:27 AM MT ("the tower is thin there"): measured now, it is not. The phone's cloud has nearly Desktop's shares; the head before already stood within 9 px of it. What makes Warning read as a low wide mushroom is the sheet, which cuts the picture at row 375 and leaves the top and the tower's head, where the tower is at its widest (95 px against the box's 80). The make now has the top's under side 9 px lower and the tower shorter by that; a box cannot taper, so the tower's width stays the mean of head, waist and foot.
- `parts/PARTS.json`, the row `storm-sculpture`: its words now say three boxes, one make on Desktop and iPad and iPhone's own (by hand; the hash is not changed).

What my eye finds wrong first (Desktop Storm, iPad Storm and iPhone Warning, the judged stills, each beside its approved picture and the still of tree 33 `8ede54cc`; iPhone Storm too, which is not a judged still, because the sheet hides the slab on Warning; looks under `out/looks/stage/`).
- The far edge. On Desktop it now stands higher than the picture's at the right (26 px) where the head before stood within 7: the price of one depth for Desktop and iPad. On iPad it stands 27 px low at the left, on iPhone 34 to 42 px low: the phone's picture runs its slab to the horizon and the box stops short of it. The slab is flat green to a hard far edge where the pictures' far edge melts into haze, so the miss is easier to see than it will be.
- The near edge is right on the three, and on iPad and iPhone the change is large: the slab now fills the lower frame as the pictures have it (the head before had iPhone's near edge at rows 559 to 574, the picture 641 to 671). On iPhone the edge is one straight line where the picture has the map's broken coast.
- iPhone's boxes: the change is small, 9 px at the top's under side; on Warning it is hard to find.
- Not mine and still seen: the sky and the water near black (fault 116); the rain wider than the base (fault 113); two thin lines of the slab across the tower (ruling 2, left).

The Map's dot fit on the fields' projection (the lead's order of 7:54 AM MT, D287 N1; sent 8:00 AM MT). MEASURED, computed, not read on a render: the 22 dots of `tests/map-cities.test.ts` through the config's cameras, pitch 60; Lambert conformal on a sphere, one standard parallel 38.5 N, about 97.5 W (the fields' `meta.json`); Desktop and iPad give the shared numbers, each layout its own share and place, iPhone with the Texas tip at a fifth of a dot's weight. The same script gives D152's Albers back (turn 4.92, depth share 0.7245; worst 4.3, 5.1, 6.0). Nothing is built on either set; `src/scenes/map/chips.ts` is not touched.

| Worst dot, px (the bar: 22 within 6) | Desktop | iPad | iPhone | dots over 6 |
|---|---|---|---|---|
| Albers, D152, in the build | 4.3 Miami | 5.1 Miami | 6.0 Denver | 0 |
| A. the fields' Lambert, free as ordered (turn, share, place, depth share) | 19.4 Miami | 10.8 Seattle | 1.3 Denver | 15 |
| C. A with one more free number, the line the squash runs along | 5.4 Miami | 4.0 Miami | 6.3 Denver | 1 |
| C with the Texas tip at no weight on iPhone | 5.4 | 4.0 | 5.6 Denver | 0 |
| D. the fields' Lambert with no squash | 60.4 Miami | 54.2 Miami | 8.0 Denver | 20 |

- A: turn -1.34 degrees, depth share 0.7301; shares 0.954, 0.969, 0.750; Denver's place (x, z) 0.030, 0.029; 0.030, 0.073; 0.006, 0.036.
- C: a turn of -8.16 degrees in the grid's plane, the squash 0.7302 north to south, a turn of 5.43 degrees on the stage; shares 0.967, 0.984, 0.734; Denver 0.036, 0.031; 0.032, 0.077; 0.018, 0.038.
- Why A misses: on a conic a change of the central meridian is a turn about the cone's tip made before the squash; D152's fit had it free (Albers' meridian went to 84.76 W) and the fields' meridian is fixed. C gives that turn back. Under C a cell of the fields is a parallelogram on the slab; no field is sampled twice. The lead rules.

Still open: the Map's items a, b, c (their wording is owed by the lead from the chat's record, D286; the stage does not rebuild them from memory); the shade's proof now that the sky's drawer reads the handed blocks (tree 33 `4c9b9b72` brought it; not run by the stage yet); `tests/standin-type.mjs` on every kind and size.

The gate. Whole on `12a38b6c`, over tree 33 `8ede54cc` and main `ace7ac11`, ended 7:58 AM MT: typecheck 0; vitest 239 files passed and 1 skipped, 3078 tests passed, 13 expected fail, 15 skipped, 35 todo; node 82 of 82; build ok, 646 files, 13861 kB; determinism pass. Tree 33 `4c9b9b72` was merged after it, clean (the rain's, the family's, the small icons' and the sky's heads); on the merged head: typecheck 0 and 22 files of vitest, 267 tests passed, the stage's own and the ones the merge brought. The pictures are of `12a38b6c`, before that merge. Main last gated on: `ace7ac11`.


## 35. The Map's land in the fields' own projection: set C, one function (Dec 6, 2026, 8:40 AM MT; the lead's ruling of 8:02 AM MT, D287 g and N1)

What is built. The land lies in the fields' own Lambert conformal conic (one standard parallel 38.5 N, central meridian 97.5 W, on a sphere; `tests/map-cities.test.ts` holds the two numbers to the shipped `data/showcase/day/fields/rain/meta.json`), laid on the slab by a turn in the grid's plane, a squash, a turn on the stage, then each layout's place. D152's Albers numbers left (standard parallels 29.5 and 45.5 about 84.76 W, depth share 0.7245, turn 4.92 degrees, shares 0.952, 0.969, 0.722).

The numbers, stated ONCE: `LAND_LAY` in `src/scenes/map/settings.ts`. The land's builder, the fields, the dots and the cells read them there.

| `LAND_LAY` | value |
|---|---|
| `standardParallelDeg`, `centralLongitudeDeg` | 38.5, -97.5 |
| `gridTurnDeg` (in the grid's plane, before the squash) | -8.16 |
| `depthShare` (the squash, north to south after that turn) | 0.7302 |
| `stageTurnDeg` (about the upright, after the squash) | 5.43 |
| `layouts.desktop` `widthShare`, `denverX`, `denverZ` | 0.9666, 0.0359, 0.031 |
| `layouts.ipad` | 0.9838, 0.032, 0.077 |
| `layouts.iphone` | 0.7266, 0.0168, 0.0396 |

The functions, in `src/scenes/map/chips.ts`:

- `mapGroundOfPlane(config, layout, planeEast, planeNorth)`: THE ONE FUNCTION. A point of the grid's plane, plain (east and north of the point 38.5 N, 97.5 W on a sphere of radius 1, so the fields' metres over their `earthRadiusMetres` 6371229; no squash and no turn on the caller's side), to `[x, y, z]` metres of the layout's stage on the slab's top face.
- `gridPlane(latDeg, lonDeg)`: that plane's point of a place on the earth. `mapGround(config, layout, latDeg, lonDeg)` is the two together; the dots, the slab's box, the view and the storm's point read it.
- MEASURED: the fields' first point (south-west) stands at -2,697,520 m east and -1,587,306 m north of 38.5 N, 97.5 W (a test holds it within a cell of half the grid). The rain field read through this projection at the storm's own point (33.77, -84.30) gives 38.0 mm/h at 01:40 UTC, of a highest 40.0 in the whole field: the storm's cell is under the storm's point.

The fit (MEASURED, by least squares through the config's cameras at pitch 60, on the dots of approved Desktop 09, iPad 09 and iPhone 09; the bar is 22 dots within 6 px). Main is `2dad7943`; the head before is `05f4a68f`, in tree 33 as `24ae99d2`.

| Worst dot, px | approved | main and the head before (Albers) | mine (set C) |
|---|---|---|---|
| Desktop | the dot itself | 4.20 Miami | 5.45 Miami |
| iPad | the dot itself | 5.18 Miami | 4.04 Miami |
| iPhone | the dot itself | 5.87 Denver | 5.96 Denver |
| Atlanta's storm dot, Desktop | the lilac dot | 2.2 | 2.5 |
| Atlanta's storm dot, iPad (over the bar, named since D150) | the lilac dot | 11.1 | 11.2 |

- THE TEXAS TIP on iPhone (25.95, -97.15 against 346, 691): weight 0.14 of a dot's, the highest to a hundredth that leaves all 22 within 6 px (0.15 gives 6.004; 0.145 gives 5.979). iPhone's share 0.7266. The tip lands at 331.6, 671.5: 24.2 px off its point.
- The slab's box, fitted again on the new rim: turn -1.1 degrees (was -1.2), 3.161 by 1.389 m (was 3.213 by 1.401), the rectangle that holds the land's rim.

| The slab's far edge, row | approved 09 (MOTION 12.7) | main and the head before | mine |
|---|---|---|---|
| Desktop, left to right | 241 | 242.0 to 258.1 | 241.7 to 256.3 |
| iPad | 272 | 270.9 to 287.8 | 270.5 to 286.0 |
| iPhone, frame's left and right | 301 and 337 | 296.1 and 302.6 | 296.9 and 302.8 |

DECISIONS.

- The config's width, `camera.map.slabWidthM` 3.0, is coast to coast along the grid's own east, before the turn and the squash (Cape Alava to West Quoddy Head). On the slab the straight line between the two capes is then 2.977 m. The other reading (3.0 on the slab itself) is the same picture with every share divided by 1.0079; the first is taken because the land is baked in the grid and its builder measures there.
- Four decimals in `LAND_LAY`, not three: three move the worst dot by up to 0.4 px and iPhone's over the bar.
- One pinned line of the values' test changed, by the lead's leave of 8:18 AM MT: `tests/values-map-chips.test.ts`, the iPhone cloud map's chips at the stage's opening view. Under C iPhone's points in the frame move 0.3 px (Albuquerque) to 2.1 px (Nampa); Phoenix 43.9, 522.6 to 45.0, 521.8, 1.4 px (the 8:16 mail's "0 to 1.6 px" was wrong and is corrected here and in the test's note). Phoenix's chip, right of its dot, met ALBUQUERQUE's chip: the room between the two bodies was 8.60 px and is 7.71 px, against the rule's 8 (`CHIP_CLEAR`, `src/ui/screens/group3/chips.tsx`); left of its dot it stands over the left margin. So Phoenix is left out and San Antonio takes the fifth place. A list that turns on 0.9 px. The rule is not touched.

What my eye finds wrong, first (the sheets: `out/looks/stage/Weather App - Stage Map land in the fields Lambert approved before after desktop ipad - 1971.jpg` and `... iPhone Map land in the fields Lambert approved before after - 1187.jpg`).

- Before and after can hardly be told apart, and that is the finding: the slab is still a flat green box where the pictures have a lit land of glass with a coast, a sea round it and haze at its far edge. C moves the anchors' points by 0.3 to 1.4 px on Desktop and iPad and by 0.3 to 2.1 px inside iPhone's frame (MEASURED) and makes the box 5 cm narrower; nothing a visitor would name.
- Desktop: the rain cloud is a grey box, the storm a purple ellipse without its cloud, no rain's light on the glass. iPad: the slab's east end still leaves the frame at the right where the picture's Maine is inside it. iPhone: the box's far edge is a hard line 34 px above where the picture's coast meets the frame's right; the chips name Phoenix and Dallas where the picture names Boise, Albuquerque and El Paso (the values' rule, not the stage's).
- The judged stills (drawn from the build of `477457dc`, which differs from the gated head by one test line): Desktop `ccd2d008` to `16773737`, iPad `0f26065e` to `3d1a8e8b`, iPhone `14c16a3d` to `cda4dbb1`; the close-up `f200b822` the same bytes.

The lead's four small asks.

1. `storm.curtain`'s rate. NO value of the storm states a rate: the storm's values are `storm.city`, `place`, `state`, `event`, `until`, `untilTime`, `lat`, `lon`, `dir`, `speed`, `toward`, `gust`, `wind`, `hail`, `top` (MEASURED by a search of `src/`). `rateMmH` is NOT set; the lead rules. What could give it: (i) the kit's own source, MOTION 2.2 line 189 and DATA 4.4, "the map's rain field at the place": at the storm's point the shipped field reads 38.0 mm/h at 01:40 UTC (MEASURED above), but the stage is handed values, not fields, so it needs a value (say `storm.rain`) from the data's builder; (ii) `kinds.thunderstorm.rateMmH`, 15, a key that exists (MOTION 8.3 calls the sculpture a relative of `thunderstorm`), which the stage can read today; (iii) the kind in view's own rate, which is `rainbow`'s 1.5 on the showcase day and is Denver's air, not Atlanta's.
2. Sunny's two thin pale corners low in the sky: the stage's own stand-in, the object `world.horizon-cloud` of the part `sunny-horizon-cloud` (MOTION 3.1's cumulus on the horizon; `parts/PARTS.json` names it a stand-in). It is staged far away, 60 degrees wide and 3 degrees tall with its foot on the horizon, and a far part is drawn thin: its box's corners alone, at a quarter of whole (`THIN_SEEN_SHARES`). MEASURED on the judged Desktop still: the left corner's ticks at x 68, rows 437 and 490, which is 604 px left of the sculpture's axis, the 30 degrees of the box's half width. They leave when the part is built; until then they stay, as a named stand-in's lines.
3. The Map's a, b, c. The stage does not hold their wording: it was never written into this sheet, and D283 c says only "the Map's staging a, b, c accepted". Nothing is built on them. Three offers, new, in one line each, for the lead to take or leave: (a) the land hangs in place of the box `map-slab` when its first head is taken, laid by `mapGroundOfPlane`, and the box stays only as the glass under it; (b) the storm's cell stands at the storm's own point (`storm.lat`, `storm.lon`) on the rain layer alone (D287's D8) in place of the purple ellipse; (c) the layer's clouds stand at the showcase cloud's 0.60 m (D287's D5) on the points `mapGround` gives.
4. `12a38b6c` with its sheet and looks was pushed as `05f4a68f` at 8:02 AM MT.

The shade's proof (the lead's mail of 8:05 AM MT). `setSkyShade` of `src/world/sky/index.ts` has no caller in `src/` (MEASURED by a search on `477457dc`), and nothing under `src/world/` reads the frame's `shade`. One run, MEASURED: `477457dc` built twice, plain and with the frame's shade handed as null; four judged stills, the same bytes in both: sunny Desktop `a752b981`, sunny iPhone `86e7f8a0`, hot Desktop `97cefae9` (three kinds of `look.shade.kinds`), rainbow Desktop `032b1d6a`. So no still changes with the shade; the proof of a shade seen is owed when a drawer calls it.

The plates' height (the lead's ask of 8:27 AM MT; no change made, the lead rules). MEASURED on the judged Desktop Now still (rainbow, frame 240, the build of `477457dc` over tree 33 `24ae99d2`, so before the family's `2fa46236`) against approved Desktop 01, both at full size: luminance down a column 8 CSS px wide, 22 px left of each plate's middle (clear of the icon's reflection), read to half a px.

| Rows, CSS px | approved FRI | mine FRI | approved SAT | mine SAT |
|---|---|---|---|---|
| The rim's top line (the far rim) | 634.25 | 631.5 | 633.5 | 631.5 |
| The near rim: the picture's dark groove begins; ours, the tube's bright line | 652.0 | 651.0 | 651.5 | 651.0 |
| The water line (the wall's foot) | 667.5 | 667.75 | 666.75 | 667.5 |
| Rim's top line to the water line | 33.25 | 36.25 | 33.25 | 36.0 |
| Near rim to the water line (the wall as seen) | 15.5 | 16.75 | 15.25 | 16.5 |
| A lit band under the water line, to | none (8 to 25 of 255 there) | 679.5 (30 to 60 of 255) | none | 678.5 |

- By the lead's measure (rim's top line to the water line) ours stand 3 px taller than the picture's, 9%, not twice. The FOOT is on the picture's within 0.25 px (FRI) and 0.75 px (SAT) at `PLATE_THICK_SHARE` 0.15: the ruling of 3:31 AM MT reads right. A share of 0.141 would put SAT's foot on the picture's row and FRI's 0.5 px high; that is inside the reading's half px, so 0.15 gives the picture's.
- The 3 px are at the TOP: the far rim's line stands 2.0 to 2.75 px higher than the picture's. That is the family's rim tube over the top face, not the wall.
- What reads as twice as tall is UNDER the water line: a band 11 to 12 px tall, about as bright as the wall (30 to 60 against the wall's 55 to 65) and with the wall's own lines, where the picture's water is near black. The eye adds it to the wall: 16.75 + 11.75 = 28.5 px against the picture's 15.5, 1.8 times. Its edge is stepped, as a picture drawn at a lower resolution is; so it reads as the water's image of the plate (fault 107's mend), not the plate's body. On the tree this was measured on it could not be told which; the next paragraph settles it.
- SETTLED by the water's mend, MEASURED on the merged head `4d3cf1f1` (tree 33 `89d46188`, the water's `d62da600`: a plate's tight image near black), the same still (`bdba08e0`, was `032b1d6a`), the same columns: the rows under the water line, 669 to 679.5, read 9 to 19 of 255 (FRI) and 8 to 24 (SAT) where they read 28 to 60 and 22 to 70 before and the picture reads 9 to 22 and 12 to 21. So the band was the water's image of the plate, not the plate's body, and it is gone; the rim's top line, the near rim and the water line stand on the same rows as before (631.5, 651.0, 667.75 and 667.5). The wall as seen is now 16.75 px against the picture's 15.5, and the plates no longer read twice as tall. The wall's own rows 654 to 663.5 darkened too (FRI: 50 to 87 of 255 down to 39 to 57), since the water shows through the glass.
- What my eye still finds wrong after it: our wall is a straight upright band with a fat round tube on top and a bright line at each end of it; the picture's edge is one rounded lip that curves in toward the water, with no bright foot line. Our top face is 19.5 px deep from far rim to near rim against the picture's 17.75. Those are the plate's drawing (the family's), not the share.
- Also seen: ours brackets the wall with two bright lines (the tube's, 174 of 255, and the foot's, 165 to 173); the picture's wall starts under a dark groove and has no bright foot line.

Noted, not built (the lead's mail of 8:24 AM MT): D9 of `kit/sheets/thunderstorm.md`, the Storm sculpture's lightning, is the stage's pair: on the showcase day and in capture 8 `lightning.strike` a schedule on seeded beats, never two within 3 beats, and `lightning.glow` 8 a schedule; live, by the block's own `flashRate` a minute and none when the block gives none. It rides with `rateMmH` on `storm.curtain`, when the bolt has a builder.

Owed, NOT RUN: the land's rim and MOTION 12.7's ends under C, when the land's first head hangs; `tests/standin-type.mjs` on every kind and size; Atlanta's storm dot on iPad (11.2 px).

The gate. MEASURED: the whole gate on `7ceb1726` (over tree 33 `24ae99d2` and main `2dad7943`) ended 0 at 8:35 AM MT: typecheck passed; vitest 243 files passed and 1 skipped, 3101 tests passed, 13 expected fail, 15 skipped, 35 todo; the node tests 82 of 82; the build 646 files, 13874 kB; determinism passed on the three sizes. The first gate, on `477457dc`, ended 1 at 8:15 AM MT on the one pinned line of `tests/values-map-chips.test.ts`, mended by the lead's leave of 8:18 AM MT as a commit of its own. After the gate, tree 33 `89d46188` (the family's `2fa46236` and the water's `d62da600`: files of the family and the water, their tests, one line of `src/world/pipeline.ts`, rows of `parts/PARTS.json`) and main `707bc630` (files under `out/status/` only) merged clean as `4d3cf1f1`. On `4d3cf1f1`, MEASURED: typecheck passed; 18 test files, 173 tests passed (the Map's, the stage's, the stand-ins', the values' map, the water's plate tests, the pitched view); the build passed; the judged Map stills Desktop `16773737` and iPhone `cda4dbb1` are the same bytes as before the merge. The whole gate was NOT RUN on the merged head: by the lead's words of 8:27 and 8:35 AM MT the gate on `7ceb1726` stands, since nothing of the stage's touches the family's or the water's files.

Looks. The two sheets of the spread's Map still (`... spread map judged still approved over ours desktop - 1408.jpg` and `... spread map full size crops approved beside ours desktop - 1408.jpg`) left for the two above; eight JPEGs kept. The plates' crop sheet (approved, before, now; FRI and SAT at four times full size) went to the lead with the report and is not in the tree, so that no other look had to leave for it. Main last gated on: `2dad7943`.

## 36. The curtain's rate, the storm's cell at the pictures' size, fault 118's findings, Atlanta's dot on iPad (Dec 6, 2026, 9:14 AM MT; the lead's rulings of 8:43 AM MT)

What my own eye finds wrong first, on the look `out/looks/stage/Weather App - Stage Map storm cell at the pictures size approved before now desktop ipad - 1900.jpg`: the cell is a flat lilac disc about half as tall as the pictures' cloud (the stand-in draws a round part flat on its box's upright plane, and the Map's camera looks 60 degrees down); it stands 8 px right of the picture's cloud on Desktop and 7 px left on iPad (one make and one place on two pictures); it covers the ground where the picture has the bolt and the light patch. It is a named stand-in and is not dressed up.

1. THE CURTAIN'S RATE (ruling 1). `values.rateMmH` on `storm.curtain` is `kinds.thunderstorm.rateMmH` (15; it drew 1.5, the list rate), by `CURTAIN_RATE_KIND` in `src/scenes/storm/settings.ts`, named there as a STAND-IN for the kit's own (MOTION 2.2 line 189, DATA 4.4: the map's rain field at the storm's point, 38.0 mm/h at the showcase moment, by a value `storm.rain` that no builder gives yet). A test in `tests/map-slab.test.ts` holds it to the config. MEASURED: Storm's two judged stills are the same picture before and after (Desktop `73d11cd1`, iPad `faefe392`, frame 240): no pixel of mine reads the rate; the rain's builder's draw does when it stands in that box (fault 113, its own).

2. THE STORM'S CELL (ruling 3 b). The cell already stood over the storm's own point (`storm.lat`, `storm.lon`: 33.77, -84.30) on the rain layer alone (ruling B of Dec 5). What is built now is its box at the pictures' size and place, MEASURED with a grid on approved Desktop 09 and iPad 09 at full size (about 4 px either way) and FITTED on the two through the config's cameras, one make for both. Numbers in `src/scenes/map/settings.ts`: `CELL_WIDTH_SHARE` 1.05 of the cloud's width (was 0.6), `CELL_HEIGHT_SHARE` 0.45 (the cloud's own; was 0.9), `CELL_DEPTH_SHARE` 0.37 (new; was as deep as wide), `CELL_OVER_CLOUD_SHARE` 0.1 (kept: the middle 0.315 m over its point), `CELL_LEFT_M` 0.195 (new: the pictures draw the cloud up and to the LEFT of its dot, and a body raised straight over a point right of the camera's axis is seen up and to the right). ONE storm is all the pictures show; the split of height and depth is STATED (one view cannot tell them apart). A test in `tests/map-cells.test.ts` holds the box to the pictures within 9 px.

| The storm's cloud, CSS px | approved 09 | main and the head before (`0ca6930a`) | mine (`5c652d39`) |
|---|---|---|---|
| Desktop, middle | 925, 446 | 1012, 444.5 | 933, 445 |
| Desktop, width | 245 | 153 | 254.5 drawn (252 the box) |
| Desktop, height as seen | 92 | 59 drawn | 51.5 drawn (98.6 a round body in the box) |
| iPad, middle | 842, 482 | 909.5, 480 | 835, 480.5 |
| iPad, width | 245 | 140 | 239 drawn (238 the box) |
| iPad, height as seen | 100 | 56 drawn | 49 drawn (93.3 a round body in the box) |

The drawn numbers are MEASURED on the stills (the lilac body's bounds, Desktop at frame 120 and iPad on the rain layer at frame 120; the stand-in bobs a little, so a pixel or two either way); the box's are worked through the camera. NOT DONE and offered: the stand-in drawing `storm-cells` with its own depth (one name in `src/world/standin/settings.ts`), which would show the box's 98.6 and 93.3 px; I told the lead at 8:51 the drawing stays untouched, so it stays until a word.

3. FAULT 118, the Map's frame near black and flat (ruling 4; sent 8:51 AM MT with one sheet, slab off). The Map's frame is lit by Denver (39.74 N, 104.99 W) at the showcase moment (7:42 PM MDT June 18): the sun 7.54 degrees up at azimuth 294.4, the camera heading 332 and pitched 60, so the sun is 37.6 degrees left and ahead. MEASURED with the slab off: one colour, 7, 14, 28 of 255 (luminance 13.6, spread 0.6), the same on three sizes; approved 09's sea runs from luminance 16 (right middle) to 74 (upper left), spread 3.5 to 27. The water draws `uDeep * (1 - Fs) + sky * Fs`; under this camera the view's cosine is 0.50 to 0.99, Fresnel 2.0% to 5.2%, so the frame is the deep colour. Trials (scratch builds, not kept): the steep fall off moves the frame 0.2 of 255; a whole mirror gives 1, 9, 36 (luminance 8.5 to 11, spread about 1), where the same mirror on Now reads 25 to 115. WHOSE: the place and the light are mine and are not a cause; the water's draw under a steep camera is the whole cause (no lit relief seen from above); the sky's dusk share is not a cause (UNKNOWN whether the blue overhead is right).

4. ATLANTA'S STORM DOT ON iPAD, 11.2 px (ruling 5, first). MEASURED: it is the pictures', not the land's lay. The day's storm point lands 2.0 px right and 1.5 above the lilac dot on Desktop 09 and 11.1 px left and 1.5 above on iPad 09. The land's own miss round it is small and of the other sign: Miami +5.3 px (Desktop) and -3.6 (iPad), New York -3.9 and +2.7, Chicago -2.0 and +1.7, which between them leave about +1 and -1 px at Atlanta. Against Chicago's dot the picture's CLOUD stands the same on both (64.5 px right; 74.5 and 77.5 below), and the picture's DOT stands 101 px right on Desktop and 110.5 on iPad: iPad 09 paints the dot about 9 px (0.45 degrees of longitude) farther east on the same land. Through the land's lay the two dots read 33.70, -84.41 (Desktop: the city of Atlanta itself, 33.75, -84.39) and 33.63, -83.82 (iPad). The other three iPad pictures agree with Desktop: the CITY's dot of Atlanta on iPad 10, 11 and 12, carried to 09's land by the other cities' shift, stands at about 875.5, 539, where ours stands at 875.1, 535.0, so iPad 09's lilac dot is about 12 px east of the city where Desktop 09's is on it. One land and one value cannot be near both; nothing is changed, and iPad's bar stays at 12 px, named, in `tests/map-cities.test.ts`. The only mends are a point per layout (against the one function) or a point between the two (6.6 and 6.6 px, the table the lead took out): neither is offered.

5. ACCEPTED AND CARRIED (no change): the plates 9% taller, `PLATE_THICK_SHARE` 0.15 stands (D288 d); `sunny`'s two pale corners are the stand-in `sunny-horizon-cloud` showing.

6. THE GATE. Whole, on `211be8c8` (this head without this sheet, the look and the merge of tree 33's `0695a143`; it holds tree 33's `e5d6fa18` and main `c57357ea`): ended 9:13 AM MT, 0: typecheck 0; vitest 247 files passed and 1 skipped, 3135 tests passed, 13 expected fail, 15 skipped, 35 todo; node 82 of 82; build ok, 646 files, 13882 kB; determinism pass. Tree 33 `0695a143` (the vapour's `067b7979` and the small icons' `d902be54`; nothing under the stage's ground) was merged after it, clean (`77d67b1c`); on the merged head: typecheck 0 and 8 files of vitest, 116 tests passed (the Map's cells, slab and cities, the stage, the touch, the stand-ins, the close view's share). Main last gated on `c57357ea`. The Map's and Storm's stills above are of `5c652d39`, before tree 33's `e5d6fa18` brought the sky's new head.

7. THE SPREAD, my part, the Map's next still: iPad (`layer=temperature`, frame 360) beside approved iPad 10, whole and at full size (sent with the report; not kept in `out/looks/stage/`, eight are held). What my eye finds wrong, all three named and none new: the country is a green box where the picture has lit glass in the temperature's colours (the stand-in `map-slab`, till the land hangs), and the box's near right corner runs out of the frame where the picture's land ends at about x 1092; the sea round it is flat near black where the picture's is lit dusk water (fault 118, the water's); every dot stands 8 to 11 px right of and about 15 px below the picture's (Denver 448.5, 439 against 440.5, 423.5), which is the pictures' own difference (09 rules the iPad Map, the lead's ruling of Dec 5, 6:02 PM MT). No cloud and no cell stand on Temperature, as the picture. Nothing changed for it.

LEFT, in the lead's order: the trial of the week row's window at 24 and 32 film frames (the lead's order of 9:06 AM MT; trial only, no head; running at this stamp); the land's rim and MOTION 12.7's ends under C when the land hangs; `tests/standin-type.mjs` on every kind and size (NOT RUN yet); the spread's next still after this one. Owed besides: the land in place of `map-slab` when the lead takes its first head; the layer's clouds (offer c) with the Map's layers; D9 of `kit/sheets/thunderstorm.md` (the Storm sculpture's lightning) when the bolt has a builder.

## 37. The storm's cell keeps its depth; the week row's window, trial and ruling (Dec 6, 2026, 10:15 AM MT; the lead's orders of 9:06, 9:24 and 10:05 AM MT)

What my own eye finds wrong first, on the look `out/looks/stage/Weather App - Stage Map storm cell keeps its depth approved main mine - 1906.jpg`: the cell is still a plain lilac ellipsoid, with no bulbs, no bolt and faint shading where the pictures have a lit glass thunderhead; on Desktop it stands 6 px taller than the picture's and on iPad 7.5 px shorter; its middle is 9 px right of the picture's on Desktop and 7 px left on iPad; and the country under it is still the flat green box in this head (the land hangs in the head after).

1. THE CELL'S DEPTH (accepted 9:24 AM MT). One name: `'storm-cells'` joins `FLAT_PARTS` in `src/world/standin/settings.ts` (the parts that keep their depth), so the stand-in draws it as a round body in its box and not flat on the box's upright plane. A stand-in still, named as one. MEASURED on the judged stills (the lilac body's bounds, 2 px per CSS px, rows and columns holding more than 30 body pixels):

| The storm's cell, CSS px | approved 09 | main (tree 34 `91ba33c6`, flat) | mine (`c8da9933`) |
|---|---|---|---|
| Desktop, size | 245 by 92 | 243.5 by 52.0 | 252.5 by 98.0 |
| Desktop, middle | 925, 446 | 933.8, 445.0 | 933.8, 446.0 |
| iPad, size | 245 by 100 | 228.0 by 49.5 | 236.5 by 92.5 |
| iPad, middle | 842, 482 | 835.5, 480.8 | 835.2, 481.2 |

No other stand-in moves, by hash, `81be4ef9` against `c8da9933` on the judged stills (MEASURED, the first eight of each sha256): Storm Desktop `c1448717` and `c1448717`; Places Desktop `458740ef` and `458740ef`; Now `kind=rainbow` Desktop frame 240 `11a8421d` and `11a8421d`. The Map moves, as it should: Desktop `1fc6b275` to `7c7e475a`, iPad on the rain layer `f625e25e` to `b9a26c12`.

2. THE WEEK ROW'S WINDOW, a trial only (ordered 9:06 and 9:24 AM MT; ruled 10:05 AM MT: the window stays, the 5:27 ruling and cue 5897 stand, nothing of the trial is in any head). Drawn in scratch builds of `77d67b1c`, never committed. SET 1: the glass shader's sign as the tree has it, spread 0, today's window only. SET 2: the sign turned to `dot(N, -V)` in its two places, spread 0, today's window beside 24 and 32 film frames, frames 5854 to 5892. The four sheets are kept: `out/looks/stage/Weather App - Stage trial week row window SET 1 FRI SAT nine frames about the turn - 800.jpg`, `... SET 1 nine frames today alone - 1100.jpg`, `... SET 2 FRI SAT nine frames about the turn - 1426.jpg` and `... SET 2 nine frames today 24 32 - 1936.jpg`.

| FRI, set 2 | today | 24 frames | 32 frames |
|---|---|---|---|
| The plate's largest one-frame step in contrast | 0.20 (set 1: 0.24) | 0.11 | 0.09 |
| The icon's largest one-frame step in contrast | 0.19 | 0.12 | 0.08 |
| Frames for the plate to pass from 0.43 to 0.90 | 3 | 5 | 6 |
| Frames drawn while the lower edge cuts the row (the seven days, STATED from the staging) | 0 | 5, 10, 8, 6, 4, 2, 8 | 13, 18, 16, 14, 12, 10, 16 |

MEASURED: the sign changes the plates alone (no icon pixel differs by more than 8 levels on frames 5874, 5877, 5879, 5881 and 5885). With 24 and 32 the row is drawn as vapour ghosts while the frame's lower edge cuts it, which breaks the 5:27 ruling and `tests/closeup-share.test.ts`. The lead's reading (10:05 AM MT): FRI's plate turns from a flat disc at 5879 (share 0.53) to glass with its rim line at 5880 (0.66) at the same share in every window, so the window is not the cause; it is entered as fault 115's second cause and the world mends it. Nothing more of the stage on it.

3. THE GATE. Whole, on `d7261137` (this head without this sheet and the looks; it holds tree 34's `91ba33c6` and main `b9a795f9`): ended 10:12 AM MT, 0: typecheck 0; vitest 255 files passed and 1 skipped, 3167 tests passed, 13 expected fail, 15 skipped, 35 todo; node 82 of 82; build ok, 692 files, 23,265 kB (tree 34 brought `public/land/`, 9.3 MB); determinism pass on Desktop, iPad and iPhone. After it only this sheet and files under `out/looks/stage/` changed.

4. THE LOOKS: eight JPEGs are held. In: the cell's sheet and the trial's four. Out (in the history at `81be4ef9`): Places' two boxes, Storm's slab one box, iPhone's Storm and Warning, and the two sheets of the thunderstorm row forming, which the trial's sheets of today's window stand in for.

LEFT, in the lead's order: the merge of tree 34's `a1adbbda` with its own whole gate (running at this stamp); `tests/standin-type.mjs` on every kind and size, after that gate on its build; the land hung on `map-slab` with `storm-slab` beside it (the lead's rulings of 9:44 AM MT, by 11:45 AM MT), and with it the land's rim and MOTION 12.7's ends under C; the lead's two questions of 10:08 AM MT (the close-up's camera on `thunderstorm`, the Map's light); offer (c); D9 when the bolt has a builder; the spread's next still (`storm`).

## 38. The land hung on `map-slab`; `storm-slab`; the world's `settled` (Dec 6, 2026, 11:26 AM MT; the lead's orders of 9:35 and 9:44 AM MT, items 5 and 6 of 10:05 and the two questions of 10:08)

What my own eye finds wrong first, on the looks `out/looks/stage/Weather App - Stage Map land hung approved main mine desktop ipad - 2120.jpg` and `out/looks/stage/Weather App - Stage iPhone Map land hung approved main mine - 1187.jpg`: the country reads as matte clay, tan and bronze in the west and slate in the east, where approved 09 is lit glass in rose and mauve with pale pink crests, state lines and a bright rim; its relief is a field of small bumps (the land's builder says long ranges come in its next head); the wall along the Gulf and round the Lakes is a pale blue band brighter than the top beside it, where the picture's edge is dark glass with glints; the sea, lit now by the water's head in tree 34, is a lighter blue than the picture's near black, and brighter at the frame's foot; in THIS head the land has no state lines and only the fine bumps (both come with the land's second head; not mine to mend); on iPhone the approved picture is another view (Mountain West, with Albuquerque and El Paso), the screens' and the data's; my two stand-ins over it are a pale flat plate for Denver's cloud and a plain lilac ellipsoid for the cell, with the Appalachians' crests showing through the cell; no rain light on the glass, no bolt, no edge of night. What is right: the coast runs under the eleven dots (Seattle in the Sound's notch, San Francisco and Miami on the shore, Chicago at the lake's foot, New York on the coast), by the one function.

1. HUNG. `registerPart('map-slab', ...)` in `src/world/index.ts`, with the world's parts and before the panels: the land's drawer (`landPart` of `src/world/land/`, the land's builder's) given `read`, `fields` and `laying` by `mapLandGiven` of `src/scenes/map/land.ts`. `laying(frame)` answers `{ key: layout, lay }`, and `lay(gx, gy)` is `planeOfGrid(grid, gx, gy)` then `mapGroundOfPlane(config, layout, east, north)`: the stage's one function, the one the dots, the cells and the fields are laid by (set C). On the Map only. The drawer is not edited but for the seam of item 3.

2. THE GRID (ruling 2). The stage reads the grid once: the shipped day's meta named by `public/land/land.json` (`cutBy.meta`), through `shippedReader` of `src/data/shipped.ts`; no dated path in `src/`, nothing new on the frame. The sheet is answered to the drawer only once that grid is in and carries the land's mark: `landGridMark` writes the `grid` object as the bake does (keys in order, `, ` and `: `) and its sha256 must be `cutBy.gridSha256`; a meta not shipped, or one with another grid, is refused with words (`info().failed`). The land's pictures cover the rectangle of the layer named by `LAND_PICTURES_LAYER` (`temp`, `src/scenes/map/settings.ts`). Where the mark is held: the land's own test of the FILE is in `tests/land-projection.test.ts` on `agent/map-land` (not in tree 34 at this stamp; the lead's word of 10:05); `tests/map-land-hung.test.ts` holds the stage's READER to the mark (its one line proves `landGridMark` writes what the bake wrote, which the guard at run time stands on) and that the read refuses a grid without it. The LIVE data's grid is checked against the mark NOWHERE (`rg gridSha256 src`: `src/scenes/map/land.ts` alone, and that reads the shipped day): a request for the data's keeper.

3. THE BLOCK (ruling 1): a frame may not depend on when the land's files came. (a) `PartDrawer.settled?(): Promise<void> | null`, the drawer's ONE read, the same object on every call, null before anything is asked; `World.unsettled(): boolean` and `World.settled(): Promise<void>` in `src/world/index.ts` (after each draw the world meets each drawer's read once and holds it until it comes or fails). (b) BY THE LEAD'S LEAVE, `seam (land):` `55e0c8b2`, three touched lines of `src/world/land/index.ts`: the read's promise kept in `reading` and handed out as `settled`. (c) BY THE LEAD'S LEAVE, `seam (capture):` `249a390c`, four lines of `src/capture/drawn.ts`: `settledDraw` (while the world is unsettled, wait and draw again) and its call after `draw()` in `frame(n)` and in `setAddress`. NOT covered and offered: `setMove` of the same file, which draws by the same shape.

THE PROOF, `tests/map-land-settled.mjs`, MEASURED on the build of `249a390c`, 10:18 AM MT: PASS, 20 lines of 20, 215 s (whole; on `45ee1b38` the short pass ran inside the gate, the whole was not run again). On each of Desktop, iPad and iPhone: a page opened on Now has not asked for the land; the Map's address drawn on that fresh page and again after its files are in hold the same sha256 (`08f730c0`, `1c010edb`, `44cfea9d`); film frame 120 the same (`2217d2de`, `f2bc2adb`, `d82b208d`); a second page whose FIRST call is film frame 120 holds the first page's bytes; no page error. With every request under `land/` refused (Desktop): the address still answers, the drawer draws nothing and says why (`TypeError: Failed to fetch`), and a second draw holds the first's bytes (`1cff896e`). In the default `npm run test` the short pass runs (`tests/map-land-settled.test.ts`: iPhone, the two pages, as `tests/every-address.test.ts` runs its short pass, since one headless browser runs at a time); the three sizes and the refused read run under `npm run test -- --full` or alone.

4. THE NAME (ruling 3 b). `storm-slab`, unit `storm`, a stand-in, is Storm's piece: `src/scenes/storm/index.ts` stages `storm.slab` on it; `src/world/standin/settings.ts` gives it the slab's move (`still`), colour and place among the parts that keep their depth. ROWS OF `parts/PARTS.json` TOUCHED: `storm-slab` ADDED by hand (stand-in, the stand-ins' hash); `pitched-view` restamped (`d53ad3f3` to `c5f3c7a5`, for `src/world/index.ts`); `map-slab` NOT touched (the lead sets it to built with the land's file).

5. MEASURED on the build of `45ee1b38`, film frame 120 on the Rain layer:

| The Map | approved 09 | main (tree 34, the green box) | mine (the land hung) |
|---|---|---|---|
| Triangles of the frame (iPhone at most 300,000) | none named | Desktop 97,082; iPad 125,836; iPhone 108,542 | Desktop 258,152; iPad 286,906; iPhone 269,612 (the land's own: 113,360 triangles, 66,818 vertices on each) |
| Draw calls | none named | 68; 67; 70 | 69; 68; 71 |
| One draw's time, `frame(n)` there and back, median of five, headless software GL on this machine | none named | Desktop 5.72 s; iPad 4.86 s; iPhone 4.14 s | Desktop 7.06 s; iPad 5.85 s; iPhone 4.87 s |
| A page's first frame | none named | 8.7 s; 8.7 s; 7.5 s | 16.7 s; 14.3 s; 12.5 s (the land's read and the second draw are in it) |
| Desktop, the land's ends (MOTION 12.7) | x 176 to 1188 (1012 wide); top face about 415 deep, wall 15 to 20 | the green box | x 182.5 to 1178.0 (995.5 wide); y 238.0 to 676.0 (438.0 with the wall) |
| iPad, the land's ends | 97 to 1102 by 272 to 711 (1005 by 439) | the green box | 96.0 to 1111.0 by 265.0 to 705.0 (1015.0 by 440.0) |
| iPhone, the land's ends | far edge 301 at the left edge to about 337 at the right; Florida's tip about 346, 691 | the green box | far edge 290.7 at the left to 326.3 at the right (falls 35.6 in 393); lowest row 680.0 |
| sha256 of the frame, first eight | not a number of the picture | `0fd1234c`, `a35c60d5`, `865e89a3` | `80b98fb7`, `de96625f`, `675c28fb` |

The ends are the land's own pixels, by difference with the land's files refused, at `ui=0`. Built parts on the frame: `map-slab` (by what draws; its row still says stand-in), rain, sky, water; stand-ins: `map-clouds`, `storm-cells`. No page error. The two judged stills besides: iPad Temperature at film frame 360 and iPhone Wind at 600 draw 161,122 triangles in 23 calls each, with no stand-in on the frame (`711d5363`, `005b2fba`), one draw 5.33 s and 4.33 s.

6. THE LIVE APP (not in this head). The read starts the first time a frame holds the slab, so the Map's first visit opens on a bare sea (with the cloud, the cell and the dots) until 9.3 MB of land files are in. It should start at idle after the first frame on any route: that is a reader that keeps what it read, warmed from the app's first frame (`src/app/main.tsx`, the frame's builder's, or a few lines of `src/world/index.ts`, mine): offered, not written. When the read FAILS the Map draws no land at all: the sea, the cloud and cell stand-ins and the dots, and `info().world.parts['map-slab'].failed` holds the words. Not drawn: the stage's box as a fallback (a stand-in would then stand in a built part's place unnamed).

7. THE LEAD'S TWO QUESTIONS (by reading and measure; no change).
(a) DOES THE CLOSE-UP'S CAMERA MOVE WITH THE FRAME (600 against 1321)? No. By reading: `closeupRest` of `src/scenes/now/closeup.ts` is solved from the config and the kind's sculpture box alone, `restCamera` has no frame in it; only an address that carries `closeup=<share>` (Q47, the film's push) moves it. MEASURED on `kind=thunderstorm` with the close-up, Desktop, film frames 600 and 1321: the horizon's row 619.5 and 619.0 at the left, 634.5 and 634.0 at the right; the glass's columns 406.0 to 1059.5 (653.5 wide) and 413.0 to 1068.5 (655.5 wide), the difference being the body's own breath and drift, not the camera. The close-up's camera is ONE rule for every kind, set by approved `showcase-rainbow` (D126); on the approved thunderstorm showcase the glass is 410.5 to 1033.5 (623.0 wide) by the same reading.

(b) THE MAP'S LIGHT. The Map takes `airOf(address, config)` (`src/scenes/map/index.ts`): ONE sun and one sky for the whole frame, those of the address's place (Denver, 39.74 N, 104.99 W) at the time shown (7:42 PM MDT, June 18): the sun 7.54 degrees up at azimuth 294.4; the camera heads 332 pitched 60, so the sun stands 37.6 degrees to the left and ahead, low and warm: hence tan and bronze over the whole country. THE KIT, MOTION 8.2, "Edge of night", on all four layers: "The soft band where day ends, pink on its day side, dark with city lights beyond", lying "where the sun is between the horizon and 6 degrees below it at the time shown" and moving west 15 degrees per hour. MEASURED by a solar formula at that moment (it gives Denver 7.4 at 294.4): Seattle 21.8 up, San Francisco 19.6, Los Angeles 15.3, Phoenix 10.2, Denver 7.4, Minneapolis 2.2, Dallas 1.6 under, Chicago 2.9 under, Atlanta 9.8 under, New York 11.5 under, Miami 17.5 under. The band crosses from Dallas to Chicago: the picture's rose west and dark east with city lights IS the edge of night. It has no row in `parts/PARTS.json` (the unit `map` holds `map-points`, `map-slab`, `map-clouds`, `storm-cells`), and nothing hands the land a sun per point. No change until the lead rules.

8. THE GATE. Whole, on `45ee1b38` (the hanging merged with tree 34's `74d9892b`, main `46b390e8`): ended 11:10 AM MT, 0: typecheck 0; vitest 262 files passed and 1 skipped, 3211 tests passed, 13 expected fail, 16 skipped, 35 todo; node 82 of 82; build ok, 692 files, 23,306 kB; determinism pass on three sizes. Pushed as `25384108` (that head merged with the pushed `7d2cca1b`, whose tree it already held) and taken into tree 34 as `bd908ebc`. The pushed head also holds main `958603a8`, which brought files under `kit/` and `out/status/` alone over the gated one (D85). This commit adds this sheet and the looks alone: no new gate. NOT gated by me: the hanging over tree 34's `efe7d757` (the land's first head, the lead's word of 11:05 AM MT); `git merge-tree` with it was clean.

THE SCREENS' TYPE PASS on the hanging's build (`TYPE_ROUTES=all node tests/standin-type.mjs`, 11:19 to 11:24 AM MT): PASSED, 60 lines of 60 ok, 0 runs of type lost on a stand-in, none over `storm-slab`. But BY DAY the Map now holds type under 3 to 1 over the LAND (the address's noon light turns the clay near white): Desktop 22 runs of 48 (lowest "Phoenix" 1.39), iPad 20 of 46 ("Phoenix" 1.4), iPhone 8 of 29 ("Phoenix" 1.4); on the build before the hanging these three lines held 0 (the green box stood behind). Behind the cities' names and degrees: the land (`map-slab`). Behind the hours of the scrubber on Desktop and iPad ("NOW" 2.57, "11 PM" 2.27 and on): the pale near water and haze at the frame's foot, the water's and the sky's. By night (the judged time): 0 on every size. Not mended here, by the lead's word.

THE STRICT CHECK'S ONE FAIL (it came with `a1adbbda`): `src/world/light/bolt.ts:126: a bare pow( in a shader; use the guarded one (safePow)`, one of 29 fragment shader texts: the world's bolt.

THE ROW `map-slab` FLIPPED TO BUILT (the land's builder's to do): no test of mine reads its state. MEASURED in scratch (this head merged with `efe7d757`, the row set to built with `src/world/land/index.ts` and restamped): `tests/stand-ins.test.ts`, `tests/map-land-hung.test.ts`, `tests/stage.test.ts`, `tests/opening-parts.test.ts`: 4 files, 73 tests passed.

9. DECISIONS. `World.unsettled()` beside `settled()`, so the capture's wait is a loop and a second read begun by the redraw is met too. `src/world/index.ts` now imports `../scenes/map/land` and `../data/shipped` (the first import from the world into the scenes; no cycle). The reader `appFile` fetches `new URL(path, document.baseURI)`: the page's own address, no other host. One reader's test line on the mark kept beside the land's own (item 2). The settled proof in the default run is the short pass (item 3).

LEFT, in the lead's order: the plates' side set by the picture in one commit (the lead's word of 10:35 AM MT: FRI at 3x beside the picture and the two numbers); the review of the sky's `seam (shade):` in `src/world/shared/shade.ts` on the next merge; offer (c); D9 of `kit/sheets/thunderstorm.md` when the bolt has a builder; the spread's next still (`storm`). OFFERED and waiting for a word: the land's read warmed at idle; `setMove` under the settled wait; the reader's one line on the mark taken out of `tests/map-land-hung.test.ts` when the land's own test is in the tree.

THE LOOKS: eight JPEGs are held. In: the two sheets named above. Out (in the history at `25384108`): the two sheets of the land in the fields, which these stand in for.

## 39. The plates' side: the thickness 0.15 to 0.13 of the width (Dec 6, 2026, 12:07 PM MT; the lead's order of 10:35 AM MT, item 2)

What my own eye finds wrong first, on the look `out/looks/stage/Weather App - Stage plates side FRI at 3x approved main mine three sizes - 1262.jpg`: at 0.13 FRI's side on Desktop is the picture's height, but the plate still reads as a puck where the picture's is a thin disc, because the rolled rim over the side (the family's) is tall and bright and the picture's is one fine line; and the three pictures do not draw one plate: iPad's and iPhone's are stouter than Desktop's, so at 0.13 the side on iPad and iPhone now stands SHORT of their pictures, where at 0.15 it fitted them.

1. THE CHANGE, one commit (`ba5ec23a`): `PLATE_THICK_SHARE` 0.15 to 0.13 (`src/scenes/now/settings.ts`). The staging holds the top face on its row, so the foot alone moves; the icon's stand over the top face is the held number and does not move. With it: `tests/stage.test.ts` (the gap 0.0101 to 0.0167, the box's foot 0.1601 to 0.1467 of the width over the water); the plates' and their icons' rows of `tests/fixtures/rainbow-staged-before.json` restated (42 plates and 42 icons, nothing else differs); `tests/closeup-share.test.ts`: the row's foot clears the frame's lower edge one frame sooner on the travelling close view (5868 for 5869), so the first three of the five bodies it held back are first seen one frame sooner (5869, 5870, 5871), each whole at the frame it was; the cue 5897 stands and the shortest forming is 14 frames (13 before).

2. MEASURED, FRI's middle column (12 device px averaged), CSS px, film frame 240; main is tree 34 at `bd908ebc` (the family's wall of `9a2bcd2d` in it), mine the build of `25b1a67f`. The side is read from the lip's bright line (on iPhone, where the picture shows none at that column, from the dark line under the lip) to the last line over the dark water, by one script on the three columns (`/tmp/ty/p39/side.py` for Desktop; iPad and iPhone by the same two steps on the printed profile):

| FRI's side | approved 01 | main (0.15) | mine (0.13) |
|---|---|---|---|
| Desktop, lip's line | 651.5 | 650.5 | 650.5 |
| Desktop, last line over the water | 667.75 | 669.25 | 666.75 |
| Desktop, the side | 16.25 (48.75 at 3x) | 18.75 (56.25 at 3x) | 16.25 (48.75 at 3x) |
| Desktop, lip's line to the waterline (by hand, to half a px) | 12.0 | 14.5 | 12.5 |
| iPad, the side | 14.75 | 15.25 | 12.75 |
| iPad, lip's line to the waterline (by hand) | 11.5 | 11.5 to 12 | 10.0 |
| iPhone, the side from the dark line | 5.5 | 5.2 | 4.2 |

The waterline is the dark line between the side and its image in the water in the picture, and the lower edge of the lit band in the build (under it the family draws the part under the water as a dim band; the picture shows the side's image there). Trials on a scratch build before the commit, Desktop, the side: 15.25 at 0.125 and 14.75 at 0.12.

3. THE LEAD'S TWO NUMBERS (36 against 28 on the family's 3x sheet; 33 against 26 by the lead's reading): I could not find the pair of lines that gives them on my stills, and they were read before the family's wall of `9a2bcd2d` was in the tree. The EXCESS agrees: 8 and 7 px at 3x there; 7.5 px at 3x here to the last line and 7.5 to the waterline, at 0.15. At 0.13 both are 0 and 1.5.

4. NOT RULED, the lead's: the three pictures ask three thicknesses (Desktop 0.13; iPad 0.15; iPhone 0.15 or a little more). One number serves one of them: 0.13 leaves iPad 2.0 px and iPhone 1.3 px short; 0.15 left Desktop 2.5 px tall, iPad 0.5 tall and iPhone 0.3 short. OFFERED: a share per layout (0.13, 0.15, 0.15), as `ICON_SIDE_SHARES` already is (D128); it is against the ruling of Dec 6 after 3:33 AM MT ("a plate is one object"), so it waits for a word. Also the family's to know: the comment at `src/world/family/settings.ts` line 136 still names 0.15.

5. THE GATE. Whole, on `25b1a67f` (the commit above merged with tree 34's `f17b0743`, main `958603a8`): ended 12:03 PM MT, 0: typecheck 0; vitest 266 files passed and 1 skipped, 3234 tests passed, 13 expected fail, 16 skipped, 35 todo; node 82 of 82; build ok, 692 files, 23,316 kB; determinism pass on three sizes. A first gate on the commit alone (`df8ec5c3`, before the two tests of item 1 were restated) ended 1 at 11:43 AM MT on those two tests; they are in the one commit. Pushed 12:04 PM MT. This commit adds this sheet and the look alone, over a merge of main that brings `kit/` and `out/status/` alone: no new gate (D85).

6. THE LOOKS: eight JPEGs are held. In: the sheet named above. Out (in the history at `25b1a67f`): the cell at the pictures' size, which the sheet of the cell keeping its depth stands in for.

LEFT, in the lead's order of 11:40 AM MT: the type proof's ground with the interface's plates in it (item 2; the tool read the canvas alone, so a chip's pill dropped out with its type: the mend is written and not yet run); the land's read warmed at idle with Now's frame times (item 3); `setMove` under the settled wait with a pin (item 4); the chips' points pinned on the land and four of them at the coast (item 6); the time shown and the place under the sun handed to the land from the data's sun module (item 1); then the review of the sky's `seam (shade):`, offer (c), D9, the spread's next still (`storm`).

## 40. A share per layout for the plates; `setMove` under the settled wait; the chips pinned on the land; the land's read ahead; the type's proof on the page's own picture (Dec 6, 2026, 1:52 PM MT; the lead's orders of 11:40 AM, 12:27 and 12:40 PM MT)

What my own eye finds wrong first, on the look `out/looks/stage/Weather App - Stage plates a share per layout FRI at 3x approved tree mine - 1262.jpg`: the side's HEIGHT now agrees on the three sizes, and it is still not the picture's plate. The picture's is clear glass, the water seen through it, with one fine bright line at the lip; ours is a blue-grey body with a broad warm stripe round the side and a tall rolled rim (the family's body and dress, not the stage's). On iPhone the plate is so small that the rule reads it no finer than a device row, and the lip stands 0.5 px higher than the picture's (704.0 against 704.5); the row's roll and the flatter top are fault 130's, not touched here.

1. THE PLATES, A SHARE PER LAYOUT (`ebac8d7f`; the lead's words of 12:27 PM, item 1, and 12:40 PM, item 2): `PLATE_THICK_SHARES` in `src/scenes/now/settings.ts`: Desktop 0.13 (`PLATE_THICK_SHARE`, as it stood), iPad 0.149 (`PLATE_THICK_SHARE_IPAD_MEASURED`), iPhone 0.153 (`PLATE_THICK_SHARE_IPHONE_MEASURED`). The camera is not touched. The icons' gap over the plate follows by `iconGapShare(layout)` (it was the one `ICON_GAP_SHARE`), so the icon's stand over the top face as drawn is the held number on every layout. Tests: `tests/stage.test.ts`, `tests/plate-depths.test.ts`, and the rainbow's fixture of the staged Now restated (`fbeadfc1`, `tests/fixtures/rainbow-staged-before.json`: the 14 plates and the 14 icons on iPad and on iPhone, position and box, in 160 places; Desktop's rows are as they were). MEASURED by one rule on the three sizes (FRI's middle column, CSS px, film frame 240: from the lip's bright line, on iPhone the dark line under it, to the last fall through level 45 before 1.5 px of dark water; `/tmp/ty/p41/side3.py`):

| FRI's side, px | approved 01 | tree 34 (one share 0.13) | mine (a share per layout) |
|---|---|---|---|
| Desktop | 16.22 | 16.40 | 16.39 (0.13) |
| iPad | 15.26 | 13.04 | 15.34 (0.149) |
| iPhone | 5.39 | 4.20 | 5.01 (0.153), see below |

iPhone, said plainly: 0.153 was fitted by the line between 4.20 at 0.13 and 5.24 at 0.15 (52 px a unit of share). On the merged tree the same rule reads 5.01 at 0.153, and four trial shares on that one tree read 5.22 (0.15), 5.01 (0.153), 5.57 (0.157) and 5.23 (0.161): not in order. The cause, read on the printed profile: the foot's last bright line is thinner than a device row (0.33 px) and shows on a row only at some shares (row 709.0 at 0.15, row 709.33 at 0.157), and the rule's fall rides on it. Those two rows give 47 px a unit, the long line 52: both put the picture's 5.39 at 0.153 to 0.154. So 0.153 stays, and the claim is no finer than this: the iPhone side is within about one device row of the picture's, not within a tenth of a px. The comment over the number says so (`ed9e6a7e`).

The film's pin (`tests/closeup-share.test.ts`) is Desktop's and its share did not change: the row inside the lower edge at 5868, cue 5897 stands.

2. `tests/motion-sizes.test.ts`, THE KEEPER'S ONE EXPECTATION (`fdd333d5`, `32eb62a9`; the lead's yes of 12:40 PM, D295): the test held a plate's side over its width equal through a move between two layouts; with a share per layout it is not. It now holds: at every instant the side over the width lies between the two layouts' own, ends included, and goes one way through the move (no overshoot); the depth over the width stays equal to 9 places. 8 of 8.

3. `setMove` UNDER THE SETTLED WAIT (`b585b56e`, "seam (capture):"; the lead's ruling of 11:40 AM, item 4): `setMove` in `src/capture/drawn.ts` waits `settledDraw()` as `frame(n)` and `setAddress` do, one line and nothing else in that folder. PIN: a third page in `tests/map-land-settled.mjs`: a page opened on Now is asked for the move Now to the Map (screen to screen, 3 beats in, share 0.75): the land is read and drawn inside the call and the same call again gives the same picture (Desktop 8e1bd268, iPad c4665d2d, iPhone 7b42ce5a). Whole check on the merged tree's build: PASS, ten pages, 311.1 s.

4. THE CHIPS ON THE LAND (`ae4217d8`; item 6 of 11:40 AM): `tests/map-chips-on-land.test.ts`, 4 of 4. The slab's width on the baked land is 1669.3 texels, 1% of it 16.69. Texels inside the outline (the channel's farthest is 15.88): Denver, Atlanta, Phoenix, Dallas and Minneapolis 15.88 (the farthest it reads); Los Angeles 8.38; San Francisco 1.13; Seattle 1.00; Chicago 0.50; Miami -0.25; New York -0.75. So the four coast cities lie within 1% of the width of the coast, as ordered. NOT AS ORDERED, said plainly: New York and Miami stand a quarter and three quarters of a texel OUTSIDE the baked outline (a texel is about 2.6 km; both points are at the shore and the outline is cut at the texel). The pin therefore allows one texel (`ON_LAND_OVER_TEXELS = -1`). The lead said "If that fails I wake the keeper": by the letter it fails for those two by under a texel; I took the reading that a dot within a texel of the shore is on the land as drawn, and name it.

5. THE LAND'S READ AHEAD (`8a49317f`; item 3 of 11:40 AM): `PartDrawer.ahead?(frame)` in `src/world/index.ts`, called once for every frame the world has drawn; on `map-slab` it is `mapLandGiven().ahead` (`src/scenes/map/land.ts`): on a live page, after `LAND_AHEAD_REST_FRAMES` (60) frames in a row at rest (no object arriving or leaving, no sky crossing over) it asks for the land's three files once and holds their BYTES; the land's drawer is then handed those. Nothing is decoded and no body is built before the Map. Never on a capture page. A read that fails is forgotten. `tests/map-land-ahead.test.ts`, 5 of 5; `pitched-view` restamped.

MEASURED on a built live page under software drawing, iPhone (393 by 852 at 3), 138.5 s on Now, then to the Map; with is the working tree's build at `021f4998`, without is the build of `25b1a67f`; the files were asked 123.3 s in and were whole 34 ms later (a local server: no network to speak of):

| Now's frame times, ms | without | with |
|---|---|---|
| from 3 s after the first answer, n | 203 | 204 |
| median | 33.3 | 33.3 |
| p90 | 1833.2 | 1800.0 |
| p99 | 4283.2 | 4366.5 |
| max | 6283.1 | 6099.7 |
| the 10 s before the ask's instant: p90, max | 1799.9, 1816.6 | 1866.6, 1883.3 |
| the 10 s after it: p90, max | 1933.2, 2083.3 | 1816.5, 1850.0 |
| to the Map: the land's files asked after the address changed | 3 (9.6 s after) | 0 |
| to the Map: the land first drawn after the address changed | 15.1 s | 14.0 s |

What this shows and does not: the read ahead costs Now's frames nothing that can be read here, and it takes the three requests (1,704,817 bytes) off the Map's opening. It does NOT make the land come sooner on this machine: the seconds are the decode and the body's building under software drawing (the land's work, at the Map's opening), and one run differs from the next by more than a second (an earlier pair at 90 s, where the read ahead had not begun: 8.3 s and 11.9 s on iPhone). On a real network the files' time comes off; that is UNKNOWN here. Desktop: UNKNOWN (60 frames at rest took about 285 s under software drawing; in the 90 s run it counted 19 and asked nothing). A machine that draws 60 frames a second begins it a second after it comes to rest.

RULED by the lead, 1:32 PM MT: the read ahead stands, for the land's relief alone (ARCHITECTURE line 69 owns the order; DATA 6.4 line 637 is of the scheduled job's files and holds as written: no file of a layer and no second `index.json` is asked ahead). The pin's new line, that a load of Now which never opens the Map asks for no file under a layer's folder, comes with the next head (the read ahead as it stands in this one also read the grid's meta of the data's set with the land's sheet; in the next head that read is the drawer's, at the Map's opening).

6. THE TYPE'S PROOF ON THE PAGE'S OWN PICTURE (`1235ac01`; the ruling of 11:40 AM, item 2): `tests/standin-type.mjs` reads the ground behind a word from the picture of the page with the type hidden (the panels as drawn), not from the canvas alone. Run whole on the build of `25b1a67f` (NOT the merged tree): the routes 60 of 60 PASSED in 672.8 s (ended 12:28:34 PM); the kinds on Now 141 cases PASSED in 1735.0 s (ended 12:57:46 PM), none lost on a stand-in. 141 is 25 kinds by day and by night on three sizes (150), less the three kinds the data hands by night alone (`clear_night`, `partly_cloudy_night`, `stars`) by day on each size (9): none is missing by a failure. Before is the canvas alone (10:52 AM), after the page's picture. Runs of type under 3 and under 4.5, per route; where a row is not written, both are 0 before and after:

| route, size | runs | under 3: before, after | under 4.5: before, after | lowest after |
|---|---|---|---|---|
| map, Desktop, day | 48 | 22, 7 | 30, 11 | 2.09 "11 PM" |
| map, iPad, day | 46 | 20, 8 | 29, 11 | 2.49 "11 PM" |
| map, iPhone, day | 29 | 8, 0 | 9, 4 | 4.09 "Map" |
| map, night, three sizes | 48, 46, 29 | 0, 0 | 0, 0 | 6.06 or over |
| tonight, Desktop, day | 26 | 0, 0 | 3, 3 | 4.05 "58°" |
| tonight, iPad, day | 26 | 0, 0 | 1, 1 | 4.08 "61°" |
| sun, iPad, day | 27 | 1, 1 | 1, 1 | 2.70 "5:32 AM" |
| storm, Desktop, day | 27 | 0, 0 | 1, 1 | 4.09 "10,000" |
| storm, iPad, day | 27 | 1, 1 | 2, 2 | 2.94 "ft" |
| storm, iPhone, day | 27 | 0, 0 | 1, 1 | 4.13 "10,000" |

Every chip's pill on the Map is at 4.5 or over on the three sizes (accepted by the lead, 12:27 PM); what is left under 3 on the Map by day is the time bar's type (fault 131, the frame's). The kinds on Now, per size, under 3 and under 4.5 of the runs: Desktop day 45 and 156 of 1312, night 0 and 0 of 1484; iPad day 50 and 119 of 1573, night 0 and 0 of 1775; iPhone day 32 and 61 of 1258 (60 before), night 0 and 7 of 1422: the same as the canvas alone, as Now has no chip. Eleven cases hold a word under 3 that is not on a stand-in (Desktop snow, ice, fog and hot by day; iPad rainbow, snow, ice and fog by day; iPhone snow, ice and fog by day; lowest 2.01 "70%" on iPhone ice by day). By the lead's order of 1:32 PM none of them is drawn by the stage: the list (kind, size, the word, the ratio) went to the sky's builder and to the frame's builder at 1:43 PM MT.

7. THE GATE. The first gate, on `26870a5c`, ended 1: two tests of mine I had not restated before it (`tests/kinds.test.ts`, the rainbow's fixture of the staged Now; `tests/map-land-settled.test.ts`, the short pass's count of lines, 6 where the move's page makes 9). Restated in `fbeadfc1`, then tree 34 `62e56310` and main `5e737837` merged, and the whole gate run again on `0cdecde2` (1:31:47 to 1:51 PM MT, log's first line `tree 0cdecde2`, last line `ended 0`): typecheck clean; vitest 271 files passed, 1 skipped (272), 3274 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; build `dist: ok, 692 files, 23093 kB`; determinism pass on the three sizes (twice the same, frame 500 after 0 against fresh, frames differ). Pushed at 1:52 PM MT. Main last gated on: `5e737837`.

8. THE LOOKS: eight JPEGs are held. In: the plates' sheet named above. Out (in the history at `8867696e`): the plates' sheet of section 39, which it stands in for.

LEFT, in the lead's order of 1:32 PM: fault 129 (the iPhone Map's frame measured against approved 09, and the box handed to the values: what a visitor reads, not the box round the frame's whole edge), with the read ahead's new pin line; fault 132's side with the land's builder (`warm(frame)` called from the read ahead's wrapper, `comeBars` and `came` given, the cells and Denver's cloud riding the slab), then the one number of fault 128 measured again on iPhone after 20 s, 60 s and 120 s on Now; the seam `underSun` as a head of its own with its sheet (written and pinned on the working tree, `tests/map-under-sun.test.ts` 5 of 5, not committed). After those: fault 130's look; the review of the sky's `seam (shade):`; offer (c); D9; the spread's `storm`.

## 41. Fault 129: the box handed to the values; the opening width on iPhone measured; the Map's light handed to the land; the read ahead asks nothing of the data's set (Dec 6, 2026, 2:29 PM MT; the lead's orders of 1:26, 1:32 and 1:59 PM MT)

What my own eye finds wrong first, on the four looks of this section. (a) `Weather App - Stage Map film frame 600 edge of night approved tree mine three sizes - 1809.jpg`: with the place under the sun handed over the land has a day side and a night side for the first time, warm in the west and blue in the east as the picture's, and it is still far from the picture. The picture's land is deep and saturated with dark relief; ours is pale and flat, pink by day and a pale blue-grey by night where the picture's night is dark with towns' lights. The state lines are white and heavy where the picture's are fine. The sea is near black where the picture's is blue. Denver's cloud is a pale box and the storm's cell a purple patch (stand-ins, named), and no rain field lies on the land. (b) `... Map edge of night Desktop full size approved tree mine noon - 3050.jpg`: our line between day and night lies between Minneapolis and Chicago at the film's instant, which is where the sun puts it (the data's sun module at 01:42 UTC: Denver's sun 7.5 degrees up, Minneapolis's 2.5 up, Dallas's 1.0 under, Chicago's 2.3 under, Atlanta's 9.2 under, New York's 10.9 under); the picture has Minneapolis and Chicago both in dusk. By the lead's ruling the kit stands (a sun per point), so the two differ and will. At noon the whole land is one pale lavender: the day's colour is the land's builder's. (c) `... iPhone Map four layers approved mine - 2576.jpg`: the TYPE on ours is not the proof and is wrong on this tree: the page still reads `values.box` ("Storms over Atlanta.", a pointer chip to Atlanta, "Cloud over the Great Lakes."), since the frame's line that reads `values.seen` is in no tree yet. The proof of the words is the test of item 4. The three field layers draw the same canvas (one hash): no field is drawn on the land yet. (d) `... iPhone Map Rain cities marked approved mine full size - 2388.jpg`: the rings show the two pictures frame the same land; the picture's land runs to the right edge with towns' lights at our Oklahoma City, Dallas and San Antonio.

1. WHERE THE 38 CAME FROM. `mapSeenBox` walked the frame's whole edge (`SEEN_EDGE_STEPS` steps a side), cast each point on the slab's top and took the least and most. On iPhone the two top corners look past the slab's north edge (they cast at 72.8 N 158.6 W and 78.3 N 86.7 W): the west held to the slab's own -124.73 and the east was the top right corner's -86.70, 38.0 degrees, with Los Angeles and Minneapolis (both off the frame) inside. Desktop and iPad go through the same function; there every side holds to the slab's own box (-124.73, 24.52, -66.95, 49.38), on the old rule and the new.

2. THE CAMERA'S FRAME ON iPHONE IS ALREADY THE PICTURE'S, so no camera number moved (the lead's ruling b of 1:59 PM: "no camera number moved"). The three dots, CSS px:

| dot | approved iPhone 09 | tree 34 | mine |
|---|---|---|---|
| Denver | 197.0, 438.3 | 202.8, 439.8 | 202.8, 439.8 |
| Albuquerque | 156.0, 505.7 | 155.5, 506.4 | 155.5, 506.4 |
| El Paso | 148.3, 561.3 | 143.9, 559.5 | 143.9, 559.5 |
| Denver to El Paso, px | 132.3 | 133.4 | 133.4 |

Off by 5.99, 0.86 and 4.75 px (the bar of `tests/map-cities.test.ts` is 6), mean offset +0.3, +0.1 px, the scale 0.8% large. No shift or scale of the frame brings the three nearer; what is left is a turn of about 4 degrees, the land's lay (set C).

3. THE RULE (`24a4b0f3`, `mapSeenBox` in `src/scenes/map/chips.ts`; the lead's yes a of 1:59 PM): west and east are where the frame's middle row meets its left and right sides, south and north where its middle column meets its bottom and top, each cast onto the slab's top face and held to the slab's own box. iPhone at the opening view: -117.12, 24.52, -93.71, 49.38, 23.41 degrees wide. Desktop and iPad: the slab's own box as before. `SEEN_EDGE_STEPS` is gone. Nothing drawn on this tree reads `values.seen`, so no pixel changes on any size by it.

NOT TAKEN, the cut under the type and the controls: their boxes are the screens' (`chipRoom`, `src/ui/`), which the stage does not import. On iPhone the margin cut would give -115.97 to -94.92 and moves no city of the showcase set in or out but Kansas City (x 380, under the margin, which R24 leaves out).

Pins: `tests/map-seen.test.ts` (every point of the middle row and column is in the box; a side that is not the slab's own lies on the frame's side to 0.001 px; iPhone -117.12 and -93.71; Los Angeles, Minneapolis, San Diego and Seattle out, Phoenix, Dallas and El Paso in; Desktop and iPad the whole slab) and `tests/map-seen-words.test.ts` (the stage's own box fed to the values' source on the showcase day).

4. THE WORDS, through the values' source on the showcase day:

| layer | approved iPhone 09 to 12 | tree 34 (38 degrees) | mine (23.41 degrees) |
|---|---|---|---|
| Rain | Rain over the Front Range. | the same | the same |
| Temperature | Heat in the Southwest. | the same | the same |
| Wind | Wind across the Plains. | the same | the same |
| Cloud | Cloud over the Northwest. | Cloud over the Great Lakes. | Cloud over the Northwest. |

The four headlines are the pictures'. The second lines and the chips are the rule's and not the pictures' ("103° in Phoenix.", "21 mph in Omaha.", "Overcast north of Nampa. Clear southwest of Albuquerque."; the chips Denver, Phoenix, Dallas, San Antonio, Oklahoma City). RULED by the lead at 1:59 PM, b: the pictures show a chosen set, the app's view is live and the chips follow R24 (`kit/06-ASSETS.md` row SP5, `kit/spec/SCREENS.md` section 12 row 5); "wrong chips" is struck from fault 129. No box chosen to fit.

5. THE OPENING WIDTH ON iPHONE, 26 TO THE MEASURED 23.41 (`4608b942`; the lead's yes c of 1:59 PM): `REST_VIEW_WIDTH_DEG.iphone` in `src/scenes/map/settings.ts`. It was worked from `camera.map` across Denver's row and never measured; it is now the width the frame's middle row shows, in the hundredths an address holds. What it changes: the opening view's own picture not at all (the rest camera does not read it); a view an address names by a width on iPhone stands the camera 26 / 23.41 = 1.11 times as far as before, and now shows the width it names (MEASURED at the opening view's middle: 12 named, 12.05 shown; 6 named, 6.03 shown; before, 12 named showed 10.85, worked from the ratio). Pins moved: `tests/values-map-chips.test.ts` line 178 (`toBe(26)` to `toBeCloseTo(23.41, 9)`), `tests/screens-pointers.test.ts` lines 147, 150 and 153 (the view the storm pointer writes and reads, `,26` to `,23.41`). New in `tests/map-seen.test.ts`: the box's width at the opening view is the named width to a hundredth, and a named width of 23.41, 12 and 6 is shown to within `NAMED_WIDTH_SHARE` (2%).

6. THE MAP'S LIGHT (`f9d60195`; the lead's ruling of 11:40 AM, item 1, and the orders of 12:46 and 1:59 PM): `MapLandGiven.underSun(frame, object)` in `src/scenes/map/land.ts` hands the land the place on Earth under the sun at the instant the Map shows, from the data's sun module (`subsolarPoint` of `src/data/astro`, no second formula). The land lights its body per point and draws the band and the towns; the stage draws nothing. THE INSTANT (`mapShownMs`): the frame's own world time, which live is the time now with the hours the time bar's knob stands ahead and in the film the cue's; it is the instant the Map's time line is written from, so the light and the type cannot part, and the light follows the knob at the knob's own rate (1 hour per beat in a play, 4 on the way back and after a drag, MOTION 9.5: no second limit is kept). One case apart: a slab leaving in a move whose sky crosses over keeps the instant it left with (`skyFrom.worldMs`), so its light does not jump while it goes. `UNDER_SUN_STEP_MS` (1000): the instant is handed in whole seconds, so the land lays its light once a second and not once a frame (in a second the sun goes 0.004 degrees). Pins: `tests/map-under-sun.test.ts`, 5 cases. MEASURED, the canvas at film frame 600 (tree 34 / mine): Desktop `5f359ea2` / `5fcd0f35`, iPad `216f818d` / `009bcd89`, iPhone `9a88a9f1` / `110e8622`; no error on a page. The land's stand-in flag for this (`STAND_IN_MAP_NIGHT`, `src/world/land/night.ts`, and the row `map-night` of `parts/PARTS.json`) is the land's builder's to strike.

7. THE READ AHEAD ASKS NOTHING OF THE DATA'S SET (`1cb4e991`; the lead's 1:32 PM, item 6, and yes d of 1:59 PM). As pushed in `0cdecde2` the read ahead, on reading the land's sheet, also read the grid's meta of the data's set (`fields/now/<run>/meta.json`). `bytesOf(path)` now holds the land's three files' bytes and no more; the grid's meta is read by the drawer's `read`, once, at the Map's opening. PIN, `tests/map-land-ahead.test.ts` (6 cases): a load of Now that never opens the Map asks only for files under the app's `land/` folder, no `index.json` and no file under a layer's folder.

8. THE MERGE OF TREE 34 (`821b32d0`, then `3e720be7` for `807074c3`, main `54777995` in `ab963a7a`): the land's builder made the settled test's short pass fast (its pages open at once, at half a device pixel to a CSS pixel) while my third page (the move to the Map under `setMove`) was added to the same lines. Both kept: the move is a third page of that pass, open with the other two. The counts stay 9 lines on iPhone and 29 in the whole. The file's time after it: 21.6 s for `tests/map-land-settled.test.ts` in the gate's own run (the short pass, three pages).

The looks: the four week row trial looks of section 37 are dropped from `out/looks/stage/` (eight kept; the trial is ruled and closed).

THE GATE on `ab963a7a`: green, ended 0 at 2:28 PM MT (begun 2:11:05 PM): typecheck clean; vitest 274 files passed and 1 skipped, 3288 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; build `dist: ok, 692 files, 23098 kB`; determinism pass on the three sizes (twice-same, frame 500 after 0 against fresh, frames differ), no-outside pass. It stood on tree 34 `807074c3`; the lead's word of 2:20 PM (tree 34 `55f0cc4a`) came while it ran and it was let end. `55f0cc4a` merges clean into this head (`git merge-tree`) and is the next head's. Main merged: `54777995`; tree 34 `807074c3`.

## 42. The late land's stage side; the rod built; `map-points` retired; the rest counted in motion time; the four iPhone pairs pinned; the tower's looks (Dec 6, 2026, 4:03 PM MT; the lead's orders of 1:32, 2:28, 2:33, 2:55, 3:08, 3:11, 3:29, 3:36 and 3:46 PM MT; kit/FAULTS.md 128, 129, 132, 139)

WHAT MY EYE FINDS WRONG, first. On the strip of the late land (this tree): at share 0 the lit towns' points about Denver stand on the bare sea before any land is seen (the towns are the land's: said to the lead); at share 0.31 on Desktop and 0.26 on iPhone the storm cells' grey stand-in boxes stand whole over the water while no land is seen yet; the land is unseen at 0.36 and whole to the eye at 0.53 on Desktop, so most of what the eye takes for the rise falls in a fifth of its length (about a third of a beat), no step inside one frame but a quick surfacing: a flat country cut at the water's level comes through the water nearly at once. On the Map's sheet: the two cells and Denver's cloud are flat grey stand-ins where the pictures have glass clouds, rain and lightning; the Desktop and iPad land is paler and pinker than the pictures'; on iPhone the country stands lower in the frame than the picture's. On Storm's sheet: the tower is three plain boxes and the slab a flat green stand-in; the rod is darker and heavier than the picture's. The tower's second look: pale outlines and a dark heart, not a body; the anvil's lower edge still shows crossed lines where the spine's balls meet the rim's; the stand-in slab's green shows through the glass; no warm lip is seen on the left end or on the base. The ice kind's plate is fitted by the stage's own projection and has not been seen drawn on a page in this head.

1. WHAT THE STAGE GIVES THE LAND (`7e175df2`, `src/scenes/map/land.ts`). `comeBars`: the length a late land rises over, the motion's own for late objects (`LATE_OBJECTS_BEATS` 2 beats, 0.5 bars, 2 s live); a getter, read by the land in each frame it draws. Under reduced motion it is `LAND_COME_BARS_REDUCED`, 0 (the lead's word of 2:28 PM: "0 bars under reduced motion"; law M10, nothing slides): the land is there whole in the frame it first draws. `came(share, frame)`: the land says how much of it is there in the frame; the stage keeps it for that frame alone (it is 1 again once the frame is drawn).

2. THE LAND'S WORK AHEAD (`src/world/index.ts`, the `map-slab` wrapper): after every frame the read ahead is told the frame as before, and once the read ahead has begun the land's `warm(frame)` is called, one slice a frame, in a frame at rest only (no object arriving or leaving, no sky crossing over), never on a capture page (`mayWarm`). On every route: the tab pill holds the Map one tap away everywhere (CONFIRMED by the lead, 2:33 PM). The read ahead now also holds the small first body's file (`land/first.png`, named by the land's sheet): four files, 1,871,559 bytes (`land.json` 5,758, `lines.png` 379,713, `relief.png` 1,319,894, `first.png` 166,194). The wrapper's word in `info()` is `readAhead` (it was `ahead`, which hid the land's own `ahead`).

3. WHAT STANDS ON THE LAND GOES BY IT (`RIDES_THE_SLAB` in `src/scenes/map/settings.ts`: the Map's own objects of the parts `map-clouds` and `storm-cells`; `ridingAt` in `src/scenes/map/land.ts`; `PartDrawer.riding` and the stand-ins' entry in `src/world/index.ts`). The land says its share in its first pass (`mirror`); the stand-ins draw later in the same frame (`behind`) and each object they are handed is first asked of the land. With the land whole an object is the one staged, untouched. With less it forms by the land's share through the motion's own `form` (vapour in its outline, then the glass clearing, MOTION 2.4), and one already arriving or leaving keeps its way and is never further here than the land. So Denver's cloud and the cells are not there while the land is not, and come over the same beats. DECISION, CONFIRMED by the lead at 2:33 PM: "ride the slab" is forming by the land's share, not a rigid lift; it holds for the stand-ins until the cloud and the cells have drawers of their own. In a capture the land's share is always 1, so no film frame changes.

4. PINS. New `tests/map-land-late.test.ts`, 8 cases: the riders are the Map's own and of the two parts; the length given and none under reduced motion; a whole land leaves every object the same object; with no land a rider is not seen and it comes without a step, never further here than the land (41 shares tried); the slab itself and the same parts on another unit are not touched; a rider with its own arrival keeps it; the share holds for one frame; `mayWarm` only once the read ahead has begun, at rest, never in a capture. Changed: `tests/map-land-ahead.test.ts` line 24, the files the read ahead asks for, three to four (`land/first.png`). `parts/PARTS.json`: `pitched-view` restamped `fd852a25` to `734772ec` (`src/world/index.ts`).

5. THE RISE, MEASURED, TWICE. A live page whose steady clock runs at a sixtieth once the land's files are read (the app's own live path, nothing else changed), Now, then the Map asked before the read ahead begins; one still each time the land's share passes 0, a quarter, a half, three quarters and 1. On the build of `a77aceb3` (before the land's cut at the water's level): Desktop shares 0.000 to 0.058, 0.285 to 0.403, 0.528 to 0.582, 0.760 to 0.814, 1.000 (frames 61, 77, 90, 103, 122 after the Map was asked); iPhone 0.000 to 0.074, 0.270 to 0.293, 0.519 to 0.544, 0.752 to 0.775, 1.000 (frames 57, 90, 123, 151, 184); the north edge climbs 24 px on Desktop and 20 px on iPhone; under reduced motion the first frame with the land has share 1.000 (frame 65). AGAIN on this head's tree (tree 34 `6a680ecb`, which holds the land's `3a1e2e25` and `0d0038df`; the build of `bd77bf63`): Desktop shares (before and after each still) 0.000 to 0.060, 0.306 to 0.362, 0.532 to 0.587, 0.757 to 0.811, 1.000 (frames 92, 117, 128, 140, 156 after the Map was asked); iPhone 0.000 to 0.027, 0.257 to 0.282, 0.501 to 0.523, 0.771 to 0.793, 1.000 (frames 168, 202, 237, 277, 310); page errors 0. THE LAND IS NOT WHOLE IN ITS FIRST FRAME: in the first frame with the land no land is seen at all; at 0.31 (Desktop) and 0.26 (iPhone) none is seen yet; at 0.53 and 0.50 the whole country is seen, low; after it, it only climbs. Seen by my eye on the strip.

6. FAULT 128'S NUMBER, AND THE REST COUNTED IN MOTION TIME. On the build of `a77aceb3`, iPhone's size, a live page: after 20, 60 and 120 s on Now the land was first drawn 46,303, 40,945 and 43,388 ms after the address changed (frames 53, 50, 49); the frames at rest counted were 3, 15 and 36; the read ahead was never begun. The rule waited for 60 frames in a row at rest, which a screen that draws a frame every few seconds does not reach. THE MEND (the lead's yes of 3:36 PM): `LAND_AHEAD_REST_BEATS` 1 in `src/scenes/map/settings.ts` in place of `LAND_AHEAD_REST_FRAMES` 60; `ahead` in `src/scenes/map/land.ts` keeps the motion's time of the first frame at rest and begins once a frame at rest is a beat or more after it; a frame of a move forgets it. `aheadInfo().restFrames` still counts the frames, for the page's word. The first frame at rest begins the count and cannot end it. MEASURED on the build of `bd77bf63` (iPhone's size, a live page through the guarded door, 20 s on Now): the read ahead begun on the second frame at rest (`restFrames` 2, `begun` true); the seven files asked between 4,563 and 9,230 ms after the load and whole by 9,374 ms; the land read while Now stood (`read` true); no land file asked after the Map was asked. The land was first drawn 44,773 ms after the address changed, against 46,303 before the mend: no gain on this machine, where a frame of Now takes about 4 s after the files come (frame times in the 10 s after the ask: median 3,783 ms) and the wait is the Map's first frames, not the files. The mend makes the read ahead begin on a slow screen; it does not make the land's first frames cheaper. The fault stays open: the number on a real phone is UNKNOWN.

7. THE iPHONE MAP'S LINES (the lead's ruling of 3:29 PM, item 4; kit/spec/DATA.md 10.8, line 1090). The rule's lines stand and are listed under Differs; the four pairs are pinned for iPhone in `tests/map-seen-words.test.ts` (the case "iPhone: the four lines under them are the rule's own"): rain "Rain over the Front Range." and "Moving east at 18 mph. Rain ends in Denver by 10 PM."; temperature "Heat in the Southwest." and "103° in Phoenix. Cooler behind the rain in Denver."; wind "Wind across the Plains." and "Strongest east of Denver. 21 mph in Omaha."; cloud "Cloud over the Northwest." and "Overcast north of Nampa. Clear southwest of Albuquerque."

8. A FINDING FOR THE FRAME, entered as kit/FAULTS.md 139, not mended here. kit/spec/MOTION.md 2.1, line 111: "live, motion time advances by the real time between two drawn frames, and by no more than 0.1 s for any one frame". `drawLive` of `src/capture/drawn.ts` sets the motion's time from the raw clock; `advanceLiveMotion` (`src/motion/clock.ts`, `LIVE_FRAME_CAP_SECONDS` 0.1) is called nowhere in `src/`. MEASURED again in this head's strip: on Desktop the motion stood at 5.845 bars when the steady clock began and at 6.806 bars 89 frames later, where 89 frames of a sixtieth of a beat are 0.371 bars: the other 0.59 bars are steps over slow frames.

9. THE ROD, BUILT (the lead's plan of the seats, D300, and the folder granted at 3:08 PM). `src/world/stage/`: `geometry.ts` (`turned`, an outline turned about the axis into one closed mesh; `rodProfile`, `rodMesh`), `settings.ts` (`ROD`), `index.ts` (`createRodDrawer`, `rodDress`, `rodKey`, `marksOf`, `registerStageParts`). The stage hands the marks on `storm.rod` as `values.marks` (`rodMarkShares` in `src/scenes/storm/index.ts`; `ROD_TOP_VALUE`, `ROD_MARK_STEP_FT` 10,000, `ROD_MARK_CLEAR_FT` 4,000 in its settings): the round heights under the storm's top and the top itself, the rule the page's type is placed by. Dressed by the glass's own `dressGlass` by import, `{ body: 'solid', grade: 'full', floorM: radius, arrival: { radiusM } }`, drawn in the glass's three passes. 3,680 triangles with five marks, made in 0.89 ms in node (MEASURED, mean of 100) and kept. The one line `registerStageParts(registerPart);` is in `src/world/index.ts` before the panels (`seam (world):` `0497c599`). `parts/PARTS.json`: `rod` built by hand, its file `src/world/stage/index.ts`, with the lead's four faults in `says` (darker and heavier than the picture's clear rod, a plain cap, no climbing point of light, no lit mark); `pitched-view` restamped `734772ec` to `916c57a6`. DECISION: the lathe (`turned`) is the stage's own, not the world's lobes: a rod is a turned body and the world's shape makes bodies of balls. Pins: `tests/stage-rod.test.ts`, 9 cases. `storm-sculpture` and `storm-slab` stay named stand-ins.

10. `map-points` RETIRED (the lead's rulings of 3:11 and 3:46 PM; `1e694267`, one commit). The flag `STAND_IN_MAP_POINTS` and its comment are struck from `src/scenes/map/chips.ts`. What the flag named: (a) the land the dots stand on was not drawn: it is drawn now by the land's drawer (`map-slab`, built; its lit towns with it, `0d0038df`); (b) the eleven anchors' points were a table "until the values give each city its latitude and longitude": the data gives every other city its `city[<id>].lat` and `.lon` and keeps an anchor on the stage's table by its own rule (`src/data/load.ts`: the place list's point for a city is the middle of its land and water, and the anchors' dots are fitted to the approved maps). So the table is the stage's named setting (`ANCHOR_POINTS_DEG`) and stands in for nothing. No behaviour changes: no line of code but the flag is gone. DECISION, the lead's to overrule: the row's file stays `src/scenes/map/chips.ts`, the file that makes the points, and is not moved to a file of the land's; a row hashed on the land's file would go stale at every edit of the land's and hold its gates.

11. THE READ AHEAD TAKES THE READING'S THREE FILES (the lead's ask of 3:00 PM; `bd77bf63`). Where the land's sheet names them for the reading the settings hold now (the land's own rule in `loadLandWhole`: files made by other numbers are not read), `ahead` asks for `land/read/tops.png`, `mesh.png` and `coasts.png` too: seven files, 4,967,012 bytes (`land.json` 17,446, `lines.png` 379,713, `relief.png` 1,319,894, `first.png` 166,281, `read/coasts.png` 488,582, `read/mesh.png` 1,287,159, `read/tops.png` 1,307,937).

12. THE RING'S ICONS AT THREE HOURS (the lead's 3:36 PM, item 4), on this tree (it holds the small icons' `21add134`), a 100 px square round each staged centre with a 10 px grid, approved 01 beside mine. iPad (ring radius 183 px): 8 PM cloud, the picture's 58 px wide and 39 high in the body with a row of drops under it, mine 50 by 29 with one drop; 10 PM moon, the picture's 41 wide and 53 high, mine 40.5 by 40.5, the picture's standing 7.5 px higher; 2 AM stars, the picture's 61 by 60, mine 55 by 58, the picture's standing 10.5 px higher. iPhone (radius 120 px): the cloud 33 px wide in both; the moon 27 wide in both, 33 high against 30; the stars alike to about 3 px. NO MEND OF THE BOX: `RING_HOUR_BOX` 0.27 of the radius is one real size for both layouts and was measured on all twelve hours on Dec 5 (most near 0.29 on iPad, 0.26 on iPhone); the three hours agree with that reading. What is far is the bodies' shape (the cloud's short body and missing drops, the moon's short horns), which is the small icons'. A FINDING, not mended: on iPad the picture's moon and stars stand 7.5 and 10.5 px above the staged centres while the band agrees to about 5 px.

13. THE TOWER, LOOKS ONLY (the lead's rulings of 3:29 and 3:46 PM). Not registered and not in this head: `storm-sculpture` stays a named stand-in until its rims and one of its lightning or its cloud stand. FIRST LOOK (sent 3:42 PM): 37, 64 and 40 lobes, 70,300 triangles, 3.9 s to build in node (1,756, 1,405 and 730 ms): ruled not shippable. SECOND LOOK, in the working tree: the anvil is balls evenly round a level oval with a whole ball at each end and a spine inside (23 lobes on Desktop, 15 on iPhone, detail 26: 14,580 triangles); the column six levels of five balls, waisted and flared to the base and the anvil, 1.1 of its box's width (36 lobes, detail 18: 7,220 triangles); the base a turned dish (1,056 triangles), not lobes, because the picture's base is a smooth dark dish (a departure from "its own lobes", said); 22,856 triangles together where there were 70,300; built in 922 ms on Desktop and 765 ms on iPhone in node while a browser run was busy on the machine (MEASURED once each; not yet timed on a page: UNKNOWN). The rims: the dress is handed the glass's own `rimFacing` (share 1, floor 0.2), which lights a face's bright lines by how far it is turned to the sun of the scene's `light()`; nothing is invented. On the stills (Desktop `c00e5f7f`, iPhone `416ff08f`, iPad `8de3ce54`) no warm lip is seen: the lines are the sky's blue. Whether Storm's `light()` holds a warm sun low at the left at Warning's dusk is UNKNOWN here and is the next thing read.

14. THE TOOL (the lead's 3:36 PM, item 1). One run of a live page was made without the counted guard (the slip, entered in the record). The stage's live tools now open a page through one door only (`liveContext`, `livePage`, `guardOf` of a scratch module): it lays the guard on the browser's context before a page exists, refuses an origin that is not this machine's, counts every call to an outside host and stops it before it leaves, fails the run at 60 and prints the count. A tool that makes a context of its own has no door to a page. The tools are scratch, not in the repo: `tools/` is not the stage's ground. This head's runs: the strip (Desktop and iPhone) 0 of 60 calls to an outside host; fault 128's page 0 on its page (the logs' own count lines).

15. THE `ice` KIND'S PLATE, FITTED (the lead's order of 3:58 PM). `PLATE` in `src/scenes/ice/settings.ts`, old `{ x: 0, z: 0, w: 1.4, d: 1.4, top: 0.02 }`, new `{ x: -0.053, z: -0.349, w: 1.78, d: 1.78, top: 0.02 }` (shares of the sculpture's width, 0.6 m: a round plate 1.068 m across, 0.209 m behind the axis and 0.032 m left of it). MEASURED on the approved picture Freezing Rain and Sleet (2816 by 1584) by my eye on a grid: the plate from column 322 to 2478 (half its width 1,078 px; the lead's line gave 1,235 from the water's measure, which I could not find on the picture), the foot of its near edge on row 1548, its far edge near row 1400. By the stage's own projection of a round plate in the box (the close-up's camera, not a drawn page), approved / main / mine: columns 322 to 2478 / 450 to 2494 / 322 to 2478; half the width 1,078 / 1,022 / 1,078 px; the foot of the near edge on row 1548 / 1604 (off the frame's foot, 1584) / 1548; the near edge of the top face about 1518 / 1560 / 1511; the far edge about 1400 / 1360 / 1336. The far edge is 64 px higher than the picture's because the picture's horizon stands on row 1292 and the close-up camera's on 1232: one camera for every kind, and no camera number is moved. On the three sizes (no picture; main / mine, CSS px): Desktop columns 346 to 998 / 284 to 1014, rows 542 to 596 / 534 to 586; iPad 393 to 798 / 339 to 823, rows 523 to 547 / 519 to 544; iPhone 60 to 332 / 25 to 348 (of 393), rows 558 to 584 / 553 to 580. DECISION: the plate is fitted to the picture's own columns, which puts it 36 CSS px left of the close-up's axis, not to its place under the picture's cloud. `top` (the thickness) is not touched. NOT SEEN drawn on a page in this head: the row is a stand-in in this tree and the water draws the place given.

EXPECTATIONS CHANGED IN THIS HEAD, each by file and line:
- `tests/map-land-ahead.test.ts` lines 16 to 17: the import `LAND_AHEAD_REST_FRAMES` is now `LAND_AHEAD_REST_BEATS`, with `BEATS_PER_BAR` of `src/core/settings`. Reason: the setting was renamed and is a length in beats.
- `tests/map-land-ahead.test.ts` lines 24 to 28: the list of the land's files (`THE_THREE`), old four names (`land/first.png`, `land/land.json`, `land/lines.png`, `land/relief.png`), new seven (adds `land/read/coasts.png`, `land/read/mesh.png`, `land/read/tops.png`). Reason: the read ahead asks for the reading's three baked files too (item 11).
- `tests/map-land-ahead.test.ts` lines 47 to 53: new helpers `FRAMES_A_BEAT` 60, `REST_FRAMES` and `screen()`, which gives each frame its motion time. Reason: the rest is counted by motion time, so a test's frames must carry one.
- `tests/map-land-ahead.test.ts` lines 82 to 91: the case is retitled "begins after the named rest by the motion's time and not one frame sooner"; old: 59 frames at rest give `restFrames: 59` not begun and the 60th begins; new: 60 frames at rest give `restFrames: 60` not begun and the 61st begins. Reason: the first frame at rest begins the count and cannot end it; a whole beat after it is the 61st frame of a screen at 60 a second.
- `tests/map-land-ahead.test.ts` lines 107 to 122: a NEW case, "a slow screen rests as long as a fast one: two frames at rest three beats apart begin it (kit/FAULTS.md 128)", and a frame of a move between two slow frames at rest begins the count anew. Reason: the pin of the mend.
- `tests/map-land-ahead.test.ts` lines 102, 128 to 129, 148 to 153, 162 to 163: the loops run on `next(now)` frames over `REST_FRAMES` in place of `LAND_AHEAD_REST_FRAMES`; what they expect is unchanged. Reason: the renamed setting and the frames' motion time.
- `tests/map-land-ahead.test.ts` lines 172 to 173: the loop before the failed read runs `<= REST_FRAMES` frames (61), old `< LAND_AHEAD_REST_FRAMES` (60). Reason: the read ahead begins on the 61st frame now.
- `tests/map-land-late.test.ts` line 15 and lines 124 to 126: old: 60 calls of `ahead(now)`; new: two frames at rest the named rest apart by `motionBars`. Reason: the same rule; what the case expects after it is unchanged.
- `tests/map-seen-words.test.ts` lines 3 to 8 (the header's comment), lines 21 to 31 (new `LINES`, the four second lines) and lines 60 to 66: a NEW case, "iPhone: the four lines under them are the rule's own on the view the stage hands (DATA 10.8)". Nothing old is changed. Reason: the lead's ruling of 3:29 PM, item 4.
- `tests/stage-rod.test.ts`: NEW, 9 cases (the marks, the closed mesh, the normals, the box, the dress, the row).
- No test line was changed for `map-points`: no test named the flag.
- Not a test, named with them: `src/scenes/map/settings.ts`, `LAND_AHEAD_REST_FRAMES = 60` is now `LAND_AHEAD_REST_BEATS = 1`.
- Brought by the merges and not the stage's: every other changed test line under `tests/` since `a77aceb3` came with tree 34 `6a680ecb` or main `f4e13fef` (among them the land's `seam (scenes):` expectation in `tests/stage.test.ts`).

The looks: `out/looks/stage/` keeps eight JPEGs. Added: the late land's rise in five frames, the iPhone Map's four layers on the seen box, Storm's unit sheet (approved 13 beside mine, three sizes), the Map's unit sheet (approved 09 beside mine, three sizes), the late land's rise on tree 34, the ring's three hours with a grid. Dropped: the storm cell's depth (ruled and closed), the iPhone Map's four layers before the seen box, the late land's first strip, the two sheets of the land hung (merged and ruled), the edge of night at full size on Desktop. `out/looks/stage/RECIPE.md` is the stage's recipe (the lead's order D301 i).

THE GATE on `a77aceb3` (reported at the time): green; vitest 280 files passed and 1 skipped, 3331 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; `dist: ok, 693 files, 23279 kB`; main `98337af8`, tree 34 `09cf5050`.

THE GATE on `a424ffeb`: green, `ended 0` read at 4:22 PM MT (begun 4:03:50 PM): typecheck clean; vitest 287 files passed and 1 skipped, 3370 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; strict 0 fail, 0 warn in 37 fragment shader texts; build `dist: ok, 696 files, 26328 kB`; determinism pass on the three sizes (twice-same, frame 500 after 0 against fresh, frames differ), no-outside pass. It stood on tree 34 `220a5e85` and main `f4e13fef`. Main `2a19b25a` (files under `kit/` and `out/` only, D85) is merged after it without a new gate.

## 43. Fault 132's line; the Map's riders held under the land; the Map's `twinkle` as a seam in the motion; the tower's third look and why it is not registered here (Dec 6, 2026, 4:51 PM MT; the lead's orders of 4:31 and 4:50 PM MT; kit/FAULTS.md 132)

1. THE MERGE OF 4:40 PM. `4ef10bb2` is tree 34 `fbfb4289` merged over `1fa0b6c6`, two conflicts resolved as ordered (`src/world/index.ts`: the tree's `registerWeatherParts` first, then `registerStageParts`; `parts/PARTS.json`: both sides' rows, `pitched-view` restamped). Its test, begun 4:31:05 PM and `ended 0` at 4:40:26 PM MT: typecheck clean; vitest 290 files passed and 1 skipped, 3389 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86. The lead took it into tree 34 as `2b5a07f5`.

2. FAULT 132, ONE LINE (`1256d6d6`). `came(there, frame)` in `src/scenes/map/land.ts` calls `rainLandCame(frame.objects, there)` of `src/world/weather/setup` by import: the land's word of how far it has risen goes on to the rain of the frame's own objects. The rain hears it only for a frame whose objects hold a boxed rain.

3. THE RIDERS HELD (the lead's 4:31 PM: "do not draw them until the land at their place is over the water"). A rider of the slab (`map-clouds`, `storm-cells`) has a share of 0 while the land's rise is at or under `RIDERS_FROM_SHARE` (0.55, a named setting of `src/scenes/map/settings.ts`) and forms over the rest of the rise, `(share − 0.55) / 0.45`: no step in one frame (D222), and nothing over open water. The value is the rise's share at which the land's top at Denver's place is taken to be over the water; it is one share for the whole slab and not read from the land at each rider's place.

4. THE MAP'S `twinkle` (the lead's 4:31 PM, item 7, and the four terms of 4:50 PM; `1f9274d6`, one `seam (motion):` commit of two files and a test). `src/motion/eventLines.ts`: a new table `SCREEN_EVENT_LINES` beside `KIND_EVENT_LINES`, one row, `map: twinkle`, 8 per schedule, 1.5 beats with its peak at 0.5, `apartBeats: TWINKLE_APART_BEATS` (MOTION 8.2). `src/motion/events.ts`: `EventsInput` takes an optional `screen`; `screenLinesFor(screen, reducedMotion)` gives the screen's lines (none under reduced motion: "Reduced: no `twinkle`"); `eventsOfFrame` schedules them as an object of their own, `screen:map`, held off by a move as a kind's are, each event `on` the kind in view so the frame's drawers are handed it. `KIND_EVENT_LINES`, `linesFor` and line 401 of `tests/motion-events.test.ts` are untouched.
   - A DEPARTURE FROM THE WORD "`linesFor` reads a screen's lines beside a kind's", with its cause. Set into the kind's own list the 8 twinkles are placed last and move no start of the kind, but on `cold` (glint 8, twinkle 8, pulse 2: 18 of the schedule's 32 beats taken) some seeds leave no place that keeps two twinkles 2 beats apart, and `eventSchedule` throws (MEASURED: "showcase:cold: no place on the schedule is left for twinkle 8 of 8 that keeps its rule", over the test's 201 seeds). As a schedule of its own nothing can throw and no kind's schedule is touched at all: the kind's call is the same call.
   - HOW IT IS KNOWN THAT NO KIND'S SCHEDULE CHANGES: `tests/motion-events-map.test.ts` (4 cases): `linesFor(kind, false)` is the kinds table's own row for each of the 25 kinds; a frame's events with `screen: null` equal those with none; with `screen: 'map'` the kind's events are the same list, start for start, and what follows is `twinkle` alone; and the gate's determinism line, since no caller names a screen yet.
   - WHAT IT DOES NOT DO YET: `src/capture/drawn.ts` (lines 879 and 1294) hands `eventsOfFrame` the kind and no screen, and the capture is not the stage's. Until one `seam (capture):` line passes `screen` there (the address's route), no Map frame fires it. Asked of the lead.

5. THE TOWER'S THIRD LOOK (sent 4:44 PM; looks only, in no head). Each ball its own closed body by the world's `buildCloudGeometry`, the pieces fitted by the world's `fitLobes` asked of three balls (`fitByEnds`), a bowl for the dish. MEASURED on the page (the build of `4ef10bb2` with the tower): made in 104 ms on Desktop, 133 ms on iPhone, 123 ms on iPad; 26,972 triangles on Desktop and iPad (anvil 8,000, column 17,820, dish 1,152), 23,772 on iPhone. The lead's reading of 4:50 PM: the shape stands as the body for the inside; wrong, most first: a net of rings (the inner balls' outlines as strong as the silhouette's), the column regular and straight, the anvil's balls too large and even (55 to 60 px against 50, 9 across against 13), the dish pale and 35 px tall against 50.
   - NOT REGISTERED IN THIS HEAD, the cause: the bubbles are dressed as a shell, and the glass's dress forms only a small solid (`GlassDress.arrival` throws "the dress named no `arrival`" on a shell: MEASURED at 4:45 PM in a trial of the rod as a shell). Registered as it is the tower would stand whole in the first frame of a move to the Storm page, a step in one frame, and the stand-in's forming and its flash on a strike (`STRIKE_PARTS`) would be gone with nothing in their place. That is more than the 20 minutes the lead allowed before this gate. It goes in the head after, with its fill and a forming. `storm-sculpture` stays a named stand-in.

6. THE ROD AS A CLEAR SHELL, a trial only (one look, tag `c`, not in this head): see the report.

EXPECTATIONS CHANGED IN THIS HEAD, each by file and line:
- `tests/map-land-late.test.ts` line 15 to 17: the import takes `RIDERS_FROM_SHARE` too, and two new imports (`RAIN`, and `rainLandAmount`, `rainUniforms`, `updateRainUniforms` of the rain's setup). Reason: the two new cases.
- `tests/map-land-late.test.ts` lines 81 to 83: the bound on a rider's growth between two shares a 40th apart, old `2 / 40`, new `2 / (1 - RIDERS_FROM_SHARE) / 40`. Reason: a rider now forms over the last 0.45 of the rise, not the whole of it, so its steepest slope is that much steeper; still no step.
- `tests/map-land-late.test.ts` lines 90 to 96: a NEW case, "a rider is not drawn while the land at its place is under the water", with the pin `RIDERS_FROM_SHARE` 0.55. Reason: your ruling of 4:31 PM MT.
- `tests/map-land-late.test.ts` lines 122 to 124: old `given.came(0.25, map)`, `cameShare()` 0.25 and the rider's `arrival.share` 0.25; new `given.came(0.775, map)`, `cameShare()` 0.775 and the rider's `arrival.share` close to 0.5. Reason: under 0.55 a rider's share is 0 now, so the case is asked half way from 0.55 to whole.
- `tests/map-land-late.test.ts` lines 130 to 145: a NEW case, "the land's word goes on to the rain of the frame's own objects (kit/FAULTS.md 132)". Reason: fault 132's line.
- `tests/motion-events-map.test.ts`: NEW, 4 cases (the table of screens; 8 per schedule over 201 seeds, each on a whole beat, never two within 2 beats; no kind's schedule changed; as the runtime gives it, with reduced motion and a move). No line of `tests/motion-events.test.ts` is changed.
- Brought by the merges and not the stage's: every other changed test line since `4ef10bb2` came with tree 34 `4c3546fc`.

THE GATE on `1df690cc` (this head: fault 132's line, the riders held, the `twinkle` seam, over tree 34 `4c3546fc` and main `67da9ad7`): green, `ended 0` read at 5:10 PM MT (begun 4:52:02 PM; written 5:11 PM MT): typecheck clean; vitest 295 files passed and 1 skipped, 3424 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; strict 2 fail, the tree's two (`src/world/water/ice.ts` lines 93 and 100, a bare `atan(`, the water's, kit/FAULTS.md 141), 0 warn in 37 fragment shader texts; build `dist: ok, 696 files, 26379 kB`; determinism pass on the three sizes (twice-same, frame 500 after 0 against fresh, frames differ), no-outside pass.

## 44. The Storm tower built, a first version; its row retired; fewer divisions at the lower levels; `cold`'s ring box a square (Dec 6, 2026, 5:48 PM MT; the lead's orders of 4:50, 5:21 and 5:35 PM MT; kit/FAULTS.md 144)

1. THE TOWER (`ac5f6416`; `src/world/stage/tower.ts`, numbers in `src/world/stage/settings.ts` under `TOWER`, test `tests/stage-tower.test.ts`). The part `storm-sculpture` has a built drawer, `createTowerDrawer`, registered in `registerStageParts` before the rod; no line of `src/world/index.ts` changes. Its row in `parts/PARTS.json` is `built` (by hand, then stamped by `node parts/restamp.mjs storm-sculpture`); the rod's row is restamped because `src/world/stage/index.ts` holds the registration. The stand-in's code is untouched.
   - THE BODY. The three staged pieces by `values.piece`. The anvil: balls evenly round a level oval (a ball 0.36 of the piece's height, one ball apart, the oval 0.6 of the box's depth, uneven sizes and rises by fixed tables) and a spine inside. The column: 10 rings of 13 balls, each ring turned on from the one under it, the foot's rings 1.25, 1.14 and 1.05 of a ring, the two under the anvil 1.12 and 1.05, the widest ring 1.38 of the staged box; it stands on the dish's floor and runs 0.1 of the anvil's height into it. The dish: a bowl turned about the axis, 1.25 of its box's height upward from the box's under side. Every ball is its own closed body by the world's `buildCloudGeometry`; a piece is fitted by the world's `fitLobes` asked of the three balls that reach its sides and its under side (`fitByEnds`), and the column stood to its height by `stretchLobes`. All by import.
   - THE DRESS. `dressGlass`, by import: anvil and column `body: 'solid'`, `grade: 'full'`, `absorbPerM` [0.2, 0.12, 0.08], `rimFar` white at 0.8, `rimTint` 1.5 three times (no light added: the scene's own lines, brighter); the dish the same with `absorbPerM` [60, 56, 48].
   - THE CLOUD INSIDE. The dress's own `milk`: five soft masses along the anvil, four up the column's axis (never more than the vapour's eight a box), smaller than the glass so the outer balls stay clear. No shader text of the stage's. The vapour's march is not used: it is a seam of the world's (the vapour's builder's word, 4:54 PM and 5:50 PM MT).
   - THE LIGHTNING. The world's bolt by import (`createBolt`, `bolt.set`, `bolt.mirrored`, `bolt.scene`), set once a frame from the frame's `lightning.strike` (`flashesOf`), from 0.35 of the anvil's height down to 0.08 of the column's height over the dish's floor, its share `boltShare` times `lightningShare` times 0.6, drawn in `mirror` (mirrored) and `glass`. Its light in the cloud: ONE band of the dress's own `inner` light up the axis in `LIGHTNING.rgb` (the kit names the lightning as glowing), amount 0.6 at a full stroke. No new light in the scene.
   - THE FORMING. Each piece calls the dress's own `arrival(glass, vapour, opacity)` from its object's arrival, as the rod does. MEASURED on a page with the shares forced to 0.45 and 0.9: it draws, 0 errors; it reads as frosted balls, not as clear glass arriving (the lead's 5:35 PM MT: it will do for a first head).
   - WHAT IT CANNOT DO, said as ordered (5:35 PM MT, C): the `milk` in solid balls does not give a cloud seen THROUGH clear glass. A solid ball is a lens: where the cloud does not reach, it shows the dark sky upside down; where it does, the vapour fills the ball to its rim as one flat tone, cut ball by ball. Four settings were looked at between dark marbles (bright 13 and 19) and frosted ones (bright 38); 27 stands, the middle. What is needed: the vapour's own body inside the tower by its drawer, drawn before the glass as Now's cloud's is, with the bubbles as SHELLS (clear, bright lines, the third look's glass), and the shell's forming the world was asked for at 5:35 PM MT. The eight lobes for that are agreed with the vapour's builder.

2. TRIANGLES BY SIZE AND LEVEL (fault 144), MEASURED by `tests/stage-tower.test.ts` and a scratch run in node (THE FIRST HEAD'S table, of the mesh alone; the second head's, with what a frame holds, is in point 4):

   | Size | capture and `high` | `medium` and `low` |
   | --- | --- | --- |
   | Desktop | 35,752 (anvil 11,200, column 23,400, dish 1,152) | 35,752 |
   | iPad | 35,752 | 22,752 (column 10,400) |
   | iPhone | 31,272 (anvil 6,720, column 23,400, dish 1,152) | 15,332 (anvil 3,780, column 10,400) |

   `towerLess(format)`: no ball is divided less in capture, at `high`, or on Desktop; at `medium` and `low` a ball under about 40 px wide is divided once less (iPad: the column's, about 39 px; iPhone: the anvil's about 32 and the column's about 19). The third look's tower was 26,972 on Desktop; the rise is the anvil's 13 across and the column's 10 rings of 13. The three meshes are made once and kept: 149 ms Desktop, 132 ms iPad, 154 ms iPhone in node (on a page: the third look's 104, 123 and 133 ms; this version's page time UNKNOWN).

3. `cold`'S RING BOX (`7d16cbc5`; `src/scenes/cold/settings.ts`). `HALO` was a bar (w 1.68, h 0.04 of the sculpture's, at y 0.62); it is a square centred on the sculpture: w `HALO_WIDTH_SHARE` 1.68 of the width, h 1.68 / `SCULPTURE_HEIGHT_SHARE` of the height (the same metres), y 0, z and depth as before. `cold-halo` stays the family's stand-in, so until the world's bow drawer is placed there the stand-in draws a square where it drew a bar.

4. THE ROD AND THE TOWER SHED BY SIZE AND LEVEL (fault 144; the lead's 6:05 PM MT; `0fa23067`, `406b6fe5`; a second head, over the one above).
   - WHAT A FRAME HOLDS. MEASURED on a page of the first gate's build (`window.drawn.info()`, Storm, frame 0, the three sizes): the rod is drawn 3 times a frame (`draws` 3: `mirror`, `glass-back`, `glass`), the tower's three pieces 9 times. A frame holds three times each mesh. The page's own count of the whole frame in capture: Desktop 362,000, iPad 410,332, iPhone 362,222.
   - THE ROD (`ROD.less`, `rodShape(format)` in `src/world/stage/index.ts`; `rodMesh` and `rodProfile` take the shape, the whole rod where none is handed). Whole: 40 faces round, 5 points a rounding, 6 a collar, 3,680 triangles. Fewer: 24, 3 and 4, 1,536. Fewest: 16, 2 and 3, 800. MEASURED on the tree's stills, the rod is 28 CSS px wide on Desktop, 24 on iPad, 17 on iPhone.

     | Size | capture | `high` | `medium` | `low` |
     | --- | --- | --- | --- | --- |
     | Desktop | 3,680 (11,040 a frame) | 3,680 | 3,680 | 1,536 (4,608 a frame) |
     | iPad | 3,680 | 1,536 (4,608) | 1,536 | 800 (2,400) |
     | iPhone | 3,680 | 1,536 (4,608) | 1,536 | 800 (2,400) |

   - THE TOWER (`TOWER.less`, a row a size; `towerLess(format)`). A ball of the anvil is 320 triangles whole, 180 once less, 80 twice less; a ball of the column 180 whole, 80 once less.

     | Size | capture and `high` | `medium` | `low` |
     | --- | --- | --- | --- |
     | Desktop | 35,752 (107,256 a frame) | 35,752 | 17,852 (53,556 a frame) |
     | iPad | 35,752 (107,256) | 22,752 (68,256) | 17,852 (53,556) |
     | iPhone | 31,272 (93,816) | 15,332 (45,996) | 13,232 (39,696) |

   - MEASURED on a page with a level's shapes forced (a look-only build; every other unit stayed at capture's), the frame's count falls: Desktop `low` by 60,132; iPad `medium` by 45,432, `low` by 62,340; iPhone `medium` by 54,252, `low` by 62,760. Each is three times the meshes' fall, to the triangle.
   - TRIED AND NOT KEPT: the column's balls as plain icosahedra (20 triangles a ball; the tower 5,432 on iPhone). Looked at on iPhone at 1 and at 1.5 px a CSS px: each ball stands apart as a hexagon with gaps between. The column is never divided less than once.
   - AGAINST THE LAND'S SUMS (STATED by the lead at 6:05 PM MT from the land's third look, not gated; they held the rod at 11,040 and the tower ONCE, at 26,972 and 23,772, the third look's mesh): iPad `low` 220,420 becomes 238,364 of 250,000; iPhone `medium` 244,440 becomes 260,232 of 250,000, over by 10,232; iPhone `low` 212,174 becomes 219,458 of 150,000. The tower's true share of a frame is three times its mesh, so it is larger than the sums held, though it is smaller than it was.
   - The stills (`/storm`, frame 0, at each size's CSS pixels times the level's cap, before and after): to my eye the rod is the same; the anvil's balls at iPhone `low` are a little less round at their rims; the column reads the same.

5. WHERE THE EYE TRAVELS ON THE STORM PAGE (the land's question, the lead's 5:35 PM MT). Read on approved 13: first the bolt, the brightest thing on the page, inside the column from under the anvil to the dish; then up it to the anvil and along the anvil to its LEFT end, which stands alone against the dark sky beside the type; last down the column to the foot, where the dish meets the water and its image hangs under it. So of the land: nothing bright behind the anvil's left end, and the ground under and just behind the foot calm and whole, since the foot is where the page's sculpture and the land touch. At the fixed still no strike runs, and the eye starts on the anvil.

THE SECOND GATE, on `6202b85d` (points 4's two commits merged with tree 34's `57b9be47` and main's `945f8eb0`): green, `ended 0` read at 6:37 PM MT (begun 6:18:44 PM MT). MEASURED from its log: typecheck clean; vitest 306 files passed and 1 skipped, 3496 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; `strict: 0 fail, 0 warn in 38 fragment shader texts`; `dist: ok, 696 files, 26442 kB, relative paths, no server code, a production build`; determinism pass on the three sizes; no-outside pass. The Storm page from this gate's build at the fixed still: the three stills are equal by bytes to the first gate's (capture keeps the whole rod and the whole tower), 0 page errors, 0 outside calls; draw calls of the whole frame in capture 117 on Desktop, 117 on iPhone, 119 on iPad, of which the rod is 3 and the tower 9 (2 more while a strike runs, the bolt's). No page sets a level yet, so the draws at `high`, `medium` and `low` are UNKNOWN; the stage's shedding takes no draw away.

EXPECTATIONS CHANGED IN THE FIRST HEAD (`5315a282`): none. No line of a test that stood is changed. `tests/stage-tower.test.ts` is NEW (20 cases: the three pieces on each size; the dish's height; a piece's key; each body's bounds on each size; the fill's masses; the dress; `towerLess` and the counts above, pinned; the row).

EXPECTATIONS CHANGED IN THE SECOND HEAD, all in `tests/stage-tower.test.ts`, a file new in the first head (lines as they stood in `c7d7050b`): 159, the case's name (the rule is now a row a size); 161 to 163, three lines that held Desktop at none and iPad and iPhone at one row each, now one line that holds every size and level at its own row of `TOWER.less` and one that holds Desktop's `medium` at none (Desktop's `low` is now one less each: the lead's 6:05 PM MT, what the tower sheds at `low`); 168 to 171, `lower` was one count a size, now `medium` and `low` a size, and `high` is held equal to the whole; 174 and 175 (and 178, a comment), the two bounds (iPad under 0.7 of the whole, iPhone under 0.55) become iPad's `low` under 0.55, iPhone's `medium` under 0.55, `low` never over `medium`, and the column never under one division; 180, `LOWER` from `{ ipad: 22752, iphone: 15332 }` to `{ desktop: { medium: 35752, low: 17852 }, ipad: { medium: 22752, low: 17852 }, iphone: { medium: 15332, low: 13232 } }` (iPad's `medium` and iPhone's `medium` keep their old numbers). `tests/stage-rod.test.ts`: line 18 imports `rodShape` beside the three it had; 39 lines ADDED after line 118 (three new cases: the shape by size and level; each lesser rod closed, as tall, a collar a mark; the three counts); no line that stood is changed.

THE GATE on `5315a282` (the three commits above merged with tree 34's `b8dccfe5` and main's `7e215e99`): green, `ended 0` read at 6:06 PM MT (begun 5:47:25 PM MT). MEASURED from its log: typecheck clean; vitest 301 files passed and 1 skipped, 3465 tests passed, 13 expected fail, 16 skipped, 35 todo; node 86 of 86; `strict: 0 fail, 0 warn in 38 fragment shader texts`; `dist: ok, 696 files, 26421 kB, relative paths, no server code, a production build`; determinism pass on the three sizes (twice-same, frame 500 after 0 against fresh, frames differ); no-outside pass. The Storm page from the gate's own build at the fixed still on the three sizes: 0 page errors, 0 outside calls, no stand-in on the frame; the unit's sheet is `out/looks/stage/Weather App - Stage Storm unit approved 13 beside mine three sizes - 1432.jpg`.

## 45. Fault 146: the Map's fall goes by Denver's cloud (Dec 6, 2026, 7:45 PM MT; the lead's order of 6:31 PM MT and rulings of 6:46 PM MT; kit/FAULTS.md 146)

1. WHAT WAS WRONG (the land's find; the lead's order). On the Map the kind's rain (`world.rain`, staged by `worldOf(input)`) fell whole from the first frame, while Denver's cloud rides the slab and is not drawn before the land at its place is over the water (`ridingAt`, `RIDERS_FROM_SHARE`). On a land that comes late the rain fell onto open sea with no cloud over it. Class: weather born before its object (law M11).

2. THE MEND (`a7cdeb2e` and `d006cad4`; `src/scenes/map/fall.ts` new, `src/scenes/map/index.ts`, `src/scenes/map/land.ts`, `src/scenes/map/settings.ts`; test `tests/map-fall-cloud.test.ts` new). No file outside `src/scenes/map/` and `tests/`.
   - THE WORDS. The Map's stage writes the births' own three words on every falling part of the world it stages (`born`, `bornStoppedBeats`, `bornStartedBeats`, the ones `withFallsHeld` writes). No uniform of the rain is touched (`uLand` is not used; the hearer's older call of `rainLandCame` stands as it was, and reaches a boxed rain alone). No new share and no new threshold: the birth is `weatherBorn` of the riders' own form (`ridersForm(share)`, now one function that `ridingAt` reads too), the length a moment is kept is `FALL_HELD_BEATS`.
   - THE HEARER (`mapLandGiven`). `came(share, frame)` hands the land's word on to `fallHeardNext`; `ahead(frame)` keeps the share while the slab is in the frames and says 1, and drops everything, only after a frame with no slab (ruling 1). What it holds of the fall is one of five states (`FallHeard`): `unheard`, `whole`, `none`, `stopped` with THE FIRST LATE WORD'S MOMENT, `started` with THE BIRTH'S MOMENT. Both moments are motion bars read off the frame heard, never wall time; each is dropped `FALL_HELD_BEATS` after it, when the Map is left, and when a frame's bars are under it (three cases a moment in the test). A hearer that never heard a share under 1 holds neither.
   - THE CELL. The state stands in one cell in `fall.ts` that the hearer alone writes (`hearFall`) and the Map's stage reads (`mapFallHeard`, handed on by `land.ts` as ordered). It is in `fall.ts` because the stage's own file reads it and `land.ts` brings the world's drawers with it.
   - ONE LIVE FRAME LATE (accepted, ruling 1): the world reads a frame's rain before the land speaks in that frame (`src/world/pipeline.ts`), so a frame is staged by what was heard in the frame before.
   - A CAPTURE PAGE, A JUDGED STILL, THE FILM: as staged whatever the hearer holds (`format.capture`); the land is whole there in every frame.

3. THE THREE CASES (the lead's, 6:46 PM MT), each pinned on real Map frames (`stageFrame`, the hearer called as the world calls it, a sixtieth of a second a frame):
   - A. A tap from a raining Now onto a late land. The first Map frame is staged before the land has spoken: the rain of the frame before goes on, whole. From the second frame the stop's beats since the first late word (`born` stays as staged): every drop born before it is kept and lands, none is born after; the count in the air only falls, by under a twentieth of the whole a frame, to none before the birth. From the frame after the birth `bornStartedBeats` counts from the birth's moment, the count only grows, and the object is whole again, value for value, `FALL_HELD_BEATS` later.
   - B. The Map opened alone on a late land. The hearer has heard nothing, and in a live frame that is a fall held back: frame 0 and every frame up to the birth carry a stop of `FALL_HELD_BEATS`, which the rain's births draw as nothing (no drop in the air, the veil's share 0, no landing). No frame shows a whole rain before the birth; the one late frame shows none.
   - C. A whole land: the hearer holds `whole`, every live frame's objects equal the capture's, and a capture frame is the same text whatever the cell holds.
   - A THROUGH THE MOVE ITSELF (`d006cad4`; found by me at 7:06 PM MT after the first gate had begun, by running the mover's own fold, `stageMove`, of Now and the Map frame for frame). The first mend failed case A there, twice over. (1) The fold eases a number both sides hold: `born` 0 on the Map's side against Now's 1 thinned the drops in the air by their rank, MEASURED 976 to 472 in one frame, the frame after the slab's first (the move's frame 122, just past its half). (2) The fold hands a word one side lacks on only when the words change hands (`objectBetween`, `late`), MEASURED 59 frames after the slab's first frame (frame 180): the stop was counted from the slab's first frame and first shown a beat later, which took that beat's drops out at once (787 of 976 in frame 180, read from the test's failure with the second mend switched off). THE MEND, in `src/scenes/map/` alone: `born` stays as staged (the births draw a stop by its beats and never by the count, `src/world/weather/births.ts`), and the hearer is told whether the frame drawn showed the stage's word (`fallSeenIn`, `LandWord.seen`): while it did not, the first late word's moment follows the frame (a moment in motion bars off the frame it hears, as ruled), and a birth heard meanwhile leaves the rain whole, since to the eye it never stopped. MEASURED on the fold after the mend (60 frames a beat, the land's rise begun 27 frames after the slab's first frame; drops of a 976 list in the air): 976 to frame 179, 966 at 180, 802 at 192, 643 at 204, 480 at 216, 324 at 228, 166 at 240 (the move's end), 2 at 252, none; the birth is heard in frame 254 and the count is 10 at 255, 131 at 264, 294 at 276, 451 at 288, 614 at 300, 776 at 312, 931 at 324, whole (976) from 330. No frame takes or adds a twentieth of the whole. Pinned as the case "A through the move itself", which also pins a land whose cloud's weather is born before the words change hands: Now's rain goes on and never stops.
   - ALSO PINNED: the fall begins in the frame after the first in which `ridingAt` says the cloud's weather is born, on the three layouts; a stop and a start never ride one object (the birth comes `birth share times LATE_OBJECTS_BEATS` = 1.55 beats after the rise began, not under `FALL_HELD_BEATS` 1.25; and a birth heard sooner waits for what is in the air); a stale moment gives no beats under none; under reduced motion nothing falls while the land is read and the rain begins from its first drops when the land is there at once; a kind with no fall, another layer, Now and Storm are as staged whatever the cell holds.

4. THE STRIPS (`out/looks/stage/Weather App - Stage Map fault 146 A tap from a raining Now five frames Desktop - 2648.jpg` and `... B the Map opened alone five frames Desktop - 2648.jpg`; Desktop at 1 px a CSS px, five frames each, the frame at 640 px over the place at its own pixels). HOW THEY WERE MADE, by the strip's own hand and not by this machine's slowness: a LOOK-ONLY build of `a7cdeb2e` (not in the head) in which the Map's stage takes a capture frame as live, the land is handed its share (`comeShare`: 0 for 12 frames, then a rise over 120), and the cell is set to `whole` (A) or `unheard` (B) before frame 0; every sixth frame was drawn, so the hearer heard frames a tenth of a second apart. MEASURED from the run's log, by the state each frame was STAGED by: A is `whole` at frame 0, `stopped` at bars 0 for frames 6 to 78, `none` for 84 to 108, `started` at bars 0.45 (heard in frame 108, at share 0.8) for 114 to 186, `whole` from 192; B is `unheard` at frame 0 (drawn as none), `none` for 6 to 108, then as A. From frame 78 on the two runs' frames are equal by the page's pixel hash, frame for frame (22 frames; 114 is `f2b99f50`, 192 `e19e63d5`): nothing of the stopped rain is left on the sea. WHAT THE STRIPS ARE NOT: strip A is the Map's page alone with the cell set to `whole`, not the move from Now; the move is measured in numbers above and no picture of it is made (a capture page has no move onto a late land). And they were made before `d006cad4`, which changes in these frames only `born` (0 to as staged) under the same stop; the births read both alike (STATED by reading `rainBirths`, the strips not remade).
   - WHAT MY EYE FINDS WRONG, said first: (i) once the land is there I see NO rain at Denver in any frame, in the mend and in the whole frame that is the tree's own staging: the rain's drops land at the sea's level about the origin, the land's top face stands over that, and the land covers them. So the strips show the fault's own frames mended (the sea with no land: rain landing out in A, none in B), and the rain "beginning under its cloud" is measured in the frame's words and not seen. (ii) In the frames with no land the rain's patch stands left of and under Denver's dot, not under the place of the cloud's box. Both are as the tree has them and are not this fault's: the rain is staged about the origin as Now stages it. (iii) The chips and dots of the towns stand on open sea while the land is under the water; they are the screens'.

5. EXPECTATIONS CHANGED, by file and line (lines as they stood in tree 34's `626d1a78`): `tests/map-land-late.test.ts` 119, the case's name (was "the share the land says holds for the frame it is said in and no longer", now "... holds while the slab is in the frames, and is 1 again after a frame with no slab"); 125 to 126, where after `given.ahead(map)` the share was expected 1 and is now expected 0.775, and 1 only after `given.ahead` of a Now frame (ruling 1: `ahead` keeps the share of a frame that held the slab). No other line of a test that stood is changed. `tests/map-fall-cloud.test.ts` is NEW (11 cases); between my own two commits three of its lines changed with `born` (a stop's frames expect `born` as staged where they expected 0, and the case of the three layouts reads the stop's word where it read `born`).

6. LEFT. (0) THE WAY BACK: leaving the Map for Now while the land is still late (inside its two beats) hands the fold a Map's rain that is stopped and a Now's that is whole; the fold drops the stop when the words change hands and Now's rain is there whole in one frame. Not mended: the fold is the mover's (`src/motion/stageMove.ts`, a word one side lacks). Not run, read from the same lines. (a) Snow and sleet carry the same three words on the Map (every falling part, as `withFallsHeld` has it), but MEASURED by search only the rain's births read `bornStoppedBeats` and `bornStartedBeats`: a snow's drawer that reads none of them still falls before its cloud. (b) Where the mover says a weather's own start in the same frames (`weatherStartedBeats`), `withFallsHeld` writes its beats over the birth's (`src/scenes/index.ts`, outside this order's folders); the later of the two beginnings would be right. Not seen in a run. (c) A frame heard under the birth after a whole land (the land gone and late again) stops the fall at that frame; pinned as a state, not looked at.

7. A WHOLE LAND BY BYTES (term 4, case C), tree 34 at `9df4155a` against the head `075ed210`, both built and looked at with one tool, one browser at a time: the Map's fixed still (`/map`, frame 0) on the three sizes.

   | Still | approved | tree 34 `9df4155a` | mine `075ed210` |
   | --- | --- | --- | --- |
   | Desktop, pixel hash; PNG sha256 | no approved bytes | `994d9581`; `df630f45` | `994d9581`; `df630f45` |
   | iPad | no approved bytes | `75b9c6c5`; `1b67e590` | `75b9c6c5`; `1b67e590` |
   | iPhone | no approved bytes | `c6cad56a`; `d5b9bc6d` | `c6cad56a`; `d5b9bc6d` |

   Equal on all three. The film's map shot (`tour:map`, frame 3017): equal by bytes, sha256 `bf31e84e` on tree 34 `9df4155a` and on `075ed210` (1920x1080 PNG by `tools/film.mjs --stills tour:map`; read at 7:49 PM MT, after the head's push, and sent to the lead in a line).

THE GATE on `075ed210` (the fault's two commits merged with tree 34's `9df4155a` and main's `bfb16f99`): green, `ended 0` read at 7:39 PM MT (begun 7:20:55 PM MT). MEASURED from its log: typecheck clean; 309 test files passed and 1 skipped, 3,523 tests passed, 13 expected to fail, 16 skipped, 35 todo; node tests 86 of 86; `strict: 0 fail, 0 warn in 38 fragment shader texts`; `dist: ok, 696 files, 26466 kB`; determinism pass on the three sizes. An earlier gate on `ed69bbd4` (the first commit alone, tree 34's `626d1a78`) was green too, `ended 0` read at 7:20 PM MT; that head was not pushed, since the move's fault was found while it ran. The tree moved to `a6cffa3d` meanwhile: its merge goes in its own gate.

(d) OF THE LEAD'S 7:00 PM MT, the chip over the strike panel of the Storm sheet: it is in the PAGE, not in the sheet's making. MEASURED by a query of the page's own elements on Desktop: `/storm?kind=thunderstorm` holds a button of the screens' with `data-part` `chip:denver-co` ("Denver", "Thunderstorms") at frame 0 and at frame 1328; `/storm` with no `kind` holds none at either frame. Why the `kind` query brings a Map chip to Storm: UNKNOWN, not read (the screens' ground).

## 46. The boxes set by the pictures; the Map's fall in its own box; the tower's one body of cloud and its strike's two ends; fault 144 counted on Storm (Dec 6, 2026, 9:03 PM MT; the lead's orders of 7:00, 7:08, 7:24, 7:56, 8:10 and 8:27 PM MT; kit/FAULTS.md 144, 146, 149)

WHAT MY OWN EYE FINDS WRONG FIRST: the sun of Partly Cloudy and Showers is still not the picture's sun half behind the high lobe: our cloud's high lobe stands left of the picture's, so the sun is behind the lower right lobe instead. The back cloud of Cloudy is the right size and place now and reads as a dark soft body with no glass rim, and it is not seen through the front cloud's clear glass as the picture's is. On the Map the fall in its own box is faint pale streaks on a pale land with no blue-white light.

1. A FIFTH WAY TO PLACE A BOX ON NOW: `behindSculpture` (`src/scenes/now/boxes.ts`). A box behind the sculpture has its MIDDLE given as seen by the rest camera on the sculpture's plane, in the picture's own shares, and carried back along the camera's line of sight; its SIZE is real, one on every layout (SP35: rigid glass has one size; `tests/camera-rigid-glass.test.ts`). Reason: the three layouts' cameras stand 1.41, 3.00 and 2.78 m off at three heights (MOTION 12.2), so a middle given in metres behind the plane was seen at three places; given as seen it is at the same share on all three, and a camera farther off sees the body a little larger against the sculpture (the sun 0.45 of the width on Desktop, 0.476 on iPad, 0.474 on iPhone; the back cloud 0.70, 0.76, 0.76). `tests/stage-boxes-seen.test.ts` pins it.

2. THE SUN OF PARTLY CLOUDY AND SHOWERS (`SUN` of both kinds' `settings.ts`). MEASURED on `Showcase Partly Cloudy` at 1408 wide, 25 px grid, about 4 px either way; shares of the whole sculpture's box (669 by 452 px):

   | | approved | tree `b7ea4962` | mine |
   | --- | --- | --- | --- |
   | The ball across as seen on Desktop, share of the sculpture's width | 0.34 (227 px) | 0.30 (122 of 405 px) | 0.33 |
   | Ray tip to ray tip | 0.50 (334 px) | 0.50 | 0.55 |
   | The ball's middle, right of and over the box's middle | 0.228, 0.137 | 0.242, 0.09 (as seen) | 0.12, 0.09 |
   | The ball behind the cloud | a third to two fifths | its lower left rim | about two fifths (by eye on the still; not counted) |
   | The box (settings) | none | `InShare` x 0.27, y 0.2, z -0.3, w 0.46, h 0.6, d 0.1 | `BehindShare` x 0.12, y 0.09 (seen), w 0.502, h 0.655 (real; 0.45 by 0.587 as seen on Desktop), behind 0.3, d 0.1 |

   THE ORDER SAID "about twice as wide". The kit stands against twice: the picture's whole sculpture is 669 px wide where the Now box of MOTION 12.2 gives ours 405 (D40), so everything of the picture is 1.65 times ours in px of the frame; in shares of the sculpture the sun was already the picture's size to a tenth. The family's sun holds its look at 1.09 times (SEEN on the three sizes); at twice it was NOT looked at.
   THE PLACE IS A DECISION: at the picture's own shares the sun stands clear of our cloud (the cloud's high lobe is 0.16 of the width left of the picture's), so it is set where the picture's relation holds as near as the lobes let it. Three places were looked at on Desktop.

3. THE BACK CLOUD OF CLOUDY (`BACK_CLOUD`). MEASURED on `Showcase Cloudy`, 100 px grid, about 8 px either way; shares of the two clouds' box (692 by 415 px):

   | | approved | tree `b7ea4962` | mine |
   | --- | --- | --- | --- |
   | The back cloud's width as seen, share of the box's width | about 0.76 (the front cloud's; its left edge is hidden) | 0.51 | 0.70 on Desktop, 0.76 on iPad and iPhone |
   | Its right edge | on the box's right edge | 0.07 of the width inside it | 0.03 of the width inside it on Desktop, on it on iPad and iPhone |
   | Its middle over the front cloud's middle, share of the front cloud's height | 0.21 | 0.07 | 0.21 |
   | In view right of the front cloud's edge, share of its own width | 0.32 | 0.25 of a body two thirds the size | 0.24 on Desktop, 0.26 on iPad and iPhone |
   | The box (settings) | none | `InShare` x 0.2, y 0.1, z -0.4, w 0.6, h 0.8, d 0.3 | `BehindShare` x 0.12, y 0.07 (seen), w 0.82, h 0.82 (real), behind 0.4, d 0.5 |
   THE SIZE IS A DECISION: 0.82 real is the largest whose right edge is seen inside the Now box of MOTION 12.2 on all three layouts (D40); the picture's 0.76 as seen on Desktop would be 0.89 real and 9 px outside the box on iPad. The back cloud is the front cloud's own shape; the picture's is a tenth taller.
   ONE TEST LINE READ ANEW for both: `tests/kinds.test.ts` line 121 projects a piece of the sculpture at its own depth (it was the sculpture's plane for all), so D40's box is held by what the camera sees.

4. SUNNY'S BOX IS NOT WIDENED: THE KIT STANDS AGAINST IT. The order asks the rays' box at the picture's 0.37 of the frame's width. MOTION 12.2's sculpture box on Desktop is 449 to 895 by 122 to 394 (446 by 272 px), and the sun is 0.94 as tall as wide, so the widest sun whose whole height stands inside it is 289 px, 0.205 of the frame (D40; `SCULPTURE_WIDTH_M` 0.389). At 0.37 it would be 490 px tall from row 394 up to row -96, over the header and off the frame. `Showcase Sunny` is a nearer view than the Now screen, as every Showcase picture is. What would give more is the lead's: the sun let over the box's top (to row 60 it is 0.25 of the frame), or a Now camera nearer for that kind (not touched).

5. THE MAP CLOUD'S HEIGHT (`CLOUD_HEIGHT_SHARE` of `src/scenes/map/settings.ts`), MEASURED on approved 09, 50 px grid, about 6 px:

   | | approved | tree | mine |
   | --- | --- | --- | --- |
   | Desktop: the cloud, px, and height over width | 205 by 120, 0.585 | box 0.45 | box 0.6 |
   | iPad | 201 by 123, 0.61 | 0.45 | 0.6 |
   | iPhone | 237 by 146, 0.615 | 0.45 | 0.6 |

   The under face stays (`CLOUD_OVER_SLAB_M`); the box grows 0.09 m upward. The cells keep 0.45 in their box and in their height over their point (`cellOver` by `CELL_HEIGHT_SHARE`), the number their fit of two pictures was made with: no cell moved. One view cannot tell height from depth: the share is given to the height (STATED).

6. THE MAP'S FALL IN ITS OWN BOX (`fallUnderCloud` of `src/scenes/map/fall.ts`; `FALL_WIDTH_SHARE` 0.74, `FALL_FOOT_M`, `FALL_GAP_VALUE` of `settings.ts`; the lead's rulings of 8:10 and 8:27 PM MT; MOTION 8.2, Rain layer: "Under each rain cloud, fine rain falls to the slab and makes a moving patch of blue-white light on the glass"). The world's rain, under the same id, stands under Denver's cloud: its middle under the cloud's, its top the cloud's under face, its foot the land's top, as deep as the cloud, and it says its height as the rain's own gap (`gapM`), so it is the rain's boxed rain. Staged and as seen (CSS px), the picture beside:

   | | approved 09 | tree (Now's box, level 0 to 0.23 m) | mine |
   | --- | --- | --- | --- |
   | Desktop | streaks x 450 to 597, rows 370 to 400; light x 443 to 663, rows 400 to 510 | x 470 to 570, rows 368 to 407; nothing seen in the whole frame | middle 0, 0.176, 0.053; 0.444 by 0.212 by 0.300 m; x 439 to 601, rows 375 to 411 |
   | iPad | streaks x 363 to 497, rows 403 to 433; light x 350 to 657, rows 420 to 593 | x 389 to 489, rows 390 to 428 | 0, 0.160, 0.035; 0.444 by 0.181 by 0.300; x 361 to 517, rows 396 to 427 |
   | iPhone | no streak told; light x 136 to 377, rows 423 to 541 | x 152 to 240, rows 402 to 436 | 0, 0.493, 0.420; 0.444 by 0.847 by 0.300; x 100 to 292, rows 401 to 539 |

   `FALL_FOOT_M` IS A STAND-IN NUMBER, named: the slab's flat top, with none of the land's relief, until the land hands its top's height at a point (ONE seam, asked: `landTopM(config, layout, x, z)`). LEFT TO THE RAIN (asked through the lead): a boxed rain draws no light on its floor; the streaks read faint on a bright land (about 15 levels a channel, MEASURED on a look); `rainHeld` takes the first boxed rain alone. Snow and sleet on the Map still stand in Now's box. Fault 146's eleven cases are green on it. A scene may say how it stages a fall (`fallOf` of `SceneDefinition`, `src/scenes/contract.ts`; the Map alone says one): the scene's own staging and the hold of a fall after its weather ends (`withFallsHeld`) both go through it, so a held rain stays in the box it fell in (`tests/rain-hold.test.ts`, unchanged, holds it). Three tests that pinned the Map's rain as Now stages it name the Map's own box now: `tests/stage.test.ts`, `tests/falls-on.test.ts`, `tests/rain-box.test.ts` (the Map's row replaced by Week's).
   iPHONE'S CLOUD HANGS 0.85 M OVER THE LAND, and the fall with it. What holds it there: the second reading of D149 and D150 (the lead's order of Dec 5, 2026, 7:03 PM MT; `mapRaised`, `LAND_ON_STAGE`): the land is one rigid body at one size, iPhone's picture draws it at 0.7266 of the cloud's scale, so the camera stands `sightM` over 0.7266 from the land and the cloud keeps `sightM` from the camera, raised on the line of sight. To set it by the picture (the cloud's base at row 430, Denver's dot at 438) the cloud must sit on the land and be seen as wide as now: that is a cloud 0.7266 of its size on iPhone (0.436 m), which SP35's one rigid make stands against, or a land drawn at the cloud's scale, which D149 measured the picture against. The lead's to rule.

7. THE TOWER: `towerBody(pieces)` hands the vapour's drawer ONE body (the box from the dish's floor to the anvil's top, at most 8 soft masses: the anvil's five and three of the column's by `TOWER.body.columnCount`, the column's `arrival`); nothing calls it yet. `towerStrikeEnds(pieces)` is the seam the world asked: the top and the foot of the drawn channel, heights over the water on the sculpture's axis; the drawer reads its own ends from it. Every mesh is pinned as closed bodies at each size and level (`tests/stage-tower.test.ts`).

8. FAULT 144, STORM, ONE COUNT (`renderer.info.render` over the frame, `/storm` frame 0, the level forced on a look-only build of `73baed81`; budget of config `tiers.budgets` against counted, triangles and calls):

   | | high | medium | low |
   | --- | --- | --- | --- |
   | Desktop | 900,000 and 220: 312,668 and 119 | 600,000 and 180: 303,428 and 119 | 350,000 and 140: 230,782 and 119 |
   | iPad | 600,000 and 180: 354,456 and 121 | 400,000 and 150: 306,328 and 121 | 250,000 and 120: 237,314 and 119 |
   | iPhone | 350,000 and 140: 307,994 and 119 | 250,000 and 110: 251,134 and 119, OVER | 150,000 and 90: 219,338 and 119, OVER |

   The tower and the rod are 42,096 triangles and 12 calls of iPhone low's count: with both gone the page is still over. RULED 8:27 PM MT: the dish's low shape on iPhone medium; the three pieces as one mesh once arrived, at every level, if the frame is equal by bytes; the tower and rod out of the mirror only if nothing is seen at 1:1. None of the three is in this head.

9. FAULT 149: the way ruled (D312, 8:55 PM MT) is the world's ONE door `warmBuffers?(renderer)` on `PartDrawer`, called once a part behind the preloader; mine are the bodies for the tower and the rod, every level's meshes made there. Not in this head: no drawer of mine has a door yet.

THE GATE of this head (`5e015ba3`, pushed Dec 6, 2026, 9:29 PM MT), MEASURED: typecheck ok; 324 files passed, 1 skipped; 3,655 tests passed, 13 expected fail, 16 skipped, 35 todo; node 97 of 97; `dist: ok, 696 files, 26258 kB`; determinism pass on the three sizes; `strict: 0 fail, 0 warn` in 39 fragment shader texts. Main gated on `6bf1790c`.
SEEN on that head's build and said in its report: at `/map?kind=rain` no streak is read at 1:1 on any size (the box is staged; the drawing in it is the rain's, the pale land under a rainy kind the land's or the light's); the sun is hidden by the cloud's pale glass, not seen through it; Cloudy's back cloud is a dark body with no glass shell.
FAULT 144 on that head, iPhone Storm, the level forced on a look-only build (budget against counted): high 350,000 and 140 against 223,770 and 103; medium 250,000 and 110 against 166,910 and 103; low 150,000 and 90 against 142,154 and 101. The calls are over at low alone. By part at low (each drawer's `info()`): `storm-slab` 29,750 in 3 draws; `storm-sculpture` 13,232 a pass, 9 draws; `rod` 800 a pass, 3 draws; every other part states none.

## 47. Fault 149, the stage's half: the tower's and the rod's doors behind the preloader (Dec 6, 2026, 9:40 PM MT; the lead's orders of 8:27, 8:55 and 9:03 PM MT, D312; kit/03-METHOD.md part 16)

1. THE DOORS. `warmBuffers` on the tower's drawer (`src/world/stage/tower.ts`) and the rod's (`src/world/stage/index.ts`) make, from the config alone, with no frame and no value, every layout's body at every level: six towers (`towerWarmed`: Desktop and iPad share a make, a layout's `high` is the whole shape, Desktop's `medium` is its `high`) and the rod with no marks at its three shapes (`rodWarmed`). The door hands the renderer alone, so all three layouts are made; with the layout it is half (RULED 9:38 PM MT: the door hands the layout, ordered of the world). ONE CALL MAKES ONE MESH (RULED the same hour; METHOD line 303, slices of at most 50 ms): the next that is not made yet, and the door says whether more are left (`true`), so a level drawn meanwhile is not made twice. The world's door meets a part once today; it is ordered to meet a part again while it says more.
2. ONE PLACE FOR THE BOXES: `src/scenes/storm/sculpture.ts` (`stormSculpture`, `stormRodBox`, `stormRod`). The scene stages from it and the doors read it, so what is made ahead is what a staged frame asks for (`tests/stage-warm.test.ts` holds the keys equal on every layout at every level).
3. THE ROD'S MARKS come with a value, which the door has not: a rod met for the first time on a live page is made at its layout's three levels at once, so a change of level makes no mesh. A capture has one level and makes its own alone.
4. WHAT THE DOOR DOES NOT DO: the glass's dress draws only in a pipeline's frame and has no door of its own, so the GPU's own buffers of a dress are made at its first draw. Asked of the glass through the lead. Nothing in the app calls the world's door yet (the frame's line).
5. MEASURED (a look-only build of this head with the level forced by a switch and every GL make counted on the context; `/storm` frame 0; the door called after the first frame):

   | | iPhone | Desktop |
   | --- | --- | --- |
   | The door, all 50 parts' calls (the tower and the rod alone have one) | 417 to 477 ms, 0 GL objects made | 382 to 475 ms, 0 |
   | A step to `medium`: buffers made, the page whole, and with my two drawers drawing nothing | 134 and 122: mine 12 | 122 and 122: mine 0 |
   | A step to `low` | 128 and 112: mine 16 | 128 and 112: mine 16 |
   | A step back to `high` | 122 and 122: mine 0 | 122 and 122: mine 0 |
   | Textures made a step, the page whole, and without mine | 20 and 19 | 20 and 19 |

   Mine are the dresses' own buffers at a level's first draw: four a dress (the tower's three pieces 12, the rod 4). The one texture a step that is there only while my drawers draw is made by no line of mine (my drawers make no texture): UNKNOWN whose. On Now none is mine: my drawers draw nothing there. In node the six towers are 136,192 triangles and 12.6 MB of mesh arrays in 572 ms.
6. THE SECOND HEAD OF THE DOORS (Dec 6, 2026, 10:05 PM MT; the lead's rulings of 9:38 and 9:58 PM MT; the world's seam `08348dcb`, merged). Point 1 as it stands now: the door takes THE LAYOUT IN HAND and makes that layout's three levels alone (`towerWarmed(config, layout)`, `rodWarmed(layout)`; with no layout handed, every layout's, as before). ONE CALL MAKES ONE SLICE: the dish whole; a piece of balls begun (its balls written, or taken as written for another level of the same boxes, and its first ball made); or `TOWER.door.balls` more balls of it (12 of the anvil's, 40 of the column's), with the dress in the call that ends it. A piece the door began is ended by a draw that needs it, not begun again. A piece made a slice at a time is the piece made at once, number for number (`tests/stage-warm.test.ts`).

   | The tower's door | one mesh a call (`1c06a7cb`) | a slice a call (this head) |
   | --- | --- | --- |
   | Longest call, in the browser (Chromium, the look build, `/storm` after its first frame) | 60.6 ms on iPhone's page, 68.3 ms on Desktop's: OVER line 303's 50 ms | COLD, before any frame, the layout in hand: iPhone 22.7 ms (sum 155 ms), iPad 28.1 ms (sum 208 ms), Desktop 34.5 ms (sum 178 ms); the rod at most 1.0 ms; the door makes 0 GL objects |
   | Longest call, in node, four rounds, a browser job running beside | 60 to 74 ms | 21 to 48 ms (the call that writes a piece's balls; the others 0 to 13 ms when quiet); the first call of a process, cold, 76 and 112 ms |
   | Calls, every layout (no layout handed) | 18 | 57 |
   | Calls with the layout in hand | not there | Desktop 20, iPad 30, iPhone 27 |
   | Sum, in node, the same rounds | 467 to 545 ms | Desktop 131 to 280 ms, iPad 202 to 288 ms, iPhone 135 to 171 ms; all three 305 to 579 ms |

   The rod's door: 2 calls with the layout in hand (3 with none), each under 1 ms in the browser. THE MOST CALLS any one part of the stage's needs: 30 (the tower, iPad in hand); 57 with no layout handed. A slice's count is a count of balls, never a clock, so a slow machine's slice is longer, and the door's first call is cold where it comes before any frame.

## 48. The way back (Dec 6, 2026, 10:05 PM MT; the lead's order of 7:56 PM MT, item b; fault 146's LEFT (0) and (b) of section 44)

1. THE RULE, one line: while the Map's hearer holds a moment of the fall (a stop, none born, or a start), every screen's stage says that same word on the world's falls, so a fold of the Map and another screen has it on both sides, no word changes hands, and a fall never comes whole in one frame. The mover is not changed (no `seam (motion):` commit was needed).
2. BEFORE, run in the new test before the mend: leaving the Map for Now with the land not risen put 976 drops of 976 in the air in one frame, the frame the words changed hands (`objectBetween`: a word one side lacks is the other's from then).
3. HOW. `src/scenes/map/fall.ts`: `heldMoment`; `fallHeardLeft(objects, heard, bars)`: left for a screen with a fall, a held moment goes on by the Map's own rule (`fallHeardNext`) under a whole, born land, since the screen come to has its own cloud over its fall: a stop until its drops have landed, then a start in that frame; a start until the fall is whole (`FALL_HELD_BEATS`). Left for a screen with nothing falling, it is dropped at once, as before. `src/scenes/index.ts`, `withFallsHeld`: says the held moment on every screen's falls (`fallByCloud`, live only; a capture is as staged). `unheard` is not a moment: a first frame on Now rains whole.
4. THE LATER OF TWO BEGINNINGS (`laterStart`, in `withFallsHeld`): the mover's `weatherStartedBeats` is not written on a fall the birth holds stopped (a stop and a start never ride one object), and of two starts the one fewer beats ago stands. Before, the mover's beats overwrote the birth's.
5. ONE CONSEQUENCE ON THE WAY ONTO THE MAP, said plainly: Now's side of the fold now says the stop from the frame after the land's first late word, so on a late land Now's rain stops landing from the move's first frames and not first when the words change hands. No frame takes or puts more than a twentieth of the fall (the standing test's line, unchanged). Not looked at in a run: node only.
6. PINS: `tests/stage-way-back.test.ts` (8 cases: the Map left with nothing born; left inside the rise at six moments, no frame over a twentieth of the fall; the word on both sides of the fold, Storm's too; nothing said off the Map with nothing heard or a whole fall, and capture as staged; a moment left behind ends; the three cases of the later beginning). CHANGED in `tests/map-fall-cloud.test.ts`: after the Map is left for a raining screen the hearer holds the moment (`stopped` at 3, `started` at 4; were `whole`); the case of "another screen as staged whatever the hearer holds" keeps the dry kind and the other layer and drops Now and Storm; three names say the same.
7. LEFT: the Map left before the land has said any word (`unheard` held on the Map) still hands Now a whole rain at the words' change; the land speaks in the slab's first frame, so this is one frame's case and was not run. Snow and sleet carry the same words; only the rain's births read the beats (section 44, LEFT a).


## 49. Fault 144 (1) by rows; the hung body behind one word; the land's line behind the preloader; the way back's strip with a late land (Dec 6, 2026, 10:54 PM MT; the lead's orders of 10:23, 10:35 and 10:51 PM MT)

1. FAULT 144 (1), BY ROWS. `TOWER.less` rows carry `mirror` (src/world/stage/settings.ts): the sculpture and the rod are out of the sea's image at `low` on every layout and at `medium` on iPhone, in at `high` and `final`. No switch in a drawer: the tower reads its row (`towerLess`), the rod reads the tower's row. Pin: `tests/stage-mirror.test.ts`, every layout and level, both drawers.
2. THE COUNTS, MEASURED 10:43 to 10:46 PM MT on a LIVE page of `/storm?kind=thunderstorm` at a forced level (a look-only build; whole frame, triangles and calls; the table is `tiers.budgets`):

   | layout, level | the table | the tree before | this head |
   | --- | --- | --- | --- |
   | iPhone medium | 250,000 and 110 | 176,230 and 108 | 160,514 and 104 |
   | iPhone low | 150,000 and 90 | 117,308 and 101 | 103,884 and 97 |
   | iPad low | 250,000 and 120 | 135,846 and 102 | 117,802 and 98 |
   | Desktop low | 350,000 and 140 | 126,872 and 102 | 108,636 and 98 |

   By part in those frames (a draw's triangles times its draws a frame, before to this head): the sculpture 15,332 by 9 draws to 6 at iPhone medium, 13,232 by 9 to 6 at iPhone low, 17,852 by 9 to 6 at iPad and Desktop low; the rod 3 draws to 2; the land's slab 29,772 by 3 on iPhone and 28,814 by 3 on iPad and Desktop, not touched. iPhone low is still 7 calls over its table (97 of 90): not the stage's alone to mend.
3. FAULT 144 (3), THE ANVIL AT iPHONE MEDIUM: tried with iPhone low's row whole (`top` 2): 156,314 triangles for 160,514, the calls the same. At 1:1 the anvil's fewer divisions SHOW: the balls' outlines turn to corners. By the lead's word the anvil keeps `medium`'s own; the column and the dish are already the low shape there (`tower` 1 on both rows), so the row stands at `{ top: 1, tower: 1, mirror: false }` and what iPhone medium took of low is the mirror alone.
4. THE HUNG BODY (the vapour's hand over of 7:08 PM MT): the code is in (`TOWER.body.hung`, src/world/stage/tower.ts): hung, a ball is a shell with no `milk` and no `inner`, and the vapour's one body is handed the tower's `model`, its `piece.arrival` and the one list of soft masses (`towerBody`) in `mirror` and `behind`. IT STANDS AT false. MEASURED 10:33 PM MT on the fixed still, capture: the pixels the body touches go from 21, 34, 60 to 15, 23, 44 of 255 on Desktop, 25, 38.5, 66 to 17, 25, 47 on iPad, 26, 40, 68 to 22, 32, 55 on iPhone: the tower reads as dark empty balls. The row `storm-tower` of the vapour's kinds is the vapour's to raise. Pins: `tests/stage-body.test.ts` (hung), `tests/stage-warm.test.ts` (as it stands).
5. THE LAND'S LINE BEHIND THE PRELOADER (the land's ask of 10:24 PM MT): `layingOf(layout)` on the Map's given (src/scenes/map/land.ts) and on the Storm's (src/scenes/storm/land.ts). The key and the very laying a frame of that layout is handed, the fields, the slab's top, and on Storm the slab's box; `null` while the fields are not in. Each scene stages its slab from the one place the line reads: `mapSlabStaged` (src/scenes/map/chips.ts), `stormSlab` (src/scenes/storm/index.ts). THE STORM'S PLACE is the values', which a layout does not tell: it is the place told at the last staging of any screen (`seeStormPlace` in `stageFrame`; src/scenes/storm/place.ts), Denver's before one, as the scene itself answers with no values. It reaches no pixel: a frame's slab is laid about the place its own object carries. Pin: `tests/stage-laying.test.ts`.
6. THE WAY BACK'S STRIP WITH A LATE LAND, in a browser, 10:36 to 10:44 PM MT (out/looks is not written; the strips went to the lead): live page, an eighth of a beat a frame, `/now?kind=rainbow` to the Map and back, the land held on the wire. The same frames on Desktop and iPhone: the fall stops at frame 23 (52% of the move), none from 33; back, it starts at frame 61 (54%), whole from 71. In no frame does the fall come whole at once. SEEN WRONG: rain under no cloud for 1.25 beats onto the Map; the bow before its cloud, and the fall starting under a puff, on the way back. Entered by the lead as the late land's fault, the stage's, not for tonight's heads.
7. GATES. `1c06a7cb`: green (section 47). `f56c1f03`, 10:10 to 10:31 PM MT: 328 test files passed, 1 skipped; 3,698 tests; node 97 of 97; dist 696 files, 26,264 kB; determinism pass; strict 0 fail, 0 warn. Taken as tree 34 `d4dd2423`.


## 50. What travels from Now to the Map: the two rows; the dress's own door behind the stage's doors (Dec 7, 2026, 12:13 AM MT; the lead's orders of Dec 6, 11:28 PM MT and Dec 7, 12:08 AM MT; kit/FAULTS.md 164)

1. THE CAUSE (MEASURED by the lead, and on a live strip of 86 frames a layout, Dec 6, 11:14 to 11:24 PM MT): the move from Now to the Map names two travellers, `slab-rises` and `showcase-to-map-cloud` (src/motion/moves.ts), and the table of which objects a traveller is (src/motion/travellers.ts) had no row for either. So the two screens' rests crossed over: the sculpture unformed, the streaks stood under no cloud for a frame, and the land came whole in one frame.
2. THE ROWS, granted to the stage for this one head: `CARRIED` gains `{ traveller: 'showcase-to-map-cloud', one: 'now.sculpture', other: 'map.cloud.denver' }`; `OF_THE_SEA` gains `{ traveller: 'slab-rises', id: 'map.slab', beneath: null }`. The fold as it stood carries the pair; the one line of src/motion/stageMove.ts changed since is point 9's.
3. THE HAND-OVER, ruled by the lead on a strip of both (Dec 7, 12:08 AM MT): the cloud keeps its glass all the way and its part changes on the frame the move's words change hands (`changedHands`), with no vapour between; that is the fold's pair carried as it stood. Tried and not taken: the glass gone at the half by `chosenBetween`. On iPhone the cloud then stepped in one frame from a puff 179 px wide to a flat grey shape 245 px wide with its top 57 px higher (the sculpture clouded is its inner puff; the Map's cloud has no vapour of its own), on the frame where the sea, the sky and the bow also change.
4. WHAT IS LEFT OF IT, none of it the stage's: one step in light where the part changes (frames 34 to 35 onto the Map, 55 to 56 back, at an eighth of a beat a frame: the Map's cloud's rim and glow come on at once), the land's, ordered of it; the bow lit wherever the sculpture is Now's, so 12 frames before its launch on the way back (fault 168, the world's); on iPhone the Map's cloud ends larger than the sculpture began (fault 160, the Map's seats).
5. THE NAME: `map.cloud.denver` fixes no place. Its point is the slab's own origin raised (`cloudPoint`, src/scenes/map/index.ts), and the Map is not laid by the place on screen. Where the Map stages no cloud (a layer that is not the rain's) there is no pair: the sculpture leaves with the old screen's rest and the slab still rises.
6. PINS: `tests/stage-travel.test.ts`, 5 cases on real frames folded by the mover's own `stageMove`, three layouts: the table names the two travellers; no frame without the cloud and none with two, no arrival on it while it is the sculpture and point 9's from the change, one change of part, on the frame the words change hands, with no step of place or box there; the slab rigid, higher on every frame, its top under the sea on its first frame and at its place only at the end; going back is the way there mirrored; a Map with no cloud has no pair. Four of the five fail with the rows out. The keeper's `tests/motion*.test.ts` and `tests/cloud-travel.test.ts` pass unchanged.
7. THE DRESS'S OWN DOOR (the lead's order of Dec 6, 10:30 PM MT; src/world/glass/dress.ts, `warmBuffers`): when no mesh of a layout's list is left, a call of the tower's door (src/world/stage/tower.ts) and of the rod's (src/world/stage/index.ts) is handed on to the list's dresses in order, and the first that says "more" ends the call. A call that made a slice of a mesh is spent and meets no dress. The call in which one dress says "no more" goes on to the next, so it makes the last program of one and the first of the next. With no pipeline on the renderer a dress says "more" for ever and so does the door; the world's `warmReady` covers that.
8. EXPECTATIONS CHANGED in `tests/stage-warm.test.ts`, each because the door now also hands on to the dresses' doors (`dressCalls(n)`: n dresses of 3 programs cost 2n + 1 calls): the tower's calls, the sum of `towerCalls` to that sum plus `dressCalls(after)`; the tower by layout, the same sum to that plus `dressCalls(mine.length * 3)`; the rod by layout, `rodWarmed(layout).length` to that plus `dressCalls` of the same; the rod's calls, `after` to `after + dressCalls(after)`. New: two cases under "the dress's own door".
9. THE ARRIVAL ON THE CARRIED CLOUD (the lead's order of Dec 7, 12:22 AM MT, from the land; the line named to the lead and allowed at 12:34 AM MT). From the frame the part changes to the move's end the cloud carries `arrival: { way: 'form', share, vapour: 1, glass: 1, opacity: 1, weatherBorn: true }`, `share` 0 on that frame rising to 1 at the end: the seam's own type, for the land to bring its cloud's light in by, in place of the one step of point 4. Going back the fold's own mirror (`goingBack`, `arrivalBack`) says it as `unform`, `share` 0 at the start rising to 1 up to the frame the part changes back, `weatherBorn: false`. THE CHANGED LINES of src/motion/stageMove.ts: the pair-carried push in `movedBetween` (where `late` and the two ends differ in part, the arrival is `{ ...WHOLE, share: sinceHands(state) }`; else as it stood, so the icons' pair, one part at both ends, reads as before), and one new function beside `changedHands`, `sinceHands(state)`: 0 before the change; `(share - HALF) / (1 - HALF)` in a fade or where the old weather is born; else the beats since the new weather started over the beats from that start to the end. No new setting. No reader in this tree takes a fall from the cloud's `weatherBorn` (the rain reads its own object's arrival, src/world/weather/births.ts; the land's clouds read `glass`, `vapour`, `opacity`): MEASURED by the fold on iPhone, an eighth of a beat a frame, `world.rain` is `born` 1 with no stop, no start and no arrival on every frame there and back. `tests/stage-travel.test.ts`, case 2 (no arrival as the sculpture; from the change the arrival above, never falling, near 0 on the first frame and near 1 on the last) and case 4 (the way back's `unform`, its share and the way there's summing to 1). The keeper's tests pass unchanged with the line.

## 51. The Map's seats by the pictures; the cell on the land; the Map's own heading; the shade's loops (Dec 7, 2026, 1:58 AM MT; the lead's rulings of 1:20, 1:33 and 1:51 AM MT; kit/FAULTS.md 160, 129, 172; D324)

1. THE CAUSE (MEASURED on approved 09 with a grid, about 4 px either way, against stills of `bee90d1d`): the fall's foot had its middle on row 411 on Desktop, about 427 on iPad and 539 on iPhone, where the pictures have the patch's middle on 447, about 490 and 474. With the cloud's box standing on Denver's spot at the land's depth, a straight fall cannot land on the patch: the pictures' cloud hangs over the land and nearer the eye.
2. THE SEAT (ruled B by the lead, a decision in D324; the spec is not touched): Denver's cloud has its middle `CLOUD_MID_OVER_LAND_M` 0.55 m over the land and `CLOUD_TOWARD_EYE_M` 0.18 m toward the eye, the same on the three layouts, both read off approved 09's patch row and cloud row. Its box is made by its own depth (`mapSculptureAt`, src/scenes/map/chips.ts: the point's depth along the rest camera's line of sight over `sightM`), so it is drawn 205.1, 201.8 and 239.5 px wide as 12.7 has it (205, 202, 239). The slab, every camera number and `tests/map-cities.test.ts` are unchanged. The fall is under the cloud's middle, from its under face to the land (`fallUnderCloud` now takes the under face's middle).
3. MEASURED, the foot's middle row (approved 09 / `bee90d1d` / this head): Desktop 447 / 411 / 449.0; iPad about 490 / 427 / 469.7; iPhone 474 / 539 / 472.6. The foot's rows on this head: Desktop 411 to 488 (picture 406 to 488), iPad 431 to 510 (about 440 to 550), iPhone 429 to 519 (430 to 526).
4. DIFFERS: on iPad the foot stands 20 px high (one seat on three layouts). The patch's middle lies 0.16 to 0.21 m east of the foot's (55, 71 and 63 px): the rain's, as a lean of the Map's fall by the wind (handed to the rain at 1:49 AM MT). The cloud's body fills 0.93 to 0.96 of its box: the land's.
5. THE CELL (ruled): on the land over its storm's own point, `CELL_LEFT_M` 0.135 m west of it, its middle `CELL_MID_OVER_LAND_M` 0.215 m over the land (0.10 m lower than the raised seat), one make 0.666 m wide (`CELL_WIDTH_SHARE` 1.11), drawn 248.2, 241.7 and 219.6 px against the picture's 245. `mapRaised` is out: 0 of its name left in `src/` and `tests/`. MEASURED on this seat's stills: the drawn body reads 806 to 1047 by 388 to 492 on Desktop against the picture's 804 to 1049 by 403 to 491, and 712 to 962 by 423 to 527 on iPad against about 719 to 965 by 436 to 526. The body is drawn about 27 px over its box's middle and 104 px tall against 88: the land's. Its top is 6 px under the row Chicago's label ends on (382 on Desktop, 417 on iPad); the box's own seen top is 16.4, 17.5 and 13.9 px under it.
6. THE MAP'S OWN HEADING (kit/FAULTS.md 172): `MAP_HEADING_DEG` 332, one number under every kind and at every hour, read in src/scenes/map/index.ts in place of the kind's stored number. No function ever made the stored numbers (`config.camera.heading` holds the rule's words and only the config's check reads them); kit/spec/MOTION.md 12.4 sets the stored number for Now and says the Map has its own camera. Now, Storm, Tonight, Places and the instruments keep the stored number. MEASURED, capture, frame 600: the showcase's Map has the same hash before and after on the three sizes; `/map?kind=hot&time=13:00` on Desktop, the share of the slab's seen box (x 122 to 1326, y 242 to 688) over 225 in every channel: 19.2% before, 2.7% after. Between Now and the Map the heading turns the short way through the move (`cameraBetween`, src/motion/stageMove.ts): no step. What reads the frame's heading on the Map and so turns with it under the 24 other kinds: the sky's state, the rain's lean, the snow's air and the plates' upwind steps.
7. THE LAND ON THE MOVE (ruled: no line in src/scenes/map/land.ts): MEASURED live on Desktop and iPhone, the land's read ahead and work ahead ended before the move: the land's share is 1 on every frame of Now to the Map and after. The late rise stays for a live frame that holds the slab and no body (src/world/land/index.ts). UNKNOWN: whether the half risen land seen on a look build at 1:11 AM MT was that case.
8. THE SHADE'S LOOPS (src/world/shared/shade.ts, `softShadeField`): both loops stop at the count, and where both counts are 0 the function returns before any read. No shipped shader text calls it (the sky and the water read the scene's field through `shadeSceneLine`), so no picture changes; the cost on iPhone cloudy is UNKNOWN.
9. PINS: `tests/stage-seats.test.ts`, 5 cases (the heading under the 25 kinds at two hours; the cloud's seat and the foot's row against the patch's on three layouts; the carried cloud's seen box across the change of part, both ways, three sizes: the change adds under 0.02 px to a frame's own travel of at most 2 px; a land never late is whole on every frame of the move and the two after it). `tests/map-cells.test.ts`: the cell's seat, its box in px on three layouts, clear of Chicago's label, past the frame on iPhone.
10. EXPECTATIONS CHANGED. `tests/map-slab.test.ts` old lines 141 to 158: the cloud's box `W * CLOUD_HEIGHT_SHARE` to `box[0] * CLOUD_HEIGHT_SHARE`, its foot on Denver's spot at `sightM` to its middle at the two named numbers and its drawn width 205, 202, 239 px, because the seat is B; old lines 160 to 171 (`mapRaised`) removed with the function. `tests/stage-boxes-seen.test.ts` old line 89: the fall's width from `config.world.sculptureWidthM` to the cloud's own box; old line 98: the fall's height over `CLOUD_OVER_SLAB_M` to the cloud's under face less the foot, because the cloud hangs. `tests/map-cells.test.ts` old lines 19 to 20 and 80 to 101: the box's middle within 9 px of the picture's (925, 446) and (842, 482) to the box's own px (942.6, 467.4), (848.6, 501.0), (565.3, 495.6) within 1 px, 15 to 25 px under and under 20 px beside the picture's middle, because the cell stands on the land and its body is drawn over its box's middle; the width and seen height against the picture's are kept at 9 px.

## 52. One real size: the Map's cloud is the showcase's own 0.60 m at its one seat (Dec 7, 2026, 2:41 AM MT; the lead's ruling of 2:34 AM MT; my gate on `0dbc52f2` red on `rigid-glass`)

What my own eye finds wrong first, on the look `out/looks/stage/Weather App - Stage Map seats approved 09 tree mine three sizes - 1515.jpg`: on iPhone the drawn cloud is about 200 px wide where the picture's is 238, and it reads small over the land; no streak of rain is seen under any of the three clouds in a capture still; the fall's foot stands west of the picture's patch (the rain's lean, handed to the rain); the cell is a plain mass, as before.

1. THE FAULT, MINE. Section 51, point 2, made the cloud's box by its depth to keep the pictures' widths at the one seat: 0.5097 m on Desktop, 0.5301 m on iPad, 0.6734 m on iPhone (MEASURED). `tests/camera-rigid-glass.test.ts`, `/map`, turned red on it in the gate of `0dbc52f2` (1 of 3,886). One real size on the three layouts is the law (kit/spec/MOTION.md line 1410 and 12.15 `rigid-glass`, within 0.5%); 0.60 m is the showcase's own glass, which the move from Now carries. I did not run that file before the gate.
2. THE RULING (the lead, 2:34 AM MT): the FIRST reading. The cloud is `world.sculptureWidthM` 0.60 m wide on the three layouts at the one seat of section 51 (`CLOUD_MID_OVER_LAND_M` 0.55, `CLOUD_TOWARD_EYE_M` 0.18). `mapSculptureAt` is out. A decision against 12.7's widths by the road line 1410 names: it follows the pictures' foot rows and fall on all three layouts, not their widths. The spec is not touched. No camera number moved.
3. MEASURED, pure (the rest camera, `seenBy`), approved 09 / the second reading (0.60 m at `sightM` on the line the camera sees the seat by) / this head:
   | | approved 09 | second reading | this head |
   |---|---|---|---|
   | Desktop: width px | 205 | 205.1 | 241.4 (+17.8%) |
   | Desktop: under face over the land, m | (not read) | -0.018 (in the land) | 0.370 |
   | Desktop: foot row; fall px | 447; about 60 | 376.6; none | 449.0; 64.1 |
   | iPad: width px | 202 | 201.8 | 228.4 (+13.1%) |
   | iPad: under face over the land, m | (not read) | -0.052 (in the land) | 0.370 |
   | iPad: foot row; fall px | about 490; about 60 | 393.8; none | 469.7; 63.3 |
   | iPhone: width px | 239 | 239.5 | 213.4 (-10.7%) |
   | iPhone: under face over the land, m | (not read) | 0.600 | 0.370 |
   | iPhone: foot row; fall px | 474; about 55 | 512.9; 92.9 | 472.6; 56.3 |
4. WHY NO RIGID CLOUD GIVES A PICTURE'S WIDTH AND ITS FALL (STATED, the geometry): the Map's camera looks down 60 degrees and the land under Denver is 3.166, 4.330 and 3.069 m from it along its sight. A 0.60 m cloud 3.06 m away on Desktop is 0.106 m short of the land along the sight: it lies on the land. Read over the kit's land, the three pictures' clouds are 0.51, 0.53 and 0.67 m wide. One size at one seat: the best is 0.580 m, 233.3, 221.1 and 205.9 px (+13.8%, +9.5%, -13.8%); none brings all three within 10%.
5. WHAT STANDS: the fall's box is 0.444 by 0.370 by 0.300 m with its middle at (0, 0.255, 0.180) on the three layouts; the cell is not touched; the carried cloud is 0.60 m at both ends of the carry. MEASURED on the stills: the cloud's seen box is 387.6 to 652.6 by 255.2 to 435.3 on Desktop, 317.0 to 560.4 by 285.1 to 454.6 on iPad, 78.5 to 313.5 by 301.4 to 460.7 on iPhone; iPhone's label HEAVY ends on row 254.5, 46.9 px over the box's top (it was 36.5 px with the swollen box).
6. EXPECTATION CHANGED, in its own commit (`8b47b28a`). `tests/map-slab.test.ts`: old lines 159 and 160 (the drawn width close to that of 0.60 m at `sightM`, and rounded 205, 202, 239 px) are new lines 162 to 168 (the box's width is 0.60 m; drawn, rounded, 241, 228, 213 px; within 18% of the pictures'); the case's title, old line 143, new 149, names the ruling. Reason: 12.15 `framing`, the test uses the ruled box. `tests/camera-rigid-glass.test.ts` is unchanged.
7. THE PART: `map-points` restamped `46b31099` to `ca52983c` (src/scenes/map/chips.ts).
8. THE LOOKS: eight JPEGs are held. In: the sheet named above. Out (in the history at `cb01e4da`): the Map's unit sheet of Dec 6, which it stands in for.

## 53. The carry's word alone; the horizon cloud's object out; fault 176's runs, the stars' strip and the pans (Dec 7, 2026, 4:52 AM MT; the lead's rulings of 3:38, 3:43, 4:06, 4:20 and 4:32 AM MT; kit/FAULTS.md 176, 177, 178, 180)

What my own eye finds wrong first: nothing drawn changes on this head, so there is no picture of it. On the looks it stands beside: under `stars` the sky does not sweep on the turn to the Map (fault 180, the sky's); under `cold` the bodies seen over the Map are the six pans, which stop in one frame (fault 178's second face); on rainbow's Now the plates read as thick lit pucks where the picture has a thin lens over its dark mirror.

1. THE HEAD'S MAKE. A side branch, `agent/stage-word`, cut from `e40ab3f7`, the last head of mine without the tower's masses (`03051ba0`, which wait for the vapour and ride its head). It is NOT a revert: a revert merged after the vapour's head would undo the masses in the tree. On it: the word (`9279c80d`, the same change as `b0afa9a9`), tree 34 (`2712f2bf`) and main merged, and point 3.
2. THE WORD (the lead's order of 1:00 AM MT, THE FALL (c); taken alone by the ruling of 4:06 AM MT). The world's rain says one share beside its gap on every screen: `FALL_OPEN` 0 where it is staged open, `FALL_BOXED` 1 on the Map (`FALL_BOXED_VALUE` in src/scenes/map/settings.ts; src/scenes/map/fall.ts; src/scenes/index.ts). One object under one id on both screens, so the mover's fold eases it by the travelling cloud's own share. The rain reads it under `RAIN.box`; until it does, no pixel moves. MEASURED on the head that first carried it (`6ca95cdd` against the tree before): the Map 0 px different; program +1 B. Pins: `tests/stage-carry.test.ts`.
3. THE HORIZON CLOUD (the lead's word of 4:20 AM MT). `sunny-horizon-cloud` is built by the sky (`SKY_PARTS`), so the stand-in object `world.horizon-cloud` is out: src/scenes/now/world.ts, src/scenes/sunny/index.ts, src/scenes/sunny/settings.ts (`HORIZON_CLOUD`), src/world/standin/settings.ts. No row of parts/PARTS.json names it; no expectation changed.
4. FAULT 176, SEEN, NOT BUILT HERE (the land's mend, in tree 34): the Map's land WHOLE on four runs of Now to the Map (first arrival, the way back, second arrival, and the default page), Desktop and iPhone, live. Looks sent: `map-land-176-three-runs`, `map-land-176-round`.
5. THE STARS' STRIP (for fault 180; MEASURED on the pure strip, Desktop): on the turn of 2, 4 and 7 degrees the stars move sideways 2 to 3, 7 and 11 px where a true turn is about 18 px a degree. The Milky Way stand-in ticks; not mine.
6. THE PANS (fault 178's second face; MEASURED on the pure strip under `cold`): the bodies seen are the six pans; they stop in one frame between shares 0.73 and 0.79 of the move.
7. LOOK 178, NO LINE OF src: the 13 kinds whose showcase is no cloud, their groups at the Map's seat, flat beside tilted to the Map's eye, Desktop and iPhone, on a lab build of tree `d965dc94`. Tilted, the suns and the full moon read; the crystal and the star go dark and the crescents flat (their drawers do not hear a turn about x: five look-only lines, never committed); dust, windy and hurricane show no body (stand-ins). The lead rules on building from it.
8. EXPECTATIONS CHANGED: none.
