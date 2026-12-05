# 07 · The quality bar

Project: Weather App

## The standard

A strong finished result is every approved picture come alive. On each of the 16 screens at each of the three sizes, and in each of the 25 kinds of weather, the glass has thickness and bends what is behind it, the weather inside and around it falls, lands and leaves its mark on the water, the sea and the sky take their light from one source at the right hour, nothing stands still, and the type stays readable over all of it. A person who sees one still should take it for the approved picture, and a person who sees it move should not want to look away.

Brandon's words:

- Dec 3, 2026: "weather app but not just like any I mean like the best weather app ever made unbelievable 3-D photo realistic fidelity... think of it like a glass cloud... Take everything to the absolutely extreme like this is an application of the future".
- Dec 3, 2026 (setup form): "I'm not super worried about being fast and speed. I'm more so worried about quality... the final deliverable is the video itself... People should think wow, you can make this on perplexity... everything has to be super high-end premium."
- Dec 4, 2026, 4:23 PM MT: "One thing that is not shown here is the animations essentially every 3-D object needs to be animated. That means lightning happening in a cloud or rain coming down and hitting the water and water droplet ripples are on the water and so on everything needs to be animated."

The numbers of the standard:

- The aim is `quality.aim` (9). The minimum is `quality.minimum` (7). The quality clock is `quality.hours` (36 hours), picked by Brandon on `quality.pickedOn`. His words are under The pass bar, below.
- There are 41 units (`units` in the config; `kit/02-SUBJECT.md`, The units). Each has four fixed stills and one fixed clip. What the clip holds and how long it runs is given in `kit/02-SUBJECT.md`, The units, and nowhere else: a clip of one loop, a clip of one loop and a move (`week`, `map`, `places`, `interface`), the clip of `rainbow`, and the clip of a film-only unit (`street`, `stage`, `desk`). The unit's owner writes the clip's length in seconds in the unit's sheet (`kit/sheets/<unit>.md`).
- Until the comparison pictures exist no unit can be given more than 6. See Until the sets exist, under The critics, below. Read it before reading any number in a status.

The approved references (the hashes of all 178 are in `references/approved/MANIFEST.sha256`; their ids are `keys` in the config):

- The 48 screens: `references/approved/screens/desktop/`, `references/approved/screens/ipad/`, `references/approved/screens/iphone/` (16 files each; keys `desktop-01` to `desktop-16`, `ipad-01` to `ipad-16`, `iphone-01` to `iphone-16`).
- The 25 showcases: `references/approved/showcases/` (keys `showcase-<kind>`).
- The 39 icons on platforms: `references/approved/icons/platform/` (keys `icon-I01` to `icon-I39`). The 60 cut-free files: `references/approved/icons/free/` (keys `free-<name>`).
- The desk scene: `references/approved/film/Weather App - Desk Scene - 2816x1584.png` (key `film-desk`). It is the only approved film picture.
- The five sheets: `references/approved/sheets/`. They are overviews and never a judging target.
- Working pictures, not targets (Planner's ruling, Dec 4, 2026): Film Stills The Street, Home Screen iPhone and the two app icon candidates, in `references/drafts/pictures/`. Brandon never spoke of them. No critic is handed one as a target and no Match fault is raised against one.
- What the approved pictures are: generated plates with browser type over them. They fix the look, the layout, the words and the numbers. They do not show motion, and none of them is drawn in the app or the film (`kit/03-METHOD.md`, What has to be true of any technique).

See `kit/shared/quality-bar.md` for the quality method. For a game, app, site or interactive 3D piece, read “scene” as a screen, level, character or other named unit, and use the whole product in use where the method says “whole film.”

## Three kinds of automated check

### Machine checks

Test the current build before asking anyone to judge it. Verify that it builds, tests pass and required files exist. Fix failed checks before judging the affected work; if no fix is available, record the failure and what is blocked. Don't relabel a placeholder as finished.

Every named test of this project is written where its subject is written. This file points to them by heading and sets no threshold of its own. A test is a machine check when it can only pass or fail the build; the tests that read a number from a picture are listed under Measures.

| Command or test group | Where it is written | When it runs | Pass evidence |
| --- | --- | --- | --- |
| `npm run build` on a clean clone | `kit/05-ARCHITECTURE.md`, Hosting and the live address; `kit/03-METHOD.md`, The live picture | Phase 0, then every phase gate | The static site is made with no error and no outside call; the log line is kept in `kit/PROGRESS.md` |
| `npm run strict` | `kit/03-METHOD.md`, Part-by-part methods, 16. Devices and budgets | Every commit that touches a shader | No bare `pow`, `normalize`, `asin`, `acos` or `atan`; texture and point-size limits held |
| `npm run determinism` and the tests `twice-same`, `any-frame`, `no-wall-clock`, `loop-closes` | `kit/03-METHOD.md`, 17. The film machinery and Determinism and simulation caching; `kit/spec/MOTION.md`, 11.1 One test per law (M2, M3, M5) | Every phase gate, and before any judged still or clip is drawn | The same frame number gives the same pixels; the output of the run |
| `npm run budget` and the test `budget` | `kit/03-METHOD.md`, The live picture | Phase 0 on the heavy test scene; every unit when its last stand-in goes | Each screen, kind, size and level inside the table |
| `npm run hostcheck` | `kit/05-ARCHITECTURE.md`, Hosting and the live address | Every deploy | The live version is the current commit; the published bytes do not name Perplexity (`AGENTS.md`, What you are making) |
| The approved pictures are unchanged | `references/approved/MANIFEST.sha256` | Phase 0 and every phase gate | Every hash matches; a mismatch stops judging until the file is restored |
| `no-debug-pixels`, `fonts-first` | `kit/03-METHOD.md`, The interface | Before any judged still, clip or film frame is drawn | No review menu, readout, probe, diagnostic view or Showcase mark in the frame; type drawn in its real fonts |
| `family-all` and the count of stand-ins per unit | `kit/03-METHOD.md`, 11. The small family; `units` in the config | Every round | The number of stand-ins left in each unit, printed by `npm run clock` beside the unit's number |
| The data tests | `kit/spec/DATA.md`, 10.11 Tests for the whole section, 5.3 Test values: the showcase moment, and 13. To measure in Phase 0 | Phase 0 (section 13); every phase gate (10.11) | Every word and number read from the running app equals the list for its picture |
| `npm run gate -- --phase N` | `kit/08-BUILD-ORDER.md` | The end of each phase | Every gate line of the phase met, with its evidence |

- A unit with a failed machine check is not sent to a critic. Fix it first, or record the failure and what it blocks.
- A stand-in is named as a stand-in in every pack, status and log. A unit with a stand-in anywhere in it is recorded 4 [quality-bar.md, rule 35].
- Faults of type, layout and data found by these checks are build work. They are fixed by the build team outside the quality clock (Planner's ruling, Dec 4, 2026, from Brandon's words under The pass bar).

### Measures

Run the measures for the unit being judged. Record measured results separately from reviewer opinions. When a measure fails, log what it found and investigate the cause; don't change the work just to improve a number.

The thresholds are the ones written at the headings below. Where this file and a spec file differ, the spec file wins.

| Measure | Where it is written | What it catches |
| --- | --- | --- |
| One test per motion law, M1 to M11 | `kit/spec/MOTION.md`, 11.1 One test per law | An object that stands still; a loop that does not close; motion that does not follow the data; a speed that is not the real speed; more than one hero; a hard cut; a flash that is not comfortable |
| The checks for the named faults | `kit/spec/MOTION.md`, 11.2 Checks for the named faults | Each fault earlier builds made, by name: uniform parallel streaks at one depth, a flat overlay of weather, fog that thins in place, rain that meets water with nothing, sine-wave ripples, opaque white ice, reseed flicker, anything still, stutter, floating falls, stretching glass, and the cut check |
| `level-horizon`, `framing`, `rigid-glass`, `heading`, `comfort` | `kit/spec/MOTION.md`, 12.15 Tests (tolerances `framing.horizonPx`, `framing.boxPx`, `framing.boxShare`) | A tilted horizon; a hero out of its box on any of the 48 screens; glass that changes size between layouts; a camera that looks the wrong way for the kind; camera motion under reduced motion |
| The close-up fill | `kit/02-SUBJECT.md`, Framing checks (`framing.closeup.minFill`, `framing.closeup.maxFill`) | A close-up still that is too loose to show the surface or so tight that it shows nothing else |
| The tests under each part | `kit/03-METHOD.md`, Part-by-part methods (the line "Verification test" under each of parts 1 to 17) | Glass that does not bend or is white (`glass-bend`, `glass-not-white`); a cloud not lit from the sun's side; a landing with no ring (`ring-born`); the sun or moon in the wrong place (`sun-place`); a bow on the wrong side of the sky (`bow-place`); a map whose layers do not register (`map-register`) |
| Legibility | `kit/spec/SCREENS.md`, 8. Type, spacing and legibility over live weather, Legibility over any sky | Type under 4.5 to 1 against the bright end of the ground behind it, in any kind, at any hour, at any size |
| Numbers that agree | `kit/spec/SCREENS.md`, 7. Numbers that must agree, and every line of that file that starts "Test:" | One value shown two ways on two screens; a control too small to touch; an order of focus that is not the order of the screen |
| Reach | `kit/spec/SCREENS.md`, 9. Reach and comfort; `kit/03-METHOD.md`, The interface (`reads-aloud`) | A control with no spoken name or no keyboard path |

- A measure is recorded with the commit it was run on, apart from what a critic said about the same unit.
- A failed measure is looked into before anything is changed. A number is never tuned to pass while the picture gets worse; if the picture is right and the threshold is wrong, the threshold is a starting number and its owner file says how it is changed.
- A measure never raises a unit's number. It can only hold a unit back from a critic.

### Deliverable checks

At the phases named in the build order, verify that the expected files or live versions exist and match the current build. Record the evidence or the missing item.

| Deliverable | Phase | The check | Evidence |
| --- | --- | --- | --- |
| The live app at the working address | From Phase 0, every deploy | `npm run hostcheck`: the address serves the current commit | The address and the commit in the status |
| Numbered preview videos | From Phase 1, as `kit/08-BUILD-ORDER.md`, The numbered previews, has it | The file is named by `export.files.preview`, is the whole film at `formats.preview` on the music, plays from start to end, and carries its number | The file attached to the status |
| `export.files.withPrompt` | Phase 6 | Exists at `film.finalResolution` and `film.fps`; its frame count is the cue sheet's; it opens on the part `prompt`; the typed text equals `film.promptText` (`kit/03-METHOD.md`, The prompt opening) | The probe output of the file and the test log |
| `export.files.withoutPrompt` | Phase 6 | Exists; it is the With Prompt picture with the part `prompt` taken off, proven frame for frame, never rendered again (`kit/01-BRIEF.md`) | The frame comparison log |
| `export.files.loop` | First preview in Phase 4, when the kinds of `loop.kinds` exist; final in Phase 6 | Its length is `loop.seconds`, which lies from `loop.minSeconds` to `loop.maxSeconds`; `loop.fps`; `loop.width` px wide at 2:1; no sound stream; no larger than `loop.maxMb` MB; it shows the kinds of `loop.kinds` with the interface as `loop.interface` says; the drawn frame after the last equals drawn frame 0 with a difference of zero (`kit/01-BRIEF.md`, The card) | The probe output, the file size and the frame difference |
| `export.files.loopStill` | With every loop | Its pixels equal the loop file's decoded first frame, pixel for pixel, and it has the loop's width and height | The comparison log |
| The public review page, `README.md`, the portfolio package | Phase 6 | As `kit/08-BUILD-ORDER.md`, Phase 6, and `kit/09-QA-GAUNTLET.md` have them | The gate log |

- No bar, beat or second of the film is written in this file. When a part of the film happens is in `kit/spec/FILM.md` and `cut/cues.json`; the parts are named by `film.parts`.
- A deliverable is checked against the commit it was made from. A film or loop made before the last change to anything it shows is made again, or the status says which commit it shows.
- Nothing a visitor can see names Perplexity or says an AI built it. The one place the name is meant to be seen is the typed prompt of the With Prompt cut (`AGENTS.md`, What you are making; `kit/shared/HOUSE-RULES.md`, Portfolio Live link).

### Sound checks (projects with sound)

Check files, cues and sync where applicable. Direct listening and measured results are separate evidence. See `kit/shared/HOUSE-RULES.md`, Music and sound and Voiceover.

This project has sound in the two film cuts only. The app and the portfolio loop are silent. The film is music only: no voice, no narrator, no sound effect.

- The tests are written in `kit/03-METHOD.md`, Sound and music: `mix-length`, `mix-loud`, `mix-same`, `joins-on-bars`, `music-private`. They run at every numbered preview and on the final mix.
- The mix's three numbers are `audio.sampleRate`, `audio.loudnessLufs` and `audio.truePeakDb`. Evidence: the measured loudness, true peak and sample rate of the mixed file, in the log.
- The track used is the one `music.file` names, and its hash equals `music.sha256`. The track is Brandon's to choose and may change (`kit/03-METHOD.md`, Sound and music); the checks do not change with the track.
- `elevenlabs.cap` is 0. The check: no call to ElevenLabs appears in any tool log and `audio/records/` holds no generated cue. A credit is spent only after Brandon sets a budget in his own words (`kit/shared/HOUSE-RULES.md`, Music and sound).
- Sync: every cue of `cut/cues.json` lands on its frame (`kit/spec/MOTION.md`, 11.1, M4 and M6). A picture and sound out of step is a fault kind of the list [quality-bar.md, rule 40].
- The loop has no sound stream (Deliverable checks). The With Prompt cut is silent through the part `prompt` (`kit/03-METHOD.md`, Sound and music).
- Listening is separate evidence and here it is UNKNOWN: no model in the build can hear a mix. Length, clipping, loudness and balance are MEASURED; how it feels is flagged for Brandon to hear in each numbered preview. This is never a question that holds work.
- No voiceover, so `kit/shared/HOUSE-RULES.md`, Voiceover, does not apply.

## Freshness

Keep the source revision with each still, clip and measure. When a shared change can affect a previously judged unit, compare fresh evidence with the kept evidence. Record any regression on the carried fault list; no fixed number of fixes applies.

## Judged stills and frames

The units, their keys, their four fixed stills and their clip are one table: `kit/02-SUBJECT.md`, The units, mirrored exactly in `units` in the config. This file does not repeat it. What this file adds:

- How a judged still is drawn: in `capture`, in Showcase mode, on the reference frame of its size (`sizes`), at the moment (`showcase.moment`) or at the kind's test hour (`kinds.<kind>.testTime`), with world time held and motion time at a fixed frame number written in `units`. The same commit, the same frame number and the same size give the same still on any day. The four frame numbers of a unit are null in the config at planning, because no motion existed to choose them from. The build writes them with the first judged list, at the Phase 2 gate (`kit/08-BUILD-ORDER.md`, Phase 2): each is a frame of the unit's own clip, counted from 0 at `film.fps`, on which the still shows what its `shows` line says. After that a frame number changes only with a logged reason, and the unit's stills from before the change are not compared with those after it.
- How a judged clip is drawn: as `kit/02-SUBJECT.md`, The units, has it, with the loop and the move in the order given there. Only the loop part is held to the test that its first and last frames match. An event is fired in it, once, only if it fits inside the loop and leaves the object as it found it (`kit/spec/MOTION.md`, 2.1 Scale, clocks and loops).
- What a critic is handed: the unit's still beside its approved key, unmarked, side by side, at the same size. Where a unit has no approved picture at that camera, the still is handed beside its look targets and the pack says in plain words that this is a look comparison and not a camera match. This holds for the iPad, iPhone and close-up stills of the 25 showcase units (look targets: `showcase-<kind>`, with `ipad-01` or `iphone-01` for the layout) and for every close-up.
- The film-only units: `desk` is judged beside `film-desk`. `street` and `stage` have no approved picture. Their stills are judged on their own for faults; the working pictures in `references/drafts/pictures/` may be shown beside them only under the words "working picture, not a target" (`kit/00-README.md`, Which file wins).
- Size. The largest image a critic sees unscaled is MEASURED in Phase 0 (`kit/08-BUILD-ORDER.md`, Phase 0) and logged in `kit/PROGRESS.md`. A still larger than that is sent twice: whole, for the composition, and as tiles at full detail no larger than the measured size, cut on a fixed grid. A critic is never asked to judge detail from a picture that was scaled down. No judged round runs before Phase 0 has the measurement: the first is R4 blockout, at the end of Phase 2.
- Rule 51 for this project: while the build team is still moving cameras and timing, the fixed stills and clips above are what is judged. A film shot counts only after the freeze [quality-bar.md, rule 52].
- The route through the full product, for R5 and the record round: every screen in the order of `kit/spec/SCREENS.md`, 3. The journey, Every screen, how it is reached and left, once on each of the three reference frames, then the 25 kinds on Now through the review menu (`kit/spec/SCREENS.md`, 10. The review menu), then a change of place and a change of size.
- The whole-film cut: the newest numbered preview while the build runs, and the frozen film in Phase 6, watched from the first frame of the part `prompt` to the last frame of the part `return`. Its parts are named by `film.parts`.

See `kit/shared/quality-bar.md`, rules 28 to 37 and 51 to 53.

## Packs

Use neutral file names, consistent formatting and full-detail crops where they show a fault. Send files, not repo access. Keep the key to the names private until the reviews are in.

## The critics

See `kit/shared/quality-bar.md`, rules 28 to 37. Use the prompts below to find faults, not to create extra pass scores.

The Delivered and Sent back comparison pictures and the held-out test files do not exist. MEASURED at planning, Dec 4, 2026: `studio-workflow` at commit 7921650 (`repo.sharedRulesCommit`) has no `anchors/` folder. So the pictures of rule 28, the held-out pictures of rule 37 and `anchors/SENT-BACK.md` of rule 44 are missing.

- Phase 0 looks at the newest commit of `studio-workflow` and logs what it found in one dated line. It never blocks the build [quality-bar.md, rule 37].
- If the folder is there: copy it to `kit/anchors/`, run the test of rule 37, and score by rules 28 to 36 as written. The lead picks the four Delivered and four Sent back pictures that suit an app of glass and weather, logs the pick, and names it in the next status. It is not a question.
- If it is not there, which is expected: the section Until the sets exist, below, holds.

Who the critics are, in this project:

- A critic is a fresh agent that gets files only [quality-bar.md, rule 30]. It is not told what the project is or what the builder thinks.
- No critic and no agent runs on a weaker model than the lead (Planner's ruling, Dec 4, 2026: the weakest hand sets the quality of a unit). If only a weaker model can be had, the round waits and the status says so.
- Motion is judged by a critic that can watch video. If none can, it is judged from sheets of frames in a row and the status says that motion was not watched [quality-bar.md, rule 32].
- Each unit is checked by name for each fault under R3 and R4 below before its first number. They stand in for the missing `anchors/SENT-BACK.md` [quality-bar.md, rule 44], together with `references/drafts/reports/Weather App - Lessons From Earlier Builds.md`.

### Until the sets exist

Planner's reading, Dec 4, 2026, of rule 37 ("until the sets are fixed use rule 35 and Brandon's eye"), the same as the VR Poker and Desert Tomb kits. It holds from the first status until a commit of `studio-workflow` with `anchors/` has been copied in and the test of rule 37 has passed.

- A score is made by ranking a still among the comparison pictures [quality-bar.md, rules 31 to 33]. Without them the scale cannot give a 7 or more. So no unit is given more than 6.
- A unit with a stand-in anywhere in it is recorded 4 [quality-bar.md, rule 35].
- A unit with no stand-in and an open severe fault is recorded 6 [quality-bar.md, rule 35].
- A unit with no stand-in and no open severe fault is recorded `6, clear`.
- This 6 is not a score from the scale. It is a stand-in number, so that a status always carries a number and the number never reads as a pass. A 6 is not a pass. Every status that gives a number says so in one line.
- `clear` means the critics have nothing severe open against the unit and it is waiting for Brandon's eye. A rule that moves work on when a unit "reaches 7" is read as "is `clear`": by rule 50 the quality team spreads from `rainbow` to every unit that exists when `rainbow` is `clear` or a quarter of `quality.hours` is used. A rule that finishes something is not met by `clear`: rules 13 and 14 never end quality work here.
- `parked` means the unit went through the plateau rule to its end [quality-bar.md, rule 17] and the team has moved to the next lowest unit. What counts as a gain, for rules 16 and 17, is under The plateau rule, below. A parked unit keeps its number and the word `parked` in every status and is shown there beside its approved picture. It gets no question of its own. Parked units are shown together at the quality check. The team comes back to a parked unit when Brandon speaks about it, or when every other unit is `6, clear`, `parked` or `Accepted by Brandon`.
- `Accepted by Brandon` is the only thing that finishes a unit. It is written beside the unit, with his words and the date, when he says in his own words that the unit is done, final or approved, or tells the build to stop working on it, or answers a quality check with `Good, move on` [quality-bar.md, rule 26]. No more quality work is then done on it. Praise alone finishes nothing: his words are logged beside the unit, the next status says in one line that the unit stays in quality work, and the work carries on. Planner's ruling, Dec 4, 2026. It departs from house rule 3c, which ends the work once he says a film looks good; `AGENTS.md`, The quality check, gives the reason and `kit/00-README.md` lists the departure. It is used unit by unit: his word on one unit, one screen or one kind finishes that unit and no other. His word on the whole app or the whole film finishes every unit shown in what he saw.
- The project's number is the lowest unit's [quality-bar.md, rule 3]: 4 while any unit has a stand-in, 6 after that. So when the quality hours are used up and any unit is not `Accepted by Brandon`, the quality check goes to him, word for word as rules 18 to 27 have it (`AGENTS.md`, The quality check). It lists every unit that is not accepted, lowest first, and shows the parked units together. The check is expected: until the sets exist no unit can be given 7, so it comes when the hours are used up unless he has accepted every unit by then. It is no fault of the build.
- Brandon's eye is the real gate. Because no number can pass, his look comes early and often: every status carries the newest stills beside their approved pictures, and every phase the live address (`kit/shared/HOUSE-RULES.md`, Seeing the work).

### The severity scale

See `kit/shared/quality-bar.md`, rules 38 to 45.

For this project: "phone size" in rule 41 is the iPhone reference frame of `sizes` for a still of the app, and the film scaled to the width of that frame for a film shot. "Full size" is the still at its own pixels, sent as Judged stills and frames, Size, has it.

### R1 · Match

Compare the same views against their approved pictures. Look for meaningful differences in design, light and composition.

For this project:

- Runs on every unit that has an approved key: the 25 kinds, the ten screen units, `icons`, `glyphs`, `interface` and `desk`. It does not run on `street` or `stage`.
- A camera match is asked only where a key stands at that camera: the desktop still of a kind beside `showcase-<kind>`, the three sizes of a screen unit beside its three keys, `desk` beside `film-desk`. Every other still is a look comparison and the pack says so.
- Look for: the sculpture's outline and the number and size of its lobes; the tint, thickness and rim light of the glass; what is inside the glass and how much of it; the colour of the sky from the horizon up, for that hour; the tone of the sea and where the light lies on it; where the weather falls and where it does not; the direction the light comes from.
- Do not judge by eye whether the hero stands a few px off. The tests `framing` and `level-horizon` measure that (`kit/spec/MOTION.md`, 12.15 Tests).
- Never raised as a Match fault: a settled point SP1 to SP35; a shortfall of the pictures named under What to do with a critic's issues; motion, which no picture shows; a word or number, which `kit/spec/SCREENS.md` and `kit/spec/DATA.md` own.

### R2 · Jury (retired)

Do not run the old blind photo test. Use the shared comparison method above.

### R3 · Surface and detail

Check detail at delivery size. Look for unwanted softness, stretching, seams or inconsistent material.

For this project: judged on the three layouts at their reference frames and on the close-up, at full detail.

The named weather faults that a still can show. Each is looked for by name on every unit that has the thing:

- Rain or snow as uniform parallel streaks at one depth.
- A uniform overlay: weather laid flat over the picture, with nothing passing behind or in front of anything.
- No rings or crowns where rain meets water.
- Sine-wave ripples: evenly spaced wave lines in place of rings that start at a point and spread.
- Ice as opaque white plastic.
- Glass as a grey or white dome.
- Glass with no bend or no thickness.
- A rainbow on the wrong side of the sky.

Also look for: a seam where a sculpture, a platform or the ring meets the water; a cloud inside the glass that reads as cotton or as a flat card; bands in the sky's fall of colour at dusk and at night; stepped edges on glass rims and on the ring; a drop, bead, flake or spark drawn thinner than 1 CSS px (`camera.minDrawPx`; `kit/spec/MOTION.md`, 12.5); a small thing (48 CSS px or less) that turns to noise; one light on the sculpture and another on the sea.

The machine's side of the same faults is `kit/spec/MOTION.md`, 11.2 Checks for the named faults. A check that passes does not close a fault a critic can see.

### R4 · Motion

Check clarity, continuity and timing in motion or during use.

For this project: judged on the unit's clip, at the length `kit/02-SUBJECT.md`, The units, gives it, first at phone size and normal speed, then on paused frames.

The named weather faults that only motion shows. Each is looked for by name:

- A still object. Brandon, Dec 4, 2026, 4:23 PM MT: "essentially every 3-D object needs to be animated". One object that does not move in the clip is a severe fault.
- Flicker from reseeding samples each frame: sparkle, drops or coarse noise that jump to new places every frame. The fine grain of `kit/04-LOOK.md`, 7. Grain and banding, is new on each frame on purpose and is this fault only if it can be seen at delivery size.
- Fog that only thins in place: fog, mist, haze, smoke or dust that fades up and down and does not travel.
- Rain or snow as uniform parallel streaks at one depth: every drop at one speed, one size and one lean.
- No rings or crowns where rain meets water: a landing that leaves nothing.
- Sine-wave ripples: water that rolls evenly and never answers a drop.

Also look for: stutter; a fall that floats, with no gain of speed; the place where the loop closes, if it can be seen; glass that stretches or swims; more than one thing fighting the hero for the eye (`kit/spec/MOTION.md`, 1.2 The motion laws, M9); lightning that is hard to look at (M10).

The machine's side is `kit/spec/MOTION.md`, 11.1 One test per law and 11.2 Checks for the named faults.

### R4 blockout · Early layout only

Check framing, movement, pacing and use before judging finish.

For this project:

- Runs once, at the end of Phase 2, on stand-in objects. It gives no number: every unit is still 4.
- In the app, look at: the hero's place and size on each of the 16 screens at the three sizes beside its key; the hour ring as a clock face on iPad and iPhone and the platforms on desktop; real type and the showcase day's numbers in their places; the moves between screens, kinds, places and sizes (`kit/spec/MOTION.md`, 9. Moves between things); whether a first-time visitor finds every screen.
- In the film (Preview 02, recorded from the app on stand-ins), look at: whether each of the ten parts of `film.parts` reads as what it is, in order, and whether any part drags or rushes. When each part happens is in `kit/spec/FILM.md` and `cut/cues.json`. Look at the real-data line as well: it stands only on the shot `tour:map`, only while that shot plays a recorded day, it can be read at phone size in the time it is up, and it covers no value, control or legend (`kit/spec/FILM.md`, The real-data line). A preview with no recorded day to play carries no line, and that is not a fault of the preview.
- Do not judge glass, water, sky or weather here.

### R5 · The whole

Check that the parts feel like one product and that nothing important is lost between them.

For this project:

- Runs in Phase 5 as one visitor pass on the desktop, iPad and iPhone frames, along the route under Judged stills and frames, and again on the frozen build in Phase 6. For the film it is the whole cut on the music.
- Look for: one sea, one sky and one light from screen to screen; the 25 kinds reading as one family and the 39 icons as small versions of the same sculptures; a unit that is plainly weaker than its neighbours; a value that reads differently on two screens (`kit/spec/SCREENS.md`, 7. Numbers that must agree); a move that breaks the place; anything that reads as a picture laid behind an interface and not as one live scene; in the film, the app looking different from the app as shipped.

### R6 · Scroll stop (films only)

Check what the opening shows and whether it gives a reason to keep watching.

For this project: runs on the two film cuts, and on `export.files.loopStill` as the card a visitor sees first. The With Prompt cut opens on the part `prompt` and the Without Prompt cut on the part `street`; both openings are judged, at phone size with the sound off, as `kit/spec/FILM.md` gives the opening. The `street` unit has no approved picture, so this round finds faults and makes no match.

### R7 · Compression (encoded video only)

Check the delivered encode for detail loss, banding and blocky areas.

For this project: runs on `export.files.withPrompt`, `export.files.withoutPrompt` and `export.files.loop` as encoded, beside the drawn frames they were made from. Look where this picture is weakest under an encoder: bands in the dusk and night skies; blocks in rain, snow, fog and spray; fine drops, stars and sparks that vanish; a halo of noise round type; the loop's first frame after its last, as encoded, at `loop.maxMb`.

### R8 · Interface (games, interactive 3D, apps and sites)

Check legibility, focus, layout, feedback and whether someone can use it without help.

For this project:

- Runs on `interface` and on every unit that carries type or a control, on the three layouts. Its faults are build work outside the quality clock, except where the cause is the scene behind the type (then the quality team owns the fix: `kit/spec/SCREENS.md`, Legibility over any sky).
- Type over live weather: every line readable at phone size in every kind, at once and without hunting; no hard box, flat black panel or grey bar behind type; no line cut, overlapping or touching a sculpture.
- The ring (iPad and iPhone): reads as a clock face; the point of light labelled NOW can be found; turning the hours works with a finger and with a pointer and comes back to now (`kit/spec/SCREENS.md`, Screen 1. Now; `kit/spec/MOTION.md`, 7.1 The hour ring and 9.5 Dragging the hours).
- The tab pill: where one is, which tab is on, and that it is glass and not a box (`kit/spec/SCREENS.md`, The tab pill).
- The map's controls: the four layer names, the time bar, the legend and the city chips (`kit/spec/SCREENS.md`, The Map (screens 9 to 12) is one live map with four layers).
- Hover, pressed and focus: each control shows all three; focus can be seen over any sky; the order of focus is the order of the screen (hover and pressed: `kit/spec/MOTION.md`, 9.6 Hover and pressed; focus and its order: `kit/spec/SCREENS.md`, 9. Reach and comfort, Keyboard).
- Whether someone can use it without help. Planner's ruling, Dec 4, 2026: this is the one check where a critic may be handed an address and not files. If a fresh critic that can drive a browser can be had, it is handed the working address and nothing else, and reaches every screen and comes back. If none can be had, a fresh critic is handed a recording, made in `capture`, of a scripted walk from Now to every screen and back on each layout, and says at each step whether it would have known what to touch. The status says which was done.

### The pick · Not part of any round (portfolio card, if needed)

The cover is settled by Brandon's words, so there is nothing to pick. Dec 4, 2026, 4:23 PM MT: "A looping 6 to 9 second video for my portfolio" and "And then I need a screenshot starting at the beginning of that looping video for my portfolio as well".

- The card is `export.files.loop` and its still is `export.files.loopStill`, the loop's first frame (`kit/01-BRIEF.md`, The card).
- What the first frame shows is decided by the first kind of `loop.kinds`. The first preview of the loop is sent when the kinds of `loop.kinds` exist (`kit/08-BUILD-ORDER.md`, Phase 4); it is shown, not asked about.
- Not a pass gate. No critic round is run on the pick.

## The pass bar

See `kit/shared/quality-bar.md`, rules 1 to 5 and 11 to 15, and `kit/shared/HOUSE-RULES.md`, Seeing the work. Use the exact QUALITY CHECK in shared rules 18 to 27, subject to house rules.

Brandon, Dec 4, 2026, 4:23 PM MT: "I'm gonna give them upfront 36 hours to continually work on all the 3-D objects to continually make them better and better. They should not stop working unless they hit a nine or higher on the quality rating."

Planner's ruling, Dec 4, 2026, on how those words are read here:

- `quality.hours` is 36. The hours go to the 3D objects of the units. Faults of type, layout and data are build work, fixed by the build team outside the clock. Reason: his words of Dec 4, 2026, 4:23 PM MT give the hours to "all the 3-D objects".
- Half of the hours is not a stop here. Rule 9 keeps half of `quality.hours` until the build team has finished. In this project that half is never used to stop quality work: clocked rounds go on until the hours are used up, before the freeze or after it, and then the quality check goes to him (`kit/08-BUILD-ORDER.md`, First making and the clock, which gives the reason).
- His words, Dec 4, 2026, 4:23 PM MT: "They should not stop working unless they hit a nine or higher". Quality work on a unit ends only when the hours are used up, when the unit is `parked`, or when it is `Accepted by Brandon`. While the sets do not exist no unit can reach 9, so reaching `6, clear` never ends work on a unit while hours remain: the team goes on to the unit's open major and minor faults, lowest unit first [quality-bar.md, rules 11, 12 and 54]. Among units with the same number, the one with the most open faults of the highest class still open goes first; a tie goes by the order of `kit/08-BUILD-ORDER.md`, Phase 4: the look sample, then Lane 1 as written, then the other lanes.
- The pass bar of this project is therefore his word, unit by unit. See Until the sets exist, under The critics.

## What to do with a critic's issues

Fix the cause, not the symptom. See `kit/shared/quality-bar.md`, rules 38 to 45, for adding, closing or declining faults. Record work outside the current phase for the phase that owns it.

On departures from the approved pictures: None stated.

His settled choices that a critic's issue may not undo:

- Dec 4, 2026, 10:03 AM MT: "On desktop, it looks closer to B but then on iPad and phones it switches to the way that C handles the data of course it won't be like a perfect clean swap. We're gonna have to make it work."
- Dec 4, 2026, 12:56 PM MT: "I really like that scene that you showed where it was like the three devices sitting on a desk. I definitely want that in the video showcase."
- Dec 4, 2026, 4:23 PM MT: "essentially every 3-D object needs to be animated".

Planner's ruling, Dec 4, 2026, for this project:

- The settled points SP1 to SP35 (`kit/06-ASSETS.md`, Settled differences; `settled` in the config) were written by the planner before the handover. This departs from the template, which leaves such differences for the build to raise; it is the planner's ruling, Dec 4, 2026, made so that no critic sends the build after a point already weighed. A critic's finding that restates one of them is never entered as a Match fault. The lead declines it with the point's id as the reason. Rule 45 lets a fault be declined for Brandon's approved picture or a choice he stated; this ruling adds the settled points to that, on the ground `kit/06-ASSETS.md`, Settled differences, gives. A point he strikes in his own words stops being one.
- The known shortfalls of the pictures are not targets either: the four map layers that do not register with each other, the sample wording of the warning, and the sun, moon and stars where a plate put them and the truth does not (`kit/03-METHOD.md`, What has to be true of any technique).
- A difference from a picture that no settled point covers is not declined. The builder does what serves the picture, logs it, and shows it under the words "Differs from the picture" in the next status. Not a question, except the one case named in `AGENTS.md`, Never waiting on Brandon: a change to a major part of the look.
- A fault of type, layout or data goes to the build team through `kit/REQUESTS.md` and is fixed outside the quality clock. It stays on the fault list until a fresh critic closes it [quality-bar.md, rule 42].
- This project adds these fault kinds to rule 40, as that rule allows: each named weather fault under R3 and R4 below, and "Type that cannot be read over the weather".
- Every note Brandon writes about the picture goes on the list as severe, in his words [quality-bar.md, rule 43].

## Rounds and their limits

Log the judged revision, checks, evidence, findings and next action in `kit/PROGRESS.md`. Resume an interrupted round from its saved evidence rather than restarting it. Do not add per-unit critic quotas or a fix-once rule. See `kit/shared/quality-bar.md`, rules 6 to 10 and 46 to 54, and `kit/shared/HOUSE-RULES.md`, Seeing the work. For phase-end status format see `kit/shared/status.md`; use the house rule for any difference in preview format.

None. Brandon, Dec 4, 2026, 4:23 PM MT: "They should not be constantly blocked waiting for my decision. They should be able to work pretty much start to finish and share screenshots with me along the way constantly so I can always see the progress soon as a live version is up. They should start sharing a link so I could click on it and do it live."

`review.stops` is empty. No round, no parked unit and no status waits for him. The only things asked of him are listed in `AGENTS.md`, Never waiting on Brandon, and each holds only what it names.

Brandon, Dec 4, 2026, 4:23 PM MT: "They should not stop working unless they hit a nine or higher on the quality rating." On the number of rounds: None stated.

Planner's ruling, Dec 4, 2026, for this project:

- The limits on rounds are the quality clock, the plateau rule and Brandon's word. There is no count of rounds per unit.
- A round is: draw the unit's four stills and its clip at one commit, run its machine checks and measures, hand the pack to two fresh critics for faults [quality-bar.md, rule 41], enter what they find, fix the causes, and have a fresh critic close each fix [quality-bar.md, rule 42].
- `work.tries` is the limit on repeating one thing inside a round: a critic that returns nothing usable, a pack that will not send, or one way of fixing one fault. After `work.tries` tries it becomes an open item beside the fault, the way of doing it is changed or the team moves on, and the status names it. It is never a reason to close a fault.
- Which rounds run whatever the clock says: the floor rounds of `kit/08-BUILD-ORDER.md`, The floor rounds. R4 blockout once, at the Phase 2 gate. A first look (R1 and R4, with R3 on the same pack) on each unit when its last stand-in goes; it gives the unit its first number. R5 at the Phase 5 gate. R8 on each of the three layouts at the Phase 5 gate. R6 and R7 on the final encoded files in Phase 6. The record round on the frozen build.
- Which rounds run on the clock: every other round. R1, R3 and R4 on `rainbow` in Phase 3, then on the lowest unit first [quality-bar.md, rule 11], for as long as hours remain. The fixing a floor round leads to also runs on the clock. A clocked round is run only on a unit that has no stand-in left and whose "First look" is logged; making a unit for the first time is never a clocked round (`kit/08-BUILD-ORDER.md`, First making and the clock).
- After a unit is `Accepted by Brandon` no round is run on it, except the checks that leave the picture alone [HOUSE-RULES.md, 3c].
- If the resolution he names for the final render is higher than the size the units were judged at, the detail check of `kit/08-BUILD-ORDER.md`, Phase 6, runs first; it is not a new round.

## The plateau rule

See `kit/shared/quality-bar.md`, rules 16 to 17.

For this project (planner's ruling, Dec 4, 2026):

- A gain is fewer open severe faults. On a unit that is `6, clear` a gain is fewer open faults of the highest class it still has open: major, then minor.
- The step from 4 to 6, when a unit's last stand-in goes, is first making. It comes before any clocked round and is never counted as a gain here; a stand-in that will not go is ended by the fallback chain (`kit/08-BUILD-ORDER.md`, First making and the clock).
- Two rounds with no gain on a unit that is not clear: change how the unit is made, by the fallback chain of `kit/03-METHOD.md`, The parts register and fallback chain. Two more with no gain: the unit is `parked`, as Until the sets exist has it, and it gets no question of its own. This departs from the question of rule 17 and `kit/00-README.md` says so.
- Two rounds with no gain on a unit that is `6, clear`: nothing changes in how it is made and it is not parked. It goes to the back of the order among the clear units and the team takes the next one. Reason: the fallback chain is for a part that cannot be made well, not for one with nothing severe against it.

## The record round

See `kit/shared/quality-bar.md`, rules 52 to 54, and `kit/shared/HOUSE-RULES.md`, Seeing the work, for Brandon's acceptance. If a later fix affects what was judged, refresh affected evidence subject to those rules.

For this project: the record round is in Phase 6, on the frozen build, in motion, on all 41 units, on the whole app in use at the three sizes and on the whole film [quality-bar.md, rule 53]. Its numbers and words (`4`, `6`, `6, clear`, `parked`, `Accepted by Brandon`) are the final ones, and the final message lists every unit with them. A fix after the record round draws again the stills, the clip and the film shots it can change, and those units are judged again.
